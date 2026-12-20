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
import u20 from './u20.json';
import u21 from './u21.json';
import u22 from './u22.json';
import u23 from './u23.json';
import u24 from './u24.json';
import u25 from './u25.json';
import u26 from './u26.json';
import u27 from './u27.json';
import u28 from './u28.json';
import u29 from './u29.json';
import u30 from './u30.json';
import u31 from './u31.json';
import u32 from './u32.json';
import u33 from './u33.json';
import u34 from './u34.json';
import u35 from './u35.json';
import u36 from './u36.json';
import u37 from './u37.json';
import u38 from './u38.json';
import u39 from './u39.json';
import u40 from './u40.json';
import u41 from './u41.json';
import u42 from './u42.json';
import u43 from './u43.json';
import u44 from './u44.json';
import u45 from './u45.json';
import u46 from './u46.json';
import u47 from './u47.json';
import u48 from './u48.json';
import u49 from './u49.json';
import u50 from './u50.json';
import u51 from './u51.json';
import u52 from './u52.json';
import u53 from './u53.json';
import u54 from './u54.json';
import u55 from './u55.json';
import u56 from './u56.json';
import u57 from './u57.json';
import u58 from './u58.json';
import u59 from './u59.json';
import u60 from './u60.json';
import u61 from './u61.json';
import u62 from './u62.json';
import u63 from './u63.json';
import u64 from './u64.json';
import u65 from './u65.json';
import u66 from './u66.json';
import u67 from './u67.json';
import u68 from './u68.json';
import u69 from './u69.json';
import u70 from './u70.json';
import u71 from './u71.json';
import u72 from './u72.json';
import u73 from './u73.json';
import u74 from './u74.json';
import u75 from './u75.json';
import u76 from './u76.json';
import u77 from './u77.json';
import u78 from './u78.json';
import u79 from './u79.json';
import u80 from './u80.json';
import u81 from './u81.json';
import u82 from './u82.json';
import u83 from './u83.json';

/** Every unit in course order. Add a new unit's JSON here once it has passed the content tests. */
export const UNITS: readonly Unit[] = [u00, u01, u02, u03, u04, u05, u06, u07, u08, u09, u10, u11, u12, u13, u14, u15, u16, u17, u18, u19, u20, u21, u22, u23, u24, u25, u26, u27, u28, u29, u30, u31, u32, u33, u34, u35, u36, u37, u38, u39, u40, u41, u42, u43, u44, u45, u46, u47, u48, u49, u50, u51, u52, u53, u54, u55, u56, u57, u58, u59, u60, u61, u62, u63, u64, u65, u66, u67, u68, u69, u70, u71, u72, u73, u74, u75, u76, u77, u78, u79, u80, u81, u82, u83] as Unit[];

export type LessonRef = { unit: Unit; lesson: Lesson; index: number };

/** All lessons in course order, with their unit. */
export const LESSONS: readonly LessonRef[] = UNITS.flatMap((unit) => unit.lessons.map((lesson) => ({ unit, lesson })))
  .map((ref, index) => ({ ...ref, index }));

export function findLesson(id: string): LessonRef | undefined {
  return LESSONS.find((l) => l.lesson.id === id);
}
