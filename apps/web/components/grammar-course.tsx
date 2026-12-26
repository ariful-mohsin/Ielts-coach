"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../lib/api";
import { Icon } from "./dashboard";
import { BookMascot } from "./library-overview";
import { NoteBlocks, type Block, type Language, type Text } from "./library-notes";
type Summary = { slug: string; title: Text; minutes: number };
type Module = { number: number; title: Text; lessons: Summary[] };
type Progress = { slug: string; completed: boolean; bestScore: number | null };
type Course = { modules: Module[]; progress: Progress[] };
type Question = { question: string; options: string[]; correct: number; why: Text };
type Lesson = Summary & {
  level: string; description: Text; outcomes: Text[]; blocks: Block[]; guidance: Text;
  corrections: { wrong: string; right: string; why: Text }[]; uses: Text[]; examiner: Text; writing: Text; practice: Question[];
};
const home = "/dashboard/grammar";
const words = {
  learn: { en: "What you will learn", bn: "যা শিখবেন" },
  notes: { en: "Lesson notes", bn: "Lesson-এর নোট" },
  guidance: { en: "For Bangla speakers", bn: "বাংলাভাষীদের জন্য" },
  corrections: { en: "Avoid this, use this", bn: "এটি নয়, এটি লিখুন" },
  avoid: { en: "Avoid", bn: "এড়ান" }, use: { en: "Use", bn: "লিখুন" },
  examiner: { en: "What examiners look for", bn: "পরীক্ষক যা দেখেন" },
  uses: { en: "Use it in IELTS", bn: "IELTS-এ ব্যবহার" },
  writing: { en: "Write it yourself", bn: "নিজে লিখুন" },
  practice: { en: "Practice", bn: "অনুশীলন" }
};

export function GrammarCourse({ slug }: { slug?: string }) {
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null), [lesson, setLesson] = useState<Lesson | null>(null), [error, setError] = useState("");
  const load = () => {
    setError("");
    Promise.all([api<Course>("/api/grammar"), slug ? api<{ lesson: Lesson }>(`/api/grammar/${encodeURIComponent(slug)}`) : null]).then(([data, detail]) => {
      if (detail) { setCourse(data); setLesson(detail.lesson); return; }
      const lessons = data.modules.flatMap(m => m.lessons);
      const next = lessons.find(l => !data.progress.some(p => p.slug === l.slug && p.completed)) ?? lessons[0];
      router.replace(`${home}/${next.slug}`);
    }).catch(e => setError(e instanceof Error ? e.message : "Could not load this lesson"));
  };
  useEffect(load, [slug, router]);
  if (error) return <section className="workspace-panel library-error" role="alert"><h1>This lesson could not load</h1><p>{error}</p><div className="dictation-start"><button className="workspace-primary-button" onClick={load}>Try again</button><a className="workspace-button" href={home}>Go to the course</a></div></section>;
  if (!course || !lesson) return <section className="library-loading" role="status"><div/><p>Opening your grammar lesson…</p></section>;
  return <LessonPage course={course} lesson={lesson} onProgress={saved => setCourse({ ...course, progress: [...course.progress.filter(p => p.slug !== saved.slug), saved] })}/>;
}

