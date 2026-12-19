import { db } from '../db/client';
import { currentStreak, dayKey } from '../utils/streak';

export type Activity = { streak: number; totalXp: number; todayXp: number; practisedToday: boolean; todayMinutes: number; totalMinutes: number };

/** The daily goal, in minutes, shown as a ring on the Today screen. */
export const DAILY_GOAL_MINUTES = 5;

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
