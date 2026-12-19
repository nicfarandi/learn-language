import { createTestDb } from './helpers/sqliteDb';
import { ACTIVITY_SCHEMA } from '../src/db/activitySchema';
import { currentStreak, lessonXp } from '../src/utils/streak';

const mockDb = createTestDb();
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import { addActivity, getActivity } from '../src/services/activity';
// eslint-disable-next-line import/first
import { currentPrefs, loadPrefs, setPref } from '../src/services/settings';

beforeAll(() => mockDb.execAsync(ACTIVITY_SCHEMA + 'CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);'));

it('counts a streak ending today or yesterday, not older', () => {
  const today = new Date(2026, 11, 19, 9);
  expect(currentStreak(['2026-12-17', '2026-12-18', '2026-12-19'], today)).toBe(3);
  expect(currentStreak(['2026-12-17', '2026-12-18'], today)).toBe(2);
  expect(currentStreak(['2026-12-16'], today)).toBe(0);
  expect(currentStreak(['2026-11-30', '2026-12-01'], new Date(2026, 11, 1))).toBe(2);
});

it('gives a bonus for a perfect lesson', () => {
  expect(lessonXp(10, 10)).toBe(25);
  expect(lessonXp(7, 10)).toBe(17);
});

it('adds up XP per day', async () => {
  const day1 = new Date(2026, 11, 18, 20);
  const day2 = new Date(2026, 11, 19, 8);
  await addActivity(15, 3, day1);
  await addActivity(20, 4, day2);
  await addActivity(12, 2, day2);
  expect(await getActivity(day2)).toEqual({ streak: 2, totalXp: 47, todayXp: 32, practisedToday: true, todayMinutes: 6, totalMinutes: 9 });
});

it('remembers settings', async () => {
  expect((await loadPrefs()).soundEffects).toBe(true);
  await setPref('soundEffects', false);
  expect(currentPrefs().soundEffects).toBe(false);
  expect((await loadPrefs()).soundEffects).toBe(false);
});
