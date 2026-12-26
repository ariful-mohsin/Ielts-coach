export type Phase="Foundation"|"Skill practice"|"Mock exams"|"Review & readiness";
export type PlanLength={days:number;label:string;about:string;minutes:number;studyDays:number;mocks:number;phases:[Phase,number][]};
/** Ready-made plan shapes. Each number is the share of the plan at which that phase ends. */
export const planLengths:PlanLength[]=[
  {days:7,label:"7 days",about:"Timed practice every day, one full mock and a final review. There is no time for new theory.",minutes:150,studyDays:7,mocks:1,phases:[["Skill practice",.45],["Mock exams",.8],["Review & readiness",1]]},
  {days:15,label:"15 days",about:"A quick start, then your weakest question types and two full mocks.",minutes:120,studyDays:6,mocks:2,phases:[["Foundation",.14],["Skill practice",.55],["Mock exams",.86],["Review & readiness",1]]},
  {days:30,label:"1 month",about:"One week of lessons, two weeks of timed parts, then full mocks and review.",minutes:120,studyDays:6,mocks:3,phases:[["Foundation",.2],["Skill practice",.65],["Mock exams",.88],["Review & readiness",1]]},
  {days:60,label:"2 months",about:"Lessons on every skill first, then steady timed practice and full mocks in the last weeks.",minutes:90,studyDays:6,mocks:3,phases:[["Foundation",.3],["Skill practice",.65],["Mock exams",.9],["Review & readiness",1]]},
  {days:90,label:"3 months",about:"A month to build each skill, five weeks of targeted practice, then full mocks.",minutes:90,studyDays:5,mocks:4,phases:[["Foundation",.33],["Skill practice",.7],["Mock exams",.92],["Review & readiness",1]]},
  {days:120,label:"4 months",about:"Six weeks of lessons, then practice on your weak areas with a progress check every four weeks.",minutes:75,studyDays:5,mocks:4,phases:[["Foundation",.35],["Skill practice",.72],["Mock exams",.93],["Review & readiness",1]]},
  {days:180,label:"6 months",about:"Time to raise your general English as well as your exam skills, with monthly progress checks.",minutes:60,studyDays:5,mocks:5,phases:[["Foundation",.4],["Skill practice",.76],["Mock exams",.95],["Review & readiness",1]]},
  {days:270,label:"9 months",about:"A steady pace: four months of foundations, three months of practice, then regular full mocks.",minutes:60,studyDays:5,mocks:6,phases:[["Foundation",.45],["Skill practice",.79],["Mock exams",.96],["Review & readiness",1]]},
  {days:365,label:"12 months",about:"The gentlest pace, for a big rise in level. Grammar and vocabulary run through the whole year.",minutes:45,studyDays:5,mocks:6,phases:[["Foundation",.45],["Skill practice",.81],["Mock exams",.97],["Review & readiness",1]]},
];
export const phaseText:Record<Phase,string>={
  "Foundation":"Lessons first, then short practice on each skill.",
  "Skill practice":"Timed parts, with extra work on your weakest question types.",
  "Mock exams":"Full tests in exam conditions, each followed by a review.",
  "Review & readiness":"Fix repeated mistakes and keep your timing. Nothing new.",
};
/** The closest ready-made length. Exactly halfway between two takes the shorter one. */
export const nearestLength=(days:number)=>planLengths.reduce((best,l)=>Math.abs(l.days-days)<Math.abs(best.days-days)?l:best);
/** The phases with the first and last day of each, counted from 0 and stretched to the learner's real number of days. */
export function phaseDays(total:number){
  let from=0;
  return nearestLength(total).phases.flatMap(([name,end])=>{
    const to=Math.min(total,Math.max(from,Math.round(end*total)))-1,start=from;
    if(to<start)return [];
    from=to+1;return [{name,from:start,to}];
  });
}
export const phaseAt=(day:number,total:number):Phase=>{const all=phaseDays(total);return (all.find(p=>day<=p.to)??all[all.length-1]).name;};
/** Spreads the full mocks over the mock phase, on study days, at least two days before the exam when the plan allows it. */
export function mockDays(total:number,isStudyDay:(day:number)=>boolean){
  const phase=phaseDays(total).find(p=>p.name==="Mock exams"),last=total-3;
  if(!phase)return [];
  const free=Array.from({length:phase.to-phase.from+1},(_,i)=>phase.from+i).filter(d=>d<=last&&isStudyDay(d));
  // A day in between leaves room to review each mock.
  const count=Math.min(nearestLength(total).mocks,Math.ceil(free.length/2));
  return Array.from({length:count},(_,i)=>free[count===1?0:Math.round(i*(free.length-1)/(count-1))]);
}
