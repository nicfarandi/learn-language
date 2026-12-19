import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { fonts, radius, spacing, touchTarget, typography, usePalette } from '../theme';
import { Pressable3D } from './ui/Pressable3D';

export type OptionState = 'idle' | 'selected' | 'right' | 'wrong' | 'faded';

/** An answer card. Selected = blue; then right pops green, wrong shakes red. */
export function OptionButton({ label, state, onPress, disabled, big, center, sub }: {
  label: string; state: OptionState; onPress: () => void; disabled?: boolean; big?: boolean; center?: boolean;
  /** A second, smaller line, e.g. the phonetic spelling. */
  sub?: string;
}) {
  const p = usePalette();
  const reduce = useReducedMotion();
  const x = useSharedValue(0);
  const scale = useSharedValue(1);
  useEffect(() => {
    if (reduce) return;
    if (state === 'wrong') {
      x.value = withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 70 }), withTiming(-5, { duration: 60 }), withTiming(0, { duration: 50 }));
    } else if (state === 'right') {
      scale.value = withSequence(withTiming(1.05, { duration: 110 }), withSpring(1, { damping: 8 }));
    }
  }, [state, reduce, x, scale]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { scale: scale.value }] }));

  const look = {
    idle: { face: p.card, edge: p.borderEdge, border: p.border, text: p.text },
    selected: { face: p.primaryMuted, edge: p.primary, border: p.primary, text: p.primary },
    right: { face: p.successMuted, edge: p.success, border: p.success, text: p.successText },
    wrong: { face: p.dangerMuted, edge: p.danger, border: p.danger, text: p.dangerText },
    faded: { face: p.card, edge: p.borderEdge, border: p.border, text: p.textMuted },
  }[state];

  return (
    <Animated.View style={[anim, state === 'faded' && s.faded]}>
      <Pressable3D
        onPress={onPress}
        disabled={disabled}
        face={look.face}
        edgeColor={look.edge}
        borderColor={look.border}
        radius={radius.md}
        accessibilityLabel={label}
        accessibilityState={{ selected: state === 'selected' }}
        faceStyle={[s.face, big && s.big, center && s.center]}
      >
        <Text style={[s.label, big && s.bigLabel, { color: look.text }]}>{label}</Text>
        {sub && <Text style={[s.sub, { color: look.text }]}>{sub}</Text>}
      </Pressable3D>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  face: { minHeight: touchTarget + 4, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, justifyContent: 'center' },
  big: { minHeight: touchTarget * 1.5 },
  center: { alignItems: 'center' },
  faded: { opacity: 0.5 },
  label: { fontSize: typography.large, fontFamily: fonts.regular },
  bigLabel: { fontFamily: fonts.title },
  sub: { fontSize: typography.body - 1, fontFamily: fonts.ipa, opacity: 0.7, marginTop: 2 },
});
