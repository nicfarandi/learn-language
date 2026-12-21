import { LESSONS } from '../content/fr';
import { JOKES } from '../src/content/jokes';
import type { Gap, Lesson, Reading, Word } from '../src/content/types';
import {
  buildExercises, buildReview, canRetry, learnBlocks, LEARN_BLOCK, questionExercise, REVIEW_QUESTIONS, SPLIT_LEARN_FROM,
  typeKnownGaps, unitOf, type Exercise,
} from '../src/utils/exercises';
import { seededRandom } from '../src/utils/random';
import { lessonOfReading, questionItemId, reviewCount, reviewItems, shortRun } from '../src/utils/review';
import { postcardMessage, weekMessage } from '../src/utils/share';
import { culturesUpTo, hashString, surpriseFor, SURPRISE_ONE_IN } from '../src/utils/surprise';
import { checkTyped } from '../src/utils/text';

const ref = (pred: (l: (typeof LESSONS)[number]) => boolean) => LESSONS.find(pred)!;
const earlierOf = (index: number) => LESSONS.slice(0, index).flatMap((l) => l.lesson.words);

describe('gaps known from an earlier run are typed', () => {
  const { lesson, index } = ref((l) => l.lesson.gaps.length >= 4 && unitOf(l.lesson.id) >= 19);
  const earlier = earlierOf(index);

  it('asks a known gap without options, accepting its answer like a typed word', () => {
    const plain = buildExercises(lesson, earlier, 7);
    const gaps = plain.filter((x): x is Extract<Exercise, { kind: 'gap' }> => x.kind === 'gap');
    expect(gaps.length).toBeGreaterThan(0);
    const known = new Set([gaps[0].itemId]);
    const typed = buildExercises(lesson, earlier, 7, { known });
    // Same run, same order: only the known gap changes.
    expect(typed.map((x) => x.id)).toEqual(plain.map((x) => x.id));
    for (const x of typed) {
      if (x.kind !== 'gap') continue;
      if (known.has(x.itemId)) {
        expect(x.typed).toBe(true);
        expect(x.accepted).toContain(x.answer);
        expect(checkTyped(x.answer, x.accepted!)).toBe('right');
        expect(checkTyped(x.answer.toUpperCase(), x.accepted!)).toBe('right');
      } else {
        expect(x.typed).toBeUndefined();
      }
    }
    expect(typeKnownGaps(plain, known)).toEqual(typed);
    expect(typeKnownGaps(plain, new Set())).toEqual(plain);
  });

  it('offers one more try only on picks, gaps and typed words', () => {
    const kinds = new Set(buildExercises(lesson, earlier, 7).filter(canRetry).map((x) => x.kind));
    for (const k of kinds) expect(['pick', 'gap', 'type']).toContain(k);
    expect(canRetry({ kind: 'match', id: 'm', pairs: [] })).toBe(false);
  });
});

