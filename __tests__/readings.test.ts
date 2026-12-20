import { createTestDb } from './helpers/sqliteDb';
import { READINGS_SCHEMA } from '../src/db/readingsSchema';

const mockDb = createTestDb();
// A getter, because imports are hoisted above mockDb's definition.
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import { getReadingScore, getWriting, saveReadingScore, saveWriting } from '../src/services/readings';

beforeAll(() => mockDb.execAsync(READINGS_SCHEMA));

it('keeps the best and the last reading score', async () => {
  expect(await getReadingScore('u01-l1-r1')).toBeNull();
  await saveReadingScore('u01-l1-r1', 3, 4);
  await saveReadingScore('u01-l1-r1', 2, 4);
  expect(await getReadingScore('u01-l1-r1')).toMatchObject({ best_score: 3, last_score: 2, total: 4, attempts: 2 });
});

it('stores a writing task and replaces it on save', async () => {
  expect(await getWriting('u40-l5-wr1')).toBeNull();
  await saveWriting('u40-l5-wr1', { text: 'Bonjour', checked: [2, 0, 2] });
  expect(await getWriting('u40-l5-wr1')).toEqual({ text: 'Bonjour', checked: [0, 2] });
  await saveWriting('u40-l5-wr1', { text: 'Bonjour Léa', checked: [] });
  expect(await getWriting('u40-l5-wr1')).toEqual({ text: 'Bonjour Léa', checked: [] });
});

it('survives a damaged checklist', async () => {
  await mockDb.runAsync("INSERT INTO writing_answers (task_id, text, checked, updated_at) VALUES ('x', 'y', 'not json', 'now')");
  expect(await getWriting('x')).toEqual({ text: 'y', checked: [] });
});
