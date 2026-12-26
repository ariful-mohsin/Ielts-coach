import {createServer} from "node:http";
import {test,after,before} from "node:test";
import assert from "node:assert/strict";
const enabled=process.env.RUN_AI_E2E==="true",base=process.env.E2E_BASE_URL??"http://localhost:4425";
/** A stand-in for Gemini, used only by this test. Start the API with GEMINI_BASE_URL=http://127.0.0.1:4499 and GEMINI_API_KEY=test. */
const essay=Array.from({length:18},()=>"People is working from home because it saves time and money for many family in the city.").join(" ")+" Governments should support this change.";
const sent:{body:any;key:unknown;model:string}[]=[];
let limited=false,shape:(body:any)=>unknown=()=>({});
const server=createServer((req,res)=>{let raw="";req.on("data",c=>raw+=c);req.on("end",()=>{
  const body=JSON.parse(raw),model=decodeURIComponent(req.url!.match(/models\/([^:]+)/)![1]);sent.push({body,key:req.headers["x-goog-api-key"],model});
  if(limited){res.writeHead(429).end("{}");return;}
  res.writeHead(200,{"content-type":"application/json"}).end(JSON.stringify({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(shape(body))}]}}]}));
});});
let cookie="",email="";
const call=(path:string,init:RequestInit={})=>fetch(base+path,{...init,headers:{"content-type":"application/json",cookie,...init.headers}});
const waitFor=async(id:string)=>{for(let i=0;i<60;i++){const d=await(await call("/api/writing-checks/"+id)).json() as any;if(d.status!=="pending")return d;await new Promise(r=>setTimeout(r,250));}throw new Error("The check did not finish");};
before(async()=>{if(!enabled)return;await new Promise<void>(r=>server.listen(4499,"127.0.0.1",r));
  email=`brain-${Date.now()}@example.test`;const r=await call("/api/auth/register",{method:"POST",body:JSON.stringify({name:"Zebulon Testlearner",email,password:"Practice-test-123"})});assert.ok(r.ok,await r.clone().text());cookie=(r.headers.getSetCookie()).map(c=>c.split(";")[0]).join("; ");});
after(()=>{server.close();server.closeAllConnections();});
const criterion=(band:number)=>({band,reason:"The ideas are clear but short.",next:"Add one example to each paragraph."});
const quote="People is working from home because it saves time and money for many family in the city.";
const marked=()=>({criteria:{task:criterion(5),coherence:criterion(5),lexical:criterion(6),grammar:criterion(5)},summary:"You answer the question.",strengths:["Clear position"],priorities:[{title:"Agreement",how:"Match each verb with its subject."}],
  corrections:[{original:quote,corrected:"People are working from home because it saves time and money for many families in the city.",type:"subject_verb_agreement",reason:"People is plural.",rule:"Use are with people."},{original:"This sentence is not in the essay.",corrected:"Invented.",type:"subject_verb_agreement",reason:"x",rule:"y"}],
  improved:essay.replaceAll("People is","People are").replaceAll("many family","many families")});
const start=()=>call("/api/writing-checks",{method:"POST",body:JSON.stringify({task:"task_2",question:"Is working from home good for society? Give your opinion.",figures:"",response:essay,counts:true})});
let checkId="";
test("a writing check returns bands, real quotes only, and keeps personal details out",{skip:!enabled},async()=>{
  await call("/api/profile",{method:"PUT",body:JSON.stringify({currentLevel:5,targetBand:6.5,examDate:"2030-06-01",dailyStudyMinutes:60})});
  shape=marked;const r=await start();assert.equal(r.status,202,await r.clone().text());checkId=(await r.json() as any).id;
  const d=await waitFor(checkId);
  assert.equal(d.status,"completed",d.problem);assert.equal(d.result.corrections.length,1);assert.equal(d.result.corrections[0].original,quote);
  assert.equal(d.result.overall,5.5);assert.match(d.result.corrections[0].lesson.href,/^\//);
  const text=JSON.stringify(sent.at(-1)!.body);assert.ok(!text.includes(email)&&!text.includes("Zebulon"));assert.equal(sent.at(-1)!.key,"test");
});
test("when the free limit is reached both models are tried, the essay is kept, and retry works",{skip:!enabled},async()=>{
  limited=true;const from=sent.length;const id=(await(await start()).json() as any).id,d=await waitFor(id);
  assert.equal(d.status,"failed");assert.match(d.problem,/reached its limit/);assert.equal(d.response,essay);
  assert.equal(new Set(sent.slice(from).map(s=>s.model)).size,2);
  limited=false;assert.ok((await call(`/api/writing-checks/${id}/retry`,{method:"POST"})).ok);assert.equal((await waitFor(id)).status,"completed");
});
test("another learner cannot open the check",{skip:!enabled},async()=>{
  const mine=cookie;cookie="";const r=await call("/api/auth/register",{method:"POST",body:JSON.stringify({name:"Other",email:`other-${Date.now()}@example.test`,password:"Practice-test-123"})});
  cookie=r.headers.getSetCookie().map(c=>c.split(";")[0]).join("; ");assert.equal((await call("/api/writing-checks/"+checkId)).status,404);cookie=mine;
});
test("the tutor receives the learner's real record without their name",{skip:!enabled},async()=>{
  shape=()=>({answer:"Work on agreement first.",activities:["checker","made_up"]});
  const r=await call("/api/tools/assistant",{method:"POST",body:JSON.stringify({mode:"chat",text:"What should I do next?",page:"/dashboard/writing-checker?check="+checkId})});assert.ok(r.ok,await r.clone().text());
  const d=await r.json() as any,text=JSON.stringify(sent.at(-1)!.body);
  assert.equal(d.details.links.length,1);assert.ok(text.includes("People is working"));assert.ok(!text.includes("Zebulon")&&!text.includes(email));
});
test("suggestions come from the saved check",{skip:!enabled},async()=>{
  const d=await(await call("/api/coach/plan/insight")).json() as any;assert.ok(d.steps.length);assert.ok(d.steps.every((s:any)=>s.why&&s.href.startsWith("/")));
});
