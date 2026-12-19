/** Local calendar day as "YYYY-MM-DD". */
export function dayKey(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Days in a row with at least one lesson, ending today, or yesterday (a streak isn't lost until a whole day
 * passes without practice).
 */
export function currentStreak(days: readonly string[], today: Date): number {
  const set = new Set(days);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!set.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(cursor))) {
    n++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return n;
}

/** XP for a finished lesson: 10 for finishing, 1 per right answer, 5 more for a perfect run. */
export function lessonXp(score: number, total: number): number {
  return 10 + score + (total > 0 && score === total ? 5 : 0);
}
