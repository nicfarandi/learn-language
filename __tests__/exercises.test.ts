import { LESSONS } from '../content/fr';
import { buildExercises, buildTiles, letterHint, runLength, stageOf, unitOf, type Exercise } from '../src/utils/exercises';
import { contrastOf, findMinimalPair, ipaTokens } from '../src/utils/minimalPairs';
import { pictureKey } from '../src/utils/pictures';
import { seededRandom } from '../src/utils/random';
import { normalize, sentenceTiles } from '../src/utils/text';
import PHONETICS from '../content/fr/phonetics.json';

const IPA = PHONETICS as Record<string, string>;

describe.each(LESSONS.map((l) => [l.lesson.id, l] as const))('%s', (_, { lesson, index }) => {
  const earlier = LESSONS.slice(0, index).flatMap((l) => l.lesson.words);
  const exercises = buildExercises(lesson, earlier, 42);
  const unit = unitOf(lesson.id);

  it('has a run as long as its level asks, each question with one right answer', () => {
    const { min, max } = runLength(unit);
    expect(exercises.length).toBeGreaterThanOrEqual(min);
    expect(exercises.length).toBeLessThanOrEqual(max);
    const byId = new Map(lesson.words.map((w) => [w.id, w]));
    const sentences = new Map(lesson.sentences.map((s) => [s.id, s]));
    for (const x of exercises) {
      if (x.kind === 'pick' || x.kind === 'listen' || x.kind === 'gap' || x.kind === 'pair') {
        expect(x.options).toContain(x.answer);
        expect(new Set(x.options).size).toBe(x.options.length);
        expect(x.options.length).toBeGreaterThanOrEqual(2);
      }
      if (x.kind === 'build') {
        expect(normalize(x.tiles.join(' ')).split(' ').sort()).toEqual(normalize(x.answer).split(' ').sort());
        expect(x.tiles.length).toBeGreaterThanOrEqual(2);
        expect(x.tiles.length).toBeLessThanOrEqual(8);
      }
      if (x.kind === 'match') expect(x.pairs.length).toBeGreaterThanOrEqual(4);
      if (x.kind === 'type') expect(x.accepted.length).toBeGreaterThanOrEqual(1);
      if (x.kind === 'picture') {
        const word = byId.get(x.itemId)!;
        expect(pictureKey(word)).toBeDefined();
        expect(x.typed).toBe(unit >= 36);
        expect(x.accepted.length).toBeGreaterThanOrEqual(1);
        if (x.typed) expect(x.hint).toBe(letterHint(x.answer));
        if (!x.typed) {
          // Four names, each drawn by a different picture, so only one fits.
          expect(x.options).toHaveLength(4);
          expect(x.options).toContain(x.answer);
          const keys = x.options.map((o) => pictureKey(earlier.concat(lesson.words).find((w) => w.fr === o && pictureKey(w))!));
          expect(new Set(keys).size).toBe(4);
        }
      }
      if (x.kind === 'write' || x.kind === 'dictation') {
        expect(sentences.get(x.itemId)?.fr).toBe(x.answer);
      }
      if (x.kind === 'dictation') {
        expect(unit).toBeGreaterThanOrEqual(36);
        expect(x.audio).not.toMatch(/\d/);
      }
      if (x.kind === 'write') expect(unit).toBeGreaterThanOrEqual(19);
      if (x.kind === 'order') {
        expect(unit).toBeGreaterThanOrEqual(84);
        expect(x.items.length).toBeGreaterThanOrEqual(3);
        expect(x.items.length).toBeLessThanOrEqual(5);
        expect([...x.tiles].sort()).toEqual(x.items.map((i) => i.fr).sort());
        expect(x.tiles).not.toEqual(x.items.map((i) => i.fr));
      }
      if (x.kind === 'pair') expect(unit).toBeLessThanOrEqual(18);
    }
    // Every gap at most once.
    const gaps = exercises.filter((x): x is Extract<Exercise, { kind: 'gap' }> => x.kind === 'gap').map((x) => x.itemId);
    expect(new Set(gaps).size).toBe(gaps.length);
    expect(gaps.length).toBeGreaterThanOrEqual(Math.min(2, lesson.gaps.length));
  });

  it('goes from recognising to producing', () => {
    const ranks = exercises.map(stageOf);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('builds the same practice from the same seed', () => {
    expect(buildExercises(lesson, earlier, 42)).toEqual(exercises);
  });
});

it('grows with the level: typed sentences from A2, dictation from B1, ordering by nuance at C1', () => {
  const kinds = (from: number, to: number) => new Set(LESSONS
    .filter((l) => unitOf(l.lesson.id) >= from && unitOf(l.lesson.id) <= to)
    .flatMap((l) => buildExercises(l.lesson, LESSONS.slice(0, l.index).flatMap((x) => x.lesson.words), 3).map((x) => x.kind)));
  const a1 = kinds(0, 18);
  expect(a1.has('write') || a1.has('dictation') || a1.has('order')).toBe(false);
  expect(a1.has('picture') && a1.has('pair')).toBe(true);
  expect(kinds(19, 35).has('write')).toBe(true);
  const b1 = kinds(36, 55);
  expect(b1.has('dictation') && b1.has('write')).toBe(true);
  expect(kinds(84, 129).has('order')).toBe(true);
});

it('builds long sentences from phrase tiles, so B2–C2 sentences get used', () => {
  let chunked = 0;
  for (const { lesson } of LESSONS.filter((l) => unitOf(l.lesson.id) >= 84)) {
    for (const x of buildExercises(lesson, [], 5)) {
      if (x.kind === 'build' && sentenceTiles(x.answer).length > 8) {
        chunked++;
        expect(x.tiles.some((t) => t.includes(' '))).toBe(true);
      }
    }
  }
  expect(chunked).toBeGreaterThan(50);
  expect(buildTiles('Je mange.')).toEqual(['Je', 'mange']);
  expect(buildTiles('Bonjour')).toBeNull();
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
        if (x.kind !== 'pick' && x.kind !== 'listen' && x.kind !== 'picture') continue;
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
        if (x.kind === 'listen' || x.kind === 'pair') for (const o of x.options) expect(o).not.toMatch(/[/…]/);
        if (x.kind === 'type' || (x.kind === 'picture' && x.typed)) for (const a of x.accepted) expect(a).not.toMatch(/[/…]/);
      }
    }
  }
});

