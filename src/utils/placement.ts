import type { Gap, Unit } from '../content/types';
import { CEFR_LEVELS, LEVEL_UNITS, type CefrLevel } from './levels';
import { seededRandom, shuffle } from './random';

/**
 * Placement test: fill-the-gap questions taken from across each level, asked level by level from A1 up.
 * A level is passed with 4 of its 5 questions right and the test moves up; the first level that fails is
 * where the learner should start. At most 30 questions (all six levels), usually fewer. Pure and
 * deterministic by seed.
 */
export const PER_LEVEL = 5;
export const PASS_PER_LEVEL = 4;

export type PlacementQuestion = { level: CefrLevel; id: string; prompt: string; hint: string; options: string[]; answer: string };

export type PlacementState = {
  bank: Record<CefrLevel, PlacementQuestion[]>;
  /** Index into CEFR_LEVELS of the level being tested. */
  level: number;
  right: number;
  wrong: number;
  /** Right answers per level finished so far, in order. */
  results: { level: CefrLevel; right: number; asked: number; passed: boolean }[];
  /** Set when the test is over: the level to start at. */
  recommended: CefrLevel | null;
};

const usable = (g: Gap) => g.prompt.split('___').length === 2 && g.options.includes(g.answer) && g.options.length >= 2;

/** Five questions per level, each from a different unit spread across the level. */
export function buildPlacementBank(units: readonly Unit[], seed: number, perLevel = PER_LEVEL): Record<CefrLevel, PlacementQuestion[]> {
  const rand = seededRandom(seed);
  const bank = {} as Record<CefrLevel, PlacementQuestion[]>;
  for (const { level, first, last } of LEVEL_UNITS) {
    // Skip the first units of A1 (sounds and greetings): too easy to tell anything.
    const inLevel = units.filter((u) => u.number >= Math.max(first, level === 'A1' ? 3 : first) && u.number <= last);
    const picked: PlacementQuestion[] = [];
    const seen = new Set<string>();
    for (const u of shuffle(inLevel, rand)) {
      if (picked.length >= perLevel) break;
      const gaps = shuffle(u.lessons.flatMap((l) => l.gaps).filter(usable), rand);
      const g = gaps.find((x) => !seen.has(x.prompt));
      if (!g) continue;
      seen.add(g.prompt);
      picked.push({ level, id: g.id, prompt: g.prompt, hint: g.en, answer: g.answer, options: shuffle(g.options, rand) });
    }
    bank[level] = picked;
  }
  return bank;
}

export function startPlacement(bank: Record<CefrLevel, PlacementQuestion[]>): PlacementState {
  return skipEmpty({ bank, level: 0, right: 0, wrong: 0, results: [], recommended: null });
}

/** The question to ask now, or null once the test is over. */
export function currentQuestion(state: PlacementState): PlacementQuestion | null {
  if (state.recommended) return null;
  return state.bank[CEFR_LEVELS[state.level]][state.right + state.wrong] ?? null;
}

/** Records an answer. A level ends as soon as its result is certain, so nobody answers more than needed. */
export function answerPlacement(state: PlacementState, correct: boolean): PlacementState {
  if (state.recommended) return state;
  const level = CEFR_LEVELS[state.level];
  const asked = state.bank[level].length;
  const need = Math.min(PASS_PER_LEVEL, asked);
  const right = state.right + (correct ? 1 : 0);
  const wrong = state.wrong + (correct ? 0 : 1);
  const passed = right >= need;
  const failed = wrong > asked - need;
  if (!passed && !failed) return { ...state, right, wrong };
  const results = [...state.results, { level, right, asked: right + wrong, passed }];
  if (failed) return { ...state, right, wrong, results, recommended: level };
  if (state.level + 1 >= CEFR_LEVELS.length) return { ...state, right, wrong, results, recommended: level };
  return skipEmpty({ ...state, level: state.level + 1, right: 0, wrong: 0, results });
}

/** A level with no questions ends the test there: the learner starts at the first level they didn't pass. */
function skipEmpty(state: PlacementState): PlacementState {
  if (state.bank[CEFR_LEVELS[state.level]].length > 0) return state;
  return { ...state, recommended: CEFR_LEVELS[state.level] };
}

/** Questions answered so far, for the progress bar, and the most the test can still ask. */
export function placementProgress(state: PlacementState): { answered: number; most: number } {
  const answered = state.results.reduce((n, r) => n + r.asked, 0) + (state.recommended ? 0 : state.right + state.wrong);
  const remainingLevels = CEFR_LEVELS.slice(state.level).reduce((n, l) => n + state.bank[l].length, 0);
  const most = state.recommended ? answered : answered - (state.right + state.wrong) + remainingLevels;
  return { answered, most };
}
