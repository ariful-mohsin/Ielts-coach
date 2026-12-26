"use client";
import {useState} from "react";
import type {Visual} from "../lib/exam";
const W=560,H=300,left=40,right=70,top=16,bottom=30;
export function TaskVisual({visual}:{visual:Visual}){
  const [at,setAt]=useState<number|null>(null);
  const table=<table className="exam-table"><thead><tr><th scope="col">{visual.unit}</th>{visual.columns.map(c=><th scope="col" key={c}>{c}</th>)}</tr></thead><tbody>{visual.series.map(s=><tr key={s.name}><th scope="row">{s.name}</th>{s.values.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table>;
  if(visual.kind==="table")return <figure className="exam-visual"><figcaption>{visual.title}</figcaption>{table}</figure>;
  const max=Math.ceil(Math.max(...visual.series.flatMap(s=>s.values))/10)*10;
  const x=(i:number)=>left+i*(W-left-right)/(visual.columns.length-1),y=(v:number)=>top+(1-v/max)*(H-top-bottom);
  // Move end labels apart when two lines finish close together.
  const ends=visual.series.map((s,i)=>({i,y:y(s.values[s.values.length-1])})).sort((a,b)=>a.y-b.y);
  for(let i=1;i<ends.length;i++)ends[i].y=Math.max(ends[i].y,ends[i-1].y+15);
  return <figure className="exam-visual"><figcaption>{visual.title} <small>({visual.unit})</small></figcaption>
    <div className="exam-legend">{visual.series.map((s,i)=><span key={s.name}><i className={"series-"+(i+1)}/>{s.name}</span>)}</div>
    <div className="exam-plot"><svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={visual.title+". The table below has every value."} onMouseLeave={()=>setAt(null)}>
      {Array.from({length:max/10/2+1},(_,i)=>i*20).filter(v=>v<=max).map(v=><g key={v}><line className="grid" x1={left} x2={W-right} y1={y(v)} y2={y(v)}/><text x={left-8} y={y(v)+4} textAnchor="end">{v}</text></g>)}
      {visual.columns.map((c,i)=><text key={c} x={x(i)} y={H-8} textAnchor="middle">{c}</text>)}
      {at!==null&&<line className="cross" x1={x(at)} x2={x(at)} y1={top} y2={H-bottom}/>}
      {visual.series.map((s,k)=><g key={s.name} className={"series-"+(k+1)}><polyline points={s.values.map((v,i)=>x(i)+","+y(v)).join(" ")}/>{s.values.map((v,i)=><circle key={i} cx={x(i)} cy={y(v)} r="4.5"/>)}</g>)}
      {ends.map(e=><text className="end" key={e.i} x={W-right+10} y={e.y+4}>{visual.series[e.i].name}</text>)}
      {visual.columns.map((c,i)=><rect key={c} x={x(i)-(W-left-right)/(visual.columns.length-1)/2} y={0} width={(W-left-right)/(visual.columns.length-1)} height={H} fill="transparent" onMouseEnter={()=>setAt(i)}/>)}
    </svg>
    {at!==null&&<div className="exam-tip" style={{left:Math.min(72,x(at)/W*100+2)+"%"}}><b>{visual.columns[at]}</b>{visual.series.map((s,i)=><span key={s.name}><i className={"series-"+(i+1)}/>{s.name} {s.values[at]}</span>)}</div>}</div>
    <details><summary>Show the figures as a table</summary>{table}</details></figure>;
}
