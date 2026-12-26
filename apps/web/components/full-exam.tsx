"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {api,apiBase} from "../lib/api";
import {examLink,optionLabel,partName,problem,skills,type Attempt,type Block,type Catalog,type Exam,type Group} from "../lib/exam";
import {ExamAudio} from "./exam-audio";
import {ExamResults} from "./exam-results";
import {TaskVisual} from "./task-visual";

const url=(id:string)=>"/api/mocks/"+id;
const clock=(s:number)=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
const words=(s:string)=>s.trim().split(/\s+/).filter(Boolean).length;

function Recording({id,part,saved,locked,onSave,onBusy}:{id:string;part:number;saved:boolean;locked:boolean;onSave:()=>void;onBusy:(value:boolean)=>void}){
  const recorder=useRef<MediaRecorder|null>(null),alive=useRef(true);
  const [state,setState]=useState("ready"),[error,setError]=useState(""),[clip,setClip]=useState<Blob|null>(null),[take,setTake]=useState(0);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;recorder.current?.stream.getTracks().forEach(t=>t.stop());};},[]);
  async function upload(blob:Blob){
    setState("saving");onBusy(true);setError("");
    try{
      const r=await fetch(apiBase+url(id)+"/recordings/"+part,{method:"PUT",body:blob,credentials:"include",headers:{"Content-Type":blob.type||"audio/webm"}});
      if(!r.ok)throw new Error((await r.json()).message);
      setClip(null);setTake(t=>t+1);onSave();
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
    }catch(e){stream?.getTracks().forEach(t=>t.stop());setError(e instanceof DOMException&&e.name==="NotAllowedError"?"The microphone is blocked. Allow it in your browser, or upload a recording below.":problem(e));setState("ready");onBusy(false);}
  }
  return <div className="exam-recording">{saved&&<audio key={take} controls src={apiBase+url(id)+"/recordings/"+part+"?take="+take}/>}
    <div className="feature-actions">{state==="recording"?<button className="workspace-primary-button" onClick={()=>recorder.current?.stop()}>■ Stop and save</button>:<button className="workspace-primary-button" disabled={locked||state!=="ready"} onClick={record}>{state==="ready"?(saved?"Record again":"● Record answer"):state+"…"}</button>}
    {clip&&<button className="workspace-button" disabled={locked} onClick={()=>upload(clip)}>Retry upload</button>}</div>
    <label>Or upload a recording <input type="file" accept="audio/*" disabled={locked||state!=="ready"} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file);}}/></label>
    {error&&<p role="alert" className="feature-notice error">{error}</p>}</div>;
}

function Questions({block,answers,locked,edit}:{block:Block;answers:Record<string,string>;locked:boolean;edit:(id:string,value:string)=>void}){
  const verdicts=block.type==="tfng"?["TRUE","FALSE","NOT GIVEN"]:block.type==="ynng"?["YES","NO","NOT GIVEN"]:null;
  const last=block.questions[block.questions.length-1].number,first=block.questions[0].number;
  return <section className="exam-block"><h3>{first===last?"Question "+first:`Questions ${first}–${last}`}</h3><p>{block.instruction}</p>
    {block.options&&<ol className="exam-options">{block.options.map((o,i)=><li key={o}><b>{optionLabel(block.type,i)}</b>{o}</li>)}</ol>}
    {block.questions.map(q=>{
      const value=answers[q.id]??"",choices=verdicts?.map(v=>({value:v,text:v}))??q.options?.map((o,i)=>({value:optionLabel(block.type,i),text:o}));
      if(choices)return <fieldset id={"q"+q.id} className="exam-question" key={q.id} disabled={locked}><legend><b>{q.number}</b>{q.q}</legend><div className={verdicts?"exam-choices inline":"exam-choices"}>{choices.map(c=><label key={c.value} className={value===c.value?"chosen":""}><input type="radio" name={"q"+q.id} checked={value===c.value} onChange={()=>edit(q.id,c.value)}/>{!verdicts&&<b>{c.value}</b>}{c.text}</label>)}</div></fieldset>;
      const field=block.options?<select aria-label={"Answer "+q.number} disabled={locked} value={value} onChange={e=>edit(q.id,e.target.value)}><option value="">Choose</option>{block.options.map((_,i)=><option key={i}>{optionLabel(block.type,i)}</option>)}</select>
        :<input aria-label={"Answer "+q.number} autoComplete="off" autoCorrect="off" spellCheck={false} disabled={locked} maxLength={200} value={value} onChange={e=>edit(q.id,e.target.value)}/>;
      const [before,after]=q.q.split("____");
      return <div id={"q"+q.id} className="exam-question line" key={q.id}><b>{q.number}</b><span>{before}{after!==undefined&&field}{after}</span>{after===undefined&&field}</div>;
    })}</section>;
}

