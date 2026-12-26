type LinkedTask={id:string;taskType:string;href?:string|null};
const starter:Record<string,string>={reading:"1",listening:"3",writing:"5",speaking:"8"};
export function taskLink(task:LinkedTask){
  const skill=task.taskType;
  const path=task.href??(starter[skill]?"/practice/"+skill:"/dashboard/"+(skill==="vocabulary"?"vocabulary":"grammar"));
  if(!path.startsWith("/")||path.startsWith("//"))return "/dashboard/study-plan";
  const target=new URL(path,"https://coach.local");
  if(target.origin!=="https://coach.local")return "/dashboard/study-plan";
  if(path==="/practice/"+skill&&starter[skill])target.searchParams.set("exercise","11110000-0000-4000-8000-00000000000"+starter[skill]);
  target.searchParams.set("task",task.id);
  return target.pathname+target.search;
}
const names:Record<string,string>={full_mock:"Full mock",vocabulary:"Vocabulary",grammar:"Grammar",listening:"Listening",reading:"Reading",writing:"Writing",speaking:"Speaking"};
export const taskName=(type:string)=>names[type]??type.replaceAll("_"," ").replace(/^./,c=>c.toUpperCase());
