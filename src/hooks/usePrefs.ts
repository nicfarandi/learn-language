import { useEffect, useState } from 'react';
import { currentPrefs, subscribePrefs, type Prefs } from '../services/settings';

export function usePrefs(): Prefs {
  const [prefs, setPrefs] = useState(currentPrefs);
  useEffect(() => subscribePrefs(setPrefs), []);
  return prefs;
}
