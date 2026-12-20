import { db } from '../db/client';

export type ReadingScoreRow = {
  reading_id: string;
  best_score: number;
  last_score: number;
  total: number;
  attempts: number;
  updated_at: string;
};

/** Records one finished attempt at a reading's questions, keeping the best score. */
export async function saveReadingScore(readingId: string, score: number, total: number, now: Date = new Date()): Promise<void> {
  await db.runAsync(
    `INSERT INTO reading_scores (reading_id, best_score, last_score, total, attempts, updated_at)
     VALUES (?, ?, ?, ?, 1, ?)
     ON CONFLICT (reading_id) DO UPDATE SET
       best_score = MAX(best_score, excluded.best_score),
       last_score = excluded.last_score,
       total = excluded.total,
       attempts = attempts + 1,
       updated_at = excluded.updated_at`,
    readingId, score, score, total, now.toISOString(),
  );
}

export function getReadingScore(readingId: string): Promise<ReadingScoreRow | null> {
  return db.getFirstAsync<ReadingScoreRow>('SELECT * FROM reading_scores WHERE reading_id = ?', readingId);
}

export type WritingAnswer = { text: string; checked: number[] };

export async function getWriting(taskId: string): Promise<WritingAnswer | null> {
  const row = await db.getFirstAsync<{ text: string; checked: string }>(
    'SELECT text, checked FROM writing_answers WHERE task_id = ?', taskId);
  if (!row) return null;
  return { text: row.text, checked: parseChecked(row.checked) };
}

/** Keeps the learner's text and ticked checklist points on the phone; saving again replaces them. */
export async function saveWriting(taskId: string, answer: WritingAnswer, now: Date = new Date()): Promise<void> {
  await db.runAsync(
    `INSERT INTO writing_answers (task_id, text, checked, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT (task_id) DO UPDATE SET text = excluded.text, checked = excluded.checked, updated_at = excluded.updated_at`,
    taskId, answer.text, JSON.stringify([...new Set(answer.checked)].sort((a, b) => a - b)), now.toISOString(),
  );
}

function parseChecked(json: string): number[] {
  try {
    const v: unknown = JSON.parse(json);
    return Array.isArray(v) ? v.filter((n): n is number => Number.isInteger(n)) : [];
  } catch {
    return [];
  }
}
