import type { Lesson, Unit } from '../src/content/types';
import { UNITS } from '../content/fr';
import {
  buildLibrary, filterReadings, findLibraryItem, groupByLevel, groupByUnit, levelOfUnit, preview, readingKinds, searchEntries,
} from '../src/utils/library';

function lesson(id: string, extra: Partial<Lesson> = {}): Lesson {
  return {
    id, title: `Lesson ${id}`, goal: '',
    notes: [{ id: `${id}-n1`, title: 'Le genre', body: 'Nouns are **masculine** or *feminine*. Learn the article.', examples: [{ fr: 'le pain', en: 'the bread' }] }],
    words: [{ id: `${id}-w1`, fr: 'l’école', en: 'the school' }],
    sentences: [{ id: `${id}-s1`, fr: 'Je vais à l’école.', en: 'I go to school.' }, { id: `${id}-s2`, fr: 'Bonjour !', en: 'Hello!' }],
    gaps: [],
    ...extra,
  };
}

function unit(number: number, lessons: Lesson[]): Unit {
  const id = `u${String(number).padStart(2, '0')}`;
  return { id, number, title: `Unit ${number}`, summary: '', canDo: [], lessons };
}

const units: Unit[] = [
  unit(1, [
    lesson('u01-l1', {
      readings: [{ id: 'u01-l1-r1', kind: 'song', title: 'Frère Jacques', source: 'Traditional', lines: [{ fr: 'Dormez-vous ?', en: 'Are you sleeping?' }] }],
    }),
    lesson('u01-l2'),
  ]),
  unit(20, [
    lesson('u20-l1', {
      readings: [{ id: 'u20-l1-r1', kind: 'story', title: 'Le chat', source: 'Written for the course', lines: [{ fr: 'Le chat dort.', en: 'The cat sleeps.' }] }],
      visuals: [{ id: 'u20-l1-v1', kind: 'table', title: 'Avoir', head: ['je', 'tu'], rows: [['ai', 'as']] }],
    }),
  ]),
  unit(110, [lesson('u110-l1')]),
];

describe('levels', () => {
  it('maps units to CEFR levels at the course boundaries', () => {
    expect([0, 18, 19, 35, 36, 55, 56, 83, 84, 109, 110, 129].map(levelOfUnit))
      .toEqual(['A1', 'A1', 'A2', 'A2', 'B1', 'B1', 'B2', 'B2', 'C1', 'C1', 'C2', 'C2']);
  });
});

describe('buildLibrary', () => {
  it('only takes finished lessons, in course order, with their origin', () => {
    const lib = buildLibrary(units, new Set(['u20-l1', 'u01-l1']));
    expect(lib.notes.map((n) => n.lessonId)).toEqual(['u01-l1', 'u20-l1']);
    expect(lib.notes[1]).toMatchObject({ unitId: 'u20', unitNumber: 20, level: 'A2', lessonTitle: 'Lesson u20-l1' });
    expect(lib.readings.map((r) => r.item.id)).toEqual(['u01-l1-r1', 'u20-l1-r1']);
    expect(lib.visuals.map((v) => v.item.id)).toEqual(['u20-l1-v1']);
    expect(lib.words).toHaveLength(2);
  });

  it('keeps a repeated sentence once', () => {
    const lib = buildLibrary(units, new Set(['u01-l1', 'u01-l2']));
    expect(lib.phrases.map((p) => p.item.id)).toEqual(['u01-l1-s1', 'u01-l1-s2']);
  });

  it('is empty when nothing is finished', () => {
    const lib = buildLibrary(units, new Set());
    expect([lib.words, lib.notes, lib.phrases, lib.readings, lib.visuals].every((l) => l.length === 0)).toBe(true);
  });

  it('indexes the whole course quickly', () => {
    const all = new Set(UNITS.flatMap((u) => u.lessons.map((l) => l.id)));
    const t = Date.now();
    const lib = buildLibrary(UNITS, all);
    buildLibrary(UNITS, all);
    expect(lib.notes.length).toBeGreaterThan(100);
    expect(lib.phrases.length).toBeGreaterThan(1000);
    expect(Date.now() - t).toBeLessThan(3000);
  });
});

