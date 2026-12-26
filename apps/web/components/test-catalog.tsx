"use client";
import {useEffect,useState} from "react";
import {api} from "../lib/api";
import {examLink,partName,problem,skills,type Attempt,type Catalog} from "../lib/exam";
function useTests(){
  const [data,setData]=useState<{catalog:Catalog;attempts:Attempt[]}|null>(null),[error,setError]=useState(""),[params,setParams]=useState<URLSearchParams|null>(null);
  useEffect(()=>{setParams(new URLSearchParams(location.search));Promise.all([api<Catalog>("/api/mocks/catalog"),api<{attempts:Attempt[]}>("/api/mocks")]).then(([catalog,{attempts}])=>setData({catalog,attempts})).catch(e=>setError(problem(e)));},[]);
  return {data,error,params};
}
const remember=(key:string,value:string)=>{const q=new URLSearchParams(location.search);q.set(key,value);window.history.replaceState(null,"","?"+q);};
const best=(attempts:Attempt[],skill:string)=>Math.max(-1,...attempts.flatMap(a=>a.sections??[]).filter(s=>s.skill===skill).map(s=>s.raw));
const finished=(a:Attempt)=>a.stage===4;
export function MockCatalog(){
  const {data,error,params}=useTests(),[tab,setTab]=useState<number|null>(null),[module,setModule]=useState("academic");
  useEffect(()=>{if(!params)return;const s=params.get("skill");setTab(s&&/^[0-3]$/.test(s)?Number(s):-1);if(params.get("module")==="general")setModule("general");},[params]);
  if(error)return <p role="alert" className="feature-notice error">{error}</p>;
  if(!data||tab===null)return <p role="status">Loading tests…</p>;
  const full=tab<0,{catalog,attempts}=data;
  const mine=(paper:string)=>attempts.filter(a=>a.edition===paper&&(full?a.kind==="full":(a.kind==="skill"&&a.options.skill===tab)||(a.kind==="full"&&finished(a))));
  const books=[...new Set(catalog.papers.map(p=>p.collection))];
  return <section className="feature-page"><header className="tool-header"><h1>Mock tests</h1><p>Take a full four-section test, or time yourself on one skill. All tests are original IELTS Coach papers.</p></header>
    <div className="exam-filter"><div className="feature-tabs" aria-label="Test type">{["Full mock",...skills].map((n,i)=><button key={n} aria-pressed={tab===i-1} className={tab===i-1?"selected":""} onClick={()=>{setTab(i-1);remember("skill",i?String(i-1):"full");}}>{n}</button>)}</div>
    {(full||tab===2)&&<div className="feature-tabs" aria-label="Exam module">{[["academic","Academic"],["general","General Training"]].map(([v,n])=><button key={v} aria-pressed={module===v} className={module===v?"selected":""} onClick={()=>{setModule(v);remember("module",v);}}>{n}</button>)}</div>}</div>
    {books.map(book=>{
      const papers=catalog.papers.filter(p=>p.collection===book),done=papers.filter(p=>mine(p.id).some(finished)).length;
      const suggested=[...papers].sort((a,b)=>Number(a.id==="town-1")-Number(b.id==="town-1")).find(p=>!mine(p.id).some(finished))?.id;
      return <section className="exam-book" key={book}><div className="feature-section-heading"><h2>{book}</h2><span>{done} of {papers.length} completed</span></div><div className="exam-cards">{papers.map(p=>{
        const tries=mine(p.id),complete=tries.filter(finished),open=tries.find(a=>!finished(a)),link=examLink({mode:full?"full":"skill",paper:p.id,skill:full?undefined:tab,module});
        const scores=(full?[0,1]:tab<2?[tab]:[]).map(s=>({name:skills[s],raw:best(complete,skills[s].toLowerCase()),total:p.skills[s].reduce((n,x)=>n+x.questions,0)})).filter(s=>s.raw>=0);
        return <article className="workspace-panel" key={p.id}><div className="exam-card-top"><span className="exam-number">{p.number}</span>{complete.length?<span className="exam-tag done">✓ Completed</span>:open?<span className="exam-tag">In progress</span>:p.id===suggested?<span className="exam-tag">Start here</span>:null}</div><h3>{p.title}</h3>
          <p>{full?p.summary:p.skills[tab].map(x=>x.title).join(" · ")}</p><small>{full?"4 sections · "+catalog.minutes.reduce((a,b)=>a+b,0)+" minutes":catalog.minutes[tab]+" minutes"+(tab<2?" · 40 questions":"")}</small>
          {scores.length>0&&<p className="exam-best">{scores.map(s=><span key={s.name}>{full?s.name+" best":"Best"} <b>{s.raw}/{s.total}</b></span>)}</p>}
          <div className="feature-actions">{open?<a className="workspace-primary-button" href={"/dashboard/full-exam?attempt="+open.id}>Continue</a>:<a className="workspace-primary-button" href={link}>{complete.length?"Try again":"Start test"}</a>}{complete[0]&&<a className="workspace-button" href={"/dashboard/full-exam?attempt="+complete[0].id}>See results</a>}</div></article>;})}</div></section>;})}
    <div className="exam-extras"><a className="workspace-panel" href={examLink({mode:"diagnostic"})}><h3>Not sure of your level?</h3><p>A 23-minute check of all four skills.</p></a><a className="workspace-panel" href="/dashboard/part-practice"><h3>Short on time?</h3><p>Practise one part or one question type.</p></a><a className="workspace-panel" href="/dashboard/content-library/10-mock-tests"><h3>Video practice</h3><p>Watch walkthroughs in the free library.</p></a></div></section>;
}
export function PartCatalog(){
  const {data,error,params}=useTests(),[skill,setSkill]=useState(1),[by,setBy]=useState("part"),[type,setType]=useState("");
  useEffect(()=>{if(!params)return;const s=params.get("skill");if(s&&/^[0-3]$/.test(s))setSkill(Number(s));if(params.get("by")==="type")setBy("type");setType(params.get("type")??"");},[params]);
  if(error)return <p role="alert" className="feature-notice error">{error}</p>;
  if(!data)return <p role="status">Loading practice…</p>;
  const {catalog,attempts}=data,types=[...new Set(catalog.papers.flatMap(p=>p.skills[skill].flatMap(x=>x.types.map(t=>t.type))))],mode=skill<2?by:"part",current=types.includes(type)?type:types[0];
  const rows=catalog.papers.flatMap(p=>p.skills[skill].map((x,part)=>({p,x,part,questions:mode==="type"?x.types.filter(t=>t.type===current).reduce((n,t)=>n+t.count,0):x.questions}))).filter(r=>r.questions&&(mode==="part"||r.x.types.some(t=>t.type===current)));
  const status=(paper:string,part:number)=>attempts.filter(a=>a.stage===4&&a.kind==="part"&&a.edition===paper&&a.options.skill===skill&&a.options.part===part&&(a.options.type??"")===(mode==="type"?current:""));
  return <section className="feature-page"><header className="tool-header"><h1>Part practice</h1><p>Work on one part or one question type. Each one is timed and saved to your reports.</p></header>
    <div className="exam-filter"><div className="feature-tabs" aria-label="Skill">{skills.map((n,i)=><button key={n} aria-pressed={skill===i} className={skill===i?"selected":""} onClick={()=>{setSkill(i);remember("skill",String(i));}}>{n}</button>)}</div>
    {skill<2&&<div className="feature-tabs" aria-label="Group by">{[["part","By part"],["type","By question type"]].map(([v,n])=><button key={v} aria-pressed={by===v} className={by===v?"selected":""} onClick={()=>{setBy(v);remember("by",v);}}>{n}</button>)}</div>}</div>
    {mode==="type"&&<div className="exam-types">{types.map(t=><button key={t} aria-pressed={current===t} onClick={()=>{setType(t);remember("type",t);}}>{catalog.typeNames[t]}</button>)}</div>}
    <ul className="exam-list workspace-panel">{rows.map(({p,x,part,questions})=>{const done=status(p.id,part),top=best(done,skills[skill].toLowerCase());return <li key={p.id+part}><span className={done.length?"exam-tick done":"exam-tick"} aria-label={done.length?"Completed":"Not started"}>{done.length?"✓":""}</span><div><b>{x.title}</b><small>{p.title} · {partName(skill,part)}{skill<2?" · "+questions+" questions":""}</small></div>{top>=0&&<span className="exam-top">Best {top}/{questions}</span>}<a className="workspace-button" href={examLink({mode:"part",paper:p.id,skill,part,type:mode==="type"?current:undefined})}>{done.length?"Again":"Start"}</a></li>;})}</ul>
    <div className="exam-extras"><a className="workspace-panel" href={examLink({mode:"custom",skill:skill===3?3:2})}><h3>Use your own prompt</h3><p>Paste a writing or speaking question.</p></a><a className="workspace-panel" href={"/practice/"+skills[skill].toLowerCase()}><h3>Short warm-ups</h3><p>Quick {skills[skill].toLowerCase()} exercises.</p></a><a className="workspace-panel" href={examLink({mode:"diagnostic"})}><h3>Check your level</h3><p>23 minutes, all four skills.</p></a></div></section>;
}
