import PHONETICS from '../../content/fr/phonetics.json';
import type { Word } from '../content/types';
import { normalize } from './text';
import { shuffle } from './random';

const IPA = PHONETICS as Record<string, string>;

/**
 * Sound pairs a learner must tell apart, chosen because they are clear in every standard accent and in
 * synthetic voices: u / ou, and a nasal vowel against its oral one or another nasal. é / è and eu / œu are
 * left out: many speakers (and voices) merge them, so "which did you hear?" would have no sure answer.
 */
const CONTRASTS = new Set(
  [['y', 'u'], ['ɑ̃', 'a'], ['ɑ̃', 'ɑ'], ['ɔ̃', 'ɔ'], ['ɔ̃', 'o'], ['ɛ̃', 'ɛ'], ['œ̃', 'œ'], ['ɑ̃', 'ɔ̃'], ['ɛ̃', 'ɑ̃']]
    .flatMap(([a, b]) => [`${a}|${b}`, `${b}|${a}`].map((k) => k.normalize('NFD'))),
);

const tokenCache = new Map<string, string[] | null>();

/** The sounds of an IPA transcription, one per vowel or consonant (a nasal tilde stays with its vowel). */
export function ipaTokens(ipa: string): string[] {
  const out: string[] = [];
  for (const ch of ipa.normalize('NFD').replace(/[\s,.‿ˈˌ!?;:«»'’-]/g, '')) {
    if (/[\u0300-\u036f\u02d0]/.test(ch) && out.length) out[out.length - 1] += ch;
    else out.push(ch);
  }
  return out;
}

function soundsOf(text: string): string[] | null {
  let t = tokenCache.get(text);
  if (t === undefined) {
    const ipa = IPA[text];
    t = ipa ? ipaTokens(ipa) : null;
    tokenCache.set(text, t);
  }
  return t;
}

/** The contrast two sound lists differ by ("ɔ̃|o"), when they differ by exactly one sound of a known pair. */
export function contrastOf(a: readonly string[], b: readonly string[]): string | undefined {
  if (a.length !== b.length) return undefined;
  let at = -1;
  for (let i = 0; i < a.length; i++) {
    if (a[i] === b[i]) continue;
    if (at >= 0) return undefined;
    at = i;
  }
  if (at < 0) return undefined;
  const key = `${a[at]}|${b[at]}`;
  return CONTRASTS.has(key) ? key.normalize('NFC') : undefined;
}

/**
 * A word of `words` and another from `pool` that sound alike but for one vowel of a contrast pair ("beau" and
 * "bon"), for a "which did you hear?" question; null when there is none. Only plain words with a known
 * pronunciation are used.
 */
export function findMinimalPair(
  words: readonly Word[], pool: readonly Word[], rand: () => number,
): { word: Word; other: Word; contrast: string } | null {
  const plain = (w: Word) => !/[/…()]/.test(w.fr);
  for (const word of shuffle(words.filter(plain), rand)) {
    const a = soundsOf(word.fr);
    if (!a) continue;
    for (const other of pool) {
      if (!plain(other) || normalize(other.fr) === normalize(word.fr)) continue;
      const b = soundsOf(other.fr);
      const contrast = b && contrastOf(a, b);
      if (contrast) return { word, other, contrast };
    }
  }
  return null;
}
