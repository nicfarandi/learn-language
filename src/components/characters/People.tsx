import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Mood } from './moods';

/** The two friends who speak the sentences in exercises. Drawn for this app; fixed colours. */

function Face({ blink, mood, skin, glasses }: { blink: boolean; mood: Mood; skin: string; glasses?: boolean }) {
  const ink = '#2A2F3A';
  return (
    <G>
      {blink || mood === 'cheer' ? (
        <>
          <Path d={mood === 'cheer' ? 'M41 55q4-5 8 0' : 'M41 54h8'} stroke={ink} strokeWidth={3} strokeLinecap="round" fill="none" />
          <Path d={mood === 'cheer' ? 'M71 55q4-5 8 0' : 'M71 54h8'} stroke={ink} strokeWidth={3} strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <Ellipse cx={45} cy={54} rx={3.6} ry={4.6} fill={ink} />
          <Ellipse cx={75} cy={54} rx={3.6} ry={4.6} fill={ink} />
          <Circle cx={46.2} cy={52.4} r={1.2} fill="#FFFFFF" />
          <Circle cx={76.2} cy={52.4} r={1.2} fill="#FFFFFF" />
        </>
      )}
      {glasses && (
        <G stroke={ink} strokeWidth={2.4} fill="none">
          <Circle cx={45} cy={54} r={9} />
          <Circle cx={75} cy={54} r={9} />
          <Path d="M54 54h12" />
        </G>
      )}
      <Ellipse cx={36} cy={65} rx={5} ry={3} fill="#FF7B7B" opacity={0.45} />
      <Ellipse cx={84} cy={65} rx={5} ry={3} fill="#FF7B7B" opacity={0.45} />
      {mood === 'sad' ? (
        <Path d="M52 72q8-6 16 0" stroke={ink} strokeWidth={3} strokeLinecap="round" fill="none" />
      ) : mood === 'think' ? (
        <Path d="M53 70h13" stroke={ink} strokeWidth={3} strokeLinecap="round" />
      ) : (
        <Path d="M51 67q9 10 18 0Z" fill={ink} stroke={ink} strokeWidth={2} strokeLinejoin="round" />
      )}
      <Path d="M58 60q2 3 4 0" stroke={skin === '#F7CBA6' ? '#D99A74' : '#8E5A38'} strokeWidth={2} strokeLinecap="round" fill="none" />
    </G>
  );
}

/** Léa: red beret, brown bob, striped sailor top. */
export function Lea({ size, mood, blink }: { size: number; mood: Mood; blink: boolean }) {
  const skin = '#F7CBA6';
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <ClipPath id="leaTop"><Path d="M22 120c0-22 17-34 38-34s38 12 38 34Z" /></ClipPath>
      </Defs>
      <Path d="M22 120c0-22 17-34 38-34s38 12 38 34Z" fill="#F2F5FC" />
      <G clipPath="url(#leaTop)">
        <Path d="M10 96h100M10 106h100M10 116h100" stroke="#24408E" strokeWidth={5} />
      </G>
      <Path d="M23 119c0-21 17-32 37-32s37 11 37 32" stroke="#24408E" strokeWidth={2.5} fill="none" />
      <Rect x={53} y={78} width={14} height={12} rx={5} fill={skin} />
      <Path d="M26 58c0-24 15-38 34-38s34 14 34 38v20c0 6-6 8-10 8H36c-4 0-10-2-10-8Z" fill="#7A4A2A" />
      <Circle cx={60} cy={58} r={26} fill={skin} />
      <Path d="M34 50c4-14 14-20 26-20s22 6 26 20c-10-6-22-6-26-12-4 6-16 6-26 12Z" fill="#7A4A2A" />
      <Ellipse cx={58} cy={28} rx={30} ry={10} fill="#E8323C" transform="rotate(-8 58 28)" />
      <Circle cx={70} cy={17} r={3.5} fill="#E8323C" />
      <Face blink={blink} mood={mood} skin={skin} />
    </Svg>
  );
}

/** Hugo: dark curls, round glasses, green jumper. */
export function Hugo({ size, mood, blink }: { size: number; mood: Mood; blink: boolean }) {
  const skin = '#C98E62';
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Path d="M22 120c0-22 17-34 38-34s38 12 38 34Z" fill="#2DB34A" />
      <Path d="M48 88l12 10 12-10" stroke="#20893A" strokeWidth={4} fill="none" strokeLinejoin="round" />
      <Rect x={53} y={78} width={14} height={12} rx={5} fill={skin} />
      <Circle cx={60} cy={58} r={26} fill={skin} />
      <Circle cx={33} cy={60} r={5} fill={skin} />
      <Circle cx={87} cy={60} r={5} fill={skin} />
      <G fill="#2B2320">
        <Circle cx={40} cy={40} r={10} />
        <Circle cx={52} cy={32} r={11} />
        <Circle cx={66} cy={31} r={11} />
        <Circle cx={79} cy={38} r={10} />
        <Circle cx={84} cy={48} r={7} />
        <Circle cx={36} cy={49} r={7} />
      </G>
      <Face blink={blink} mood={mood} skin={skin} glasses />
    </Svg>
  );
}
