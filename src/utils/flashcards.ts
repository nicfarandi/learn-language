import type { Gap, Lesson, Note } from '../content/types';
import { addDays, daysBetween, levelOf, LONG_TERM } from './srs';
import { unitLevel, type CefrLevel } from './levels';
import { normalize } from './text';

/**
 * What a card is: a course word, a grammar "rule card" made from a lesson's gap, a lesson sentence, or a card
 * the learner wrote.
 */
export type CardKind = 'word' | 'rule' | 'sentence' | 'own';

/** The back of a rule card: the gap's prompt and answer, and the rule card (note) that explains it. */
export type RuleSide = { prompt: string; answer: string; title?: string; body?: string };

export type Card = {
  id: string;
  kind: CardKind;
  /** The French: the word, or the whole sentence (a rule card's gap filled in). */
  fr: string;
  /** The English: meaning, translation, or a rule card's hint. */
  en: string;
  tip?: string;
  own: boolean;
  /** The course unit the card comes from; null for own cards. */
  unit: number | null;
  rule?: RuleSide;
};

/** What the database keeps per card. A row with no reviews is still new (suspended, or reset). */
export type CardRow = {
  card_id: string;
  /** Ladder rung, kept in step with interval_days for older builds; read the rung with levelOf(). */
  level: number;
  /** 0 = learning (comes back today); otherwise the days until the next review. */
  interval_days: number;
  due_day: string;
  reviews: number;
  lapses: number;
  /** The day the card was first answered; '' for a card not yet answered. */
  first_seen_day: string;
  last_reviewed_at: string;
  ease: number;
  /** 1 when the learner has put the card aside. */
  suspended: number;
};

export type OwnCard = { id: number; fr: string; en: string; note: string | null; created_at: string };

/** Which cards the deck holds, besides the learner's own: each choice adds to the one before. */
export type CardMix = 'words' | 'grammar' | 'sentences';
export const CARD_MIXES: readonly { value: CardMix; label: string }[] = [
  { value: 'words', label: 'Words' },
  { value: 'grammar', label: 'Words + grammar' },
  { value: 'sentences', label: 'Words + grammar + sentences' },
];

export type CardState = 'new' | 'learning' | 'review' | 'suspended';
export type DeckChoice = 'all' | CefrLevel;

export const ownCardId = (id: number) => `own-${id}`;

/** The unit number in an id like "u07-l2-w3"; null for own cards. */
export function unitOfId(id: string): number | null {
  const m = /^u(\d+)-/.exec(id);
  return m ? Number(m[1]) : null;
}

export const isNew = (row: CardRow | undefined | null) => !row || row.reviews === 0;

export function cardState(row: CardRow | undefined): CardState {
  if (row?.suspended) return 'suspended';
  if (isNew(row)) return 'new';
  return row!.interval_days <= 0 ? 'learning' : 'review';
}

/** A rule card from a gap: the prompt with "___" in front, the answer and its rule card's title and body behind. */
export function ruleCard(gap: Gap, note: Note | undefined): Card {
  return {
    id: gap.id,
    kind: 'rule',
    fr: gap.prompt.replace('___', () => gap.answer),
    en: gap.en,
    own: false,
    unit: unitOfId(gap.id),
    rule: { prompt: gap.prompt, answer: gap.answer, title: note?.title, body: note?.body },
  };
}

const key = (fr: string) => fr.trim().toLowerCase();

/**
 * The deck: the finished lessons in course order (each lesson's words, then its rule cards and sentences, as
 * `mix` allows), then the learner's own cards. A word taught in several lessons (or also added as an own card)
 * is one card, under the id it first had; the same goes for a sentence or a gap met twice.
 */
export function buildDeck(
  lessons: readonly Lesson[], finished: ReadonlySet<string>, own: readonly OwnCard[], mix: CardMix = 'words',
): Card[] {
  const notes = new Map<string, Note>();
  for (const l of lessons) for (const n of l.notes) notes.set(n.id, n);
  const deck: Card[] = [];
  const seen = new Set<string>();
  const add = (k: string, card: Card) => {
    if (seen.has(k)) return;
    seen.add(k);
    deck.push(card);
  };
  for (const l of lessons) {
    if (!finished.has(l.id)) continue;
    for (const w of l.words) {
      add(`w:${key(w.fr)}`, { id: w.id, kind: 'word', fr: w.fr, en: w.en, tip: w.tip, own: false, unit: unitOfId(w.id) });
    }
    if (mix === 'words') continue;
    for (const g of l.gaps) {
      const card = ruleCard(g, notes.get(g.why));
      add(`g:${key(card.fr)}`, card);
    }
    if (mix !== 'sentences') continue;
    for (const s of l.sentences) {
      add(`s:${key(s.fr)}`, { id: s.id, kind: 'sentence', fr: s.fr, en: s.en, own: false, unit: unitOfId(s.id) });
    }
  }
  for (const c of own) {
    add(`w:${key(c.fr)}`, { id: ownCardId(c.id), kind: 'own', fr: c.fr, en: c.en, tip: c.note ?? undefined, own: true, unit: null });
  }
  return deck;
}

