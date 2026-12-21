import type { Gap, Lesson, Word } from '../content/types';
import type { MissedQuestion } from './exercises';

/** The item id a missed reading question is saved under: the reading's id and the question's number. */
export const questionItemId = (readingId: string, index: number) => `${readingId}-q${index + 1}`;

/** The lesson a reading belongs to ("u40-l5-r2" → "u40-l5"); the reading id itself if it has no lesson prefix. */
export const lessonOfReading = (readingId: string) => /^(u\d+-l\d+)-/.exec(readingId)?.[1] ?? readingId;

/** Mistakes saved for reading questions carry this kind, so a lesson's own run never clears them. */
export const QUESTION_KIND = 'question';

export type ReviewItems = { words: Word[]; gaps: Gap[]; questions: MissedQuestion[] };

/**
 * The words, gaps and reading questions behind a list of item ids (mistakes are saved by item id), in the
 * order of `ids` for questions (most recent first). Ids of sentences, notes or items no longer in the course
 * are skipped.
 */
export function reviewItems(lessons: readonly Lesson[], ids: readonly string[]): ReviewItems {
  const want = new Set(ids);
  const words: Word[] = [];
  const gaps: Gap[] = [];
  const found = new Map<string, MissedQuestion>();
  for (const l of lessons) {
    for (const w of l.words) if (want.has(w.id)) words.push(w);
    for (const g of l.gaps) if (want.has(g.id)) gaps.push(g);
    for (const reading of l.readings ?? []) {
      (reading.questions ?? []).forEach((_, index) => {
        const id = questionItemId(reading.id, index);
        if (want.has(id)) found.set(id, { id, reading, index });
      });
    }
  }
  const questions = ids.flatMap((id) => (found.has(id) ? [found.get(id)!] : []));
  return { words, gaps, questions };
}

/** How many items Quick review has waiting: missed words, gaps and reading questions. */
export const reviewCount = (items: ReviewItems) => items.words.length + items.gaps.length + items.questions.length;

/** "Short on time?": the first few due flashcards, then a short warm-up. About two minutes in all. */
export const SHORT_SESSION = { cards: 5, warmUp: 4 } as const;

/**
 * A shorter run cut from a longer one: its first and last questions, since review runs put recognition first
 * and the harder gap and typing questions last, so the short run keeps some of each.
 */
export function shortRun<T>(run: readonly T[], size: number): T[] {
  if (size <= 0 || run.length <= size) return [...run];
  const head = Math.ceil(size / 2);
  return [...run.slice(0, head), ...run.slice(run.length - (size - head))];
}
