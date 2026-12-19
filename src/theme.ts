import { useMemo } from 'react';
import { Dimensions, useColorScheme } from 'react-native';

/**
 * "Promenade" palette: warm cream paper, navy ink, one blue for the next action, mint for right, coral for
 * wrong, orange for the daily goal. Each solid colour has an `…Edge` twin: the soft band under a button.
 */
const light = {
  background: '#FFF8F0',
  card: '#FFFFFF',
  sunken: '#F7F0E6',
  border: '#EFE6DA',
  borderEdge: '#E2D6C6',
  text: '#1E2A4A',
  textMuted: '#636D88',
  primary: '#4060F0',
  primaryEdge: '#2E48C9',
  primaryText: '#FFFFFF',
  /** Text and icons on a solid coloured face. */
  onSolid: '#FFFFFF',
  shadow: '#1E2A4A',
  primaryMuted: '#E4E9FF',
  success: '#23955E',
  successEdge: '#1B7549',
  successMuted: '#DCF3E6',
  successText: '#1C7A4C',
  danger: '#E0524A',
  dangerEdge: '#B83E37',
  dangerMuted: '#FFE4E1',
  dangerText: '#B23A33',
  warning: '#F0A020',
  warningEdge: '#C98100',
  warningMuted: '#FFF1D9',
  warningText: '#8F5A00',
  goal: '#FF9A3C',
  /** Gender chips on word cards: le (masculine), la (feminine), les (plural). */
  masc: '#3550D0',
  mascMuted: '#E2E8FF',
  fem: '#C2433A',
  femMuted: '#FFE1DC',
  plural: '#6A4FB8',
  pluralMuted: '#EDE6FF',
  locked: '#EFE6DA',
  lockedEdge: '#E2D6C6',
  lockedIcon: '#B3A898',
  overlay: 'rgba(30, 42, 74, 0.45)',
  /** Soft white disc behind a word's icon on a pastel postcard colour. */
  onPastel: 'rgba(255, 255, 255, 0.78)',
};

export type Palette = typeof light;

const dark: Palette = {
  background: '#151A26',
  card: '#1E2433',
  sunken: '#191F2C',
  border: '#2C3446',
  borderEdge: '#232A3A',
  text: '#F3F0EA',
  textMuted: '#A4ACBF',
  primary: '#6B85FF',
  primaryEdge: '#4A62D6',
  primaryText: '#FFFFFF',
  onSolid: '#FFFFFF',
  shadow: '#000000',
  primaryMuted: '#25305A',
  success: '#2FA36B',
  successEdge: '#1F7A4F',
  successMuted: '#173A2A',
  successText: '#7FDDAE',
  danger: '#F06A62',
  dangerEdge: '#C24E47',
  dangerMuted: '#46242A',
  dangerText: '#FFA39C',
  warning: '#F0A020',
  warningEdge: '#B97A00',
  warningMuted: '#3D3220',
  warningText: '#FFD27A',
  goal: '#FFA552',
  masc: '#9DB0FF',
  mascMuted: '#25305A',
  fem: '#FF9E95',
  femMuted: '#47272A',
  plural: '#C3B0FF',
  pluralMuted: '#30294A',
  locked: '#2C3446',
  lockedEdge: '#232A3A',
  lockedIcon: '#5E6780',
  overlay: 'rgba(0, 0, 0, 0.6)',
  onPastel: 'rgba(255, 255, 255, 0.78)',
};

/** Scales a size by the screen's shorter side, so the layout looks the same on every phone. */
export function sz(n: number): number {
  const { width, height } = Dimensions.get('window');
  const factor = Math.min(1.25, Math.max(0.85, Math.min(width, height) / 400));
  return Math.round(n * factor);
}

export const spacing = { xs: sz(4), sm: sz(8), md: sz(12), lg: sz(16), xl: sz(24), xxl: sz(32) };
export const radius = { sm: sz(12), md: sz(16), lg: sz(22), xl: sz(28), pill: 999 };
/** The height of the soft band under buttons. */
export const edge = sz(3);
export const typography = {
  small: sz(13),
  body: sz(16),
  large: sz(19),
  title: sz(24),
  hero: sz(30),
};
/** Fredoka (rounded) for titles and buttons, Nunito for reading. Loaded in app/_layout.tsx. */
export const fonts = {
  regular: 'Nunito_600SemiBold',
  bold: 'Nunito_800ExtraBold',
  title: 'Fredoka_600SemiBold',
  titleMedium: 'Fredoka_500Medium',
  /** IPA needs the system font: the app fonts lack symbols like ɑ̃ and ɥ. */
  ipa: undefined as string | undefined,
};
export const touchTarget = Math.max(48, sz(48));

/** A soft card shadow (Android elevation + iOS shadow). */
export const cardShadow = (p: Palette) => ({
  shadowColor: p.shadow,
  shadowOpacity: 0.07,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
});

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export function useStyles<T>(factory: (palette: Palette) => T): T {
  const palette = usePalette();
  // The factory is a module-level function in every caller, so the palette is the only real input.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => factory(palette), [palette]);
}
