import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import type { Mood } from './moods';

/**
 * Coco, the app's own mascot: a round little French rooster with a tricolour tail. Drawn for this app.
 * Fixed colours: a character looks the same in light and dark mode.
 */
const C = {
  body: '#FF8A4C', bodyShade: '#E8692C', belly: '#FFE1CC', comb: '#E8323C', beak: '#FFC21A', beakShade: '#E89F00',
  eye: '#FFFFFF', pupil: '#2A2F3A', blush: '#FF6B6B', leg: '#F2A31B', blue: '#2F6BF2', white: '#FFFFFF', red: '#E8323C',
};

export function Coco({ size, mood, blink }: { size: number; mood: Mood; blink: boolean }) {
  const wingUp = mood === 'cheer';
  const closedHappy = mood === 'cheer';
  const sad = mood === 'sad';
  const look = mood === 'think' ? { x: 2.5, y: -3 } : { x: 0, y: 0 };
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      {/* tail: the tricolour */}
      <G>
        <Path d="M22 62c-12-6-16-20-10-30 6 8 12 14 20 18Z" fill={C.blue} />
        <Path d="M24 66c-14-2-20-12-18-22 7 6 14 10 22 12Z" fill={C.white} stroke="#E3E7EE" strokeWidth={1} />
        <Path d="M27 72c-12 2-20-4-22-12 8 3 15 4 23 3Z" fill={C.red} />
      </G>
      {/* legs */}
      <Path d="M50 100v10M70 100v10" stroke={C.leg} strokeWidth={5} strokeLinecap="round" />
      <Path d="M44 111h12M64 111h12" stroke={C.leg} strokeWidth={5} strokeLinecap="round" />
      {/* comb */}
      <Circle cx={52} cy={20} r={8} fill={C.comb} />
      <Circle cx={62} cy={15} r={9} fill={C.comb} />
      <Circle cx={72} cy={21} r={7.5} fill={C.comb} />
      {/* body: a bean */}
      <Path d="M60 22c22 0 36 18 36 44 0 22-15 37-36 37S24 88 24 66c0-26 14-44 36-44Z" fill={C.body} />
      <Path d="M84 40c8 8 12 17 12 26 0 22-15 37-36 37-8 0-15-2-21-6 30 2 48-22 45-57Z" fill={C.bodyShade} opacity={0.5} />
      <Ellipse cx={60} cy={80} rx={20} ry={17} fill={C.belly} />
      {/* wings */}
      {wingUp ? (
        <>
          <Path d="M27 62c-10-4-16-14-14-24 8 4 14 10 18 18Z" fill={C.bodyShade} />
          <Path d="M93 62c10-4 16-14 14-24-8 4-14 10-18 18Z" fill={C.bodyShade} />
        </>
      ) : (
        <>
          <Path d="M27 60c-6 6-6 18 2 24 4-6 5-16-2-24Z" fill={C.bodyShade} />
          <Path d="M93 60c6 6 6 18-2 24-4-6-5-16 2-24Z" fill={C.bodyShade} />
        </>
      )}
      {/* eyes */}
      {closedHappy ? (
        <>
          <Path d="M42 50q6-7 12 0" stroke={C.pupil} strokeWidth={4} strokeLinecap="round" fill="none" />
          <Path d="M66 50q6-7 12 0" stroke={C.pupil} strokeWidth={4} strokeLinecap="round" fill="none" />
        </>
      ) : blink ? (
        <>
          <Path d="M41 49h14M65 49h14" stroke={C.pupil} strokeWidth={4} strokeLinecap="round" />
        </>
      ) : (
        <>
          <Ellipse cx={48} cy={48} rx={9} ry={10} fill={C.eye} />
          <Ellipse cx={72} cy={48} rx={9} ry={10} fill={C.eye} />
          <Circle cx={49 + look.x} cy={50 + look.y} r={5} fill={C.pupil} />
          <Circle cx={73 + look.x} cy={50 + look.y} r={5} fill={C.pupil} />
          <Circle cx={51 + look.x} cy={47.5 + look.y} r={1.8} fill={C.eye} />
          <Circle cx={75 + look.x} cy={47.5 + look.y} r={1.8} fill={C.eye} />
        </>
      )}
      {sad && (
        <>
          <Path d="M40 42l13-6" stroke={C.pupil} strokeWidth={3.5} strokeLinecap="round" />
          <Path d="M80 42l-13-6" stroke={C.pupil} strokeWidth={3.5} strokeLinecap="round" />
        </>
      )}
      {/* cheeks */}
      <Ellipse cx={38} cy={62} rx={5} ry={3.2} fill={C.blush} opacity={0.45} />
      <Ellipse cx={82} cy={62} rx={5} ry={3.2} fill={C.blush} opacity={0.45} />
      {/* beak and wattle */}
      {mood === 'happy' || mood === 'cheer' ? (
        <>
          <Path d="M51 58h18l-9 8Z" fill={C.beak} />
          <Path d="M53 64h14l-7 7Z" fill={C.beakShade} />
        </>
      ) : (
        <Path d="M51 59h18l-9 10Z" fill={C.beak} />
      )}
      <Path d="M57 72c0 6 6 6 6 0 0-2-3-4-3-4s-3 2-3 4Z" fill={C.comb} />
    </Svg>
  );
}
