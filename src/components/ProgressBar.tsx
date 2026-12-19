import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { radius, sz, useStyles, type Palette } from '../theme';

/** Lesson progress: a thick rounded bar that springs forward, with a highlight stripe on top. */
export function ProgressBar({ value, color }: { value: number; color?: string }) {
  const s = useStyles(makeStyles);
  const v = useSharedValue(value);
  useEffect(() => { v.value = withSpring(Math.max(0, Math.min(1, value)), { damping: 16, stiffness: 120 }); }, [value, v]);
  const fill = useAnimatedStyle(() => ({ width: `${Math.max(v.value * 100, v.value > 0 ? 6 : 0)}%` }));
  return (
    <View style={s.track} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }}>
      <Animated.View style={[s.fill, color ? { backgroundColor: color } : null, fill]}>
        <View style={s.shine} />
      </Animated.View>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    track: { height: sz(12), borderRadius: radius.pill, backgroundColor: p.border, overflow: 'hidden' },
    fill: { height: '100%', borderRadius: radius.pill, backgroundColor: p.success, justifyContent: 'flex-start' },
    shine: { height: sz(4), marginTop: sz(3), marginHorizontal: sz(8), borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.35)' },
  });
