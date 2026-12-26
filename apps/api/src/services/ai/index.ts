import {readFile} from "node:fs/promises";
import {basename,extname} from "node:path";
import {z} from "zod/v4";
import {config} from "../../config.js";
import {pool} from "../../db/pool.js";
import {AiError,geminiTranscribe,providers,type Message} from "./providers.js";
export {AiError,type Message as AiMessage} from "./providers.js";
export {z as aiSchema} from "zod/v4";

const provider=()=>{
  const found=providers[config.aiProvider];
  if(!found)throw new Error("Unsupported AI_PROVIDER: "+config.aiProvider);
  return found;
};
export const notReady="AI feedback isn’t switched on for this site yet. Your work is saved, and you can ask for feedback once it is on.";
const usesGemini=()=>config.aiProvider==="gemini"&&!!config.geminiApiKey;
let known:{ready:boolean;at:number}|undefined;
/** Whether learners can use AI right now. The answer is kept briefly, because the local check calls another service. */
export async function aiStatus(){
  if(!known||Date.now()-known.at>15_000)known={ready:await provider().ready(),at:Date.now()};
  return {ready:known.ready,provider:provider().label,speech:!!(config.localTranscriptionUrl||config.openaiApiKey||usesGemini()),shared:usesGemini(),message:known.ready?null:notReady};
}
/**
 * One structured answer from whichever service is configured. Models can return well-formed JSON that is still
 * unusable, so `check` turns the parsed value into the final result, or throws to ask once more.
 */
export async function askAi<S extends z.ZodType,T=z.infer<S>>(options:{system:string;messages:Message[];name:string;schema:S;effort?:"low"|"medium";check?:(value:z.infer<S>)=>T}):Promise<T>{
  if(!(await aiStatus()).ready)throw new AiError(notReady);
  const {$schema,...schema}=z.toJSONSchema(options.schema);
  for(let attempt=0;;attempt++){
    const text=await provider().complete({system:options.system,messages:options.messages,name:options.name,schema,effort:options.effort??"medium"});
    try{
      const value=options.schema.parse(JSON.parse(text));
      return options.check?options.check(value):value as T;
    }catch(cause){
      if(attempt)throw new AiError("The AI answer could not be used. Please try again.",true,{cause});
    }
  }
}
/** Runs one AI request within the learner's daily allowance. A request that fails is not counted. */
export async function withAllowance<T>(user:string,kind:"writing"|"speaking"|"tutor",work:()=>Promise<T>):Promise<T>{
  const limit=kind==="tutor"?config.dailyTutorMessages:config.dailyWritingChecks;
  const saved=await pool.query("INSERT INTO ai_usage(user_id,kind) SELECT $1,$2 WHERE (SELECT COUNT(*) FROM ai_usage WHERE user_id=$1 AND kind=$2 AND created_at>now()-interval '1 day')<$3 RETURNING id",[user,kind,limit]);
  if(!saved.rowCount)throw new AiError(`You have used today’s ${limit} ${kind==="tutor"?"tutor messages":kind+" checks"}. Please come back tomorrow.`,false);
  try{return await work();}
  catch(error){await pool.query("DELETE FROM ai_usage WHERE id=$1",[saved.rows[0].id]);throw error;}
}
export async function transcribe(path:string){
  const url=config.localTranscriptionUrl;
  if(!url&&!config.openaiApiKey&&usesGemini()){
    const text=(await geminiTranscribe(await readFile(path),"audio/"+extname(path).slice(1))).trim();
    if(!text)throw new AiError("No speech was found in this recording. Please record it again.",false);
    return text;
  }
  if(!url&&!config.openaiApiKey)throw new AiError("Turning recordings into text isn’t switched on for this site yet. Your recording is saved.");
  const form=new FormData();form.append("file",new Blob([await readFile(path)]),basename(path));
  if(!url){form.append("model",config.transcriptionModel);form.append("language","en");}
  const response=await fetch(url??"https://api.openai.com/v1/audio/transcriptions",{method:"POST",body:form,signal:AbortSignal.timeout(120_000),...(!url&&{headers:{Authorization:"Bearer "+config.openaiApiKey}})}).catch(cause=>{throw new AiError("The speech service is not responding. Your recording is saved.",true,{cause});});
  if(!response.ok)throw new AiError("The speech service could not read this recording. It is saved, so you can try again.",true,{cause:new Error("HTTP "+response.status)});
  return (await response.json() as {text:string}).text;
}
