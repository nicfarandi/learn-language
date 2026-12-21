import type { Lesson, Reading, Sentence, Visual, Word } from '../content/types';
import { acceptedForms, normalize, phraseChunks, sentenceTiles } from './text';
import { findMinimalPair } from './minimalPairs';
import { pictureKey } from './pictures';
import { sample, seededRandom, shuffle } from './random';

/** What the feedback panel shows after an answer. */
export type Explain = { fr: string; en: string; tip?: string; noteId?: string };

export type Exercise =
  | { kind: 'pick'; id: string; itemId: string; direction: 'fr-en' | 'en-fr'; prompt: string; options: string[]; answer: string; explain: Explain }
  | { kind: 'listen'; id: string; itemId: string; audio: string; options: string[]; answer: string; explain: Explain }
  | { kind: 'match'; id: string; pairs: { itemId: string; fr: string; en: string }[] }
  /**
   * Fill the gap: pick from `options`, or, once the learner has answered this gap right before (`typed`), type
   * it, checked like a typed word against `accepted`.
   */
  | { kind: 'gap'; id: string; itemId: string; prompt: string; hint: string; options: string[]; answer: string; explain: Explain; typed?: boolean; accepted?: string[] }
  | { kind: 'build'; id: string; itemId: string; en: string; tiles: string[]; answer: string; explain: Explain }
  | { kind: 'type'; id: string; itemId: string; en: string; accepted: string[]; explain: Explain }
  /** Name the object: the word's picture (WordIcon of `itemId`); pick its French name, or type it when `typed`. */
  | { kind: 'picture'; id: string; itemId: string; typed: boolean; options: string[]; answer: string; accepted: string[]; hint?: string; explain: Explain }
  /** Type the French sentence for the English shown. */
  | { kind: 'write'; id: string; itemId: string; en: string; answer: string; explain: Explain }
  /** Hear a sentence and type it. */
  | { kind: 'dictation'; id: string; itemId: string; audio: string; answer: string; explain: Explain }
  /** Put a scale's items in order from `from` to `to`; `items` is the right order, `tiles` the shuffled one. */
  | { kind: 'order'; id: string; itemId: string; title: string; from: string; to: string; items: { fr: string; en: string }[]; tiles: string[]; explain: Explain }
  /** A minimal pair: hear one of two words that differ by one sound and pick it. */
  | { kind: 'pair'; id: string; itemId: string; audio: string; options: string[]; answer: string; explain: Explain }
  /** A reading's comprehension question missed before, asked again in Quick review with the reading's title. */
  | { kind: 'question'; id: string; itemId: string; title: string; prompt: string; options: string[]; answer: string; explain: Explain };

export type ExerciseKind = Exercise['kind'];

/** The shortest run at A1–A2; kept for older callers. See `runLength` for every level. */
export const TARGET_EXERCISES = 10;

/** The unit number of a lesson id ("u84-l2" → 84); 0 for anything else (a review). */
export function unitOf(lessonId: string): number {
  const m = /^u(\d+)-/.exec(lessonId);
  return m ? Number(m[1]) : 0;
}

/**
 * How many exercises a lesson's run has, by level: about 10 at A1–A2 (units 0–35), 12–14 at B1–B2 (36–83),
 * 14–16 at C1–C2 (84+), since later lessons teach more words, gaps and sentences.
 */
export function runLength(unit: number): { min: number; target: number; max: number } {
  if (unit >= 84) return { min: 14, target: 15, max: 16 };
  if (unit >= 36) return { min: 12, target: 13, max: 14 };
  return { min: 10, target: 11, max: 12 };
}

/** 0 recognise, 1 apply, 2 produce: a run always goes up this ladder. */
export function stageOf(x: Exercise): 0 | 1 | 2 {
  switch (x.kind) {
    case 'gap':
    case 'order':
      return 1;
    case 'build':
    case 'type':
    case 'write':
    case 'dictation':
      return 2;
    case 'picture':
      return x.typed ? 2 : 0;
    default:
      return 0;
  }
}

/** Questions that can only be answered by listening (dropped by "Can't listen now"). */
export const needsListening = (x: Exercise) => x.kind === 'listen' || x.kind === 'dictation' || x.kind === 'pair';

