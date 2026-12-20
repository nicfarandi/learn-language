import { LESSONS } from '../content/fr';
import { buildExercises, TARGET_EXERCISES } from '../src/utils/exercises';
import { normalize } from '../src/utils/text';

describe.each(LESSONS.map((l) => [l.lesson.id, l] as const))('%s', (_, { lesson, index }) => {
  const earlier = LESSONS.slice(0, index).flatMap((l) => l.lesson.words);
  const exercises = buildExercises(lesson, earlier, 42);

  it('has about ten exercises, each with a right answer among its options', () => {
    expect(exercises.length).toBeGreaterThanOrEqual(TARGET_EXERCISES);
    expect(exercises.length).toBeLessThanOrEqual(TARGET_EXERCISES + 2);
    for (const x of exercises) {
      if (x.kind === 'pick' || x.kind === 'listen' || x.kind === 'gap') {
        expect(x.options).toContain(x.answer);
        expect(new Set(x.options).size).toBe(x.options.length);
        expect(x.options.length).toBeGreaterThanOrEqual(2);
      }
      if (x.kind === 'build') {
        expect(normalize(x.tiles.join(' ')).split(' ').sort()).toEqual(normalize(x.answer).split(' ').sort());
      }
      if (x.kind === 'match') expect(x.pairs.length).toBeGreaterThanOrEqual(4);
      if (x.kind === 'type') expect(x.accepted.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('goes from recognising to producing', () => {
    const rank = { pick: 0, listen: 0, match: 0, gap: 1, build: 2, type: 2 };
    const ranks = exercises.map((x) => rank[x.kind]);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('builds the same practice from the same seed', () => {
    expect(buildExercises(lesson, earlier, 42)).toEqual(exercises);
  });
});

it('never offers a second right answer, even when a word is taught again with another gloss', () => {
  // Indexed once: with thousands of words, searching the whole list for every option is far too slow.
  const all = LESSONS.flatMap((l) => l.lesson.words);
  const byId = new Map(all.map((w) => [w.id, w]));
  const group = (key: (w: (typeof all)[number]) => string) => {
    const m = new Map<string, typeof all>();
    for (const w of all) m.set(key(w), [...(m.get(key(w)) ?? []), w]);
    return m;
  };
  const byFr = group((w) => normalize(w.fr));
  const byEn = group((w) => normalize(w.en));
  let earlier: typeof all = [];
  for (const { lesson } of LESSONS) {
    for (let seed = 1; seed <= 20; seed++) {
      for (const x of buildExercises(lesson, earlier, seed)) {
        if (x.kind !== 'pick' && x.kind !== 'listen') continue;
        const target = byId.get(x.itemId)!;
        const sameWord = [...(byFr.get(normalize(target.fr)) ?? []), ...(byEn.get(normalize(target.en)) ?? [])];
        const wrong = new Set(sameWord.map((w) => normalize(x.kind === 'pick' && x.direction === 'fr-en' ? w.en : w.fr)));
        for (const o of x.options) {
          if (o === x.answer) continue;
          expect(wrong.has(normalize(o))).toBe(false);
        }
      }
    }
    earlier = earlier.concat(lesson.words);
  }
});

it('never asks to hear or type a word-list pattern such as "il / elle parle" or "j\'ai … ans"', () => {
  for (const { lesson, index } of LESSONS) {
    const earlier = LESSONS.slice(0, index).flatMap((l) => l.lesson.words);
    for (let seed = 1; seed <= 20; seed++) {
      for (const x of buildExercises(lesson, earlier, seed)) {
        if (x.kind === 'listen') for (const o of x.options) expect(o).not.toMatch(/[/…]/);
        if (x.kind === 'type') for (const a of x.accepted) expect(a).not.toMatch(/[/…]/);
      }
    }
  }
});

it('asks no listening questions when listening is off', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { LESSONS } = require('../content/fr') as typeof import('../content/fr');
  const { buildReview } = jest.requireActual('../src/utils/exercises') as typeof import('../src/utils/exercises');
  for (const { lesson, index } of LESSONS) {
    const earlier = LESSONS.slice(0, index).flatMap((l) => l.lesson.words);
    const on = buildExercises(lesson, earlier, 7);
    const off = buildExercises(lesson, earlier, 7, { listen: false });
    expect(off.some((x) => x.kind === 'listen')).toBe(false);
    expect(off.length).toBe(on.length);
    const review = buildReview(lesson.words.slice(0, 3), lesson.gaps.slice(0, 1), earlier, 3, { listen: false });
    expect(review.length).toBeGreaterThan(0);
    expect(review.length).toBeLessThanOrEqual(8);
    expect(review.some((x) => x.kind === 'listen')).toBe(false);
  }
  expect(buildReview([], [], [], 1)).toEqual([]);
});
