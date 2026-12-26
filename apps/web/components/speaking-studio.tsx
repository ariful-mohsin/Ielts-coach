"use client";
import {useEffect,useRef,useState} from "react";
import {api} from "../lib/api";
type SpeechInput={lang:string;start:()=>void;abort:()=>void;onresult:((e:{results:{transcript:string}[][]})=>void)|null;onerror:(()=>void)|null;onend:(()=>void)|null};
type Turn={role:"assistant"|"user";content:string};
const topics=["Describe a public space you enjoy. What makes it a good place to spend time?","Tell me about a skill you taught yourself. How did you practise?","What changes would make commuting easier in your area?"];
export function SpeakingStudio(){
  const [topic,setTopic]=useState(topics[0]),[turns,setTurns]=useState<Turn[]>([]),[draft,setDraft]=useState(""),[active,setActive]=useState(false);
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[listening,setListening]=useState(false);
  const microphone=useRef<SpeechInput|null>(null);
  useEffect(()=>()=>{microphone.current?.abort();window.speechSynthesis?.cancel();},[]);
  function speak(text:string){if(!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="en-GB";window.speechSynthesis.speak(u);}
  function listen(){
    const host=window as Window&{SpeechRecognition?:new()=>SpeechInput;webkitSpeechRecognition?:new()=>SpeechInput};
    const Recognizer=host.SpeechRecognition??host.webkitSpeechRecognition;
    if(!Recognizer){setError("Voice input is unavailable here. Type your answer or open recorded speaking practice.");return;}
    try{window.speechSynthesis?.cancel();const input=new Recognizer();input.lang="en-GB";microphone.current=input;
      input.onresult=e=>setDraft(s=>(s+" "+e.results[0][0].transcript).trim());input.onerror=()=>setError("Voice capture stopped. You can edit or type the answer.");input.onend=()=>setListening(false);
      setError("");input.start();setListening(true);
    }catch{setListening(false);setError("The microphone could not start.");}
  }
  async function send(){
    setBusy(true);setError("");
    try{const result=await api<{answer:string}>("/api/tools/assistant",{method:"POST",body:JSON.stringify({mode:"speaking",text:draft,history:turns.slice(-10)})});setTurns([...turns,{role:"user",content:draft},{role:"assistant",content:result.answer}]);setDraft("");speak(result.answer);}
    catch(e){setError(e instanceof Error?e.message:"Tutor unavailable");}finally{setBusy(false);}
  }
  return <section className="feature-page"><header className="tool-header"><h1>Speaking studio</h1><p>Practise a conversation with your tutor or record an exam response for evaluation.</p></header><section className="workspace-panel">
  {!active?<><label className="label">Opening topic<select value={topic} onChange={e=>setTopic(e.target.value)}>{topics.map(q=><option key={q}>{q}</option>)}</select></label><button className="workspace-primary-button mt-3" onClick={()=>{setActive(true);setTurns([{role:"assistant",content:topic}]);speak(topic);}}>Start conversation</button></>:<>
  {turns.map((t,i)=><article className="my-3" key={i}><b>{t.role==="assistant"?"Tutor":"You"}</b><p>{t.content}</p></article>)}<label className="label">Your answer<textarea className="input" value={draft} maxLength={5000} onChange={e=>setDraft(e.target.value)}/></label>
  <p>Voice input uses your browser’s speech recognition. Check the transcript before sending.</p><div className="feature-actions"><button className="workspace-button" disabled={busy} onClick={()=>listening?microphone.current?.abort():listen()}>{listening?"Stop microphone":"Dictate answer"}</button><button disabled={busy||listening||draft.trim().length<3} className="workspace-primary-button" onClick={send}>{busy?"Waiting for tutor…":"Send answer"}</button><button disabled={busy} onClick={()=>{microphone.current?.abort();window.speechSynthesis?.cancel();setDraft("");setActive(false);}}>End conversation</button></div></>}
  {error&&<p role="alert">{error}</p>}</section><a href="/practice/speaking" className="workspace-button mt-4">Open recorded speaking practice</a></section>;
}
