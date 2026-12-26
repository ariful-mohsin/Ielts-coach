/**
 * Study notes are written as plain text, one line per idea, so that they are easy to read and correct.
 *
 *   = Title || বাংলা শিরোনাম || Level   starts a topic
 *   T text      H heading     - bullet     S step     X example line
 *   M mistake   Q question    A answer     K key point
 *   | a | b     table row (the first row is the header; "//" separates English and Bangla in a cell)
 *
 * "||" separates the English and the Bangla version. A line without it is shown in both languages.
 */
export type Text = { en: string; bn: string };
export type NoteBlock =
  | { type: "text" | "heading" | "key"; text: Text }
  | { type: "bullets" | "steps" | "mistakes" | "questions" | "answers" | "example"; items: Text[] }
  | { type: "table"; head: Text[]; rows: Text[][] };
export type NoteTopic = { number: string; title: Text; level: string; blocks: NoteBlock[] };

const lists: Record<string, "bullets" | "steps" | "mistakes" | "questions" | "answers" | "example"> = {
  "-": "bullets", S: "steps", M: "mistakes", Q: "questions", A: "answers", X: "example"
};
const singles: Record<string, "text" | "heading" | "key"> = { T: "text", H: "heading", K: "key" };

function split(value: string, separator: string): Text {
  const at = value.indexOf(separator);
  if (at < 0) return { en: value.trim(), bn: value.trim() };
  return { en: value.slice(0, at).trim(), bn: value.slice(at + separator.length).trim() };
}

export function parseNotes(source: string, moduleNumber: number, defaultLevel: string): NoteTopic[] {
  const topics: NoteTopic[] = [];
  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("= ")) {
      const [en, bn, level] = line.slice(2).split("||").map(part => part.trim());
      if (!en || !bn) throw new Error(`Topic needs an English and a Bangla title: ${line}`);
      topics.push({ number: `${moduleNumber}.${topics.length + 1}`, title: { en, bn }, level: level || defaultLevel, blocks: [] });
      continue;
    }
    const topic = topics.at(-1);
    if (!topic) throw new Error(`Note line before the first topic: ${line}`);
    const last = topic.blocks.at(-1);
    if (line.startsWith("|")) {
      const cells = line.slice(1).split("|").map(cell => split(cell.trim(), "//"));
      if (last?.type === "table") {
        if (cells.length !== last.head.length) throw new Error(`Table row has ${cells.length} cells, expected ${last.head.length}: ${line}`);
        last.rows.push(cells);
      } else topic.blocks.push({ type: "table", head: cells, rows: [] });
      continue;
    }
    const mark = line[0];
    if (line[1] !== " " || !(mark in lists || mark in singles)) throw new Error(`Unknown note line: ${line}`);
    const text = split(line.slice(2), "||");
    if (mark in singles) { topic.blocks.push({ type: singles[mark], text }); continue; }
    const type = lists[mark];
    if (last?.type === type) last.items.push(text);
    else topic.blocks.push({ type, items: [text] });
  }
  return topics;
}
