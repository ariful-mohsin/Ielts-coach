import {pool} from "../db/pool.js";
import {AiError,withAllowance} from "./ai/index.js";
import {describeMistake} from "./mistakes.js";
import {groupsFor} from "./mock-paper.js";
import {adaptPlan} from "./roadmap-store.js";
import {checkWriting,type Task} from "./writing-check.js";
export type NewCheck={source:"pasted"|"mock"|"practice";sourceId:string|null;task:Task;question:string;figures:string;response:string;counts:boolean};
/** Saves the text first, so it survives a missing or busy AI service. */
export async function saveCheck(user:string,check:NewCheck):Promise<string>{
  const {rows:[row]}=await pool.query(`INSERT INTO writing_checks(user_id,source,source_id,task,question,figures,response,target,counts)
    SELECT $1,$2,$3,$4,$5,$6,$7,GREATEST(5,LEAST(9,COALESCE((SELECT target_band FROM profiles WHERE user_id=$1),7))),$8
    ON CONFLICT(user_id,source,source_id) DO UPDATE SET source=excluded.source RETURNING id`,[user,check.source,check.sourceId,check.task,check.question,check.figures,check.response,check.counts]);
  return row.id;
}
/** Marks a saved text. Runs after the request has been answered, because a careful check can take a minute or more. */
export async function runCheck(id:string){
  const {rows:[row]}=await pool.query(`UPDATE writing_checks SET status='pending',problem=NULL,started_at=now() WHERE id=$1 AND (status='failed' OR started_at=created_at OR started_at<now()-interval '10 minutes') AND status<>'completed'
    RETURNING user_id AS user,task,question,figures,response,target::float AS target`,[id]);
  if(!row)return;
  try{
    const result=await withAllowance(row.user,"writing",()=>checkWriting(row));
    await pool.query("UPDATE writing_checks SET status='completed',result=$2,overall_band=$3 WHERE id=$1",[id,JSON.stringify(result),result.overall]);
    const counts=new Map<string,number>();
    for(const c of result.corrections)counts.set(c.type,(counts.get(c.type)??0)+1);
    for(const [type,n] of counts)await pool.query(`INSERT INTO student_weaknesses(user_id,skill,category,label,occurrence_count) VALUES($1,'writing',$2,$3,$4)
      ON CONFLICT(user_id,skill,category) DO UPDATE SET occurrence_count=student_weaknesses.occurrence_count+$4,label=EXCLUDED.label,last_seen_at=now()`,[row.user,type,describeMistake(type)!.label,n]);
  }catch(error){
    if(!(error instanceof AiError)||error.cause)console.error("Writing check failed",id,error);
    await pool.query("UPDATE writing_checks SET status='failed',problem=$2 WHERE id=$1 AND status='pending'",[id,error instanceof AiError?error.message:"Something went wrong while checking. Your text is saved. Please try again."]);
    return;
  }
  await adaptPlan(row.user).catch(error=>console.error("Plan update failed",error));
}
/** The question and answer of one task in a finished test. */
export async function mockTask(user:string,mock:string,part:number):Promise<NewCheck|null>{
  const {rows:[row]}=await pool.query("SELECT edition,module,kind,options,responses FROM full_mocks WHERE id=$1 AND user_id=$2 AND stage=4",[mock,user]);
  const group=row&&groupsFor(2,row)[part],response=row?.responses[2]?.[part]?.trim();
  if(!group||!response)return null;
  const second=row.kind==="custom"||(row.kind==="part"?row.options.part:part)===1;
  return {source:"mock",sourceId:mock+":"+part,task:second?"task_2":row.module==="general"?"general_1":"academic_1",question:group.text,figures:group.visual?JSON.stringify(group.visual):"",response,counts:true};
}
export async function practiceTask(user:string,attempt:string):Promise<NewCheck|null>{
  const {rows:[row]}=await pool.query("SELECT a.response_text AS response,t.prompt,t.task_type AS type,t.category FROM writing_attempts a JOIN writing_tasks t ON t.id=a.task_id WHERE a.id=$1 AND a.user_id=$2",[attempt,user]);
  return row?{source:"practice",sourceId:attempt,task:row.type==="task_2"?"task_2":/letter|general/i.test(row.category)?"general_1":"academic_1",question:row.prompt,figures:"",response:row.response,counts:true}:null;
}
