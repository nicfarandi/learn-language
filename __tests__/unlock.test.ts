import { isLessonOpen, nextLesson } from '../src/utils/unlock';

const ids = ['a', 'b', 'c'];

it('opens lessons in order', () => {
  expect(isLessonOpen(ids, 'a', new Set())).toBe(true);
  expect(isLessonOpen(ids, 'b', new Set())).toBe(false);
  expect(isLessonOpen(ids, 'b', new Set(['a']))).toBe(true);
  expect(isLessonOpen(ids, 'zzz', new Set(['a']))).toBe(false);
});

it('keeps a finished lesson open when a new lesson is added before it', () => {
  expect(isLessonOpen(['a', 'new', 'b'], 'b', new Set(['a', 'b']))).toBe(true);
  expect(isLessonOpen(['a', 'new', 'b', 'c'], 'c', new Set(['a', 'b']))).toBe(true);
});

it('continues at the first unfinished lesson', () => {
  expect(nextLesson(ids, new Set(['a']))).toBe('b');
  expect(nextLesson(ids, new Set(ids))).toBeNull();
});
