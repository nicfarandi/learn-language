import type { Exam } from '../../../src/content/exam';
import type { CefrLevel } from '../../../src/utils/levels';
import a1 from './a1.json';
import a2 from './a2.json';
import b1 from './b1.json';
import b2 from './b2.json';
import c1 from './c1.json';
import c2 from './c2.json';

/*
 * Practice exams, one per level, in the format of the real DELF/DALF (shape in src/content/exam.ts).
 * A new exam file is imported here and listed in EXAMS, in level order; __tests__/exams.test.ts fails while a
 * file in this folder isn't listed.
 */

/** Every practice exam, in level order (A1 → C2). */
export const EXAMS: readonly Exam[] = [a1, a2, b1, b2, c1, c2] as Exam[];

/** The practice exam of a level, if it has been written. */
export function examForLevel(level: CefrLevel): Exam | undefined {
  return EXAMS.find((e) => e.level === level);
}

export function findExam(id: string): Exam | undefined {
  return EXAMS.find((e) => e.id === id);
}
