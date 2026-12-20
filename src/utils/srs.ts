/**
 * Flashcard scheduling like Anki's SM-2. Pure logic, no database.
 *
 * Every card keeps its own ease (how fast its wait grows) and its wait in days:
 * - A **learning** card (new, or forgotten and being relearnt) has a wait of 0: it comes back later in the same
 *   session. Good graduates it to 1 day, Easy to 4 days; Again and Hard keep it learning.
 * - A **review** card (wait of a day or more) grows its wait on each answer: Hard ×1.2, Good × ease,
 *   Easy × ease × 1.3, counting part of the days it was late. Again is a lapse: it goes back to learning.
 * - Ease starts at 2.5 and moves only on review cards, as in Anki: Again −0.20, Hard −0.15, Easy +0.15, never
 *   below 1.3.
 *
 * The memory ladder (New, Learning, Level 1–5, Long-term) is drawn from the wait, so cards scheduled by the
 * older Leitner ladder keep their place. Sources: docs/french-sources.md section 7, docs/engagement.md.
 */

export type Rating = 'again' | 'hard' | 'good' | 'easy';

export const START_EASE = 2.5;
export const MIN_EASE = 1.3;
const EASE_STEP: Record<Rating, number> = { again: -0.2, hard: -0.15, good: 0, easy: 0.15 };
/** Graduating waits for a learning card. */
const GRADUATE_DAYS = 1;
const EASY_GRADUATE_DAYS = 4;
const HARD_FACTOR = 1.2;
const EASY_BONUS = 1.3;
/** The longest wait: ten years. */
export const MAX_DAYS = 3650;

export const LONG_TERM = 6;
/** The wait in days at which a card reaches Levels 1–5, then long-term. */
export const LEVEL_DAYS = [1, 3, 7, 16, 35] as const;
export const LONG_TERM_DAYS = 75;

/** What scheduling needs to know about a card. `intervalDays` 0 means learning. */
export type CardState = { intervalDays: number; ease: number };

const round2 = (n: number) => Math.round(n * 100) / 100;
const clampDays = (n: number) => Math.min(MAX_DAYS, Math.max(1, Math.round(n)));

/**
 * A card's next wait and ease after an answer. `card` null is a new card. `daysLate` is how many days after
 * its due day a review card is answered; a card remembered after a longer gap earns a longer next wait.
 */
export function schedule(card: CardState | null, rating: Rating, daysLate = 0): CardState {
  const ease = card?.ease ?? START_EASE;
  const last = card?.intervalDays ?? 0;
  if (last <= 0) {
    // Learning: ease doesn't change until the card has graduated.
    if (rating === 'good') return { intervalDays: GRADUATE_DAYS, ease };
    if (rating === 'easy') return { intervalDays: EASY_GRADUATE_DAYS, ease };
    return { intervalDays: 0, ease };
  }
  const late = Math.max(0, daysLate);
  const nextEase = round2(Math.max(MIN_EASE, ease + EASE_STEP[rating]));
  if (rating === 'again') return { intervalDays: 0, ease: nextEase };
  // Each better answer waits at least a day longer than the one below it.
  const hard = clampDays(Math.max(last + 1, (last + late / 4) * HARD_FACTOR));
  if (rating === 'hard') return { intervalDays: hard, ease: nextEase };
  const good = clampDays(Math.max(hard + 1, (last + late / 2) * ease));
  if (rating === 'good') return { intervalDays: good, ease: nextEase };
  return { intervalDays: clampDays(Math.max(good + 1, (last + late) * ease * EASY_BONUS)), ease: nextEase };
}

/** The ladder rung for a studied card's wait: 0 = learning, 1–5 = levels, 6 = long-term. */
export function levelOf(intervalDays: number): number {
  if (intervalDays <= 0) return 0;
  if (intervalDays >= LONG_TERM_DAYS) return LONG_TERM;
  let level = 1;
  for (let i = 0; i < LEVEL_DAYS.length; i++) if (intervalDays >= LEVEL_DAYS[i]) level = i + 1;
  return level;
}

/** "now", "1 day", "3 days", "2 wk", "3 mo", "1 yr": the wait shown under each answer button. */
export function waitLabel(days: number): string {
  if (days <= 0) return 'now';
  if (days === 1) return '1 day';
  if (days < 14) return `${days} days`;
  if (days < 60) return `${Math.round(days / 7)} wk`;
  if (days < 365) return `${Math.round(days / 30)} mo`;
  const years = Math.round(days / 36.5) / 10;
  return `${years} yr`;
}

/** The label under an answer button: a wait, or when a card that stays learning comes back today. */
export function nextLabel(rating: Rating, days: number): string {
  if (days > 0) return waitLabel(days);
  return rating === 'again' ? 'soon' : 'later today';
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

/** Whole days from `from` to `to` (both "YYYY-MM-DD"); negative when `to` is earlier. */
export function daysBetween(from: string, to: string): number {
  const at = (day: string) => {
    const [y, m, d] = day.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  return Math.round((at(to) - at(from)) / 86_400_000);
}
