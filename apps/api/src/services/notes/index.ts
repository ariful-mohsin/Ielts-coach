import introduction from "./00-introduction.js";
import listening from "./01-listening.js";
import reading from "./02-reading.js";
import writing from "./03-writing.js";
import speaking from "./04-speaking.js";
import grammar from "./05-grammar.js";
import vocabulary from "./06-vocabulary.js";
import pronunciation from "./07-pronunciation.js";
import strategy from "./08-test-strategy.js";
import afterTheTest from "./09-after-the-test.js";
import mockTests from "./10-mock-tests.js";
import { parseNotes, type NoteTopic } from "./parse.js";
import { addedVideos } from "../library-added.js";
import { videoTopics } from "./video-topics.js";

type ModuleNotes = { level: "Beginner" | "Intermediate"; subtitle: string; topics: NoteTopic[] };
const notes = (source: string, number: number, level: ModuleNotes["level"], subtitle: string): ModuleNotes =>
  ({ level, subtitle, topics: parseNotes(source, number, level) });

export const moduleNotes: Record<string, ModuleNotes> = {
  "00-introduction": notes(introduction, 0, "Beginner", "পরীক্ষা চেনা, লক্ষ্য ঠিক করা ও প্রস্তুতি শুরু"),
  "01-listening": notes(listening, 1, "Beginner", "প্রতিটি প্রশ্নের ধরন, ফাঁদ চেনা ও বানান"),
  "02-reading": notes(reading, 2, "Beginner", "দ্রুত খোঁজা, অর্থ মেলানো ও সময় বাঁচানো"),
  "03-writing": notes(writing, 3, "Intermediate", "Task 1 ও Task 2, plan থেকে শেষ যাচাই"),
  "04-speaking": notes(speaking, 4, "Intermediate", "তিনটি part-এ স্বাভাবিক ও গোছানো উত্তর"),
  "05-grammar": notes(grammar, 5, "Beginner", "যে grammar সবচেয়ে বেশি নম্বর বাঁচায়"),
  "06-vocabulary": notes(vocabulary, 6, "Intermediate", "শব্দ শেখা, মনে রাখা ও ঠিকভাবে ব্যবহার"),
  "07-pronunciation": notes(pronunciation, 7, "Intermediate", "ধ্বনি, জোর ও সুর, যাতে সবাই বোঝে"),
  "08-test-strategy": notes(strategy, 8, "Intermediate", "Mock, সময়, computer ও পরীক্ষার দিন"),
  "09-after-the-test": notes(afterTheTest, 9, "Beginner", "Result বোঝা, re-mark, retake ও score পাঠানো"),
  "10-mock-tests": notes(mockTests, 10, "Intermediate", "চারটি skill-এ practice ও ভুল থেকে শেখা")
};

/** The note topic of a video, such as "1.5", or an empty string when it has none. */
export function topicOf(slug: string, videoId: string): string {
  const entry = Object.entries(videoTopics[slug] ?? {}).find(([, ids]) => ids.split(" ").includes(videoId));
  if (entry) return `${Number(slug.slice(0, 2))}.${entry[0]}`;
  return addedVideos.find(added => added.id === videoId && Number(added.topic.split(".")[0]) === Number(slug.slice(0, 2)))?.topic ?? "";
}
