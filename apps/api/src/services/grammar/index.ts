import sentences from "./01-sentences.js";
import nouns from "./02-nouns.js";
import agreement from "./03-agreement.js";
import tenses from "./04-tenses.js";
import aspect from "./05-aspect.js";
import modals from "./06-modals.js";
import clauses from "./07-clauses.js";
import range from "./08-range.js";
import task1 from "./09-task1.js";
import cohesion from "./10-cohesion.js";
import punctuation from "./11-punctuation.js";
import style from "./12-style.js";
import editing from "./13-editing.js";
import type { Text } from "../notes/parse.js";
import { parseLessons, type Lesson } from "./parse.js";

export type GrammarModule = { number: number; title: Text; lessons: Lesson[] };
const sources: [string, string, string][] = [
  ["Building a sentence", "বাক্য গঠন", sentences],
  ["Nouns and articles", "Noun ও article", nouns],
  ["Agreement and pronouns", "Agreement ও pronoun", agreement],
  ["Tenses", "Tense", tenses],
  ["Perfect and continuous forms", "Perfect ও continuous রূপ", aspect],
  ["Modals and verb patterns", "Modal ও verb-এর ছাঁচ", modals],
  ["Joining clauses", "Clause জোড়া", clauses],
  ["Advanced sentences", "উন্নত বাক্য", range],
  ["Grammar for Writing Task 1", "Writing Task 1-এর grammar", task1],
  ["Links between sentences", "বাক্যে বাক্যে যোগ", cohesion],
  ["Punctuation and spelling rules", "Punctuation ও লেখার নিয়ম", punctuation],
  ["Academic style", "Academic লেখার ধরন", style],
  ["Accuracy and exam editing", "শুদ্ধতা ও পরীক্ষায় যাচাই", editing]
];
export const grammarModules: GrammarModule[] = sources.map(([en, bn, source], i) => ({ number: i + 1, title: { en, bn }, lessons: parseLessons(source) }));
export const grammarLessons = grammarModules.flatMap(module => module.lessons);
