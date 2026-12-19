import { normalize, type Verdict } from './text';

/** Words of a French line, without accents or punctuation; "s'il vous plaît" → ["s", "il", "vous", "plait"]. */
export function spokenTokens(text: string): string[] {
  return normalize(text).replace(/'/g, ' ').split(' ').filter(Boolean);
}

/**
 * Which words of `target` were heard in `heard`, in order. A word may be found a little later than
 * expected (the recogniser adds or drops small words), so each target word looks a few words ahead.
 */
export function matchSpoken(target: string, heard: string): boolean[] {
  const want = spokenTokens(target);
  const got = spokenTokens(heard);
  const out: boolean[] = [];
  // Extra words heard (fillers like "euh", a repeated start) widen how far ahead a word may be found.
  const reach = 3 + Math.max(0, got.length - want.length);
  let j = 0;
  for (const w of want) {
    let found = -1;
    for (let k = j; k < Math.min(got.length, j + reach); k++) {
      if (got[k] === w) { found = k; break; }
    }
    if (found >= 0) { out.push(true); j = found + 1; } else out.push(false);
  }
  return out;
}

/** Right with at least 80 % of the words heard, almost with half, otherwise wrong. */
export function spokenVerdict(matched: readonly boolean[]): Verdict {
  if (matched.length === 0) return 'wrong';
  const ratio = matched.filter(Boolean).length / matched.length;
  return ratio >= 0.8 ? 'right' : ratio >= 0.5 ? 'almost' : 'wrong';
}

/**
 * Splits a line into display pieces that line up with spokenTokens, so each piece can turn green:
 * "Un café, s'il vous plaît." → "Un", " café,", " s'", "il", " vous", " plaît.". `tokens` are the indexes
 * (into spokenTokens) a piece covers; pieces with none are punctuation only.
 */
export function displayPieces(text: string): { text: string; tokens: number[] }[] {
  const pieces: { text: string; tokens: number[] }[] = [];
  let next = 0;
  for (const m of text.matchAll(/[^\s'’\-–—]+|[\s'’\-–—]+/g)) {
    const chunk = m[0];
    const count = spokenTokens(chunk).length;
    const isSeparator = /^[\s'’\-–—]+$/.test(chunk);
    if (isSeparator || count === 0) {
      // Spaces and apostrophes stick to the word before; leading ones start a piece of their own.
      if (pieces.length && (!isSeparator || !/\s/.test(chunk))) pieces[pieces.length - 1].text += chunk;
      else pieces.push({ text: chunk, tokens: [] });
      continue;
    }
    const last = pieces[pieces.length - 1];
    const tokens = Array.from({ length: count }, (_, k) => next + k);
    next += count;
    if (last && last.tokens.length === 0) { last.text += chunk; last.tokens = tokens; } else pieces.push({ text: chunk, tokens });
  }
  return pieces;
}
