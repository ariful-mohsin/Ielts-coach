import {mkdtemp,writeFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {transcribe,withAllowance} from "../services/ai/index.js";
import {checkSpeaking} from "../services/writing-check.js";
import {adaptPlan} from "../services/roadmap-store.js";
import { Router, raw } from "express";
import { z } from "zod";
import { pool } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import type { AuthenticatedRequest } from "../types.js";
import { catalog, describe, estimatedBand, groupsFor, kinds, mark, minutes, paperById, sectionMinutes, singleSection, stages, summarise, typeNames, vocabularyFor } from "../services/mock-paper.js";

const router = Router();
router.use(requireAuth);
const id = z.string().uuid();
const moduleType = z.enum(["academic","general"]);
const fields = 'id,edition,plan_id AS "planId",module,kind,options,stage,deadline,version,completed_at AS "completedAt",updated_at AS "updatedAt"';
router.get("/", async(req:AuthenticatedRequest,res,next)=>{
  try {
    const result = await pool.query('SELECT '+fields+',responses FROM full_mocks WHERE user_id=$1 ORDER BY updated_at DESC',[req.user!.id]);
    res.json({attempts:result.rows.map(({responses,...row})=>({...row,...(row.stage===4?summarise({...row,responses}):{title:describe(row)})})),minutes,stages});
  } catch(e){next(e);}
});
router.get("/catalog",(_req,res)=>{res.json({papers:catalog,minutes,stages,typeNames});});
router.post("/",async(req:AuthenticatedRequest,res,next)=>{
  try {
    const body=z.object({id,module:moduleType,paper:z.string().max(40).default("town-1"),kind:z.enum(kinds).default("full"),skill:z.number().int().min(0).max(3).default(0),part:z.number().int().min(0).max(3).default(0),type:z.string().max(20).optional(),prompt:z.string().trim().max(4000).default(""),planId:id.nullable().optional()});
    let data=body.parse(req.body);
    const user=req.user!.id;
    const client=await pool.connect();
    try {
      await client.query("BEGIN");
      if(data.planId){
        const task=await client.query("SELECT resource_path AS path FROM study_plans WHERE id=$1 AND user_id=$2 AND split_part(resource_path,'?',1)='/dashboard/full-exam' FOR UPDATE",[data.planId,user]);
        // The saved task decides what is practised, so finishing it can complete the task.
        const assigned=new URL(task.rows[0]?.path??"/","https://coach.local").searchParams;
        if(!task.rowCount||data.kind!==(assigned.get("mode")??"full")){
          await client.query("ROLLBACK");
          res.status(400).json({message:"This attempt does not match the scheduled activity."});return;
        }
        if(assigned.has("mode"))data=body.parse({...data,paper:assigned.get("paper")??data.paper,skill:Number(assigned.get("skill")??0),part:Number(assigned.get("part")??0),type:assigned.get("type")??undefined});
        const linked=await client.query("SELECT id FROM full_mocks WHERE plan_id=$1 AND user_id=$2 ORDER BY (stage=4) DESC,updated_at DESC LIMIT 1",[data.planId,user]);
        if(linked.rowCount){
          await client.query("COMMIT");res.json(linked.rows[0]);return;
        }
      }
      const stage=singleSection(data.kind)?data.skill:0;
      const options={skill:stage,...(data.kind==="part"&&{part:data.part,type:data.type}),...(data.kind==="custom"&&{prompt:data.prompt})};
      const exam={edition:data.paper,module:data.module,kind:data.kind,options};
      if(!paperById(data.paper)||(data.kind==="custom"&&(stage<2||data.prompt.length<10))||!groupsFor(stage,exam).length){
        await client.query("ROLLBACK");res.status(400).json({message:"Choose a valid test and part, or supply a prompt of at least ten characters."});return;
      }
      const saved=await client.query(`INSERT INTO full_mocks(id,user_id,module,deadline,plan_id,stage,kind,options,edition)
        VALUES($1,$2,$3,now()+$4*interval '1 minute',$5,$6,$7,$8,$9)
        ON CONFLICT(id) DO NOTHING RETURNING id`,[data.id,user,data.module,sectionMinutes(stage,exam),data.planId??null,stage,data.kind,JSON.stringify(options),data.paper]);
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
    const checks=await pool.query("SELECT id,split_part(source_id,':',2)::int AS part,status,overall_band::float AS band FROM writing_checks WHERE user_id=$1 AND source='mock' AND source_id LIKE $2",[req.user!.id,row.id+":%"]);
    const {responses,...summary}=row;
    const done=row.stage===4;
    const review=done?[0,1].map(s=>responses[s]?mark(s,responses[s],row):[]):undefined;
    res.json({...summary,title:describe(row),minutes:done?0:sectionMinutes(row.stage,row),feedback:feedback.rows,checks:checks.rows,recordings:files.rows.map(r=>r.part),
      groups:done?[]:groupsFor(row.stage,row),answers:responses[row.stage]??{},review,
      bands:review?.map((items,s)=>estimatedBand(s,items.filter(i=>i.correct).length,items.length)),
      sources:done?[0,1].map(s=>responses[s]?groupsFor(s,row).map(g=>({title:g.title,text:g.text})):[]):undefined,
      vocabulary:done?[0,1].flatMap(s=>responses[s]?vocabularyFor(s,row):[]):undefined,
      writing:done&&responses[2]?groupsFor(2,row).map((g,i)=>({prompt:g.text,visual:g.visual,answer:responses[2]?.[i]??""})):undefined,
      speaking:done&&files.rowCount?groupsFor(3,row).map(g=>({title:g.title,text:g.text})):undefined});
  } catch(e){next(e);}
});
router.put("/:id",async(req:AuthenticatedRequest,res,next)=>{
  const client=await pool.connect().catch(next);if(!client)return;
  try {
    const data=z.object({stage:z.number().int().min(0).max(3),version:z.number().int().nonnegative(),advance:z.boolean(),answers:z.record(z.string().max(20000)).refine(x=>Object.keys(x).length<=40)}).parse(req.body);
    await client.query("BEGIN");
    const {rows:[row]}=await client.query("SELECT *,now() >= deadline+interval '15 seconds' AS expired FROM full_mocks WHERE id=$1 AND user_id=$2 FOR UPDATE",[id.parse(req.params.id),req.user!.id]);
    if(!row||row.stage!==data.stage||row.version!==data.version){
      await client.query("ROLLBACK");res.status(row?409:404).json({message:row?"This attempt changed. Reload to use its latest saved state.":"Mock not found"});return;
    }
    // The 15 seconds let the last answers arrive when the timer ends. The page itself locks at the deadline.
    if(row.expired&&!data.advance){await client.query("ROLLBACK");res.status(409).json({message:"Time expired. Continue with your last saved answers."});return;}
    const responses=row.responses;
    responses[row.stage]=row.expired?(responses[row.stage]??{}):data.answers;
    const stage=data.advance&&singleSection(row.kind)?4:row.stage+Number(data.advance);
    const updated=await client.query(`UPDATE full_mocks SET responses=$2,stage=$3,
      deadline=CASE WHEN $4 THEN now()+$5*interval '1 minute' ELSE deadline END,
      completed_at=CASE WHEN $3::smallint=4 THEN now() ELSE NULL END,updated_at=now(),version=version+1
      WHERE id=$1 RETURNING version`,[row.id,JSON.stringify(responses),stage,data.advance,stage<4?sectionMinutes(stage,row):0]);
    if(data.advance)await client.query("INSERT INTO library_activity(user_id,study_date) VALUES($1,(now() AT TIME ZONE 'Asia/Dhaka')::date) ON CONFLICT DO NOTHING",[req.user!.id]);
    if(stage===4&&row.plan_id)await client.query("UPDATE study_plans SET status='completed' WHERE id=$1 AND user_id=$2",[row.plan_id,req.user!.id]);
    await client.query("COMMIT");
    // The next days follow the new result. The learner's answers are safe even if this step fails.
    if(stage===4)await adaptPlan(req.user!.id).catch(error=>console.error("Plan update failed",error));
    res.json({stage,version:updated.rows[0].version});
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
    // Recordings live in the database, so each learner keeps the newest 60 MB. Tests still open are never touched.
    await pool.query(`DELETE FROM mock_recordings r USING (SELECT mock_id,part,m.stage,SUM(octet_length(audio)) OVER (ORDER BY m.updated_at DESC,mock_id,part) AS total
      FROM mock_recordings JOIN full_mocks m ON m.id=mock_id WHERE m.user_id=$1) old WHERE r.mock_id=old.mock_id AND r.part=old.part AND old.stage=4 AND old.total>60*1024*1024`,[req.user!.id]);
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
    const {part}=z.object({part:z.number().int().min(0).max(2)}).parse(req.body);
    const exam=await pool.query("SELECT edition,module,kind,options,responses FROM full_mocks WHERE id=$1 AND user_id=$2 AND stage=4",[mockId,req.user!.id]);
    if(!exam.rowCount){res.status(404).json({message:"Completed exam not found"});return;}
    const args=[mockId,"speaking",part];
    const existing=await pool.query("SELECT result FROM mock_feedback WHERE mock_id=$1 AND skill=$2 AND part=$3",args);
    if(existing.rowCount){res.json(existing.rows[0]);return;}
    const group=groupsFor(3,exam.rows[0])[part];
    if(!group){res.status(400).json({message:"Unknown exam part"});return;}
    const recording=await pool.query("SELECT mime,audio FROM mock_recordings WHERE mock_id=$1 AND part=$2",[mockId,part]);
    if(!recording.rowCount){res.status(400).json({message:"No recording to evaluate."});return;}
    temp=await mkdtemp(join(tmpdir(),"coach-recording-"));
    const file=join(temp,"response."+recording.rows[0].mime.split("/")[1]);await writeFile(file,recording.rows[0].audio);
    const result=await withAllowance(req.user!.id,"speaking",async()=>{
      const transcript=await transcribe(file);
      return {...await checkSpeaking({question:group.text,part:group.title,transcript}),transcript};
    });
    await pool.query("INSERT INTO mock_feedback(mock_id,skill,part,result) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING",[...args,JSON.stringify(result)]);
    res.json({saved:true});
    adaptPlan(req.user!.id).catch(error=>console.error("Plan update failed",error));
  }catch(e){next(e);}finally{if(temp)await rm(temp,{recursive:true,force:true});}
});
export default router;
