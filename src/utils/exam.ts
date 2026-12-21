import type { Exam, ExamPaper, ExamPaperKind } from '../content/exam';
import type { ReadingQuestion } from '../content/types';
import { isAnswered, isRight, isTrueFalse, type QuestionAnswer } from './reading';

/**
 * Practice exams (DELF/DALF): scoring a paper, the overall result by the real rules, and the clock. Pure: the
 * exam screen keeps the answers in state and asks these functions what they mean.
 */

/** How often a listening document may be played: twice, as in the DELF and DALF (some documents once). */
export const MAX_PLAYS = 2;

export const PAPER_LABEL: Record<ExamPaperKind, string> = {
  listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking',
};

/** Marks are given in half points, as on the DELF/DALF grids. */
export function roundHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

/** Answers to a listening or reading paper: one list per document, one entry per question. */
export type PaperAnswers = (QuestionAnswer | undefined)[][];

/** A paper's mark. `selfEstimate`: writing and speaking, marked by the learner from the checklist. */
export type PaperResult = { paperId: string; kind: ExamPaperKind; score: number; maxScore: number; selfEstimate: boolean };

export const isQuestionPaper = (paper: ExamPaper): boolean => paper.kind === 'listening' || paper.kind === 'reading';

/**
 * A question right in the exam. In reading, a true-or-false answer needs the line that proves it (as
 * `isRight`). In listening the text is hidden, so there is no line to point at: true or false alone counts.
 */
export function examQuestionRight(kind: ExamPaperKind, q: ReadingQuestion, a: QuestionAnswer | undefined): boolean {
  if (kind === 'listening' && isTrueFalse(q)) return a?.truth !== undefined && a.truth === q.answer;
  return isRight(q, a);
}

/** Answered enough to count: in listening a true-or-false answer needs no line. */
export function examQuestionAnswered(kind: ExamPaperKind, q: ReadingQuestion, a: QuestionAnswer | undefined): boolean {
  if (kind === 'listening' && isTrueFalse(q)) return a?.truth !== undefined;
  return isAnswered(q, a);
}

export type QuestionTally = { right: number; answered: number; total: number };

export function tallyQuestions(paper: ExamPaper, answers: PaperAnswers): QuestionTally {
  let right = 0;
  let answered = 0;
  let total = 0;
  (paper.documents ?? []).forEach((doc, d) => {
    (doc.questions ?? []).forEach((q, i) => {
      total++;
      const a = answers[d]?.[i];
      if (examQuestionAnswered(paper.kind, q, a)) answered++;
      if (examQuestionRight(paper.kind, q, a)) right++;
    });
  });
  return { right, answered, total };
}

/** A listening or reading paper: share of questions right, scaled to the paper's marks, in half points. */
export function scoreQuestionPaper(paper: ExamPaper, answers: PaperAnswers): PaperResult {
  const { right, total } = tallyQuestions(paper, answers);
  const score = total > 0 ? roundHalf((right / total) * paper.maxScore) : 0;
  return { paperId: paper.id, kind: paper.kind, score, maxScore: paper.maxScore, selfEstimate: false };
}

/**
 * A writing or speaking paper, marked by the learner: the share of checklist points ticked across all its
 * tasks, scaled to the paper's marks, in half points. Only a self-estimate: a real examiner marks harder.
 * `ticked[t]` holds the indexes ticked in task t's checklist.
 */
export function scoreChecklistPaper(paper: ExamPaper, ticked: readonly (readonly number[] | undefined)[]): PaperResult {
  const tasks = paper.tasks ?? [];
  const points = tasks.reduce((n, t) => n + t.checklist.length, 0);
  const got = tasks.reduce((n, t, i) => n + new Set((ticked[i] ?? []).filter((c) => c >= 0 && c < t.checklist.length)).size, 0);
  const score = points > 0 ? roundHalf((got / points) * paper.maxScore) : 0;
  return { paperId: paper.id, kind: paper.kind, score, maxScore: paper.maxScore, selfEstimate: true };
}

export type ExamOutcome = {
  total: number;
  maxScore: number;
  /** Every paper taken, the total at least the pass mark and no paper under the minimum. */
  passed: boolean;
  /** Ids of papers under the minimum per paper (an eliminating mark in the real exam). */
  belowMinimum: string[];
  /** Ids of papers not taken yet. */
  missing: string[];
};

/** The overall result by the real rules: pass with total ≥ passMark and every paper ≥ minPerPaper. */
export function examOutcome(exam: Exam, results: readonly PaperResult[]): ExamOutcome {
  const byId = new Map(results.map((r) => [r.paperId, r]));
  const missing = exam.papers.filter((p) => !byId.has(p.id)).map((p) => p.id);
  const taken = exam.papers.flatMap((p) => byId.get(p.id) ?? []);
  const total = roundHalf(taken.reduce((n, r) => n + r.score, 0));
  const maxScore = exam.papers.reduce((n, p) => n + p.maxScore, 0);
  const belowMinimum = taken.filter((r) => r.score < exam.minPerPaper).map((r) => r.paperId);
  const passed = missing.length === 0 && belowMinimum.length === 0 && total >= exam.passMark;
  return { total, maxScore, passed, belowMinimum, missing };
}

/** "1:05:09" or "4:09": a countdown's time left. */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}

/** "1 h 40 min", "25 min": an exam's or paper's length. */
export function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

/** A score with its half point: "12.5", "20". */
export function formatScore(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** The whole exam's time with the examiner and at the desk, not counting speaking preparation. */
export function examMinutes(exam: Exam): number {
  return exam.papers.reduce((n, p) => n + p.minutes, 0);
}
