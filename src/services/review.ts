import { db } from '../db/client';
import { lessonOfReading, QUESTION_KIND, questionItemId } from '../utils/review';

/** Ids of items the learner got wrong and hasn't put right since, most recent first. */
export async function getReviewIds(): Promise<string[]> {
  const rows = await db.getAllAsync<{ item_id: string }>(
    'SELECT item_id, MAX(made_at) AS last FROM mistakes GROUP BY item_id ORDER BY last DESC');
  return rows.map((r) => r.item_id);
}

/** Items answered right in a review leave the list. */
export async function clearReviewed(itemIds: readonly string[]): Promise<void> {
  for (const id of itemIds) await db.runAsync('DELETE FROM mistakes WHERE item_id = ?', id);
}

/**
 * Saves one finished attempt at a reading's questions: the questions missed go to Quick review, and those
 * answered right this time leave it. `missed` holds question indexes.
 */
export async function saveReadingMisses(
  readingId: string, questionCount: number, missed: readonly number[], now: Date = new Date(),
): Promise<void> {
  const at = now.toISOString();
  const lessonId = lessonOfReading(readingId);
  await db.withTransactionAsync(async () => {
    for (let i = 0; i < questionCount; i++) {
      await db.runAsync('DELETE FROM mistakes WHERE item_id = ?', questionItemId(readingId, i));
    }
    for (const i of new Set(missed)) {
      if (i < 0 || i >= questionCount) continue;
      await db.runAsync(
        'INSERT INTO mistakes (lesson_id, item_id, kind, made_at) VALUES (?, ?, ?, ?)',
        lessonId, questionItemId(readingId, i), QUESTION_KIND, at,
      );
    }
  });
}

/** Ids of items answered right on the first try in an earlier run (gaps among them are then typed). */
export async function getKnownIds(): Promise<Set<string>> {
  const rows = await db.getAllAsync<{ item_id: string }>('SELECT item_id FROM known_items');
  return new Set(rows.map((r) => r.item_id));
}

/** Forgets items answered wrong again, so they go back to multiple choice next time. */
export async function forgetKnown(itemIds: readonly string[]): Promise<void> {
  for (const id of new Set(itemIds)) await db.runAsync('DELETE FROM known_items WHERE item_id = ?', id);
}

/** Remembers items answered right on the first try; the first time is kept. */
export async function markKnown(itemIds: readonly string[], now: Date = new Date()): Promise<void> {
  const at = now.toISOString();
  for (const id of new Set(itemIds)) {
    await db.runAsync('INSERT OR IGNORE INTO known_items (item_id, first_right_at) VALUES (?, ?)', id, at);
  }
}
