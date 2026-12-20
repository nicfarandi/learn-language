import { createTestDb } from './helpers/sqliteDb';
import { CHECKPOINTS_SCHEMA } from '../src/db/checkpointsSchema';
import { PROGRESS_SCHEMA } from '../src/db/progressSchema';

const mockDb = createTestDb();
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import { LESSONS, UNITS } from '../content/fr';
// eslint-disable-next-line import/first
import { getCheckpoints, getCourseState, passedUnits, saveCheckpointResult } from '../src/services/checkpoints';
// eslint-disable-next-line import/first
import { getStartLevel, saveLessonResult, setStartLevel } from '../src/services/progress';
// eslint-disable-next-line import/first
import { buildCheckpoint, buildWarmUp, warmUpItems } from '../src/utils/checkpoint';
// eslint-disable-next-line import/first
import { CHECKPOINT_SIZE, isUnitOpen, nextStep, toCourseUnits } from '../src/utils/unlock';

const units = [
  { number: 0, lessonIds: ['a1', 'a2'] },
  { number: 1, lessonIds: ['b1', 'b2'] },
  { number: 2, lessonIds: ['c1'] },
];

beforeAll(() => mockDb.execAsync(PROGRESS_SCHEMA + CHECKPOINTS_SCHEMA + 'CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);'));

describe('checkpoint service', () => {
  it('carries over units finished before checkpoints existed, once', async () => {
    // Unit 0 was complete when the update arrived, so unit 1 must stay open.
    const first = await getCheckpoints(units, new Set(['a1', 'a2', 'b1']));
    expect(first).toEqual({ 0: { passed: true, bestPercent: 0, attempts: 0 } });
    // Later, unit 1 is finished: it needs a real checkpoint now.
    const later = await getCheckpoints(units, new Set(['a1', 'a2', 'b1', 'b2']));
    expect(passedUnits(later)).toEqual(new Set([0]));
  });

  it('saves attempts, keeps the best and passes at 90 %', async () => {
    expect(await saveCheckpointResult(1, 12, 15)).toBe(false);
    expect(await saveCheckpointResult(1, 14, 15)).toBe(true);
    expect(await saveCheckpointResult(1, 10, 15)).toBe(false);
    const c = await getCheckpoints(units, new Set());
    expect(c[1]).toEqual({ passed: true, bestPercent: 93, attempts: 3 });
    expect(passedUnits(c)).toEqual(new Set([0, 1]));
  });

  it('reads the whole course state, with the start level', async () => {
    expect(await getStartLevel()).toBeNull();
    await saveLessonResult('a1', 5, 5, []);
    await saveLessonResult('gone-lesson', 5, 5, []);
    let state = await getCourseState(units);
    expect([...state.unlock.finished]).toEqual(['a1']);
    expect(state.unlock.startUnit).toBe(0);
    await setStartLevel('A2');
    state = await getCourseState(units);
    expect(state.startLevel).toBe('A2');
    expect(state.unlock.startUnit).toBe(19);
    await setStartLevel('A1');
    expect((await getCourseState(units)).unlock.startUnit).toBe(0);
  });
});

describe('building checkpoints and warm-ups', () => {
  const unit = UNITS[5];
  const first = LESSONS.findIndex((l) => l.unit.id === unit.id);
  const earlier = LESSONS.slice(0, first).flatMap((l) => l.lesson.words);

  it('mixes 15 questions from every lesson of the unit, the same for the same seed', () => {
    const x = buildCheckpoint(unit.lessons, earlier, 7);
    expect(x).toHaveLength(CHECKPOINT_SIZE);
    expect(buildCheckpoint(unit.lessons, earlier, 7)).toEqual(x);
    const from = new Set(x.map((e) => e.id.split('-x')[0]));
    expect(from).toEqual(new Set(unit.lessons.map((l) => l.id)));
    expect(new Set(x.map((e) => e.id)).size).toBe(x.length);
    expect(x[0].kind).not.toBe('match');
    expect(x.some((e) => e.kind === 'gap')).toBe(true);
  });

  it('builds a checkpoint for every unit of the course', () => {
    for (const u of UNITS) {
      const x = buildCheckpoint(u.lessons, [], u.number);
      expect(x.length).toBeGreaterThanOrEqual(10);
      expect(x.length).toBeLessThanOrEqual(CHECKPOINT_SIZE);
    }
  });

  it('warms up with the last three units worked in and missed items', () => {
    const all = LESSONS.map((l) => ({ unit: l.unit.number, lesson: l.lesson }));
    const finished = new Set(LESSONS.filter((l) => l.unit.number <= 6).map((l) => l.lesson.id));
    const missedWord = LESSONS[0].lesson.words[0];
    const items = warmUpItems(all, finished, { words: [missedWord], gaps: [] }, 3);
    expect(items.words[0]).toBe(missedWord);
    const recentIds = new Set(LESSONS.filter((l) => l.unit.number >= 4 && l.unit.number <= 6)
      .flatMap((l) => [...l.lesson.words, ...l.lesson.gaps].map((w) => w.id)));
    for (const w of items.words.slice(1)) expect(recentIds.has(w.id)).toBe(true);
    for (const g of items.gaps) expect(recentIds.has(g.id)).toBe(true);
    const run = buildWarmUp(all, finished, { words: [missedWord], gaps: [] }, 3);
    expect(run.length).toBeGreaterThanOrEqual(6);
    expect(run.length).toBeLessThanOrEqual(10);
    expect(buildWarmUp(all, new Set(), { words: [], gaps: [] }, 3)).toEqual([]);
  });

  it('opens the next real unit once a checkpoint is passed', () => {
    const course = toCourseUnits(UNITS);
    const done0 = new Set(UNITS[0].lessons.map((l) => l.id));
    expect(isUnitOpen(course, 1, { finished: done0, passed: new Set(), startUnit: 0 })).toBe(false);
    expect(nextStep(course, { finished: done0, passed: new Set(), startUnit: 0 })).toEqual({ kind: 'checkpoint', unit: 0 });
    expect(isUnitOpen(course, 1, { finished: done0, passed: new Set([0]), startUnit: 0 })).toBe(true);
  });
});
