"use client";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Icon } from "./dashboard";
import { LibraryOverview, lengthInBangla } from "./library-overview";
import { TopicNotes, topicId, type Language, type Topic } from "./library-notes";
export type Video = { id: string; title: string; channel: string; topic: string; number: string; seconds: number | null; onYouTube: boolean };
export type Module = { slug: string; title: string; description: string; subtitle: string; level: string; topicCount: number; icon: string; notes: string[]; notesBengali?: string[]; noteSections?: { title: string; explanation: string; examples: string[]; practice: string }[]; videos: Video[] };
type Library = { modules: Module[]; progress: { moduleSlug: string; videoId: string; completed: boolean }[]; notes: { moduleSlug: string; note: string }[] };
const home = "/dashboard/content-library";
const clock = (s: number) => s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function ContentLibrary({ slug }: { slug?: string }) {
  const [data, setData] = useState<Library | null>(null), [error, setError] = useState("");
  const load = () => { setError(""); api<Library>("/api/library").then(setData).catch(e => setError(e instanceof Error ? e.message : "Could not load lessons")); };
  useEffect(load, []);
  if (error) return <section className="workspace-panel library-error" role="alert"><h1>Lessons could not load</h1><p>{error}</p><button className="workspace-primary-button" onClick={load}>Try again</button></section>;
  if (!data) return <section className="library-loading" role="status"><div/><p>Gathering your free lessons…</p></section>;
  const isWatched = (m: Module, id: string) => data.progress.some(p => p.moduleSlug === m.slug && p.videoId === id && p.completed);
  const watched = (m: Module) => m.videos.filter(v => isWatched(m, v.id)).length;
  if (!slug) return <><LibraryOverview modules={data.modules} watched={watched}/><SourceNotice/></>;
  const index = data.modules.findIndex(m => m.slug === slug);
  if (index < 0) return <section className="workspace-panel"><h1>Module not found</h1><a href={home}>Back to the library</a></section>;
  const module = data.modules[index];
  return <ModulePage key={slug} modules={data.modules} index={index} watched={watched} isWatched={id => isWatched(module, id)}
    savedNote={data.notes.find(n => n.moduleSlug === slug)?.note ?? ""}
    onProgress={(videoId, completed) => setData({ ...data, progress: [...data.progress.filter(p => !(p.moduleSlug === slug && p.videoId === videoId)), { moduleSlug: slug, videoId, completed }] })}/>;
}