it('asks no listening questions when listening is off', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { LESSONS } = require('../content/fr') as typeof import('../content/fr');
  const { buildReview } = jest.requireActual('../src/utils/exercises') as typeof import('../src/utils/exercises');
  const listening = new Set(['listen', 'dictation', 'pair']);
  for (const { lesson, index } of LESSONS) {
    const earlier = LESSONS.slice(0, index).flatMap((l) => l.lesson.words);
    const on = buildExercises(lesson, earlier, 7);
    const off = buildExercises(lesson, earlier, 7, { listen: false });
    expect(off.some((x) => listening.has(x.kind))).toBe(false);
    expect(off.length).toBe(on.length);
    const review = buildReview(lesson.words.slice(0, 3), lesson.gaps.slice(0, 1), earlier, 3, { listen: false });
    expect(review.length).toBeGreaterThan(0);
    expect(review.length).toBeLessThanOrEqual(8);
    expect(review.some((x) => listening.has(x.kind))).toBe(false);
  }
  expect(buildReview([], [], [], 1)).toEqual([]);
});

it('finds minimal pairs that differ by one clear sound', () => {
  expect(ipaTokens('bɔ̃ʒuʁ')).toEqual(['b', 'ɔ̃', 'ʒ', 'u', 'ʁ']);
  expect(contrastOf(ipaTokens('bo'), ipaTokens('bɔ̃'))).toBe('o|ɔ̃');
  expect(contrastOf(ipaTokens('ty'), ipaTokens('tu'))).toBe('y|u');
  // é / è is left out: many speakers don't tell them apart.
  expect(contrastOf(ipaTokens('le'), ipaTokens('lɛ'))).toBeUndefined();
  expect(contrastOf(ipaTokens('bo'), ipaTokens('bɔ̃n'))).toBeUndefined();
  const beau = { id: 'a', fr: 'beau', en: 'beautiful' };
  const bon = { id: 'b', fr: 'bon', en: 'good' };
  expect(IPA.beau && IPA.bon).toBeTruthy();
  expect(findMinimalPair([beau], [beau, bon], seededRandom(1))).toEqual({ word: beau, other: bon, contrast: 'o|ɔ̃' });
  expect(findMinimalPair([beau], [beau], seededRandom(1))).toBeNull();
});

it('gives a letter hint for typed names, without the article', () => {
  expect(letterHint('le mot de passe')).toBe('m·· d· p····');
  expect(letterHint("l'aspirateur")).toBe('a·········');
  expect(letterHint("la carte d'identité")).toBe("c···· d'i·······");
  expect(letterHint('deux cents')).toBe('d··· c····');
});

it('names objects only from real pictures', () => {
  const words = LESSONS.flatMap((l) => l.lesson.words);
  const byFr = (fr: string) => words.find((w) => w.fr === fr)!;
  expect(pictureKey(byFr('le pain'))).toBeDefined();
  // Words drawn by a symbol (an arrow for "before") or not nouns are never pictures to name.
  for (const w of words.filter((x) => x.fr === 'avant' || x.fr === 'oui')) expect(pictureKey(w)).toBeUndefined();
});
