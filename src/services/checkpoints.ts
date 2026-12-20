import { db } from '../db/client';
import { LEVEL_UNITS, type CefrLevel } from '../utils/levels';
import { checkpointPassed, unitComplete, type CourseUnit, type UnlockState } from '../utils/unlock';
import { getAllProgress, getStartLevel, type LessonProgress } from './progress';

export type CheckpointSummary = { passed: boolean; bestPercent: number; attempts: number };

const CARRIED_FLAG = 'checkpoints.carriedOver';

/**
 * The first time checkpoints are read, every unit whose lessons were all finished already counts as passed,
 * so updating the app never locks a unit that was open. Runs once (a flag in `settings`).
 */
let carrying: Promise<void> | null = null;

function carryOver(units: readonly CourseUnit[], finished: ReadonlySet<string>, at: string): Promise<void> {
  // One run at a time, in case two screens load at once; a failed run may be tried again.
  carrying ??= runCarryOver(units, finished, at).catch((e: unknown) => { carrying = null; throw e; });
  return carrying;
}

async function runCarryOver(units: readonly CourseUnit[], finished: ReadonlySet<string>, at: string): Promise<void> {
  const done = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', CARRIED_FLAG);
  if (done) return;
  await db.withTransactionAsync(async () => {
    for (const u of units) {
      if (u.lessonIds.length && unitComplete(u, finished)) {
        await db.runAsync(
          'INSERT INTO checkpoint_results (unit_number, score, total, passed, taken_at) VALUES (?, 0, 0, 1, ?)', u.number, at);
      }
    }
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', CARRIED_FLAG, '1');
  });
}

/** Each unit's checkpoint so far, by unit number. Units never tried have no entry. */
export async function getCheckpoints(
  units: readonly CourseUnit[], finished: ReadonlySet<string>, now: Date = new Date(),
): Promise<Record<number, CheckpointSummary>> {
  await carryOver(units, finished, now.toISOString());
  const rows = await db.getAllAsync<{ unit_number: number; best: number; passed: number; attempts: number }>(
    `SELECT unit_number,
            MAX(CASE WHEN total > 0 THEN (score * 100) / total ELSE 0 END) AS best,
            MAX(passed) AS passed,
            SUM(CASE WHEN total > 0 THEN 1 ELSE 0 END) AS attempts
     FROM checkpoint_results GROUP BY unit_number`);
  return Object.fromEntries(rows.map((r) => [r.unit_number, { passed: r.passed === 1, bestPercent: r.best, attempts: r.attempts }]));
}

/** The set of unit numbers whose checkpoint is passed, for the unlock rules. */
export function passedUnits(checkpoints: Record<number, CheckpointSummary>): Set<number> {
  return new Set(Object.entries(checkpoints).filter(([, c]) => c.passed).map(([n]) => Number(n)));
}

/** Saves an attempt and says whether it passed (90 % right). */
export async function saveCheckpointResult(unitNumber: number, score: number, total: number, now: Date = new Date()): Promise<boolean> {
  const passed = checkpointPassed(score, total);
  await db.runAsync(
    'INSERT INTO checkpoint_results (unit_number, score, total, passed, taken_at) VALUES (?, ?, ?, ?, ?)',
    unitNumber, score, total, passed ? 1 : 0, now.toISOString());
  return passed;
}

export type CourseState = {
  progress: Record<string, LessonProgress>;
  startLevel: CefrLevel | null;
  checkpoints: Record<number, CheckpointSummary>;
  unlock: UnlockState;
};

/**
 * Everything the unlock rules need, read in one go: finished lessons (only ids still in the course count,
 * in case an old lesson id stays in the database), the start level and the checkpoints.
 */
export async function getCourseState(units: readonly CourseUnit[], now: Date = new Date()): Promise<CourseState> {
  const [progress, startLevel] = await Promise.all([getAllProgress(), getStartLevel()]);
  const finished = new Set(units.flatMap((u) => u.lessonIds).filter((id) => progress[id]));
  const checkpoints = await getCheckpoints(units, finished, now);
  const startUnit = startLevel ? LEVEL_UNITS.find((l) => l.level === startLevel)!.first : 0;
  return { progress, startLevel, checkpoints, unlock: { finished, passed: passedUnits(checkpoints), startUnit } };
}