/** The cards of one level (own cards belong only to "all"). */
export function filterDeck(deck: readonly Card[], choice: DeckChoice): Card[] {
  if (choice === 'all') return [...deck];
  return deck.filter((c) => c.unit != null && unitLevel(c.unit) === choice);
}

/**
 * Today's session: cards that are due (oldest first, then the shortest wait, so learning cards lead), then up
 * to `newLeft` new cards in course order. Suspended cards never come.
 */
export function buildQueue(
  deck: readonly Card[], states: Readonly<Record<string, CardRow>>, today: string, newLeft: number,
): Card[] {
  const due = deck
    .filter((c) => {
      const s = states[c.id];
      return s && !s.suspended && !isNew(s) && s.due_day <= today;
    })
    .sort((a, b) => {
      const x = states[a.id];
      const y = states[b.id];
      return x.due_day === y.due_day ? x.interval_days - y.interval_days : x.due_day < y.due_day ? -1 : 1;
    });
  const fresh = deck.filter((c) => isNew(states[c.id]) && !states[c.id]?.suspended).slice(0, Math.max(0, newLeft));
  return [...due, ...fresh];
}

/** How many cards an answered card waits before it comes back when the learner pressed Again. */
export const AGAIN_GAP = 3;

/**
 * Puts a card that stays learning back into the session: after Again a few cards later, after Hard at the end.
 * `at` is the position of the card just answered.
 */
export function requeue<T>(queue: readonly T[], at: number, item: T, again: boolean): T[] {
  const next = [...queue];
  const place = again ? Math.min(next.length, at + 1 + AGAIN_GAP) : next.length;
  next.splice(place, 0, item);
  return next;
}

/** How many days late a review card is answered today (0 for learning or new cards). */
export function daysLate(row: CardRow | undefined, today: string): number {
  if (!row || isNew(row) || row.interval_days <= 0) return 0;
  return Math.max(0, daysBetween(row.due_day, today));
}

export type DeckSummary = {
  total: number;
  /** New cards (not suspended). */
  fresh: number;
  /** Count per ladder rung, 0 (learning) to 6 (long-term). */
  levels: number[];
  dueToday: number;
  dueTomorrow: number;
  suspended: number;
};

export function summarise(
  deck: readonly Card[], states: Readonly<Record<string, CardRow>>, today: string, tomorrow: string,
): DeckSummary {
  const levels = Array.from({ length: LONG_TERM + 1 }, () => 0);
  let fresh = 0;
  let dueToday = 0;
  let dueTomorrow = 0;
  let suspended = 0;
  for (const c of deck) {
    const s = states[c.id];
    if (s?.suspended) { suspended++; continue; }
    if (isNew(s)) { fresh++; continue; }
    levels[levelOf(s.interval_days)]++;
    if (s.due_day <= today) dueToday++;
    else if (s.due_day === tomorrow) dueTomorrow++;
  }
  return { total: deck.length, fresh, levels, dueToday, dueTomorrow, suspended };
}

/** Cards due on each of the next `days` days; day 0 (today) also counts cards already overdue. */
export function dueForecast(
  deck: readonly Card[], states: Readonly<Record<string, CardRow>>, today: string, days = 30,
): number[] {
  const counts = Array.from({ length: days }, () => 0);
  for (const c of deck) {
    const s = states[c.id];
    if (!s || s.suspended || isNew(s)) continue;
    const i = Math.max(0, daysBetween(today, s.due_day));
    if (i < days) counts[i]++;
  }
  return counts;
}

export type BrowseFilter = { query: string; state: CardState | 'all'; level: DeckChoice };

/** Each card's searchable text, normalised once (the deck can hold over ten thousand cards). */
const searchText = new WeakMap<Card, string>();
function textOf(card: Card): string {
  let text = searchText.get(card);
  if (text == null) {
    text = `${normalize(card.fr)}\n${normalize(card.en)}`;
    searchText.set(card, text);
  }
  return text;
}

/** Cards matching a search (French or English, accents and case ignored), a state and a level. */
export function browseCards(
  deck: readonly Card[], states: Readonly<Record<string, CardRow>>, filter: BrowseFilter,
): Card[] {
  const q = normalize(filter.query);
  return filterDeck(deck, filter.level).filter((c) => {
    if (filter.state !== 'all' && cardState(states[c.id]) !== filter.state) return false;
    if (!q) return true;
    return textOf(c).includes(q);
  });
}

export type HeatDay = { day: string; count: number } | null;

/**
 * The last `weeks` weeks of reviews as columns of seven days, Monday first, ending with this week; days after
 * today are null.
 */
export function heatmapWeeks(counts: Readonly<Record<string, number>>, today: string, weeks: number): HeatDay[][] {
  const [y, m, d] = today.split('-').map(Number);
  const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7; // Monday = 0
  const start = addDays(today, -weekday - 7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    Array.from({ length: 7 }, (_, i) => {
      const day = addDays(start, w * 7 + i);
      return day > today ? null : { day, count: counts[day] ?? 0 };
    }));
}

/** 0–4: how dark a heatmap day is, relative to the busiest day shown. */
export function heatLevel(count: number, max: number): number {
  if (count <= 0 || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4)));
}
