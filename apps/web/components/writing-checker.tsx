"use client";
import {useEffect,useRef,useState} from "react";
import {api} from "../lib/api";
import {problem} from "../lib/exam";
export type AiStatus={ready:boolean;provider:string;speech:boolean;shared:boolean;message:string|null};
type Correction={original:string;corrected:string;type:string;label:string;criterion:string;reason:string;rule:string;start:number;end:number;earlier:number;lesson:{title:string;href:string}};
type Mark={band:number;reason:string;next:string};
type Check={id:string;task:string;question:string;response:string;target:number;counts:boolean;createdAt:string;status:"pending"|"completed"|"failed";problem:string|null;words:number;minimum:number;criterionNames:Record<string,string>;
  result:{overall:number;summary:string;criteria:Record<string,Mark>;strengths:string[];priorities:{title:string;how:string}[];corrections:Correction[];improved:string}|null};
type Item={id:string;task:string;question:string;status:Check["status"];band:number|null;createdAt:string};
const taskNames:Record<string,string>={task_2:"Task 2 essay",academic_1:"Task 1 report (Academic)",general_1:"Task 1 letter (General)"};
const count=(s:string)=>s.trim().split(/\s+/).filter(Boolean).length;
const day=(d:string)=>new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
export function AiNotice({ai}:{ai:AiStatus|null}){
  if(!ai)return null;
  if(!ai.ready)return <p className="feature-notice" role="status">{ai.message}</p>;
  return <p className="exam-hint">Your text is sent to {ai.provider} to create the feedback.{ai.shared&&" On Google’s free service, people may read it and it may be used to improve Google’s products, so leave out names, addresses and other private details."} AI marks are practice estimates and can be wrong.</p>;
}
/** Words that differ between two sentences, found with a longest common subsequence. */
function changedWords(from:string,to:string){
  const a=from.split(/\s+/),b=to.split(/\s+/),t=Array.from({length:a.length+1},()=>new Array<number>(b.length+1).fill(0));
  for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)t[i][j]=a[i]===b[j]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
  const left:[string,boolean][]=[],right:[string,boolean][]=[];
  for(let i=0,j=0;i<a.length||j<b.length;){
    if(i<a.length&&j<b.length&&a[i]===b[j]){left.push([a[i++],false]);right.push([b[j++],false]);}
    else if(j>=b.length||(i<a.length&&t[i+1][j]>=t[i][j+1]))left.push([a[i++],true]);
    else right.push([b[j++],true]);
  }
  return {left,right};
}
const words=(list:[string,boolean][],Tag:"del"|"ins")=>list.map(([word,changed],i)=><span key={i}>{changed?<Tag>{word}</Tag>:word} </span>);
export function Change({before,after,label,criterion,reason,rule,children}:{before:string;after:string;label?:string;criterion?:string;reason:string;rule:string;children?:React.ReactNode}){
  const {left,right}=changedWords(before,after);
  return <div className="check-change"><h3>{label}{criterion&&<small>{criterion}</small>}</h3>
    <dl><dt>You wrote</dt><dd>{words(left,"del")}</dd><dt>Better</dt><dd>{words(right,"ins")}</dd><dt>Why</dt><dd>{reason}</dd><dt>Rule to remember</dt><dd>{rule}</dd></dl>{children}</div>;
}
function Marked({check,picked,pick}:{check:Check;picked:number;pick:(i:number)=>void}){
  const pieces:React.ReactNode[]=[];let at=0;
  check.result!.corrections.map((c,i)=>({...c,i})).sort((a,b)=>a.start-b.start).forEach(c=>{
    pieces.push(check.response.slice(at,c.start),<span role="button" tabIndex={0} key={c.i} aria-pressed={picked===c.i} aria-label={`Correction ${c.i+1}: ${c.original}`} onClick={()=>pick(c.i)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick(c.i);}}}>{check.response.slice(c.start,c.end)}<sup>{c.i+1}</sup></span>);at=c.end;
  });
  return <div className="check-text">{pieces}{check.response.slice(at)}</div>;
}
function Result({check}:{check:Check}){
  const [picked,setPicked]=useState(0),[tab,setTab]=useState("corrections"),[copied,setCopied]=useState(false);
  const r=check.result!,chosen=r.corrections[picked];
  return <>
    <section className="workspace-panel"><div className="check-top"><div className="exam-band"><strong>{r.overall.toFixed(1)}</strong><span>estimated band<br/>{check.words} words{check.words<check.minimum?`, ${check.minimum} needed`:""}</span></div><p>{r.summary}</p></div>
      <div className="check-criteria">{Object.entries(r.criteria).map(([key,m])=><article key={key}><h3>{check.criterionNames[key]}<b>{m.band}</b></h3><progress aria-label={check.criterionNames[key]} max={9} value={m.band}/><p>{m.reason}</p>{m.band<9&&<p><b>For the next band:</b> {m.next}</p>}</article>)}</div></section>
    <div className="plan-columns even"><section className="workspace-panel"><h2>Work on these first</h2><ol className="check-list">{r.priorities.map(p=><li key={p.title}><b>{p.title}</b><p>{p.how}</p></li>)}</ol></section>
      <section className="workspace-panel"><h2>What worked</h2><ul className="check-list">{r.strengths.map(s=><li key={s}>{s}</li>)}</ul></section></div>
    <section className="workspace-panel"><div className="feature-tabs">{[["corrections",`Corrections ${r.corrections.length}`],["improved","Improved version"]].map(([v,n])=><button key={v} aria-pressed={tab===v} className={tab===v?"selected":""} onClick={()=>setTab(v)}>{n}</button>)}</div>
      {tab==="improved"?<><p className="exam-hint">Your ideas, rewritten at about band {check.target}. Compare it with your own version, then write yours again without looking.</p><div className="check-text">{r.improved}</div><button className="workspace-button" onClick={()=>navigator.clipboard.writeText(r.improved).then(()=>setCopied(true)).catch(()=>setCopied(false))}>{copied?"Copied":"Copy"}</button></>
      :r.corrections.length?<div className="check-compare"><Marked check={check} picked={picked} pick={setPicked}/><aside aria-live="polite"><Change before={chosen.original} after={chosen.corrected} label={chosen.label} criterion={check.criterionNames[chosen.criterion]} reason={chosen.reason} rule={chosen.rule}>{chosen.earlier>0&&<p className="check-repeat">This also came up in {chosen.earlier} earlier {chosen.earlier===1?"check":"checks"}.</p>}<a className="dashboard-text-link" href={chosen.lesson.href}>Lesson: {chosen.lesson.title} →</a></Change>
        <div className="feature-actions"><button className="workspace-button" disabled={picked===0} onClick={()=>setPicked(picked-1)}>Previous</button><span>{picked+1} of {r.corrections.length}</span><button className="workspace-button" disabled={picked===r.corrections.length-1} onClick={()=>setPicked(picked+1)}>Next</button></div></aside></div>:<><p>No sentence needs a correction.</p><div className="check-text">{check.response}</div></>}</section></>;
}
export function WritingChecker(){
  const [items,setItems]=useState<Item[]>([]),[ai,setAi]=useState<AiStatus|null>(null),[check,setCheck]=useState<Check|null>(null),[openId,setOpenId]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const [task,setTask]=useState("task_2"),[question,setQuestion]=useState(""),[figures,setFigures]=useState(""),[response,setResponse]=useState(""),[counts,setCounts]=useState(true);
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined),current=useRef("");
  const list=()=>api<{checks:Item[];ai:AiStatus}>("/api/writing-checks").then(d=>{setItems(d.checks);setAi(d.ai);});
  const show=async(id:string)=>{
    clearTimeout(timer.current);current.current=id;setOpenId(id);
    try{const next=await api<Check>("/api/writing-checks/"+id);if(current.current!==id)return;setCheck(next);setError("");if(next.status==="pending")timer.current=setTimeout(()=>void show(id),3000);else void list();}
    catch(e){if(current.current===id)setError(problem(e));}
  };
  const go=(id:string)=>{history.pushState(null,"",location.pathname+(id?"?check="+id:""));setCheck(null);setError("");if(id)void show(id);else{clearTimeout(timer.current);current.current="";setOpenId("");}window.scrollTo(0,0);};
  useEffect(()=>{
    const read=()=>{const id=new URLSearchParams(location.search).get("check")??"";setCheck(null);if(id)void show(id);else{clearTimeout(timer.current);current.current="";setOpenId("");}};
    list().catch(e=>setError(problem(e)));read();window.addEventListener("popstate",read);
    return()=>{clearTimeout(timer.current);window.removeEventListener("popstate",read);};
  },[]);
  const run=async(work:()=>Promise<void>)=>{setBusy(true);setError("");try{await work();}catch(e){setError(problem(e));}finally{setBusy(false);}};
  const words=count(response),minimum=task==="task_2"?250:150;
  if(openId)return <section className="feature-page"><header className="tool-header"><button className="dashboard-text-link" onClick={()=>go("")}>← Writing checker</button><h1>{check?.status==="completed"?"Your writing feedback":"Your writing"}</h1>{check&&<p>{taskNames[check.task]} · {day(check.createdAt)}</p>}</header>
    {error&&<p role="alert" className="feature-notice error">{error}</p>}
    {!check?!error&&<p role="status">Loading…</p>:<>
      {check.status==="pending"&&<section className="workspace-panel check-wait" role="status"><h2>Reading your writing…</h2><p>This usually takes one to two minutes. You can leave this page. The result will be saved here.</p><progress aria-label="Checking"/></section>}
      {check.status==="failed"&&<section className="workspace-panel"><h2>Not checked yet</h2><p>{check.problem}</p><button className="workspace-primary-button mt-4" disabled={busy} onClick={()=>run(async()=>{await api("/api/writing-checks/"+check.id+"/retry",{method:"POST"});await show(check.id);})}>{busy?"Trying…":"Try again"}</button></section>}
      {check.result&&<Result check={check}/>}
      <details className="workspace-panel check-question"><summary>The question{check.result?"":" and your text"}</summary><p>{check.question}</p>{!check.result&&<div className="check-text">{check.response}</div>}</details>
      <div className="feature-actions mt-5"><button className="workspace-primary-button" onClick={()=>go("")}>Check another</button><a className="workspace-button" href="/dashboard/study-plan">Study plan</a><button className="plan-quiet" disabled={busy} onClick={()=>run(async()=>{await api("/api/writing-checks/"+check.id,{method:"DELETE"});await list();go("");})}>Delete this check</button></div></>}</section>;
  return <section className="feature-page"><header className="tool-header"><h1>AI writing checker</h1><p>Get a band estimate for each of the four IELTS criteria, corrections you can learn from, and an improved version of your own text.</p></header>
    {error&&<p role="alert" className="feature-notice error">{error}</p>}
    <div className="plan-columns"><form className="workspace-panel check-form" onSubmit={e=>{e.preventDefault();void run(async()=>{const d=await api<{id:string}>("/api/writing-checks",{method:"POST",body:JSON.stringify({task,question,figures:task==="academic_1"?figures:"",response,counts})});setResponse("");go(d.id);});}}>
      <fieldset><legend>What did you write?</legend><div className="feature-tabs">{Object.entries(taskNames).map(([v,n])=><button type="button" key={v} aria-pressed={task===v} className={task===v?"selected":""} onClick={()=>setTask(v)}>{n}</button>)}</div></fieldset>
      <label>The question<textarea className="tool-input" rows={3} required minLength={10} maxLength={3000} value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Paste the full question here"/></label>
      {task==="academic_1"&&<label>What the chart shows (optional)<textarea className="tool-input" rows={2} maxLength={3000} value={figures} onChange={e=>setFigures(e.target.value)} placeholder="For example: Bus passengers: 2000, 4.2 million; 2010, 5.1 million"/><small>Without this, your numbers can’t be checked.</small></label>}
      <label>Your answer<textarea className="tool-input" rows={14} required maxLength={12000} value={response} onChange={e=>setResponse(e.target.value)} placeholder="Write or paste your own answer"/></label>
      <label className="check-count"><input type="checkbox" checked={counts} onChange={e=>setCounts(e.target.checked)}/>Count this in my progress<small>Untick it if you had help or this isn’t your own work.</small></label>
      <div className="tool-row"><small>{words} words · at least {minimum} in the exam</small><button className="workspace-primary-button" disabled={busy||words<40}>{busy?"Saving…":ai?.ready===false?"Save for checking":"Check my writing"}</button></div>
      <AiNotice ai={ai}/></form>
      <section className="workspace-panel"><h2>Your checks</h2>{items.length?<ul className="check-history">{items.map(i=><li key={i.id}><button onClick={()=>go(i.id)}><span><b>{taskNames[i.task]}</b><small>{i.question}</small><small>{day(i.createdAt)}</small></span><strong>{i.status==="completed"?i.band?.toFixed(1):i.status==="pending"?"Checking…":"Not checked"}</strong></button></li>)}</ul>:<p>Your checked writing will appear here. You can also check writing from a finished test.</p>}</section></div></section>;
}
