import {pool} from "../db/pool.js";
import {studyDate} from "./daily-plan.js";
import {writingBand} from "./bands.js";
import {describeMistake} from "./mistakes.js";
import {mark,singleSection,stages,summarise,typeNames} from "./mock-paper.js";
import type {WritingResult} from "./writing-check.js";
export const skillNames=["listening","reading","writing","speaking"] as const;
export type Skill=typeof skillNames[number];
export type Point={date:string;at:Date;band:number;source:string};
export type Accuracy={skill:number;skillName:string;type:string;typeName:string;right:number;total:number};
export type Habit={type:string;label:string;criterion:string;count:number;checks:number;example:{original:string;corrected:string};lesson:{title:string;href:string}};
const recent=20;
/** Everything the coach knows about one learner, read from saved work. Nothing here is guessed or generated. */
export async function learnerRecord(user:string){
  const [{rows:[p]},mocks,written,spoken,mockAi,checks,vocabulary]=await Promise.all([
    pool.query(`SELECT current_level::float AS current,target_band::float AS target,TO_CHAR(exam_date,'YYYY-MM-DD') AS exam,daily_study_minutes AS minutes,study_weekdays AS weekdays,weak_skills AS "weakSkills",TO_CHAR(roadmap_started_on,'YYYY-MM-DD') AS start,TO_CHAR(COALESCE(plan_started_on,roadmap_started_on),'YYYY-MM-DD') AS "planStart",(created_at AT TIME ZONE 'Asia/Dhaka')::date::text AS joined FROM profiles WHERE user_id=$1`,[user]),
    pool.query(`SELECT id,edition,module,kind,options,stage,responses,TO_CHAR(completed_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date,completed_at AS at FROM full_mocks WHERE user_id=$1 AND stage=4 ORDER BY completed_at`,[user]),
    pool.query(`SELECT overall_band::float AS band,TO_CHAR(e.created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date,e.created_at AS at FROM writing_evaluations e JOIN writing_attempts a ON a.id=e.attempt_id WHERE a.user_id=$1 ORDER BY e.created_at`,[user]),
    pool.query(`SELECT overall_band::float AS band,TO_CHAR(e.created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date,e.created_at AS at FROM speaking_evaluations e JOIN speaking_attempts a ON a.id=e.attempt_id WHERE a.user_id=$1 ORDER BY e.created_at`,[user]),
    pool.query(`SELECT f.skill,AVG((f.result->>'overall_band')::float) AS band,TO_CHAR(m.completed_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date,m.completed_at AS at FROM mock_feedback f JOIN full_mocks m ON m.id=f.mock_id WHERE m.user_id=$1 GROUP BY m.id,f.skill,m.completed_at ORDER BY m.completed_at`,[user]),
    pool.query(`SELECT id,source,source_id AS "sourceId",task,counts,result,overall_band::float AS band,TO_CHAR(created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date,created_at AS at FROM writing_checks WHERE user_id=$1 AND status='completed' ORDER BY created_at`,[user]),
    pool.query(`SELECT COUNT(*)::int AS due FROM user_vocabulary WHERE user_id=$1 AND review_date<=$2::date`,[user,studyDate()])]);
  const evidence:Record<Skill,Point[]>={listening:[],reading:[],writing:[],speaking:[]};
  const answers=new Map<string,{skill:number;type:string;results:boolean[]}>(),done=new Set<string>();
  for(const row of mocks.rows){
    const {title,sections}=summarise(row);
    for(const s of sections)if(s.band!==null)evidence[s.skill as Skill].push({date:row.date,at:row.at,band:s.band,source:title});
    if(row.kind!=="custom"&&row.kind!=="diagnostic")for(const s of [0,1,2,3])if(!singleSection(row.kind)||row.options.skill===s)
      for(const part of row.kind==="part"?[row.options.part]:[0,1,2,3,"all"])done.add([row.edition,s,part,row.options.type??""].join());
    for(const s of [0,1])if(row.responses[s])for(const item of mark(s,row.responses[s],row)){
      if(!item.answer.trim())continue;
      const entry=answers.get(s+item.type)??{skill:s,type:item.type,results:[]};
      entry.results.push(item.correct);answers.set(s+item.type,entry);
    }
  }
  for(const r of written.rows)evidence.writing.push({...r,source:"Writing practice"});
  for(const r of spoken.rows)evidence.speaking.push({...r,source:"Speaking practice"});
  for(const r of mockAi.rows)evidence[r.skill as Skill].push({date:r.date,at:r.at,band:Math.round(r.band*2)/2,source:"Mock test feedback"});
  const mockWriting=new Map<string,{date:string;at:Date;first?:number;second?:number}>();
  for(const c of checks.rows)if(c.counts){
    if(c.source!=="mock"){evidence.writing.push({date:c.date,at:c.at,band:c.band,source:"Writing checker"});continue;}
    const mock=c.sourceId.split(":")[0],entry:{date:string;at:Date;first?:number;second?:number}=mockWriting.get(mock)??{date:c.date,at:c.at};
    entry[c.task==="task_2"?"second":"first"]=c.band;mockWriting.set(mock,{...entry,date:c.date,at:c.at});
  }
  for(const m of mockWriting.values())evidence.writing.push({date:m.date,at:m.at,band:writingBand(m.first,m.second),source:"Test writing"});
  for(const s of skillNames)evidence[s].sort((a,b)=>a.at.getTime()-b.at.getTime());
  // Recent answers only, so an old weakness stops counting once it is fixed.
  const accuracy:Accuracy[]=[...answers.values()].map(({skill,type,results})=>{const last=results.slice(-recent);return {skill,skillName:stages[skill],type,typeName:typeNames[type as keyof typeof typeNames],right:last.filter(Boolean).length,total:last.length};}).sort((a,b)=>a.right/a.total-b.right/b.total);
  const habits=new Map<string,Habit>(),lastChecks=checks.rows.slice(-5);
  for(const c of [...lastChecks].reverse()){
    const here=new Set<string>();
    for(const item of (c.result as WritingResult).corrections){
      const about=describeMistake(item.type);if(!about)continue;
      const habit=habits.get(item.type)??{type:item.type,label:about.label,criterion:about.criterion,count:0,checks:0,example:{original:item.original,corrected:item.corrected},lesson:about.lesson};
      habit.count++;if(!here.has(item.type)){habit.checks++;here.add(item.type);}
      habits.set(item.type,habit);
    }
  }
  const newest=checks.rows.at(-1);
  return {profile:p,evidence,accuracy,done,
    habits:[...habits.values()].sort((a,b)=>b.checks-a.checks||b.count-a.count),checksRead:lastChecks.length,
    lastCheck:newest?{id:newest.id as string,date:newest.date as string,task:newest.task as string,band:newest.band as number,result:newest.result as WritingResult}:null,
    vocabularyDue:vocabulary.rows[0].due as number};
}
export type LearnerRecord=Awaited<ReturnType<typeof learnerRecord>>;
