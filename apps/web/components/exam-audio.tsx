"use client";
import {useEffect,useMemo,useRef,useState} from "react";
export type Line={speaker:string;text:string};
/** Splits a transcript into sentences so playback can switch voices and the review can follow it. */
export function transcriptLines(transcript:string):Line[]{
  return transcript.split("\n").flatMap(row=>{
    const named=row.match(/^([A-Z][A-Za-z. ]{1,20}): (.*)$/);
    const speaker=named?.[1]??"",text=named?.[2]??row;
    return (text.match(/[^.!?]+(?:[.!?]+|$)/g)??[]).reduce<string[]>((all,part)=>{
      // Keep titles such as "Dr." with the words that follow.
      const last=all[all.length-1];if(last&&/\b(?:Dr|Mr|Ms|Mrs|St)\.$/.test(last))all[all.length-1]+=part;else all.push(part);return all;
    },[]).map(t=>({speaker,text:t.trim()})).filter(l=>l.text);
  });
}
export function ExamAudio({transcript,playedKey,follow=false,evidence}:{transcript:string;playedKey?:string;follow?:boolean;evidence?:string}){
  const lines=useMemo(()=>transcriptLines(transcript),[transcript]);
  const [at,setAt]=useState(-1),[error,setError]=useState(""),[played,setPlayed]=useState(false);
  const run=useRef(0),box=useRef<HTMLDivElement>(null);
  useEffect(()=>{setPlayed(!!playedKey&&sessionStorage.getItem(playedKey)==="1");},[playedKey]);
  useEffect(()=>()=>{run.current++;if("speechSynthesis" in window)window.speechSynthesis.cancel();},[transcript]);
  useEffect(()=>{if(follow&&at>=0)box.current?.querySelector("[data-now]")?.scrollIntoView({block:"nearest"});},[at,follow]);
  const stop=()=>{run.current++;window.speechSynthesis.cancel();setAt(-1);};
  const play=(from=0)=>{
    setError("");
    if(!("speechSynthesis" in window)){setError("This browser has no speech voices. Open the test in Chrome, Edge or Safari.");return;}
    const synth=window.speechSynthesis,turn=++run.current;synth.cancel();
    const english=synth.getVoices().filter(v=>v.lang.startsWith("en")),speakers=[...new Set(lines.map(l=>l.speaker))];
    const next=(i:number)=>{
      if(run.current!==turn)return;
      if(i>=lines.length){setAt(-1);return;}
      const line=lines[i],who=speakers.indexOf(line.speaker),voice=new SpeechSynthesisUtterance(line.text);
      voice.lang="en-GB";if(english.length)voice.voice=english[who%english.length];
      voice.pitch=[1,1.25,.8][who%3];voice.rate=.92;
      voice.onstart=()=>{if(run.current!==turn)return;setAt(i);if(i===from&&playedKey){sessionStorage.setItem(playedKey,"1");setPlayed(true);}};
      voice.onend=()=>next(i+1);
      voice.onerror=e=>{if(run.current!==turn||["canceled","interrupted"].includes(e.error))return;setAt(-1);if(playedKey&&i===from){sessionStorage.removeItem(playedKey);setPlayed(false);}setError("The browser voice stopped. Try again, or use another browser.");};
      synth.speak(voice);
    };
    next(from);
  };
  const playing=at>=0,once=!!playedKey;
  return <div className="exam-audio">
    <div className="exam-audio-bar">
      <button type="button" className="workspace-primary-button" disabled={once&&(played||playing)} onClick={()=>playing?stop():play()}>{playing?(once?"Playing…":"Stop"):once&&played?"Recording played":"▶ Play recording"}</button>
      <progress aria-label="Recording progress" max={lines.length} value={playing?at+1:once&&played?lines.length:0}/>
      <small>{once?"Plays once, as in the exam.":"Browser voice. You can replay it."}</small>
    </div>
    {error&&<p role="alert" className="feature-notice error">{error}</p>}
    {follow&&<div className="exam-transcript" ref={box} tabIndex={0} aria-label="Transcript">{lines.map((l,i)=>{
      const hit=!!evidence&&(l.text.includes(evidence)||evidence.includes(l.text));
      return <span key={i}>{l.speaker&&(i===0||lines[i-1].speaker!==l.speaker)&&<b>{l.speaker}</b>}
        <button type="button" data-now={at===i||undefined} data-evidence={hit||undefined} onClick={()=>play(i)} title="Play from here">{l.text}</button> </span>;})}</div>}
  </div>;
}
