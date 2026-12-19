import { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { UNIT_COLORS } from '../theme';

const COUNT = 36;

/** A one-off burst of falling confetti for the end of a lesson. Nothing at all with reduced motion on. */
export function Confetti() {
  const reduce = useReducedMotion();
  const { width, height } = Dimensions.get('window');
  // Random once, when the burst starts.
  const [pieces] = useState(
    () => Array.from({ length: COUNT }, (_, i) => ({
      x: Math.random() * width,
      drift: (Math.random() - 0.5) * 120,
      delay: Math.random() * 400,
      spin: (Math.random() - 0.5) * 900,
      size: 7 + Math.random() * 7,
      color: UNIT_COLORS[i % UNIT_COLORS.length].fill,
      round: i % 3 === 0,
    })),
  );
  if (reduce) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => <Piece key={i} {...p} fall={height + 40} />)}
    </View>
  );
}

const durationFor = () => 2200 + Math.random() * 900;

function Piece({ x, drift, delay, spin, size, color, round, fall }: {
  x: number; drift: number; delay: number; spin: number; size: number; color: string; round: boolean; fall: number;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(delay, withTiming(1, { duration: durationFor(), easing: Easing.in(Easing.quad) }));
  }, [t, delay]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.85 ? 1 : (1 - t.value) / 0.15,
    transform: [
      { translateX: x + drift * t.value },
      { translateY: -30 + fall * t.value },
      { rotate: `${spin * t.value}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[{ position: 'absolute', width: size, height: round ? size : size * 1.6, borderRadius: round ? size : 2, backgroundColor: color }, style]}
    />
  );
}
