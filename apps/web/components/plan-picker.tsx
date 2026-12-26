"use client";
export type PlanLength={days:number;label:string;about:string;minutes:number;studyDays:number;mocks:number};
export const shift=(date:string,n:number)=>new Date(Date.parse(date+"T12:00:00Z")+n*86400000).toISOString().slice(0,10);
export const daysUntil=(from:string,to:string)=>Math.round((Date.parse(to+"T12:00:00Z")-Date.parse(from+"T12:00:00Z"))/86400000);
/** The closest ready-made length. Exactly halfway between two takes the shorter one, the same rule the plan itself uses. */
export const nearest=(lengths:PlanLength[],days:number)=>lengths.reduce((best,l)=>Math.abs(l.days-days)<Math.abs(best.days-days)?l:best);
/** "3 months" becomes "3-month plan". */
export const planName=(label:string)=>label.replace(/ (day|month)s?$/,"-$1")+" plan";
/** Three ways to say the same thing: a ready-made length, a number of days, or the exam date. */
export function PlanPicker({lengths,today,examDate,onChange}:{lengths:PlanLength[];today:string;examDate:string;onChange:(examDate:string)=>void}){
  const days=examDate?daysUntil(today,examDate):0,valid=days>=1&&days<=365,plan=valid?nearest(lengths,days):null;
  return <div className="plan-picker"><fieldset><legend>Choose a plan length</legend><div className="plan-lengths">{lengths.map(l=><button type="button" key={l.days} aria-pressed={days===l.days} onClick={()=>onChange(shift(today,l.days))}>{l.label}</button>)}</div></fieldset>
    <div className="plan-or"><label>Or enter the days you have<input type="number" inputMode="numeric" min={1} max={365} value={days>0?days:""} onChange={e=>{const n=Math.round(Number(e.target.value));if(n>=1&&n<=9999)onChange(shift(today,n));else if(!e.target.value)onChange("");}}/></label><label>Or your exam date<input type="date" min={shift(today,1)} max={shift(today,365)} value={examDate} onChange={e=>onChange(e.target.value)} required/></label></div>
    <p className="plan-pick-result" aria-live="polite">{plan?<><b>{plan.days===days?planName(plan.label):`${days} ${days===1?"day":"days"}: you get the ${planName(plan.label)}, fitted to your ${days} ${days===1?"day":"days"}`}.</b> {days<7?"With less than a week left, it keeps only timed practice and review.":plan.about}</>:days>365?"Plans cover up to 12 months. Start with the 12-month plan, then make a new one when your exam is closer.":"Pick a length to see what the plan includes."}</p></div>;
}
