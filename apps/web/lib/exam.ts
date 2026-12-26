export const skills=["Listening","Reading","Writing","Speaking"] as const;
export const partName=(skill:number,part:number)=>["Part","Passage","Task","Part"][skill]+" "+(part+1);
export type Section={skill:string;raw:number;total:number;band:number|null};
export type Attempt={id:string;edition:string;planId:string|null;kind:string;module:string;stage:number;title:string;updatedAt:string;completedAt:string|null;options:{skill?:number;part?:number;type?:string};sections?:Section[]};
export type Catalog={papers:{id:string;collection:string;number:number;title:string;summary:string;skills:{title:string;questions:number;types:{type:string;count:number}[]}[][]}[];typeNames:Record<string,string>;minutes:number[]};
export type Visual={kind:"line"|"table";title:string;unit:string;columns:string[];series:{name:string;values:number[]}[]};
export type Question={id:string;number:number;q:string;options?:string[]};
export type Block={type:string;instruction:string;options?:string[];questions:Question[]};
export type Group={title:string;text:string;visual?:Visual;prompts:string[];blocks:Block[]};
export type Marked={number:number;part:number;group:string;type:string;prompt:string;key:string;answer:string;correct:boolean;evidence:string};
export type Exam=Attempt&{deadline:string;version:number;minutes:number;groups:Group[];answers:Record<string,string>;recordings:number[];
  feedback:{skill:string;part:number;result:{overall_band:number;transcript?:string;feedback:{improvements:string[]}}}[];
  checks?:{id:string;part:number;status:string;band:number|null}[];
  review?:Marked[][];bands?:(number|null)[];sources?:{title:string;text:string}[][];vocabulary?:{part:number;title:string;words:{word:string;meaning:string;bengali:string}[]}[];
  writing?:{prompt:string;visual?:Visual;answer:string}[];speaking?:{title:string;text:string}[]};
const roman=["i","ii","iii","iv","v","vi","vii","viii","ix","x"];
export const optionLabel=(type:string,index:number)=>type==="headings"?roman[index]:String.fromCharCode(65+index);
export const problem=(e:unknown)=>e instanceof Error?e.message:"Please try again.";
export function examLink(params:Record<string,string|number|undefined>){
  const query=new URLSearchParams();for(const [k,v] of Object.entries(params))if(v!==undefined)query.set(k,String(v));
  return "/dashboard/full-exam?"+query;
}
