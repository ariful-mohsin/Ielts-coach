import {test,after} from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import pg from "pg";
const enabled=process.env.RUN_E2E==="true"&&!!process.env.DATABASE_URL,base=process.env.E2E_BASE_URL??"http://localhost:4425";
const db=enabled?new pg.Pool({connectionString:process.env.DATABASE_URL}):null;
let cookie="",user="";
const call=(path:string,method="GET",body?:unknown)=>fetch(base+path,{method,headers:{"content-type":"application/json",cookie},body:body?JSON.stringify(body):undefined});
const goal={currentLevel:5,targetBand:6.5,examDate:new Date(Date.now()+40*864e5).toISOString().slice(0,10),dailyStudyMinutes:60,weakSkills:["reading"]};
const start=async(extra:object)=>{const id=randomUUID();const r=await call("/api/mocks","POST",{id,module:"academic",paper:"coach-2",kind:"part",skill:1,part:0,prompt:"",planId:null,...extra});assert.ok(r.ok,await r.clone().text());return id;};
after(()=>db?.end());
test("answers sent as the timer ends count, later ones do not",{skip:!enabled},async()=>{
  const email=`fix-${Date.now()}@example.test`,r=await call("/api/auth/register","POST",{name:"Fix",email,password:"Practice-test-123"});cookie=r.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");
  user=(await db!.query("SELECT id FROM users WHERE email=$1",[email])).rows[0].id;
  assert.ok((await call("/api/coach/onboarding","PUT",goal)).ok);
  for(const [late,saved] of [[5,true],[30,false]] as const){
    const id=await start({});await db!.query("UPDATE full_mocks SET deadline=now()-$2*interval '1 second' WHERE id=$1",[id,late]);
    assert.ok((await call("/api/mocks/"+id,"PUT",{stage:1,version:0,answers:{"0.0":"TRUE"},advance:true})).ok);
    const d=await(await call("/api/mocks/"+id)).json() as any;assert.equal(d.review[1][0].answer==="TRUE",saved);
  }
});
test("booking the same mock day twice keeps one booking",{skip:!enabled},async()=>{
  const date=new Date(Date.now()+20*864e5).toISOString().slice(0,10);
  for(let i=0;i<2;i++)assert.equal((await call("/api/coach/plan/mock","POST",{date})).status,200);
  assert.equal((await db!.query("SELECT 1 FROM study_plans WHERE user_id=$1 AND task_type='full_mock' AND date=$2",[user,date])).rowCount,1);
});
test("changing study days keeps a task whose test is open",{skip:!enabled},async()=>{
  const {rows:[task]}=await db!.query("SELECT id,EXTRACT(DOW FROM date)::int AS dow FROM study_plans WHERE user_id=$1 AND date>CURRENT_DATE+2 AND task_type='reading' AND resource_path LIKE '/dashboard/full-exam%' LIMIT 1",[user]);
  const id=await start({});await db!.query("UPDATE full_mocks SET plan_id=$2 WHERE id=$1",[id,task.id]);
  assert.ok((await call("/api/coach/plan/schedule","PUT",{weekdays:[0,1,2,3,4,5,6].filter(d=>d!==task.dow),hour:18})).ok);
  assert.equal((await db!.query("SELECT 1 FROM study_plans WHERE id=$1",[task.id])).rowCount,1);
});
