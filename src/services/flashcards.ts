import { db } from '../db/client';
import { addDays, levelOf, schedule, START_EASE, type Rating } from '../utils/srs';
import { dayKey } from '../utils/streak';
import { CEFR_LEVELS } from '../utils/levels';
import { daysLate, isNew, ownCardId, type CardMix, type CardRow, type DeckChoice, type OwnCard } from '../utils/flashcards';

export type FrontSide = 'fr' | 'en' | 'mix';
export type CardPrefs = { newPerDay: number; front: FrontSide; mix: CardMix; deck: DeckChoice };
export const DEFAULT_CARD_PREFS: CardPrefs = { newPerDay: 10, front: 'fr', mix: 'grammar', deck: 'all' };

const COLUMNS = 'card_id, level, interval_days, due_day, reviews, lapses, first_seen_day, last_reviewed_at, ease, suspended';

export async function getCardStates(): Promise<Record<string, CardRow>> {
  const rows = await db.getAllAsync<CardRow>(`SELECT ${COLUMNS} FROM flashcards`);
  return Object.fromEntries(rows.map((r) => [r.card_id, r]));
}

export function listOwnCards(): Promise<OwnCard[]> {
  return db.getAllAsync<OwnCard>('SELECT * FROM own_cards ORDER BY id');
}

export function getOwnCard(id: number): Promise<OwnCard | null> {
  return db.getFirstAsync<OwnCard>('SELECT * FROM own_cards WHERE id = ?', id);
}

export async function addOwnCard(fr: string, en: string, note: string, now: Date = new Date()): Promise<number> {
  const r = await db.runAsync(
    'INSERT INTO own_cards (fr, en, note, created_at) VALUES (?, ?, ?, ?)',
    fr.trim(), en.trim(), note.trim() || null, now.toISOString(),
  );
  return r.lastInsertRowId;
}

export async function updateOwnCard(id: number, fr: string, en: string, note: string): Promise<void> {
  await db.runAsync('UPDATE own_cards SET fr = ?, en = ?, note = ? WHERE id = ?', fr.trim(), en.trim(), note.trim() || null, id);
}

export async function deleteOwnCard(id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM own_cards WHERE id = ?', id);
    await db.runAsync('DELETE FROM flashcards WHERE card_id = ?', ownCardId(id));
    await db.runAsync('DELETE FROM card_reviews WHERE card_id = ?', ownCardId(id));
  });
}

/** Cards answered for the first time today, counted against the daily limit of new cards. */
export async function newCardsSeenToday(now: Date = new Date()): Promise<number> {
  const r = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM flashcards WHERE first_seen_day = ?', dayKey(now));
  return r?.n ?? 0;
}

async function writeRow(row: CardRow): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO flashcards (${COLUMNS}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    row.card_id, row.level, row.interval_days, row.due_day, row.reviews, row.lapses, row.first_seen_day,
    row.last_reviewed_at, row.ease, row.suspended,
  );
}

/** What undoAnswer needs to put a card back as it was before an answer. */
export type UndoToken = { cardId: string; prev: CardRow | null; logId: number };

