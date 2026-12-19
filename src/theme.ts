import { useMemo } from 'react';
import { Dimensions, useColorScheme } from 'react-native';

/**
 * Playful, high-contrast palette. Every "solid" colour has an `…Edge` twin: the darker band under a chunky
 * button that makes it look pressable (see Pressable3D).
 */
const light = {
  background: '#FFFFFF',
  card: '#FFFFFF',
  sunken: '#F4F6FA',
  border: '#E3E7EE',
  borderEdge: '#CDD3DD',
  text: '#26313F',
  textMuted: '#657185',
  primary: '#2F6BF2',
  primaryEdge: '#1D4FC4',
  primaryText: '#FFFFFF',
  /** Text and icons on a solid coloured face (success, danger, unit colours). */
  onSolid: '#FFFFFF',
  shadow: '#000000',
  primaryMuted: '#E3ECFF',
  success: '#1F9A3E',
  successEdge: '#177A30',
  successMuted: '#DDF7E3',
  successText: '#1B7A33',
  danger: '#EE4B4B',
  dangerEdge: '#C23434',
  dangerMuted: '#FFE3E3',
  dangerText: '#B62C2C',
  warning: '#FFB020',
  warningEdge: '#D98A00',
  warningMuted: '#FFF3D6',
  warningText: '#9A6200',
  streak: '#FF8A1F',
  xp: '#FFC21A',
  locked: '#E3E7EE',
  lockedEdge: '#C7CED9',
  lockedIcon: '#A6B0BF',
  overlay: 'rgba(16, 22, 32, 0.45)',
};

export type Palette = typeof light;

const dark: Palette = {
  background: '#121821',
  card: '#1A222D',
  sunken: '#161D27',
  border: '#2C3747',
  borderEdge: '#222B38',
  text: '#F1F4F9',
  textMuted: '#9AA6B8',
  primary: '#4F86FF',
  primaryEdge: '#2F5FCC',
  primaryText: '#FFFFFF',
  onSolid: '#FFFFFF',
  shadow: '#000000',
  primaryMuted: '#1E2C4C',
  success: '#3CC65A',
  successEdge: '#279342',
  successMuted: '#173826',
  successText: '#7EE297',
  danger: '#FF6464',
  dangerEdge: '#C84444',
  dangerMuted: '#432123',
  dangerText: '#FF9A9A',
  warning: '#FFB020',
  warningEdge: '#C98100',
  warningMuted: '#3D3118',
  warningText: '#FFD27A',
  streak: '#FF9A3C',
  xp: '#FFCC33',
  locked: '#2C3747',
  lockedEdge: '#1F2835',
  lockedIcon: '#5E6A7C',
  overlay: 'rgba(0, 0, 0, 0.6)',
};

/** One colour per unit, cycled, for the unit banners and the path nodes. Fixed hues work in both modes. */
export const UNIT_COLORS: readonly { fill: string; edge: string }[] = [
  { fill: '#2F6BF2', edge: '#1D4FC4' },
  { fill: '#1F9A3E', edge: '#177A30' },
  { fill: '#A15CF0', edge: '#7B3CC8' },
  { fill: '#D9650A', edge: '#A94E06' },
  { fill: '#E84C7A', edge: '#BC305B' },
  { fill: '#0E8C9A', edge: '#0A6B76' },
];
/** The French flag, for the course badge. */
export const FLAG = ['#2F5BD6', '#FFFFFF', '#E8323C'] as const;

export const unitColor = (n: number) => UNIT_COLORS[n % UNIT_COLORS.length];

/** Scales a size by the screen's shorter side, so the layout looks the same on every phone. */
export function sz(n: number): number {
  const { width, height } = Dimensions.get('window');
  const factor = Math.min(1.25, Math.max(0.85, Math.min(width, height) / 400));
  return Math.round(n * factor);
}

export const spacing = { xs: sz(4), sm: sz(8), md: sz(12), lg: sz(16), xl: sz(24), xxl: sz(32) };
export const radius = { sm: sz(10), md: sz(14), lg: sz(18), xl: sz(24), pill: 999 };
/** The height of the darker band under chunky buttons and cards. */
export const edge = sz(4);
export const typography = {
  small: sz(13),
  body: sz(16),
  large: sz(19),
  title: sz(23),
  hero: sz(30),
};
/** Nunito: rounded and friendly, loaded in app/_layout.tsx. */
export const fonts = {
  regular: 'Nunito_600SemiBold',
  bold: 'Nunito_800ExtraBold',
  black: 'Nunito_900Black',
};
export const touchTarget = Math.max(48, sz(48));

export function usePalette(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export function useStyles<T>(factory: (palette: Palette) => T): T {
  const palette = usePalette();
  // The factory is a module-level function in every caller, so the palette is the only real input.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => factory(palette), [palette]);
}
