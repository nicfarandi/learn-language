import { UNITS } from '../content/fr';
import { placeOf } from '../src/content/places';
import { genderOf } from '../src/utils/gender';
import { displayPieces, matchSpoken, spokenTokens, spokenVerdict } from '../src/utils/speech';

it('reads gender from the article', () => {
  expect(genderOf('le pain')).toBe('m');
  expect(genderOf('une pomme')).toBe('f');
  expect(genderOf('les enfants')).toBe('pl');
  expect(genderOf("l'eau")).toBeNull();
  expect(genderOf('parler')).toBeNull();
  expect(genderOf('lent')).toBeNull();
});

it('gives every unit its own place', () => {
  const names = UNITS.map((u) => placeOf(u.id).name);
  expect(names.every((n) => n !== 'En promenade')).toBe(true);
  expect(new Set(names).size).toBe(names.length);
});

it('matches spoken words in order, forgiving extra words', () => {
  expect(spokenTokens("Un café, s'il vous plaît.")).toEqual(['un', 'cafe', 's', 'il', 'vous', 'plait']);
  expect(matchSpoken("Un café, s'il vous plaît.", 'un café')).toEqual([true, true, false, false, false, false]);
  expect(matchSpoken("Un café, s'il vous plaît.", "euh un café s'il vous plaît")).toEqual([true, true, true, true, true, true]);
  expect(spokenVerdict([true, true, true, true, false])).toBe('right');
  expect(spokenVerdict([true, true, false, false])).toBe('almost');
  expect(spokenVerdict([true, false, false])).toBe('wrong');
});

it('splits a line into pieces that line up with the spoken words', () => {
  const text = "Un café, s'il vous plaît.";
  const pieces = displayPieces(text);
  expect(pieces.map((p) => p.text).join('')).toBe(text);
  expect(pieces.map((p) => p.text)).toEqual(['Un', ' café,', " s'", 'il', ' vous', ' plaît.']);
  expect(pieces.flatMap((p) => p.tokens)).toEqual([0, 1, 2, 3, 4, 5]);
  // Every sentence in the course lines up the same way.
  for (const u of UNITS) for (const l of u.lessons) for (const s of l.sentences) {
    const ps = displayPieces(s.fr);
    expect(ps.map((p) => p.text).join('')).toBe(s.fr);
    expect(ps.flatMap((p) => p.tokens)).toEqual(spokenTokens(s.fr).map((_, i) => i));
  }
});
