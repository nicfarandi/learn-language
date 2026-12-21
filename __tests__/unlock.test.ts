import {
  checkpointPassed, isCheckpointOpen, isLessonOpen, isLessonOpenIn, isMoreWords, isUnitOpen, nextLesson, nextStep, toCourseUnits,
} from '../src/utils/unlock';

const ids = ['a', 'b', 'c'];

it('opens lessons in order', () => {
  expect(isLessonOpen(ids, 'a', new Set())).toBe(true);
  expect(isLessonOpen(ids, 'b', new Set())).toBe(false);
  expect(isLessonOpen(ids, 'b', new Set(['a']))).toBe(true);
  expect(isLessonOpen(ids, 'zzz', new Set(['a']))).toBe(false);
});

it('keeps a finished lesson open when a new lesson is added before it', () => {
  expect(isLessonOpen(['a', 'new', 'b'], 'b', new Set(['a', 'b']))).toBe(true);
  expect(isLessonOpen(['a', 'new', 'b', 'c'], 'c', new Set(['a', 'b']))).toBe(true);
});

it('continues at the first unfinished lesson', () => {
  expect(nextLesson(ids, new Set(['a']))).toBe('b');
  expect(nextLesson(ids, new Set(ids))).toBeNull();
});

describe('units, checkpoints and the start level', () => {
  const units = [
    { number: 0, lessonIds: ['u0-l1', 'u0-l2'] },
    { number: 1, lessonIds: ['u1-l1', 'u1-l2'] },
    { number: 2, lessonIds: ['u2-l1', 'u2-l2'] },
    { number: 3, lessonIds: ['u3-l1'] },
  ];
  const state = (finished: string[], passed: number[] = [], startUnit = 0) => ({ finished: new Set(finished), passed: new Set(passed), startUnit });

  it('opens the next unit only once the checkpoint is passed', () => {
    const done0 = state(['u0-l1', 'u0-l2']);
    expect(isUnitOpen(units, 1, done0)).toBe(false);
    expect(isLessonOpenIn(units, 'u1-l1', done0)).toBe(false);
    expect(isCheckpointOpen(units, 0, done0)).toBe(true);
    expect(nextStep(units, done0)).toEqual({ kind: 'checkpoint', unit: 0 });
    const passed0 = state(['u0-l1', 'u0-l2'], [0]);
    expect(isLessonOpenIn(units, 'u1-l1', passed0)).toBe(true);
    // Every lesson of an open unit opens together.
    expect(isLessonOpenIn(units, 'u1-l2', passed0)).toBe(true);
    expect(isLessonOpenIn(units, 'u2-l1', passed0)).toBe(false);
    expect(nextStep(units, passed0)).toEqual({ kind: 'lesson', id: 'u1-l1', unit: 1 });
  });

  it('keeps the checkpoint closed until every lesson is done', () => {
    expect(isCheckpointOpen(units, 0, state(['u0-l1']))).toBe(false);
    expect(nextStep(units, state(['u0-l1']))).toEqual({ kind: 'lesson', id: 'u0-l2', unit: 0 });
  });

  it('never locks a unit already started, or a finished lesson', () => {
    // Unit 1 was started before checkpoints existed; unit 0's checkpoint was never taken.
    const s = state(['u0-l1', 'u0-l2', 'u1-l1']);
    expect(isUnitOpen(units, 1, s)).toBe(true);
    expect(isLessonOpenIn(units, 'u1-l2', s)).toBe(true);
    expect(nextStep(units, s)).toEqual({ kind: 'lesson', id: 'u1-l2', unit: 1 });
    expect(isLessonOpenIn(units, 'u2-l2', state(['u2-l2']))).toBe(true);
  });

  it('opens every unit before the start level, without marking anything done', () => {
    const s = state([], [], 2);
    expect(isUnitOpen(units, 0, s)).toBe(true);
    expect(isUnitOpen(units, 1, s)).toBe(true);
    expect(isLessonOpenIn(units, 'u1-l2', s)).toBe(true);
    expect(isUnitOpen(units, 2, s)).toBe(true);
    expect(isLessonOpenIn(units, 'u2-l2', s)).toBe(true);
    expect(isLessonOpenIn(units, 'u3-l1', s)).toBe(false);
    expect(isUnitOpen(units, 3, s)).toBe(false);
    expect(isCheckpointOpen(units, 1, s)).toBe(true);
    expect(nextStep(units, s)).toEqual({ kind: 'lesson', id: 'u2-l1', unit: 2 });
  });

  it('is reversible: going back to A1 keeps started units open', () => {
    const s = state(['u2-l1'], [], 0);
    expect(isUnitOpen(units, 1, s)).toBe(false);
    expect(isUnitOpen(units, 2, s)).toBe(true);
    expect(nextStep(units, s)).toEqual({ kind: 'lesson', id: 'u0-l1', unit: 0 });
  });

  it('offers the last checkpoint, then nothing', () => {
    const all = units.flatMap((u) => u.lessonIds);
    expect(nextStep(units, state(all, [0, 1, 2]))).toEqual({ kind: 'checkpoint', unit: 3 });
    expect(nextStep(units, state(all, [0, 1, 2, 3]))).toBeNull();
  });

  it('passes a checkpoint at 90 %', () => {
    expect(checkpointPassed(14, 15)).toBe(true);
    expect(checkpointPassed(13, 15)).toBe(false);
    // A run cut short (listening questions dropped) can't pass, even at 90 % of what was asked.
    expect(checkpointPassed(9, 10)).toBe(false);
    expect(checkpointPassed(1, 1)).toBe(false);
    expect(checkpointPassed(15, 16)).toBe(true);
    expect(checkpointPassed(0, 0)).toBe(false);
  });

  it('lets lessons be done in any order, keeping the checkpoint for when all are done', () => {
    const s = state(['u0-l2']);
    expect(isLessonOpenIn(units, 'u0-l1', s)).toBe(true);
    expect(isCheckpointOpen(units, 0, s)).toBe(false);
    expect(nextStep(units, s)).toEqual({ kind: 'lesson', id: 'u0-l1', unit: 0 });
  });
});

describe('More words lessons', () => {
  const course = toCourseUnits([
    { number: 0, lessons: [{ id: 'a1', title: 'Greetings' }, { id: 'a2', title: 'More words: goodbyes' }, { id: 'a3', title: 'Spelling' }] },
    { number: 1, lessons: [{ id: 'b1', title: 'Food' }] },
  ]);
  const state = (finished: string[], passed: number[] = []) => ({ finished: new Set(finished), passed: new Set(passed), startUnit: 0 });

  it('marks them by title', () => {
    expect(isMoreWords({ title: 'More words: market and meals' })).toBe(true);
    expect(isMoreWords({ title: 'Furniture and chores' })).toBe(false);
    expect(course[0].optional).toEqual(['a2']);
    expect(course[1].optional).toBeUndefined();
  });

  it('can be skipped: Continue goes on to the next lesson, and comes back to it before the checkpoint', () => {
    expect(nextStep(course, state(['a1']))).toEqual({ kind: 'lesson', id: 'a3', unit: 0 });
    expect(isLessonOpenIn(course, 'a3', state(['a1']))).toBe(true);
    expect(nextStep(course, state(['a1', 'a3']))).toEqual({ kind: 'lesson', id: 'a2', unit: 0 });
    expect(isCheckpointOpen(course, 0, state(['a1', 'a3']))).toBe(false);
    expect(nextStep(course, state(['a1', 'a2', 'a3']))).toEqual({ kind: 'checkpoint', unit: 0 });
  });
});
