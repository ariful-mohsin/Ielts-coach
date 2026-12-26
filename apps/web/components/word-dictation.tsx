"use client";
import {useEffect,useState} from "react";
import {api} from "../lib/api";
type Word={word:string;meaning:string};
export function WordDictation(){
  const [words,setWords]=useState<Word[]>([]),[index,setIndex]=useState(0),[value,setValue]=useState(""),[graded,setGraded]=useState(false);
  const [score,setScore]=useState(0),[error,setError]=useState(""),[level,setLevel]=useState("all"),[size,setSize]=useState(10);
  const [round,setRound]=useState<Word[]>([]);
  useEffect(()=>{api<{words:Word[]}>("/api/coach/vocabulary").then(x=>setWords(x.words)).catch(e=>setError(e.message));return()=>window.speechSynthesis?.cancel();},[]);
  const current=round[index];
  const say=()=>{if(!window.speechSynthesis){setError("Speech playback is unavailable in this browser.");return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(current.word);u.lang="en-GB";u.onerror=()=>setError("Playback failed. Check the voice and audio settings.");speechSynthesis.speak(u);};
  const start=()=>{const deck=words.filter(w=>level==="all"||(level==="short"?w.word.length<=7:w.word.length>7));for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
    if(!deck.length){setError("No words match this selection.");return;}setRound(deck.slice(0,size));setIndex(0);setScore(0);setValue("");setGraded(false);setError("");};
  return <section className="feature-page"><header className="tool-header"><h1>Word dictation</h1><p>Listen to a word, type its spelling, then review its meaning.</p></header>
  {error&&<p role="alert">{error}</p>}{!current?<section className="workspace-panel">{round.length>0&&<h2>Round complete · {score} / {round.length}</h2>}
  <label className="label">Word length<select value={level} onChange={e=>setLevel(e.target.value)}><option value="all">Mixed</option><option value="short">Up to seven letters</option><option value="long">Long words</option></select></label>
  <label className="label">Round length<select value={size} onChange={e=>setSize(Number(e.target.value))}><option value={10}>10 words</option><option value={20}>20 words</option></select></label><button className="workspace-primary-button mt-4" disabled={!words.length} onClick={start}>Start dictation</button></section>:
  <section className="workspace-panel"><h2>Word {index+1} of {round.length}</h2><button className="workspace-button my-3" onClick={say}>Hear word</button>
  <form onSubmit={e=>{e.preventDefault();if(graded)return;setGraded(true);if(value.trim().toLowerCase()===current.word.toLowerCase())setScore(s=>s+1);}}><label className="label">Your spelling<input className="input" autoComplete="off" spellCheck={false} disabled={graded} value={value} onChange={e=>setValue(e.target.value)}/></label><button disabled={graded||!value.trim()} className="workspace-primary-button mt-3">Check spelling</button></form>
  {graded&&<div role="status"><p>{value.trim().toLowerCase()===current.word.toLowerCase()?"Correct":"Review the spelling"} · <b>{current.word}</b></p><p>{current.meaning}</p><button className="workspace-button" onClick={()=>{setIndex(i=>i+1);setValue("");setGraded(false);}}>{index+1===round.length?"See result":"Next word"}</button></div>}</section>}</section>;
}
