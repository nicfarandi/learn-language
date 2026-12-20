import { LESSONS } from '../../../content/fr';
import { getCardPrefs, getCardStates, listOwnCards, newCardsSeenToday, type CardPrefs } from '../../services/flashcards';
import { getAllProgress } from '../../services/progress';
import { buildDeck, type Card, type CardRow, type OwnCard } from '../../utils/flashcards';

export type LoadedDeck = {
  /** Every card the learner has, as the card mix allows, before picking a level. */
  deck: Card[];
  states: Record<string, CardRow>;
  prefs: CardPrefs;
  own: OwnCard[];
  /** New cards still allowed today. */
  newLeft: number;
};

/** The learner's whole deck with its saved states and settings, shared by the flashcard screens. */
export async function loadDeck(): Promise<LoadedDeck> {
  const [progress, states, prefs, own, seen] = await Promise.all([
    getAllProgress(), getCardStates(), getCardPrefs(), listOwnCards(), newCardsSeenToday(),
  ]);
  const deck = buildDeck(LESSONS.map((l) => l.lesson), new Set(Object.keys(progress)), own, prefs.mix);
  return { deck, states, prefs, own, newLeft: Math.max(0, prefs.newPerDay - seen) };
}
