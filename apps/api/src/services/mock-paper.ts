import {expandedVocabulary} from "../../../../shared/vocabulary-catalog.js";
import {paper1} from "./papers/paper-1.js";
import {paper2} from "./papers/paper-2.js";
import {paper3} from "./papers/paper-3.js";
import {typeNames,type Paper,type Part,type QuestionType,type Visual} from "./papers/types.js";

// Published papers are immutable: add a new paper instead of editing one that learners have attempted.
export const papers:Paper[]=[paper1,paper2,paper3];
export const stages=["Listening","Reading","Writing","Speaking"];
export const minutes=[40,60,60,15];
export const kinds=["full","skill","diagnostic","part","custom"] as const;
export type ExamOptions={part?:number;prompt?:string;skill?:number;type?:string};
export type Exam={edition:string;module:string;kind:string;options:ExamOptions};
/** Kinds that cover one section and finish after it. */
export const singleSection=(kind:string)=>["skill","part","custom"].includes(kind);
export const paperById=(id:string)=>papers.find(p=>p.id===id);

function objectiveParts(stage:number,exam:Exam):Part[]{
  const paper=paperById(exam.edition);if(!paper||stage>1)return [];
  const parts=stage===0?paper.listening:paper.reading;
  if(exam.kind==="part"){
    const part=parts[exam.options.part??0];if(!part)return [];
    const type=exam.options.type;
    const blocks=type?part.blocks.filter(b=>b.type===type):part.blocks;
    return blocks.length?[{...part,blocks}]:[];
  }
  if(exam.kind==="diagnostic"){
    const {blocks:[block],...part}=parts[0];
    return [{...part,blocks:[{...block,questions:block.questions.slice(0,5)}]}];
  }
  return parts;
}
export type Group={title:string;text:string;visual?:Visual;prompts:string[];blocks:{type:QuestionType;instruction:string;options?:string[];questions:{id:string;number:number;q:string;options?:string[]}[]}[]};
/** What the learner sees. Answer keys and evidence never leave the server before submission. */
export function groupsFor(stage:number,exam:Exam):Group[]{
  if(exam.kind==="custom")return [{title:stage===2?"Custom writing prompt":"Custom speaking cue card",text:exam.options.prompt??"",prompts:[],blocks:[]}];
  if(stage<2){
    let number=0;
    return objectiveParts(stage,exam).map((part,i)=>{
      let j=0;
      const blocks=part.blocks.map(b=>({type:b.type,instruction:b.instruction,options:b.options,questions:b.questions.map(q=>({id:i+"."+j++,number:++number,q:q.q,options:q.options}))}));
      return {title:part.title,text:part.text,blocks,prompts:blocks.flatMap(b=>b.questions.map(q=>q.q))};
    });
  }
  const paper=paperById(exam.edition);if(!paper)return [];
  let tasks=stage===2?[exam.module==="general"?paper.writing.general:paper.writing.academic,paper.writing.essay]:paper.speaking;
  if(exam.kind==="diagnostic")tasks=tasks.slice(0,1);
  if(exam.kind==="part")tasks=tasks.slice(exam.options.part??0,(exam.options.part??0)+1);
  return tasks.map(t=>({...t,prompts:[],blocks:[]}));
}
export function sectionMinutes(stage:number,exam:Exam):number{
  if(exam.kind==="diagnostic")return [5,5,10,3][stage];
  if(exam.kind==="custom")return [0,0,40,5][stage];
  if(exam.kind==="part"){
    if(stage===1&&exam.options.type)return Math.max(8,Math.ceil(groupsFor(stage,exam)[0].prompts.length*2));
    return stage===2?[20,40][exam.options.part??0]:[10,20,0,5][stage];
  }
  return minutes[stage];
}
const normal=(s:string)=>s.trim().toLowerCase().replace(/[’`]/g,"'").replace(/\s+/g," ").replace(/[.!?]+$/,"");
export const matches=(key:string,answer:string)=>!!answer.trim()&&key.split("|").some(k=>normal(k)===normal(answer));
const roman=["i","ii","iii","iv","v","vi","vii","viii","ix","x"];
export const optionLabel=(type:QuestionType,index:number)=>type==="headings"?roman[index]:String.fromCharCode(65+index);
export function mark(stage:number,answers:Record<string,string>,exam:Exam){
  let number=0;
  return objectiveParts(stage,exam).flatMap((part,i)=>{
    let j=0;
    return part.blocks.flatMap(block=>block.questions.map(q=>{
      const answer=answers[i+"."+j++]??"",key=q.key.split("|")[0],options=q.options??block.options;
      const meaning=options?.find((_,k)=>optionLabel(block.type,k)===key);
      return {number:++number,part:i,group:part.title,type:block.type,prompt:q.q,key:meaning?key+" · "+meaning:key,answer,correct:matches(q.key,answer),evidence:q.ev};
    }));
  });
}
// IELTS publishes average raw marks for some bands (for example 30/40 is about band 7).
// The rows between those points are common approximations, so every use is labelled as an estimate.
const bandRows:Record<number,[number,number][]>={
  0:[[39,9],[37,8.5],[35,8],[32,7.5],[30,7],[26,6.5],[23,6],[18,5.5],[16,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5]],
  1:[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[13,4.5],[10,4],[8,3.5],[6,3],[4,2.5]]};
/** Null when the section is not a complete 40-question test or there are too few marks to estimate. */
export function estimatedBand(stage:number,raw:number,total:number){
  return total===40?bandRows[stage]?.find(([min])=>raw>=min)?.[1]??null:null;
}
type Row={id:string;edition:string;module:string;kind:string;options:ExamOptions;stage:number;responses:Record<string,Record<string,string>>};
export function summarise(row:Row){
  const sections=[0,1].filter(s=>row.responses[s]).map(s=>{
    const items=mark(s,row.responses[s],row),raw=items.filter(i=>i.correct).length;
    return {skill:stages[s].toLowerCase(),raw,total:items.length,band:estimatedBand(s,raw,items.length)};
  });
  return {title:describe(row),paper:row.edition,sections};
}
export function describe(row:Pick<Row,"edition"|"kind"|"options">){
  const paper=paperById(row.edition)?.title??"Practice test",skill=stages[row.options.skill??0];
  if(row.kind==="full")return paper+" · Full mock";
  if(row.kind==="skill")return paper+" · "+skill;
  if(row.kind==="diagnostic")return "Four-skill diagnostic";
  if(row.kind==="custom")return "Your own "+skill.toLowerCase()+" prompt";
  const type=row.options.type as QuestionType|undefined;
  return paper+" · "+skill+" "+partName(row.options.skill??0,row.options.part??0)+(type?" · "+typeNames[type]:"");
}
export const partName=(stage:number,part:number)=>[`Part ${part+1}`,`Passage ${part+1}`,`Task ${part+1}`,`Part ${part+1}`][stage];
export const catalog=papers.map(p=>{
  const objective=(parts:Part[])=>parts.map(part=>({title:part.title,questions:part.blocks.reduce((n,b)=>n+b.questions.length,0),types:part.blocks.map(b=>({type:b.type,count:b.questions.length}))}));
  return {id:p.id,collection:p.collection,number:p.number,title:p.title,summary:p.summary,skills:[objective(p.listening),objective(p.reading),
    [p.writing.academic,p.writing.essay].map(()=>({title:"",questions:1,types:[]})).map((x,i)=>({...x,title:["Report or letter","Essay"][i]})),
    p.speaking.map(s=>({title:s.title.replace(/^Part \d · /,""),questions:1,types:[]}))]};
});
/** Words from the learner's vocabulary decks that appear in a finished part. */
export function vocabularyFor(stage:number,exam:Exam){
  return objectiveParts(stage,exam).map((part,i)=>{
    const words=new Set(part.text.toLowerCase().match(/[a-z]+/g));
    return {part:i,title:part.title,words:expandedVocabulary.filter(w=>words.has(w.word)).sort((a,b)=>["Advanced","Intermediate","Beginner"].indexOf(a.level)-["Advanced","Intermediate","Beginner"].indexOf(b.level)).slice(0,8).map(w=>({word:w.word,meaning:w.meaning,bengali:w.bengali}))};
  });
}
export {typeNames};
