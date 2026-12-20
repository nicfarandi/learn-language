import { createTestDb } from './helpers/sqliteDb';
import { FLASHCARDS_SCHEMA } from '../src/db/flashcardsSchema';
import { addDays, levelName, schedule, waitLabel, LONG_TERM } from '../src/utils/srs';
import { buildDeck, buildQueue, summarise, type CardRow } from '../src/utils/flashcards';
import type { Lesson } from '../src/content/types';

const mockDb = createTestDb();
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import {
  addOwnCard, deleteOwnCard, getCardPrefs, getCardStates, listOwnCards, newCardsSeenToday, recordAnswer, setCardPref,
} from '../src/services/flashcards';

beforeAll(() => mockDb.execAsync(FLASHCARDS_SCHEMA + 'CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);'));

describe('schedule', () => {
  it('climbs one level per "good", through the five levels to long-term', () => {
    let card = schedule(null, 'good');
    const waits = [card.intervalDays];
    while (card.level < LONG_TERM) {
      card = schedule(card, 'good');
      waits.push(card.intervalDays);
    }
    expect(waits).toEqual([1, 3, 7, 16, 35, 75]);
    // Long-term keeps stretching, up to a year.
    card = schedule(card, 'good');
    expect(card).toEqual({ level: LONG_TERM, intervalDays: 188 });
    expect(schedule(card, 'good').intervalDays).toBe(365);
  });

  it('drops back on "again", holds on "hard", skips a level on "easy"', () => {
    expect(schedule({ level: 4, intervalDays: 16 }, 'again')).toEqual({ level: 0, intervalDays: 0 });
    expect(schedule({ level: 3, intervalDays: 7 }, 'hard')).toEqual({ level: 3, intervalDays: 4 });
    expect(schedule(null, 'hard')).toEqual({ level: 0, intervalDays: 0 });
    expect(schedule(null, 'good')).toEqual({ level: 1, intervalDays: 1 });
    expect(schedule(null, 'easy')).toEqual({ level: 2, intervalDays: 3 });
    expect(schedule({ level: 5, intervalDays: 35 }, 'easy').level).toBe(LONG_TERM);
    expect(schedule({ level: LONG_TERM, intervalDays: 100 }, 'hard')).toEqual({ level: LONG_TERM, intervalDays: 60 });
  });

  it('labels waits and levels', () => {
    expect([0, 1, 3, 16, 75, 365].map(waitLabel)).toEqual(['now', '1 day', '3 days', '2 wk', '3 mo', '1 yr']);
    expect([null, 0, 3, LONG_TERM].map(levelName)).toEqual(['New', 'Learning', 'Level 3', 'Long-term']);
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });
});

describe('deck and queue', () => {
  const lesson = (id: string, n: number): Lesson => ({
    id, title: id, goal: '', notes: [], sentences: [], gaps: [],
    words: Array.from({ length: n }, (_, i) => ({ id: `${id}-w${i + 1}`, fr: `${id}fr${i}`, en: `en${i}` })),
  });
  const lessons = [lesson('a', 3), lesson('b', 2)];
  const row = (card_id: string, level: number, due_day: string): CardRow => ({
    card_id, level, interval_days: 1, due_day, reviews: 1, lapses: 0, first_seen_day: '2026-12-01', last_reviewed_at: '',
  });

  it('holds only finished lessons, then own cards', () => {
    const deck = buildDeck(lessons, new Set(['a']), [{ id: 7, fr: 'chouette', en: 'great', note: null, created_at: '' }]);
    expect(deck.map((c) => c.id)).toEqual(['a-w1', 'a-w2', 'a-w3', 'own-7']);
  });

  it('keeps one card for a word taught twice or also added by hand', () => {
    const twice = [lesson('a', 2), { ...lesson('b', 1), words: [{ id: 'b-w1', fr: 'Afr0 ', en: 'again' }] }];
    const deck = buildDeck(twice, new Set(['a', 'b']), [{ id: 1, fr: 'afr1', en: 'mine', note: null, created_at: '' }]);
    expect(deck.map((c) => c.id)).toEqual(['a-w1', 'a-w2']);
  });

  it('puts due cards first, oldest then lowest level, then a limited number of new ones', () => {
    const deck = buildDeck(lessons, new Set(['a', 'b']), []);
    const states = {
      'a-w1': row('a-w1', 3, '2026-12-20'),
      'a-w2': row('a-w2', 1, '2026-12-20'),
      'a-w3': row('a-w3', 2, '2026-12-25'),
      'b-w1': row('b-w1', 4, '2026-12-18'),
    };
    expect(buildQueue(deck, states, '2026-12-20', 1).map((c) => c.id)).toEqual(['b-w1', 'a-w2', 'a-w1', 'b-w2']);
    expect(buildQueue(deck, states, '2026-12-20', 0)).toHaveLength(3);
    expect(summarise(deck, states, '2026-12-20', '2026-12-21')).toEqual({
      total: 5, fresh: 1, levels: [0, 1, 1, 1, 1, 0, 0], dueToday: 3, dueTomorrow: 0,
    });
  });
});

describe('service', () => {
  it('saves answers, counts new cards and lapses', async () => {
    const day1 = new Date(2026, 11, 20, 9);
    const first = await recordAnswer('w1', 'good', day1);
    expect(first).toMatchObject({ level: 1, interval_days: 1, due_day: '2026-12-21', first_seen_day: '2026-12-20' });
    expect(await newCardsSeenToday(day1)).toBe(1);
    const day2 = new Date(2026, 11, 21, 9);
    await recordAnswer('w1', 'good', day2);
    const lapsed = await recordAnswer('w1', 'again', day2);
    expect(lapsed).toMatchObject({ level: 0, due_day: '2026-12-21', reviews: 3, lapses: 1, first_seen_day: '2026-12-20' });
    expect(await newCardsSeenToday(day2)).toBe(0);
    expect((await getCardStates()).w1.level).toBe(0);
  });

  it('adds and deletes own cards with their progress', async () => {
    const id = await addOwnCard(' la chouette ', ' owl ', ' ');
    expect(await listOwnCards()).toEqual([expect.objectContaining({ id, fr: 'la chouette', en: 'owl', note: null })]);
    await recordAnswer(`own-${id}`, 'good');
    await deleteOwnCard(id);
    expect(await listOwnCards()).toEqual([]);
    expect((await getCardStates())[`own-${id}`]).toBeUndefined();
  });

  it('keeps card settings', async () => {
    expect(await getCardPrefs()).toEqual({ newPerDay: 10, front: 'fr' });
    await setCardPref('newPerDay', 20);
    await setCardPref('front', 'mix');
    expect(await getCardPrefs()).toEqual({ newPerDay: 20, front: 'mix' });
  });
});
