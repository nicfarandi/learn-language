/**
 * One row per checkpoint attempt at the end of a unit. `total` 0 with `passed` 1 marks a unit carried over
 * as passed because its lessons were all finished before checkpoints existed (so no open unit locked).
 */
export const CHECKPOINTS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS checkpoint_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    unit_number INTEGER NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    passed INTEGER NOT NULL,
    taken_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS checkpoint_results_unit ON checkpoint_results (unit_number);
`;
export const CHECKPOINTS_TABLES: readonly string[] = ['checkpoint_results'];