function Start({params,catalog,history,onOpen}:{params:URLSearchParams;catalog:Catalog;history:Attempt[];onOpen:(id:string)=>Promise<void>}){
  const task=params.get("task"),mode=params.get("mode");
  const kind=mode&&["skill","diagnostic","part","custom"].includes(mode)?mode:"full";
  const [skill,setSkill]=useState(()=>kind==="custom"?Math.max(2,Number(params.get("skill")??2)):Math.min(3,Number(params.get("skill")??0)||0));
  const part=Number(params.get("part")??0)||0,type=params.get("type")??undefined;
  const paper=catalog.papers.find(p=>p.id===params.get("paper"))??catalog.papers.find(p=>p.id!=="town-1")??catalog.papers[0];
  const [module,setModule]=useState(params.get("module")==="general"?"general":"academic"),[prompt,setPrompt]=useState("");
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[mic,setMic]=useState("");
  const starting=useRef("");
  const single=kind!=="full"&&kind!=="diagnostic";
  const title=kind==="full"?paper.title+": full mock":kind==="skill"?paper.title+": "+skills[skill]:kind==="part"?skills[skill]+" "+partName(skill,part)+": "+(paper.skills[skill][part]?.title??""):kind==="diagnostic"?"Find your starting level":"Practise your own prompt";
  const order=(single?[skill]:[0,1,2,3]).map(i=>({name:skills[i],time:kind==="full"||kind==="skill"?catalog.minutes[i]:kind==="diagnostic"?[5,5,10,3][i]:null,
    detail:kind==="full"||kind==="skill"?["4 recordings, 40 questions. Each recording plays once.","3 passages, 40 questions.","Task 1 (150 words) and Task 2 (250 words).","3 parts. You record your answers."][i]
      :kind==="diagnostic"?["5 questions","5 questions","1 writing task","1 speaking part"][i]:type?catalog.typeNames[type]+" questions only":kind==="custom"?"Your own prompt":"One timed part"}));
  const total=order.reduce((n,o)=>n+(o.time??0),0);
  const unfinished=history.filter(a=>a.stage<4&&a.edition===paper.id&&a.kind===kind&&(!single||a.options.skill===skill)&&(kind!=="part"||(a.options.part===part&&a.options.type===type)));
  const sound=()=>{const v=new SpeechSynthesisUtterance("This is a sound check. You will hear the recordings at this volume.");v.lang="en-GB";window.speechSynthesis?.cancel();window.speechSynthesis?.speak(v);};
  const microphone=async()=>{setMic("Checking…");try{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach(t=>t.stop());setMic("✓ Microphone ready");}catch{setMic("Microphone blocked. You can upload recordings instead.");}};
  const begin=async()=>{setBusy(true);setError("");try{starting.current||=crypto.randomUUID();
    const r=await api<{id:string}>("/api/mocks",{method:"POST",body:JSON.stringify({id:starting.current,module,paper:paper.id,kind,skill,part,type,prompt,planId:task})});await onOpen(r.id);}catch(e){setError(problem(e));setBusy(false);}};
  const listens=!single||skill===0,speaks=!single||skill===3;
  return <section className="feature-page"><header className="tool-header"><a className="dashboard-text-link" href={kind==="full"||kind==="skill"?"/dashboard/mock-tests":"/dashboard/part-practice"}>← {kind==="full"||kind==="skill"?"All tests":"Part practice"}</a><h1>{title}</h1><p>{kind==="diagnostic"?"A short sample of each skill. Use the results to choose what to practise first.":task?"This is today’s task from your study plan. It is ticked off when you finish.":kind==="full"?"The four sections run in the real exam order.":"Your answers are saved as you work."}</p></header>
    {error&&<p role="alert" className="feature-notice error">{error}</p>}
    {unfinished.length>0&&<p className="exam-resume">You have an unfinished attempt from {new Date(unfinished[0].updatedAt).toLocaleString()}. <a href={"?attempt="+unfinished[0].id}>Continue it →</a></p>}
    <div className="exam-start"><section className="workspace-panel"><h2>What you will do</h2><ol className="exam-steps">{order.map(o=><li key={o.name}><div><b>{o.name}</b><p>{o.detail}</p></div>{o.time!==null&&<span>{o.time} min</span>}</li>)}</ol>{total>0&&order.length>1&&<p className="exam-total">About {total>=60?Math.floor(total/60)+" h "+(total%60?total%60+" min":""):total+" min"} in total</p>}
      {kind==="custom"&&<div className="exam-custom"><label>Skill<select value={skill} onChange={e=>setSkill(Number(e.target.value))}><option value={2}>Writing</option><option value={3}>Speaking</option></select></label><label>Your prompt<textarea rows={6} maxLength={4000} value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Paste the question you want to answer"/></label></div>}</section>
    <section className="workspace-panel"><h2>Before you start</h2><ul className="exam-rules"><li>The timer starts as soon as you begin.</li><li>Answers save automatically. If you close the page, the timer keeps running and you can come back.</li>{!single&&<li>You can submit a section early, but you cannot return to it.</li>}<li>When time runs out, the answers saved so far are used.</li></ul>
      {(listens||speaks)&&<div className="feature-actions">{listens&&<button className="workspace-button" onClick={sound}>Test sound</button>}{speaks&&<button className="workspace-button" onClick={microphone}>Test microphone</button>}<span role="status">{mic}</span></div>}
      {kind!=="custom"&&(!single||skill===2)&&<fieldset className="exam-module"><legend>Exam module</legend>{[["academic","Academic"],["general","General Training"]].map(([v,n])=><label key={v}><input type="radio" name="module" checked={module===v} onChange={()=>setModule(v)}/>{n}</label>)}<small>Writing Task 1 changes with the module. Reading uses the same passages for both.</small></fieldset>}
      <button className="workspace-primary-button exam-begin" disabled={busy||(kind==="custom"&&prompt.trim().length<10)} onClick={begin}>{busy?"Starting…":kind==="full"?"Begin full test":"Begin"}</button></section></div></section>;
}

export function FullExam(){
  const [params,setParams]=useState<URLSearchParams|null>(null),[catalog,setCatalog]=useState<Catalog|null>(null),[history,setHistory]=useState<Attempt[]>([]);
  const [exam,setExam]=useState<Exam|null>(null),[error,setError]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  const [recording,setRecording]=useState(false),[remaining,setRemaining]=useState(0),[confirm,setConfirm]=useState(false),[active,setActive]=useState(0);
  const [answers,setAnswers]=useState<Record<string,string>>({}),[dirty,setDirty]=useState(false);
  const latest=useRef(answers),version=useRef(0),queue=useRef(Promise.resolve()),scroller=useRef<HTMLDivElement>(null);
  const open=useCallback(async(id:string)=>{
    const x=await api<Exam>(url(id));version.current=x.version;latest.current=x.answers;
    setExam(x);setAnswers(x.answers);setDirty(false);setConfirm(false);setMessage("");setError("");setActive(0);
    setRemaining(Math.max(0,Math.ceil((Date.parse(x.deadline)-Date.now())/1000)));
    window.history.replaceState(null,"","?attempt="+id);
  },[]);
  useEffect(()=>{(async()=>{
    const query=new URLSearchParams(location.search);
    const [list,papers]=await Promise.all([api<{attempts:Attempt[]}>("/api/mocks"),api<Catalog>("/api/mocks/catalog")]);
    setHistory(list.attempts);setCatalog(papers);
    const task=query.get("task"),matches=task?list.attempts.filter(a=>a.planId===task):[];
    const id=query.get("attempt")??(matches.find(a=>a.stage===4)??matches[0])?.id;
    if(id)await open(id);
    setParams(query);
  })().catch(e=>setError(problem(e)));},[open]);
  const running=!!exam&&exam.stage<4;
  useEffect(()=>{if(!running||!exam)return;const timer=setInterval(()=>setRemaining(Math.max(0,Math.ceil((Date.parse(exam.deadline)-Date.now())/1000))),500);return()=>clearInterval(timer);},[exam?.id,exam?.stage,running]);
  useEffect(()=>{if(!running)return;document.body.style.overflow="hidden";return()=>{document.body.style.overflow="";};},[running]);
  const persist=useCallback((advance:boolean)=>{
    if(!exam)return Promise.resolve();
    const run=async()=>{
      const snapshot=latest.current;
      const r=await api<{version:number}>(url(exam.id),{method:"PUT",body:JSON.stringify({stage:exam.stage,version:version.current,answers:snapshot,advance})});
      version.current=r.version;
      if(advance)await open(exam.id);
      else if(snapshot===latest.current){setDirty(false);setMessage("Saved");}
    };
    const pending=queue.current.then(run);queue.current=pending.catch(()=>{});return pending;
  },[exam?.id,exam?.stage,open]);
  useEffect(()=>{if(!dirty||busy)return;const timer=setTimeout(()=>persist(false).then(()=>setError("")).catch(e=>{setMessage("Not saved");setError(problem(e));}),remaining?450:0);return()=>clearTimeout(timer);},[answers,dirty,busy,persist,remaining===0]);
  useEffect(()=>{if(!dirty&&!recording)return;const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty,recording]);
  const act=async(f:()=>Promise<void>)=>{setBusy(true);setError("");try{await f();}catch(e){setError(problem(e));}finally{setBusy(false);}};
  const edit=(key:string,value:string)=>{latest.current={...latest.current,[key]:value};setAnswers(latest.current);setDirty(true);setMessage("Saving…");};
  if(error&&!exam)return <p role="alert" className="feature-notice error">{error} <button className="underline" onClick={()=>location.reload()}>Try again</button></p>;
  if(!params||!catalog)return <p role="status">Loading your test…</p>;
  if(!exam)return <Start params={params} catalog={catalog} history={history} onOpen={open}/>;
  if(exam.stage===4)return <ExamResults exam={exam} typeNames={catalog.typeNames} busy={busy} error={error} onFeedback={part=>void act(async()=>{await api(url(exam.id)+"/feedback",{method:"POST",body:JSON.stringify({part})});await open(exam.id);})} onCheck={part=>void act(async()=>{const d=await api<{id:string}>("/api/writing-checks",{method:"POST",body:JSON.stringify({mockId:exam.id,part})});location.href="/dashboard/writing-checker?check="+d.id;})}/>;

  const single=["skill","part","custom"].includes(exam.kind),locked=remaining===0||busy,offset=exam.kind==="part"?exam.options.part??0:0;
  const group:Group|undefined=exam.groups[active],name=skills[exam.stage];
  const questions=exam.groups.map(g=>g.blocks.flatMap(b=>b.questions));
  const answered=exam.stage<2?questions.flat().filter(q=>answers[q.id]?.trim()).length:exam.stage===2?exam.groups.filter((_,i)=>answers[i]?.trim()).length:exam.recordings.length;
  const total=exam.stage<2?questions.flat().length:exam.groups.length;
  const show=(i:number)=>{setActive(i);scroller.current?.scrollTo(0,0);};
  const jump=(part:number,id:string)=>{setActive(part);setTimeout(()=>{const el=document.getElementById("q"+id);el?.scrollIntoView({block:"center"});el?.querySelector<HTMLElement>("input,select")?.focus();},30);};
  return <div className="exam-room" role="region" aria-label={name+" test"}>
    <header><div><b>{exam.title}</b><small>{exam.kind==="custom"?"":single?`${exam.minutes} minutes`:`Section ${exam.stage+1} of 4 · ${name}`}</small></div>
      <small role="status" className={message==="Not saved"?"bad":""}>{message}</small>
      <strong role="timer" className={remaining<=300?"low":""}>{clock(remaining)}</strong>
      <button className="workspace-button" disabled={busy||recording} onClick={()=>act(async()=>{if(dirty&&remaining)await persist(false);location.href="/dashboard/mock-tests";})}>Save and exit</button>
      <button className="workspace-primary-button" disabled={busy||recording} onClick={()=>setConfirm(true)}>{single||exam.stage===3?"Finish":"Submit section"}</button></header>
    {error&&<p role="alert" className="feature-notice error">{error} <button className="underline" onClick={()=>location.reload()}>Reload saved answers</button></p>}
    {!remaining&&<div className="exam-over" role="status"><p><b>Time is up.</b> The answers you gave before the deadline will be used.</p><button className="workspace-primary-button" disabled={busy} onClick={()=>act(()=>persist(true))}>{single||exam.stage===3?"See results":"Go to "+skills[exam.stage+1]}</button></div>}
    {group&&<div className={"exam-body"+(exam.stage===1||exam.stage===2?" split":"")} ref={scroller}>
      {exam.stage===1&&<article className="exam-passage" tabIndex={0} key={"p"+active}><h2>{group.title}</h2>{group.text.split("\n\n").map((p,i)=><p key={i}>{p}</p>)}</article>}
      {exam.stage===2&&<article className="exam-passage" key={"w"+active}><h2>{partName(2,active+offset)}</h2><p>{group.text}</p>{group.visual&&<TaskVisual visual={group.visual}/>}</article>}
      <div className="exam-answers" key={"a"+exam.stage+"-"+active}>
        {exam.stage===0&&<><h2>{partName(0,active+offset)}: {group.title}</h2><ExamAudio transcript={group.text} playedKey={["full","skill"].includes(exam.kind)?`played-${exam.id}-${active}`:undefined}/></>}
        {group.blocks.map((b,i)=><Questions key={i} block={b} answers={answers} locked={locked} edit={edit}/>)}
        {exam.stage===2&&<label className="exam-essay">Your answer<textarea disabled={locked} maxLength={18000} value={answers[active]??""} onChange={e=>edit(String(active),e.target.value)}/><small>{words(answers[active]??"")} words{exam.kind!=="custom"&&<> · aim for at least {active+offset===0?150:250}</>}</small></label>}
        {exam.stage===3&&<section className="exam-cue"><h2>{group.title}</h2><ul>{(group.text.match(/[^.?!:]+[.?!:]+/g)??[group.text]).map((line,i)=><li key={i}>{line.trim()}</li>)}</ul><Recording id={exam.id} part={active} saved={exam.recordings.includes(active)} locked={locked||recording} onBusy={setRecording} onSave={()=>setExam(x=>x?{...x,recordings:[...new Set([...x.recordings,active])]}:x)}/></section>}
      </div></div>}
    <footer>{exam.groups.map((g,i)=><div className={i===active?"exam-part active":"exam-part"} key={i}><button disabled={recording} aria-current={i===active} onClick={()=>show(i)}>{partName(exam.stage,i+offset)}{exam.stage>1&&(exam.stage===2?answers[i]?.trim():exam.recordings.includes(i))?" ✓":""}</button>
      {i===active&&exam.stage<2&&<div>{questions[i].map(q=><button key={q.id} className={answers[q.id]?.trim()?"done":""} aria-label={`Question ${q.number}, ${answers[q.id]?.trim()?"answered":"not answered"}`} onClick={()=>jump(i,q.id)}>{q.number}</button>)}</div>}
      {i!==active&&exam.stage<2&&<small>{questions[i].filter(q=>answers[q.id]?.trim()).length}/{questions[i].length}</small>}</div>)}</footer>
    {confirm&&<div className="workspace-modal-backdrop"><section className="workspace-modal exam-confirm" role="dialog" aria-modal="true" aria-label="Submit this section"><h2>{single||exam.stage===3?"Finish and see your results?":"Submit "+name+"?"}</h2><p>You have completed {answered} of {total}{exam.stage<2?" questions":exam.stage===2?" tasks":" recordings"}. {single?"":"You cannot come back to this section."}</p><div className="feature-actions"><button className="workspace-button" autoFocus onClick={()=>setConfirm(false)}>Keep working</button><button className="workspace-primary-button" disabled={busy} onClick={()=>act(()=>persist(true))}>{busy?"Submitting…":"Submit"}</button></div></section></div>}
  </div>;
}
