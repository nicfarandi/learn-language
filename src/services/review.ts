import { db } from '../db/client';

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