/** Saves an answer and logs it; returns the card's new state and how to undo it. */
export async function recordAnswer(
  cardId: string, rating: Rating, now: Date = new Date(),
): Promise<{ row: CardRow; undo: UndoToken }> {
  const today = dayKey(now);
  const out: { result?: { row: CardRow; undo: UndoToken } } = {};
  await db.withTransactionAsync(async () => {
    const old = await db.getFirstAsync<CardRow>(`SELECT ${COLUMNS} FROM flashcards WHERE card_id = ?`, cardId);
    const fresh = isNew(old);
    const before = fresh ? null : { intervalDays: old!.interval_days, ease: old!.ease };
    const next = schedule(before, rating, daysLate(old ?? undefined, today));
    const wasReview = !fresh && old!.interval_days > 0;
    const row: CardRow = {
      card_id: cardId,
      level: levelOf(next.intervalDays),
      interval_days: next.intervalDays,
      due_day: addDays(today, next.intervalDays),
      reviews: (fresh ? 0 : old!.reviews) + 1,
      // A lapse is forgetting a card that had already graduated.
      lapses: (fresh ? 0 : old!.lapses) + (rating === 'again' && wasReview ? 1 : 0),
      first_seen_day: fresh ? today : old!.first_seen_day,
      last_reviewed_at: now.toISOString(),
      ease: next.ease,
      suspended: old?.suspended ?? 0,
    };
    await writeRow(row);
    const log = await db.runAsync(
      `INSERT INTO card_reviews (card_id, reviewed_at, day, rating, kind, interval_days, last_interval, ease)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      cardId, row.last_reviewed_at, today, rating, fresh ? 'new' : wasReview ? 'review' : 'learning',
      row.interval_days, before?.intervalDays ?? 0, row.ease,
    );
    out.result = { row, undo: { cardId, prev: old ? { ...old } : null, logId: log.lastInsertRowId } };
  });
  return out.result!;
}

/** Takes back an answer: the card returns to its state before it, and the answer leaves the log. */
export async function undoAnswer(token: UndoToken): Promise<void> {
  await db.withTransactionAsync(async () => {
    if (token.prev) await writeRow(token.prev);
    else await db.runAsync('DELETE FROM flashcards WHERE card_id = ?', token.cardId);
    await db.runAsync('DELETE FROM card_reviews WHERE id = ?', token.logId);
  });
}

/** A row for a card that has never been answered: still new, waiting for its first answer. */
function newRow(cardId: string, today: string, suspended: number): CardRow {
  return {
    card_id: cardId, level: 0, interval_days: 0, due_day: today, reviews: 0, lapses: 0, first_seen_day: '',
    last_reviewed_at: '', ease: START_EASE, suspended,
  };
}

/** Puts a card aside (it stops coming up) or brings it back. Works on new cards too. */
export async function setSuspended(cardId: string, on: boolean, now: Date = new Date()): Promise<void> {
  const r = await db.runAsync('UPDATE flashcards SET suspended = ? WHERE card_id = ?', on ? 1 : 0, cardId);
  if (r.changes === 0 && on) await writeRow(newRow(cardId, dayKey(now), 1));
}

/** Makes a card new again (its wait, ease and counts start over); a suspended card stays suspended. */
export async function resetCard(cardId: string, now: Date = new Date()): Promise<void> {
  const old = await db.getFirstAsync<CardRow>(`SELECT ${COLUMNS} FROM flashcards WHERE card_id = ?`, cardId);
  if (!old) return;
  await writeRow(newRow(cardId, dayKey(now), old.suspended));
}

export type ReviewStats = {
  /** Answers given today. */
  today: number;
  /** Share of review answers in the last 30 days that weren't Again; null with no reviews yet. */
  retention: number | null;
  /** How many review answers the retention is based on. */
  retentionOf: number;
  /** Answers per day over the last `days` days. */
  perDay: Record<string, number>;
};

export async function getReviewStats(now: Date = new Date(), days = 182): Promise<ReviewStats> {
  const today = dayKey(now);
  const todayRow = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM card_reviews WHERE day = ?', today);
  const kept = await db.getFirstAsync<{ n: number; ok: number | null }>(
    `SELECT COUNT(*) AS n, SUM(CASE WHEN rating = 'again' THEN 0 ELSE 1 END) AS ok
     FROM card_reviews WHERE kind = 'review' AND day > ?`, addDays(today, -30));
  const rows = await db.getAllAsync<{ day: string; n: number }>(
    'SELECT day, COUNT(*) AS n FROM card_reviews WHERE day > ? GROUP BY day', addDays(today, -days));
  const n = kept?.n ?? 0;
  return {
    today: todayRow?.n ?? 0,
    retention: n > 0 ? (kept?.ok ?? 0) / n : null,
    retentionOf: n,
    perDay: Object.fromEntries(rows.map((r) => [r.day, r.n])),
  };
}

const PREF_KEYS = ['cards.newPerDay', 'cards.front', 'cards.mix', 'cards.deck'];

export async function getCardPrefs(): Promise<CardPrefs> {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    `SELECT key, value FROM settings WHERE key IN (${PREF_KEYS.map(() => '?').join(', ')})`, ...PREF_KEYS);
  const prefs = { ...DEFAULT_CARD_PREFS };
  for (const { key, value } of rows) {
    if (key === 'cards.newPerDay') {
      const n = Number(value);
      if (Number.isInteger(n) && n >= 0) prefs.newPerDay = n;
    } else if (key === 'cards.front') {
      if (value === 'fr' || value === 'en' || value === 'mix') prefs.front = value;
    } else if (key === 'cards.mix') {
      if (value === 'words' || value === 'grammar' || value === 'sentences') prefs.mix = value;
    } else if (key === 'cards.deck') {
      if (value === 'all' || (CEFR_LEVELS as readonly string[]).includes(value)) prefs.deck = value as DeckChoice;
    }
  }
  return prefs;
}

export async function setCardPref<K extends keyof CardPrefs>(key: K, value: CardPrefs[K]): Promise<void> {
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    `cards.${key}`, String(value),
  );
}
