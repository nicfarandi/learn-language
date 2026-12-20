import fs from 'fs';
import path from 'path';
import { UNITS } from '../content/fr';
import wordIcons from '../content/fr/word-icons.json';
import { ICON_SHAPES } from '../src/content/iconShapes';
import type { Unit } from '../src/content/types';
import { countWords } from '../src/utils/reading';

const dir = path.join(__dirname, '..', 'content', 'fr');
const files = fs.readdirSync(dir).filter((f) => /^u\d{2,3}\.json$/.test(f))
  .sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10));

const nonEmpty = (s: unknown) => typeof s === 'string' && s.trim().length > 0;

it('every unit file is registered, in order', () => {
  expect(UNITS.map((u) => `${u.id}.json`)).toEqual(files);
  UNITS.forEach((u, i) => expect(u.number).toBe(i));
});

it('ids are unique across the whole course', () => {
  const ids: string[] = [];
  for (const u of UNITS) {
    ids.push(u.id);
    for (const l of u.lessons) {
      ids.push(l.id);
      for (const k of ['notes', 'words', 'sentences', 'gaps'] as const) ids.push(...l[k].map((x) => x.id));
      ids.push(...(l.visuals ?? []).map((x) => x.id), ...(l.readings ?? []).map((x) => x.id));
      if (l.writing) ids.push(l.writing.id);
    }
  }
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

describe.each(UNITS.map((u) => [u.id, u] as [string, Unit]))('%s', (_, unit) => {
  it('has a title, summary, I-can statements and lessons', () => {
    expect(unit.id).toMatch(/^u\d{2,3}$/);
    expect(nonEmpty(unit.title) && nonEmpty(unit.summary)).toBe(true);
    expect(unit.canDo.length).toBeGreaterThanOrEqual(3);
    // Units 0–35 have 4 lessons plus top-ups ("More words", and lessons added after the level audit);
    // units from 36 on have 5, plus at most one added after the audit.
    expect(unit.lessons.length).toBeGreaterThanOrEqual(unit.number >= 36 ? 5 : 4);
    expect(unit.lessons.length).toBeLessThanOrEqual(unit.number >= 36 ? 6 : 7);
  });

  it.each(unit.lessons.map((l) => [l.id, l]))('lesson %s is well formed', (_id, lesson) => {
    expect(lesson.id).toMatch(new RegExp(`^${unit.id}-l\\d$`));
    expect(lesson.id).toBe(`${unit.id}-l${unit.lessons.indexOf(lesson) + 1}`);
    expect(nonEmpty(lesson.title) && nonEmpty(lesson.goal)).toBe(true);
    const prefix = `${lesson.id}-`;
    const all = [...lesson.notes, ...lesson.words, ...lesson.sentences, ...lesson.gaps, ...(lesson.visuals ?? []), ...(lesson.readings ?? []),
      ...(lesson.writing ? [lesson.writing] : [])];
    for (const x of all) expect(x.id.startsWith(prefix)).toBe(true);

    expect(lesson.notes.length).toBeGreaterThanOrEqual(1);
    for (const n of lesson.notes) {
      expect(nonEmpty(n.title) && nonEmpty(n.body)).toBe(true);
      expect(n.examples.length).toBeGreaterThanOrEqual(2);
      for (const e of n.examples) expect(nonEmpty(e.fr) && nonEmpty(e.en)).toBe(true);
    }

    expect(lesson.words.length).toBeGreaterThanOrEqual(5);
    for (const w of lesson.words) expect(nonEmpty(w.fr) && nonEmpty(w.en)).toBe(true);
    expect(new Set(lesson.words.map((w) => w.fr)).size).toBe(lesson.words.length);
    expect(new Set(lesson.words.map((w) => w.en)).size).toBe(lesson.words.length);

    const noteIds = new Set(lesson.notes.map((n) => n.id));
    for (const s of lesson.sentences) {
      expect(nonEmpty(s.fr) && nonEmpty(s.en)).toBe(true);
      if (s.note) expect(noteIds).toContain(s.note);
      expect(s.fr).not.toMatch(/ [,.]/);
      // Tile exercises split on spaces: a token with no letter or digit ("%", "+", "→") can't be a tile.
      expect(s.fr).not.toMatch(/(^|\s)[%+→=/](?=\s|[.,]|$)/);
    }
    for (const g of lesson.gaps) {
      expect(g.prompt.split('___').length).toBe(2);
      expect(g.prompt).not.toMatch(/ [,.]/);
      expect(g.prompt).not.toMatch(/\p{L}___|___\p{L}/u);
      expect(g.options).toContain(g.answer);
      expect(new Set(g.options).size).toBe(g.options.length);
      expect(g.options.length).toBeGreaterThanOrEqual(2);
      expect(g.options.length).toBeLessThanOrEqual(4);
      expect(noteIds).toContain(g.why);
    }

    for (const v of lesson.visuals ?? []) {
      expect(nonEmpty(v.title)).toBe(true);
      if (v.kind === 'timeline') {
        expect(v.points.length).toBeGreaterThanOrEqual(2);
        for (const pt of v.points) expect(nonEmpty(pt.label) && nonEmpty(pt.fr) && nonEmpty(pt.en)).toBe(true);
      } else if (v.kind === 'table') {
        expect(v.head.length).toBeGreaterThanOrEqual(2);
        expect(v.rows.length).toBeGreaterThanOrEqual(2);
        for (const r of v.rows) expect(r.length).toBe(v.head.length);
      } else if (v.kind === 'scale') {
        expect(nonEmpty(v.from) && nonEmpty(v.to)).toBe(true);
        expect(v.items.length).toBeGreaterThanOrEqual(3);
      } else if (v.kind === 'bars') {
        expect(v.items.length).toBeGreaterThanOrEqual(2);
        for (const b of v.items) expect(nonEmpty(b.label) && b.value >= 0).toBe(true);
      } else {
        throw new Error(`unknown visual kind in ${(v as { id: string }).id}`);
      }
    }
    const kinds = ['story', 'dialogue', 'poem', 'song', 'letter', 'article', 'culture'];
    for (const r of lesson.readings ?? []) {
      expect(kinds).toContain(r.kind);
      expect(nonEmpty(r.title) && nonEmpty(r.source)).toBe(true);
      expect(r.lines.filter((l) => nonEmpty(l.fr)).length).toBeGreaterThanOrEqual(4);
      for (const l of r.lines) if (nonEmpty(l.fr)) expect(nonEmpty(l.en)).toBe(true);
      if (r.kind === 'dialogue') expect(r.lines.filter((l) => nonEmpty(l.fr)).every((l) => nonEmpty(l.who))).toBe(true);
      for (const q of r.questions ?? []) {
        expect(nonEmpty(q.q)).toBe(true);
        if (q.kind === 'truefalse') {
          // True or false, and the line that proves it: a real line of this reading, with text.
          expect(typeof q.answer).toBe('boolean');
          expect(Number.isInteger(q.line)).toBe(true);
          expect(nonEmpty(r.lines[q.line]?.fr)).toBe(true);
        } else {
          expect([undefined, 'choice']).toContain(q.kind);
          expect(q.options).toContain(q.answer);
          expect(new Set(q.options).size).toBe(q.options.length);
          expect(q.options.length).toBeGreaterThanOrEqual(2);
          expect(q.options.length).toBeLessThanOrEqual(4);
        }
      }
    }
    if (lesson.writing) {
      const w = lesson.writing;
      expect(w.id).toMatch(new RegExp(`^${lesson.id}-wr\\d+$`));
      expect(nonEmpty(w.prompt) && nonEmpty(w.model)).toBe(true);
      expect(Number.isInteger(w.minWords) && w.minWords > 0).toBe(true);
      if (w.maxWords !== undefined) expect(w.maxWords).toBeGreaterThanOrEqual(w.minWords);
      // The model keeps to the length it asks for, within the DELF's 10 % tolerance.
      expect(countWords(w.model)).toBeGreaterThanOrEqual(Math.floor(w.minWords * 0.9));
      if (w.maxWords !== undefined) expect(countWords(w.model)).toBeLessThanOrEqual(Math.ceil(w.maxWords * 1.1));
      expect(w.checklist.length).toBeGreaterThanOrEqual(2);
      for (const c of w.checklist) expect(nonEmpty(c)).toBe(true);
    }
  });
});

it('every word icon points at a real word and a real icon', () => {
  const icons = wordIcons as Record<string, string>;
  const wordIds = new Set(UNITS.flatMap((u) => u.lessons.flatMap((l) => l.words.map((w) => w.id))));
  for (const [id, key] of Object.entries(icons)) {
    expect(wordIds.has(id)).toBe(true);
    if (/^(num|cal):/.test(key)) continue;
    if (key.startsWith('sw:')) { expect(key).toMatch(/^sw:#[0-9A-F]{6}$/); continue; }
    expect(ICON_SHAPES[key]).toBeDefined();
  }
});
