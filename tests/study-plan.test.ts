import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {addDays} from "../apps/api/src/services/roadmap.js";
import {studyDate} from "../apps/api/src/services/daily-plan.js";
import {papers} from "../apps/api/src/services/mock-paper.js";
const base=process.env.E2E_BASE_URL??"http://localhost:4000";
test("study plan opens exact exercises, ticks them off and feeds the score path",{skip:process.env.RUN_E2E!=="true"},async()=>{
  const register=await fetch(base+"/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Plan Student",email:randomUUID()+"@example.test",password:"TestPass1234"})});
  const cookie=register.headers.get("set-cookie")!.split(";")[0];
  const request=async(path:string,method="GET",data?:unknown)=>{const r=await fetch(base+path,{method,headers:{Cookie:cookie,"Content-Type":"application/json"},body:data?JSON.stringify(data):undefined});return {status:r.status,body:r.status===204?null:await r.json() as any};};
  const today=studyDate();
  assert.equal((await request("/api/coach/plan/insight")).body.goal,null);
  assert.equal((await request("/api/coach/onboarding","PUT",{currentLevel:5.5,targetBand:7,examDate:addDays(today,60),dailyStudyMinutes:90,weakSkills:["reading"]})).status,200);
  assert.ok((await request("/api/coach/plan/roadmap","POST",{})).status<300);
  const before=(await request("/api/coach/plan/insight")).body;
  assert.equal(before.estimate,5.5);assert.equal(before.goal.achievable,false);assert.equal(before.daysAway,0);assert.ok(before.steps.length);
  const tasks=(await request("/api/coach/plan/roadmap")).body.tasks as any[];
  const task=tasks.find(t=>t.href?.startsWith("/dashboard/full-exam?mode=part"));assert.ok(task);
  assert.ok(!tasks.some(t=>t.href?.startsWith("/practice/")&&t.duration>=20));
  // The browser asks for something else; the saved task still decides what is practised.
  const q=new URL(task.href,"https://x.test").searchParams,id=randomUUID();
  assert.equal((await request("/api/mocks","POST",{id,module:"academic",kind:"part",paper:"town-1",skill:3,planId:task.id})).status,200);
  const attempt=(await request("/api/mocks/"+id)).body;
  assert.equal(attempt.edition,q.get("paper"));assert.equal(attempt.stage,Number(q.get("skill")));
  assert.doesNotMatch(JSON.stringify(attempt.groups),/"(key|ev|evidence)":/);assert.equal(attempt.review,undefined);
  assert.equal((await request("/api/mocks/"+id,"PUT",{stage:attempt.stage,version:0,advance:true,answers:{}})).status,200);
  assert.equal((await request("/api/coach/plan/roadmap")).body.tasks.find((t:any)=>t.id===task.id).status,"completed");
  // A whole reading test gives a band.
  const paper=papers[1],skill=randomUUID(),answers=Object.fromEntries(paper.reading.flatMap((p,i)=>p.blocks.flatMap(b=>b.questions).map((x,j)=>[i+"."+j,x.key.split("|")[0]])));
  assert.equal((await request("/api/mocks","POST",{id:skill,module:"academic",kind:"skill",paper:paper.id,skill:1})).status,200);
  assert.equal((await request("/api/mocks/"+skill,"PUT",{stage:1,version:0,advance:true,answers})).status,200);
  const after=(await request("/api/coach/plan/insight")).body;
  assert.equal(after.skills.find((s:any)=>s.skill==="reading").latest.band,9);assert.equal(after.estimate,5.5);
  assert.equal((await request("/api/reports/progress")).body.skills.reading,9);
  const light=await request("/api/coach/plan/lighter-day","POST",{});assert.equal(light.status,200);
  const left=(await request("/api/coach/plan/roadmap")).body.tasks.filter((t:any)=>t.date===today&&t.status==="pending");
  assert.equal(left.reduce((n:number,t:any)=>n+t.duration,0),light.body.minutes);
  // A new daily time reschedules upcoming days but keeps finished work and booked mocks.
  const mock=(await request("/api/coach/plan/mock","POST",{date:addDays(today,40)})).body;
  assert.equal((await request("/api/coach/onboarding","PUT",{currentLevel:5.5,targetBand:7,examDate:addDays(today,80),dailyStudyMinutes:45,weakSkills:["reading"]})).status,200);
  const replanned=(await request("/api/coach/plan/roadmap")).body.tasks as any[];
  const total=(date:string)=>replanned.filter(t=>t.date===date).reduce((n,t)=>n+t.duration,0);
  const free=addDays(today,task.date===addDays(today,1)?2:1);
  assert.equal(total(free),45);assert.equal(total(addDays(today,70)),45);
  assert.equal(replanned.find(t=>t.id===task.id).status,"completed");assert.ok(replanned.some(t=>t.id===mock.id));
});
