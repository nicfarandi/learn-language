export type Gender = 'm' | 'f' | 'pl';

/**
 * The grammatical gender a word card shows, read from its article: "le pain" → m, "une pomme" → f,
 * "les enfants" → pl. Words without a telling article ("l'eau", verbs, phrases) get null: no chip.
 */
export function genderOf(fr: string): Gender | null {
  const t = fr.trim().toLowerCase();
  if (/^(le|un) /.test(t)) return 'm';
  if (/^(la|une) /.test(t)) return 'f';
  if (/^(les|des) /.test(t)) return 'pl';
  return null;
}
