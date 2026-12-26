"use client";
import { Fragment } from "react";
export type Text = { en: string; bn: string };
export type Block =
  | { type: "text" | "heading" | "key"; text: Text }
  | { type: "bullets" | "steps" | "mistakes" | "questions" | "answers" | "example"; items: Text[] }
  | { type: "table"; head: Text[]; rows: Text[][] };
export type Topic = { number: string; title: Text; level: string; blocks: Block[] };
export type Language = "bn" | "en";
const labels: Record<string, Text> = {
  steps: { en: "Step by step", bn: "ধাপে ধাপে" },
  example: { en: "Example", bn: "উদাহরণ" },
  mistakes: { en: "Common mistakes", bn: "সাধারণ ভুল" },
  questions: { en: "Quick practice", bn: "নিজে করে দেখুন" },
  answers: { en: "Show answers", bn: "উত্তর দেখুন" },
  key: { en: "Key point", bn: "মূল কথা" }
};
export const topicId = (number: string) => `topic-${number.replace(".", "-")}`;

function NoteBlock({ block, language, headed }: { block: Block; language: Language; headed: boolean }) {
  const label = labels[block.type]?.[language];
  if (block.type === "table") return (
    <div className="note-table" tabIndex={0} role="region" aria-label={block.head.map(c => c[language]).filter(Boolean).join(", ")}><table>
      <thead><tr>{block.head.map((c, i) => <th scope="col" key={i}>{c[language]}</th>)}</tr></thead>
      <tbody>{block.rows.map((row, r) => <tr key={r}>{row.map((c, i) => <td key={i}>{c[language]}</td>)}</tr>)}</tbody>
    </table></div>
  );
  if (block.type === "text") return <p>{block.text[language]}</p>;
  if (block.type === "heading") return <h4>{block.text[language]}</h4>;
  if (block.type === "key") return <aside className="note-key"><b>{label}</b><p>{block.text[language]}</p></aside>;
  if (!("items" in block)) return null;
  const items = block.items.map((item, i) => <li key={i}>{item[language]}</li>);
  if (block.type === "example") return <figure className="note-example"><figcaption>{label}</figcaption>{block.items.map((item, i) => <p key={i}>{item[language]}</p>)}</figure>;
  if (block.type === "bullets") return <ul>{items}</ul>;
  if (block.type === "answers") return <details className="note-answers"><summary>{label}</summary><ol>{items}</ol></details>;
  if (block.type === "mistakes") return <div className="note-mistakes"><h4>{label}</h4><ul>{items}</ul></div>;
  // A heading written just before the steps already says what they are for.
  return <>{!(block.type === "steps" && headed) && <h4>{label}</h4>}<ol>{items}</ol></>;
}

export function NoteBlocks({ blocks, language }: { blocks: Block[]; language: Language }) {
  return <>{blocks.map((block, i) => <Fragment key={i}><NoteBlock block={block} language={language} headed={blocks[i - 1]?.type === "heading"}/></Fragment>)}</>;
}

export function TopicNotes({ topics, language }: { topics: Topic[]; language: Language }) {
  return <>{topics.map(topic => (
    <article className="note-topic" id={topicId(topic.number)} key={topic.number} lang={language}>
      <h3><span>{topic.number}</span> {topic.title.en}{language === "bn" && topic.title.bn !== topic.title.en && <small>{topic.title.bn}</small>}</h3>
      <p className="note-level">Level: {topic.level}</p>
      <NoteBlocks blocks={topic.blocks} language={language}/>
    </article>
  ))}</>;
}
