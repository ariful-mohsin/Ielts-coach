import {pool} from "../db/pool.js";
import {studyDate} from "./daily-plan.js";
import {learnerRecord} from "./learner-record.js";
import {planBasis,planChange,type PlanBasis} from "./next-steps.js";
import {buildPlan,roadmapDates} from "./roadmap.js";
export const roadmapTaskSelect=`id,TO_CHAR(date,'YYYY-MM-DD') AS date,task_type AS "taskType",task_description AS "taskDescription",duration,status,priority,task_title AS title,resource_path AS href,task_reason AS reason,phase`;
export type Goal={currentLevel:number;targetBand:number;examDate:string;dailyStudyMinutes:number;weakSkills:string[];restart?:boolean};
const planPhases="('Foundation','Skill practice','Mock exams','Review & readiness')";
/** Saves an optional new goal or schedule and rebuilds upcoming days in one step, so the plan always matches the profile. */
export async function generateRoadmap(userId:string, preferences?:{weekdays:number[];hour:number}, replan=false, goal?:Goal){
  if(goal)await pool.query("INSERT INTO profiles(user_id) VALUES($1) ON CONFLICT(user_id) DO NOTHING",[userId]);
  const record=await learnerRecord(userId);
  // The new goal is saved below, so the plan has to be chosen from it and not from the old profile.
  if(goal)record.profile={...record.profile,current:goal.currentLevel,target:goal.targetBand,weakSkills:goal.weakSkills};
  const basis=planBasis(record);
  const client=await pool.connect();
  try{
    await client.query("BEGIN");
    if(goal){
      const {rows:[old]}=await client.query("SELECT daily_study_minutes=$2 AND exam_date=$3::date AND weak_skills=$4::jsonb AS same FROM profiles WHERE user_id=$1 FOR UPDATE",[userId,goal.dailyStudyMinutes,goal.examDate,JSON.stringify(goal.weakSkills)]);
      replan=goal.restart||!old.same;
      await client.query("UPDATE profiles SET current_level=$1,target_band=$2,exam_date=$3,daily_study_minutes=$4,weak_skills=$5,onboarding_completed=TRUE WHERE user_id=$6",[goal.currentLevel,goal.targetBand,goal.examDate,goal.dailyStudyMinutes,JSON.stringify(goal.weakSkills),userId]);
    }
    const {rows:[profile]}=await client.query(`SELECT study_weekdays AS weekdays,daily_study_minutes AS minutes,weak_skills AS "weakSkills",TO_CHAR(exam_date,'YYYY-MM-DD') AS "examDate",onboarding_completed AS complete,TO_CHAR(plan_started_on,'YYYY-MM-DD') AS "planStart",TO_CHAR(roadmap_started_on,'YYYY-MM-DD') AS start FROM profiles WHERE user_id=$1 FOR UPDATE`,[userId]);
    if(!profile?.complete||!profile.minutes||!profile.examDate)throw new Error("Complete your learning profile before building a roadmap.");
    const today=studyDate(),dates=roadmapDates(today,profile.examDate);
    // Plans made before phases had lengths are rebuilt once.
    if(!profile.planStart)replan=true;
    const start=goal?.restart?today:[profile.planStart??profile.start??today,today].sort()[0];
    if(preferences){
      await client.query("UPDATE profiles SET study_weekdays=$2,study_hour=$3 WHERE user_id=$1",[userId,preferences.weekdays,preferences.hour]);
      profile.weekdays=preferences.weekdays;
      await client.query(`DELETE FROM study_plans s WHERE user_id=$1 AND date>$2 AND status='pending' AND phase IN ${planPhases} AND NOT (EXTRACT(DOW FROM date)::int=ANY($3::smallint[])) AND NOT EXISTS(SELECT 1 FROM full_mocks m WHERE m.plan_id=s.id)`,[userId,today,preferences.weekdays]);
      replan=true;
    }
    // A changed goal reschedules upcoming days nobody has worked on. Finished, skipped, started and booked activities stay.
    // A new plan starts today, so it also replaces what was waiting today.
    if(replan)await client.query(`DELETE FROM study_plans s WHERE user_id=$1 AND date>${goal?.restart?"=":""}$2 AND status='pending' AND ((phase IS NULL AND task_type<>'full_mock') OR phase IN ${planPhases})
      AND NOT EXISTS(SELECT 1 FROM study_plans o WHERE o.user_id=$1 AND o.date=s.date AND o.status<>'pending') AND NOT EXISTS(SELECT 1 FROM full_mocks m WHERE m.plan_id=s.id)`,[userId,today]);
    const existing=await client.query(`SELECT DISTINCT TO_CHAR(date,'YYYY-MM-DD') AS date FROM study_plans WHERE user_id=$1 AND date>=$2 AND date<$3`,[userId,today,profile.examDate]);
    const present=new Set(existing.rows.map(r=>r.date));
    // Count from the plan's first day, so an update later on does not restart the first phase.
    const tasks=buildPlan({start,exam:profile.examDate,weekdays:profile.weekdays,minutes:Number(profile.minutes),weakSkills:profile.weakSkills??[],basis,done:record.done}).filter(task=>task.date>=today&&!present.has(task.date));
    if(tasks.length)await client.query(`INSERT INTO study_plans(user_id,date,task_type,task_description,duration,priority,task_title,resource_path,task_reason,phase) SELECT $1,x.date::date,x.type,x.description,x.duration,x.priority,x.title,x.href,x.reason,x.phase FROM jsonb_to_recordset($2::jsonb) AS x(date text,type text,description text,duration smallint,priority smallint,title text,href text,reason text,phase text)`,[userId,JSON.stringify(tasks)]);
    await client.query("UPDATE profiles SET roadmap_started_on=COALESCE(roadmap_started_on,(SELECT MIN(date) FROM study_plans WHERE user_id=$1 AND date<=$2::date),$2::date),roadmap_ends_on=$3::date-1,plan_basis=$4,plan_started_on=$5::date WHERE user_id=$1",[userId,today,profile.examDate,JSON.stringify(basis),start]);
    await client.query("COMMIT");
    return {addedTasks:tasks.length,days:dates.length,endDate:dates.at(-1),preservedDays:present.size};
  }catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();}
}
/** Reschedules upcoming untouched days when a new result changes what the learner needs most. */
export async function adaptPlan(userId:string){
  const {rows:[p]}=await pool.query(`SELECT plan_basis AS basis,roadmap_started_on IS NOT NULL AND exam_date>$2::date AS active FROM profiles WHERE user_id=$1`,[userId,studyDate()]);
  if(!p?.active)return;
  const lines=planChange(p.basis as PlanBasis|null,planBasis(await learnerRecord(userId)));
  if(!lines.length)return;
  await generateRoadmap(userId,undefined,true);
  await pool.query("UPDATE profiles SET plan_change=$2 WHERE user_id=$1",[userId,JSON.stringify({date:studyDate(),lines})]);
}
export async function getRoadmap(userId:string){
  const {rows:[profile]}=await pool.query(`SELECT study_weekdays AS weekdays,study_hour AS hour,current_level::double precision AS "currentLevel",target_band::double precision AS "targetBand",TO_CHAR(exam_date,'YYYY-MM-DD') AS "examDate",daily_study_minutes AS "dailyStudyMinutes",TO_CHAR(roadmap_started_on,'YYYY-MM-DD') AS "startDate",TO_CHAR(roadmap_ends_on,'YYYY-MM-DD') AS "endDate",weak_skills AS "weakSkills",onboarding_completed AS complete FROM profiles WHERE user_id=$1`,[userId]);
  const tasks=await pool.query(`SELECT ${roadmapTaskSelect} FROM study_plans WHERE user_id=$1 AND date>=COALESCE($2::date,CURRENT_DATE-30) AND (date<=COALESCE($3::date,CURRENT_DATE+365) OR task_type='full_mock') ORDER BY date,priority,created_at`,[userId,profile?.startDate??null,profile?.endDate??null]);
  return {profile:profile??{currentLevel:null,targetBand:null,examDate:null,dailyStudyMinutes:null,startDate:null,endDate:null,weakSkills:[],complete:false},today:studyDate(),tasks:tasks.rows};
}
