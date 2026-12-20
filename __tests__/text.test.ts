import {
  acceptedForms, checkSentence, checkTyped, diffWords, keepPunctuation, normalize, phraseChunks, sentenceTiles, speakable,
} from '../src/utils/text';

it('normalizes case, accents and punctuation', () => {
  expect(normalize('  Ça va bien, merci ! ')).toBe('ca va bien merci');
  expect(normalize('Je m’appelle Léa.')).toBe("je m'appelle lea");
});

it('expands word-list entries into accepted forms', () => {
  expect(acceptedForms('enchanté(e)')).toEqual(['enchanté', 'enchantée']);
  expect(acceptedForms('hi / bye')).toEqual(['hi', 'bye']);
  expect(acceptedForms('et toi ?')).toEqual(['et toi ?']);
});

it('marks typed answers right, almost or wrong', () => {
  expect(checkTyped('Merci!', ['merci'])).toBe('right');
  expect(checkTyped('tres', ['très'])).toBe('almost');
  expect(checkTyped('au revior', ['au revoir'])).toBe('almost');
  expect(checkTyped('bonsoir', ['bonjour'])).toBe('wrong');
  expect(checkTyped('', ['merci'])).toBe('wrong');
  // Short words get no typo allowance: "bin" is not "bien".
  expect(checkTyped('bin', ['bien'])).toBe('wrong');
  expect(checkTyped('enchantee', acceptedForms('enchanté(e)'))).toBe('almost');
  // Wrong article or gender/plural ending is a real mistake, never a typo.
  expect(checkTyped('la livre', ['le livre'])).toBe('wrong');
  expect(checkTyped('une ami', ['un ami'])).toBe('wrong');
  expect(checkTyped('contente', ['content'])).toBe('wrong');
  expect(checkTyped('des stylo', ['des stylos'])).toBe('wrong');
  expect(checkTyped('le telephnoe', ['le téléphone'])).toBe('almost');
});

it('splits a sentence into word tiles without punctuation', () => {
  expect(sentenceTiles('Bonjour, je m’appelle Marc, et vous ?')).toEqual(['Bonjour', 'je', 'm’appelle', 'Marc', 'et', 'vous']);
  expect(sentenceTiles('Salut !')).toEqual(['Salut']);
});

it('reads word-list notation sensibly aloud', () => {
  expect(speakable('il / elle parle')).toBe('il, elle parle');
  expect(speakable("j'ai … ans")).toBe("j'ai ans");
});

it('keeps French punctuation with its word', () => {
  expect(keepPunctuation('Ça coûte combien ?')).toBe('Ça coûte combien\u00A0?');
  expect(keepPunctuation('« Oui »')).toBe('«\u00A0Oui\u00A0»');
});

it('checks typed sentences: capitals and punctuation free, accents and small slips almost, wrong words wrong', () => {
  const answer = ['Je suis allé au marché ce matin.'];
  expect(checkSentence('je suis allé au marché ce matin', answer)).toBe('right');
  expect(checkSentence('Je suis alle au marche ce matin', answer)).toBe('almost');
  expect(checkSentence('Je suis allé au marhcé ce matin', answer)).toBe('almost');
  expect(checkSentence('Je suis allée au marché ce matin', answer)).toBe('wrong');
  expect(checkSentence('Je suis allé au marché hier matin', answer)).toBe('wrong');
  expect(checkSentence('Je suis allé au marché', answer)).toBe('wrong');
  expect(checkSentence('  ', answer)).toBe('wrong');
  // A long sentence may have one slip per six words.
  const long = ['Nous avons visité le musée avec nos amis pendant les vacances de printemps.'];
  expect(checkSentence('Nous avons visté le musée avec nos amis pendant les vacanses de printemps', long)).toBe('almost');
});

it('lines a typed sentence up word by word', () => {
  expect(diffWords('je suis alle au marche hier matin', 'Je suis allé au marché ce matin.')).toEqual([
    { word: 'Je', status: 'ok' },
    { word: 'suis', status: 'ok' },
    { word: 'allé', status: 'accent', typed: 'alle' },
    { word: 'au', status: 'ok' },
    { word: 'marché', status: 'accent', typed: 'marche' },
    { word: 'ce', status: 'wrong', typed: 'hier' },
    { word: 'matin', status: 'ok' },
  ]);
  expect(diffWords('Je mange une pomme rouge', 'Je mange une pomme.')).toEqual([
    { word: 'Je', status: 'ok' }, { word: 'mange', status: 'ok' }, { word: 'une', status: 'ok' }, { word: 'pomme', status: 'ok' },
    { word: 'rouge', status: 'extra' },
  ]);
  expect(diffWords('Je une pomme', 'Je mange une pomme.').map((d) => d.status)).toEqual(['ok', 'missing', 'ok', 'ok']);
  expect(diffWords('Je mnage une pomme', 'Je mange une pomme.')[1]).toEqual({ word: 'mange', status: 'typo', typed: 'mnage' });
});

it('splits long sentences into phrase tiles that keep every word in order', () => {
  const s = 'Pour faire face aux contraintes du budget, la mairie a réduit le projet.';
  const tiles = phraseChunks(s);
  expect(tiles.join(' ')).toBe(sentenceTiles(s).join(' '));
  expect(tiles).toEqual(['Pour faire face', 'aux contraintes', 'du budget', 'la mairie a réduit', 'le projet']);
  for (const t of tiles) expect(t.split(' ').length).toBeLessThanOrEqual(6);
  // Never ends a tile on an article or "de".
  expect(phraseChunks('Il faudrait que la mairie fasse une piste cyclable jusqu’au lycée.')
    .every((t) => !/\b(le|la|une|de)$/.test(t))).toBe(true);
});
