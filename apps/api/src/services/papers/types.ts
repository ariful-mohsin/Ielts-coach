export type QuestionType="gap"|"mcq"|"tfng"|"ynng"|"matching"|"headings";
/** key accepts alternatives separated by "|"; ev is an exact quotation from the passage or transcript. */
export type Question={q:string;key:string;ev:string;options?:string[]};
export type Block={type:QuestionType;instruction:string;options?:string[];questions:Question[]};
export type Part={title:string;text:string;blocks:Block[]};
export type Visual={kind:"line"|"table";title:string;unit:string;columns:string[];series:{name:string;values:number[]}[]};
export type Task={title:string;text:string;visual?:Visual};
export type Paper={id:string;collection:string;number:number;title:string;summary:string;listening:Part[];reading:Part[];
  writing:{academic:Task;general:Task;essay:Task};speaking:Task[]};
export const typeNames:Record<QuestionType,string>={gap:"Sentence and note completion",mcq:"Multiple choice",tfng:"True / False / Not Given",ynng:"Yes / No / Not Given",matching:"Matching information",headings:"Matching headings"};
