/**
 * What is open in the course. A unit opens when the unit before it has its checkpoint passed, and then all
 * its lessons open together: the learner may do them in any order, and skip a "More words" lesson to come
 * back to it later (the checkpoint still waits for every lesson). Nothing the learner could already reach is
 * ever locked again:
 * - a finished lesson stays open (so a lesson added earlier in the course later never locks lessons done);
 * - a unit with any lesson finished (started) stays open;
 * - every unit before the learner's start level is open, without marking its lessons finished.
 */

/**
 * A unit as the unlock rules see it: its number and its lesson ids in order. `optional`: lessons that may
 * wait ("More words"), so "Continue" goes to the unit's other lessons first.
 */
export type CourseUnit = { number: number; lessonIds: readonly string[]; optional?: readonly string[] };

export type UnlockState = {
  finished: ReadonlySet<string>;
  /** Unit numbers whose checkpoint has been passed (or carried over from before checkpoints existed). */
  passed: ReadonlySet<number>;
  /** First unit of the learner's start level; 0 for the start of the course. */
  startUnit: number;
};

/** Questions in a checkpoint, and the share right needed to pass it. */
export const CHECKPOINT_SIZE = 15;
export const CHECKPOINT_PASS = 0.9;

export function checkpointPassed(score: number, total: number): boolean {
  // A run cut short ("Can't listen now" drops listening questions) can't pass: 90 % of a full checkpoint is needed.
  return total > 0 && score / total >= CHECKPOINT_PASS - 1e-9 && score >= Math.ceil(CHECKPOINT_SIZE * CHECKPOINT_PASS - 1e-9);
}

const started = (u: CourseUnit, finished: ReadonlySet<string>) => u.lessonIds.some((id) => finished.has(id));
export const unitComplete = (u: CourseUnit, finished: ReadonlySet<string>) => u.lessonIds.every((id) => finished.has(id));

/** Whether a unit is open: its first lesson can be started. */
export function isUnitOpen(units: readonly CourseUnit[], unitNumber: number, state: UnlockState): boolean {
  const i = units.findIndex((u) => u.number === unitNumber);
  if (i < 0) return false;
  const unit = units[i];
  if (i === 0 || unit.number <= state.startUnit) return true;
  if (started(unit, state.finished)) return true;
  return state.passed.has(units[i - 1].number);
}

/** Whether a lesson may be started: every lesson of an open unit is (and a lesson done already stays open). */
export function isLessonOpenIn(units: readonly CourseUnit[], lessonId: string, state: UnlockState): boolean {
  const unit = units.find((u) => u.lessonIds.includes(lessonId));
  if (!unit) return false;
  return state.finished.has(lessonId) || isUnitOpen(units, unit.number, state);
}

/** The lesson "Continue" offers in a unit: the first unfinished one, a "More words" lesson only once the others are done. */
function nextInUnit(unit: CourseUnit, finished: ReadonlySet<string>): string | undefined {
  const todo = unit.lessonIds.filter((id) => !finished.has(id));
  return todo.find((id) => !unit.optional?.includes(id)) ?? todo[0];
}

/**
 * The checkpoint can be taken once every lesson of the unit is finished, or at any time for a unit before
 * the start level (a way to check yourself on what you skipped).
 */
export function isCheckpointOpen(units: readonly CourseUnit[], unitNumber: number, state: UnlockState): boolean {
  const unit = units.find((u) => u.number === unitNumber);
  if (!unit) return false;
  return unit.number < state.startUnit || unitComplete(unit, state.finished);
}

export type NextStep = { kind: 'lesson'; id: string; unit: number } | { kind: 'checkpoint'; unit: number } | null;

/**
 * Where "Continue" goes: from the start level on, the first unfinished lesson, or the checkpoint of a unit
 * whose lessons are all done when the next unit isn't open yet. Null when everything is done.
 */
export function nextStep(units: readonly CourseUnit[], state: UnlockState): NextStep {
  for (let i = 0; i < units.length; i++) {
    const unit = units[i];
    if (unit.number < state.startUnit) continue;
    const todo = nextInUnit(unit, state.finished);
    if (todo && isUnitOpen(units, unit.number, state)) return { kind: 'lesson', id: todo, unit: unit.number };
    if (todo) continue;
    if (state.passed.has(unit.number)) continue;
    const next = units[i + 1];
    if (!next || !isUnitOpen(units, next.number, state)) return { kind: 'checkpoint', unit: unit.number };
  }
  return null;
}

/**
 * A lesson is open when it is the first one, the lesson before it has been finished, or it was finished
 * already. The plain rule without units or checkpoints, kept for lists that have no units.
 */
export function isLessonOpen(orderedIds: readonly string[], lessonId: string, finished: ReadonlySet<string>): boolean {
  const i = orderedIds.indexOf(lessonId);
  if (i < 0) return false;
  return i === 0 || finished.has(lessonId) || finished.has(orderedIds[i - 1]);
}

/** The first lesson not yet finished. Null when everything is done. */
export function nextLesson(orderedIds: readonly string[], finished: ReadonlySet<string>): string | null {
  return orderedIds.find((id) => !finished.has(id)) ?? null;
}

/** A "More words" lesson: extra vocabulary that may be skipped and done later. */
export const isMoreWords = (lesson: { title?: string }) => /^more words\b/i.test(lesson.title ?? '');

/** The unlock rules' view of the course's units. */
export function toCourseUnits(units: readonly { number: number; lessons: readonly { id: string; title?: string }[] }[]): CourseUnit[] {
  return units.map((u) => {
    const optional = u.lessons.filter(isMoreWords).map((l) => l.id);
    return { number: u.number, lessonIds: u.lessons.map((l) => l.id), ...(optional.length ? { optional } : {}) };
  });
}
