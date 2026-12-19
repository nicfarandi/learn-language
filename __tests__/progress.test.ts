import { createTestDb } from './helpers/sqliteDb';
import { PROGRESS_SCHEMA } from '../src/db/progressSchema';

const mockDb = createTestDb();
// A getter, because imports are hoisted above mockDb's definition.
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import { getAllProgress, saveLessonResult } from '../src/services/progress';

beforeAll(() => mockDb.execAsync(PROGRESS_SCHEMA));

it('keeps the best score and the latest mistakes', async () => {
  await saveLessonResult('u01-l1', 7, 10, [{ itemId: 'w1', kind: 'pick' }, { itemId: 'w2', kind: 'type' }]);
  await saveLessonResult('u01-l1', 5, 10, [{ itemId: 'w3', kind: 'gap' }]);
  const p = (await getAllProgress())['u01-l1'];
  expect(p).toMatchObject({ best_score: 7, last_score: 5, total: 10, attempts: 2 });
  const mistakes = await mockDb.getAllAsync<{ item_id: string }>('SELECT item_id FROM mistakes');
  expect(mistakes.map((m) => m.item_id)).toEqual(['w3']);
});

it('lists items to review once, and clears the ones put right', async () => {
  const { getReviewIds, clearReviewed } = jest.requireActual('../src/services/review') as typeof import('../src/services/review');
  const { reviewItems } = jest.requireActual('../src/utils/review') as typeof import('../src/utils/review');
  const { LESSONS } = jest.requireActual('../content/fr') as typeof import('../content/fr');
  const lesson = LESSONS[5].lesson;
  await saveLessonResult('x-1', 1, 2, [{ itemId: lesson.words[0].id, kind: 'pick' }, { itemId: lesson.gaps[0]?.id ?? 'none', kind: 'gap' }]);
  const ids = await getReviewIds();
  expect(ids).toContain(lesson.words[0].id);
  const items = reviewItems([lesson], ids);
  expect(items.words.map((w) => w.id)).toEqual([lesson.words[0].id]);
  await clearReviewed([lesson.words[0].id]);
  expect(await getReviewIds()).not.toContain(lesson.words[0].id);
});
