import fs from 'fs';
import path from 'path';
import { UNITS } from '../content/fr';
import PHONETICS from '../content/fr/phonetics.json';

const root = path.join(__dirname, '..');
const manifest = fs.readFileSync(path.join(root, 'src', 'audio', 'clips.ts'), 'utf8');
/** text -> clip file, read from the generated manifest (requiring it would load the audio files). */
const clips = new Map(
  [...manifest.matchAll(/^ {2}("(?:[^"\\]|\\.)*"): require\('\.\.\/\.\.\/assets\/audio\/([0-9a-f]+\.m4a)'\),$/gm)]
    .map((m) => [JSON.parse(m[1]) as string, m[2]]),
);

/**
 * Every French text the app can play in drills: the same list scripts/make_audio.py records. Recordings
 * stop after A2 (unit 35) to keep the app small; later units use the phone's French voice.
 */
const LAST_RECORDED_UNIT = 35;
function clipTexts(upTo = Infinity): string[] {
  const out = new Set<string>();
  for (const u of UNITS.filter((x) => x.number <= upTo)) {
    for (const l of u.lessons) {
      l.words.forEach((w) => out.add(w.fr.trim()));
      l.notes.forEach((n) => n.examples.forEach((e) => out.add(e.fr.trim())));
      l.sentences.forEach((s) => out.add(s.fr.trim()));
      l.gaps.forEach((g) => out.add(g.prompt.replace('___', g.answer).trim()));
    }
  }
  return [...out];
}

it('has a recorded clip for every French word and sentence (run scripts/make_audio.py after adding content)', () => {
  const missing = clipTexts(LAST_RECORDED_UNIT).filter((t) => !clips.has(t));
  expect(missing).toEqual([]);
});

it('every clip in the manifest is a real file', () => {
  const dir = path.join(root, 'assets', 'audio');
  const missing = [...clips.values()].filter((f) => !fs.existsSync(path.join(dir, f)));
  expect(clips.size).toBeGreaterThan(0);
  expect(missing).toEqual([]);
});

it('has a phonetic spelling for every French word and sentence (run scripts/make_phonetics.py after adding content)', () => {
  const phonetics = PHONETICS as Record<string, string>;
  const missing = clipTexts().filter((t) => !phonetics[t]);
  expect(missing).toEqual([]);
  // Only IPA: no leftover espeak language switches or stress marks.
  const odd = Object.entries(phonetics).filter(([, p]) => /[()ˈˌ]/.test(p));
  expect(odd).toEqual([]);
});
