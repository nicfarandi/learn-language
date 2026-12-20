import type { ChoiceQuestion, Reading, ReadingQuestion, TextLine, TrueFalseQuestion } from '../content/types';

/**
 * Comprehension questions on a reading, and word counts for writing tasks. Pure: the card keeps the answers
 * in state and asks these functions what they mean.
 */

/** The learner's answer so far: an option for multiple choice; true/false, then the proving line, for the rest. */
export type QuestionAnswer = { choice?: string; truth?: boolean; line?: number };

export const isTrueFalse = (q: ReadingQuestion): q is TrueFalseQuestion => q.kind === 'truefalse';
export const isChoice = (q: ReadingQuestion): q is ChoiceQuestion => q.kind !== 'truefalse';

/** A true-or-false question waiting for the line that proves it. */
export function needsLine(q: ReadingQuestion, a: QuestionAnswer | undefined): boolean {
  return isTrueFalse(q) && a?.truth !== undefined && a.line === undefined;
}

export function isAnswered(q: ReadingQuestion, a: QuestionAnswer | undefined): boolean {
  if (!a) return false;
  return isTrueFalse(q) ? a.truth !== undefined && a.line !== undefined : a.choice !== undefined;
}

/**
 * Right only when fully answered. A true-or-false question needs both parts right, as in the DELF, where a
 * right "vrai/faux" earns nothing without the justification.
 */
export function isRight(q: ReadingQuestion, a: QuestionAnswer | undefined): boolean {
  if (!a || !isAnswered(q, a)) return false;
  return isTrueFalse(q) ? a.truth === q.answer && a.line === q.line : a.choice === q.answer;
}

export type ReadingScore = { right: number; answered: number; total: number; done: boolean };

export function readingScore(questions: readonly ReadingQuestion[], answers: readonly (QuestionAnswer | undefined)[]): ReadingScore {
  let right = 0;
  let answered = 0;
  questions.forEach((q, i) => {
    if (!isAnswered(q, answers[i])) return;
    answered++;
    if (isRight(q, answers[i])) right++;
  });
  return { right, answered, total: questions.length, done: questions.length > 0 && answered === questions.length };
}

/** Indexes of the questions answered and got wrong, in order. */
export function missedQuestions(questions: readonly ReadingQuestion[], answers: readonly (QuestionAnswer | undefined)[]): number[] {
  return questions.flatMap((q, i) => (isAnswered(q, answers[i]) && !isRight(q, answers[i]) ? [i] : []));
}

/** The right answer in words, for feedback and the review of misses. */
export function rightAnswer(q: ReadingQuestion, lines: readonly TextLine[]): { answer: string; proof?: string } {
  if (isTrueFalse(q)) return { answer: q.answer ? 'True' : 'False', proof: lines[q.line]?.fr };
  return { answer: q.answer };
}

/**
 * "Listen first": the text starts hidden only when listening is on and there are questions to answer from
 * the sound. With listening off the reading shows as before.
 */
export function startsHidden(reading: Reading, listening: boolean): boolean {
  return listening && (reading.questions?.length ?? 0) > 0 && reading.lines.some((l) => l.fr.trim().length > 0);
}

/** Lines that can prove a true-or-false answer: those with text (an empty line is a stanza break). */
export function canProve(lines: readonly TextLine[], index: number): boolean {
  return (lines[index]?.fr.trim().length ?? 0) > 0;
}

/**
 * Words the DELF way: everything between two spaces is one word ("c'est-à-dire" and "l'ai" count once, a
 * number in figures counts once). Punctuation standing alone, as before "?" or ":" in French, doesn't count.
 */
export function countWords(text: string): number {
  return text.split(/\s+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
}

export type WordCountState = 'short' | 'ok' | 'long';

export function wordCountState(count: number, min: number, max?: number): WordCountState {
  if (count < min) return 'short';
  if (max !== undefined && count > max) return 'long';
  return 'ok';
}
