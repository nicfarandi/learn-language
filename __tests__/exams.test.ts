import fs from 'fs';
import path from 'path';
import { EXAMS } from '../content/fr/exams';
import type { ExamPaperKind } from '../src/content/exam';
import { CEFR_LEVELS } from '../src/utils/levels';
import { checkReading, checkWriting, nonEmpty } from './helpers/readingChecks';

const dir = path.join(__dirname, '..', 'content', 'fr', 'exams');
const LEVEL_IDS = CEFR_LEVELS.map((l) => l.toLowerCase());
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
  .sort((a, b) => LEVEL_IDS.indexOf(a.replace('.json', '')) - LEVEL_IDS.indexOf(b.replace('.json', '')));
const KINDS: ExamPaperKind[] = ['listening', 'reading', 'writing', 'speaking'];

it('every exam file is registered, in level order', () => {
  for (const f of files) expect(LEVEL_IDS).toContain(f.replace('.json', ''));
  expect(EXAMS.map((e) => `${e.id}.json`)).toEqual(files);
});

it('ids are unique across every exam', () => {
  const ids = EXAMS.flatMap((e) => [e.id, ...e.papers.flatMap((p) => [
    p.id, ...(p.documents ?? []).map((d) => d.id), ...(p.tasks ?? []).map((t) => t.id)])]);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

for (const exam of EXAMS) {
  describe(`exam ${exam.id}`, () => {
    it('has an id, level, title, summary and a pass mark by the real rules', () => {
      expect(LEVEL_IDS).toContain(exam.id);
      expect(exam.level).toBe(exam.id.toUpperCase());
      expect(nonEmpty(exam.title) && nonEmpty(exam.summary)).toBe(true);
      expect(exam.papers.length).toBeGreaterThanOrEqual(2);
      const total = exam.papers.reduce((n, p) => n + p.maxScore, 0);
      expect(total).toBe(100);
      // DELF and DALF: 50 out of 100 to pass, and a least mark in each paper below the paper's marks.
      expect(exam.passMark).toBe(total / 2);
      expect(exam.minPerPaper).toBeGreaterThan(0);
      for (const p of exam.papers) expect(exam.minPerPaper).toBeLessThan(p.maxScore);
    });

    it.each(exam.papers.map((p, i) => [p.id, p, i] as const))('paper %s is well formed', (_id, paper, i) => {
      expect(paper.id).toBe(`${exam.id}-p${i + 1}`);
      expect(KINDS).toContain(paper.kind);
      expect(nonEmpty(paper.title) && nonEmpty(paper.intro)).toBe(true);
      expect(paper.minutes).toBeGreaterThan(0);
      expect(paper.maxScore).toBeGreaterThan(0);
      if (paper.prepMinutes !== undefined) expect(paper.prepMinutes).toBeGreaterThan(0);

      if (paper.kind === 'listening' || paper.kind === 'reading') {
        expect(paper.tasks ?? []).toEqual([]);
        const docs = paper.documents ?? [];
        expect(docs.length).toBeGreaterThanOrEqual(1);
        docs.forEach((d, j) => {
          expect(d.id).toBe(`${paper.id}-d${j + 1}`);
          // A listening document can be a short announcement; a reading document is a real text.
          checkReading(d, paper.kind === 'listening' ? 1 : 3);
          expect((d.questions ?? []).length).toBeGreaterThanOrEqual(1);
        });
      } else {
        // Only the DALF C2 papers carry documents here: the oral's recording and the written paper's dossier.
        (paper.documents ?? []).forEach((d, j) => {
          expect(d.id).toBe(`${paper.id}-d${j + 1}`);
          checkReading(d, 1);
        });
        const tasks = paper.tasks ?? [];
        expect(tasks.length).toBeGreaterThanOrEqual(1);
        tasks.forEach((t, k) => {
          expect(t.id).toBe(`${paper.id}-t${k + 1}`);
          // Speaking has no word count: the model is what a candidate might say.
          checkWriting(t, paper.kind === 'writing');
          if (paper.kind === 'writing') expect(t.minWords).toBeGreaterThan(0);
        });
      }
    });
  });
}
