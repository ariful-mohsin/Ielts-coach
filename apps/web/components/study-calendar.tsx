"use client";
import {useState,type ReactNode} from "react";
import {taskName} from "../lib/task-link";
export type StudyTask={id:string;date:string;taskType:string;taskDescription:string;duration:number;status:"pending"|"completed"|"skipped";title?:string|null;href?:string|null;reason?:string|null;phase?:string|null};
export function StudyCalendar({tasks,today,examDate,weekdays,endDate,renderTask}:{tasks:StudyTask[];today:string;examDate?:string|null;weekdays?:number[];endDate?:string|null;renderTask:(task:StudyTask)=>ReactNode}){
  const [month,setMonth]=useState(today.slice(0,7)),[selected,setSelected]=useState(today);
  const move=(offset:number)=>{const date=new Date(month+"-01T12:00:00Z");date.setUTCMonth(date.getUTCMonth()+offset);const next=date.toISOString().slice(0,7);setMonth(next);setSelected(next===today.slice(0,7)?today:next+"-01");};
  const first=new Date(month+"-01T12:00:00Z"),days=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate(),blanks=first.getUTCDay(),daily=tasks.filter(t=>t.date===selected);
  const state=(date:string)=>{
    const items=tasks.filter(t=>t.date===date&&t.status!=="skipped"),done=items.filter(t=>t.status==="completed").length;
    if(date===examDate)return {name:"exam",text:"Exam day",items};
    if(!items.length)return weekdays&&date>=today&&(!endDate||date<=endDate)&&!weekdays.includes(new Date(date+"T12:00:00Z").getUTCDay())?{name:"rest",text:"Rest",items}:{name:"",text:"",items};
    const text=taskName(items[0].taskType);
    return {name:done===items.length?"completed":date<today?(done?"partly":"missed"):"",text:done===items.length?"✓ Done":date<today?(done?done+" of "+items.length+" done":"Missed"):text,items};
  };
  const picked=state(selected),label=(d:string)=>new Date(d+"T12:00:00Z").toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"});
  return <section className="workspace-panel plan-calendar"><div className="feature-section-heading"><h2>Calendar</h2><div className="feature-actions"><button className="workspace-button" aria-label="Previous month" onClick={()=>move(-1)}>←</button><b>{first.toLocaleDateString("en-GB",{month:"long",year:"numeric",timeZone:"UTC"})}</b><button className="workspace-button" aria-label="Next month" onClick={()=>move(1)}>→</button>{month!==today.slice(0,7)&&<button className="workspace-button" onClick={()=>{setMonth(today.slice(0,7));setSelected(today);}}>Today</button>}</div></div>
    <div className="study-calendar">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(day=><b key={day}>{day}</b>)}{Array.from({length:blanks},(_,i)=><span key={"blank-"+i}/>)}{Array.from({length:days},(_,i)=>{const date=month+"-"+String(i+1).padStart(2,"0"),s=state(date),mins=s.items.reduce((n,t)=>n+t.duration,0);return <button key={date} aria-label={`${label(date)}: ${s.text||"no activities"}${mins?", "+mins+" minutes":""}`} aria-pressed={selected===date} className={`${s.name} ${selected===date?"selected":""} ${date===today?"today":""}`} onClick={()=>setSelected(date)}><b>{i+1}</b><small>{s.text}</small>{mins>0&&<small>{mins} min</small>}</button>;})}</div>
    {selected!==today&&<div className="calendar-day"><h3>{label(selected)}</h3>{daily.length?daily.map(renderTask):<p>{picked.name==="exam"?"Good luck! Bring your ID and arrive early.":picked.name==="rest"?"A rest day in your plan.":"No activities on this day."}</p>}</div>}</section>;
}
