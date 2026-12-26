import {libraryModules} from "./library-catalog.js";
export const criteria=["task","coherence","lexical","grammar"] as const;
export type Criterion=typeof criteria[number];
export const criterionName=(c:Criterion,task:string)=>({task:task==="task_2"?"Task response":"Task achievement",coherence:"Coherence and cohesion",lexical:"Lexical resource",grammar:"Grammatical range and accuracy"})[c];
// Each kind of mistake belongs to one marking criterion and has one free lesson that teaches it.
const list={
  articles:["Articles (a, an, the)","grammar","uU-RbEEolw0"],
  subject_verb_agreement:["Subject and verb agreement","grammar","qRrTb00wG2w"],
  verb_tense:["Verb tenses","grammar","WHf2Q2vtgPM"],
  verb_form:["Verb forms and passives","grammar","nI5zaB6QL-o"],
  conditionals:["Conditionals","grammar","44FRkmuDLSw"],
  prepositions:["Prepositions","grammar","aRXVMJQImSo"],
  singular_plural:["Singular, plural and uncountable nouns","grammar","qRrTb00wG2w"],
  sentence_structure:["Sentence structure","grammar","Ym6t-PaKN2Y"],
  relative_clauses:["Relative clauses","grammar","ppyws3GdZ2E"],
  punctuation:["Punctuation","grammar","qRrTb00wG2w"],
  word_choice:["Word choice","lexical","Q0r4yS-8PLk"],
  word_form:["Word form","lexical","Q0r4yS-8PLk"],
  collocation:["Natural word combinations","lexical","aRXVMJQImSo"],
  spelling:["Spelling","lexical","Q0r4yS-8PLk"],
  repetition:["Repeated words","lexical","2WdSGHi7VXM"],
  formality:["Formal and informal style","lexical","wxq5NwX1sRE"],
  linking:["Linking ideas","coherence","FqNuNx8EdQc"],
  reference:["Pronouns and reference","coherence","iurqANTFj2M"],
  paragraphing:["Paragraph organisation","coherence","lY2tOPWfP30"],
  unclear_position:["A clear position","task","SpAIW4p8wkw"],
  undeveloped_idea:["Developing ideas","task","QjdPaYn-f40"],
  off_topic:["Answering the question","task","JV7cN-RrcJI"],
  overview:["Writing an overview","task","mTDjuQ-G31I"],
  data_accuracy:["Reporting data accurately","task","XATlmM286wg"],
  letter_purpose:["Letter purpose and tone","task","4y_u4o5kp_w"],
} as const satisfies Record<string,readonly [string,Criterion,string]>;
export type Mistake=keyof typeof list;
export const mistakeTypes=Object.keys(list) as [Mistake,...Mistake[]];
const isMistake=(type:string):type is Mistake=>Object.hasOwn(list,type);
export function describeMistake(type:string){
  if(!isMistake(type))return null;
  const [label,criterion,video]=list[type];
  const module=libraryModules.find(m=>m.videos.some(v=>v.id===video))!;
  return {type,label,criterion:criterion as Criterion,lesson:{title:module.videos.find(v=>v.id===video)!.title,href:`/dashboard/content-library/${module.slug}?video=${video}`}};
}
