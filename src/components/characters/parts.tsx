import { Circle, Ellipse, G, Path, RadialGradient, Stop } from 'react-native-svg';
import type { Mood } from './moods';

/** Shared drawing pieces for the cast (viewBox 0 0 200 200). Fixed colours: characters look the same in dark mode. */

export const IrisGradient = () => (
  <RadialGradient id="iris" cx="45%" cy="35%" r="75%">
    <Stop offset="0" stopColor="#6B4A3F" />
    <Stop offset="0.55" stopColor="#3A2622" />
    <Stop offset="1" stopColor="#1F1412" />
  </RadialGradient>
);

const INK = '#3A2622';

/** Big shiny eyes in every mood; `blink` closes them for a moment. */
export function Eyes({ x1, x2, y, mood, blink, r = 13 }: { x1: number; x2: number; y: number; mood: Mood; blink: boolean; r?: number }) {
  if (mood === 'cheer') {
    return (
      <G stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round">
        <Path d={`M${x1 - 11} ${y + 2} Q${x1} ${y - 11} ${x1 + 11} ${y + 2}`} />
        <Path d={`M${x2 - 11} ${y + 2} Q${x2} ${y - 11} ${x2 + 11} ${y + 2}`} />
      </G>
    );
  }
  if (mood === 'sleepy' || blink) {
    return (
      <G stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round">
        <Path d={`M${x1 - 11} ${y} Q${x1} ${y + 8} ${x1 + 11} ${y}`} />
        <Path d={`M${x2 - 11} ${y} Q${x2} ${y + 8} ${x2 + 11} ${y}`} />
      </G>
    );
  }
  const dx = mood === 'think' ? 3 : 0;
  const dy = mood === 'think' ? -3 : 0;
  return (
    <G>
      {[x1, x2].map((cx) => (
        <G key={cx}>
          <Ellipse cx={cx} cy={y} rx={r * 0.85} ry={r} fill="url(#iris)" />
          <Ellipse cx={cx + dx - 3} cy={y + dy - 5} rx={r * 0.36} ry={r * 0.42} fill="#FFFFFF" />
          <Circle cx={cx + dx + 4} cy={y + dy + 5} r={r * 0.17} fill="#FFFFFF" opacity={0.9} />
        </G>
      ))}
      {mood === 'sad' && (
        <G>
          <Path d={`M${x1 - 12} ${y - 19} L${x1 + 8} ${y - 24}`} stroke="#7A4E3A" strokeWidth={4} strokeLinecap="round" />
          <Path d={`M${x2 + 12} ${y - 19} L${x2 - 8} ${y - 24}`} stroke="#7A4E3A" strokeWidth={4} strokeLinecap="round" />
          <Path d={`M${x1 - 9} ${y + 13} q-3 8 0 12 q3 -4 0 -12Z`} fill="#8FD3FF" />
        </G>
      )}
    </G>
  );
}

/** A simple mouth for the neighbours. */
export function Mouth({ y, mood, ink = '#4A2E22' }: { y: number; mood: Mood; ink?: string }) {
  if (mood === 'happy' || mood === 'cheer') {
    return <Path d={`M91 ${y} Q100 ${y + 10} 109 ${y}`} stroke={ink} strokeWidth={3.2} fill={mood === 'cheer' ? '#E8546E' : 'none'} strokeLinecap="round" />;
  }
  if (mood === 'sad') return <Path d={`M92 ${y + 6} Q100 ${y - 2} 108 ${y + 6}`} stroke={ink} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
  if (mood === 'sleepy') return <Ellipse cx={100} cy={y + 3} rx={3.5} ry={4.5} fill={ink} />;
  return <Path d={`M94 ${y + 3} h12`} stroke={ink} strokeWidth={3.2} strokeLinecap="round" />;
}

export const Shadow = ({ rx }: { rx: number }) => <Ellipse cx={100} cy={188} rx={rx} ry={7} fill="#1E2A4A" opacity={0.08} />;

export const Blush = ({ x1, x2, y }: { x1: number; x2: number; y: number }) => (
  <G>
    <Ellipse cx={x1} cy={y} rx={9} ry={6} fill="#FF9FB3" opacity={0.55} />
    <Ellipse cx={x2} cy={y} rx={9} ry={6} fill="#FF9FB3" opacity={0.55} />
  </G>
);
