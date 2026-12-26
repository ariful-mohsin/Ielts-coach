import { parseNotes, type NoteBlock, type Text } from "../notes/parse.js";
/**
 * A grammar lesson uses the note format (see ../notes/parse.ts) plus these lines. "||" separates English and Bangla.
 *
 *   = slug || Title || বাংলা শিরোনাম || Level || minutes   starts a lesson
 *   D short description     O learning outcome     G guidance for Bangla speakers
 *   E wrong >> right || why || কেন                 an "avoid / use" pair
 *   I use in the exam       F examiner focus       W writing practice
 *   P question | right | wrong | wrong || why || কেন   a practice question; the right answer is written first
 */
export type PracticeQuestion = { question: string; options: string[]; correct: number; why: Text };
export type Lesson = {
  slug: string; title: Text; level: string; minutes: number; description: Text;
  outcomes: Text[]; blocks: NoteBlock[]; guidance: Text; corrections: { wrong: string; right: string; why: Text }[];
  uses: Text[]; examiner: Text; writing: Text; practice: PracticeQuestion[];
};

function pair(value: string, line: string): Text {
  const [en, bn, ...rest] = value.split("||").map(part => part.trim());
  if (!en || !bn || rest.length) throw new Error(`Expected one English and one Bangla version: ${line}`);
  return { en, bn };
}
/** Puts the right answer in a different place for each question, and always the same place for the same question. */
function place(options: string[], question: string): { options: string[]; correct: number } {
  const [right, ...wrong] = options;
  const correct = [...question].reduce((sum, char) => sum + char.codePointAt(0)!, 0) % options.length;
  return { options: [...wrong.slice(0, correct), right, ...wrong.slice(correct)], correct };
}

function parseLesson(lines: string[]): Lesson {
  const [slug, en, bn, level, minutes] = lines[0].slice(2).split("||").map(part => part.trim());
  if (!slug || !en || !bn || !level || !Number(minutes)) throw new Error(`Incomplete lesson heading: ${lines[0]}`);
  const single: Partial<Record<"D" | "G" | "F" | "W", Text>> = {};
  const outcomes: Text[] = [], uses: Text[] = [], corrections: Lesson["corrections"] = [], practice: PracticeQuestion[] = [], body: string[] = [];
  for (const line of lines.slice(1)) {
    const mark = line[0], value = line.slice(2);
    if (line[1] !== " " || !"DOGEIFWP".includes(mark)) { body.push(line); continue; }
    if (mark === "O") outcomes.push(pair(value, line));
    else if (mark === "I") uses.push(pair(value, line));
    else if (mark === "E") {
      const at = value.indexOf("||"), [wrong, right] = value.slice(0, at).split(">>").map(part => part.trim());
      if (at < 0 || !wrong || !right) throw new Error(`Expected "wrong >> right || why || কেন": ${line}`);
      corrections.push({ wrong, right, why: pair(value.slice(at + 2), line) });
    } else if (mark === "P") {
      const at = value.indexOf("||"), [question, ...options] = value.slice(0, at).split("|").map(part => part.trim());
      if (at < 0 || options.length < 3 || new Set(options).size !== options.length || options.includes("")) throw new Error(`Expected a question and at least three different answers: ${line}`);
      practice.push({ question, ...place(options, question), why: pair(value.slice(at + 2), line) });
    } else single[mark as "D" | "G" | "F" | "W"] = pair(value, line);
  }
  const { D, G, F, W } = single;
  if (!D || !G || !F || !W) throw new Error(`Lesson ${slug} needs D, G, F and W lines`);
  const [{ blocks }] = parseNotes([`= ${en} || ${bn} || ${level}`, ...body].join("\n"), 0, level);
  return { slug, title: { en, bn }, level, minutes: Number(minutes), description: D, outcomes, blocks, guidance: G, corrections, uses, examiner: F, writing: W, practice };
}

export function parseLessons(source: string): Lesson[] {
  const groups: string[][] = [];
  for (const line of source.split("\n").map(value => value.trim()).filter(Boolean)) {
    if (line.startsWith("= ")) groups.push([line]);
    else if (groups.length) groups.at(-1)!.push(line);
    else throw new Error(`Line before the first lesson: ${line}`);
  }
  return groups.map(parseLesson);
}
