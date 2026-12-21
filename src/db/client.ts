import * as SQLite from 'expo-sqlite';
import { ACTIVITY_SCHEMA } from './activitySchema';
import { CHECKPOINTS_SCHEMA } from './checkpointsSchema';
import { EXAMS_SCHEMA } from './examsSchema';
import { FLASHCARDS_ADDED_COLUMNS, FLASHCARDS_SCHEMA } from './flashcardsSchema';
import { PROGRESS_SCHEMA } from './progressSchema';
import { READINGS_SCHEMA } from './readingsSchema';
import { runMigrations } from './migrations';

export const db = SQLite.openDatabaseSync('learn-language.db');

const CORE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
`;

/** Columns added after a table first shipped: [table, column, definition]. Added once if missing. */
const ADDED_COLUMNS: [string, string, string][] = [
  ['activity_days', 'minutes', 'INTEGER NOT NULL DEFAULT 0'],
  ...FLASHCARDS_ADDED_COLUMNS,
];

let initPromise: Promise<void> | null = null;

export function initDb(): Promise<void> {
  initPromise ??= (async () => {
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    await db.execAsync(CORE_SCHEMA + PROGRESS_SCHEMA + ACTIVITY_SCHEMA + FLASHCARDS_SCHEMA);
    await db.execAsync(READINGS_SCHEMA);
    await db.execAsync(CHECKPOINTS_SCHEMA);
    await db.execAsync(EXAMS_SCHEMA);
    for (const [table, column, definition] of ADDED_COLUMNS) {
      const cols = await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${table})`);
      if (!cols.some((c) => c.name === column)) {
        await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
      }
    }
    await runMigrations(db);
  })();
  // Let a failed start be retried instead of caching the failure forever.
  initPromise.catch(() => { initPromise = null; });
  return initPromise;
}