describe('split learn phase from B2', () => {
  it('keeps one block below B2', () => {
    const { lesson, index } = ref((l) => unitOf(l.lesson.id) === 40);
    expect(learnBlocks(lesson, earlierOf(index), 1)).toBeNull();
  });

  const b2 = LESSONS.filter((l) => unitOf(l.lesson.id) >= SPLIT_LEARN_FROM && l.lesson.words.length > LEARN_BLOCK);

  it.each(b2.slice(0, 40).map((l) => [l.lesson.id, l] as const))('%s: blocks of 5 words, each with 2–3 questions on them', (_, { lesson, index }) => {
    const earlier = earlierOf(index);
    const blocks = learnBlocks(lesson, earlier, 3)!;
    expect(blocks).not.toBeNull();
    // Every word once, in order.
    expect(blocks.flatMap((b) => b.words)).toEqual(lesson.words);
    let shown: Word[] = [];
    for (const b of blocks) {
      expect(b.words.length).toBeGreaterThanOrEqual(3);
      expect(b.words.length).toBeLessThanOrEqual(LEARN_BLOCK + 2);
      expect(b.checks.length).toBe(b.words.length >= LEARN_BLOCK ? 3 : 2);
      shown = [...shown, ...b.words];
      const ids = new Set(b.words.map((w) => w.id));
      const known = new Set([...shown, ...earlier].flatMap((w) => [w.fr, w.en]));
      for (const x of b.checks) {
        expect(['pick', 'listen']).toContain(x.kind);
        if (x.kind !== 'pick' && x.kind !== 'listen') continue;
        expect(ids.has(x.itemId)).toBe(true);
        expect(x.options).toContain(x.answer);
        expect(new Set(x.options).size).toBe(x.options.length);
        expect(x.options.length).toBeGreaterThanOrEqual(2);
        // Wrong options only from words already shown or taught before.
        for (const o of x.options) expect(known.has(o)).toBe(true);
      }
    }
    expect(learnBlocks(lesson, earlier, 3)).toEqual(blocks);
  });

  it('asks no listening question with listening off', () => {
    const { lesson, index } = b2[0];
    const blocks = learnBlocks(lesson, earlierOf(index), 3, { listen: false })!;
    expect(blocks.flatMap((b) => b.checks).every((x) => x.kind === 'pick')).toBe(true);
  });

  it('joins a short last block to the one before', () => {
    const words = Array.from({ length: 12 }, (_, i): Word => ({ id: `u60-l9-w${i}`, fr: `le mot ${i}`, en: `word ${i}` }));
    const lesson: Lesson = { id: 'u60-l9', title: 't', goal: 'g', notes: [], words, sentences: [], gaps: [] };
    expect(learnBlocks(lesson, [], 1)!.map((b) => b.words.length)).toEqual([5, 7]);
    const eight: Lesson = { ...lesson, words: words.slice(0, 8) };
    expect(learnBlocks(eight, [], 1)!.map((b) => [b.words.length, b.checks.length])).toEqual([[5, 3], [3, 2]]);
  });
});

describe('missed reading questions in Quick review', () => {
  const reading: Reading = {
    id: 'u40-l5-r1', kind: 'story', title: 'Le moulin', source: 'Written for the course',
    lines: [{ fr: 'Le moulin tourne.', en: 'The mill turns.' }, { fr: 'Il fait beau.', en: 'The weather is fine.' }],
    questions: [
      { q: 'What turns?', options: ['The mill', 'The wheel', 'The cart'], answer: 'The mill' },
      { kind: 'truefalse', q: 'It is raining.', answer: false, line: 1 },
    ],
  };
  const lesson: Lesson = { id: 'u40-l5', title: 't', goal: 'g', notes: [], words: [], sentences: [], gaps: [], readings: [reading] };

  it('saves a question under its reading and finds it again', () => {
    expect(questionItemId(reading.id, 1)).toBe('u40-l5-r1-q2');
    expect(lessonOfReading(reading.id)).toBe('u40-l5');
    const items = reviewItems([lesson], ['u40-l5-r1-q2', 'nothing', 'u40-l5-r1-q1']);
    expect(items.questions.map((q) => q.index)).toEqual([1, 0]);
    expect(reviewCount(items)).toBe(2);
  });

  it('asks it with the reading title, without the proving line for true or false', () => {
    const tf = questionExercise({ id: 'u40-l5-r1-q2', reading, index: 1 }, seededRandom(1))!;
    expect(tf).toMatchObject({ kind: 'question', itemId: 'u40-l5-r1-q2', title: 'Le moulin', answer: 'False', options: ['True', 'False'] });
    expect(tf.kind === 'question' && tf.explain.fr).toBe('Il fait beau.');
    const choice = questionExercise({ id: 'u40-l5-r1-q1', reading, index: 0 }, seededRandom(1))!;
    expect(choice.kind === 'question' && [...choice.options].sort()).toEqual(['The cart', 'The mill', 'The wheel']);
    expect(questionExercise({ id: 'x', reading, index: 5 }, seededRandom(1))).toBeNull();
  });

  it('adds questions after the words and gaps, leaving that part of the review as it was', () => {
    const { lesson: real, index } = ref((l) => l.lesson.gaps.length >= 2 && l.lesson.words.length >= 4);
    const words = real.words.slice(0, 3);
    const gaps: Gap[] = real.gaps.slice(0, 2);
    const earlier = earlierOf(index);
    const before = buildReview(words, gaps, earlier, 11);
    const missed = Array.from({ length: 5 }, (_, i) => ({ id: `q${i}`, reading, index: i % 2 }));
    const after = buildReview(words, gaps, earlier, 11, { questions: missed });
    expect(after.slice(0, before.length)).toEqual(before);
    expect(after.slice(before.length).map((x) => x.kind)).toEqual(Array(REVIEW_QUESTIONS).fill('question'));
    // Only questions missed: a review of just those.
    expect(buildReview([], [], earlier, 11, { questions: missed.slice(0, 1) }).map((x) => x.kind)).toEqual(['question']);
    expect(buildReview([], [], earlier, 11)).toEqual([]);
  });
});

