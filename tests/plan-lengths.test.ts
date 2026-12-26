import {test} from "node:test";
import assert from "node:assert/strict";
import {planLengths,nearestLength,phaseDays,mockDays} from "../apps/api/src/services/plan-lengths.ts";
import {addDays,buildPlan} from "../apps/api/src/services/roadmap.ts";
const label=(n:number)=>nearestLength(n).label;
test("every number of days gets the closest ready-made plan, and an exact tie gets the shorter one",()=>{
  assert.deepEqual(planLengths.map(l=>l.days),[7,15,30,60,90,120,180,270,365]);
  for(const l of planLengths)assert.equal(nearestLength(l.days),l);
  // Below, above, and exactly halfway.
  assert.equal(label(25),"1 month");assert.equal(label(22),"15 days");assert.equal(label(23),"1 month");
  assert.equal(label(11),"7 days");assert.equal(label(12),"15 days");
  for(const [tie,shorter] of [[45,"1 month"],[75,"2 months"],[105,"3 months"],[150,"4 months"],[225,"6 months"]] as [number,string][]){assert.equal(label(tie),shorter);assert.notEqual(label(tie+1),shorter);}
  assert.equal(label(1),"7 days");assert.equal(label(365),"12 months");
});
test("phases cover every day of a plan once, in order, for all 365 lengths",()=>{
  for(let total=1;total<=365;total++){
    const phases=phaseDays(total);let next=0;
    for(const p of phases){assert.equal(p.from,next);assert.ok(p.to>=p.from);next=p.to+1;}
    assert.equal(next,total,`${total} days`);
  }
});
test("full mocks fall on study days, never on the last two days, with room to review each one",()=>{
  for(let total=1;total<=365;total++)for(const week of [[0,1,2,3,4,5,6],[1,3,5]]){
    const days=mockDays(total,d=>week.includes(d%7));
    assert.equal(new Set(days).size,days.length);
    for(const [i,d] of days.entries()){assert.ok(week.includes(d%7));assert.ok(d<=total-3);if(i)assert.ok(d>days[i-1]);}
    if(total>=7&&week.length===7)assert.ok(days.length>=1);
  }
});
test("a plan fills each study day up to the day before the exam and gives every exam skill main sessions",()=>{
  const start="2026-12-27";
  for(const {days:total,mocks} of planLengths){
    const weekdays=[0,1,2,4,6],tasks=buildPlan({start,exam:addDays(start,total),weekdays,minutes:60,weakSkills:["writing"]});
    const expected=Array.from({length:total},(_,i)=>addDays(start,i)).filter(d=>weekdays.includes(new Date(d+"T12:00:00Z").getUTCDay()));
    assert.deepEqual([...new Set(tasks.map(t=>t.date))],expected);
    assert.equal(tasks.filter(t=>t.type==="full_mock").length,mocks,total+" days");
    if(total>=15)for(const s of ["listening","reading","writing","speaking"])assert.ok(tasks.some(t=>t.type===s&&t.duration>=40),`${s} in ${total} days`);
  }
});
test("a paper already finished in full is scheduled last",()=>{
  const plan=(done?:Set<string>)=>buildPlan({start:"2026-12-27",exam:addDays("2026-12-27",30),weekdays:[0,1,2,3,4,5,6],minutes:60,weakSkills:[],done}).filter(t=>t.type==="full_mock").map(t=>t.href);
  const first=plan()[0],paper=new URL(first,"http://x").searchParams.get("paper");
  const after=plan(new Set([0,1,2,3].map(s=>[paper,s,"all",""].join())));
  assert.equal(after[2],first);assert.notEqual(after[0],first);
});
test("starting a new plan replaces unfinished work from today and keeps what was finished or booked",{skip:process.env.RUN_E2E!=="true"},async()=>{
  const base=process.env.E2E_BASE_URL??"http://localhost:4000";
  const register=await fetch(base+"/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Length Student",email:crypto.randomUUID()+"@example.test",password:"TestPass1234"})});
  const cookie=register.headers.get("set-cookie")!.split(";")[0];
  const call=async(path:string,method="GET",data?:unknown)=>{const r=await fetch(base+path,{method,headers:{Cookie:cookie,"Content-Type":"application/json"},body:data?JSON.stringify(data):undefined});assert.ok(r.status<300,path+" "+r.status);return r.json() as any;};
  const {today,lengths}=await call("/api/coach/plan/lengths");assert.equal(lengths.length,9);
  const goal=(days:number)=>({currentLevel:5,targetBand:6.5,examDate:addDays(today,days),dailyStudyMinutes:120,weakSkills:[],restart:true});
  await call("/api/coach/onboarding","PUT",goal(60));
  const first=(await call("/api/coach/plan/roadmap")).tasks.filter((t:any)=>t.date===today);
  await call("/api/coach/plan/"+first[0].id,"PATCH",{status:"completed"});
  const booked=addDays(today,9);await call("/api/coach/plan/mock","POST",{date:booked});
  await call("/api/coach/onboarding","PUT",goal(25));
  const {tasks}=await call("/api/coach/plan/roadmap"),{plan,mocks}=await call("/api/coach/plan/insight");
  assert.equal(plan.label,"1 month");assert.equal(plan.total,25);assert.equal(plan.from,today);assert.equal(plan.phases.at(-1).to,addDays(today,24));
  assert.equal(tasks.find((t:any)=>t.id===first[0].id).status,"completed");
  assert.ok(mocks.includes(booked));
  await call("/api/coach/plan/mock","POST",{date:mocks.at(-1)});
  assert.equal((await call("/api/coach/plan/insight")).mocks.length,mocks.length,"booking a day with a planned mock does not add a second one");
  assert.ok(tasks.every((t:any)=>t.date<=addDays(today,24)));
  assert.equal(new Set(tasks.map((t:any)=>t.date)).size,25);
});
