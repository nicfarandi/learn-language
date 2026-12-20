/** Lower case, no accents, no punctuation, single spaces, one kind of apostrophe. */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:«»"()—–\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Same as normalize, but keeps accents: used to tell "right" from "almost right". */
export function normalizeKeepAccents(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[.,!?;:«»"()—–\-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Edit distance where swapping two neighbouring letters counts as one typo (optimal string alignment). */
export function editDistance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/**
 * The accepted spellings of a word-list entry: "enchanté(e)" → enchanté, enchantée;
 * "et toi ?" → et toi; "hi / bye" → hi, bye.
 */
export function acceptedForms(entry: string): string[] {
  const forms = new Set<string>();
  for (const part of entry.split('/')) {
    const p = part.trim();
    if (!p) continue;
    const m = p.match(/^(.*?)\(([^)]+)\)(.*)$/);
    if (m) {
      forms.add((m[1] + m[3]).trim());
      forms.add((m[1] + m[2] + m[3]).trim());
    } else {
      forms.add(p);
    }
  }
  return [...forms];
}

export type Verdict = 'right' | 'almost' | 'wrong';

/** True when two words differ only by a gender or plural ending (-e, -s, -es): a real mistake, not a typo. */
function endingOnly(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return long.startsWith(short) && ['e', 's', 'es'].includes(long.slice(short.length));
}

/** A typed word that is close enough to count as a typo: long words only, one slip, not a grammar ending. */
function isTypo(typed: string, expected: string): boolean {
  return typed.length >= 5 && expected.length >= 5 && editDistance(typed, expected) <= 1 && !endingOnly(typed, expected);
}

/**
 * Checks a typed answer. Capitals and punctuation never matter. A missing or wrong accent, or one small
 * typo in one longer word, is "almost": counted as right, but the exact spelling is shown. Articles and
 * short words must be exact, and a wrong gender or plural ending is always wrong: those are what the
 * course teaches.
 */
export function checkTyped(typed: string, accepted: string[]): Verdict {
  const t = normalizeKeepAccents(typed);
  if (!t) return 'wrong';
  if (accepted.some((a) => normalizeKeepAccents(a) === t)) return 'right';
  const tWords = normalize(typed).split(' ');
  for (const a of accepted) {
    const aWords = normalize(a).split(' ');
    if (aWords.length !== tWords.length) continue;
    let typos = 0;
    let ok = true;
    for (let i = 0; i < aWords.length && ok; i++) {
      if (aWords[i] === tWords[i]) continue;
      if (isTypo(tWords[i], aWords[i])) typos++;
      else ok = false;
    }
    if (ok && typos <= 1) return 'almost';
  }
  return 'wrong';
}

/** Word tiles for "build the sentence": split on spaces, drop punctuation-only pieces and edge punctuation. */
export function sentenceTiles(sentence: string): string[] {
  return sentence
    .split(/\s+/)
    .map((w) => w.replace(/^[«"(—–-]+|[.,!?;:»")]+$/g, ''))
    .filter((w) => /[\p{L}\d]/u.test(w));
}

/** French puts a space before ? ! : ; — make it non-breaking so the mark never wraps onto a line alone. */
export function keepPunctuation(text: string): string {
  return text.replace(/ ([?!:;»])/g, '\u00A0$1').replace(/(«) /g, '$1\u00A0');
}

/** Word-list notation read as speech: "il / elle parle" → "il, elle parle"; "j'ai … ans" → "j'ai ans". */
export function speakable(text: string): string {
  return text.replace(/\s*\/\s*/g, ', ').replace(/\s*…\s*/g, ' ').replace(/\s+/g, ' ').trim();
}

/** How many one-letter slips a typed sentence of `words` words may have and still count: one per six words. */
const sentenceTypos = (words: number) => Math.max(1, Math.floor(words / 6));

/**
 * Checks a typed sentence (typed from English, or from dictation). Like `checkTyped`, capitals and punctuation
 * never matter and missing accents are "almost"; a long sentence may have one small slip per six words.
 * A missing, extra or wrong word, a wrong article or a wrong gender or plural ending is wrong.
 */
export function checkSentence(typed: string, accepted: readonly string[]): Verdict {
  const t = normalizeKeepAccents(typed);
  if (!t) return 'wrong';
  if (accepted.some((a) => normalizeKeepAccents(a) === t)) return 'right';
  const tWords = normalize(typed).split(' ');
  for (const a of accepted) {
    const aWords = normalize(a).split(' ');
    if (aWords.length !== tWords.length) continue;
    let typos = 0;
    let ok = true;
    for (let i = 0; i < aWords.length && ok; i++) {
      if (aWords[i] === tWords[i]) continue;
      if (isTypo(tWords[i], aWords[i])) typos++;
      else ok = false;
    }
    if (ok && typos <= sentenceTypos(aWords.length)) return 'almost';
  }
  return 'wrong';
}

/**
 * One word of a typed answer lined up against the right sentence, for showing mistakes word by word.
 * `ok`: right; `accent`: right but for accents or capitals; `typo`: one slip; `wrong`: another word typed
 * (`typed` holds it); `missing`: left out; `extra`: typed but not in the sentence (`word` is what was typed).
 */
export type WordDiff = { word: string; status: 'ok' | 'accent' | 'typo' | 'wrong' | 'missing' | 'extra'; typed?: string };

