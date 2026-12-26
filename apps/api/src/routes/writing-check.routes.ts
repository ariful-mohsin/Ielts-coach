import {Router,type Response} from "express";
import {z} from "zod";
import {pool} from "../db/pool.js";
import {requireAuth} from "../middleware/auth.js";
import type {AuthenticatedRequest} from "../types.js";
import {aiStatus} from "../services/ai/index.js";
import {mockTask,practiceTask,runCheck,saveCheck,type NewCheck} from "../services/checks.js";
import {criterionName,criteria,describeMistake} from "../services/mistakes.js";
import {countWords,minimumWords,tasks} from "../services/writing-check.js";
const router=Router();
router.use(requireAuth);
const id=z.string().uuid();
const start=async(checkId:string)=>{const status=await aiStatus();if(status.ready)void runCheck(checkId);else await pool.query("UPDATE writing_checks SET status='failed',problem=$2 WHERE id=$1 AND status<>'completed'",[checkId,status.message]);};
router.get("/",async(req:AuthenticatedRequest,res,next)=>{try{
  const [checks,status]=await Promise.all([pool.query(`SELECT id,task,LEFT(question,140) AS question,status,overall_band::float AS band,created_at AS "createdAt" FROM writing_checks WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50`,[req.user!.id]),aiStatus()]);
  res.json({checks:checks.rows,ai:status});
}catch(e){next(e);}});
router.post("/",async(req:AuthenticatedRequest,res:Response,next)=>{try{
  const user=req.user!.id;
  const body=z.union([z.object({mockId:id,part:z.number().int().min(0).max(1)}),z.object({attemptId:id}),
    z.object({task:z.enum(tasks),question:z.string().trim().min(10,"Add the question you answered.").max(3000),figures:z.string().trim().max(3000).default(""),response:z.string().trim().max(12000,"Keep your text under 12,000 characters."),counts:z.boolean().default(true)})]);
  const data=body.safeParse(req.body);
  if(!data.success){
    const text=z.object({question:z.string(),response:z.string()}).safeParse(req.body);
    res.status(400).json({message:text.success&&text.data.response.length>12000?"Keep your text under 12,000 characters.":"Add the question you answered, at least 10 characters."});return;
  }
  const input=data.data;
  const check:NewCheck|null="mockId" in input?await mockTask(user,input.mockId,input.part):"attemptId" in input?await practiceTask(user,input.attemptId):{...input,source:"pasted",sourceId:null};
  if(!check){res.status(404).json({message:"No saved writing was found to check."});return;}
  if(countWords(check.response)<40){res.status(400).json({message:"Write at least 40 words, so there is enough to judge."});return;}
  const saved=await saveCheck(user,check);await start(saved);
  res.status(202).json({id:saved});
}catch(e){next(e);}});
router.get("/:id",async(req:AuthenticatedRequest,res,next)=>{try{
  const {rows:[row]}=await pool.query(`SELECT id,source,task,question,figures,response,target::float AS target,counts,created_at AS "createdAt",problem,result,
    CASE WHEN status='pending' AND started_at<now()-interval '10 minutes' THEN 'failed' ELSE status END AS status FROM writing_checks WHERE id=$1 AND user_id=$2`,[id.parse(req.params.id),req.user!.id]);
  if(!row){res.status(404).json({message:"This check was not found."});return;}
  const seen=row.result?await pool.query(`SELECT c->>'type' AS type,COUNT(DISTINCT w.id)::int AS checks FROM writing_checks w,jsonb_array_elements(w.result->'corrections') c WHERE w.user_id=$1 AND w.status='completed' AND w.created_at<$2 GROUP BY 1`,[req.user!.id,row.createdAt]):{rows:[]};
  const before=new Map(seen.rows.map(r=>[r.type,r.checks]));
  res.json({...row,problem:row.status==="failed"?row.problem??"The check did not finish. Your text is saved. Please try again.":null,words:countWords(row.response),minimum:minimumWords(row.task),
    criterionNames:Object.fromEntries(criteria.map(c=>[c,criterionName(c,row.task)])),
    result:row.result&&{...row.result,corrections:row.result.corrections.map((c:{type:string})=>{const about=describeMistake(c.type)!;return {...c,label:about.label,criterion:about.criterion,lesson:about.lesson,earlier:before.get(c.type)??0};})}});
}catch(e){next(e);}});
router.post("/:id/retry",async(req:AuthenticatedRequest,res,next)=>{try{
  const {rows:[row]}=await pool.query("SELECT id FROM writing_checks WHERE id=$1 AND user_id=$2 AND status<>'completed'",[id.parse(req.params.id),req.user!.id]);
  if(!row){res.status(404).json({message:"This check was not found."});return;}
  await start(row.id);res.status(202).json({id:row.id});
}catch(e){next(e);}});
router.delete("/:id",async(req:AuthenticatedRequest,res,next)=>{try{
  await pool.query("DELETE FROM writing_checks WHERE id=$1 AND user_id=$2",[id.parse(req.params.id),req.user!.id]);res.sendStatus(204);
}catch(e){next(e);}});
export default router;