describe('small surprises', () => {
  const cultures = LESSONS.flatMap((l) => l.lesson.readings ?? []).filter((r) => r.kind === 'culture');

  it('comes about one lesson in eight, the same all day', () => {
    const ids = LESSONS.map((l) => l.lesson.id);
    const hits = ids.filter((id) => surpriseFor(id, '2026-12-20', cultures, JOKES)).length;
    expect(hits / ids.length).toBeGreaterThan(1 / SURPRISE_ONE_IN / 2);
    expect(hits / ids.length).toBeLessThan(2 / SURPRISE_ONE_IN);
    for (const id of ids.slice(0, 50)) expect(surpriseFor(id, '2026-12-20', cultures, JOKES)).toEqual(surpriseFor(id, '2026-12-20', cultures, JOKES));
    expect(hashString('abc')).toBe(hashString('abc'));
  });

  it('gives a culture note or a joke, a joke when no culture note is reached yet', () => {
    const days = Array.from({ length: 60 }, (_, i) => `2027-01-${String((i % 28) + 1).padStart(2, '0')}-${i}`);
    const found = days.map((d) => surpriseFor('u01-l1', d, cultures, JOKES)).filter((x) => x);
    expect(found.some((x) => x!.kind === 'culture')).toBe(true);
    expect(found.some((x) => x!.kind === 'joke')).toBe(true);
    const early = days.map((d) => surpriseFor('u01-l1', d, [], JOKES)).filter((x) => x);
    expect(early.length).toBeGreaterThan(0);
    expect(early.every((x) => x!.kind === 'joke')).toBe(true);
  });

  it('draws culture notes only from lessons reached', () => {
    const lessons = LESSONS.map((l) => l.lesson);
    expect(culturesUpTo(lessons, 'u01-l1')).toEqual([]);
    const last = lessons[lessons.length - 1].id;
    expect(culturesUpTo(lessons, last).every((r) => r.kind === 'culture')).toBe(true);
  });

  it('has jokes with their English and why they are funny', () => {
    for (const j of JOKES) {
      expect(j.fr).toMatch(/[?!»]$/);
      expect(j.en.length).toBeGreaterThan(5);
      expect(j.why.length).toBeGreaterThan(5);
    }
  });
});

describe('sharing and short sessions', () => {
  it('writes a postcard and a week as text', () => {
    expect(postcardMessage({ name: 'La gare', en: 'The station' }, 5, 5)).toContain('All 5 stamps');
    expect(postcardMessage({ name: 'La gare', en: 'The station' }, 2, 5)).toContain('2 of 5 stamps');
    const week = weekMessage({ days: 1, minutes: 12, words: 300, streak: 1, postcards: ['La place', 'L’école'] });
    expect(week).toContain('1 day of practice');
    expect(week).toContain('2 postcards collected');
    expect(week).not.toContain('in a row');
  });

  it('cuts a short run from the start and the end of a longer one', () => {
    expect(shortRun([1, 2, 3, 4, 5, 6, 7, 8], 4)).toEqual([1, 2, 7, 8]);
    expect(shortRun([1, 2, 3], 4)).toEqual([1, 2, 3]);
    expect(shortRun([1, 2, 3, 4, 5], 3)).toEqual([1, 2, 5]);
    expect(shortRun([1, 2], 0)).toEqual([1, 2]);
  });
});
