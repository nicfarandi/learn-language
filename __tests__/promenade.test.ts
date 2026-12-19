import { UNITS } from '../content/fr';
import { placeOf } from '../src/content/places';
import { genderOf } from '../src/utils/gender';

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
