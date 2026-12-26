"use client";
import {useEffect,useRef,useState} from "react";
import {api} from "../lib/api";
import {problem} from "../lib/exam";
import {AiNotice,Change,type AiStatus} from "./writing-checker";
type Exchange={question:string;answer:string;details:{links?:{title:string;href:string}[]}};
/** The tutor writes **bold** in Markdown. */
const bold=(line:string)=>line.split(/\*\*(.+?)\*\*/).map((part,i)=>i%2?<strong key={i}>{part}</strong>:part);
const starters=["What should I do next, and why?","Explain my most common mistakes","How do I tell False from Not Given?","Give me a five-minute exercise"];
export function TutorChat({compact=false}:{compact?:boolean}){
  const [turns,setTurns]=useState<Exchange[]>([]),[ai,setAi]=useState<AiStatus|null>(null),[text,setText]=useState(""),[asking,setAsking]=useState(""),[error,setError]=useState("");
  const end=useRef<HTMLDivElement|null>(null);
  useEffect(()=>{let live=true;api<{exchanges:Exchange[];ai:AiStatus}>("/api/tools/assistant/history?mode=chat").then(d=>{if(live){setTurns(d.exchanges);setAi(d.ai);}}).catch(e=>live&&setError(problem(e)));return()=>{live=false;};},[]);
  useEffect(()=>{if(turns.length||asking)end.current?.scrollIntoView({block:"nearest"});},[turns,asking]);
  const ask=async(question:string)=>{
    if(question.trim().length<3||asking)return;
    setAsking(question);setText("");setError("");
    try{const d=await api<{answer:string;details:Exchange["details"]}>("/api/tools/assistant",{method:"POST",body:JSON.stringify({mode:"chat",text:question,page:location.pathname+location.search})});setTurns(t=>[...t,{question,...d}]);}
    catch(e){setError(problem(e));setText(question);}finally{setAsking("");}
  };
  return <div className={compact?"tutor compact":"tutor"}><div className="tutor-turns" aria-live="polite">{!turns.length&&!asking&&<p>Ask about IELTS, your plan or your results. The tutor can see your saved results on this site. English and Bengali both work.</p>}
    {turns.map((t,i)=><article key={i}><p className="mine">{t.question}</p><div className="reply">{t.answer.split(/\n+/).map((line,j)=><p key={j}>{bold(line.replace(/^#+ /,"").replace(/^[-*] /,"• "))}</p>)}{t.details?.links?.map(l=><a key={l.href} href={l.href}>{l.title} →</a>)}</div></article>)}
    {asking&&<article><p className="mine">{asking}</p><p className="reply" role="status">Thinking…</p></article>}<div ref={end}/></div>
    {error&&<p role="alert" className="feature-notice error">{error}</p>}
    {ai?.ready&&!asking&&<div className="tool-suggestions">{(turns.length?starters.slice(0,2):starters).map(s=><button type="button" key={s} onClick={()=>ask(s)}>{s}</button>)}</div>}
    <form onSubmit={e=>{e.preventDefault();void ask(text);}}><label className="sr-only" htmlFor={"tutor"+compact}>Your question</label><textarea id={"tutor"+compact} className="tool-input" rows={compact?2:3} maxLength={5000} value={text} disabled={ai?.ready===false} onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void ask(text);}}} placeholder="Ask your tutor"/><button className="workspace-primary-button" disabled={!!asking||ai?.ready===false||text.trim().length<3}>Send</button></form>
    <AiNotice ai={ai}/>{!compact&&turns.length>0&&<button className="plan-quiet" onClick={()=>api("/api/tools/assistant/history?mode=chat",{method:"DELETE"}).then(()=>setTurns([])).catch(e=>setError(problem(e)))}>Clear conversation</button>}</div>;
}
/** The tutor stays out of tests, so it cannot be used during an exam. Finished tests have their own results page. */
export function TutorLauncher({path}:{path:string}){
  const [open,setOpen]=useState(false),[exam,setExam]=useState(false);
  useEffect(()=>{const look=()=>setExam(!!document.querySelector(".exam-room")||path.startsWith("/practice/"));look();const watch=new MutationObserver(look);watch.observe(document.body,{childList:true,subtree:true});return()=>watch.disconnect();},[path]);
  useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setOpen(false);};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close);},[open]);
  if(exam||path.startsWith("/dashboard/ai-expert-teacher"))return null;
  return <div className="tutor-dock">{open&&<section role="dialog" aria-label="Your tutor"><header><h2>Your tutor</h2><button onClick={()=>setOpen(false)}>Close</button></header><TutorChat compact/></section>}
    {!open&&<button className="tutor-open" onClick={()=>setOpen(true)}>Ask your tutor</button>}</div>;
}
type Rewrite={question:string;answer:string;details:{changes?:{before:string;after:string;label?:string;criterion?:string;reason:string;rule:string}[]}};
const criterionNames:Record<string,string>={task:"Task",coherence:"Coherence and cohesion",lexical:"Lexical resource",grammar:"Grammatical range and accuracy"};
export function Rewriter(){
  const [ai,setAi]=useState<AiStatus|null>(null),[last,setLast]=useState<Rewrite|null>(null),[text,setText]=useState(""),[question,setQuestion]=useState(""),[task,setTask]=useState("unsure"),[target,setTarget]=useState("next band"),[picked,setPicked]=useState(0),[busy,setBusy]=useState(false),[error,setError]=useState("");
  useEffect(()=>{api<{exchanges:Rewrite[];ai:AiStatus}>("/api/tools/assistant/history?mode=rewrite").then(d=>{setAi(d.ai);setLast(d.exchanges.at(-1)??null);}).catch(e=>setError(problem(e)));},[]);
  const changes=last?.details?.changes??[],chosen=changes[picked],at=chosen?last!.answer.indexOf(chosen.after):-1;
  return <section className="feature-page"><header className="tool-header"><h1>AI rewriter</h1><p>Improve a paragraph of your own and learn from each change. For bands and full feedback, use the <a className="underline" href="/dashboard/writing-checker">writing checker</a>.</p></header>
    <div className="plan-columns even"><form className="workspace-panel check-form" onSubmit={async e=>{e.preventDefault();setBusy(true);setError("");try{const d=await api<{answer:string;details:Rewrite["details"]}>("/api/tools/assistant",{method:"POST",body:JSON.stringify({mode:"rewrite",text,question,target,task})});setLast({question:text,...d});setPicked(0);}catch(e){setError(problem(e));}finally{setBusy(false);}}}>
      <div className="feature-actions"><label>Writing task<select value={task} onChange={e=>setTask(e.target.value)}><option value="unsure">Not sure</option><option>Task 1</option><option>Task 2</option></select></label><label>Aim for<select value={target} onChange={e=>setTarget(e.target.value)}><option value="next band">The next band</option>{["7","8","9"].map(b=><option value={b} key={b}>Band {b}</option>)}</select></label></div>
      <label>The question (optional)<textarea className="tool-input" rows={2} maxLength={3000} value={question} onChange={e=>setQuestion(e.target.value)}/></label><label>Your text<textarea className="tool-input" rows={10} required minLength={3} maxLength={5000} value={text} onChange={e=>setText(e.target.value)} placeholder="Write or paste your own paragraph"/></label>
      <div className="tool-row"><small>{text.length} of 5,000 characters</small><button className="workspace-primary-button" disabled={busy||ai?.ready===false}>{busy?"Improving…":"Improve my text"}</button></div>{error&&<p role="alert" className="feature-notice error">{error}</p>}<AiNotice ai={ai}/></form>
      <section className="workspace-panel" aria-live="polite"><h2>Improved text</h2>{last?<><div className="check-text">{at<0?last.answer:<>{last.answer.slice(0,at)}<mark>{chosen.after}</mark>{last.answer.slice(at+chosen.after.length)}</>}</div>
        {chosen&&<><div className="feature-tabs">{changes.map((c,i)=><button key={i} aria-pressed={picked===i} aria-label={"Change "+(i+1)} className={picked===i?"selected":""} onClick={()=>setPicked(i)}>{i+1}</button>)}</div><Change {...chosen} criterion={criterionNames[chosen.criterion??""]}/></>}</>:<p>Your improved text and the reason for each change will appear here.</p>}</section></div></section>;
}
