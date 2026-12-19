import { useEffect, useState } from 'react';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Minou } from './Minou';
import { Basile, Capucine, Noisette, Olive, Plume } from './Neighbours';
import type { Mood } from './moods';

export type { Mood } from './moods';
export type Who = 'minou' | 'noisette' | 'basile' | 'plume' | 'capucine' | 'olive';
const DRAWINGS = { minou: Minou, noisette: Noisette, basile: Basile, plume: Plume, capucine: Capucine, olive: Olive };

/**
 * A character that is alive: breathes gently, blinks, jumps for joy on `cheer`, droops and shakes on `sad`,
 * tilts on `think`, nods off on `sleepy`. With the phone's "remove animations" setting on, it stays still.
 */
export function Character({ who, mood = 'happy', size }: { who: Who; mood?: Mood; size: number }) {
  const reduce = useReducedMotion();
  const [blink, setBlink] = useState(false);
  const bob = useSharedValue(0);
  const jump = useSharedValue(0);
  const tilt = useSharedValue(0);
  const shiftX = useSharedValue(0);

  useEffect(() => {
    if (reduce) return;
    bob.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(bob);
  }, [reduce, bob]);

  useEffect(() => {
    if (reduce) return;
    let close: ReturnType<typeof setTimeout>;
    const id = setInterval(() => {
      setBlink(true);
      close = setTimeout(() => setBlink(false), 140);
    }, 3200 + Math.floor(Math.random() * 1500));
    return () => { clearInterval(id); clearTimeout(close); };
  }, [reduce]);

  useEffect(() => {
    if (reduce) return;
    if (mood === 'cheer') {
      jump.value = withSequence(
        withTiming(-1, { duration: 180, easing: Easing.out(Easing.quad) }),
        withSpring(0, { damping: 6, stiffness: 180 }),
        withTiming(-0.6, { duration: 150 }),
        withSpring(0, { damping: 7 }),
      );
      tilt.value = withSequence(withTiming(-6, { duration: 120 }), withTiming(6, { duration: 160 }), withSpring(0));
    } else if (mood === 'sad') {
      shiftX.value = withSequence(
        withTiming(-6, { duration: 60 }), withTiming(6, { duration: 80 }), withTiming(-4, { duration: 70 }),
        withTiming(0, { duration: 60 }),
      );
      tilt.value = withSpring(-4);
    } else if (mood === 'think') {
      tilt.value = withSpring(8);
    } else if (mood === 'sleepy') {
      tilt.value = withSpring(-6);
    } else {
      tilt.value = withSpring(0);
    }
  }, [mood, reduce, jump, tilt, shiftX]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: shiftX.value },
      { translateY: jump.value * size * 0.22 + bob.value * size * 0.025 },
      { rotate: `${tilt.value}deg` },
      { scaleY: 1 - bob.value * 0.015 },
    ],
  }));

  const Drawing = DRAWINGS[who];
  return (
    <Animated.View style={[{ width: size, height: size }, style]} accessible={false} importantForAccessibility="no-hide-descendants">
      <Drawing size={size} mood={mood} blink={blink} />
    </Animated.View>
  );
}
