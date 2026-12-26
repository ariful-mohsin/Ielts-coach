export type Step={id:string;skill:string;title:string;why:string;minutes:number;href:string};
/** What to do next, each with the saved result behind it and a link to the exact exercise. */
export function NextSteps({steps}:{steps:Step[]}){
  if(!steps.length)return <p>You are up to date. Finish a test to get new suggestions.</p>;
  return <>{steps.map(s=><a className="plan-focus" key={s.id} href={s.href}><div><b>{s.title}</b><small>{s.why}</small></div><span>{s.minutes} min →</span></a>)}</>;
}
