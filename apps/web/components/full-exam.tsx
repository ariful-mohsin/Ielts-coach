"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {api,apiBase} from "../lib/api";
import {ListeningAudio} from "./listening-audio";

const names=["Listening","Reading","Writing","Speaking"];
const durations=[40,60,60,15];
type Summary={planId:string|null;kind:string;id:string;module:string;stage:number;deadline:string;updatedAt:string;version:number};
type AnswerReview={evidence:string;group:string;prompt:string;key:string;answer:string;correct:boolean};
type Exam=Summary&{feedback:{skill:string;part:number;result:{overall_band:number;transcript?:string;feedback:{improvements:string[]}}}[];groups:{title:string;text:string;prompts:string[]}[];answers:Record<string,string>;recordings:number[];review?:AnswerReview[][];writing?:{prompt:string;answer:string}[]};
const problem=(e:unknown)=>e instanceof Error?e.message:"Please try again.";
const url=(id:string)=>"/api/mocks/"+id;

function Recording({id,part,saved,locked,onSave,onBusy}:{id:string;part:number;saved:boolean;locked:boolean;onSave:()=>void;onBusy:(value:boolean)=>void}){
  const recorder=useRef<MediaRecorder|null>(null),alive=useRef(true);
  const [state,setState]=useState("ready"),[error,setError]=useState(""),[clip,setClip]=useState<Blob|null>(null);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;recorder.current?.stream.getTracks().forEach(t=>t.stop());};},[]);
  async function upload(blob:Blob){
    setState("saving");onBusy(true);setError("");
    try{
      const r=await fetch(apiBase+url(id)+"/recordings/"+part,{method:"PUT",body:blob,credentials:"include",headers:{"Content-Type":blob.type||"audio/webm"}});
      if(!r.ok)throw new Error((await r.json()).message);
      setClip(null);onSave();
    }catch(e){setError(problem(e));setClip(blob);}finally{setState("ready");onBusy(false);}
  }
  async function record(){
    setError("");onBusy(true);setState("opening");
    let stream:MediaStream|undefined;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!alive.current){stream.getTracks().forEach(t=>t.stop());return;}
      const device=new MediaRecorder(stream);recorder.current=device;const chunks:Blob[]=[];
      device.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      device.onstop=()=>{device.stream.getTracks().forEach(t=>t.stop());if(alive.current)void upload(new Blob(chunks,{type:device.mimeType}));};
      device.start();setState("recording");
    }catch(e){stream?.getTracks().forEach(t=>t.stop());setError(problem(e));setState("ready");onBusy(false);}
  }
  return <div className="mt-3">{saved&&<audio controls src={apiBase+url(id)+"/recordings/"+part}/>}
    {state==="recording"?<button className="workspace-button" onClick={()=>recorder.current?.stop()}>Stop and save</button>:<button className="workspace-button" disabled={locked||state!=="ready"} onClick={record}>{state==="ready"?"Record response":state+"…"}</button>}
    {clip&&<button disabled={locked} onClick={()=>upload(clip)}>Retry upload</button>}
    <label className="block mt-2">Or upload a recording <input type="file" accept="audio/*" disabled={locked||state!=="ready"} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file);}}/></label>
    {error&&<p role="alert">{error}</p>}</div>;
}
export function FullExam(){
  const [history,setHistory]=useState<Summary[]>([]),[exam,setExam]=useState<Exam|null>(null),[ready,setReady]=useState(false);
  const [scheduled,setScheduled]=useState(false);
  const [kind,setKind]=useState("full"),[skill,setSkill]=useState(0),[part,setPart]=useState(0),[prompt,setPrompt]=useState("");
  const [module,setModule]=useState("academic"),[error,setError]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const [recording,setRecording]=useState(false),[remaining,setRemaining]=useState(0),[confirm,setConfirm]=useState(false);
  const [answers,setAnswers]=useState<Record<string,string>>({}),[dirty,setDirty]=useState(false);
  const latest=useRef(answers),version=useRef(0),queue=useRef(Promise.resolve()),starting=useRef("");
  const [reviewFilter,setReviewFilter]=useState(false);
  const open=useCallback(async(id:string)=>{
    const x=await api<Exam>(url(id));version.current=x.version;latest.current=x.answers;
    setExam(x);setAnswers(x.answers);setDirty(false);setConfirm(false);setMessage("");setError("");
    setRemaining(Math.max(0,Math.ceil((Date.parse(x.deadline)-Date.now())/1000)));
    window.history.replaceState(null,"","?attempt="+id);
  },[]);
  useEffect(()=>{(async()=>{const list=await api<{attempts:Summary[]}>("/api/mocks");setHistory(list.attempts);
    const params=new URLSearchParams(location.search);const mode=params.get("mode");if(mode&&["diagnostic","part","custom"].includes(mode)){setKind(mode);if(mode==="custom")setSkill(2);}const task=params.get("task");setScheduled(!!task);
    if(task)setKind("full");
    const matches=task?list.attempts.filter(a=>a.planId===task):[];
    const id=params.get("attempt")??(matches.find(a=>a.stage===4)??matches[0])?.id;
    if(id)await open(id);
  })().catch(e=>setError(problem(e))).finally(()=>setReady(true));},[open]);
  useEffect(()=>{if(!exam||exam.stage===4)return;const timer=setInterval(()=>setRemaining(Math.max(0,Math.ceil((Date.parse(exam.deadline)-Date.now())/1000))),500);return()=>clearInterval(timer);},[exam?.id,exam?.stage]);
  const persist=useCallback((advance:boolean)=>{
    if(!exam)return Promise.resolve();
    const run=async()=>{
      const snapshot=latest.current;
      const r=await api<{version:number}>(url(exam.id),{method:"PUT",body:JSON.stringify({stage:exam.stage,version:version.current,answers:snapshot,advance})});
      version.current=r.version;
      if(advance)await open(exam.id);
      else if(snapshot===latest.current){setDirty(false);setMessage("Answers saved");}
    };
    const pending=queue.current.then(run);queue.current=pending.catch(()=>{});return pending;
  },[exam?.id,exam?.stage,open]);
  useEffect(()=>{if(!dirty||busy||!remaining)return;const timer=setTimeout(()=>persist(false).catch(e=>setError(problem(e))),450);return()=>clearTimeout(timer);},[answers,dirty,busy,persist,remaining===0]);
  useEffect(()=>{if(!dirty&&!recording)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty,recording]);
  const act=async(f:()=>Promise<void>)=>{setBusy(true);setError("");try{await f();}catch(e){setError(problem(e));}finally{setBusy(false);}};
  const edit=(key:string,value:string)=>{latest.current={...latest.current,[key]:value};setAnswers(latest.current);setDirty(true);setMessage("Saving…");};
  const begin=()=>act(async()=>{starting.current||=crypto.randomUUID();const planId=new URLSearchParams(location.search).get("task");
    const r=await api<{id:string}>("/api/mocks",{method:"POST",body:JSON.stringify({module,kind,skill,part,prompt,id:starting.current,planId})});await open(r.id);});
  const locked=remaining===0||busy;
  function feedback(skill:string,part:number){
    if(!exam)return null;
    const current=exam.feedback.find(f=>f.skill===skill&&f.part===part);
    if(current)return <div><b>Estimated practice band {current.result.overall_band}</b>{current.result.transcript&&<p>{current.result.transcript}</p>}<ul>{current.result.feedback.improvements.map((line,i)=><li key={i}>{line}</li>)}</ul></div>;
    const attempt=exam.id;
    return <button disabled={busy} className="workspace-button" onClick={()=>act(async()=>{await api(url(attempt)+"/feedback",{method:"POST",body:JSON.stringify({skill,part})});await open(attempt);})}>Request AI feedback</button>;
  }
  return <main className="feature-page"><header className="tool-header"><p className="library-eyebrow">Community life · Practice paper 1</p><h1>{exam?.stage===4?(exam.kind==="full"?"Full exam results":"Practice results"):(exam?.kind??kind)==="full"?"Four-skill mock exam":"Targeted practice"}</h1></header>
    {error&&<p role="alert" className="feature-notice error">{error} <button className="underline" onClick={()=>location.reload()}>Reload saved state</button></p>}
    {!ready?<p>Loading exam…</p>:!exam?<><section className="workspace-panel"><h2>Before you begin</h2><label className="label">Session type <select disabled={scheduled} value={kind} onChange={e=>{setKind(e.target.value);setPart(0);if(e.target.value==="custom")setSkill(2);}}><option value="full">Full exam</option><option value="diagnostic">Four-skill diagnostic</option><option value="part">Single part</option><option value="custom">Bring your own prompt</option></select></label>
    {["part","custom"].includes(kind)&&<label className="label">Skill <select value={skill} onChange={e=>{setSkill(Number(e.target.value));setPart(0);}}>{names.map((n,i)=>(kind!=="custom"||i>=2)&&<option key={n} value={i}>{n}</option>)}</select></label>}
    {kind==="part"&&<label className="label">Part <select value={part} onChange={e=>setPart(Number(e.target.value))}>{Array.from({length:[4,3,2,3][skill]},(_,i)=><option key={i} value={i}>Part {i+1}</option>)}</select></label>}
    {kind==="custom"&&<label className="label">Your prompt<textarea className="input" maxLength={4000} value={prompt} onChange={e=>setPrompt(e.target.value)}/></label>}
    {kind==="diagnostic"&&<p>Five listening items, five reading items, one writing task and one speaking response in 23 minutes. Review the results to select your next area of practice.</p>}
    {kind==="full"&&<><p>Allow 175 minutes. Complete each timed section in order. Submitting locks the section and starts the next timer. Returning to an expired section lets you continue with the answers saved before its deadline.</p>
    <ol className="my-4">{names.map((n,i)=><li key={n}>{i+1}. {n} · {durations[i]} minutes</li>)}</ol>
    <p>Use headphones for browser narration and a microphone or audio file for speaking. Objective sections have 40 short-answer questions each. This original practice paper uses short passages and shares its reading material across both modules. The first writing assignment changes by module.</p></>}
    <label className="label my-4">Writing module <select value={module} onChange={e=>setModule(e.target.value)}><option value="academic">Academic</option><option value="general">General Training</option></select></label>
    <button disabled={busy||(kind==="custom"&&prompt.trim().length<10)} className="workspace-primary-button" onClick={begin}>{kind==="full"?"Begin full exam":"Begin practice"}</button></section>
    <section className="workspace-panel mt-5"><h2>Saved exams</h2>{!history.length&&<p>Your attempts will appear here.</p>}{history.map(x=><p key={x.id}><a className="dashboard-text-link" href={"?attempt="+x.id}>{x.stage===4?"View results":"Resume "+names[x.stage]} · {x.kind} · {x.module} · {new Date(x.updatedAt).toLocaleString()}</a></p>)}</section></>:exam.stage===4?<><section className="workspace-panel"><p>Completed · {exam.module}</p><h2>Objective scores</h2>{exam.review?.map((items,i)=>items.length>0&&<p key={i}>{names[i]} · <b>{items.filter(q=>q.correct).length} / {items.length}</b></p>)}<p>Writing and speaking responses are available for review below. Raw marks are practice results.</p><div className="feature-actions"><button className="workspace-button" onClick={()=>window.print()}>Print / Save PDF</button><a href="/dashboard/study-plan">Return to study plan</a></div></section>
    <label className="block my-4"><input type="checkbox" checked={reviewFilter} onChange={e=>setReviewFilter(e.target.checked)}/> Show mistakes only</label>
    {exam.review?.map((items,i)=>items.length>0&&<details className="workspace-panel mb-3" key={i}><summary>{names[i]} answer review</summary>{items.filter(q=>!reviewFilter||!q.correct).map((q,j)=><p className="my-3" key={j}><b>{q.prompt}</b> · {q.group}<br/>{q.correct?"Correct":"Review"} · Your answer: {q.answer||"Unanswered"} · Expected: {q.key}<br/>Evidence: {q.evidence}</p>)}</details>)}
    <section className="workspace-panel"><h2>Writing</h2>{exam.writing?.map((w,i)=><details key={i}><summary>Task {i+1}</summary><p>{w.prompt}</p><p className="whitespace-pre-wrap">{w.answer||"Unanswered"}</p>{w.answer&&feedback("writing",i)}</details>)}<h2 className="mt-4">Speaking</h2>{exam.recordings.length?exam.recordings.map(i=><div key={i}>Part {i+1}<audio controls src={apiBase+url(exam.id)+"/recordings/"+i}/>{feedback("speaking",i)}</div>):<p>No recordings submitted.</p>}</section></>:<>
    <section className="workspace-panel feature-section-heading"><div><small>Section {exam.stage+1} of 4 · {exam.module}</small><h2>{names[exam.stage]}</h2></div><strong role="timer">{Math.floor(remaining/60)}:{String(remaining%60).padStart(2,"0")}</strong></section>
    {!remaining&&<p role="status">Time is up. Continue with the answers saved before the deadline.</p>}
    {exam.groups.map((g,i)=><section className="workspace-panel my-4" key={exam.stage+"-"+i}><h3>{g.title}</h3>{exam.stage===0?<ListeningAudio transcript={g.text} allowTranscript={false}/>:<p className="my-3">{g.text}</p>}
    {g.prompts.map((q,j)=><label className="label my-3" key={j}>{j+1}. {q}<input className="input" disabled={locked} maxLength={200} value={answers[i+"."+j]??""} onChange={e=>edit(i+"."+j,e.target.value)}/></label>)}
    {exam.stage===2&&<label className="label">Your response<textarea disabled={locked} className="input min-h-40" maxLength={18000} value={answers[i]??""} onChange={e=>edit(String(i),e.target.value)}/><small>{(answers[i]??"").trim().split(/\s+/).filter(Boolean).length} words</small></label>}
    {exam.stage===3&&<Recording id={exam.id} part={i} saved={exam.recordings.includes(i)} locked={locked||recording} onBusy={setRecording} onSave={()=>setExam(x=>x?{...x,recordings:[...new Set([...x.recordings,i])]}:x)}/>}</section>)}
    <p role="status">{message}</p><div className="feature-actions">{confirm?<><b>Submit and lock this section?</b><button disabled={busy||recording} className="workspace-primary-button" onClick={()=>act(()=>persist(true))}>{(exam.stage===3||["part","custom"].includes(exam.kind))?"Finish and see results":"Submit and continue"}</button><button onClick={()=>setConfirm(false)}>Cancel</button></>:<button disabled={busy||recording} className="workspace-primary-button" onClick={()=>setConfirm(true)}>Finish {names[exam.stage]}</button>}
    <button disabled={busy||recording} className="workspace-button" onClick={()=>act(async()=>{if(dirty&&remaining)await persist(false);location.href="/dashboard/full-exam";})}>Save and exit</button></div></>}</main>;
}
