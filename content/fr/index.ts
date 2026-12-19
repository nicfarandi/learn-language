import type { Lesson, Unit } from '../../src/content/types';
import u00 from './u00.json';
import u01 from './u01.json';
import u02 from './u02.json';
import u03 from './u03.json';
import u04 from './u04.json';
import u05 from './u05.json';
import u06 from './u06.json';
import u07 from './u07.json';
import u08 from './u08.json';
import u09 from './u09.json';
import u10 from './u10.json';
import u11 from './u11.json';
import u12 from './u12.json';
import u13 from './u13.json';
import u14 from './u14.json';
import u15 from './u15.json';
import u16 from './u16.json';
import u17 from './u17.json';
import u18 from './u18.json';
import u19 from './u19.json';

/** Every unit in course order. Add a new unit's JSON here once it has passed the content tests. */
export const UNITS: readonly Unit[] = [u00, u01, u02, u03, u04, u05, u06, u07, u08, u09, u10, u11, u12, u13, u14, u15, u16, u17, u18, u19] as Unit[];

export type LessonRef = { unit: Unit; lesson: Lesson; index: number };

/** All lessons in course order, with their unit. */
export const LESSONS: readonly LessonRef[] = UNITS.flatMap((unit) => unit.lessons.map((lesson) => ({ unit, lesson })))
  .map((ref, index) => ({ ...ref, index }));

export function findLesson(id: string): LessonRef | undefined {
  return LESSONS.find((l) => l.lesson.id === id);
}
