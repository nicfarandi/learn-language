/**
 * Practice exams (DELF/DALF): one row per finished attempt. `papers` is a JSON array of the paper results
 * ({ paperId, kind, score, maxScore, selfEstimate }). `complete` 1: every paper taken, so `passed` is the
 * real verdict; 0: one paper practised on its own (`passed` stays 0).
 */
export const EXAMS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS exam_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    exam_id TEXT NOT NULL,
    papers TEXT NOT NULL,
    total REAL NOT NULL,
    max_score REAL NOT NULL,
    passed INTEGER NOT NULL,
    complete INTEGER NOT NULL,
    taken_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS exam_results_exam ON exam_results (exam_id);
`;
export const EXAMS_TABLES: readonly string[] = ['exam_results'];
