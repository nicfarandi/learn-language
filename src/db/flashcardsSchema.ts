/**
 * Flashcards: one row per card that has been studied, suspended or reset (a card with no row, or a row with no
 * reviews, is "new"). Course cards use their word, gap or sentence id as card id; the learner's own cards use
 * "own-<id>". `card_reviews` logs every answer, for stats and undo: `kind` is the card's state before the
 * answer (new, learning or review), `interval_days` the wait it got, `last_interval` the wait it had.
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
  CREATE TABLE IF NOT EXISTS card_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    card_id TEXT NOT NULL,
    reviewed_at TEXT NOT NULL,
    day TEXT NOT NULL,
    rating TEXT NOT NULL,
    kind TEXT NOT NULL,
    interval_days INTEGER NOT NULL,
    last_interval INTEGER NOT NULL,
    ease REAL NOT NULL
  );
  CREATE INDEX IF NOT EXISTS card_reviews_day ON card_reviews (day);
`;

/**
 * Columns added to `flashcards` after it first shipped (spread into ADDED_COLUMNS in src/db/client.ts). Rows
 * from the Leitner ladder keep their wait and start with Anki's ease of 2.5.
 */
export const FLASHCARDS_ADDED_COLUMNS: [string, string, string][] = [
  ['flashcards', 'ease', 'REAL NOT NULL DEFAULT 2.5'],
  ['flashcards', 'suspended', 'INTEGER NOT NULL DEFAULT 0'],
];

export const FLASHCARDS_TABLES: readonly string[] = ['flashcards', 'own_cards', 'card_reviews'];
