import {pool} from "../db/pool.js";
import {studyDate} from "./daily-plan.js";
import {addDays,assignedPart} from "./roadmap.js";
import {mark,stages,summarise,typeNames} from "./mock-paper.js";
/** Planning assumption shown to the learner: study hours needed to move up one full band. Progress varies a lot. */
export const hoursPerBand=200;
const skills=["listening","reading","writing","speaking"] as const;
const half=(n:number)=>Math.floor(n*2)/2;
const days=(from:string,to:string)=>Math.round((Date.parse(to+"T12:00:00Z")-Date.parse(from+"T12:00:00Z"))/86400000);
/** IELTS rounds the mean of four skills to the nearest half band, with .25 and .75 rounded up. */
export const overallBand=(bands:number[])=>Math.round(bands.reduce((a,b)=>a+b,0)/bands.length*2)/2;
export function countStudyDays(from:string,to:string,weekdays:number[]){
  let n=0;for(let i=0;i<days(from,to);i++)if(weekdays.includes(new Date(addDays(from,i)+"T12:00:00Z").getUTCDay()))n++;
  return n;
}
export function goalCheck(input:{current:number;target:number;today:string;examDate:string;minutes:number;weekdays:number[]}){
  const studyDays=countStudyDays(input.today,input.examDate,input.weekdays);
  const available=Math.round(studyDays*input.minutes/60),needed=Math.round(Math.max(0,input.target-input.current)*hoursPerBand);
  const projected=Math.max(input.current,Math.min(9,half(input.current+available/hoursPerBand)));
  const minutesNeeded=studyDays?Math.ceil(needed*60/studyDays/5)*5:null;
  const perDay=input.minutes/60*input.weekdays.length/7;
  const laterDate=needed>available&&perDay>0?addDays(input.today,Math.ceil(needed/perDay)):null;
  return {studyDays,available,needed,projected,achievable:available>=needed,
    options:available>=needed?null:{minutesPerDay:minutesNeeded&&minutesNeeded<=360?minutesNeeded:null,examDate:laterDate&&days(input.today,laterDate)<=730?laterDate:null,target:projected>input.current?projected:null}};
}
export async function planInsight(user:string){
  const today=studyDate();
  const [{rows:[p]},mocks,written,spoken,mockAi,active,late]=await Promise.all([
    pool.query(`SELECT current_level::float AS current,target_band::float AS target,TO_CHAR(exam_date,'YYYY-MM-DD') AS exam,daily_study_minutes AS minutes,study_weekdays AS weekdays,TO_CHAR(roadmap_started_on,'YYYY-MM-DD') AS start,(created_at AT TIME ZONE 'Asia/Dhaka')::date::text AS joined FROM profiles WHERE user_id=$1`,[user]),
    pool.query(`SELECT id,edition,module,kind,options,stage,responses,TO_CHAR(completed_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date FROM full_mocks WHERE user_id=$1 AND stage=4 ORDER BY completed_at`,[user]),
    pool.query(`SELECT overall_band::float AS band,TO_CHAR(e.created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date FROM writing_evaluations e JOIN writing_attempts a ON a.id=e.attempt_id WHERE a.user_id=$1 ORDER BY e.created_at`,[user]),
    pool.query(`SELECT overall_band::float AS band,TO_CHAR(e.created_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date FROM speaking_evaluations e JOIN speaking_attempts a ON a.id=e.attempt_id WHERE a.user_id=$1 ORDER BY e.created_at`,[user]),
    pool.query(`SELECT f.skill,AVG((f.result->>'overall_band')::float) AS band,TO_CHAR(m.completed_at AT TIME ZONE 'Asia/Dhaka','YYYY-MM-DD') AS date FROM mock_feedback f JOIN full_mocks m ON m.id=f.mock_id WHERE m.user_id=$1 GROUP BY m.id,f.skill,m.completed_at ORDER BY m.completed_at`,[user]),
    pool.query(`SELECT MAX(d)::text AS last FROM (SELECT study_date AS d FROM library_activity WHERE user_id=$1 UNION ALL SELECT date FROM study_plans WHERE user_id=$1 AND status='completed' AND date<=$2::date UNION ALL SELECT (updated_at AT TIME ZONE 'Asia/Dhaka')::date FROM full_mocks WHERE user_id=$1) x`,[user,today]),
    pool.query(`SELECT COUNT(*)::int AS missed FROM study_plans WHERE user_id=$1 AND status='pending' AND date<$2::date AND date>=$2::date-30`,[user,today])]);
  type Point={date:string;band:number;source:string};
  const evidence:Record<string,Point[]>={listening:[],reading:[],writing:[],speaking:[]};
  const accuracy=new Map<string,{skill:number;type:string;right:number;total:number}>();
  for(const row of mocks.rows){
    const {title,sections}=summarise(row);
    for(const s of sections)if(s.band!==null)evidence[s.skill].push({date:row.date,band:s.band,source:title});
    for(const s of [0,1])if(row.responses[s])for(const item of mark(s,row.responses[s],row)){
      if(!item.answer.trim())continue;
      const key=s+item.type,entry=accuracy.get(key)??{skill:s,type:item.type,right:0,total:0};
      entry.total++;entry.right+=Number(item.correct);accuracy.set(key,entry);
    }
  }
  for(const r of written.rows)evidence.writing.push({...r,source:"Writing practice"});
  for(const r of spoken.rows)evidence.speaking.push({...r,source:"Speaking practice"});
  for(const r of mockAi.rows)evidence[r.skill].push({date:r.date,band:Math.round(r.band*2)/2,source:"Mock test feedback"});
  for(const s of skills)evidence[s].sort((a,b)=>a.date.localeCompare(b.date));
  const current=skills.map(s=>({skill:s,latest:evidence[s].at(-1)??null}));
  const measured=current.filter(c=>c.latest),complete=measured.length===4;
  const start=p?.current??null,estimate=complete?overallBand(measured.map(c=>c.latest!.band)):start;
  const weekdays:number[]=p?.weekdays??[0,1,2,3,4,5,6];
  const goal=p?.exam&&p.exam>today&&p.minutes&&p.target!=null&&estimate!=null?goalCheck({current:estimate,target:p.target,today,examDate:p.exam,minutes:p.minutes,weekdays}):null;
  // Overall points exist only from the day every skill has a result.
  const dates=[...new Set(skills.flatMap(s=>evidence[s].map(e=>e.date)))].sort();
  const measuredPoints=dates.flatMap(date=>{const upTo=skills.map(s=>evidence[s].filter(e=>e.date<=date).at(-1));return upTo.every(Boolean)?[{date,band:overallBand(upTo.map(e=>e!.band))}]:[];});
  const began=p?.start??p?.joined??today,total=p?.exam?days(began,p.exam):0;
  const mocksBegin=total>0?addDays(began,Math.ceil(total*.8)):null;
  const tried=[...accuracy.values()],seen=new Set(tried.map(t=>t.skill+t.type));
  const weak=tried.filter(t=>t.total>=5&&t.right<t.total).sort((a,b)=>a.right/a.total-b.right/b.total)[0];
  const order:[number,string][]=[[1,"tfng"],[0,"mcq"],[1,"headings"],[0,"matching"],[1,"mcq"],[1,"ynng"],[0,"gap"],[1,"gap"]];
  const unseen=order.find(([s,t])=>!seen.has(s+t));
  const focus=[...(weak?[{kind:"accuracy",skill:weak.skill,type:weak.type,right:weak.right,total:weak.total}]:[]),...(unseen?[{kind:"new",skill:unseen[0],type:unseen[1]}]:[])]
    .map(f=>({...f,skillName:stages[f.skill],typeName:typeNames[f.type as keyof typeof typeNames],href:`/dashboard/part-practice?skill=${f.skill}&by=type&type=${f.type}`}));
  const last=active.rows[0].last as string|null;
  return {today,daysAway:last?Math.max(0,days(last,today)-1):0,missed:late.rows[0].missed,skills:current,start,estimate,estimateSource:complete?"your latest result in each skill":"the level you entered",
    target:p?.target??null,examDate:p?.exam??null,began,mocksBegin:mocksBegin&&mocksBegin<=today?today:mocksBegin,points:measuredPoints,goal,focus,hoursPerBand};
}
/** Keeps the most important work for about half of the usual time and sets the rest aside. Undo stays available per task. */
export async function lightenToday(user:string){
  const client=await pool.connect();
  try{
    await client.query("BEGIN");
    const {rows}=await client.query("SELECT id,duration FROM study_plans WHERE user_id=$1 AND date=$2 AND status='pending' AND task_type<>'full_mock' ORDER BY priority,created_at FOR UPDATE",[user,studyDate()]);
    const budget=rows.reduce((n,r)=>n+r.duration,0)/2;let kept=0;
    const skip=rows.filter((r,i)=>{if(i===0||kept+r.duration<=budget){kept+=r.duration;return false;}return true;}).map(r=>r.id);
    await client.query("UPDATE study_plans SET status='skipped' WHERE id=ANY($1::uuid[])",[skip]);
    await client.query("COMMIT");
    return {minutes:kept,skipped:skip.length};
  }catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();}
}
/** Points older pending tasks at one specific exercise instead of a general practice page. */
export async function pinExercises(user:string){
  const {rows}=await pool.query("SELECT id,task_type AS type,duration FROM study_plans WHERE user_id=$1 AND status='pending' AND date>=$2 AND (resource_path LIKE '/practice/%' OR (resource_path IS NULL AND task_type IN ('listening','reading','writing','speaking'))) ORDER BY date,priority",[user,studyDate()]);
  const updates=rows.flatMap((r,i)=>{const x=assignedPart(r.type,i,r.duration);return x?[{id:r.id,...x}]:[];});
  if(updates.length)await pool.query("UPDATE study_plans s SET task_title=x.title,resource_path=x.href FROM jsonb_to_recordset($1::jsonb) AS x(id uuid,title text,href text) WHERE s.id=x.id",[JSON.stringify(updates)]);
}
