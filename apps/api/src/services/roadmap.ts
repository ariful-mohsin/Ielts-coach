import {buildDailyPlan} from "./daily-plan.js";
import {papers,sectionMinutes,stages} from "./mock-paper.js";
import {exercises,type PlanBasis} from "./next-steps.js";
import {libraryModules} from "./library-catalog.js";
export const addDays=(date:string,days:number)=>new Date(Date.parse(date+"T12:00:00Z")+days*86400000).toISOString().slice(0,10);
export function roadmapDates(today:string,examDate:string){
  const days=Math.round((Date.parse(examDate+"T12:00:00Z")-Date.parse(today+"T12:00:00Z"))/86400000);
  if(!Number.isFinite(days)||days<1||days>365)throw new Error("Choose an exam date within the next 365 days to build your roadmap.");
  return Array.from({length:days},(_,i)=>addDays(today,i));
}
const modules:Record<string,string>={writing:"03-writing",speaking:"04-speaking",reading:"02-reading",listening:"01-listening",grammar:"05-grammar",vocabulary:"06-vocabulary"};
const guides:Record<string,string>={writing:"Plan a response, write it in your own words, then check whether every part of the question is answered.",speaking:"Choose a prompt, rehearse aloud and record an answer. Listen back for pauses and unclear wording.",reading:"Answer the timed reading passage, then check the evidence for each mistake in your results.",listening:"Listen once and answer the timed questions, then follow the transcript for anything you missed.",grammar:"Complete the grammar quiz and create three original sentences using the structures you found difficult.",vocabulary:"Study one topic, pronounce each word and write an example. Rate only words you genuinely recall."};
// Whole parts, shorter reading exercises on one question type, and complete 40-question sections and speaking interviews, for sessions long enough to hold them.
const sessions=exercises.map((all,stage)=>stage===2?all:[...all.filter(e=>!e.type||(stage===1&&e.minutes<20)),...[...papers.slice(1),papers[0]].map(paper=>({key:[paper.id,stage,"all",""].join(),type:undefined,minutes:sectionMinutes(stage,{edition:paper.id,module:"academic",kind:"skill",options:{skill:stage}}),title:`${stages[stage]}: ${paper.title}, full section`,href:`/dashboard/full-exam?mode=skill&paper=${paper.id}&skill=${stage}`}))]);
/** One specific timed exercise that fits the planned time, rotating so that parts are not repeated early. */
export function assignedPart(skill:string,turn:number,duration:number,done?:Set<string>,type?:string){
  const stage=stages.findIndex(s=>s.toLowerCase()===skill);
  const fits=(type?exercises[stage]?.filter(e=>e.type===type):sessions[stage])?.filter(e=>e.minutes<=duration+2);
  // Repeat an exercise only when every one that fits has been done.
  const fresh=fits?.filter(e=>!done?.has(e.key)),all=fresh?.length?fresh:fits;
  if(!all?.length)return null;
  // Prefer the longest exercises that fit, so a long session is not filled by a five-minute task.
  const longest=Math.max(...all.map(e=>e.minutes)),best=all.filter(e=>e.minutes>=longest-4);
  const {title,href}=best[turn%best.length];return {title,href};
}
const practiceSkills=["listening","reading","writing","speaking"];
/** Splits a study day into one focus, other exam skills when there is room, and one short support activity. */
export function splitDay(minutes:number,focus:string,index:number){
  const support=minutes<25||(minutes>=60&&!practiceSkills.includes(focus))?0:minutes<45?10:minutes<60?15:20,practice=minutes-support;
  const first=practice<60?practice:Math.min(60,Math.ceil(practice*.6/5)*5);
  const day=[{type:focus,duration:first}];
  const others=practiceSkills.filter(s=>s!==focus);
  for(let left=practice-first,i=index;left>0;i++){
    if(left<15&&day.length>1){day[day.length-1].duration+=left;break;}
    const duration=Math.min(60,left);day.push({type:others[i%others.length],duration});left-=duration;
  }
  if(support)day.push({type:focus==="vocabulary"||(focus!=="grammar"&&index%2)?"grammar":"vocabulary",duration:support});
  return day;
}
export function buildRoadmapDay(minutes:number,weakSkills:string[],index:number,totalDays:number,scores:Record<string,number>={},basis?:PlanBasis,done?:Set<string>){
  const ranked=basis?.skill??buildDailyPlan(minutes,weakSkills,scores)[0].type;
  const cycle=[ranked,"grammar","reading","listening","speaking","vocabulary","writing"];
  const focus=cycle[index%cycle.length];
  const phase=index/Math.max(1,totalDays)>=.8?"Review & readiness":index/Math.max(1,totalDays)>=.35?"Skill practice":"Foundation";
  return splitDay(minutes,focus,index).map(({type:skill,duration},i)=>{
    const mod=libraryModules.find(m=>m.slug===modules[skill]);
    const lesson=mod?.videos[(Math.floor(index/7)+i)%(mod?.videos.length??1)];
    const learn=phase==="Foundation"&&i===0&&lesson;
    const review=phase==="Review & readiness"&&index%3===2&&i===0;
    // Every second session in a skill goes to its weakest question type.
    const weak=(Math.floor(index/2)+i)%2===0?basis?.types.find(t=>t.skill===skill):undefined;
    const targeted=weak&&assignedPart(skill,index+i,duration,done,weak.type);
    const exercise=targeted||assignedPart(skill,index+i,duration,done);
    const habit=basis?.habits.length?basis.habits[Math.floor(index/2)%basis.habits.length]:undefined;
    if(habit&&skill==="grammar"&&!review)return {type:skill,duration,priority:i+1,title:`${habit.label}: ${habit.lesson.title}`,href:habit.lesson.href,phase,description:`Watch the lesson, then write five sentences of your own that use it correctly. (Session ${i+1})`,reason:`Corrected ${habit.count} times in your recent writing checks.`};
    const title=learn?lesson.title:review?"Review your mistakes and rehearse your next step":exercise?.title??`${skill[0].toUpperCase()+skill.slice(1)}: ${i===0?"focused practice":"daily review"}`;
    const href=learn?`/dashboard/content-library/${mod!.slug}?video=${lesson.id}`:review?"/dashboard/my-reports":exercise?.href??(practiceSkills.includes(skill)?`/practice/${skill}`:`/dashboard/${skill}`);
    const description=learn?"Watch the selected lesson, read the module notes, and write three takeaways in your personal notes.":review?"Open your saved attempts, explain the mistakes, and choose one exercise to retry. If you have no saved attempt yet, start a short practice session.":(guides[skill]??"Review your study notes and practise the skill.")+(habit&&skill==="writing"?` Before you finish, check for one thing: ${habit.label[0].toLowerCase()+habit.label.slice(1)}.`:"");
    const reason=targeted&&!learn&&!review?`You got ${weak.right} of your last ${weak.total} ${weak.typeName} answers right, so this session practises only that.`:i===0?skill===ranked&&basis?`${basis.why}, so it gets an extra session each week.`:`${phase}: ${skill} is today's focus. Your priority skill (${ranked}) receives an extra weekly session.`:practiceSkills.includes(skill)?"A second exam skill each day keeps all four moving towards your target.":"A short supporting activity reinforces vocabulary and accurate English alongside your main skill.";
    return {type:skill,duration,priority:i+1,title,href,description:description+` (Session ${i+1})`,phase,reason};
  });
}
