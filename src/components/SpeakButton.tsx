import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { sayFrench, subscribePlaying } from '../services/audio';
import { radius, sz, touchTarget, usePalette } from '../theme';
import { SpeakerIcon, TurtleIcon } from './Icons';
import { Pressable3D } from './ui/Pressable3D';

function usePlaying(text: string): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => subscribePlaying((t) => setOn(t === text)), [text]);
  return on;
}

/** A chunky blue speaker that says the French; its waves pulse while it plays. Long-press plays it slowly. */
export function SpeakButton({ text, big, autoPlay }: { text: string; big?: boolean; autoPlay?: boolean }) {
  const p = usePalette();
  const on = usePlaying(text);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!on) return;
    const id = setInterval(() => setTick((t) => t + 1), 220);
    return () => clearInterval(id);
  }, [on]);
  const wave = (on ? tick % 3 : 2) as 0 | 1 | 2;
  useEffect(() => { if (autoPlay) sayFrench(text); }, [autoPlay, text]);

  const size = big ? sz(96) : touchTarget;
  return (
    <Pressable3D
      onPress={() => sayFrench(text)}
      onLongPress={() => sayFrench(text, { slow: true })}
      face={p.primary}
      edgeColor={p.primaryEdge}
      radius={big ? radius.xl : radius.md}
      accessibilityLabel={`Listen: ${text}`}
      accessibilityHint="Hold to hear it slowly"
      faceStyle={[s.face, { width: size, height: size }]}
    >
      <SpeakerIcon size={big ? sz(52) : sz(26)} color={p.primaryText} waves={wave} />
    </Pressable3D>
  );
}

/** The small "slow" speaker next to the big one in listening questions. */
export function SlowButton({ text }: { text: string }) {
  const p = usePalette();
  return (
    <Pressable3D
      onPress={() => sayFrench(text, { slow: true })}
      face={p.primary}
      edgeColor={p.primaryEdge}
      radius={radius.lg}
      accessibilityLabel="Listen slowly"
      faceStyle={[s.face, { width: sz(64), height: sz(64) }]}
    >
      <View><TurtleIcon size={sz(34)} color={p.primaryText} /></View>
    </Pressable3D>
  );
}

const s = StyleSheet.create({
  face: { alignItems: 'center', justifyContent: 'center' },
});
