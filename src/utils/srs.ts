/**
 * Flashcard scheduling: a Leitner ladder with Anki-style answer buttons. Pure logic, no database.
 *
 * Levels: 0 = learning (new, or just forgotten; seen again in the same session), 1–5 = Leitner's five boxes,
 * 6 = long-term. Each level waits longer before the next review. "Good" climbs one level, "Easy" two, "Hard"
 * stays put with a shorter wait, "Again" drops back to 0. Long-term cards keep stretching their wait.
 * Sources: docs/french-sources.md, section 7.
 */

export type Rating = 'again' | 'hard' | 'good' | 'easy';

export const LONG_TERM = 6;

/** Days to wait after reaching levels 1–5. */
export const LEVEL_DAYS = [1, 3, 7, 16, 35] as const;
/** First wait on reaching long-term, then each good review multiplies it, up to a year. */
const LONG_TERM_FIRST = 75;
const LONG_TERM_MAX = 365;

export type CardState = { level: number; intervalDays: number };

/** The wait for a level, given the last wait (only long-term cards use it). */
function waitFor(level: number, lastInterval: number, factor: number): number {
  if (level <= 0) return 0;
  if (level < LONG_TERM) return LEVEL_DAYS[level - 1];
  return Math.min(LONG_TERM_MAX, Math.max(LONG_TERM_FIRST, Math.round(lastInterval * factor)));
}

/** A card's next level and wait in days (0 = again this session) after an answer. */
export function schedule(card: CardState | null, rating: Rating): CardState {
  const level = card?.level ?? 0;
  const last = card?.intervalDays ?? 0;
  switch (rating) {
    case 'again':
      return { level: 0, intervalDays: 0 };
    case 'hard': {
      // A learning card isn't ready for Level 1 yet: it comes back later in this session (unlike Good, which
      // moves it up), without counting as forgotten (unlike Again).
      if (level <= 0) return { level: 0, intervalDays: 0 };
      // Not ready to climb: stay on this level, and come back sooner.
      const stay = level;
      const full = stay === LONG_TERM ? Math.max(LONG_TERM_FIRST, last) : waitFor(stay, last, 1);
      return { level: stay, intervalDays: Math.max(1, Math.round(full * 0.6)) };
    }
    case 'good': {
      const next = Math.min(LONG_TERM, level + 1);
      // Only a card already in long-term stretches its last wait; one just arriving starts at the first wait.
      return { level: next, intervalDays: waitFor(next, level === LONG_TERM ? last : 0, 2.5) };
    }
    case 'easy': {
      const next = Math.min(LONG_TERM, level + 2);
      return { level: next, intervalDays: waitFor(next, level === LONG_TERM ? last : 0, 3.5) };
    }
  }
}

/** "now", "1 day", "3 days", "2 wk", "3 mo", "1 yr": the wait shown under each answer button. */
export function waitLabel(days: number): string {
  if (days <= 0) return 'now';
  if (days === 1) return '1 day';
  if (days < 14) return `${days} days`;
  if (days < 60) return `${Math.round(days / 7)} wk`;
  if (days < 365) return `${Math.round(days / 30)} mo`;
  return `${Math.round(days / 365)} yr`;
}

/** The name of a level, as shown on the ladder. */
export function levelName(level: number | null): string {
  if (level == null) return 'New';
  if (level <= 0) return 'Learning';
  if (level >= LONG_TERM) return 'Long-term';
  return `Level ${level}`;
}

/** The local day `days` after `day` ("YYYY-MM-DD"). */
export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
