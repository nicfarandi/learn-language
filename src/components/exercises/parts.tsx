import { createContext, useContext, type ReactNode } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Character, type Who } from '../characters/Character';
import type { WordDiff } from '../../utils/text';
import { fonts, radius, spacing, sz, typography, usePalette, useStyles, type Palette } from '../../theme';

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

/** The answer box of the typing questions. Return submits once something is typed. */
export function AnswerInput({ value, onChangeText, locked, onSubmit, placeholder = 'Type in French', label = 'Your answer in French' }: {
  value: string; onChangeText: (v: string) => void; locked: boolean; onSubmit: () => void; placeholder?: string; label?: string;
}) {
  const s = useStyles(makeInputStyles);
  const palette = usePalette();
  return (
    <TextInput
      style={s.input}
      value={value}
      onChangeText={onChangeText}
      editable={!locked}
      autoCapitalize="none"
      autoCorrect={false}
      multiline
      submitBehavior="submit"
      placeholder={placeholder}
      placeholderTextColor={palette.textMuted}
      onSubmitEditing={() => { if (value.trim() && !locked) onSubmit(); }}
      returnKeyType="done"
      accessibilityLabel={label}
    />
  );
}

/**
 * A typed sentence checked word by word: right words plain, accent slips and typos in amber with what was
 * typed, wrong and missing words in red, extra typed words struck through.
 */
export function WordDiffView({ diff }: { diff: WordDiff[] }) {
  const s = useStyles(makeInputStyles);
  const label = diff.map((d) => (d.status === 'ok' ? d.word
    : d.status === 'missing' ? `missing ${d.word}`
      : d.status === 'extra' ? `extra ${d.word}`
        : `${d.word}, you typed ${d.typed}`)).join(', ');
  return (
    <View style={s.diff} accessible accessibilityLabel={`Word by word: ${label}`}>
      <Text style={s.diffTitle}>Word by word</Text>
      <View style={s.diffRow}>
        {diff.map((d, i) => (
          <View key={i} style={s.diffWord}>
            <Text style={[s.diffText, d.status === 'accent' || d.status === 'typo' ? s.almost
              : d.status === 'wrong' || d.status === 'missing' ? s.wrong : d.status === 'extra' ? s.extra : null]}>
              {d.word}
            </Text>
            {d.typed !== undefined && <Text style={s.typed}>{d.typed}</Text>}
            {d.status === 'missing' && <Text style={s.typed}>missing</Text>}
          </View>
        ))}
      </View>
    </View>
  );
}

const makeInputStyles = (p: Palette) =>
  StyleSheet.create({
    input: {
      minHeight: sz(120), borderRadius: radius.md, borderWidth: 2, borderColor: p.border, backgroundColor: p.sunken,
      padding: spacing.md, fontSize: typography.large, fontFamily: fonts.regular, color: p.text, textAlignVertical: 'top',
    },
    diff: { gap: spacing.xs, backgroundColor: p.card, borderRadius: radius.md, borderWidth: 2, borderColor: p.border, padding: spacing.md },
    diffTitle: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted },
    diffRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.sm, rowGap: spacing.xs },
    diffWord: { alignItems: 'center' },
    diffText: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    almost: { color: p.warningText, textDecorationLine: 'underline' },
    wrong: { color: p.dangerText, textDecorationLine: 'underline' },
    extra: { color: p.dangerText, textDecorationLine: 'line-through' },
    typed: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
  });
