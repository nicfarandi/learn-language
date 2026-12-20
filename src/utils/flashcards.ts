import type { Lesson } from '../content/types';
import { LONG_TERM } from './srs';

/** A card in the deck: a course word, or one the learner wrote. */
export type Card = { id: string; fr: string; en: string; tip?: string; own: boolean };

/** What the database keeps per studied card. */
export type CardRow = {
  card_id: string;
  level: number;
  interval_days: number;
  due_day: string;
  reviews: number;
  lapses: number;
  first_seen_day: string;
  last_reviewed_at: string;
};

export type OwnCard = { id: number; fr: string; en: string; note: string | null; created_at: string };

export const ownCardId = (id: number) => `own-${id}`;

const key = (fr: string) => fr.trim().toLowerCase();

/**
 * The deck: every word of the finished lessons in course order, then the learner's own cards. A word taught in
 * several lessons (or also added as an own card) is one card, under the id it first had in course order.
 */
export function buildDeck(lessons: readonly Lesson[], finished: ReadonlySet<string>, own: readonly OwnCard[]): Card[] {
  const deck: Card[] = [];
  const seen = new Set<string>();
  const add = (card: Card) => {
    if (seen.has(key(card.fr))) return;
    seen.add(key(card.fr));
    deck.push(card);
  };
  for (const l of lessons) {
    if (!finished.has(l.id)) continue;
    for (const w of l.words) add({ id: w.id, fr: w.fr, en: w.en, tip: w.tip, own: false });
  }
  for (const c of own) add({ id: ownCardId(c.id), fr: c.fr, en: c.en, tip: c.note ?? undefined, own: true });
  return deck;
}

/** Today's session: cards that are due (oldest first, then lowest level), then up to `newLeft` new cards. */
export function buildQueue(
  deck: readonly Card[], states: Readonly<Record<string, CardRow>>, today: string, newLeft: number,
): Card[] {
  const due = deck
    .filter((c) => states[c.id] && states[c.id].due_day <= today)
    .sort((a, b) => {
      const x = states[a.id];
      const y = states[b.id];
      return x.due_day === y.due_day ? x.level - y.level : x.due_day < y.due_day ? -1 : 1;
    });
  const fresh = deck.filter((c) => !states[c.id]).slice(0, Math.max(0, newLeft));
  return [...due, ...fresh];
}

export type DeckSummary = {
  total: number;
  /** Cards never studied. */
  fresh: number;
  /** Count per level, 0 (learning) to 6 (long-term). */
  levels: number[];
  dueToday: number;
  dueTomorrow: number;
};

export function summarise(
  deck: readonly Card[], states: Readonly<Record<string, CardRow>>, today: string, tomorrow: string,
): DeckSummary {
  const levels = Array.from({ length: LONG_TERM + 1 }, () => 0);
  let fresh = 0;
  let dueToday = 0;
  let dueTomorrow = 0;
  for (const c of deck) {
    const s = states[c.id];
    if (!s) { fresh++; continue; }
    levels[Math.min(LONG_TERM, Math.max(0, s.level))]++;
    if (s.due_day <= today) dueToday++;
    else if (s.due_day === tomorrow) dueTomorrow++;
  }
  return { total: deck.length, fresh, levels, dueToday, dueTomorrow };
}
