"use client";
import { useEffect, useRef, useState } from "react";
import { api } from "../lib/api";
import { dictationWords, isCorrect, pick, testWords, type DictationWord, type Level } from "../lib/dictation-words";
import { Icon } from "./dashboard";
import { BookMascot } from "./library-overview";
type Mode = "practice" | "test";
type Answer = { word: DictationWord; typed: string; correct: boolean };
type Result = { score: number; total: number; mode: Mode; level: string; createdAt: string };
const levels: [Level, string, string][] = [["easy", "Easy", "Everyday words that sound the way they are spelled"], ["medium", "Medium", "Longer words with double or silent letters"], ["hard", "Hard", "Words that often catch strong learners"]];
const accents = [["en-GB", "British"], ["en-AU", "Australian"], ["en-US", "American"]];
const TEST_PLAYS = 2;

export function WordDictation() {
  const [mode, setMode] = useState<Mode>("practice"), [level, setLevel] = useState<Level>("easy"), [accent, setAccent] = useState("en-GB");
  const [round, setRound] = useState<DictationWord[]>([]), [answers, setAnswers] = useState<Answer[]>([]), [typed, setTyped] = useState(""), [checked, setChecked] = useState(false);
  const [plays, setPlays] = useState(0), [error, setError] = useState(""), [results, setResults] = useState<Result[]>([]), [saved, setSaved] = useState("");
  const input = useRef<HTMLInputElement>(null), next = useRef<HTMLButtonElement>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const loadResults = () => api<{ results: Result[] }>("/api/tools/dictation").then(r => setResults(r.results)).catch(() => { /* Practice works without the history. */ });
  const stop = () => { clearTimeout(timer.current); if ("speechSynthesis" in window) speechSynthesis.cancel(); };
  useEffect(() => { loadResults(); if ("speechSynthesis" in window) speechSynthesis.getVoices(); return stop; }, []);

  const index = checked ? answers.length - 1 : answers.length, current = round[index], finished = round.length > 0 && answers.length === round.length && !checked;
  const say = (text: string, rate = 0.9) => {
    if (!("speechSynthesis" in window)) { setError("This browser cannot read words aloud. Try Chrome, Edge or Safari."); return; }
    setError(""); stop();
    // Chrome can drop speech that starts in the same moment as a cancel.
    timer.current = setTimeout(() => {
      const speech = new SpeechSynthesisUtterance(text), voices = speechSynthesis.getVoices();
      speech.lang = accent; speech.rate = rate;
      const voice = voices.find(v => v.lang.replace("_", "-") === accent) ?? voices.find(v => v.lang.startsWith("en"));
      if (voice) speech.voice = voice;
      speech.onerror = e => { if (!["canceled", "interrupted"].includes(e.error)) setError("The word could not be played. Check your sound, then press Play again."); };
      speechSynthesis.speak(speech);
    }, 80);
  };
  const hear = (rate?: number) => { if (mode === "test" && plays >= TEST_PLAYS) return; setPlays(p => p + 1); say(current.word, rate); input.current?.focus(); };
  const open = (word: DictationWord) => { setTyped(""); setChecked(false); setPlays(1); say(word.word); setTimeout(() => input.current?.focus(), 0); };
  const start = () => {
    const words = mode === "test" ? testWords() : pick(dictationWords.filter(w => w.level === level), 10);
    setRound(words); setAnswers([]); setSaved(""); open(words[0]);
  };
  const finish = (all: Answer[]) => {
    stop(); setChecked(false); setSaved("Saving your result…");
    api("/api/tools/dictation", { method: "POST", body: JSON.stringify({ mode, level: mode === "test" ? "mixed" : level, score: all.filter(a => a.correct).length, total: all.length }) })
      .then(() => { setSaved("Your result is saved."); loadResults(); }).catch(() => setSaved("This result could not be saved, but you can still review it here."));
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (checked || (mode === "practice" && !typed.trim())) return;
    const all = [...answers, { word: current, typed: typed.trim(), correct: isCorrect(current, typed) }];
    setAnswers(all);
    if (mode === "practice") { setChecked(true); setTimeout(() => next.current?.focus(), 0); }
    else if (all.length === round.length) finish(all);
    else open(round[all.length]);
  };
  const advance = () => { if (answers.length === round.length) finish(answers); else open(round[answers.length]); };
  const leave = () => { stop(); setRound([]); setAnswers([]); setChecked(false); setTyped(""); setError(""); };
  const score = answers.filter(a => a.correct).length, last = answers.at(-1), playing = round.length > 0 && !finished;
  const best = results.filter(r => r.mode === "test").reduce<number | null>((b, r) => Math.max(b ?? 0, r.score), null);

  return <div className="dictation">
    <header className="library-hero"><div><small>LISTENING</small><h1>Word dictation</h1><p>Listen, type what you hear, then learn what it means. The words are the kind that fill gaps in IELTS Listening.</p>
      {!playing && <div className="dictation-modes" role="group" aria-label="Choose practice or test">
        <button aria-pressed={mode === "practice"} onClick={() => { leave(); setMode("practice"); }}>Practice</button>
        <button aria-pressed={mode === "test"} onClick={() => { leave(); setMode("test"); }}>20-mark test</button></div>}
    </div><BookMascot/></header>
    {error && <p role="alert" className="dictation-error">{error}</p>}

    {!round.length && <section className="workspace-panel">
      {mode === "practice" ? <><h2>Pick your level</h2><p>You get ten words. After each one you see the spelling, the meaning and an example.</p>
        <div className="dictation-levels" role="group" aria-label="Level">{levels.map(([id, name, about]) => <button key={id} aria-pressed={level === id} onClick={() => setLevel(id)}><b>{name}</b><span>{about}</span></button>)}</div></>
      : <><h2>20-mark spelling test</h2><ul className="dictation-rules"><li>Twenty words, from easy to hard. One mark each.</li><li>You can play each word twice, as many learners need a second listen.</li><li>Answers appear at the end. You can leave a word blank.</li></ul></>}
      <div className="dictation-start"><button className="workspace-primary-button" onClick={start}><Icon name="play"/>{mode === "test" ? "Start the test" : "Start practice"}</button>
        <label>Accent <select value={accent} onChange={e => setAccent(e.target.value)}>{accents.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label></div>
      <small className="dictation-note">Your browser reads the words. If the accent you pick is not installed, you will hear another English voice.</small>
    </section>}

    {playing && current && <section className="workspace-panel dictation-round">
      <div className="dictation-top"><b>Word {index + 1} of {round.length}</b>{mode === "practice" && <span>{score} correct</span>}<button className="workspace-button" onClick={leave}>Stop</button></div>
      <progress max={round.length} value={answers.length} aria-label="Words answered"/>
      <div className="dictation-play"><button className="dictation-hear" onClick={() => hear()} disabled={mode === "test" && plays >= TEST_PLAYS} aria-label="Play the word again"><Icon name="play"/></button>
        <span>{mode === "test" ? (plays < TEST_PLAYS ? "You can play it once more" : "No more plays for this word") : "Play again"}</span>
        {mode === "practice" && <button className="workspace-button" onClick={() => hear(0.55)}>Play slowly</button>}</div>
      <form onSubmit={submit}><label htmlFor="dictation-answer">Type the word</label><input id="dictation-answer" ref={input} value={typed} readOnly={checked} onChange={e => setTyped(e.target.value)} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} maxLength={60}/>
        {!checked && <button className="workspace-primary-button" disabled={mode === "practice" && !typed.trim()}>{mode === "practice" ? "Check" : answers.length + 1 === round.length ? "Finish the test" : typed.trim() ? "Next word" : "Skip"}</button>}</form>
      <div role="status">{checked && last && <div className={`dictation-answer ${last.correct ? "right" : "wrong"}`}>
        <b>{last.correct ? "✓ Correct" : "✗ Not quite"}</b><strong>{last.word.accepted.join(" or ")}</strong><p>{last.word.meaning} · <span lang="bn">{last.word.bangla}</span></p><p><i>{last.word.example}</i></p></div>}</div>
      {checked && last && <div className="dictation-start"><button ref={next} className="workspace-primary-button" onClick={advance}>{answers.length === round.length ? "See my result" : "Next word"}</button><button className="workspace-button" onClick={() => say(last.word.example)}>Hear it in a sentence</button></div>}
    </section>}

    {finished && <section className="workspace-panel"><h2>{mode === "test" ? "Your test result" : "Set complete"}</h2><p className="dictation-score"><strong>{score}</strong> / {round.length}</p><p role="status">{saved}</p>
      <div className="note-table" tabIndex={0} role="region" aria-label="Your answers"><table><thead><tr><th scope="col">Word</th><th scope="col">You typed</th><th scope="col">Meaning</th></tr></thead><tbody>{answers.map((a, i) => <tr key={i}><td><button onClick={() => say(a.word.word)} aria-label={`Play ${a.word.word}`}><Icon name="play"/></button> {a.word.accepted.join(" or ")}</td><td className={a.correct ? "right" : "wrong"}>{a.correct ? "✓" : "✗"} {a.typed || "blank"}</td><td>{a.word.meaning}<br/><span lang="bn">{a.word.bangla}</span></td></tr>)}</tbody></table></div>
      <div className="dictation-start"><button className="workspace-primary-button" onClick={start}>{mode === "test" ? "Take another test" : "Ten more words"}</button><button className="workspace-button" onClick={leave}>{mode === "test" ? "Back" : "Change level"}</button></div>
    </section>}

    {!playing && results.length > 0 && <section className="workspace-panel"><h2>Your recent results</h2>{best !== null && <p>Best test score: <b>{best} / 20</b></p>}<ul className="dictation-history">{results.slice(0, 6).map((r, i) => <li key={i}><span>{new Date(r.createdAt).toLocaleDateString()}</span><span>{r.mode === "test" ? "20-mark test" : `Practice · ${r.level}`}</span><b>{r.score} / {r.total}</b></li>)}</ul></section>}
  </div>;
}
