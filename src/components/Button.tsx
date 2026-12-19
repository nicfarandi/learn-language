import { StyleSheet, Text } from 'react-native';
import { fonts, spacing, touchTarget, typography, usePalette } from '../theme';
import { Pressable3D } from './ui/Pressable3D';

type Kind = 'primary' | 'success' | 'danger' | 'secondary' | 'ghost';

type Props = {
  label: string;
  onPress: () => void;
  kind?: Kind;
  disabled?: boolean;
  accessibilityHint?: string;
};

/** The one button of the app: a soft pill that sinks a little when pressed. */
export function Button({ label, onPress, kind = 'primary', disabled, accessibilityHint }: Props) {
  const p = usePalette();
  const look = disabled
    ? { face: p.locked, edge: p.lockedEdge, text: p.lockedIcon, border: undefined }
    : {
        primary: { face: p.primary, edge: p.primaryEdge, text: p.primaryText, border: undefined },
        success: { face: p.success, edge: p.successEdge, text: p.onSolid, border: undefined },
        danger: { face: p.danger, edge: p.dangerEdge, text: p.onSolid, border: undefined },
        secondary: { face: p.card, edge: p.borderEdge, text: p.primary, border: p.border },
        ghost: { face: 'transparent', edge: 'transparent', text: p.primary, border: undefined },
      }[kind];
  return (
    <Pressable3D
      onPress={onPress}
      disabled={disabled}
      face={look.face}
      edgeColor={look.edge}
      borderColor={look.border}
      radius={999}
      depth={kind === 'ghost' || disabled ? 0 : undefined}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      faceStyle={s.face}
    >
      <Text style={[s.label, { color: look.text }]}>{label}</Text>
    </Pressable3D>
  );
}

const s = StyleSheet.create({
  face: { minHeight: touchTarget + 4, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.xl },
  label: { fontSize: typography.large, fontFamily: fonts.title },
});
