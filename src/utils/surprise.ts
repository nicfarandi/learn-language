import type { Lesson, Reading } from '../content/types';
import type { Joke } from '../content/jokes';

/** A bonus at the end of a lesson: a culture note from the course, or a neighbour's postcard with a joke. */
export type Surprise = { kind: 'culture'; reading: Reading } | { kind: 'joke'; joke: Joke };

/** About one lesson in this many shows a bonus. */
export const SURPRISE_ONE_IN = 8;

/** A small stable hash of a string (FNV-1a, 32 bits). */
export function hashString(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * The bonus for finishing a lesson on a given day ("YYYY-MM-DD"), or null (most of the time). The same lesson
 * on the same day always gives the same answer, so replaying a lesson doesn't fish for one, and it never
 * depends on streaks or scores. `cultures` are the culture notes the learner has reached; with none, the
 * bonus is a joke.
 */
export function surpriseFor(
  lessonId: string, day: string, cultures: readonly Reading[], jokes: readonly Joke[],
): Surprise | null {
  const h = hashString(`${lessonId}|${day}`);
  if (h % SURPRISE_ONE_IN !== 0) return null;
  const pick = Math.floor(h / SURPRISE_ONE_IN);
  if (cultures.length && pick % 2 === 0) return { kind: 'culture', reading: cultures[Math.floor(pick / 2) % cultures.length] };
  if (!jokes.length) return null;
  return { kind: 'joke', joke: jokes[Math.floor(pick / 2) % jokes.length] };
}

/** The culture notes in the lessons up to and including `lessonId`, in course order. */
export function culturesUpTo(lessons: readonly Lesson[], lessonId: string): Reading[] {
  const end = lessons.findIndex((l) => l.id === lessonId);
  return lessons.slice(0, end + 1).flatMap((l) => (l.readings ?? []).filter((r) => r.kind === 'culture'));
}