function LessonPage({ course, lesson, onProgress }: { course: Course; lesson: Lesson; onProgress: (saved: Progress) => void }) {
  const [language, setLanguage] = useState<Language>("bn"), [saving, setSaving] = useState(false), [status, setStatus] = useState("");
  useEffect(() => { try { if (localStorage.getItem("library-language") === "en") setLanguage("en"); } catch { /* Storage can be blocked. Bangla stays selected. */ } }, []);
  // Later modules start below the fold of the course panel, so bring the open lesson into view inside it.
  useEffect(() => { const link = document.getElementById(`wide-${lesson.slug}`), panel = link?.closest<HTMLElement>(".grammar-panel"); if (link && panel) panel.scrollTop = link.offsetTop - panel.clientHeight / 2; }, [lesson.slug]);
  const choose = (l: Language) => { setLanguage(l); try { localStorage.setItem("library-language", l); } catch { /* The choice still works for this visit. */ } };
  const lessons = course.modules.flatMap(m => m.lessons), index = lessons.findIndex(l => l.slug === lesson.slug);
  const module = course.modules.find(m => m.lessons.some(l => l.slug === lesson.slug))!;
  const previous = lessons[index - 1], next = lessons[index + 1], mine = course.progress.find(p => p.slug === lesson.slug), done = !!mine?.completed;
  const save = async (body: { completed?: boolean; score?: number }, message: string) => {
    setSaving(true); setStatus("");
    try { onProgress(await api<Progress>(`/api/grammar/${lesson.slug}/progress`, { method: "PUT", body: JSON.stringify(body) })); setStatus(message); }
    catch (e) { setStatus(e instanceof Error ? e.message : "Could not save your progress"); }
    finally { setSaving(false); }
  };
  const step = (to: Summary | undefined, label: string, arrow: string) => to ? <a href={`${home}/${to.slug}`} aria-label={`${label}: ${to.title.en}`}>{arrow}</a> : <span aria-hidden="true">{arrow}</span>;
  const t = (key: keyof typeof words) => words[key][language];
  const speaking = lesson.uses.some(u => u.en.startsWith("Speaking")), writing = lesson.uses.some(u => /^(Task|Writing|General)/.test(u.en));
  const panel = (id: string) => <CoursePanel id={id} course={course} current={lesson.slug} open={module.number} language={language}/>;

  return <div className="grammar">
    <header className="library-module-bar"><span className="grammar-place">Module {module.number} · {module.title.en}</span><nav aria-label="Lesson navigation">{step(previous, "Previous lesson", "‹")}<b>{index + 1} / {lessons.length}</b>{step(next, "Next lesson", "›")}</nav></header>
    <div className="library-layout"><div className="library-main">
      <section className="library-hero grammar-hero"><div>
        <div className="grammar-badges"><span>Module {module.number}</span><span>{lesson.level}</span>{done && <span>✓ Complete</span>}</div>
        <h1>{lesson.title.en}</h1>{language === "bn" && <strong lang="bn">{lesson.title.bn}</strong>}
        <p lang={language}>{lesson.description[language]}</p>
        <ul><li><Icon name="clock"/>{lesson.minutes} min</li><li><Icon name="target"/>{lesson.practice.length} questions</li>{(writing || speaking) && <li><Icon name="pen"/>IELTS {[writing && "Writing", speaking && "Speaking"].filter(Boolean).join(" and ")}</li>}</ul>
      </div><BookMascot/></section>
      <details className="grammar-course-small"><summary>All lessons</summary>{panel("small")}</details>
      <div className="note-toolbar"><p>{language === "bn" ? "সহজ ভাষায় লেখা আমাদের নিজস্ব lesson।" : "Our own lessons, in simple English."}</p><div role="group" aria-label="Lesson language"><button aria-pressed={language === "en"} onClick={() => choose("en")}>English</button><button aria-pressed={language === "bn"} onClick={() => choose("bn")} lang="bn">বাংলা</button></div></div>

      <section className="note-learn" lang={language}><h2>{t("learn")}</h2><ul>{lesson.outcomes.map(o => <li key={o.en}>{o[language]}</li>)}</ul></section>
      <article className="note-topic" lang={language}><h3>{t("notes")}</h3><NoteBlocks blocks={lesson.blocks} language={language}/></article>
      <section className="note-topic grammar-guidance" lang={language}><h3>{t("guidance")}</h3><p>{lesson.guidance[language]}</p></section>
      <section className="note-topic" lang={language}><h3>{t("corrections")}</h3><ul className="grammar-pairs">{lesson.corrections.map(c => <li key={c.wrong}>
        <p className="wrong"><b>{t("avoid")}</b><span lang="en">{c.wrong}</span></p><p className="right"><b>{t("use")}</b><span lang="en">{c.right}</span></p><small>{c.why[language]}</small></li>)}</ul></section>
      <aside className="note-topic grammar-examiner" lang={language}><h3>{t("examiner")}</h3><p>{lesson.examiner[language]}</p></aside>
      <div className="grammar-cards" lang={language}><section className="note-topic"><h3>{t("uses")}</h3><ul>{lesson.uses.map(u => <li key={u.en}>{u[language]}</li>)}</ul></section><section className="note-topic"><h3>{t("writing")}</h3><p>{lesson.writing[language]}</p></section></div>
      <Practice questions={lesson.practice} language={language} title={t("practice")} best={mine?.bestScore ?? null} onFinish={score => save({ score }, "Your practice score is saved.")}/>

      <section className="note-topic grammar-status"><div><h3>{done ? "Lesson complete" : "Finished this lesson?"}</h3><p>{done ? "Well done. You can come back to it at any time." : "Mark it complete to save your place in the course."}</p></div>
        <button className={done ? "workspace-button" : "workspace-primary-button"} disabled={saving} onClick={() => save({ completed: !done }, done ? "Marked as not complete." : "Lesson complete. Your progress is saved.")}>{saving ? "Saving…" : done ? "✓ Complete · undo" : "Mark complete"}</button><span role="status">{status}</span></section>
      <nav className="library-pagination" aria-label="Previous and next lesson">{previous ? <a href={`${home}/${previous.slug}`}><small>← PREVIOUS</small><b>{previous.title.en}</b></a> : <span/>}{next && <a href={`${home}/${next.slug}`}><small>NEXT →</small><b>{next.title.en}</b></a>}</nav>
    </div>
    <aside className="library-outline grammar-panel" aria-label="Grammar course">{panel("wide")}</aside></div>
  </div>;
}