function ModulePage({ modules, index, watched, isWatched, savedNote, onProgress }: { modules: Module[]; index: number; watched: (m: Module) => number; isWatched: (id: string) => boolean; savedNote: string; onProgress: (id: string, completed: boolean) => void }) {
  const module = modules[index], previous = modules[index - 1], next = modules[index + 1], done = watched(module);
  const [topics, setTopics] = useState<Topic[] | null>(null), [topicError, setTopicError] = useState("");
  const [tab, setTab] = useState<"videos" | "notes">("videos"), [language, setLanguage] = useState<Language>("bn");
  const [selected, setSelected] = useState(module.videos.find(v => !isWatched(v.id))?.id ?? module.videos[0].id), [playing, setPlaying] = useState(false);
  const [query, setQuery] = useState(""), [saving, setSaving] = useState(false), [status, setStatus] = useState("");
  const loadTopics = () => { setTopicError(""); api<{ topics: Topic[] }>(`/api/library/${module.slug}/topics`).then(r => setTopics(r.topics)).catch(e => setTopicError(e instanceof Error ? e.message : "Notes could not load")); };
  useEffect(loadTopics, [module.slug]);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search), wanted = params.get("video");
    if (wanted && module.videos.some(v => v.id === wanted)) setSelected(wanted);
    if (params.get("tab") === "notes") setTab("notes");
    try { if (localStorage.getItem("library-language") === "en") setLanguage("en"); } catch { /* Storage can be blocked. Bangla stays selected. */ }
  }, [module]);
  const choose = (l: Language) => { setLanguage(l); try { localStorage.setItem("library-language", l); } catch { /* The choice still works for this visit. */ } };
  const video = module.videos.find(v => v.id === selected) ?? module.videos[0], videoDone = isWatched(video.id);
  const play = (id: string) => { setSelected(id); setPlaying(true); setStatus(""); document.getElementById("lesson-player")?.scrollIntoView({ block: "start" }); };
  const toggle = async () => {
    setSaving(true); setStatus("");
    try { await api(`/api/library/${module.slug}/progress/${video.id}`, { method: "PUT", body: JSON.stringify({ completed: !videoDone }) }); onProgress(video.id, !videoDone); setStatus(videoDone ? "Marked as not watched." : "Marked as watched. Your progress is saved."); }
    catch (e) { setStatus(e instanceof Error ? e.message : "Could not save progress"); }
    finally { setSaving(false); }
  };
  const matches = module.videos.filter(v => `${v.title} ${v.topic} ${v.channel}`.toLowerCase().includes(query.trim().toLowerCase()));
  const groups = [...(topics ?? []).map(t => ({ number: t.number, title: t.title, videos: matches.filter(v => v.number === t.number) })),
    { number: "", title: { en: topics ? "More lessons" : "Lessons", bn: "আরও ভিডিও" }, videos: matches.filter(v => !topics?.some(t => t.number === v.number)) }];
  const tabKey = (e: React.KeyboardEvent) => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; const other = tab === "videos" ? "notes" : "videos"; setTab(other); document.getElementById(`${other}-tab`)?.focus(); };
  const step = (m: Module | undefined, label: string, arrow: string) => m ? <a href={`${home}/${m.slug}`} aria-label={`${label}: ${m.title}`}>{arrow}</a> : <span aria-hidden="true">{arrow}</span>;

  return <>
    <header className="library-module-bar">
      <a className="library-back" href={home}>← All modules</a>
      <nav aria-label="Module navigation">{step(previous, "Previous module", "‹")}<b>{index + 1} / {modules.length}</b>{step(next, "Next module", "›")}</nav>
    </header>
    <section className={`library-intro tone-${index % 6}`}>
      <span className="library-tile"><Icon name={module.icon}/></span>
      <div><small>MODULE {module.slug.slice(0, 2)} · {module.level.toUpperCase()}</small><h1>{module.title}</h1><p lang="bn">{module.subtitle}</p>
        <div className="library-tags"><span><Icon name="play"/>{module.videos.length} videos</span><span><Icon name="note"/>{module.topicCount} notes</span><span lang="bn"><Icon name="clock"/>{lengthInBangla(module.videos)}</span></div>
        <div className="library-card-foot"><span>Your progress</span><b>{done}/{module.videos.length} watched</b></div>
        <progress max={module.videos.length} value={done} aria-label="Module progress"/>
      </div>
    </section>
    <div className="library-layout"><div className="library-main">
      <div className="library-switch" role="tablist" aria-label="Module content" onKeyDown={tabKey}>
        <button id="videos-tab" role="tab" aria-selected={tab === "videos"} aria-controls="videos-panel" tabIndex={tab === "videos" ? 0 : -1} onClick={() => setTab("videos")}><Icon name="play"/>Videos <span>{module.videos.length}</span></button>
        <button id="notes-tab" role="tab" aria-selected={tab === "notes"} aria-controls="notes-panel" tabIndex={tab === "notes" ? 0 : -1} onClick={() => setTab("notes")}><Icon name="note"/>Notes <span>{module.topicCount}</span></button>
      </div>

      <section id="videos-panel" role="tabpanel" aria-labelledby="videos-tab" hidden={tab !== "videos"}>
        <div className="library-player" id="lesson-player">
          {video.onYouTube
            ? <a className="library-video-cover" href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer" aria-label={`Watch ${video.title} on YouTube`}><Thumbnail id={video.id} large/><em>Watch on YouTube ↗</em></a>
            : playing && tab === "videos"
              ? <iframe key={video.id} className="library-iframe" src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`} title={video.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/>
              : <button className="library-video-cover" onClick={() => setPlaying(true)} aria-label={`Play ${video.title}`}><Thumbnail id={video.id} large/><span>▶</span></button>}
          <h2>{video.title}</h2>
          <div className="library-player-details"><span>{video.channel} · YouTube</span><a href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">Watch on YouTube ↗</a></div>
          <div className="library-complete-row"><button className={videoDone ? "workspace-button" : "workspace-primary-button"} disabled={saving} onClick={toggle}>{saving ? "Saving…" : videoDone ? "✓ Watched · undo" : "Mark as watched"}</button><span role="status">{status || (videoDone ? "" : "+10 learning points")}</span></div>
        </div>
        <label className="library-search"><Icon name="search"/><input type="search" placeholder="Search videos in this module" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search videos in this module"/></label>
        {groups.filter(g => g.videos.length > 0).map(g => <section className="library-group" key={g.number || "more"} id={g.number ? `videos-${topicId(g.number)}` : undefined}>
          <h3>{g.number && <span>{g.number}</span>} {g.title.en}<small lang="bn">{g.title.bn}</small></h3>
          <div className="library-videos">{g.videos.map(v => <button key={v.id} className="library-video" aria-pressed={v.id === video.id} onClick={() => play(v.id)}>
            <span className="library-thumb"><Thumbnail id={v.id}/>{v.seconds !== null && <i>{clock(v.seconds)}</i>}{isWatched(v.id) && <em>✓ Watched</em>}</span>
            <b>{v.title}</b><small>{v.channel}{v.onYouTube ? " · opens on YouTube" : ""}</small>
          </button>)}</div>
        </section>)}
        {!matches.length && <p className="library-no-results">No videos match this search.</p>}
      </section>

      <section id="notes-panel" role="tabpanel" aria-labelledby="notes-tab" hidden={tab !== "notes"} className="library-reader">
        <div className="note-toolbar"><p>{language === "bn" ? "সহজ ভাষায় লেখা আমাদের নিজস্ব নোট।" : "Our own notes, in simple English."}</p><div role="group" aria-label="Notes language"><button aria-pressed={language === "bn"} onClick={() => choose("bn")} lang="bn">বাংলা</button><button aria-pressed={language === "en"} onClick={() => choose("en")}>English</button></div></div>
        <section className="note-learn" lang={language}><h2>{language === "bn" ? "এই module-এ যা শিখবেন" : "What you will learn"}</h2><ul>{topics?.map(t => <li key={t.number}><a href={`#${topicId(t.number)}`}>{language === "bn" ? t.title.bn : t.title.en}</a></li>)}</ul></section>
        {topicError ? <div role="alert" className="note-topic"><p>{topicError}</p><button className="workspace-button" onClick={loadTopics}>Try again</button></div> : topics ? <TopicNotes topics={topics} language={language}/> : <p role="status">Loading notes…</p>}
        <article className="note-topic" id="note-summary" lang={language}><h3>{language === "bn" ? "সংক্ষেপে মনে রাখুন" : "Quick summary"}</h3><ul>{(language === "bn" ? module.notesBengali ?? module.notes : module.notes).map(n => <li key={n}>{n}</li>)}</ul></article>
        {!!module.noteSections?.length && <article className="note-topic" id="note-extra" lang="en"><h3>Extra lesson notes{language === "bn" && <small lang="bn">ইংরেজিতে আরও নোট</small>}</h3>{module.noteSections.map(s => <details className="note-extra" key={s.title}><summary>{s.title}</summary><p>{s.explanation}</p><h4>Worked examples</h4><ul>{s.examples.map(e => <li key={e}>{e}</li>)}</ul><h4>Try it yourself</h4><p>{s.practice}</p></details>)}</article>}
        <OfficialGuidance index={index}/>
        <PersonalNotes module={module} saved={savedNote}/>
      </section>
    </div>

    <aside className="library-outline" aria-label="Course outline"><b>Course outline</b><ol>{modules.map((m, i) => <li key={m.slug}>
      <a href={`${home}/${m.slug}`} aria-current={i === index ? "page" : undefined}><span>{m.slug.slice(0, 2)}</span>{m.title}<small>{watched(m)}/{m.videos.length}</small></a>
      {i === index && topics && <ul>{topics.map(t => { const hasVideos = module.videos.some(v => v.number === t.number); return <li key={t.number}><a href={`#${tab === "videos" && hasVideos ? "videos-" : ""}${topicId(t.number)}`} onClick={e => {
        if (tab === "notes") return;
        e.preventDefault();
        const target = hasVideos ? `videos-${topicId(t.number)}` : topicId(t.number);
        if (hasVideos) setQuery(""); else setTab("notes");
        setTimeout(() => document.getElementById(target)?.scrollIntoView({ block: "start" }), 0);
      }}>{t.number} {t.title.en}</a></li>; })}</ul>}
    </li>)}</ol></aside></div>
    <nav className="library-pagination" aria-label="Previous and next module">{previous ? <a href={`${home}/${previous.slug}`}><small>← PREVIOUS</small><b>{previous.title}</b></a> : <a href={home}><small>← LIBRARY</small><b>All modules</b></a>}{next && <a href={`${home}/${next.slug}`}><small>NEXT →</small><b>{next.title}</b></a>}</nav>
    <SourceNotice/>
  </>;
}

