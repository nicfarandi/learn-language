import PHONETICS from '../../content/fr/phonetics.json';

const MAP = PHONETICS as Record<string, string>;

/** IPA for a French text the course uses, as "/bɔ̃ʒuʁ/"; undefined for text it doesn't know. */
export function phonetic(text: string): string | undefined {
  const p = MAP[text.trim()];
  return p ? `/${p}/` : undefined;
}
