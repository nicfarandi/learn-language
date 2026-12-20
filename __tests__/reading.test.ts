import type { Reading, ReadingQuestion } from '../src/content/types';
import {
  canProve, countWords, isAnswered, isRight, missedQuestions, needsLine, readingScore, rightAnswer, startsHidden, wordCountState,
} from '../src/utils/reading';

const reading: Reading = {
  id: 'u01-l1-r1',
  kind: 'story',
  title: 'Au café',
  source: 'Written for the course',
  lines: [
    { fr: 'Léa entre dans le café.', en: 'Léa goes into the café.' },
    { fr: 'Elle commande un thé.', en: 'She orders a tea.' },
    { fr: '', en: '' },
    { fr: 'Il fait froid dehors.', en: 'It is cold outside.' },
  ],
  questions: [
    { q: 'What does Léa order?', options: ['A coffee', 'A tea'], answer: 'A tea' },
    { kind: 'truefalse', q: 'It is warm outside.', answer: false, line: 3 },
  ],
};
const [choice, tf] = reading.questions as ReadingQuestion[];

describe('answers', () => {
  it('scores multiple choice once an option is picked', () => {
    expect(isAnswered(choice, undefined)).toBe(false);
    expect(isRight(choice, { choice: 'A tea' })).toBe(true);
    expect(isRight(choice, { choice: 'A coffee' })).toBe(false);
  });

  it('treats a question with no kind as multiple choice', () => {
    expect(needsLine(choice, { choice: 'A tea' })).toBe(false);
    expect(isAnswered(choice, { choice: 'A tea' })).toBe(true);
  });

  it('waits for the proving line after true or false', () => {
    expect(needsLine(tf, { truth: false })).toBe(true);
    expect(isAnswered(tf, { truth: false })).toBe(false);
    expect(isRight(tf, { truth: false })).toBe(false);
    expect(needsLine(tf, { truth: false, line: 3 })).toBe(false);
  });

  it('needs both the truth and the line right', () => {
    expect(isRight(tf, { truth: false, line: 3 })).toBe(true);
    expect(isRight(tf, { truth: false, line: 1 })).toBe(false);
    expect(isRight(tf, { truth: true, line: 3 })).toBe(false);
  });

  it('adds up a score and lists the misses', () => {
    expect(readingScore(reading.questions!, [])).toEqual({ right: 0, answered: 0, total: 2, done: false });
    const answers = [{ choice: 'A coffee' }, { truth: false, line: 3 }];
    expect(readingScore(reading.questions!, answers)).toEqual({ right: 1, answered: 2, total: 2, done: true });
    expect(missedQuestions(reading.questions!, answers)).toEqual([0]);
    expect(missedQuestions(reading.questions!, [undefined, { truth: true }])).toEqual([]);
  });

  it('is never done with no questions', () => {
    expect(readingScore([], []).done).toBe(false);
  });

  it('gives the right answer with its proof', () => {
    expect(rightAnswer(choice, reading.lines)).toEqual({ answer: 'A tea' });
    expect(rightAnswer(tf, reading.lines)).toEqual({ answer: 'False', proof: 'Il fait froid dehors.' });
  });

  it('only lets lines with text prove an answer', () => {
    expect(canProve(reading.lines, 1)).toBe(true);
    expect(canProve(reading.lines, 2)).toBe(false);
    expect(canProve(reading.lines, 9)).toBe(false);
  });
});

describe('listen first', () => {
  it('hides the text only with listening on and questions to answer', () => {
    expect(startsHidden(reading, true)).toBe(true);
    expect(startsHidden(reading, false)).toBe(false);
    expect(startsHidden({ ...reading, questions: undefined }, true)).toBe(false);
    expect(startsHidden({ ...reading, questions: [] }, true)).toBe(false);
  });
});

describe('word count', () => {
  it('counts the DELF way', () => {
    expect(countWords('')).toBe(0);
    expect(countWords('   ')).toBe(0);
    expect(countWords("C'est-à-dire que je ne l'ai pas vu.")).toBe(7);
    expect(countWords('Vous venez ? Oui : à 18 h.')).toBe(6);
    expect(countWords('Bonjour,\nje m’appelle Léa — et toi ?')).toBe(6);
  });

  it('says whether the length is right', () => {
    expect(wordCountState(40, 60, 80)).toBe('short');
    expect(wordCountState(60, 60, 80)).toBe('ok');
    expect(wordCountState(81, 60, 80)).toBe('long');
    expect(wordCountState(500, 60)).toBe('ok');
  });
});
