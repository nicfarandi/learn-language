import type { Gap, Lesson, Word } from '../content/types';
import { buildExercises, buildReview, type Exercise } from './exercises';
import { sample, seededRandom, shuffle } from './random';
import { CHECKPOINT_SIZE } from './unlock';

/** Recognition kinds; every other kind asks the learner to use or produce the French. */
const EASIER: readonly string[] = ['pick', 'listen', 'match', 'picture', 'pair'];
const keyOf = (x: Exercise) => (x.kind === 'match' ? `match:${x.pairs.map((p) => p.itemId).join(',')}` : `${x.kind}:${x.itemId}`);

/**
 * A unit's checkpoint: `size` mixed questions drawn from every lesson in turn, alternating the harder kinds
 * (gap, build, type…) with recognition (pick, listen, match…), so it tests use as well. Deterministic by seed.
 * `earlierWords` are words taught before the unit, used only as wrong options.
 */
export function buildCheckpoint(
  lessons: readonly Lesson[], earlierWords: readonly Word[], seed: number,
  options: { listen?: boolean; kinds?: readonly string[] } = {}, size = CHECKPOINT_SIZE,
): Exercise[] {
  // `kinds`: only the kinds the screen can show.
  const shown = (x: Exercise) => !options.kinds || options.kinds.includes(x.kind);
  const rand = seededRandom(seed);
  const known: Word[] = [...earlierWords];
  const perLesson: Exercise[][] = [];
  lessons.forEach((lesson, i) => {
    const all = buildExercises(lesson, known, seed + i * 7919, { listen: options.listen }).filter(shown);
    known.push(...lesson.words);
    const hard = shuffle(all.filter((x) => !EASIER.includes(x.kind)), rand);
    const easy = shuffle(all.filter((x) => EASIER.includes(x.kind)), rand);
    // Alternate harder and easier kinds, harder first, so every lesson's share mixes use and recognition.
    const mixed: Exercise[] = [];
    for (let k = 0; k < Math.max(hard.length, easy.length); k++) {
      if (hard[k]) mixed.push(hard[k]);
      if (easy[k]) mixed.push(easy[k]);
    }
    perLesson.push(mixed);
  });
  const out: Exercise[] = [];
  const seen = new Set<string>();
  let more = true;
  while (out.length < size && more) {
    more = false;
    for (const queue of perLesson) {
      while (queue.length) {
        const x = queue.shift()!;
        if (seen.has(keyOf(x))) continue;
        seen.add(keyOf(x));
        out.push(x);
        more = true;
        break;
      }
      if (out.length >= size) break;
    }
  }
  // A match board is easier, so it doesn't open the checkpoint.
  const mixed = shuffle(out, rand);
  const firstNonMatch = mixed.findIndex((x) => x.kind !== 'match');
  if (firstNonMatch > 0) [mixed[0], mixed[firstNonMatch]] = [mixed[firstNonMatch], mixed[0]];
  return mixed;
}

/** A lesson with the number of its unit, in course order. */
export type UnitLesson = { unit: number; lesson: Lesson };

/**
 * The words and gaps for the daily warm-up: a few from the finished lessons of the last three units the
 * learner has worked in, mixed with items missed before (`missed`, most recent first). Deterministic by seed.
 */
export function warmUpItems(
  lessons: readonly UnitLesson[], finished: ReadonlySet<string>, missed: { words: Word[]; gaps: Gap[] }, seed: number,
): { words: Word[]; gaps: Gap[] } {
  const rand = seededRandom(seed);
  const done = lessons.filter((l) => finished.has(l.lesson.id));
  const units = [...new Set(done.map((l) => l.unit))].slice(-3);
  const recent = done.filter((l) => units.includes(l.unit)).map((l) => l.lesson);
  const words = dedupe([...missed.words.slice(0, 3), ...sample(recent.flatMap((l) => l.words), 5, rand)]).slice(0, 6);
  const gaps = dedupe([...missed.gaps.slice(0, 2), ...sample(recent.flatMap((l) => l.gaps), 3, rand)]).slice(0, 4);
  return { words, gaps };
}

function dedupe<T extends { id: string }>(items: readonly T[]): T[] {
  const seen = new Set<string>();
  return items.filter((x) => (seen.has(x.id) ? false : (seen.add(x.id), true)));
}

/** The warm-up itself: a short mixed review (about 8 questions) of `warmUpItems`. */
export function buildWarmUp(
  lessons: readonly UnitLesson[], finished: ReadonlySet<string>, missed: { words: Word[]; gaps: Gap[] },
  seed: number, options: { listen?: boolean; kinds?: readonly string[] } = {},
): Exercise[] {
  const { words, gaps } = warmUpItems(lessons, finished, missed, seed);
  const earlier = lessons.filter((l) => finished.has(l.lesson.id)).flatMap((l) => l.lesson.words);
  return buildReview(words, gaps, earlier, seed, { listen: options.listen })
    .filter((x) => !options.kinds || options.kinds.includes(x.kind));
}
