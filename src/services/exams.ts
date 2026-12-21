import { db } from '../db/client';
import type { PaperResult } from '../utils/exam';

export type ExamSummary = {
  /** Best total of a full exam (every paper), or null if none finished yet. */
  bestTotal: number | null;
  /** Marks of a full exam (100), or null if none finished yet. */
  maxScore: number | null;
  /** A full exam passed at least once. */
  passed: boolean;
  /** Full exams finished. */
  attempts: number;
  /** Papers practised on their own. */
  practised: number;
};

type Row = { exam_id: string; best: number | null; max_score: number | null; passed: number; attempts: number; practised: number };

/** Each exam's results so far, by exam id. Exams never tried have no entry. */
export async function getExamSummaries(): Promise<Record<string, ExamSummary>> {
  const rows = await db.getAllAsync<Row>(
    `SELECT exam_id,
            MAX(CASE WHEN complete = 1 THEN total END) AS best,
            MAX(CASE WHEN complete = 1 THEN max_score END) AS max_score,
            MAX(passed) AS passed,
            SUM(complete) AS attempts,
            SUM(1 - complete) AS practised
     FROM exam_results GROUP BY exam_id`);
  return Object.fromEntries(rows.map((r) => [r.exam_id, {
    bestTotal: r.best, maxScore: r.max_score, passed: r.passed === 1, attempts: r.attempts, practised: r.practised,
  }]));
}

export type ExamAttempt = { papers: PaperResult[]; total: number; maxScore: number; passed: boolean; complete: boolean; takenAt: string };

/** Saves a finished exam (`complete`) or one paper practised on its own. */
export async function saveExamResult(
  examId: string, attempt: { papers: readonly PaperResult[]; total: number; maxScore: number; passed: boolean; complete: boolean },
  now: Date = new Date(),
): Promise<void> {
  await db.runAsync(
    'INSERT INTO exam_results (exam_id, papers, total, max_score, passed, complete, taken_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    examId, JSON.stringify(attempt.papers), attempt.total, attempt.maxScore, attempt.complete && attempt.passed ? 1 : 0,
    attempt.complete ? 1 : 0, now.toISOString());
}

/** An exam's attempts, newest first. */
export async function getExamAttempts(examId: string, limit = 10): Promise<ExamAttempt[]> {
  const rows = await db.getAllAsync<{ papers: string; total: number; max_score: number; passed: number; complete: number; taken_at: string }>(
    'SELECT papers, total, max_score, passed, complete, taken_at FROM exam_results WHERE exam_id = ? ORDER BY id DESC LIMIT ?', examId, limit);
  return rows.map((r) => ({
    papers: parsePapers(r.papers), total: r.total, maxScore: r.max_score, passed: r.passed === 1, complete: r.complete === 1, takenAt: r.taken_at,
  }));
}

function parsePapers(json: string): PaperResult[] {
  try {
    const v: unknown = JSON.parse(json);
    return Array.isArray(v) ? (v as PaperResult[]) : [];
  } catch {
    return [];
  }
}
