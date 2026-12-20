/** CEFR levels and the units each covers (planning/LEVELS.md). Pure, no database. */

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/** Each level with its first and last unit number. */
export const LEVEL_UNITS: readonly { level: CefrLevel; first: number; last: number }[] = [
  { level: 'A1', first: 0, last: 18 },
  { level: 'A2', first: 19, last: 35 },
  { level: 'B1', first: 36, last: 55 },
  { level: 'B2', first: 56, last: 83 },
  { level: 'C1', first: 84, last: 109 },
  { level: 'C2', first: 110, last: 129 },
];

export const CEFR_LEVELS: readonly CefrLevel[] = LEVEL_UNITS.map((l) => l.level);

/** The CEFR level of a unit number (units past the last count as C2). */
export function unitLevel(unitNumber: number): CefrLevel {
  for (const l of LEVEL_UNITS) if (unitNumber <= l.last) return l.level;
  return 'C2';
}
