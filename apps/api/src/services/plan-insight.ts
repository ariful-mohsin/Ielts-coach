import {pool} from "../db/pool.js";
import {studyDate} from "./daily-plan.js";
import {addDays,assignedPart} from "./roadmap.js";
import {overallBand} from "./bands.js";
import {learnerRecord,skillNames as skills} from "./learner-record.js";
import {nextSteps} from "./next-steps.js";
import {nearestLength,phaseDays,phaseText,planLengths} from "./plan-lengths.js";
export {overallBand};
/** Planning assumption shown to the learner: study hours needed to move up one full band. Progress varies a lot. */
export const hoursPerBand=200;
const half=(n:number)=>Math.floor(n*2)/2;
const days=(from:string,to:string)=>Math.round((Date.parse(to+"T12:00:00Z")-Date.parse(from+"T12:00:00Z"))/86400000);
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
  const [record,active,late,{rows:[adapted]},mocks]=await Promise.all([learnerRecord(user),
    pool.query(`SELECT MAX(d)::text AS last FROM (SELECT study_date AS d FROM library_activity WHERE user_id=$1 UNION ALL SELECT date FROM study_plans WHERE user_id=$1 AND status='completed' AND date<=$2::date UNION ALL SELECT (updated_at AT TIME ZONE 'Asia/Dhaka')::date FROM full_mocks WHERE user_id=$1) x`,[user,today]),
    pool.query(`SELECT COUNT(*)::int AS missed FROM study_plans WHERE user_id=$1 AND status='pending' AND date<$2::date AND date>=$2::date-30`,[user,today]),
    pool.query("SELECT plan_change AS change FROM profiles WHERE user_id=$1",[user]),
    pool.query("SELECT date::text FROM study_plans WHERE user_id=$1 AND task_type='full_mock' AND status='pending' AND date>=$2::date ORDER BY date",[user,today])]);
  const {profile:p,evidence}=record;
  const current=skills.map(s=>({skill:s,latest:evidence[s].at(-1)??null}));
  const measured=current.filter(c=>c.latest),complete=measured.length===4;
  const start=p?.current??null,estimate=complete?overallBand(measured.map(c=>c.latest!.band)):start;
  const weekdays:number[]=p?.weekdays??[0,1,2,3,4,5,6];
  const goal=p?.exam&&p.exam>today&&p.minutes&&p.target!=null&&estimate!=null?goalCheck({current:estimate,target:p.target,today,examDate:p.exam,minutes:p.minutes,weekdays}):null;
  // Overall points exist only from the day every skill has a result.
  const dates=[...new Set(skills.flatMap(s=>evidence[s].map(e=>e.date)))].sort();
  const measuredPoints=dates.flatMap(date=>{const upTo=skills.map(s=>evidence[s].filter(e=>e.date<=date).at(-1));return upTo.every(Boolean)?[{date,band:overallBand(upTo.map(e=>e!.band))}]:[];});
  const began=p?.start??p?.joined??today;
  const plan=p?.planStart&&p.exam&&p.exam>p.planStart?(()=>{const total=days(p.planStart,p.exam),{label,about}=nearestLength(total);return {label,about,total,from:p.planStart as string,
    phases:phaseDays(total).map(x=>({name:x.name,text:phaseText[x.name],from:addDays(p.planStart,x.from),to:addDays(p.planStart,x.to)}))};})():null;
  const gain=goal?goal.available/hoursPerBand:0;
  const skillPaths=current.map(c=>{const now=c.latest?.band??start;return {...c,now,byExam:now===null||!goal?null:Math.max(now,Math.min(9,half(now+gain))),history:evidence[c.skill].map(({date,band})=>({date,band}))};});
  const last=active.rows[0].last as string|null;
  return {today,daysAway:last?Math.max(0,days(last,today)-1):0,missed:late.rows[0].missed,skills:skillPaths,plan,lengths:planLengths.map(({phases,...l})=>l),start,estimate,estimateSource:complete?"your latest result in each skill":"the level you entered",
    target:p?.target??null,examDate:p?.exam??null,began,mocks:mocks.rows.map(r=>r.date),mocksBegin:mocks.rows[0]?.date??null,points:measuredPoints,goal,steps:nextSteps(record),change:adapted?.change??null,hoursPerBand};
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