function CoursePanel({ id, course, current, open, language }: { id: string; course: Course; current: string; open: number; language: Language }) {
  const finished = (slug: string) => course.progress.some(p => p.slug === slug && p.completed);
  const total = course.modules.reduce((n, m) => n + m.lessons.length, 0), done = course.modules.flatMap(m => m.lessons).filter(l => finished(l.slug)).length;
  return <div className="grammar-course"><b>IELTS grammar course</b><div className="grammar-total"><span>{done} of {total} lessons complete</span><span>{Math.round(done / total * 100)}%</span></div><progress max={total} value={done} aria-label="Course progress"/>
    {course.modules.map(m => <details key={m.number} open={m.number === open}><summary><i>{String(m.number).padStart(2, "0")}</i><span><b>{m.title.en}</b><small>{m.lessons.length} lessons · {m.lessons.filter(l => finished(l.slug)).length} complete</small></span></summary>
      <ul>{m.lessons.map(l => <li key={l.slug}><a id={`${id}-${l.slug}`} href={`${home}/${l.slug}`} aria-current={l.slug === current ? "page" : undefined}><span aria-hidden="true">{finished(l.slug) ? "✓" : "○"}</span><span>{l.title.en}{language === "bn" && <small lang="bn">{l.title.bn}</small>}{finished(l.slug) && <span className="sr-only"> (complete)</span>}</span></a></li>)}</ul></details>)}
  </div>;
}

function Practice({ questions, language, title, best, onFinish }: { questions: Question[]; language: Language; title: string; best: number | null; onFinish: (score: number) => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
  const answered = answers.filter(a => a !== null).length, score = answers.filter((a, i) => a === questions[i].correct).length, finished = answered === questions.length;
  const answer = (question: number, option: number) => {
    if (answers[question] !== null) return;
    const updated = answers.map((a, i) => i === question ? option : a);
    setAnswers(updated);
    if (updated.every(a => a !== null)) onFinish(updated.filter((a, i) => a === questions[i].correct).length);
  };
  return <section className="note-topic grammar-practice"><h3 lang={language}>{title}</h3>{best !== null && <p className="note-level">Best score: {best} / {questions.length}</p>}
    <ol>{questions.map((q, i) => { const chosen = answers[i]; return <li key={q.question}><p>{q.question.replace(/____/g, "_____")}</p>
      <div role="group" aria-label={`Answers for question ${i + 1}`}>{q.options.map((option, o) => <button key={option} disabled={chosen !== null} className={chosen === null ? "" : o === q.correct ? "right" : o === chosen ? "wrong" : ""} onClick={() => answer(i, o)}>{option}{chosen !== null && o === q.correct && " ✓"}{chosen === o && o !== q.correct && " ✗"}</button>)}</div>
      <div role="status">{chosen !== null && <p className="grammar-why" lang={language}><b lang="en">{chosen === q.correct ? "Correct. " : `The answer is “${q.options[q.correct].replace(/\.$/, "")}”. `}</b>{q.why[language]}</p>}</div></li>; })}</ol>
    {finished && <div className="grammar-score"><b>You got {score} out of {questions.length}.</b><button className="workspace-button" onClick={() => setAnswers(questions.map(() => null))}>Try again</button></div>}
  </section>;
}
