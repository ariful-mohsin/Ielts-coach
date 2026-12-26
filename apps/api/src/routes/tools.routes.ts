import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { pool } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import type { AuthenticatedRequest } from "../types.js";
import {aiStatus,withAllowance} from "../services/ai/index.js";
import {describeMistake} from "../services/mistakes.js";
import {askTutor,speakingPartner} from "../services/tutor.js";
import {rewrite} from "../services/writing-check.js";
const router = Router();
router.use(requireAuth);
router.get("/invite",async(req:AuthenticatedRequest,res,next)=>{try{
  const r=await pool.query("INSERT INTO learner_invites(user_id) VALUES($1) ON CONFLICT(user_id) DO UPDATE SET user_id=excluded.user_id RETURNING code",[req.user!.id]);
  const count=await pool.query("SELECT count(*)::int AS count FROM invite_signups WHERE referrer=$1",[req.user!.id]);
  res.json({code:r.rows[0].code,signups:count.rows[0].count});
}catch(e){next(e);}});
router.get("/leaderboard",async(req:AuthenticatedRequest,res,next)=>{try{const [rows,mine]=await Promise.all([pool.query(`SELECT l.display_name AS "displayName",COUNT(p.video_id)::int*10 AS points FROM learning_leaderboard l LEFT JOIN library_progress p ON p.user_id=l.user_id AND p.completed=TRUE WHERE l.visible=TRUE GROUP BY l.user_id,l.display_name ORDER BY points DESC,l.display_name LIMIT 50`),pool.query('SELECT display_name AS "displayName",visible FROM learning_leaderboard WHERE user_id=$1',[req.user!.id])]);res.json({entries:rows.rows,settings:mine.rows[0]??{displayName:"",visible:false}})}catch(e){next(e)}});
router.put("/leaderboard",async(req:AuthenticatedRequest,res,next)=>{try{const d=z.object({displayName:z.string().trim().min(2).max(40),visible:z.boolean()}).parse(req.body);await pool.query('INSERT INTO learning_leaderboard(user_id,display_name,visible) VALUES($1,$2,$3) ON CONFLICT(user_id) DO UPDATE SET display_name=$2,visible=$3',[req.user!.id,d.displayName,d.visible]);res.json({saved:true})}catch(e){next(e)}});
router.get("/dictation", async (req: AuthenticatedRequest, res, next) => {
  try {
    const rows = await pool.query('SELECT mode,level,score,total,created_at AS "createdAt" FROM dictation_results WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30', [req.user!.id]);
    res.json({ results: rows.rows });
  } catch (e) { next(e); }
});
const dictationResult = z.object({ mode: z.enum(["practice", "test"]), level: z.enum(["easy", "medium", "hard", "mixed"]), score: z.number().int().min(0), total: z.number().int().min(1).max(20) })
  .refine(d => d.score <= d.total, "The score cannot be higher than the total");
router.post("/dictation", async (req: AuthenticatedRequest, res, next) => {
  try {
    const d = dictationResult.parse(req.body);
    await pool.query("INSERT INTO dictation_results(user_id,mode,level,score,total) VALUES($1,$2,$3,$4,$5)", [req.user!.id, d.mode, d.level, d.score, d.total]);
    res.status(201).json({ saved: true });
  } catch (e) { next(e); }
});
router.get("/typing",async(req:AuthenticatedRequest,res,next)=>{try{const rows=await pool.query('SELECT wpm,accuracy,created_at AS "createdAt" FROM typing_results WHERE user_id=$1 ORDER BY created_at DESC LIMIT 10',[req.user!.id]);res.json({results:rows.rows})}catch(e){next(e)}});
router.post("/typing",async(req:AuthenticatedRequest,res,next)=>{try{const d=z.object({wpm:z.number().int().min(0).max(500),accuracy:z.number().min(0).max(100)}).parse(req.body);await pool.query('INSERT INTO typing_results(user_id,wpm,accuracy) VALUES($1,$2,$3)',[req.user!.id,d.wpm,d.accuracy]);res.status(201).json({saved:true})}catch(e){next(e)}});
router.get("/ai-status",async(_req,res,next)=>{try{res.json(await aiStatus());}catch(e){next(e);}});
const modes=z.enum(["chat","rewrite","speaking"]);
router.get("/assistant/history",async(req:AuthenticatedRequest,res,next)=>{try{
  const r=await pool.query("SELECT question,answer,details FROM (SELECT question,answer,details,created_at FROM assistant_exchanges WHERE user_id=$1 AND mode=$2 ORDER BY created_at DESC LIMIT 30) recent ORDER BY created_at",[req.user!.id,modes.parse(req.query.mode)]);
  res.json({exchanges:r.rows,ai:await aiStatus()});
}catch(e){next(e);}});
router.delete("/assistant/history",async(req:AuthenticatedRequest,res,next)=>{try{
  await pool.query("DELETE FROM assistant_exchanges WHERE user_id=$1 AND mode=$2",[req.user!.id,modes.parse(req.query.mode)]);res.sendStatus(204);
}catch(e){next(e);}});
router.post("/assistant",rateLimit({windowMs:60000,limit:10}),async(req:AuthenticatedRequest,res,next)=>{try{
  const user=req.user!.id;
  const d=z.object({mode:modes,text:z.string().trim().min(3).max(5000),target:z.enum(["next band","7","8","9"]).default("next band"),task:z.enum(["Task 1","Task 2","unsure"]).default("unsure"),question:z.string().trim().max(3000).default(""),page:z.string().max(300).default(""),
    history:z.array(z.object({role:z.enum(["user","assistant"]),content:z.string().max(5000)})).max(10).default([])}).parse(req.body);
  const status=await aiStatus();
  if(!status.ready){res.status(503).json({message:status.message});return;}
  let answer:string,details:Record<string,unknown>={};
  if(d.mode==="rewrite"){const result=await withAllowance(user,"tutor",()=>rewrite(d));answer=result.rewritten;details={changes:result.changes.map(c=>({...c,label:describeMistake(c.type)?.label,criterion:describeMistake(c.type)?.criterion}))};}
  else if(d.mode==="speaking")answer=(await withAllowance(user,"tutor",()=>speakingPartner(d.text,d.history))).answer;
  else{const result=await withAllowance(user,"tutor",()=>askTutor(user,d.text,d.page));answer=result.answer;details={links:result.links};}
  await pool.query("INSERT INTO assistant_exchanges(user_id,mode,question,answer,details) VALUES($1,$2,$3,$4,$5)",[user,d.mode,d.text,answer,JSON.stringify(details)]);
  res.json({answer,details});
}catch(e){next(e);}});
export default router;
