import type { Reading, Writing } from './types';

/**
 * Shape of a practice exam: content/fr/exams/<id>.json (a1, a2, b1, b2, c1, c2), one per level, in the format
 * of the real DELF or DALF. Every text is written for the course or in the public domain.
 *
 * Ids: exam "a2", paper "a2-p1", document "a2-p1-d1", task "a2-p3-t1".
 */
export type ExamPaperKind = 'listening' | 'reading' | 'writing' | 'speaking';

export type ExamPaper = {
  id: string;
  kind: ExamPaperKind;
  /** "Compréhension de l'oral" etc., as on the real exam. */
  title: string;
  /** Time allowed, in minutes, as in the real exam (for speaking: the time with the examiner). */
  minutes: number;
  /** Preparation time in minutes (speaking), if any. */
  prepMinutes?: number;
  /** Marks for this paper in the real exam (25 for DELF/DALF C1, 50 for DALF C2). */
  maxScore: number;
  /** What the candidate is told before starting, in English up to B2, in French from C1. */
  intro: string;
  /**
   * Listening and reading: the documents, each with its questions (multiple choice or true/false with the
   * proving line). Listening documents are played (text hidden) and their lines are the transcript.
   */
  documents?: Reading[];
  /** Writing and speaking: the tasks, each with a model answer and a checklist from the official grid. */
  tasks?: Writing[];
};

export type Exam = {
  id: string;
  /** "A1" … "C2". */
  level: string;
  /** "DELF A2", "DALF C1"… */
  title: string;
  /** One or two sentences: what passing means (pass mark, minimum per paper). */
  summary: string;
  /** Total needed to pass, out of the sum of maxScore (50 out of 100 for every DELF/DALF). */
  passMark: number;
  /** Least needed in each paper (5/25 in DELF and DALF C1, 10/50 in DALF C2). */
  minPerPaper: number;
  papers: ExamPaper[];
};
