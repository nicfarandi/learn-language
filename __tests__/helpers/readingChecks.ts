import type { Reading, ReadingQuestion, TextLine, Writing } from '../../src/content/types';
import { countWords } from '../../src/utils/reading';

/**
 * Checks shared by the content tests: a reading and its questions, and a writing task. The same rules as
 * the unit checks in content.test.ts.
 */

export const nonEmpty = (s: unknown) => typeof s === 'string' && s.trim().length > 0;

export const READING_KINDS = ['story', 'dialogue', 'poem', 'song', 'letter', 'article', 'culture'];

/** A multiple-choice or true-or-false question on `lines`. */
export function checkQuestion(q: ReadingQuestion, lines: readonly TextLine[]) {
  expect(nonEmpty(q.q)).toBe(true);
  if (q.kind === 'truefalse') {
    // True or false, and the line that proves it: a real line of this reading, with text.
    expect(typeof q.answer).toBe('boolean');
    expect(Number.isInteger(q.line)).toBe(true);
    expect(nonEmpty(lines[q.line]?.fr)).toBe(true);
  } else {
    expect([undefined, 'choice']).toContain(q.kind);
    expect(q.options).toContain(q.answer);
    expect(new Set(q.options).size).toBe(q.options.length);
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(q.options.length).toBeLessThanOrEqual(4);
  }
}

/** A reading: kind, title, source, lines with English, speakers in a dialogue, and its questions. */
export function checkReading(r: Reading, minLines = 4) {
  expect(READING_KINDS).toContain(r.kind);
  expect(nonEmpty(r.title) && nonEmpty(r.source)).toBe(true);
  expect(r.lines.filter((l) => nonEmpty(l.fr)).length).toBeGreaterThanOrEqual(minLines);
  for (const l of r.lines) if (nonEmpty(l.fr)) expect(nonEmpty(l.en)).toBe(true);
  if (r.kind === 'dialogue') expect(r.lines.filter((l) => nonEmpty(l.fr)).every((l) => nonEmpty(l.who))).toBe(true);
  for (const q of r.questions ?? []) checkQuestion(q, r.lines);
}

/** A writing task: prompt, model, checklist; with `lengths`, the model keeps to the length asked for (±10 %). */
export function checkWriting(w: Writing, lengths = true) {
  expect(nonEmpty(w.prompt) && nonEmpty(w.model)).toBe(true);
  expect(Number.isInteger(w.minWords) && w.minWords >= 0).toBe(true);
  if (w.maxWords !== undefined) expect(w.maxWords).toBeGreaterThanOrEqual(w.minWords);
  if (lengths) {
    expect(countWords(w.model)).toBeGreaterThanOrEqual(Math.floor(w.minWords * 0.9));
    if (w.maxWords !== undefined) expect(countWords(w.model)).toBeLessThanOrEqual(Math.ceil(w.maxWords * 1.1));
  }
  expect(w.checklist.length).toBeGreaterThanOrEqual(2);
  for (const c of w.checklist) expect(nonEmpty(c)).toBe(true);
}
