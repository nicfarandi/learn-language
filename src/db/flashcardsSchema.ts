/**
 * Flashcards: one row per card that has been studied at least once (a card with no row is "new"). Course
 * words use their word id as card id; the learner's own cards use "own-<id>".
 */
export const FLASHCARDS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS flashcards (
    card_id TEXT PRIMARY KEY,
    level INTEGER NOT NULL,
    interval_days INTEGER NOT NULL,
    due_day TEXT NOT NULL,
    reviews INTEGER NOT NULL DEFAULT 0,
    lapses INTEGER NOT NULL DEFAULT 0,
    first_seen_day TEXT NOT NULL,
    last_reviewed_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS flashcards_due ON flashcards (due_day);
  CREATE TABLE IF NOT EXISTS own_cards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fr TEXT NOT NULL,
    en TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL
  );
`;
export const FLASHCARDS_TABLES: readonly string[] = ['flashcards', 'own_cards'];
