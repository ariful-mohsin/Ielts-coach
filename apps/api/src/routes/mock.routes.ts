import {mkdtemp,writeFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {getAiProvider} from "../services/ai/index.js";
import { Router, raw } from "express";
import { z } from "zod";
import { pool } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import type { AuthenticatedRequest } from "../types.js";
import { groupsFor, mark, minutes, stages, sectionMinutes } from "../services/mock-paper.js";

const router = Router();
router.use(requireAuth);
const id = z.string().uuid();
const moduleType = z.enum(["academic","general"]);
const fields = 'id,plan_id AS "planId",module,kind,options,stage,deadline,version,completed_at AS "completedAt",updated_at AS "updatedAt"';
router.get("/", async(req:AuthenticatedRequest,res,next)=>{
  try {
    const result = await pool.query('SELECT '+fields+' FROM full_mocks WHERE user_id=$1 ORDER BY updated_at DESC',[req.user!.id]);
    res.json({attempts:result.rows,minutes,stages});
  } catch(e){next(e);}
});
router.post("/",async(req:AuthenticatedRequest,res,next)=>{
  try {
    const data=z.object({id,module:moduleType,kind:z.enum(["full","diagnostic","part","custom"]).default("full"),skill:z.number().int().min(0).max(3).default(0),part:z.number().int().min(0).max(3).default(0),prompt:z.string().trim().max(4000).default(""),planId:id.nullable().optional()}).parse(req.body);
    const stage=["part","custom"].includes(data.kind)?data.skill:0;
    if(data.kind==="custom"&&(stage<2||data.prompt.length<10)||data.kind==="part"&&data.part>=groupsFor(stage,data.module).length){res.status(400).json({message:"Choose a valid part or supply a prompt of at least ten characters."});return;}
    const user=req.user!.id;
    const client=await pool.connect();
    try {
      await client.query("BEGIN");
      if(data.planId){
        const task=await client.query("SELECT id FROM study_plans WHERE id=$1 AND user_id=$2 AND resource_path='/dashboard/full-exam' FOR UPDATE",[data.planId,user]);
        if(!task.rowCount||data.kind!=="full"){
          await client.query("ROLLBACK");
          res.status(400).json({message:"This task requires a scheduled full exam."});return;
        }
        const linked=await client.query("SELECT id FROM full_mocks WHERE plan_id=$1 AND user_id=$2 ORDER BY (stage=4) DESC,updated_at DESC LIMIT 1",[data.planId,user]);
        if(linked.rowCount){
          await client.query("COMMIT");res.json(linked.rows[0]);return;
        }
      }
      const saved=await client.query(`INSERT INTO full_mocks(id,user_id,module,deadline,plan_id,stage,kind,options)
        VALUES($1,$2,$3,now()+$4*interval '1 minute',$5,$6,$7,$8)
        ON CONFLICT(id) DO NOTHING RETURNING id`,[data.id,user,data.module,sectionMinutes(stage,data.kind),data.planId??null,stage,data.kind,JSON.stringify({part:data.part,prompt:data.prompt,skill:stage})]);
      if(!saved.rowCount && !(await client.query("SELECT 1 FROM full_mocks WHERE id=$1 AND user_id=$2",[data.id,user])).rowCount){
        await client.query("ROLLBACK");res.status(409).json({message:"Choose a new attempt."});return;
      }
      await client.query("COMMIT");res.json({id:data.id});
    }catch(e){await client.query("ROLLBACK");throw e;}finally{client.release();}
  } catch(e){next(e);}
});
router.get("/:id",async(req:AuthenticatedRequest,res,next)=>{
  try {
    const {rows:[row]}=await pool.query("SELECT "+fields+",responses FROM full_mocks WHERE id=$1 AND user_id=$2",[id.parse(req.params.id),req.user!.id]);
    if(!row){res.status(404).json({message:"Mock not found"});return;}
    const files=await pool.query("SELECT part FROM mock_recordings WHERE mock_id=$1 ORDER BY part",[row.id]);
    const feedback=await pool.query("SELECT skill,part,result FROM mock_feedback WHERE mock_id=$1 ORDER BY skill,part",[row.id]);
    const {responses,...summary}=row;
    res.json({...summary,feedback:feedback.rows,recordings:files.rows.map(r=>r.part),groups:row.stage<4?groupsFor(row.stage,row.module,row.kind,row.options):[],
      answers:responses[row.stage]??{},review:row.stage===4?[responses[0]?mark(0,responses[0],row.kind,row.options):[],responses[1]?mark(1,responses[1],row.kind,row.options):[]]:undefined,
      writing:row.stage===4&&responses[2]?groupsFor(2,row.module,row.kind,row.options).map((g,i)=>({prompt:g.text,answer:responses[2]?.[i]??""})):undefined});
  } catch(e){next(e);}
});
router.put("/:id",async(req:AuthenticatedRequest,res,next)=>{
  const client=await pool.connect().catch(next);if(!client)return;
  try {
    const data=z.object({stage:z.number().int().min(0).max(3),version:z.number().int().nonnegative(),advance:z.boolean(),answers:z.record(z.string().max(20000)).refine(x=>Object.keys(x).length<=40)}).parse(req.body);
    await client.query("BEGIN");
    const {rows:[row]}=await client.query("SELECT *,now() >= deadline AS expired FROM full_mocks WHERE id=$1 AND user_id=$2 FOR UPDATE",[id.parse(req.params.id),req.user!.id]);
    if(!row||row.stage!==data.stage||row.version!==data.version){
      await client.query("ROLLBACK");res.status(row?409:404).json({message:row?"This attempt changed. Reload to use its latest saved state.":"Mock not found"});return;
    }
    if(row.expired&&!data.advance){await client.query("ROLLBACK");res.status(409).json({message:"Time expired. Continue with your last saved answers."});return;}
    const responses=row.responses;
    responses[row.stage]=row.expired?(responses[row.stage]??{}):data.answers;
    const stage=data.advance&&["part","custom"].includes(row.kind)?4:row.stage+Number(data.advance);
    const updated=await client.query(`UPDATE full_mocks SET responses=$2,stage=$3,
      deadline=CASE WHEN $4 THEN now()+$5*interval '1 minute' ELSE deadline END,
      completed_at=CASE WHEN $3::smallint=4 THEN now() ELSE NULL END,updated_at=now(),version=version+1
      WHERE id=$1 RETURNING version`,[row.id,JSON.stringify(responses),stage,data.advance,sectionMinutes(stage,row.kind)??0]);
    if(data.advance)await client.query("INSERT INTO library_activity(user_id,study_date) VALUES($1,(now() AT TIME ZONE 'Asia/Dhaka')::date) ON CONFLICT DO NOTHING",[req.user!.id]);
    if(stage===4&&row.plan_id)await client.query("UPDATE study_plans SET status='completed' WHERE id=$1 AND user_id=$2",[row.plan_id,req.user!.id]);
    await client.query("COMMIT");res.json({stage,version:updated.rows[0].version});
  } catch(e){await client.query("ROLLBACK");next(e);}finally{client.release();}
});
router.put("/:id/recordings/:part",raw({type:"audio/*",limit:"25mb"}),async(req:AuthenticatedRequest,res,next)=>{
  try {
    const part=z.coerce.number().int().min(0).max(2).parse(req.params.part);
    const mime=req.get("content-type")?.split(";")[0];
    if(!mime||!["audio/webm","audio/mp4","audio/ogg","audio/wav","audio/mpeg"].includes(mime)||!Buffer.isBuffer(req.body)||!req.body.length){res.status(400).json({message:"Choose a supported audio recording."});return;}
    const saved=await pool.query(`INSERT INTO mock_recordings(mock_id,part,mime,audio)
      SELECT id,$3,$4,$5 FROM full_mocks WHERE id=$1 AND user_id=$2 AND stage=3 AND deadline>now() FOR UPDATE
      ON CONFLICT(mock_id,part) DO UPDATE SET mime=excluded.mime,audio=excluded.audio`,[id.parse(req.params.id),req.user!.id,part,mime,req.body]);
    if(!saved.rowCount){res.status(409).json({message:"This speaking section is closed."});return;}
    res.sendStatus(204);
  } catch(e){next(e);}
});
router.get("/:id/recordings/:part",async(req:AuthenticatedRequest,res,next)=>{
  try {
    const result=await pool.query("SELECT mime,audio FROM mock_recordings r JOIN full_mocks m ON m.id=r.mock_id WHERE m.id=$1 AND m.user_id=$2 AND part=$3",[id.parse(req.params.id),req.user!.id,z.coerce.number().int().parse(req.params.part)]);
    if(!result.rowCount){res.sendStatus(404);return;}
    res.set("Cache-Control","private, no-store").type(result.rows[0].mime).send(result.rows[0].audio);
  } catch(e){next(e);}
});
router.post("/:id/feedback",async(req:AuthenticatedRequest,res,next)=>{
  let temp:string|undefined;
  try {
    const mockId=id.parse(req.params.id);
    const {skill,part}=z.object({skill:z.enum(["writing","speaking"]),part:z.number().int().min(0).max(2)}).parse(req.body);
    const exam=await pool.query("SELECT module,kind,options,responses FROM full_mocks WHERE id=$1 AND user_id=$2 AND stage=4",[mockId,req.user!.id]);
    if(!exam.rowCount){res.status(404).json({message:"Completed exam not found"});return;}
    const args=[mockId,skill,part];
    const existing=await pool.query("SELECT result FROM mock_feedback WHERE mock_id=$1 AND skill=$2 AND part=$3",args);
    if(existing.rowCount){res.json(existing.rows[0]);return;}
    const group=groupsFor(skill==="writing"?2:3,exam.rows[0].module,exam.rows[0].kind,exam.rows[0].options)[part];
    if(!group){res.status(400).json({message:"Unknown exam part"});return;}
    const provider=getAiProvider();
    let result;
    if(skill==="writing"){
      const response=exam.rows[0].responses[2]?.[part]?.trim();
      if(!response){res.status(400).json({message:"No writing response to evaluate."});return;}
      result=await provider.evaluateWriting({prompt:group.text,category:group.title,response});
    }else{
      const recording=await pool.query("SELECT mime,audio FROM mock_recordings WHERE mock_id=$1 AND part=$2",[mockId,part]);
      if(!recording.rowCount){res.status(400).json({message:"No recording to evaluate."});return;}
      temp=await mkdtemp(join(tmpdir(),"coach-recording-"));
      const file=join(temp,"response."+recording.rows[0].mime.split("/")[1]);await writeFile(file,recording.rows[0].audio);
      const transcript=await provider.transcribeAudio(file);
      result={...(await provider.evaluateSpeaking({question:group.text,part:group.title,transcript})),transcript};
    }
    z.object({overall_band:z.number().min(0).max(9),feedback:z.object({improvements:z.array(z.string())})}).parse(result);
    await pool.query("INSERT INTO mock_feedback(mock_id,skill,part,result) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",[...args,JSON.stringify(result)]);
    res.json({saved:true});
  }catch(e){res.status(503).json({message:"Evaluation is unavailable. Your submission is saved. Retry after the language model and transcription services are available."});}finally{if(temp)await rm(temp,{recursive:true,force:true});}
});
export default router;
