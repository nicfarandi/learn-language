import { StyleSheet, Text } from 'react-native';
import { fonts, spacing, touchTarget, typography, usePalette, useStyles, type Palette } from '../../theme';
import { Pressable3D } from '../ui/Pressable3D';

/** A pill to pick one choice from a row (a setting, a deck, a filter). */
export function Chip({ label, on, onPress, hint }: { label: string; on: boolean; onPress: () => void; hint?: string }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <Pressable3D
      onPress={onPress}
      face={on ? p.primary : p.card}
      edgeColor={on ? p.primaryEdge : p.borderEdge}
      borderColor={on ? undefined : p.border}
      radius={999}
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ selected: on }}
      faceStyle={s.chip}
    >
      <Text style={[s.text, { color: on ? p.primaryText : p.text }]}>{label}</Text>
    </Pressable3D>
  );
}

const makeStyles = (_p: Palette) =>
  StyleSheet.create({
    chip: { minHeight: touchTarget, minWidth: touchTarget, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center' },
    text: { fontSize: typography.body, fontFamily: fonts.bold },
  });