/** The words of a sentence as typed or written, without edge punctuation ("Bonjour," → "Bonjour"). */
const diffTokens = (text: string) => sentenceTiles(text.replace(/[’`]/g, "'"));

/**
 * Lines a typed sentence up against the right one (fewest changes, typos counting as near matches) and marks
 * each word. The result follows the right sentence, with extra typed words where they were typed.
 */
export function diffWords(typed: string, expected: string): WordDiff[] {
  const e = diffTokens(expected);
  const t = diffTokens(typed);
  const ne = e.map((w) => normalize(w));
  const nt = t.map((w) => normalize(w));
  // Cost of lining up expected word i with typed word j: 0 same, 0.5 typo, 1.5 another word (less than a
  // delete plus an insert at 1 each, more than either alone, so a swapped word reads as wrong, not missing).
  const sub = (i: number, j: number) => (ne[i] === nt[j] ? 0 : isTypo(nt[j], ne[i]) ? 0.5 : 1.5);
  const d: number[][] = Array.from({ length: e.length + 1 }, (_, i) =>
    Array.from({ length: t.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= e.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + sub(i - 1, j - 1));
    }
  }
  const out: WordDiff[] = [];
  let i = e.length;
  let j = t.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + sub(i - 1, j - 1)) {
      const [word, typedWord] = [e[i - 1], t[j - 1]];
      const exact = normalizeKeepAccents(word) === normalizeKeepAccents(typedWord);
      const status = exact ? 'ok' : ne[i - 1] === nt[j - 1] ? 'accent' : isTypo(nt[j - 1], ne[i - 1]) ? 'typo' : 'wrong';
      out.push(status === 'ok' ? { word, status } : { word, status, typed: typedWord });
      i--; j--;
    } else if (i > 0 && d[i][j] === d[i - 1][j] + 1) {
      out.push({ word: e[i - 1], status: 'missing' });
      i--;
    } else {
      out.push({ word: t[j - 1], status: 'extra' });
      j--;
    }
  }
  return out.reverse();
}

/** Words that start a new phrase: prepositions, conjunctions and relative words (a chunk breaks before them). */
const PHRASE_STARTS = new Set([
  'à', 'au', 'aux', 'de', 'des', 'du', 'en', 'dans', 'pour', 'avec', 'sans', 'sur', 'sous', 'par', 'chez', 'vers', 'entre',
  'depuis', 'pendant', 'avant', 'après', 'contre', 'malgré', 'selon', 'parmi', 'que', 'qui', 'dont', 'où', 'et', 'mais',
  'ou', 'car', 'donc', 'si', 'quand', 'comme', 'lorsque', 'puisque', 'parce', 'afin', 'tandis', 'alors', 'ni',
  "qu'", "lorsqu'", "puisqu'", "jusqu'", "d'",
]);
/** Words that open a noun group: a long chunk may be split before them. */
const DETERMINERS = new Set([
  'le', 'la', 'les', "l'", 'un', 'une', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'notre', 'nos',
  'votre', 'vos', 'leur', 'leurs', 'ce', 'cet', 'cette', 'ces',
]);
/** Words that never end a chunk: they belong with what follows. */
const NO_END = new Set([...DETERMINERS, 'de', "d'", 'à', 'au', 'aux', 'du', 'des', 'en', 'que', "qu'", 'ne', "n'", 'se', "s'", 'très', 'plus', 'moins']);

const lowerWord = (w: string) => w.toLowerCase().replace('’', "'");
const startsWith = (set: Set<string>, w: string) => {
  const l = lowerWord(w);
  return set.has(l) || (/^\p{L}+'/u.test(l) && set.has(l.slice(0, l.indexOf("'") + 1)));
};

/** Splits a run of words longer than 5 at the best place near its middle, again and again. */
function splitLong(words: string[]): string[][] {
  if (words.length <= 5) return [words];
  const mid = words.length / 2;
  let best = -1;
  let bestScore = Infinity;
  for (let k = 2; k <= words.length - 2; k++) {
    if (NO_END.has(lowerWord(words[k - 1]))) continue;
    const good = startsWith(PHRASE_STARTS, words[k]) || startsWith(DETERMINERS, words[k]);
    const score = Math.abs(k - mid) + (good ? 0 : 2);
    if (score < bestScore) { bestScore = score; best = k; }
  }
  if (best < 0) best = Math.floor(mid);
  return [...splitLong(words.slice(0, best)), ...splitLong(words.slice(best))];
}

/**
 * Splits a long sentence into phrase tiles for "build the sentence": first at punctuation, then before
 * prepositions, conjunctions and relative words, keeping each tile 1 to 5 words (split before a noun group
 * when longer) and the total near `target` tiles. Joined with spaces, the tiles give back every word in order.
 */
export function phraseChunks(sentence: string, target = 6): string[] {
  // Clauses: split after , ; : and around dashes, quotes and brackets, keeping the words.
  const clauses = sentence
    .split(/(?<=[,;:])\s+|\s+[—–]\s+|\s+(?=[«(])|(?<=[»)])\s+/)
    .map((c) => sentenceTiles(c))
    .filter((c) => c.length);
  const chunks: string[][] = [];
  for (const words of clauses) {
    let cur: string[] = [];
    for (const w of words) {
      const prev = cur[cur.length - 1];
      if (cur.length >= 2 && startsWith(PHRASE_STARTS, w) && !NO_END.has(lowerWord(prev))) {
        chunks.push(...splitLong(cur));
        cur = [];
      }
      cur.push(w);
    }
    if (cur.length) chunks.push(...splitLong(cur));
  }
  // Too many tiles: join the shortest neighbouring pair (never past 6 words) until near the target.
  while (chunks.length > target + 1) {
    let best = -1;
    for (let k = 0; k + 1 < chunks.length; k++) {
      const len = chunks[k].length + chunks[k + 1].length;
      if (len <= 6 && (best < 0 || len < chunks[best].length + chunks[best + 1].length)) best = k;
    }
    if (best < 0) break;
    chunks.splice(best, 2, [...chunks[best], ...chunks[best + 1]]);
  }
  return chunks.map((c) => c.join(' '));
}
