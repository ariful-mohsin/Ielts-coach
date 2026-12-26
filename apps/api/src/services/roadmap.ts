import {buildDailyPlan} from "./daily-plan.js";
import {phaseAt,mockDays,type Phase} from "./plan-lengths.js";
import {papers,sectionMinutes,stages} from "./mock-paper.js";
import {exercises,type PlanBasis} from "./next-steps.js";
import {libraryModules} from "./library-catalog.js";
export const addDays=(date:string,days:number)=>new Date(Date.parse(date+"T12:00:00Z")+days*86400000).toISOString().slice(0,10);
const roadmapLength=(from:string,to:string)=>Math.round((Date.parse(to+"T12:00:00Z")-Date.parse(from+"T12:00:00Z"))/86400000);
export function roadmapDates(today:string,examDate:string){
  const days=roadmapLength(today,examDate);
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
type DayOptions={phase?:Phase;short?:boolean};
/** One study day. `index` counts study days, so rest days never remove a skill from the rotation. */
export function buildRoadmapDay(minutes:number,weakSkills:string[],index:number,totalDays:number,scores:Record<string,number>={},basis?:PlanBasis,done?:Set<string>,options:DayOptions={}){
  const ranked=basis?.skill??buildDailyPlan(minutes,weakSkills,scores)[0].type;
  // A plan of about two weeks has no time for whole days of grammar or vocabulary. They stay as the short daily activity.
  // Longer plans give grammar and vocabulary one main day each every two weeks.
  const week=Math.floor(index/7);
  const cycle=options.short?[ranked,...practiceSkills.filter(s=>s!==ranked)]:[ranked,week%2?"vocabulary":"grammar","reading","listening","speaking",week%2?"reading":"listening","writing"];
  const focus=cycle[index%cycle.length];
  const phase=options.phase??phaseAt(index,totalDays);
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
const letter=(s:string)=>s[0].toUpperCase()+s.slice(1);
const checkOrder=["reading","listening","writing","speaking"];
/** Every activity from the first day of a plan to the day before the exam. The same input always gives the same days. */
export function buildPlan(input:{start:string;exam:string;weekdays:number[];minutes:number;weakSkills:string[];basis?:PlanBasis;done?:Set<string>}){
  const total=roadmapLength(input.start,input.exam),studies=(day:number)=>input.weekdays.includes(new Date(addDays(input.start,day)+"T12:00:00Z").getUTCDay());
  const mocks=new Map(mockDays(total,studies).map((day,i)=>[day,i])),days=Array.from({length:total},(_,i)=>i).filter(studies);
  // Papers the learner has already finished come last.
  const fresh=(p:{id:string})=>[0,1,2,3].every(s=>input.done?.has([p.id,s,"all",""].join()))?1:0,order=[...papers.slice(1),papers[0]].sort((a,b)=>fresh(a)-fresh(b));
  let review=false,checked=0;
  return days.flatMap((day,index)=>{
    const date=addDays(input.start,day),phase=phaseAt(day,total),mock=mocks.get(day);
    if(mock!==undefined){
      const paper=order[mock%order.length],again=mock>=order.length;review=true;
      return [{date,type:"full_mock",duration:175,priority:1,phase,title:`Full mock ${mock+1}: ${paper.title}${again?" (second attempt)":""}`,href:`/dashboard/full-exam?mode=full&paper=${paper.id}`,description:`Do all four sections in one sitting, without pausing. (Mock ${mock+1})`,
        reason:again?"You will have seen this paper before, so use it to train timing. Your score may look higher than it would on a new paper.":"A full mock takes longer than a normal study day. It shows how your skills hold up over a complete exam."}];
    }
    const week=Math.floor(day/28);
    if(total>=50&&week>checked&&(phase==="Foundation"||phase==="Skill practice")){
      checked=week;
      const skill=checkOrder[(week-1)%checkOrder.length],stage=stages.findIndex(s=>s.toLowerCase()===skill),paper=order[(week-1)%order.length],duration=sectionMinutes(stage,{edition:paper.id,module:"academic",kind:"skill",options:{skill:stage}});
      return [{date,type:skill,duration,priority:1,phase,title:`Progress check ${week}: ${letter(skill)}, full section`,href:`/dashboard/full-exam?mode=skill&paper=${paper.id}&skill=${stage}`,description:`Take the whole section under exam time. (Check ${week})`,reason:"A full section every four weeks gives a band estimate, and your plan follows the result."}];
    }
    const tasks=buildRoadmapDay(input.minutes,input.weakSkills,index,days.length,{},input.basis,input.done,{phase,short:total<=21}).map(t=>({...t,date}));
    if(review){review=false;tasks[0]={...tasks[0],title:"Review your full mock",href:"/dashboard/my-reports",description:"Open the mock you finished, read the explanation for every wrong answer, and write down the two mistakes that cost you most. (Session 1)",reason:"The review is where a mock helps you improve, so it gets its own study day."};}
    return tasks;
  });
}
