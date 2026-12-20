/** Local calendar day as "YYYY-MM-DD". */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const DAY_MS = 86400000;
/** Whole days from a to b (b later), counted on calendar days so clock changes don't matter. */
const daysBetween = (a: Date, b: Date) =>
  Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY_MS);

/** Rest days are at least this many days apart: one a week. */
export const REST_EVERY = 7;

export type StreakRun = { days: number; restDays: string[] };

/**
 * The run of practice ending on `end` (or the day before, when `end` itself has no practice yet: a day isn't
 * missed until it's over). Practice days count; a missed day is a rest day that keeps the run going, as long
 * as rest days are a week apart. A run never starts or ends on a rest day.
 */
function runEndingAt(set: ReadonlySet<string>, end: Date, allowTodayGap: boolean): StreakRun {
  const cursor = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  if (allowTodayGap && !set.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let days = 0;
  const rests: Date[] = [];
  let pending: Date | null = null;
  // Walk back until two misses fall within the same week, or a miss comes before any practice.
  for (let guard = 0; guard < 4000; guard++) {
    if (set.has(dayKey(cursor))) {
      days++;
      if (pending) { rests.push(pending); pending = null; }
    } else {
      if (pending) break;
      const lastRest = rests[rests.length - 1];
      if (lastRest && daysBetween(cursor, lastRest) < REST_EVERY) break;
      // A rest only counts once practice is found before it.
      pending = new Date(cursor);
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return { days, restDays: rests.map(dayKey).sort() };
}

/**
 * Days practised in a row, ending today or yesterday. One missed day a week is a rest day and doesn't break
 * the streak (habits survive a missed day: Lally et al. 2009).
 */
export function currentStreak(days: readonly string[], today: Date): number {
  return currentRun(days, today).days;
}

export function currentRun(days: readonly string[], today: Date): StreakRun {
  return runEndingAt(new Set(days), today, true);
}

/** The longest streak ever, with the same rest-day rule: for the 7, 30 and 100 day postcards. */
export function longestStreak(days: readonly string[]): number {
  const set = new Set(days);
  let best = 0;
  for (const d of days) {
    const [y, m, dd] = d.split('-').map(Number);
    // Only the last day of a run of practice can end the longest run.
    if (set.has(dayKey(new Date(y, m - 1, dd + 1)))) continue;
    best = Math.max(best, runEndingAt(set, new Date(y, m - 1, dd), false).days);
  }
  return best;
}

export const STREAK_POSTCARDS = [7, 30, 100] as const;

export type WeekDay = { key: string; label: string; state: 'done' | 'rest' | 'missed' | 'today' | 'later' };

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** This week, Monday to Sunday: which days had practice, which were rest days, which are still to come. */
export function weekStrip(days: readonly string[], today: Date): WeekDay[] {
  const set = new Set(days);
  const rest = new Set(currentRun(days, today).restDays);
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7));
  const todayKey = dayKey(today);
  return LETTERS.map((label, i) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    const key = dayKey(d);
    const state: WeekDay['state'] = set.has(key) ? 'done'
      : key === todayKey ? 'today'
        : key > todayKey ? 'later'
          : rest.has(key) ? 'rest' : 'missed';
    return { key, label, state };
  });
}

/** XP for a finished lesson: 10 for finishing, 1 per right answer, 5 more for a perfect run. */
export function lessonXp(score: number, total: number): number {
  return 10 + score + (total > 0 && score === total ? 5 : 0);
}
