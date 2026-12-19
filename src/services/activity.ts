import { db } from '../db/client';
import { currentStreak, dayKey } from '../utils/streak';

export type Activity = { streak: number; totalXp: number; todayXp: number; practisedToday: boolean };

export async function getActivity(now: Date = new Date()): Promise<Activity> {
  const rows = await db.getAllAsync<{ day: string; xp: number }>('SELECT day, xp FROM activity_days');
  const today = rows.find((r) => r.day === dayKey(now));
  return {
    streak: currentStreak(rows.map((r) => r.day), now),
    totalXp: rows.reduce((sum, r) => sum + r.xp, 0),
    todayXp: today?.xp ?? 0,
    practisedToday: Boolean(today),
  };
}

export async function addActivity(xp: number, now: Date = new Date()): Promise<void> {
  await db.runAsync(
    `INSERT INTO activity_days (day, xp, lessons) VALUES (?, ?, 1)
     ON CONFLICT (day) DO UPDATE SET xp = xp + excluded.xp, lessons = lessons + 1`,
    dayKey(now), xp,
  );
}
