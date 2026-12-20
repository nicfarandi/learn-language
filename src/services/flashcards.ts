import { db } from '../db/client';
import { addDays, schedule, type Rating } from '../utils/srs';
import { dayKey } from '../utils/streak';
import { ownCardId, type CardRow, type OwnCard } from '../utils/flashcards';

export type FrontSide = 'fr' | 'en' | 'mix';
export type CardPrefs = { newPerDay: number; front: FrontSide };
const DEFAULT_PREFS: CardPrefs = { newPerDay: 10, front: 'fr' };

export async function getCardStates(): Promise<Record<string, CardRow>> {
  const rows = await db.getAllAsync<CardRow>('SELECT * FROM flashcards');
  return Object.fromEntries(rows.map((r) => [r.card_id, r]));
}

export function listOwnCards(): Promise<OwnCard[]> {
  return db.getAllAsync<OwnCard>('SELECT * FROM own_cards ORDER BY id');
}

export async function addOwnCard(fr: string, en: string, note: string, now: Date = new Date()): Promise<number> {
  const r = await db.runAsync(
    'INSERT INTO own_cards (fr, en, note, created_at) VALUES (?, ?, ?, ?)',
    fr.trim(), en.trim(), note.trim() || null, now.toISOString(),
  );
  return r.lastInsertRowId;
}

export async function deleteOwnCard(id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM own_cards WHERE id = ?', id);
    await db.runAsync('DELETE FROM flashcards WHERE card_id = ?', ownCardId(id));
  });
}

/** Cards seen for the first time today, counted against the daily limit of new cards. */
export async function newCardsSeenToday(now: Date = new Date()): Promise<number> {
  const r = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM flashcards WHERE first_seen_day = ?', dayKey(now));
  return r?.n ?? 0;
}

/** Saves an answer and returns the card's new state. */
export async function recordAnswer(cardId: string, rating: Rating, now: Date = new Date()): Promise<CardRow> {
  const today = dayKey(now);
  const old = await db.getFirstAsync<CardRow>('SELECT * FROM flashcards WHERE card_id = ?', cardId);
  const next = schedule(old ? { level: old.level, intervalDays: old.interval_days } : null, rating);
  const row: CardRow = {
    card_id: cardId,
    level: next.level,
    interval_days: next.intervalDays,
    due_day: addDays(today, next.intervalDays),
    reviews: (old?.reviews ?? 0) + 1,
    // A lapse is forgetting a card that had already climbed at least one level.
    lapses: (old?.lapses ?? 0) + (rating === 'again' && old && old.level >= 1 ? 1 : 0),
    first_seen_day: old?.first_seen_day ?? today,
    last_reviewed_at: now.toISOString(),
  };
  await db.runAsync(
    `INSERT INTO flashcards (card_id, level, interval_days, due_day, reviews, lapses, first_seen_day, last_reviewed_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (card_id) DO UPDATE SET
       level = excluded.level, interval_days = excluded.interval_days, due_day = excluded.due_day,
       reviews = excluded.reviews, lapses = excluded.lapses, last_reviewed_at = excluded.last_reviewed_at`,
    row.card_id, row.level, row.interval_days, row.due_day, row.reviews, row.lapses, row.first_seen_day, row.last_reviewed_at,
  );
  return row;
}

export async function getCardPrefs(): Promise<CardPrefs> {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    "SELECT key, value FROM settings WHERE key IN ('cards.newPerDay', 'cards.front')");
  const prefs = { ...DEFAULT_PREFS };
  for (const r of rows) {
    if (r.key === 'cards.newPerDay') {
      const n = Number(r.value);
      if (Number.isInteger(n) && n >= 0) prefs.newPerDay = n;
    } else if (r.value === 'fr' || r.value === 'en' || r.value === 'mix') {
      prefs.front = r.value;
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
