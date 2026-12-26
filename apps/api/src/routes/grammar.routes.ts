import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/pool.js";
import { requireAuth } from "../middleware/auth.js";
import type { AuthenticatedRequest } from "../types.js";
import { grammarLessons, grammarModules } from "../services/grammar/index.js";
const router = Router();
router.use(requireAuth);
const course = grammarModules.map(module => ({ number: module.number, title: module.title, lessons: module.lessons.map(({ slug, title, minutes }) => ({ slug, title, minutes })) }));

router.get("/", async (req: AuthenticatedRequest, res, next) => {
  try {
    const progress = await pool.query('SELECT lesson_slug AS "slug",completed,best_score AS "bestScore" FROM grammar_progress WHERE user_id=$1', [req.user!.id]);
    res.json({ modules: course, progress: progress.rows });
  } catch (e) { next(e); }
});
router.get("/:slug", (req, res) => {
  const lesson = grammarLessons.find(item => item.slug === req.params.slug);
  if (!lesson) return res.status(404).json({ message: "Lesson not found" });
  res.json({ lesson });
});
router.put("/:slug/progress", async (req: AuthenticatedRequest, res, next) => {
  try {
    const lesson = grammarLessons.find(item => item.slug === req.params.slug);
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    const { completed, score } = z.object({ completed: z.boolean().optional(), score: z.number().int().min(0).max(lesson.practice.length).optional() })
      .refine(body => body.completed !== undefined || body.score !== undefined, "Send completed or score").parse(req.body);
    const saved = await pool.query(`INSERT INTO grammar_progress(user_id,lesson_slug,completed,best_score) VALUES($1,$2,COALESCE($3::boolean,FALSE),$4)
      ON CONFLICT(user_id,lesson_slug) DO UPDATE SET completed=COALESCE($3::boolean,grammar_progress.completed),best_score=GREATEST(grammar_progress.best_score,$4),updated_at=NOW()
      RETURNING lesson_slug AS "slug",completed,best_score AS "bestScore"`, [req.user!.id, lesson.slug, completed ?? null, score ?? null]);
    if (completed !== false) await pool.query("INSERT INTO library_activity(user_id,study_date) VALUES($1,(NOW() AT TIME ZONE 'Asia/Dhaka')::date) ON CONFLICT DO NOTHING", [req.user!.id]);
    res.json(saved.rows[0]);
  } catch (e) { next(e); }
});
export default router;
