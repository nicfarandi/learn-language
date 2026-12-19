import { db } from '../db/client';

export type Prefs = { soundEffects: boolean; haptics: boolean; listening: boolean };
const DEFAULTS: Prefs = { soundEffects: true, haptics: true, listening: true };

/** Kept in memory once loaded, so taps and answers can check it without waiting on the database. */
let prefs: Prefs = { ...DEFAULTS };
const listeners = new Set<(p: Prefs) => void>();

export const currentPrefs = (): Prefs => prefs;

export function subscribePrefs(fn: (p: Prefs) => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export async function loadPrefs(): Promise<Prefs> {
  const rows = await db.getAllAsync<{ key: string; value: string }>(
    "SELECT key, value FROM settings WHERE key LIKE 'pref.%'");
  const next = { ...DEFAULTS };
  for (const r of rows) {
    const k = r.key.slice('pref.'.length) as keyof Prefs;
    if (k in next) next[k] = r.value === '1';
  }
  prefs = next;
  listeners.forEach((fn) => fn(prefs));
  return prefs;
}

export async function setPref(key: keyof Prefs, value: boolean): Promise<void> {
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value',
    `pref.${key}`, value ? '1' : '0',
  );
  prefs = { ...prefs, [key]: value };
  listeners.forEach((fn) => fn(prefs));
}
