import type { CefrLevel } from '../utils/levels';

/**
 * The exam that closes each CEFR level, and "Beyond the app": what to read, watch and listen to at that
 * level, and who to speak with. An app can't give the hundreds of hours of real input and conversation a
 * level takes (docs/audit-levels.md, gap 15), so each exam unit and the level bar point outward.
 * Plain names only, no links.
 */
export type LevelGuide = { exam: string; examUnit: number; beyond: string[] };

export const LEVEL_GUIDE: Record<CefrLevel, LevelGuide> = {
  A1: {
    exam: 'DELF A1',
    examUnit: 18,
    beyond: [
      'Children’s songs and picture books in French: short, repeated, easy to follow.',
      'TV5Monde’s beginner lessons (“Apprendre le français”, A1 level).',
      'Switch your phone to French for a week: you know most of the words already.',
    ],
  },
  A2: {
    exam: 'DELF A2',
    examUnit: 35,
    beyond: [
      'RFI’s “Journal en français facile”: ten minutes of news in simple French, with the text to read along.',
      'TV5Monde’s A2 lessons, and short cartoons with French subtitles.',
      'Easy readers (“lectures faciles” or graded readers) at A2.',
    ],
  },
  B1: {
    exam: 'DELF B1',
    examUnit: 55,
    beyond: [
      'RFI’s “Journal en français facile” every day, then the podcast “InnerFrench” or “Français Authentique”.',
      'French series or films with French subtitles, an episode a week.',
      'Speak every week: a tutor online or a language exchange partner. Speaking only grows by speaking.',
    ],
  },
  B2: {
    exam: 'DELF B2',
    examUnit: 83,
    beyond: [
      'France Culture or France Inter podcasts on topics you like, and the news on France 24.',
      'A novel for young adults, then a contemporary novel, read for pleasure.',
      'A weekly tutor or exchange partner: debate a topic, defend an opinion, ask for corrections.',
    ],
  },
  C1: {
    exam: 'DALF C1',
    examUnit: 109,
    beyond: [
      'Le Monde or Libération articles, and long-form radio such as France Culture’s documentaries.',
      'Films and series without subtitles; note the expressions you didn’t know.',
      'Weekly conversation on demanding topics, plus timed practice writing a synthesis and an essay.',
    ],
  },
  C2: {
    exam: 'DALF C2',
    examUnit: 129,
    beyond: [
      'The classics and today’s literature in French, essays, and the opinion pages.',
      'Theatre, stand-up and radio debates: humour and fast, overlapping speech.',
      'Regular talks with native speakers on any subject, and feedback on style in your writing.',
    ],
  },
};

const BY_EXAM_UNIT = new Map(Object.entries(LEVEL_GUIDE).map(([level, g]) => [g.examUnit, level as CefrLevel]));

/** The level whose exam unit this is, or null for any other unit. */
export function examUnitLevel(unitNumber: number): CefrLevel | null {
  return BY_EXAM_UNIT.get(unitNumber) ?? null;
}
