"use client";
import {useState} from "react";
export type Insight={today:string;daysAway:number;missed:number;skills:{skill:string;latest:{date:string;band:number;source:string}|null}[];start:number|null;estimate:number|null;estimateSource:string;target:number|null;examDate:string|null;began:string;mocksBegin:string|null;points:{date:string;band:number}[];
  goal:{studyDays:number;available:number;needed:number;projected:number;achievable:boolean;options:{minutesPerDay:number|null;examDate:string|null;target:number|null}|null}|null;
  focus:{kind:string;skillName:string;typeName:string;right?:number;total?:number;href:string}[];hoursPerBand:number};
export const longDate=(d:string)=>new Date(d+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const shortDate=(d:string)=>new Date(d+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",timeZone:"UTC"});
const time=(d:string)=>Date.parse(d+"T12:00:00Z");
const W=640,H=250,left=34,right=86,top=18,bottom=44;
/** Measured overall bands as a solid line, and the planned path to exam day as a dashed one. */
export function PlanPath({data}:{data:Insight}){
  const [tip,setTip]=useState<{x:number;y:number;text:string}|null>(null);
  const {goal,estimate,target,examDate}=data;if(!goal||estimate===null||target===null||!examDate)return null;
  const from=[data.began,...data.points.map(p=>p.date),data.today].sort()[0],span=Math.max(1,time(examDate)-time(from));
  const all=[estimate,target,goal.projected,data.start??estimate,...data.points.map(p=>p.band)],low=Math.max(0,Math.floor(Math.min(...all)-.5)),high=Math.min(9,Math.ceil(Math.max(...all)+.5));
  const x=(d:string)=>left+(time(d)-time(from))/span*(W-left-right),y=(b:number)=>top+(1-(b-low)/(high-low))*(H-top-bottom);
  const line=[...(data.start!==null&&data.began<data.today&&data.points[0]?.date!==data.began?[{date:data.began,band:data.start,label:"Level you entered"}]:[]),...data.points.map(p=>({...p,label:"Overall from your results"}))];
  const now={date:data.today,band:estimate,label:"Now"},past=[...line,...(line.at(-1)?.date===data.today?[]:[now])],hit=goal.projected===target;
  const dots=[...past,{date:examDate,band:goal.projected,label:"Projected for exam day"}];
  const labelsClose=Math.abs(y(target)-y(goal.projected))<18;
  return <div className="exam-plot plan-path"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Now ${estimate}, projected ${goal.projected} on ${longDate(examDate)}, target ${target}`}>
    {Array.from({length:high-low+1},(_,i)=>low+i).map(b=><g key={b}><line className="grid" x1={left} x2={W-right} y1={y(b)} y2={y(b)}/><text x={left-10} y={y(b)+4} textAnchor="end">{b}</text></g>)}
    <line className="target" x1={left} x2={W-right} y1={y(target)} y2={y(target)}/>
    {!hit&&<text className="end" x={W-right+10} y={y(target)+(labelsClose?(target>goal.projected?-6:14):4)}>Target {target}</text>}
    {data.mocksBegin&&data.mocksBegin>data.today&&<g><line className="cross" x1={x(data.mocksBegin)} x2={x(data.mocksBegin)} y1={top} y2={H-bottom}/><text x={x(data.mocksBegin)} y={H-bottom+34} textAnchor="middle">Full mocks from {shortDate(data.mocksBegin)}</text></g>}
    <g className="series-1"><polyline points={past.map(p=>x(p.date)+","+y(p.band)).join(" ")}/><polyline className="planned" points={`${x(data.today)},${y(estimate)} ${x(examDate)},${y(goal.projected)}`}/>
      {dots.map((p,i)=><circle key={i} cx={x(p.date)} cy={y(p.band)} r="5"/>)}</g>
    <text className="end" x={W-right+10} y={y(goal.projected)+(labelsClose&&!hit?(target>goal.projected?12:-4):4)}>{hit?"Target "+target:"Path "+goal.projected}</text>
    <text x={x(data.today)} y={H-bottom+17} textAnchor={x(data.today)-left<40?"start":"middle"}>Today</text><text x={W-right} y={H-bottom+17} textAnchor="end">Exam {shortDate(examDate)}</text>
    {dots.map((p,i)=><circle key={"h"+i} cx={x(p.date)} cy={y(p.band)} r="16" fill="transparent" tabIndex={0} aria-label={`${p.label}: ${p.band}, ${longDate(p.date)}`} onFocus={()=>setTip({x:x(p.date),y:y(p.band),text:p.label+": "+p.band+" · "+shortDate(p.date)})} onBlur={()=>setTip(null)} onMouseEnter={()=>setTip({x:x(p.date),y:y(p.band),text:p.label+": "+p.band+" · "+shortDate(p.date)})} onMouseLeave={()=>setTip(null)}/>)}
  </svg>{tip&&<div className="exam-tip" style={{left:Math.min(66,tip.x/W*100)+"%",top:Math.max(0,tip.y/H*100-20)+"%"}}>{tip.text}</div>}</div>;
}