const wordExplain = (w: Word): Explain => ({ fr: w.fr, en: w.en, tip: w.tip });
const sentenceExplain = (s: Sentence): Explain => ({ fr: s.fr, en: s.en, noteId: s.note });

/**
 * Entries like "il / elle parle" or "j'ai … ans" are word-list patterns, not one thing to hear or type: they
 * are fine to read in pick and match, but never used for listen or type questions.
 */
export const isPattern = (w: Word) => /[/…]/.test(w.fr);

/**
 * Up to `count` items of `pool` that pass `accept`, in random order. Tries random positions first (a pool can
 * be every word taught so far, too long to shuffle for each question), then walks the pool from a random
 * point so nothing that fits is missed. Deterministic for a given `rand`.
 */
function drawFrom<T>(pool: readonly T[], count: number, accept: (x: T) => boolean, rand: () => number): T[] {
  const out: T[] = [];
  if (count <= 0 || pool.length === 0) return out;
  const tried = new Set<number>();
  for (let tries = 0; tries < count * 12 && out.length < count; tries++) {
    const i = Math.floor(rand() * pool.length);
    if (tried.has(i)) continue;
    tried.add(i);
    if (accept(pool[i])) out.push(pool[i]);
  }
  const start = Math.floor(rand() * pool.length);
  for (let k = 0; k < pool.length && out.length < count; k++) {
    const i = (start + k) % pool.length;
    if (tried.has(i)) continue;
    tried.add(i);
    if (accept(pool[i])) out.push(pool[i]);
  }
  return out;
}

/**
 * `count` wrong options for `target`, preferring the lesson's own words, then earlier ones. A word that shares
 * the target's French or English (the same word taught again with a different gloss) is never offered, so
 * there is only one right answer. `extra` can rule out more (a picture's options need different pictures).
 */
function distractors(
  target: Word, field: 'fr' | 'en', own: readonly Word[], earlier: readonly Word[], count: number, rand: () => number,
  extra: (w: Word, chosen: readonly Word[]) => boolean = () => true,
): string[] {
  const tFr = normalize(target.fr);
  const tEn = normalize(target.en);
  const seen = new Set([normalize(target[field])]);
  const chosen: Word[] = [];
  const accept = (w: Word) => {
    const key = normalize(w[field]);
    if (normalize(w.fr) === tFr || normalize(w.en) === tEn || seen.has(key) || !extra(w, chosen)) return false;
    seen.add(key);
    chosen.push(w);
    return true;
  };
  for (const w of shuffle(own, rand)) {
    if (chosen.length >= count) break;
    accept(w);
  }
  drawFrom(earlier, count - chosen.length, accept, rand);
  return chosen.map((w) => w[field]);
}

