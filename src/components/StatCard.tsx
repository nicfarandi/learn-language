import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { fonts, radius, spacing, sz, typography, useStyles, type Palette } from '../theme';

/** A small coloured card with a label on top and a value that counts up. Used on the lesson-done screen. */
export function StatCard({ label, value, suffix = '', color, icon, delay = 0 }: {
  label: string; value: number; suffix?: string; color: string; icon: ReactNode; delay?: number;
}) {
  const s = useStyles(makeStyles);
  const reduce = useReducedMotion();
  const [counted, setCounted] = useState(0);
  const shown = reduce ? value : counted;
  useEffect(() => {
    if (reduce) return;
    const steps = 18;
    let i = 0;
    let id: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      id = setInterval(() => {
        i++;
        setCounted(Math.round((value * i) / steps));
        if (i >= steps) clearInterval(id);
      }, 40);
    }, delay);
    return () => { clearTimeout(start); if (id) clearInterval(id); };
  }, [value, delay, reduce]);

  return (
    <Animated.View entering={ZoomIn.delay(delay).springify().damping(12)} style={[s.card, { backgroundColor: color, borderColor: color }]}
      accessible accessibilityLabel={`${label}: ${value}${suffix}`}>
      <Text style={s.label}>{label}</Text>
      <View style={s.inner}>
        {icon}
        <Text style={[s.value, { color }]}>{shown}{suffix}</Text>
      </View>
    </Animated.View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    card: { flex: 1, borderRadius: radius.lg, borderWidth: 2, overflow: 'hidden' },
    label: { fontSize: typography.small, fontFamily: fonts.black, color: p.onSolid, textAlign: 'center', paddingVertical: spacing.xs, letterSpacing: 0.6 },
    inner: {
      backgroundColor: p.card, borderRadius: radius.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
      gap: spacing.xs, paddingVertical: spacing.md, minHeight: sz(56),
    },
    value: { fontSize: typography.title, fontFamily: fonts.black },
  });
