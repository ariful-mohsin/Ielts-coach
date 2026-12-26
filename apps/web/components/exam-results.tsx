"use client";
import {useState} from "react";
import {apiBase} from "../lib/api";
import {examLink,partName,type Exam,type Marked} from "../lib/exam";
import {ExamAudio} from "./exam-audio";
import {TaskVisual} from "./task-visual";

const names=["Listening","Reading"];
const count=(items:Marked[])=>items.filter(i=>i.correct).length;

function Source({text,evidence}:{text:string;evidence?:string}){
  return <>{text.split("\n\n").map((p,i)=>{
    const at=evidence?p.indexOf(evidence):-1;
    return <p key={i}>{at<0?p:<>{p.slice(0,at)}<mark ref={el=>{el?.scrollIntoView({block:"nearest"});}}>{evidence}</mark>{p.slice(at+evidence!.length)}</>}</p>;
  })}</>;
}
export function ExamResults({exam,typeNames,busy,error,onFeedback,onCheck}:{exam:Exam;typeNames:Record<string,string>;busy:boolean;error:string;onFeedback:(part:number)=>void;onCheck:(part:number)=>void}){
  const review=exam.review??[],available=[0,1].filter(s=>review[s]?.length);
  const [skill,setSkill]=useState(available[0]??0),[part,setPart]=useState(0),[filter,setFilter]=useState("all"),[picked,setPicked]=useState<number|null>(null);
  const items=review[skill]??[],inPart=items.filter(i=>i.part===part),shown=inPart.filter(i=>filter==="all"||(filter==="correct")===i.correct);
  const source=exam.sources?.[skill]?.[part],parts=exam.sources?.[skill]??[],chosen=items.find(i=>i.number===picked);
  const offset=exam.kind==="part"?exam.options.part??0:0;
  const byType=Object.keys(typeNames).map(type=>{const all=items.filter(i=>i.type===type);return {type,right:count(all),total:all.length};}).filter(t=>t.total);
  const weakest=[...byType].filter(t=>t.right<t.total).sort((a,b)=>a.right/a.total-b.right/b.total)[0];
  const practise=weakest&&items.find(i=>i.type===weakest.type&&!i.correct);
  const wordsHere=available.length?exam.vocabulary?.filter(v=>v.words.length&&exam.sources?.[skill]?.[v.part]?.title===v.title&&v.part===part)[0]:undefined;
  const feedback=(name:string,index:number)=>{
    const current=exam.feedback.find(f=>f.skill===name&&f.part===index);
    if(current)return <div className="exam-feedback"><b>Estimated band {current.result.overall_band}</b>{name==="speaking"&&<p>For fluency, vocabulary and grammar, judged from the words in your recording. Pronunciation is not marked.</p>}{current.result.transcript&&<p>“{current.result.transcript}”</p>}<ul>{current.result.feedback.improvements.map((line,i)=><li key={i}>{line}</li>)}</ul></div>;
    return <button disabled={busy} className="workspace-button" onClick={()=>onFeedback(index)}>{busy?"Listening to your recording…":"Get AI feedback"}</button>;
  };
  const writingCheck=(index:number)=>{const c=exam.checks?.find(x=>x.part===index);return c?<a className="workspace-primary-button" href={"/dashboard/writing-checker?check="+c.id}>{c.status==="completed"?`Band ${c.band?.toFixed(1)} · Open feedback`:"Open your writing check"} →</a>:<button disabled={busy} className="workspace-primary-button" onClick={()=>onCheck(index)}>{busy?"Saving…":"Check my writing with AI"}</button>;};
  return <section className="feature-page exam-results"><header className="tool-header"><a className="dashboard-text-link" href="/dashboard/my-reports">← My reports</a><h1>Your results</h1><p>{exam.title}{exam.completedAt?" · "+new Date(exam.completedAt).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):""}</p></header>
    {error&&<p role="alert" className="feature-notice error">{error}</p>}
    <div className="exam-scores">{available.map(s=>{const list=review[s],band=exam.bands?.[s]??null;return <article className="workspace-panel" key={s}><h2>{names[s]}</h2><div className="exam-band">{band!==null?<><strong>{band.toFixed(1)}</strong><span>estimated band<br/>{count(list)} of {list.length} correct</span></>:<><strong>{count(list)}<small>/{list.length}</small></strong><span>correct answers{list.length===40&&<><br/>Too few to estimate a band</>}</span></>}</div>
      <ul className="exam-parts">{(exam.sources?.[s]??[]).map((g,i)=>{const mine=list.filter(q=>q.part===i);return <li key={i}><span>{partName(s,i+offset)}</span><progress aria-label={partName(s,i+offset)} max={mine.length} value={count(mine)}/><b>{count(mine)}/{mine.length}</b></li>;})}</ul></article>;})}
      {exam.writing&&<article className="workspace-panel"><h2>Writing</h2><p>{exam.writing.filter(w=>w.answer.trim()).length} of {exam.writing.length} tasks answered. Your text is saved below.</p></article>}
      {(exam.kind==="full"||exam.speaking)&&<article className="workspace-panel"><h2>Speaking</h2><p>{exam.recordings.length} {exam.recordings.length===1?"recording":"recordings"} saved{exam.recordings.length?". Listen again below.":"."}</p></article>}</div>
    <div className="feature-actions exam-actions">{practise&&<a className="workspace-primary-button" href={examLink({mode:"part",paper:exam.edition,skill,part:practise.part+offset,type:weakest.type})}>Practise {typeNames[weakest.type].toLowerCase()} →</a>}<a className="workspace-button" href="/dashboard/mock-tests">Choose another test</a><a className="workspace-button" href="/dashboard/study-plan">Study plan</a><button className="workspace-button" onClick={()=>window.print()}>Print or save as PDF</button></div>
    {available.length>0&&<section className="workspace-panel exam-review"><div className="feature-section-heading"><h2>Answer review</h2>{available.length>1&&<div className="feature-tabs">{available.map(s=><button key={s} aria-pressed={skill===s} className={skill===s?"selected":""} onClick={()=>{setSkill(s);setPart(0);setPicked(null);}}>{names[s]}</button>)}</div>}</div>
      <h3>Accuracy by question type</h3><ul className="exam-parts types">{byType.map(t=><li key={t.type}><span>{typeNames[t.type]}</span><progress aria-label={typeNames[t.type]} max={t.total} value={t.right}/><b>{t.right}/{t.total}</b></li>)}</ul>
      <div className="exam-filter"><div className="feature-tabs">{parts.map((g,i)=><button key={i} aria-pressed={part===i} className={part===i?"selected":""} onClick={()=>{setPart(i);setPicked(null);}}>{partName(skill,i+offset)}</button>)}</div>
      <div className="feature-tabs">{[["all","All"],["mistakes","Mistakes"],["correct","Correct"]].map(([v,n])=><button key={v} aria-pressed={filter===v} className={filter===v?"selected":""} onClick={()=>setFilter(v)}>{n} {v==="all"?inPart.length:v==="correct"?count(inPart):inPart.length-count(inPart)}</button>)}</div></div>
      <div className="exam-compare"><ol>{shown.map(q=><li key={q.number}><button aria-pressed={picked===q.number} className={(q.correct?"right":"wrong")+(picked===q.number?" picked":"")} onClick={()=>setPicked(q.number)}><b>{q.number}</b><span>{q.prompt.replace("____","…")}<small>{q.correct?<>✓ {q.answer}</>:<>✗ {q.answer.trim()||"No answer"} · Correct answer: <strong>{q.key}</strong></>}</small>{picked===q.number&&<em>“{q.evidence}”</em>}</span></button></li>)}{!shown.length&&<p>{filter==="mistakes"?"No mistakes in this part.":"Nothing to show here."}</p>}</ol>
        {source&&<article tabIndex={0}><h3>{source.title}</h3><p className="exam-hint">Choose a question to see where the answer is.</p>{skill===0?<ExamAudio transcript={source.text} follow evidence={chosen?.evidence}/>:<Source text={source.text} evidence={chosen?.evidence}/>}</article>}</div>
      {wordsHere&&<Words words={wordsHere.words}/>}
      <a className="dashboard-text-link" href="/dashboard/support">Report a problem with a question</a></section>}
    {exam.writing&&<section className="workspace-panel"><h2>Your writing</h2>{exam.writing.map((w,i)=><details key={i} open={exam.writing!.length===1}><summary>{exam.kind==="custom"?"Your prompt":partName(2,i+offset)} · {w.answer.trim().split(/\s+/).filter(Boolean).length} words</summary><p>{w.prompt}</p>{w.visual&&<TaskVisual visual={w.visual}/>}<p className="exam-written">{w.answer||"No answer"}</p>{w.answer.trim()&&<>{exam.feedback.some(f=>f.skill==="writing"&&f.part===i)&&feedback("writing",i)}{writingCheck(i)}</>}</details>)}</section>}
    {exam.speaking&&<section className="workspace-panel"><h2>Your speaking</h2>{exam.speaking.map((g,i)=>exam.recordings.includes(i)&&<details key={i} open><summary>{g.title}</summary><p>{g.text}</p><audio controls src={apiBase+"/api/mocks/"+exam.id+"/recordings/"+i}/>{feedback("speaking",i)}</details>)}</section>}
    <p className="exam-hint">Bands are practice estimates from the usual conversion of marks out of 40. They are not official IELTS scores.</p></section>;
}
function Words({words}:{words:{word:string;meaning:string;bengali:string}[]}){
  const say=(word:string)=>{const v=new SpeechSynthesisUtterance(word);v.lang="en-GB";window.speechSynthesis?.cancel();window.speechSynthesis?.speak(v);};
  return <><h3>Words from this part</h3><ul className="exam-words">{words.map(w=><li key={w.word}><button aria-label={"Hear "+w.word} onClick={()=>say(w.word)}>🔊</button><div><b>{w.word}</b><span lang="bn">{w.bengali}</span><p>{w.meaning}</p></div></li>)}</ul></>;
}
