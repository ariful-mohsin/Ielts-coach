import {papers,partName,sectionMinutes,stages,typeNames} from "./mock-paper.js";
import {skillNames,type Accuracy,type LearnerRecord,type Skill} from "./learner-record.js";
import {criterionName,criteria} from "./mistakes.js";
export type Step={id:string;skill:string;title:string;why:string;minutes:number;href:string};
export type Exercise={key:string;type?:string;minutes:number;title:string;href:string};
/** Every timed exercise a learner can be given, by skill. Newer papers come first. */
export const exercises:Exercise[][]=stages.map((name,stage)=>[...papers.slice(1),papers[0]].flatMap(paper=>Array.from({length:[4,3,2,3][stage]},(_,part)=>{
  const at=(type?:string):Exercise=>({key:[paper.id,stage,part,type??""].join(),type,minutes:sectionMinutes(stage,{edition:paper.id,module:"academic",kind:"part",options:{part,type}}),
    title:`${name}: ${paper.title}, ${partName(stage,part)}${type?" · "+typeNames[type as keyof typeof typeNames]:""}`,
    href:`/dashboard/full-exam?mode=part&paper=${paper.id}&skill=${stage}&part=${part}${type?"&type="+type:""}`});
  const blocks=stage===0?paper.listening[part].blocks:stage===1?paper.reading[part].blocks:[];
  return [at(),...[...new Set(blocks.map(b=>b.type))].map(at)];
}).flat()));
/** The first exercise of this kind the learner has not done, or the first one when they have done them all. */
export function exerciseFor(stage:number,type:string|undefined,done:Set<string>){
  const all=exercises[stage].filter(e=>e.type===type);
  return all.find(e=>!done.has(e.key))??all[0];
}
const title=(s:string)=>s[0].toUpperCase()+s.slice(1);
const times=(n:number,one:string)=>n===1?"1 "+one:n+" "+one+"s";
/** Question types with enough recent answers to judge, and room to improve. */
export const weakTypes=(accuracy:Accuracy[])=>accuracy.filter(a=>a.total>=5&&a.right/a.total<.8);
const tried:[number,string][]=[[1,"tfng"],[0,"mcq"],[1,"headings"],[0,"matching"],[1,"mcq"],[1,"ynng"],[0,"gap"],[1,"gap"]];
/** What to do next, most useful first. Each step says which saved result it comes from. */
export function nextSteps(record:LearnerRecord,limit=3):Step[]{
  const {profile,evidence,accuracy,habits,checksRead,lastCheck,done,vocabularyDue}=record,found:(Step&{weight:number})[]=[];
  const target=profile?.target as number|undefined;
  for(const a of weakTypes(accuracy).slice(0,3)){
    const e=exerciseFor(a.skill,a.type,done);if(!e)continue;
    found.push({id:"type-"+a.skill+a.type,skill:a.skillName,title:`Practise ${a.typeName} in ${a.skillName}`,why:`You got ${a.right} of your last ${a.total} right.`,minutes:e.minutes,href:e.href,weight:60+40*(1-a.right/a.total)});
  }
  habits.slice(0,2).forEach((h,i)=>{if(h.count<2)return;
    found.push({id:"habit-"+h.type,skill:"Writing",title:`Study ${h.label[0].toLowerCase()+h.label.slice(1)}`,why:`Corrected ${times(h.count,"time")} in your last ${checksRead===1?"writing check":checksRead+" writing checks"}, for example “${h.example.original.length>90?h.example.original.slice(0,88)+"…":h.example.original}”.`,minutes:15,href:h.lesson.href,weight:72+Math.min(20,h.count*3)-i*8});
  });
  if(lastCheck){
    const marks=lastCheck.result.criteria,low=[...criteria].sort((a,b)=>marks[a].band-marks[b].band)[0];
    if(target===undefined||marks[low].band<target){
      const stage=lastCheck.task==="task_2"?1:0,e=exercises[2].filter(x=>x.key.split(",")[2]===String(stage)),next=e.find(x=>!done.has(x.key))??e[0];
      found.push({id:"criterion-"+low,skill:"Writing",title:`Write another Task ${stage+1}, aiming at ${criterionName(low,lastCheck.task).toLowerCase()}`,why:`It was your lowest mark last time, band ${marks[low].band}. ${marks[low].next}`,minutes:next.minutes,href:next.href,weight:66});
    }
  }
  skillNames.forEach((skill,stage)=>{
    const latest=evidence[skill].at(-1);
    if(latest)return;
    const e=exerciseFor(stage,undefined,done),practised=[...done].some(k=>k.split(",")[1]===String(stage));
    found.push(stage===2&&practised?{id:"score-writing",skill:"Writing",title:"Check a piece of your writing",why:"You have written for practice, but nothing has been marked yet.",minutes:5,href:"/dashboard/writing-checker",weight:62}
      :stage<2&&practised?{id:"score-"+skill,skill:title(skill),title:`Take a full ${title(skill)} test`,why:"You have only done single parts. A full test gives you a band estimate.",minutes:[40,60][stage],href:`/dashboard/full-exam?mode=skill&paper=${papers.find(p=>!done.has([p.id,stage,"all",""].join()))?.id??papers[1].id}&skill=${stage}`,weight:50}
      :{id:"start-"+skill,skill:title(skill),title:e.title,why:`You have no ${title(skill)} result yet, so your plan cannot judge this skill.`,minutes:e.minutes,href:e.href,weight:56-stage});
  });
  if(vocabularyDue>=5)found.push({id:"vocabulary",skill:"Vocabulary",title:"Review the words that are due",why:`${vocabularyDue} words are ready for review today.`,minutes:10,href:"/dashboard/vocabulary",weight:48});
  const seen=new Set(accuracy.map(a=>a.skill+a.type)),fresh=tried.find(([s,t])=>!seen.has(s+t)&&exerciseFor(s,t,done));
  if(fresh){const [stage,type]=fresh,e=exerciseFor(stage,type,done);found.push({id:"new-"+stage+type,skill:stages[stage],title:`Try ${typeNames[type as keyof typeof typeNames]} in ${stages[stage]}`,why:"You have not practised this question type yet.",minutes:e.minutes,href:e.href,weight:40});}
  if(target!==undefined){
    const behind=skillNames.flatMap(s=>{const latest=evidence[s].at(-1);return latest&&latest.band<target?[{s,band:latest.band}]:[];}).sort((a,b)=>a.band-b.band)[0];
    if(behind){const stage=skillNames.indexOf(behind.s),e=exerciseFor(stage,undefined,done);found.push({id:"gap-"+behind.s,skill:title(behind.s),title:e.title,why:`${title(behind.s)} is furthest from your target: band ${behind.band} now, ${target} wanted.`,minutes:e.minutes,href:e.href,weight:58});}
  }
  // One step per exercise, and no more than two for the same skill, so the list stays balanced.
  const used=new Set<string>(),bySkill:Record<string,number>={};
  return found.sort((a,b)=>b.weight-a.weight).filter(s=>{if(used.has(s.href)||(bySkill[s.skill]??0)>=2)return false;used.add(s.href);bySkill[s.skill]=(bySkill[s.skill]??0)+1;return true;}).slice(0,limit).map(({weight,...s})=>s);
}
export type PlanBasis={skill:Skill;why:string;types:{skill:Skill;type:string;typeName:string;right:number;total:number}[];habits:{type:string;label:string;count:number;checks:number;lesson:{title:string;href:string}}[]};
/** The findings that decide which exercises the study plan picks. */
export function planBasis(record:LearnerRecord):PlanBasis{
  const {profile,evidence,accuracy,habits}=record,weak:string[]=profile?.weakSkills??[],start=profile?.current??5;
  const order:Skill[]=["writing","speaking","reading","listening"];
  // Results outrank what the learner told us at the start, which only decides while there is no result.
  const level=(s:Skill)=>(evidence[s].at(-1)?.band??start)-(weak.includes(s)?(evidence[s].length?.1:.5):0);
  const skill=[...order].sort((a,b)=>level(a)-level(b))[0],latest=evidence[skill].at(-1);
  const why=latest?`${title(skill)} is your lowest skill at band ${latest.band}`:weak.includes(skill)?`You chose ${title(skill)} as a skill to improve`:`${title(skill)} has no result yet`;
  const types=(["listening","reading"] as const).flatMap((s,stage)=>{const a=weakTypes(accuracy).find(x=>x.skill===stage);return a?[{skill:s as Skill,type:a.type,typeName:a.typeName,right:a.right,total:a.total}]:[];});
  return {skill,why,types,habits:habits.filter(h=>h.count>=2&&["grammar","lexical","coherence"].includes(h.criterion)).slice(0,2).map(({type,label,count,checks,lesson})=>({type,label,count,checks,lesson}))};
}
/** What a learner should be told when new results change the plan. Empty when nothing that matters changed. */
export function planChange(before:PlanBasis|null,after:PlanBasis):string[]{
  const lines:string[]=[];
  if(before?.skill!==after.skill)lines.push(`${after.why}, so it now gets the extra weekly session.`);
  for(const t of after.types)if(before?.types.find(x=>x.skill===t.skill)?.type!==t.type)lines.push(`More ${t.typeName} practice in ${title(t.skill)}: ${t.right} of your last ${t.total} were right.`);
  for(const t of before?.types??[])if(!after.types.some(x=>x.skill===t.skill))lines.push(`${t.typeName} in ${title(t.skill)} is now strong enough, so your practice is mixed again.`);
  for(const h of after.habits)if(!before?.habits.some(x=>x.type===h.type))lines.push(`Added a lesson on ${h.label[0].toLowerCase()+h.label.slice(1)}, corrected ${times(h.count,"time")} in your recent writing.`);
  return lines;
}
