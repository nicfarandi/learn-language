import { createContext, useContext, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Character, type Who } from '../characters/Character';
import { fonts, radius, spacing, sz, typography, useStyles, type Palette } from '../../theme';

/** The big question line at the top of every exercise. */
export function Title({ children }: { children: string }) {
  const s = useStyles(makeStyles);
  return <Text style={s.title} accessibilityRole="header">{children}</Text>;
}

/** The neighbour of the place the current lesson happens in: they say the lesson's lines. */
export const NeighbourContext = createContext<Who>('minou');
export const useNeighbour = () => useContext(NeighbourContext);

/** A character saying something, in a speech bubble. */
export function SpeechBubble({ who, children }: { who: Who; children: ReactNode }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.row}>
      <Character who={who} size={sz(104)} />
      <View style={s.bubbleWrap}>
        <View style={s.tailOuter} />
        <View style={s.tailInner} />
        <View style={s.bubble}>{children}</View>
      </View>
    </View>
  );
}

const TAIL = sz(10);
const makeStyles = (p: Palette) =>
  StyleSheet.create({
    title: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    row: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs },
    bubbleWrap: { flex: 1, justifyContent: 'center', marginBottom: sz(36) },
    bubble: {
      borderWidth: 2, borderColor: p.border, borderRadius: radius.lg, borderBottomLeftRadius: sz(6), backgroundColor: p.card,
      paddingHorizontal: spacing.md, paddingVertical: spacing.md, gap: spacing.sm,
    },
    tailOuter: {
      position: 'absolute', left: -TAIL + 2, bottom: spacing.lg, width: 0, height: 0,
      borderTopWidth: TAIL, borderBottomWidth: TAIL, borderRightWidth: TAIL,
      borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: p.border,
    },
    tailInner: {
      position: 'absolute', left: -TAIL + 5, bottom: spacing.lg + 2, width: 0, height: 0, zIndex: 1,
      borderTopWidth: TAIL - 2, borderBottomWidth: TAIL - 2, borderRightWidth: TAIL - 2,
      borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: p.card,
    },
  });

export const exerciseText = (p: Palette) =>
  StyleSheet.create({
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text, flexShrink: 1 },
    en: { fontSize: typography.large, fontFamily: fonts.regular, color: p.text, flexShrink: 1 },
    hint: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    ipa: { fontSize: typography.body, fontFamily: fonts.ipa, color: p.textMuted },
  });
