import { UNITS } from '../content/fr';
import { CEFR_LEVELS } from '../src/utils/levels';
import {
  PER_LEVEL, answerPlacement, buildPlacementBank, currentQuestion, placementProgress, startPlacement, type PlacementState,
} from '../src/utils/placement';

const bank = buildPlacementBank(UNITS, 42);

/** Answers with `knows(level)` until the test ends. */
function run(knows: (level: string, i: number) => boolean): PlacementState {
  let s = startPlacement(bank);
  for (let i = 0; i < 100 && currentQuestion(s); i++) s = answerPlacement(s, knows(currentQuestion(s)!.level, i));
  return s;
}

it('draws five gap questions from different units of every level', () => {
  for (const level of CEFR_LEVELS) {
    expect(bank[level]).toHaveLength(PER_LEVEL);
    for (const q of bank[level]) {
      expect(q.prompt.split('___')).toHaveLength(2);
      expect(q.options).toContain(q.answer);
    }
    expect(new Set(bank[level].map((q) => q.id.split('-')[0])).size).toBe(PER_LEVEL);
  }
});

it('is the same for the same seed', () => {
  expect(buildPlacementBank(UNITS, 42)).toEqual(bank);
  expect(buildPlacementBank(UNITS, 43)).not.toEqual(bank);
});

it('moves up after mostly right and stops at the level that fails', () => {
  const s = run((level) => ['A1', 'A2'].includes(level));
  expect(s.recommended).toBe('B1');
  expect(s.results.map((r) => [r.level, r.passed])).toEqual([['A1', true], ['A2', true], ['B1', false]]);
});

it('recommends A1 to a beginner after a few questions, and C2 to someone who knows it all', () => {
  const beginner = run(() => false);
  expect(beginner.recommended).toBe('A1');
  expect(placementProgress(beginner).answered).toBe(2);
  const expert = run(() => true);
  expect(expert.recommended).toBe('C2');
  expect(placementProgress(expert).answered).toBe(4 * CEFR_LEVELS.length);
});

it('passes a level with four of five and asks no more than needed', () => {
  // One wrong per level, at the start: still passes everything; 5 questions a level.
  const s = run((_, i) => i % 5 !== 0);
  expect(s.recommended).toBe('C2');
  expect(placementProgress(s).answered).toBeLessThanOrEqual(30);
  expect(placementProgress(s).answered).toBeGreaterThanOrEqual(20);
});

it('ignores answers once the test is over', () => {
  const s = run(() => false);
  expect(answerPlacement(s, true)).toBe(s);
  expect(currentQuestion(s)).toBeNull();
});

it('starts the learner at a level with no questions once they pass the one before', () => {
  const gapped = { ...bank, B2: [] };
  let s = startPlacement(gapped);
  for (let i = 0; i < 100 && currentQuestion(s); i++) s = answerPlacement(s, true);
  expect(s.recommended).toBe('B2');
});
