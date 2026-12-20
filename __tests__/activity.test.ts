import { createTestDb } from './helpers/sqliteDb';
import { ACTIVITY_SCHEMA } from '../src/db/activitySchema';
import { currentRun, currentStreak, lessonXp, longestStreak, weekStrip } from '../src/utils/streak';

const mockDb = createTestDb();
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import { addActivity, getActivity, getDailyPlan, setDailyGoal, setPracticeTime } from '../src/services/activity';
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

describe('streak with rest days', () => {
  // 2026-12-21 is a Monday.
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `2026-12-${String(from + i).padStart(2, '0')}`);

  it('lets one missed day a week rest without breaking the streak', () => {
    const days = [...range(1, 9), ...range(11, 19)];
    expect(currentStreak(days, new Date(2026, 11, 19, 9))).toBe(18);
    expect(currentRun(days, new Date(2026, 11, 19, 9)).restDays).toEqual(['2026-12-10']);
  });

  it('breaks on a second missed day within the week', () => {
    const days = [...range(1, 9), ...range(11, 14), ...range(16, 19)];
    // Misses on the 10th and 15th: the 15th rests, the 10th ends the run.
    expect(currentRun(days, new Date(2026, 11, 19, 9))).toEqual({ days: 8, restDays: ['2026-12-15'] });
    // Two missed days in a row.
    expect(currentStreak([...range(1, 9), ...range(12, 19)], new Date(2026, 11, 19, 9))).toBe(8);
  });

  it('keeps the streak over yesterday as a rest day, until today ends too', () => {
    const days = range(10, 17);
    expect(currentStreak(days, new Date(2026, 11, 19, 9))).toBe(8);
    expect(currentStreak(days, new Date(2026, 11, 20, 9))).toBe(0);
  });

  it('finds the longest run ever', () => {
    expect(longestStreak([...range(1, 7), ...range(9, 12), '2026-12-20'])).toBe(11);
    expect(longestStreak([])).toBe(0);
  });

  it('shows this week, Monday to Sunday', () => {
    const strip = weekStrip(['2026-12-21', '2026-12-23', '2026-12-24'], new Date(2026, 11, 25, 9));
    expect(strip.map((d) => d.state)).toEqual(['done', 'rest', 'done', 'done', 'today', 'later', 'later']);
    expect(strip[0].key).toBe('2026-12-21');
    expect(strip.map((d) => d.label).join('')).toBe('MTWTFSS');
  });

  it('remembers the daily goal and practice time', async () => {
    expect(await getDailyPlan()).toEqual({ goal: 5, time: null });
    await setDailyGoal(15);
    await setPracticeTime('Before bed');
    expect(await getDailyPlan()).toEqual({ goal: 15, time: 'Before bed' });
    await setPracticeTime(null);
    expect((await getDailyPlan()).time).toBeNull();
  });
});
