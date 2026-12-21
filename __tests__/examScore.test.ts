import type { Exam, ExamPaper } from '../src/content/exam';
import type { Reading, Writing } from '../src/content/types';
import {
  examMinutes, examOutcome, examQuestionRight, formatClock, formatMinutes, formatScore, roundHalf, scoreChecklistPaper,
  scoreQuestionPaper, tallyQuestions, type PaperResult,
} from '../src/utils/exam';

const doc = (id: string): Reading => ({
  id, kind: 'article', title: 'T', source: 'Written for the course',
  lines: [{ fr: 'Il pleut.', en: 'It rains.' }, { fr: 'Paul reste chez lui.', en: 'Paul stays home.' }],
  questions: [
    { q: 'Weather?', options: ['rain', 'sun'], answer: 'rain' },
    { kind: 'truefalse', q: 'Paul goes out.', answer: false, line: 1 },
    { q: 'Who?', options: ['Paul', 'Marie', 'Léa'], answer: 'Paul' },
  ],
});
const task = (id: string, points: number): Writing => ({
  id, prompt: 'Write.', minWords: 10, model: 'Model.', checklist: Array.from({ length: points }, (_, i) => `point ${i}`),
});
const paper = (kind: ExamPaper['kind'], extra: Partial<ExamPaper> = {}): ExamPaper => ({
  id: `a2-p1`, kind, title: 'P', minutes: 25, maxScore: 25, intro: 'Go.', ...extra,
});

it('rounds to half points', () => {
  expect(roundHalf(16.66)).toBe(16.5);
  expect(roundHalf(16.8)).toBe(17);
  expect(roundHalf(8.25)).toBe(8.5);
});

it('scores a reading paper: true or false needs the proving line', () => {
  const p = paper('reading', { documents: [doc('a2-p2-d1'), doc('a2-p2-d2')] });
  const answers = [
    [{ choice: 'rain' }, { truth: false, line: 1 }, { choice: 'Paul' }],
    [{ choice: 'sun' }, { truth: false, line: 0 }, undefined],
  ];
  expect(tallyQuestions(p, answers)).toEqual({ right: 3, answered: 5, total: 6 });
  // 3 of 6 right → half of 25 = 12.5
  expect(scoreQuestionPaper(p, answers)).toEqual({ paperId: 'a2-p1', kind: 'reading', score: 12.5, maxScore: 25, selfEstimate: false });
});

it('scores a listening paper: true or false alone counts, since the text is hidden', () => {
  const p = paper('listening', { documents: [doc('a2-p1-d1')] });
  const q = doc('x').questions![1];
  expect(examQuestionRight('listening', q, { truth: false })).toBe(true);
  expect(examQuestionRight('reading', q, { truth: false })).toBe(false);
  expect(scoreQuestionPaper(p, [[{ choice: 'rain' }, { truth: false }, { choice: 'Léa' }]]).score).toBe(16.5);
  expect(scoreQuestionPaper(p, []).score).toBe(0);
  expect(scoreQuestionPaper(paper('listening', { documents: [] }), []).score).toBe(0);
});

it('scores writing and speaking from the ticked checklist, as a self-estimate', () => {
  const p = paper('writing', { tasks: [task('a2-p3-t1', 4), task('a2-p3-t2', 6)] });
  // 3 + 4 ticks of 10 points → 7/10 of 25 = 17.5; repeats and out-of-range ticks don't count
  const r = scoreChecklistPaper(p, [[0, 1, 2, 2, 9], [0, 1, 2, 3]]);
  expect(r).toEqual({ paperId: 'a2-p1', kind: 'writing', score: 17.5, maxScore: 25, selfEstimate: true });
  expect(scoreChecklistPaper(p, []).score).toBe(0);
  expect(scoreChecklistPaper(paper('speaking', { tasks: [task('t', 3)], maxScore: 50 }), [[0, 1, 2]]).score).toBe(50);
});

const exam: Exam = {
  id: 'a2', level: 'A2', title: 'DELF A2', summary: 'Pass with 50.', passMark: 50, minPerPaper: 5,
  papers: (['listening', 'reading', 'writing', 'speaking'] as const).map((kind, i) => paper(kind, { id: `a2-p${i + 1}`, minutes: [25, 30, 45, 8][i] })),
};
const results = (scores: number[]): PaperResult[] =>
  scores.map((score, i) => ({ paperId: `a2-p${i + 1}`, kind: exam.papers[i].kind, score, maxScore: 25, selfEstimate: i > 1 }));

it('passes with 50 of 100 and at least 5 in every paper', () => {
  expect(examOutcome(exam, results([12.5, 12.5, 12.5, 12.5]))).toEqual({ total: 50, maxScore: 100, passed: true, belowMinimum: [], missing: [] });
  expect(examOutcome(exam, results([12.5, 12.5, 12.5, 12])).passed).toBe(false);
});

it('fails with a paper under the minimum, however high the total', () => {
  const o = examOutcome(exam, results([25, 25, 25, 4.5]));
  expect(o.total).toBe(79.5);
  expect(o.passed).toBe(false);
  expect(o.belowMinimum).toEqual(['a2-p4']);
});

it('is not passed while a paper is missing', () => {
  const o = examOutcome(exam, results([25, 25, 25]));
  expect(o.missing).toEqual(['a2-p4']);
  expect(o.passed).toBe(false);
});

it('formats the clock, lengths and scores', () => {
  expect(formatClock(0)).toBe('0:00');
  expect(formatClock(-3)).toBe('0:00');
  expect(formatClock(65.2)).toBe('1:06');
  expect(formatClock(25 * 60)).toBe('25:00');
  expect(formatClock(3600 + 5 * 60 + 9)).toBe('1:05:09');
  expect(formatMinutes(25)).toBe('25 min');
  expect(formatMinutes(60)).toBe('1 h');
  expect(formatMinutes(100)).toBe('1 h 40 min');
  expect(formatScore(12.5)).toBe('12.5');
  expect(formatScore(20)).toBe('20');
  expect(examMinutes(exam)).toBe(108);
});
