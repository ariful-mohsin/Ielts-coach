import { Icon } from "./dashboard";
import type { Module } from "./content-library";

const digits = (n: number) => n.toLocaleString("bn-BD");
/** Total length in Bangla. Lessons with no recorded length count as an average lesson, so it is a close estimate. */
export function lengthInBangla(videos: Module["videos"]) {
  const known = videos.flatMap(v => v.seconds ?? []);
  if (!known.length) return "";
  const minutes = Math.round(known.reduce((a, b) => a + b, 0) / known.length * videos.length / 60), hours = Math.floor(minutes / 60), rest = minutes % 60;
  return `~${[hours && `${digits(hours)} ঘণ্টা`, rest && `${digits(rest)} মিনিট`].filter(Boolean).join(" ")}`;
}

/** Our own reading companion: an open book with headphones. */
export function BookMascot() {
  return <svg className="library-mascot" viewBox="0 0 160 140" aria-hidden="true">
    <ellipse cx="80" cy="130" rx="52" ry="6" fill="#000" opacity=".25"/>
    <path d="M80 44C64 32 38 30 18 36v74c20-6 46-4 62 8 16-12 42-14 62-8V36c-20-6-46-4-62 8z" fill="#eb2444"/>
    <path d="M80 50C66 40 44 38 26 42v60c18-4 40-2 54 8 14-10 36-12 54-8V42c-18-4-40-2-54 8z" fill="#fff8f1"/>
    <path d="M80 50v60" stroke="#e7d8cc" strokeWidth="3"/>
    <circle cx="56" cy="70" r="5" fill="#33262b"/><circle cx="104" cy="70" r="5" fill="#33262b"/>
    <path d="M68 82q12 11 24 0" fill="none" stroke="#33262b" strokeWidth="4" strokeLinecap="round"/>
    <circle cx="45" cy="82" r="5" fill="#f8b7bf"/><circle cx="115" cy="82" r="5" fill="#f8b7bf"/>
    <path d="M22 58C22 4 138 4 138 58" fill="none" stroke="#f3b63f" strokeWidth="7" strokeLinecap="round"/>
    <rect x="12" y="52" width="16" height="30" rx="8" fill="#f3b63f"/><rect x="132" y="52" width="16" height="30" rx="8" fill="#f3b63f"/>
  </svg>;
}

export function LibraryOverview({ modules, watched }: { modules: Module[]; watched: (m: Module) => number }) {
  const total = modules.reduce((n, m) => n + m.videos.length, 0);
  return <>
    <section className="library-hero"><div>
      <h1>Free Content Library</h1>
      <p>Videos and easy notes for every IELTS skill, in English and Bangla. Start at the beginning or go straight to what you need.</p>
      <ul><li><Icon name="layers"/>{modules.length} modules, all free</li><li><Icon name="play"/>{total} videos</li><li><Icon name="note"/>Notes in Bangla and English</li></ul>
    </div><BookMascot/></section>
    <div className="library-cards">{modules.map(m => {
      const done = watched(m), number = m.slug.slice(0, 2);
      return <a className={`library-card tone-${Number(number) % 6}`} href={`/dashboard/content-library/${m.slug}`} key={m.slug}>
        <div className="library-card-head"><span className="library-tile"><Icon name={m.icon}/></span><span>Module {number}</span></div>
        <h2>{m.title}</h2><p lang="bn">{m.subtitle}</p>
        <div className="library-tags"><span className="library-level">{m.level}</span><span><Icon name="play"/>{m.videos.length} videos</span><span><Icon name="note"/>{m.topicCount} notes</span><span lang="bn"><Icon name="clock"/>{lengthInBangla(m.videos)}</span></div>
        <div className="library-card-foot"><span>{done === 0 ? "Start module" : done === m.videos.length ? "Completed" : "Continue"}</span><b>{done}/{m.videos.length} watched</b></div>
        <progress max={m.videos.length} value={done} aria-label={`${m.title}: ${done} of ${m.videos.length} videos watched`}/>
      </a>;
    })}</div>
  </>;
}
