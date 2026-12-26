import test from "node:test";
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
const base=process.env.E2E_BASE_URL??"http://localhost:4000";
test("scheduled full exam survives reload, locks sections and produces one private result",{skip:process.env.RUN_E2E!=="true"},async()=>{
  const session=async()=>{
    const res=await fetch(base+"/api/auth/register",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"Mock Student",email:randomUUID()+"@example.test",password:"TestPass1234"})});
    assert.equal(res.status,201);return res.headers.get("set-cookie")!.split(";")[0];
  };
  const cookie=await session();
  const request=async(path:string,method="GET",data?:unknown,actor=cookie)=>fetch(base+path,{method,headers:{Cookie:actor,"Content-Type":"application/json"},body:data?JSON.stringify(data):undefined});
  const today=new Date().toLocaleDateString("en-CA",{timeZone:"Asia/Dhaka"});
  const plan=await(await request("/api/coach/plan/mock","POST",{date:today})).json() as any;
  assert.ok(plan.id);
  const id=randomUUID(),path="/api/mocks/"+id;
  assert.equal((await request("/api/mocks","POST",{module:"academic",id,planId:plan.id})).status,200);
  const resumed=await request("/api/mocks","POST",{module:"academic",id:randomUUID(),planId:plan.id});
  assert.equal((await resumed.json() as any).id,id);
  const first=await(await request(path)).json() as any;assert.equal(first.stage,0);
  assert.equal(first.groups.flatMap((g:any)=>g.prompts).length,40);
  assert.equal((await request(path,"PUT",{stage:1,version:0,advance:true,answers:{}})).status,409);
  assert.equal((await request(path,"PUT",{stage:0,version:0,advance:false,answers:{"0.0":"Sunday"}})).status,200);
  assert.equal((await(await request(path)).json() as any).answers["0.0"],"Sunday");
  for(let stage=0;stage<4;stage++){
    const active=await(await request(path)).json() as any;assert.equal(active.stage,stage);
    if(stage===3){
      const sound=Buffer.from("RIFF-test-audio-fixture");
      const saved=await fetch(base+path+"/recordings/0",{method:"PUT",headers:{Cookie:cookie,"Content-Type":"audio/wav"},body:sound});
      assert.equal(saved.status,204,await saved.text());
      assert.deepEqual(Buffer.from(await (await fetch(base+path+"/recordings/0",{headers:{Cookie:cookie}})).arrayBuffer()),sound);
    }
    const data={stage,version:active.version,answers:stage===2?{"0":"An original response"}:active.answers,advance:true};
    const r=await request(path,"PUT",data);assert.equal(r.status,200,await r.text());
    assert.equal((await request(path,"PUT",data)).status,409);
  }
  const result=await(await request(path)).json() as any;assert.equal(result.stage,4);assert.equal(result.review[0].filter((x:any)=>x.correct).length,1);
  assert.equal(result.review[1].length,40);assert.equal(result.writing[0].answer,"An original response");assert.deepEqual(result.recordings,[0]);
  assert.equal((await(await request("/api/coach/dashboard")).json() as any).tasks.find((t:any)=>t.id===plan.id).status,"completed");
  const reopened=await request("/api/mocks","POST",{module:"academic",id:randomUUID(),planId:plan.id});
  assert.equal((await reopened.json() as any).id,id);
  const other=await session();assert.equal((await request(path,"GET",undefined,other)).status,404);
  assert.equal((await request(path+"/recordings/0","GET",undefined,other)).status,404);
});
