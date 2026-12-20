/**
 * Readings and writing tasks: the score of each attempt at a reading's questions, and the learner's own text
 * for each writing task with the checklist points they ticked (a JSON array of indexes).
 */
export const READINGS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS reading_scores (
    reading_id TEXT PRIMARY KEY,
    best_score INTEGER NOT NULL,
    last_score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS writing_answers (
    task_id TEXT PRIMARY KEY,
    text TEXT NOT NULL,
    checked TEXT NOT NULL DEFAULT '[]',
    updated_at TEXT NOT NULL
  );
`;
export const READINGS_TABLES: readonly string[] = ['reading_scores', 'writing_answers'];
