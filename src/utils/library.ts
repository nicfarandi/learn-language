import type { Note, Reading, Sentence, Unit, Visual, Word } from '../content/types';
import { type CefrLevel, unitLevel } from './levels';
import { normalize } from './text';

/**
 * The Library: everything from finished lessons, indexed once for browsing and search. Words, rule cards
 * (grammar), sentences (phrases), readings and visuals (pictures), each with the unit and lesson it came from.
 */

export type Level = CefrLevel;

export const LEVEL_NAMES: Record<Level, string> = {
  A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', C2: 'Mastery',
};

/** The CEFR level of a unit number (from src/utils/levels.ts). */
export const levelOfUnit = unitLevel;

/** Where an item came from. */
export type Origin = {
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  lessonId: string;
  lessonTitle: string;
  level: Level;
};

/** One library item with its origin and its search key (lower case, no accents). */
export type Entry<T> = Origin & { item: T; key: string };

export type Library = {
  words: Entry<Word>[];
  notes: Entry<Note>[];
  phrases: Entry<Sentence>[];
  readings: Entry<Reading>[];
  visuals: Entry<Visual>[];
};

// Content objects never change while the app runs, so each item's search key is worked out once.
const keyCache = new WeakMap<object, string>();
function keyOf(item: object, parts: () => (string | undefined)[]): string {
  let key = keyCache.get(item);
  if (key === undefined) {
    key = normalize(parts().filter(Boolean).join(' '));
    keyCache.set(item, key);
  }
  return key;
}

function visualText(v: Visual): string[] {
  if (v.kind === 'timeline') return v.points.flatMap((p) => [p.label, p.fr, p.en]);
  if (v.kind === 'table') return [...v.head, ...v.rows.flat()];
  if (v.kind === 'scale') return [v.from, v.to, ...v.items.flatMap((i) => [i.fr, i.en])];
  return v.items.map((i) => i.label);
}

/**
 * Indexes every lesson the learner has finished, in course order. A sentence that appears in several lessons
 * is kept once, where it first appears.
 */
export function buildLibrary(units: readonly Unit[], finished: ReadonlySet<string>): Library {
  const lib: Library = { words: [], notes: [], phrases: [], readings: [], visuals: [] };
  const seenPhrases = new Set<string>();
  for (const unit of units) {
    const level = levelOfUnit(unit.number);
    for (const lesson of unit.lessons) {
      if (!finished.has(lesson.id)) continue;
      const origin: Origin = {
        unitId: unit.id, unitNumber: unit.number, unitTitle: unit.title, lessonId: lesson.id, lessonTitle: lesson.title, level,
      };
      for (const w of lesson.words) lib.words.push({ ...origin, item: w, key: keyOf(w, () => [w.fr, w.en]) });
      for (const n of lesson.notes) {
        lib.notes.push({ ...origin, item: n, key: keyOf(n, () => [n.title, n.body, n.more, ...n.examples.flatMap((e) => [e.fr, e.en])]) });
      }
      for (const s of lesson.sentences) {
        const fr = s.fr.trim();
        if (seenPhrases.has(fr)) continue;
        seenPhrases.add(fr);
        lib.phrases.push({ ...origin, item: s, key: keyOf(s, () => [s.fr, s.en]) });
      }
      for (const r of lesson.readings ?? []) {
        lib.readings.push({ ...origin, item: r, key: keyOf(r, () => [r.title, r.source, r.intro, ...r.lines.flatMap((l) => [l.fr, l.en, l.who])]) });
      }
      for (const v of lesson.visuals ?? []) {
        lib.visuals.push({ ...origin, item: v, key: keyOf(v, () => [v.title, v.caption, ...visualText(v)]) });
      }
    }
  }
  return lib;
}

/** Entries holding every word of the query, accents and case ignored ("ecole" finds "école"). */
export function searchEntries<T>(entries: readonly Entry<T>[], query: string): Entry<T>[] {
  const terms = normalize(query).split(' ').filter(Boolean);
  if (terms.length === 0) return [...entries];
  return entries.filter((e) => terms.every((t) => e.key.includes(t)));
}

/** Readings of one kind, or all of them. */
export function filterReadings(entries: readonly Entry<Reading>[], kind: Reading['kind'] | 'all'): Entry<Reading>[] {
  return kind === 'all' ? [...entries] : entries.filter((e) => e.item.kind === kind);
}

/** The reading kinds present, in the order they first appear. */
export function readingKinds(entries: readonly Entry<Reading>[]): Reading['kind'][] {
  return [...new Set(entries.map((e) => e.item.kind))];
}

export type UnitSection<T> = {
  key: string;
  level: Level;
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  /** True for the first section of its level, where the level's banner goes. */
  firstOfLevel: boolean;
  data: Entry<T>[];
};

/** Course-ordered entries grouped by unit, each section marked when it opens a new level. */
export function groupByUnit<T>(entries: readonly Entry<T>[]): UnitSection<T>[] {
  const sections: UnitSection<T>[] = [];
  for (const e of entries) {
    const last = sections[sections.length - 1];
    if (last && last.unitId === e.unitId) last.data.push(e);
    else {
      sections.push({
        key: e.unitId, level: e.level, unitId: e.unitId, unitNumber: e.unitNumber, unitTitle: e.unitTitle,
        firstOfLevel: !last || last.level !== e.level, data: [e],
      });
    }
  }
  return sections;
}

export type LevelSection<T> = { key: Level; level: Level; data: Entry<T>[] };

/** Entries grouped by CEFR level, in course order. */
export function groupByLevel<T>(entries: readonly Entry<T>[]): LevelSection<T>[] {
  const sections: LevelSection<T>[] = [];
  for (const e of entries) {
    const last = sections[sections.length - 1];
    if (last && last.level === e.level) last.data.push(e);
    else sections.push({ key: e.level, level: e.level, data: [e] });
  }
  return sections;
}

export type LibraryItem = Origin & (
  | { kind: 'note'; item: Note }
  | { kind: 'reading'; item: Reading }
  | { kind: 'visual'; item: Visual }
);

/** Finds a rule card, reading or visual by its id ("u03-l2-n1"), with where it came from. */
export function findLibraryItem(units: readonly Unit[], id: string): LibraryItem | undefined {
  const lessonId = id.slice(0, id.lastIndexOf('-'));
  const unitId = lessonId.slice(0, lessonId.indexOf('-'));
  const unit = units.find((u) => u.id === unitId);
  const lesson = unit?.lessons.find((l) => l.id === lessonId);
  if (!unit || !lesson) return undefined;
  const origin: Origin = {
    unitId: unit.id, unitNumber: unit.number, unitTitle: unit.title, lessonId: lesson.id, lessonTitle: lesson.title,
    level: levelOfUnit(unit.number),
  };
  const note = lesson.notes.find((n) => n.id === id);
  if (note) return { ...origin, kind: 'note', item: note };
  const reading = lesson.readings?.find((r) => r.id === id);
  if (reading) return { ...origin, kind: 'reading', item: reading };
  const visual = lesson.visuals?.find((v) => v.id === id);
  if (visual) return { ...origin, kind: 'visual', item: visual };
  return undefined;
}

/** A rule card's first sentence as plain text, for a one-line preview. */
export function preview(text: string, max = 110): string {
  const plain = text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/\s+/g, ' ').trim();
  const first = plain.match(/^.*?[.!?](\s|$)/)?.[0].trim() ?? plain;
  return first.length > max ? `${first.slice(0, max - 1).trimEnd()}…` : first;
}
