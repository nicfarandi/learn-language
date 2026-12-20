import { db } from '../db/client';
import { currentStreak, dayKey } from '../utils/streak';

export type Activity = { streak: number; totalXp: number; todayXp: number; practisedToday: boolean; todayMinutes: number; totalMinutes: number };

/** The daily goal, in minutes, shown as a ring on the Today screen: 5 until the learner picks another. */
export const DAILY_GOAL_MINUTES = 5;
export const GOAL_CHOICES = [5, 10, 15, 20] as const;

/** "When will you practise?": a plan said in advance helps people follow through (Gollwitzer & Sheeran 2006). */
export const PRACTICE_TIMES = ['After breakfast', 'At lunch', 'On the way home', 'After dinner', 'Before bed'] as const;

export type DailyPlan = { goal: number; time: string | null };

export async function getDailyPlan(): Promise<DailyPlan> {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    "SELECT key, value FROM settings WHERE key IN ('daily.goal', 'daily.time')");
  const get = (k: string) => rows.find((r) => r.key === k)?.value;
  const goal = Number(get('daily.goal'));
  const time = get('daily.time');
  return {
    goal: (GOAL_CHOICES as readonly number[]).includes(goal) ? goal : DAILY_GOAL_MINUTES,
    time: time && (PRACTICE_TIMES as readonly string[]).includes(time) ? time : null,
  };
}

export async function setDailyGoal(minutes: number): Promise<void> {
  await saveSetting('daily.goal', String(minutes));
}

/** Null clears the planned time. */
export async function setPracticeTime(time: string | null): Promise<void> {
  if (time === null) await db.runAsync("DELETE FROM settings WHERE key = 'daily.time'");
  else await saveSetting('daily.time', time);
}

const saveSetting = (key: string, value: string) => db.runAsync(
  'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value', key, value);

/** Days with practice, for the week strip and the streak postcards. */
export async function getPracticeDays(): Promise<string[]> {
  const rows = await db.getAllAsync<{ day: string }>('SELECT day FROM activity_days ORDER BY day');
  return rows.map((r) => r.day);
}

export async function getActivity(now: Date = new Date()): Promise<Activity> {
  const rows = await db.getAllAsync<{ day: string; xp: number; minutes: number }>('SELECT day, xp, minutes FROM activity_days');
  const today = rows.find((r) => r.day === dayKey(now));
  return {
    streak: currentStreak(rows.map((r) => r.day), now),
    totalXp: rows.reduce((sum, r) => sum + r.xp, 0),
    todayXp: today?.xp ?? 0,
    practisedToday: Boolean(today),
    todayMinutes: today?.minutes ?? 0,
    totalMinutes: rows.reduce((sum, r) => sum + r.minutes, 0),
  };
}

export async function addActivity(xp: number, minutes = 0, now: Date = new Date()): Promise<void> {
  await db.runAsync(
    `INSERT INTO activity_days (day, xp, lessons, minutes) VALUES (?, ?, 1, ?)
     ON CONFLICT (day) DO UPDATE SET xp = xp + excluded.xp, lessons = lessons + 1, minutes = minutes + excluded.minutes`,
    dayKey(now), xp, minutes,
  );
}
