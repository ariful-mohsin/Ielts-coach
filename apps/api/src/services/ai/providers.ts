import Anthropic from "@anthropic-ai/sdk";
import {config} from "../../config.js";
export type Message={role:"user"|"assistant";content:string};
export type AiRequest={system:string;messages:Message[];name:string;schema:Record<string,unknown>;effort:"low"|"medium"};
/** The message is safe to show to a learner. The cause is for the server log. */
export class AiError extends Error{
  constructor(message:string,readonly retryable=true,options?:ErrorOptions){super(message,options);this.name="AiError";}
}
const busy="The AI service is busy or not responding. Your text is saved. Please try again in a few minutes.";
const setup="The AI service refused the request. The site owner needs to check its key, model and credit.";
const limited="The AI service has reached its limit for now. Your text is saved. Please try again later.";
const refused="The AI service could not answer this text. Please edit it and try again.";
const cutShort="The AI answer was incomplete. Please try again.";
const timeout=180_000;
async function post(url:string,body:unknown,headers:Record<string,string>={}){
  for(let attempt=0;;attempt++){
    const response=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(body),signal:AbortSignal.timeout(timeout)}).catch(cause=>{throw new AiError(busy,true,{cause});});
    if(response.ok)return response.json();
    if(response.status===429)throw new AiError(limited,true,{cause:new Error("HTTP 429")});
    const passing=response.status>=500;
    if(passing&&attempt<2){await new Promise(r=>setTimeout(r,1000*(attempt+1)));continue;}
    throw new AiError(passing?busy:setup,passing,{cause:new Error("HTTP "+response.status)});
  }
}
async function anthropic(request:AiRequest){
  const client=new Anthropic({apiKey:config.anthropicApiKey,timeout,maxRetries:2});
  // These models can pass a declined request to another Claude model inside the same call.
  const fallback=/^claude-(opus|sonnet|fable)-5/.test(config.anthropicModel)&&config.anthropicModel!=="claude-sonnet-5";
  try{
    const reply=await client.beta.messages.stream({
      model:config.anthropicModel,max_tokens:24000,system:request.system,messages:request.messages,
      output_config:{effort:request.effort,format:{type:"json_schema",schema:request.schema}},
      ...(fallback&&{betas:["server-side-fallback-2026-07-01"],fallbacks:"default" as const}),
    }).finalMessage();
    if(reply.stop_reason==="refusal")throw new AiError(refused,false);
    if(reply.stop_reason!=="end_turn")throw new AiError(cutShort,true,{cause:new Error("stop_reason "+reply.stop_reason)});
    const text=reply.content.filter(block=>block.type==="text").at(-1);
    return text?.text??"";
  }catch(cause){
    if(cause instanceof AiError)throw cause;
    if(cause instanceof Anthropic.RateLimitError)throw new AiError(limited,true,{cause});
    if(cause instanceof Anthropic.InternalServerError||cause instanceof Anthropic.APIConnectionError)throw new AiError(busy,true,{cause});
    if(cause instanceof Anthropic.APIError)throw new AiError(setup,false,{cause});
    throw new AiError(busy,true,{cause});
  }
}
async function openai(request:AiRequest){
  const body=await post("https://api.openai.com/v1/chat/completions",{model:config.evaluationModel,messages:[{role:"system",content:request.system},...request.messages],
    response_format:{type:"json_schema",json_schema:{name:request.name,strict:true,schema:request.schema}}},{Authorization:"Bearer "+config.openaiApiKey}) as {choices?:{finish_reason:string;message:{content:string|null;refusal?:string|null}}[]};
  const choice=body.choices?.[0];
  if(choice?.message.refusal||choice?.finish_reason==="content_filter")throw new AiError(refused,false);
  if(choice?.finish_reason!=="stop")throw new AiError(cutShort);
  return choice.message.content??"";
}
async function local(request:AiRequest){
  const body=await post(config.localAiBaseUrl+"/api/chat",{model:config.localAiModel,stream:false,format:request.schema,options:{num_ctx:16384},messages:[{role:"system",content:request.system},...request.messages]}) as {message?:{content:string}};
  return body.message?.content??"";
}
type GeminiReply={candidates?:{finishReason?:string;content?:{parts?:{text?:string;thought?:boolean}[]}}[];promptFeedback?:{blockReason?:string}};
async function geminiCall(body:unknown){
  // Each model has its own free limit, so the next one can still answer when the first is used up.
  const models=config.geminiModels.split(",").map(m=>m.trim()).filter(Boolean);
  for(let i=0;;i++){
    try{
      const reply=await post(`${config.geminiBaseUrl}/v1beta/models/${encodeURIComponent(models[i])}:generateContent`,body,{"x-goog-api-key":config.geminiApiKey!}) as GeminiReply;
      const answer=reply.candidates?.[0];
      if(reply.promptFeedback?.blockReason||["SAFETY","PROHIBITED_CONTENT","BLOCKLIST","SPII","RECITATION"].includes(answer?.finishReason??""))throw new AiError(refused,false);
      if(answer?.finishReason!=="STOP")throw new AiError(cutShort,true,{cause:new Error("finishReason "+answer?.finishReason)});
      return answer.content?.parts?.filter(p=>!p.thought).map(p=>p.text??"").join("")??"";
    }catch(error){
      if(i+1<models.length&&error instanceof AiError&&(error.message===limited||error.message===busy))continue;
      throw error;
    }
  }
}
const gemini=(request:AiRequest)=>geminiCall({systemInstruction:{parts:[{text:request.system}]},contents:request.messages.map(m=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content}]})),
  generationConfig:{maxOutputTokens:24000,responseMimeType:"application/json",responseJsonSchema:request.schema,thinkingConfig:{thinkingLevel:request.effort.toUpperCase()}}});
export const geminiTranscribe=(audio:Buffer,mime:string)=>geminiCall({contents:[{role:"user",parts:[{inlineData:{mimeType:mime,data:audio.toString("base64")}},{text:"Write down exactly what the speaker says, word for word, in English. Keep their grammar mistakes, repeated words and fillers. Do not correct, translate or comment. Reply with the transcript only, or with nothing when there is no speech."}]}],generationConfig:{thinkingConfig:{thinkingLevel:"LOW"}}});
type Provider={label:string;complete:(request:AiRequest)=>Promise<string>;ready:()=>Promise<boolean>};
export const providers:Record<string,Provider>={
  gemini:{label:"Google Gemini",complete:gemini,ready:async()=>!!config.geminiApiKey},
  anthropic:{label:"Claude",complete:anthropic,ready:async()=>!!config.anthropicApiKey},
  openai:{label:"OpenAI",complete:openai,ready:async()=>!!config.openaiApiKey},
  local:{label:"the AI model on this site’s own server",complete:local,ready:async()=>{
    try{
      const response=await fetch(config.localAiBaseUrl+"/api/tags",{signal:AbortSignal.timeout(2000)});
      const {models=[]}=await response.json() as {models?:{name:string}[]};
      return models.some(m=>m.name===config.localAiModel||m.name===config.localAiModel+":latest");
    }catch{return false;}
  }},
};