/** The article a noun is listed with ("le ", "l'", "de la "), or "". */
const ARTICLE = /^(le|la|les|un|une|des|du|de la|de l['’]|l['’])(\s+|(?<=['’]))/i;

/**
 * A letter hint for typing a word's name, without its article: the first letter of each word, a dot for each
 * other letter ("le mot de passe" → "m·· d· p····", "la carte d'identité" → "c···· d'i·······").
 */
export function letterHint(fr: string): string {
  return fr.replace(ARTICLE, '').split(/\s+/)
    .map((word) => word.replace(/(?<=\p{L})\p{L}/gu, '·'))
    .join(' ');
}

/** Word tiles for a sentence of 2–8 words, phrase tiles for a longer one (up to 30 words); null if neither fits. */
export function buildTiles(fr: string): string[] | null {
  const words = sentenceTiles(fr);
  if (words.length >= 2 && words.length <= 8) return words;
  if (words.length > 8 && words.length <= 30) {
    const chunks = phraseChunks(fr);
    if (chunks.length >= 3 && chunks.length <= 8) return chunks;
  }
  return null;
}

/** A sentence that can be dictated: no digits or names (heard, they can't be spelt one sure way), 4–12 words. */
function dictatable(s: Sentence): boolean {
  const words = sentenceTiles(s.fr);
  return words.length >= 4 && words.length <= 12 && !/\d/.test(s.fr) && words.slice(1).every((w) => !/^\p{Lu}/u.test(w));
}

/** The scale visual to order, with at most five of its items (in their order), or null. */
function orderable(visuals: readonly Visual[], rand: () => number): { visual: Visual & { kind: 'scale' }; items: { fr: string; en: string }[] } | null {
  const scales = visuals.filter((v): v is Visual & { kind: 'scale' } =>
    v.kind === 'scale' && v.items.length >= 3 && new Set(v.items.map((i) => normalize(i.fr))).size === v.items.length);
  if (!scales.length) return null;
  const visual = scales[Math.floor(rand() * scales.length)];
  const keep = new Set(sample(visual.items.map((_, i) => i), 5, rand));
  return { visual, items: visual.items.filter((_, i) => keep.has(i)) };
}

/**
 * Builds a lesson's practice, easy to hard: recognise (pick, listen, name the picture, minimal pairs, match),
 * then apply (gaps, order a scale), then produce (build, type a word, name the picture by typing, type a
 * sentence, dictation). What a run holds grows with the level (`runLength`): typing whole sentences from A2,
 * dictation and typed picture names from B1, ordering by nuance from C1. `earlierWords` are words taught
 * before this lesson, used only as wrong options. With `listen: false` no question needs listening, and the
 * run keeps its length.
 */
export function buildExercises(
  lesson: Lesson, earlierWords: readonly Word[], seed: number, options: { listen?: boolean; known?: ReadonlySet<string> } = {},
): Exercise[] {
  const rand = seededRandom(seed);
  // Sentences and visuals are chosen with their own generator, so that turning listening off (which changes
  // how many random draws the word questions make) never changes which sentences a run uses.
  const randText = seededRandom(seed ^ 0x5bd1e995);
  const words = shuffle(lesson.words, rand);
  const unit = unitOf(lesson.id);
  const band = runLength(unit);
  const listenOn = options.listen !== false;
  let n = 0;
  const id = () => `${lesson.id}-x${++n}`;
  const at = (i: number) => words[i % words.length];

  const pick = (w: Word, direction: 'fr-en' | 'en-fr'): Exercise => {
    const answer = direction === 'fr-en' ? w.en : w.fr;
    const wrong = distractors(w, direction === 'fr-en' ? 'en' : 'fr', lesson.words, earlierWords, 3, rand);
    return {
      kind: 'pick', id: id(), itemId: w.id, direction, answer,
      prompt: direction === 'fr-en' ? w.fr : w.en,
      options: shuffle([answer, ...wrong], rand),
      explain: wordExplain(w),
    };
  };
  const plainOwn = lesson.words.filter((w) => !isPattern(w));
  const plain = words.filter((w) => !isPattern(w));
  const listenWord = (i: number) => (plain.length ? plain[i % plain.length] : at(i));
  // With listening off, a listening question becomes a reading one. It asks for the French (en-fr), so it
  // never repeats a nearby fr-en pick of the same word, which small lessons and the top-up loop would hit.
  const listen = (w: Word): Exercise => (!listenOn ? pick(w, 'en-fr') : {
    kind: 'listen', id: id(), itemId: w.id, audio: w.fr, answer: w.fr,
    options: shuffle([w.fr, ...distractors(w, 'fr', plainOwn, earlierWords, 2, rand, (x) => !isPattern(x))], rand),
    explain: wordExplain(w),
  });

  if (words.length === 0) return [];

  // Name the object: a word of this lesson with a real picture, and three other names with other pictures.
  const typedPicture = unit >= 36;
  const picture = ((): Extract<Exercise, { kind: 'picture' }> | null => {
    let candidates = words.filter((w) => pictureKey(w) && (!typedPicture || (!isPattern(w) && w.fr.length <= 25)));
    if (typedPicture && candidates.length) {
      // Typed, the picture and its letter hint together must point to one word: no other word known so far
      // may have the same picture and the same hint.
      const keys = new Set(candidates.map((w) => pictureKey(w)));
      const names = new Map<string, Map<string, Set<string>>>();
      for (const w of [...earlierWords, ...lesson.words]) {
        const k = pictureKey(w);
        if (!k || !keys.has(k)) continue;
        const byHint = names.get(k) ?? new Map<string, Set<string>>();
        const h = letterHint(w.fr);
        byHint.set(h, (byHint.get(h) ?? new Set()).add(normalize(w.fr)));
        names.set(k, byHint);
      }
      candidates = candidates.filter((w) => names.get(pictureKey(w)!)!.get(letterHint(w.fr))!.size === 1);
    }
    const w = candidates.find((x) => x !== at(0) && x !== at(4)) ?? candidates[0];
    if (!w) return null;
    const key = pictureKey(w)!;
    const wrong = distractors(w, 'fr', lesson.words, earlierWords, 3, rand, (x, chosen) => {
      const k = pictureKey(x);
      return Boolean(k) && k !== key && chosen.every((c) => pictureKey(c) !== k);
    });
    if (wrong.length < 3) return null;
    return {
      kind: 'picture', id: id(), itemId: w.id, typed: typedPicture, answer: w.fr, hint: typedPicture ? letterHint(w.fr) : undefined,
      options: typedPicture ? [] : shuffle([w.fr, ...wrong], rand),
      accepted: acceptedForms(w.fr), explain: wordExplain(w),
    };
  })();

  // Which did you hear? Only in A1, where the sounds are taught, and only for a clear contrast.
  const pair = ((): Exercise | null => {
    if (unit > 18) return null;
    const found = findMinimalPair(lesson.words, [...earlierWords, ...lesson.words], rand);
    if (!found) return null;
    if (!listenOn) return pick(found.word, 'en-fr');
    return {
      kind: 'pair', id: id(), itemId: found.word.id, audio: found.word.fr, answer: found.word.fr,
      options: shuffle([found.word.fr, found.other.fr], rand),
      explain: { ...wordExplain(found.word), tip: `Not to be confused with “${found.other.fr}” (${found.other.en}).` },
    };
  })();

  const recognise: Exercise[] = [];
  const apply: Exercise[] = [];
  const produce: Exercise[] = [];

  recognise.push(pick(at(0), 'fr-en'));
  recognise.push(pair ?? listen(listenWord(1)));
  // The third question is the picture at A1–A2, a pick otherwise; C1–C2 runs drop it for more gaps.
  if (picture && !typedPicture) recognise.push(picture);
  else if (unit < 84 && !picture) recognise.push(pick(at(2), 'fr-en'));
  if (unit <= 18) recognise.push(listen(listenWord(3)));
  if (words.length >= 4) {
    recognise.push({
      kind: 'match', id: id(),
      pairs: sample(lesson.words, 5, rand).map((w) => ({ itemId: w.id, fr: w.fr, en: w.en })),
    });
  }
  recognise.push(pick(at(4), 'en-fr'));

  // Order by nuance (C1–C2): a scale of the lesson, weakest to strongest.
  const scale = unit >= 84 ? orderable(lesson.visuals ?? [], randText) : null;
  if (scale) {
    const right = scale.items.map((i) => i.fr);
    let tiles = shuffle(right, randText);
    if (tiles.every((t, i) => t === right[i])) tiles = [...tiles.slice(1), tiles[0]];
    apply.push({
      kind: 'order', id: id(), itemId: scale.visual.id, title: scale.visual.title, from: scale.visual.from, to: scale.visual.to,
      items: scale.items, tiles,
      explain: { fr: right.join(', '), en: `${scale.visual.from} → ${scale.visual.to}: ${scale.items.map((i) => i.en).join(', ')}` },
    });
  }

  // Sentences: two to build, one to type from English (A2+), one to hear and type (B1+), all different.
  const used = new Set<string>();
  const buildable = shuffle(lesson.sentences, randText).filter((s) => buildTiles(s.fr));
  for (const s of buildable.slice(0, 2)) {
    used.add(s.id);
    produce.push({
      kind: 'build', id: id(), itemId: s.id, en: s.en, answer: s.fr,
      tiles: shuffle(buildTiles(s.fr)!, rand),
      explain: sentenceExplain(s),
    });
  }
  // Never ask to type a pattern ("j'ai … ans", "il / elle parle"); a lesson made only of patterns gets no type question.
  const typeable = plain.find((w) => w.fr.length <= 20 && w.id !== picture?.itemId) ?? plain[0];
  if (typeable) {
    produce.push({ kind: 'type', id: id(), itemId: typeable.id, en: typeable.en, accepted: acceptedForms(typeable.fr), explain: wordExplain(typeable) });
  }
  if (picture && typedPicture) produce.push(picture);
  const rest = shuffle(lesson.sentences, randText).filter((s) => !used.has(s.id) && sentenceTiles(s.fr).length >= 2);
  const dictation = unit >= 36 ? rest.find(dictatable) : undefined;
  if (dictation) used.add(dictation.id);
  if (unit >= 19) {
    const maxWords = unit >= 36 ? 14 : 10;
    const fits = rest.filter((s) => !used.has(s.id));
    const s = fits.find((x) => sentenceTiles(x.fr).length <= maxWords)
      ?? [...fits].sort((a, b) => a.fr.length - b.fr.length)[0];
    if (s) produce.push({ kind: 'write', id: id(), itemId: s.id, en: s.en, answer: s.fr, explain: sentenceExplain(s) });
  }
  if (dictation) {
    produce.push(listenOn
      ? { kind: 'dictation', id: id(), itemId: dictation.id, audio: dictation.fr, answer: dictation.fr, explain: sentenceExplain(dictation) }
      : { kind: 'write', id: id(), itemId: dictation.id, en: dictation.en, answer: dictation.fr, explain: sentenceExplain(dictation) });
  }

  // Gaps fill the run up to its length, each gap at most once.
  const others = recognise.length + apply.length + produce.length;
  const gapCount = Math.min(lesson.gaps.length, Math.max(2, band.target - others));
  const gaps = sample(lesson.gaps, gapCount, randText).map((g): Exercise => ({
    kind: 'gap', id: id(), itemId: g.id, prompt: g.prompt, hint: g.en, answer: g.answer,
    options: shuffle(g.options, rand),
    explain: { fr: g.prompt.replace('___', () => g.answer), en: g.en, noteId: g.why },
  }));
  apply.unshift(...gaps);

  // Lessons without enough gaps or sentences (the sounds unit): top up with more recognition.
  let k = 5;
  while (recognise.length + apply.length + produce.length < band.target) {
    recognise.push(k % 2 ? listen(listenWord(k)) : pick(at(k), 'fr-en'));
    k++;
  }
  const run = [...recognise, ...apply, ...produce];
  return options.known ? typeKnownGaps(run, options.known) : run;
}

/**
 * Gaps the learner has answered right before (`known`, gap ids) are asked without options: the learner types
 * the answer, checked like a typed word (accents and one slip in a long word are "almost").
 */
export function typeKnownGaps(exercises: readonly Exercise[], known: ReadonlySet<string>): Exercise[] {
  return exercises.map((x) => (x.kind === 'gap' && !x.typed && known.has(x.itemId)
    ? { ...x, typed: true, accepted: [...new Set([x.answer, ...acceptedForms(x.answer)])] }
    : x));
}

/** Kinds that give one more try after a wrong answer, before the answer is shown. */
export function canRetry(x: Exercise): boolean {
  return x.kind === 'pick' || x.kind === 'gap' || x.kind === 'type';
}

/** From this unit on (B2), the Learn phase teaches words in blocks with quick questions between them. */
export const SPLIT_LEARN_FROM = 56;
export const LEARN_BLOCK = 5;

/** A block of the Learn phase: some word cards, then a few quick questions on just those words. */
export type LearnBlock = { words: Word[]; checks: Exercise[] };

/**
 * From B2 (unit 56) the word cards come in blocks of 5, each followed by 2–3 quick questions on its words
 * (3 for a full block, 2 for a short one), before the rule cards and readings. A last block of one or two
 * words joins the block before. Null below B2 or for a lesson of 5 words or fewer: one block, no split.
 * The questions are picks (meaning, then the French) and, with listening on, a listen question.
 */
export function learnBlocks(
  lesson: Lesson, earlierWords: readonly Word[], seed: number, options: { listen?: boolean } = {},
): LearnBlock[] | null {
  if (unitOf(lesson.id) < SPLIT_LEARN_FROM || lesson.words.length <= LEARN_BLOCK) return null;
  const rand = seededRandom(seed);
  const groups: Word[][] = [];
  for (let i = 0; i < lesson.words.length; i += LEARN_BLOCK) groups.push(lesson.words.slice(i, i + LEARN_BLOCK));
  if (groups.length > 1 && groups[groups.length - 1].length < 3) groups[groups.length - 2].push(...groups.pop()!);
  let n = 0;
  // Wrong options come from words already shown (this block and the ones before) and earlier lessons.
  const shown: Word[] = [];
  return groups.map((words) => {
    shown.push(...words);
    const block = shuffle(words, rand);
    const count = words.length >= LEARN_BLOCK ? 3 : 2;
    const checks: Exercise[] = [];
    for (let k = 0; k < count; k++) {
      const w = block[k % block.length];
      const plain = !isPattern(w);
      const kind = k === 0 ? 'fr-en' : k === 1 ? 'en-fr' : options.listen !== false && plain ? 'listen' : 'fr-en';
      const field = kind === 'fr-en' ? 'en' : 'fr';
      const wrong = distractors(w, field, shown, earlierWords, kind === 'listen' ? 2 : 3, rand,
        kind === 'listen' ? (x) => !isPattern(x) : undefined);
      const answer = w[field];
      const id = `${lesson.id}-learn${++n}`;
      checks.push(kind === 'listen'
        ? { kind: 'listen', id, itemId: w.id, audio: w.fr, answer, options: shuffle([answer, ...wrong], rand), explain: wordExplain(w) }
        : { kind: 'pick', id, itemId: w.id, direction: kind, prompt: kind === 'fr-en' ? w.fr : w.en, answer, options: shuffle([answer, ...wrong], rand), explain: wordExplain(w) });
    }
    return { words, checks };
  });
}

/** A comprehension question missed on a reading: `index` in the reading's questions. */
export type MissedQuestion = { id: string; reading: Reading; index: number };

/** Quick review asks a missed reading question again, without the text: true-or-false needs no proving line. */
export function questionExercise(m: MissedQuestion, rand: () => number): Exercise | null {
  const q = m.reading.questions?.[m.index];
  if (!q) return null;
  const base = { kind: 'question' as const, id: `review-${m.id}`, itemId: m.id, title: m.reading.title, prompt: q.q };
  if (q.kind === 'truefalse') {
    const answer = q.answer ? 'True' : 'False';
    const line = m.reading.lines[q.line];
    return {
      ...base, answer, options: ['True', 'False'],
      explain: line ? { fr: line.fr, en: `${answer}: ${line.en}` } : { fr: m.reading.title, en: `The answer: ${answer}` },
    };
  }
  return { ...base, answer: q.answer, options: shuffle(q.options, rand), explain: { fr: m.reading.title, en: `The answer: ${q.answer}` } };
}

/** At most this many reading questions in one Quick review, after its words and gaps. */
export const REVIEW_QUESTIONS = 3;

/**
 * A short review of items the learner got wrong before: their words (as pick, listen and type questions)
 * and gaps, then up to `REVIEW_QUESTIONS` missed reading questions. Returns [] when there is nothing to review.
 */
export function buildReview(
  words: readonly Word[], gaps: Lesson['gaps'], earlierWords: readonly Word[], seed: number,
  options: { listen?: boolean; questions?: readonly MissedQuestion[] } = {},
): Exercise[] {
  // Missed reading questions come after the words and gaps, so the review of those is as before.
  const rand = seededRandom(seed ^ 0x2c1b3c6d);
  const questions = (options.questions ?? []).slice(0, REVIEW_QUESTIONS)
    .map((m) => questionExercise(m, rand)).filter((x): x is Exercise => x !== null);
  if (words.length === 0 && gaps.length === 0) return questions;
  return [...reviewOf(words, gaps, earlierWords, seed, options), ...questions];
}

function reviewOf(
  words: readonly Word[], gaps: Lesson['gaps'], earlierWords: readonly Word[], seed: number, options: { listen?: boolean },
): Exercise[] {
  // buildExercises needs words to run; with only gaps missed, borrow some but keep just the gap questions.
  const pool = words.length ? words : earlierWords.slice(0, 5);
  const lesson: Lesson = { id: 'review', title: 'Quick review', goal: '', notes: [], words: [...pool], sentences: [], gaps: [...gaps] };
  const all = buildExercises(lesson, earlierWords, seed, { listen: options.listen })
    .filter((x) => (words.length ? x.kind !== 'match' || words.length >= 4 : x.kind === 'gap'));
  // Keep the gap and type questions (they come last) and trim the recognition top-up instead.
  const harder = all.filter((x) => x.kind === 'gap' || x.kind === 'type');
  const easier = all.filter((x) => x.kind !== 'gap' && x.kind !== 'type');
  return [...easier.slice(0, Math.max(0, 8 - harder.length)), ...harder];
}