function Thumbnail({ id, large }: { id: string; large?: boolean }) { return <img src={`https://i.ytimg.com/vi/${id}/${large ? "hqdefault" : "mqdefault"}.jpg`} loading="lazy" alt=""/>; }

function PersonalNotes({ module, saved }: { module: Module; saved: string }) {
  const [note, setNote] = useState(saved), [saving, setSaving] = useState(false), [status, setStatus] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true); setStatus("");
    try { await api(`/api/library/${module.slug}/notes`, { method: "PUT", body: JSON.stringify({ note }) }); setStatus("Your notes are saved."); }
    catch (e) { setStatus(e instanceof Error ? e.message : "Could not save notes"); }
    finally { setSaving(false); }
  };
  return <form className="note-topic library-personal-notes" onSubmit={save}><h3>My own notes</h3><label htmlFor="personal-notes">Only you can see these notes for {module.title}.</label><textarea id="personal-notes" rows={6} maxLength={10000} value={note} onChange={e => setNote(e.target.value)} placeholder="What did you learn today?"/><div><small role="status">{status || `${note.length}/10,000 characters`}</small><button className="workspace-primary-button" disabled={saving}>{saving ? "Saving…" : "Save my notes"}</button></div></form>;
}

function OfficialGuidance({ index }: { index: number }) {
  return <p className="note-official">{index === 2
    ? <><a href="https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-reading" target="_blank" rel="noreferrer">Official Academic Reading format ↗</a> <a href="https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-reading" target="_blank" rel="noreferrer">Official General Training Reading format ↗</a></>
    : <a href={index === 9 ? "https://ielts.org/take-a-test/your-results" : "https://ielts.org/take-a-test/preparation-resources"} target="_blank" rel="noreferrer">Check the official IELTS guidance ↗</a>}</p>;
}
function SourceNotice() { return <p className="library-source-note">Videos play from YouTube and belong to their creators. The notes are our own. This library is not connected with IELTS, the British Council, IDP or Cambridge. Fees and rules change, so check the official website before you book.</p>; }