describe('search', () => {
  const lib = buildLibrary(units, new Set(['u01-l1', 'u20-l1']));

  it('ignores accents and case and needs every word', () => {
    expect(searchEntries(lib.phrases, 'ECOLE').map((p) => p.item.id)).toEqual(['u01-l1-s1']);
    expect(searchEntries(lib.phrases, 'vais school').map((p) => p.item.id)).toEqual(['u01-l1-s1']);
    expect(searchEntries(lib.phrases, 'vais hello')).toEqual([]);
  });

  it('returns everything for an empty query', () => {
    expect(searchEntries(lib.phrases, '  ')).toHaveLength(lib.phrases.length);
  });

  it('searches inside rule cards, readings and visuals', () => {
    expect(searchEntries(lib.notes, 'pain')).toHaveLength(2);
    expect(searchEntries(lib.readings, 'dormez').map((r) => r.item.id)).toEqual(['u01-l1-r1']);
    expect(searchEntries(lib.visuals, 'as')).toHaveLength(1);
  });
});

describe('readings', () => {
  const lib = buildLibrary(units, new Set(['u01-l1', 'u20-l1']));
  it('filters by kind and lists the kinds present', () => {
    expect(readingKinds(lib.readings)).toEqual(['song', 'story']);
    expect(filterReadings(lib.readings, 'story').map((r) => r.item.title)).toEqual(['Le chat']);
    expect(filterReadings(lib.readings, 'all')).toHaveLength(2);
  });
});

describe('grouping', () => {
  const lib = buildLibrary(units, new Set(['u01-l1', 'u01-l2', 'u20-l1', 'u110-l1']));

  it('groups by unit and marks where each level starts', () => {
    const sections = groupByUnit(lib.notes);
    expect(sections.map((s) => [s.unitId, s.level, s.firstOfLevel, s.data.length])).toEqual([
      ['u01', 'A1', true, 2], ['u20', 'A2', true, 1], ['u110', 'C2', true, 1],
    ]);
  });

  it('marks level starts after a search too', () => {
    const sections = groupByUnit(searchEntries(lib.notes, 'genre').filter((n) => n.unitId !== 'u01'));
    expect(sections[0].firstOfLevel).toBe(true);
  });

  it('groups by level', () => {
    expect(groupByLevel(lib.words).map((s) => [s.level, s.data.length])).toEqual([['A1', 2], ['A2', 1], ['C2', 1]]);
  });
});

describe('findLibraryItem', () => {
  it('finds rule cards, readings and visuals by id', () => {
    expect(findLibraryItem(units, 'u01-l1-n1')).toMatchObject({ kind: 'note', unitNumber: 1, level: 'A1' });
    expect(findLibraryItem(units, 'u20-l1-r1')).toMatchObject({ kind: 'reading', level: 'A2' });
    expect(findLibraryItem(units, 'u20-l1-v1')).toMatchObject({ kind: 'visual' });
    expect(findLibraryItem(units, 'u110-l1-n1')).toMatchObject({ kind: 'note', level: 'C2' });
  });

  it('returns nothing for an unknown id', () => {
    expect(findLibraryItem(units, 'u01-l1-n9')).toBeUndefined();
    expect(findLibraryItem(units, 'nonsense')).toBeUndefined();
    expect(findLibraryItem(units, '')).toBeUndefined();
  });

  it('finds every rule card, reading and visual of the real course', () => {
    for (const u of UNITS) for (const l of u.lessons) {
      for (const x of [...l.notes, ...(l.readings ?? []), ...(l.visuals ?? [])]) expect(findLibraryItem(UNITS, x.id)?.item).toBe(x);
    }
  });
});

describe('preview', () => {
  it('gives the first sentence without markup', () => {
    expect(preview('Nouns are **masculine** or *feminine*. Learn the article.')).toBe('Nouns are masculine or feminine.');
  });
  it('shortens a long sentence', () => {
    expect(preview('a'.repeat(200), 20)).toHaveLength(20);
  });
});
