import { createTestDb } from './helpers/sqliteDb';
import { EXAMS_SCHEMA, EXAMS_TABLES } from '../src/db/examsSchema';
import type { PaperResult } from '../src/utils/exam';

const mockDb = createTestDb();
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import { getExamAttempts, getExamSummaries, saveExamResult } from '../src/services/exams';

beforeAll(() => mockDb.execAsync(EXAMS_SCHEMA));

const papers = (scores: number[]): PaperResult[] => scores.map((score, i) => ({
  paperId: `b1-p${i + 1}`, kind: (['listening', 'reading', 'writing', 'speaking'] as const)[i], score, maxScore: 25, selfEstimate: i > 1,
}));

it('lists the exam table for backup', () => {
  expect(EXAMS_TABLES).toEqual(['exam_results']);
});

it('keeps the best full exam, and counts papers practised alone', async () => {
  expect(await getExamSummaries()).toEqual({});
  await saveExamResult('b1', { papers: papers([10, 10, 10, 4]), total: 34, maxScore: 100, passed: false, complete: true }, new Date('2026-12-01'));
  await saveExamResult('b1', { papers: papers([15, 15, 12.5, 12.5]), total: 55, maxScore: 100, passed: true, complete: true }, new Date('2026-12-02'));
  // A paper practised alone: its score is not an exam total and never a pass.
  await saveExamResult('b1', { papers: papers([24]), total: 24, maxScore: 25, passed: true, complete: false }, new Date('2026-12-03'));
  await saveExamResult('c1', { papers: papers([20]), total: 20, maxScore: 25, passed: false, complete: false });

  const all = await getExamSummaries();
  expect(all.b1).toEqual({ bestTotal: 55, maxScore: 100, passed: true, attempts: 2, practised: 1 });
  expect(all.c1).toEqual({ bestTotal: null, maxScore: null, passed: false, attempts: 0, practised: 1 });

  const attempts = await getExamAttempts('b1');
  expect(attempts.map((a) => a.total)).toEqual([24, 55, 34]);
  expect(attempts[0]).toMatchObject({ complete: false, passed: false, maxScore: 25 });
  expect(attempts[1].papers[2]).toEqual({ paperId: 'b1-p3', kind: 'writing', score: 12.5, maxScore: 25, selfEstimate: true });
});
