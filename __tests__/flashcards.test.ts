import { createTestDb } from './helpers/sqliteDb';
import { FLASHCARDS_ADDED_COLUMNS, FLASHCARDS_SCHEMA, FLASHCARDS_TABLES } from '../src/db/flashcardsSchema';
import {
  addDays, daysBetween, levelName, levelOf, nextLabel, schedule, waitLabel, LONG_TERM, MIN_EASE, START_EASE,
} from '../src/utils/srs';
import {
  browseCards, buildDeck, buildQueue, cardState, daysLate, dueForecast, filterDeck, heatLevel, heatmapWeeks, requeue,
  ruleCard, summarise, type CardRow,
} from '../src/utils/flashcards';
import { unitLevel } from '../src/utils/levels';
import type { Lesson } from '../src/content/types';

const mockDb = createTestDb();
jest.mock('../src/db/client', () => ({ get db() { return mockDb; } }));
// eslint-disable-next-line import/first
import {
  addOwnCard, deleteOwnCard, getCardPrefs, getCardStates, getOwnCard, getReviewStats, listOwnCards, newCardsSeenToday,
  recordAnswer, resetCard, setCardPref, setSuspended, undoAnswer, updateOwnCard,
} from '../src/services/flashcards';

const addColumns = async (db: ReturnType<typeof createTestDb>) => {
  for (const [table, column, definition] of FLASHCARDS_ADDED_COLUMNS) {
    await db.execAsync(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
};

beforeAll(async () => {
  await mockDb.execAsync(FLASHCARDS_SCHEMA + 'CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);');
  await addColumns(mockDb);
});

describe('schedule (SM-2)', () => {
  it('graduates a learning card on Good (1 day) or Easy (4 days), keeps it learning on Again and Hard', () => {
    expect(schedule(null, 'again')).toEqual({ intervalDays: 0, ease: START_EASE });
    expect(schedule(null, 'hard')).toEqual({ intervalDays: 0, ease: START_EASE });
    expect(schedule(null, 'good')).toEqual({ intervalDays: 1, ease: START_EASE });
    expect(schedule(null, 'easy')).toEqual({ intervalDays: 4, ease: START_EASE });
    // A relearning card keeps the ease it lost on its lapse.
    expect(schedule({ intervalDays: 0, ease: 1.9 }, 'good')).toEqual({ intervalDays: 1, ease: 1.9 });
  });

  it('grows a review card by its ease, and moves the ease like Anki', () => {
    const card = { intervalDays: 10, ease: 2.5 };
    expect(schedule(card, 'again')).toEqual({ intervalDays: 0, ease: 2.3 });
    expect(schedule(card, 'hard')).toEqual({ intervalDays: 12, ease: 2.35 });
    expect(schedule(card, 'good')).toEqual({ intervalDays: 25, ease: 2.5 });
    expect(schedule(card, 'easy')).toEqual({ intervalDays: 33, ease: 2.65 });
  });

  it('keeps each button at least a day beyond the one below it, and ease above its floor', () => {
    expect(schedule({ intervalDays: 1, ease: 1.3 }, 'hard').intervalDays).toBe(2);
    expect(schedule({ intervalDays: 1, ease: 1.3 }, 'good').intervalDays).toBe(3);
    expect(schedule({ intervalDays: 1, ease: 1.3 }, 'easy').intervalDays).toBe(4);
    expect(schedule({ intervalDays: 5, ease: 1.35 }, 'again').ease).toBe(MIN_EASE);
    expect(schedule({ intervalDays: 5, ease: 1.3 }, 'hard').ease).toBe(MIN_EASE);
    expect(schedule({ intervalDays: 3000, ease: 2.5 }, 'easy').intervalDays).toBe(3650);
  });

  it('gives a longer wait to a card remembered late', () => {
    expect(schedule({ intervalDays: 10, ease: 2.5 }, 'good', 4).intervalDays).toBe(30);
    expect(schedule({ intervalDays: 10, ease: 2.5 }, 'hard', 4).intervalDays).toBe(13);
  });

  it('climbs the ladder by wait, matching the old Leitner levels', () => {
    expect([0, 1, 2, 3, 6, 7, 16, 35, 74, 75, 400].map(levelOf)).toEqual([0, 1, 1, 2, 2, 3, 4, 5, 5, LONG_TERM, LONG_TERM]);
    let card = schedule(null, 'good');
    const waits = [card.intervalDays];
    for (let i = 0; i < 4; i++) {
      card = schedule(card, 'good');
      waits.push(card.intervalDays);
    }
    expect(waits).toEqual([1, 3, 8, 20, 50]);
  });

  it('labels waits, buttons and levels', () => {
    expect([0, 1, 3, 16, 75, 365, 548].map(waitLabel)).toEqual(['now', '1 day', '3 days', '2 wk', '3 mo', '1 yr', '1.5 yr']);
    expect(nextLabel('again', 0)).toBe('soon');
    expect(nextLabel('hard', 0)).toBe('later today');
    expect(nextLabel('good', 4)).toBe('4 days');
    expect([null, 0, 3, LONG_TERM].map(levelName)).toEqual(['New', 'Learning', 'Level 3', 'Long-term']);
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(daysBetween('2027-01-02', '2026-12-30')).toBe(-3);
  });
});

describe('levels', () => {
  it('maps units to CEFR levels', () => {
    expect([0, 18, 19, 35, 36, 55, 56, 83, 84, 109, 110, 129].map(unitLevel)).toEqual(
      ['A1', 'A1', 'A2', 'A2', 'B1', 'B1', 'B2', 'B2', 'C1', 'C1', 'C2', 'C2']);
  });
});

const row = (card_id: string, interval_days: number, due_day: string, extra: Partial<CardRow> = {}): CardRow => ({
  card_id, level: levelOf(interval_days), interval_days, due_day, reviews: 1, lapses: 0, first_seen_day: '2026-12-01',
  last_reviewed_at: '', ease: 2.5, suspended: 0, ...extra,
});

describe('deck and queue', () => {
  const lesson = (id: string, n: number): Lesson => ({
    id, title: id, goal: '',
    notes: [{ id: `${id}-n1`, title: `Rule ${id}`, body: 'The **rule**.', examples: [] }],
    sentences: [{ id: `${id}-s1`, fr: `Phrase ${id}.`, en: `Sentence ${id}.` }],
    gaps: [{ id: `${id}-g1`, prompt: `Je ___ ${id}.`, en: `I am ${id}.`, answer: 'suis', options: ['suis', 'es'], why: `${id}-n1` }],
    words: Array.from({ length: n }, (_, i) => ({ id: `${id}-w${i + 1}`, fr: `${id}fr${i}`, en: `en${i}` })),
  });
  const lessons = [lesson('u01-l1', 3), lesson('u20-l1', 2)];

  it('builds rule cards from gaps', () => {
    const card = ruleCard(lessons[0].gaps[0], lessons[0].notes[0]);
    expect(card).toEqual({
      id: 'u01-l1-g1', kind: 'rule', fr: 'Je suis u01-l1.', en: 'I am u01-l1.', own: false, unit: 1,
      rule: { prompt: 'Je ___ u01-l1.', answer: 'suis', title: 'Rule u01-l1', body: 'The **rule**.' },
    });
    expect(ruleCard(lessons[0].gaps[0], undefined).rule).toMatchObject({ title: undefined, body: undefined });
  });

  it('holds only finished lessons, in course order, as the card mix allows, then own cards', () => {
    const own = [{ id: 7, fr: 'chouette', en: 'great', note: null, created_at: '' }];
    expect(buildDeck(lessons, new Set(['u01-l1']), own, 'words').map((c) => c.id))
      .toEqual(['u01-l1-w1', 'u01-l1-w2', 'u01-l1-w3', 'own-7']);
    expect(buildDeck(lessons, new Set(['u01-l1']), own, 'grammar').map((c) => c.id))
      .toEqual(['u01-l1-w1', 'u01-l1-w2', 'u01-l1-w3', 'u01-l1-g1', 'own-7']);
    const all = buildDeck(lessons, new Set(['u01-l1', 'u20-l1']), own, 'sentences');
    expect(all.map((c) => c.id)).toEqual([
      'u01-l1-w1', 'u01-l1-w2', 'u01-l1-w3', 'u01-l1-g1', 'u01-l1-s1', 'u20-l1-w1', 'u20-l1-w2', 'u20-l1-g1', 'u20-l1-s1', 'own-7',
    ]);
    expect(filterDeck(all, 'A2').map((c) => c.id)).toEqual(['u20-l1-w1', 'u20-l1-w2', 'u20-l1-g1', 'u20-l1-s1']);
    expect(filterDeck(all, 'all')).toHaveLength(10);
  });

  it('keeps one card for a word taught twice or also added by hand', () => {
    const twice = [lesson('u01-l1', 2), { ...lesson('u01-l2', 1), words: [{ id: 'u01-l2-w1', fr: 'U01-l1fr0 ', en: 'again' }] }];
    const deck = buildDeck(twice, new Set(['u01-l1', 'u01-l2']), [{ id: 1, fr: 'u01-l1fr1', en: 'mine', note: null, created_at: '' }]);
    expect(deck.map((c) => c.id)).toEqual(['u01-l1-w1', 'u01-l1-w2']);
  });

  it('puts due cards first, oldest then shortest wait, then a limited number of new ones; never suspended', () => {
    const deck = buildDeck(lessons, new Set(['u01-l1', 'u20-l1']), []);
    const states = {
      'u01-l1-w1': row('u01-l1-w1', 7, '2026-12-20'),
      'u01-l1-w2': row('u01-l1-w2', 0, '2026-12-20'),
      'u01-l1-w3': row('u01-l1-w3', 3, '2026-12-25'),
      'u20-l1-w1': row('u20-l1-w1', 16, '2026-12-18'),
      'u20-l1-w2': row('u20-l1-w2', 0, '2026-12-20', { reviews: 0, suspended: 1 }),
    };
    expect(buildQueue(deck, states, '2026-12-20', 5).map((c) => c.id)).toEqual(['u20-l1-w1', 'u01-l1-w2', 'u01-l1-w1']);
    const reset = { ...states, 'u20-l1-w2': row('u20-l1-w2', 0, '2026-12-20', { reviews: 0 }) };
    expect(buildQueue(deck, reset, '2026-12-20', 1).map((c) => c.id)).toEqual(['u20-l1-w1', 'u01-l1-w2', 'u01-l1-w1', 'u20-l1-w2']);
    expect(buildQueue(deck, reset, '2026-12-20', 0)).toHaveLength(3);
    expect(summarise(deck, states, '2026-12-20', '2026-12-21')).toEqual({
      total: 5, fresh: 0, levels: [1, 0, 1, 1, 1, 0, 0], dueToday: 3, dueTomorrow: 0, suspended: 1,
    });
    expect(['u01-l1-w2', 'u01-l1-w1', 'u20-l1-w2', 'nope'].map((id) => cardState(states[id as keyof typeof states])))
      .toEqual(['learning', 'review', 'suspended', 'new']);
  });

  it('brings a card back a few cards later after Again, at the end after Hard', () => {
    expect(requeue(['a', 'b', 'c', 'd', 'e', 'f'], 0, 'a', true)).toEqual(['a', 'b', 'c', 'd', 'a', 'e', 'f']);
    expect(requeue(['a', 'b'], 0, 'a', true)).toEqual(['a', 'b', 'a']);
    expect(requeue(['a', 'b', 'c'], 0, 'a', false)).toEqual(['a', 'b', 'c', 'a']);
  });

  it('counts days late, the due forecast, and finds cards by text, state and level', () => {
    const deck = buildDeck(lessons, new Set(['u01-l1', 'u20-l1']), [], 'grammar');
    const states = {
      'u01-l1-w1': row('u01-l1-w1', 7, '2026-12-17'),
      'u01-l1-w2': row('u01-l1-w2', 3, '2026-12-22'),
      'u01-l1-g1': row('u01-l1-g1', 0, '2026-12-20'),
      'u20-l1-w1': row('u20-l1-w1', 90, '2027-03-01'),
      'u20-l1-w2': row('u20-l1-w2', 5, '2026-12-21', { suspended: 1 }),
    };
    expect(daysLate(states['u01-l1-w1'], '2026-12-20')).toBe(3);
    expect(daysLate(states['u01-l1-g1'], '2026-12-20')).toBe(0);
    const forecast = dueForecast(deck, states, '2026-12-20', 30);
    expect(forecast).toHaveLength(30);
    expect(forecast.slice(0, 3)).toEqual([2, 0, 1]);
    expect(forecast.reduce((a, b) => a + b, 0)).toBe(3);

    const find = (query: string, state: Parameters<typeof browseCards>[2]['state'] = 'all', level: 'all' | 'A1' | 'A2' = 'all') =>
      browseCards(deck, states, { query, state, level }).map((c) => c.id);
    expect(find('suis u01')).toEqual(['u01-l1-g1']);
    expect(find('I AM')).toEqual(['u01-l1-g1', 'u20-l1-g1']);
    expect(find('', 'suspended')).toEqual(['u20-l1-w2']);
    expect(find('', 'new', 'A2')).toEqual(['u20-l1-g1']);
    expect(find('', 'review', 'A1')).toEqual(['u01-l1-w1', 'u01-l1-w2']);
  });

  it('lays out the heatmap in weeks, Monday first', () => {
    // 2026-12-20 is a Sunday.
    const weeks = heatmapWeeks({ '2026-12-14': 3, '2026-12-20': 1 }, '2026-12-20', 2);
    expect(weeks).toHaveLength(2);
    expect(weeks[0][0]).toEqual({ day: '2026-12-07', count: 0 });
    expect(weeks[1][0]).toEqual({ day: '2026-12-14', count: 3 });
    expect(weeks[1][6]).toEqual({ day: '2026-12-20', count: 1 });
    const wed = heatmapWeeks({}, '2026-12-16', 1)[0];
    expect(wed.slice(2, 4)).toEqual([{ day: '2026-12-16', count: 0 }, null]);
    expect([0, 1, 5, 10].map((n) => heatLevel(n, 10))).toEqual([0, 1, 2, 4]);
  });
});

describe('service', () => {
  it('saves answers by SM-2, counts new cards and lapses, and logs each answer', async () => {
    const day1 = new Date(2026, 11, 20, 9);
    const first = await recordAnswer('w1', 'good', day1);
    expect(first.row).toMatchObject({ level: 1, interval_days: 1, due_day: '2026-12-21', first_seen_day: '2026-12-20', ease: 2.5 });
    expect(first.undo.prev).toBeNull();
    expect(await newCardsSeenToday(day1)).toBe(1);
    const day2 = new Date(2026, 11, 21, 9);
    const second = await recordAnswer('w1', 'good', day2);
    expect(second.row).toMatchObject({ interval_days: 3, due_day: '2026-12-24' });
    const lapsed = await recordAnswer('w1', 'again', day2);
    expect(lapsed.row).toMatchObject({ level: 0, interval_days: 0, due_day: '2026-12-21', reviews: 3, lapses: 1, ease: 2.3 });
    expect(await newCardsSeenToday(day2)).toBe(0);
    expect((await getCardStates()).w1.interval_days).toBe(0);

    const stats = await getReviewStats(day2);
    expect(stats.today).toBe(2);
    // The second Good and the Again were both on a graduated card.
    expect(stats.retentionOf).toBe(2);
    expect(stats.retention).toBe(0.5);
    expect(stats.perDay).toEqual({ '2026-12-20': 1, '2026-12-21': 2 });
  });

  it('undoes answers back to the card as it was', async () => {
    const now = new Date(2026, 11, 22, 9);
    const a = await recordAnswer('w2', 'good', now);
    const b = await recordAnswer('w2', 'again', now);
    await undoAnswer(b.undo);
    expect((await getCardStates()).w2).toEqual(a.row);
    await undoAnswer(a.undo);
    expect((await getCardStates()).w2).toBeUndefined();
    expect((await getReviewStats(now)).today).toBe(0);
  });

  it('suspends, unsuspends and resets cards, new or studied', async () => {
    const now = new Date(2026, 11, 23, 9);
    await setSuspended('w3', true, now);
    expect((await getCardStates()).w3).toMatchObject({ suspended: 1, reviews: 0, first_seen_day: '' });
    expect(await newCardsSeenToday(now)).toBe(0);
    await setSuspended('w3', false, now);
    expect(cardState((await getCardStates()).w3)).toBe('new');

    await recordAnswer('w3', 'easy', now);
    expect(cardState((await getCardStates()).w3)).toBe('review');
    await setSuspended('w3', true, now);
    await resetCard('w3', now);
    const reset = (await getCardStates()).w3;
    expect(reset).toMatchObject({ reviews: 0, lapses: 0, interval_days: 0, ease: 2.5, suspended: 1 });
    await setSuspended('w3', false, now);
    // Studying a reset card counts it as new again.
    expect((await recordAnswer('w3', 'good', now)).row).toMatchObject({ reviews: 1, first_seen_day: '2026-12-23' });
  });

  it('adds, edits and deletes own cards with their progress', async () => {
    const id = await addOwnCard(' la chouette ', ' owl ', ' ');
    expect(await listOwnCards()).toEqual([expect.objectContaining({ id, fr: 'la chouette', en: 'owl', note: null })]);
    await updateOwnCard(id, 'le hibou ', 'owl', ' tawny ');
    expect(await getOwnCard(id)).toMatchObject({ fr: 'le hibou', note: 'tawny' });
    await recordAnswer(`own-${id}`, 'good');
    await deleteOwnCard(id);
    expect(await listOwnCards()).toEqual([]);
    expect((await getCardStates())[`own-${id}`]).toBeUndefined();
  });

  it('keeps card settings', async () => {
    expect(await getCardPrefs()).toEqual({ newPerDay: 10, front: 'fr', mix: 'grammar', deck: 'all' });
    await setCardPref('newPerDay', 20);
    await setCardPref('front', 'mix');
    await setCardPref('mix', 'sentences');
    await setCardPref('deck', 'B1');
    expect(await getCardPrefs()).toEqual({ newPerDay: 20, front: 'mix', mix: 'sentences', deck: 'B1' });
  });

  it('lists the review log for backup', () => {
    expect(FLASHCARDS_TABLES).toContain('card_reviews');
  });
});

describe('upgrade from the Leitner ladder', () => {
  it('keeps old rows with their wait, and starts them at ease 2.5', async () => {
    const old = createTestDb();
    await old.execAsync(`CREATE TABLE flashcards (
      card_id TEXT PRIMARY KEY, level INTEGER NOT NULL, interval_days INTEGER NOT NULL, due_day TEXT NOT NULL,
      reviews INTEGER NOT NULL DEFAULT 0, lapses INTEGER NOT NULL DEFAULT 0, first_seen_day TEXT NOT NULL,
      last_reviewed_at TEXT NOT NULL);`);
    await old.runAsync(
      'INSERT INTO flashcards VALUES (?, ?, ?, ?, ?, ?, ?, ?)', 'u01-l1-w1', 3, 7, '2026-12-25', 4, 1, '2026-12-01', 'x');
    await old.execAsync(FLASHCARDS_SCHEMA);
    await addColumns(old);
    const rows = await old.getAllAsync<CardRow>('SELECT * FROM flashcards');
    expect(rows).toEqual([expect.objectContaining({ card_id: 'u01-l1-w1', interval_days: 7, ease: 2.5, suspended: 0 })]);
    expect(cardState(rows[0])).toBe('review');
    expect(levelOf(rows[0].interval_days)).toBe(3);
  });
});
