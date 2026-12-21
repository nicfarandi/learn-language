import { createTestDb } from './helpers/sqliteDb';
import { PROGRESS_SCHEMA } from '../src/db/progressSchema';

const mockDb = createTestDb();
// A getter, because imports are hoisted above mockDb's definition.
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import { saveLessonResult } from '../src/services/progress';
// eslint-disable-next-line import/first
import { clearReviewed, getKnownIds, getReviewIds, forgetKnown, markKnown, saveReadingMisses } from '../src/services/review';

beforeAll(() => mockDb.execAsync(PROGRESS_SCHEMA));

it('sends missed reading questions to Quick review, and takes them out once right', async () => {
  await saveReadingMisses('u40-l5-r1', 3, [0, 2]);
  expect((await getReviewIds()).sort()).toEqual(['u40-l5-r1-q1', 'u40-l5-r1-q3']);
  const rows = await mockDb.getAllAsync<{ lesson_id: string; kind: string }>('SELECT lesson_id, kind FROM mistakes');
  expect(rows.every((r) => r.lesson_id === 'u40-l5' && r.kind === 'question')).toBe(true);

  // A lesson run saves its own mistakes without clearing the reading's.
  await saveLessonResult('u40-l5', 9, 10, [{ itemId: 'u40-l5-g1', kind: 'gap' }]);
  expect((await getReviewIds()).sort()).toEqual(['u40-l5-g1', 'u40-l5-r1-q1', 'u40-l5-r1-q3']);
  await saveLessonResult('u40-l5', 10, 10, []);
  expect((await getReviewIds()).sort()).toEqual(['u40-l5-r1-q1', 'u40-l5-r1-q3']);

  // Trying the questions again: the third is right now, the second missed.
  await saveReadingMisses('u40-l5-r1', 3, [0, 1, 7]);
  expect((await getReviewIds()).sort()).toEqual(['u40-l5-r1-q1', 'u40-l5-r1-q2']);

  // Right in Quick review: gone.
  await clearReviewed(['u40-l5-r1-q1']);
  expect(await getReviewIds()).toEqual(['u40-l5-r1-q2']);
});

it('remembers gaps answered right, keeping the first time', async () => {
  await markKnown(['u10-l1-g1', 'u10-l1-g2', 'u10-l1-g1'], new Date('2026-01-01T00:00:00Z'));
  await markKnown(['u10-l1-g1'], new Date('2026-02-01T00:00:00Z'));
  expect(await getKnownIds()).toEqual(new Set(['u10-l1-g1', 'u10-l1-g2']));
  const row = await mockDb.getFirstAsync<{ first_right_at: string }>('SELECT first_right_at FROM known_items WHERE item_id = ?', 'u10-l1-g1');
  expect(row?.first_right_at).toBe('2026-01-01T00:00:00.000Z');
});

it('forgets a known gap missed again, so it goes back to multiple choice', async () => {
  await markKnown(['u11-l1-g1', 'u11-l1-g2']);
  await forgetKnown(['u11-l1-g1']);
  const known = await getKnownIds();
  expect(known.has('u11-l1-g1')).toBe(false);
  expect(known.has('u11-l1-g2')).toBe(true);
});
