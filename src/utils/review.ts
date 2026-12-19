import type { Gap, Lesson, Word } from '../content/types';

/**
 * The words and gaps behind a list of item ids (mistakes are saved by item id). Ids of sentences, notes or
 * items no longer in the course are skipped.
 */
export function reviewItems(lessons: readonly Lesson[], ids: readonly string[]): { words: Word[]; gaps: Gap[] } {
  const want = new Set(ids);
  const words: Word[] = [];
  const gaps: Gap[] = [];
  for (const l of lessons) {
    for (const w of l.words) if (want.has(w.id)) words.push(w);
    for (const g of l.gaps) if (want.has(g.id)) gaps.push(g);
  }
  return { words, gaps };
}
