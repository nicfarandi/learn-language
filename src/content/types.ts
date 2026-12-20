/**
 * Shape of a course unit file: content/fr/uNN.json.
 * Written by the content-writer agent, checked by __tests__/content.test.ts.
 *
 * Ids: unit "u01" (from 100: "u100"), lesson "u01-l1", and inside a lesson short ids unique across the whole
 * course, prefixed with the lesson id: word "u01-l1-w1", note "u01-l1-n1", sentence "u01-l1-s1",
 * gap "u01-l1-g1", visual "u01-l1-v1", reading "u01-l1-r1",
 * writing task "u01-l1-wr1".
 */

export type Example = { fr: string; en: string };

/** A rule card shown in the Learn phase, and the "why" shown on a wrong answer. */
export type Note = {
  id: string;
  title: string;
  /** Plain English, 2–5 short sentences. May use **bold** and *italic*. */
  body: string;
  /** 2–3 examples. */
  examples: Example[];
  /** Optional deeper detail (exceptions, full tables), shown collapsed. */
  more?: string;
};

export type Word = {
  id: string;
  /** French, with article for nouns ("le pain"), feminine as "content(e)" only when both forms are taught. */
  fr: string;
  en: string;
  /** Short pronunciation or usage tip. */
  tip?: string;
};

export type Sentence = {
  id: string;
  fr: string;
  en: string;
  /** Id of the Note that explains it, if any. */
  note?: string;
};

/** Fill-the-gap: `prompt` contains exactly one "___". */
export type Gap = {
  id: string;
  prompt: string;
  /** English meaning of the full sentence, or a context hint ("It's 9 pm."). */
  en: string;
  answer: string;
  /** 2–4 options, including the answer. */
  options: string[];
  /** Id of the Note that explains the answer. */
  why: string;
};

/** One line of a reading. `who` names the speaker in a dialogue; an empty `fr` marks a stanza break. */
export type TextLine = { fr: string; en: string; who?: string };

/**
 * A comprehension question on a reading (in English up to B1, in French from B2). Either multiple choice
 * (2–4 options, one of them the answer; `kind` may be left out), or true or false with the line that proves
 * it, as in the DELF "vrai ou faux, justifiez" items.
 */
export type ReadingQuestion = ChoiceQuestion | TrueFalseQuestion;
export type ChoiceQuestion = { kind?: 'choice'; q: string; options: string[]; answer: string };
/** `line`: index in the reading's `lines` of the (non-empty) line that proves the answer. */
export type TrueFalseQuestion = { kind: 'truefalse'; q: string; answer: boolean; line: number };

/**
 * Something to read, hear or sing rather than drill: shown in the Learn phase after the rule cards. Every
 * piece is written for the course or in the public domain (see planning/OUTLINE.md, copyright rule).
 */
export type Reading = {
  id: string;
  kind: 'story' | 'dialogue' | 'poem' | 'song' | 'letter' | 'article' | 'culture';
  title: string;
  /** "Written for the course", or the author and year of a public-domain piece ("Paul Verlaine, 1874"). */
  source: string;
  /** One or two sentences of English context before the text. */
  intro?: string;
  lines: TextLine[];
  questions?: ReadingQuestion[];
};

/** A picture of an idea, drawn from data: a timeline, a table, a scale or a bar chart. */
export type Visual = { id: string; title: string; caption?: string } & (
  | { kind: 'timeline'; points: { label: string; fr: string; en: string }[] }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'scale'; from: string; to: string; items: { fr: string; en: string }[] }
  | { kind: 'bars'; unit?: string; items: { label: string; value: number }[] }
);

export type Lesson = {
  id: string;
  title: string;
  /** One line: what you can do after this lesson. */
  goal: string;
  notes: Note[];
  words: Word[];
  sentences: Sentence[];
  gaps: Gap[];
  /** Pictures of the lesson's idea, shown after the rule cards. */
  visuals?: Visual[];
  /** Stories, dialogues, poems, songs, letters, articles and culture notes, shown last in the Learn phase. */
  readings?: Reading[];
  /** A short free-writing task, shown at the end of the Learn phase and marked by the learner. */
  writing?: Writing;
};

/**
 * A free-writing task (DELF/DALF production écrite), self-marked: the learner writes, then compares with the
 * model answer and ticks the checklist. Id prefixed with the lesson id: "u40-l5-wr1".
 */
export type Writing = {
  id: string;
  /** What to write: in English up to B2, in French from C1. */
  prompt: string;
  /** Word count asked for, counted the DELF way (see `countWords` in src/utils/reading.ts). */
  minWords: number;
  maxWords?: number;
  /** A model answer in French. */
  model: string;
  /** Points to check, taken from the DELF/DALF marking grid ("I greeted and signed off", …). */
  checklist: string[];
};

export type Unit = {
  id: string;
  number: number;
  title: string;
  /** One or two sentences shown on the unit card. */
  summary: string;
  /** 3–4 "I can…" statements. */
  canDo: string[];
  lessons: Lesson[];
};
