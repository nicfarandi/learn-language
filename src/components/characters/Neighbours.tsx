import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';
import type { Mood } from './moods';
import { Blush, Eyes, IrisGradient, Mouth, Shadow } from './parts';

type Props = { size: number; mood: Mood; blink: boolean };

/** The spikes around Noisette, worked out once. */
const SPIKES = Array.from({ length: 21 }, (_, i) => {
  const a = -3 + i * 0.3;
  const p = (r1: number, r2: number, t: number) => `${(100 + r1 * Math.cos(t)).toFixed(1)} ${(100 + r2 * Math.sin(t)).toFixed(1)}`;
  return `M${p(80, 74, a)} L${p(58, 52, a - 0.22)} L${p(58, 52, a + 0.22)}Z`;
});

/** Noisette, the hedgehog barista at the café. */
export function Noisette({ size, mood, blink }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <IrisGradient />
        <LinearGradient id="spk" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#9A6A4A" />
          <Stop offset="1" stopColor="#6E4630" />
        </LinearGradient>
        <RadialGradient id="hface" cx="50%" cy="40%" r="65%">
          <Stop offset="0" stopColor="#FFF6EA" />
          <Stop offset="1" stopColor="#F3DCC0" />
        </RadialGradient>
      </Defs>
      <Shadow rx={50} />
      {SPIKES.map((d) => <Path key={d} d={d} fill="url(#spk)" />)}
      <Ellipse cx={100} cy={102} rx={66} ry={62} fill="url(#spk)" />
      <Path d="M60 176 C56 140 70 122 100 122 C130 122 144 140 140 176Z" fill="url(#hface)" stroke="#E2C29E" strokeWidth={2.5} />
      <Path d="M76 140 h48 v36 h-48Z" fill="#2F9E6E" />
      <Path d="M76 140 h48" stroke="#25805A" strokeWidth={3} />
      <Circle cx={100} cy={156} r={5} fill="#FFF6EA" opacity={0.8} />
      <Path d="M48 104 C48 70 72 54 100 54 C128 54 152 70 152 104 C152 130 128 142 100 142 C72 142 48 130 48 104Z" fill="url(#hface)" stroke="#E2C29E" strokeWidth={2.5} />
      <Path d="M62 64 C74 50 88 48 100 52 C92 60 80 62 70 72Z" fill="url(#spk)" />
      <Path d="M138 64 C126 50 112 48 100 52 C108 60 120 62 130 72Z" fill="url(#spk)" />
      <Circle cx={56} cy={62} r={11} fill="#8A5C3E" />
      <Circle cx={56} cy={62} r={6} fill="#F7B7A3" />
      <Circle cx={144} cy={62} r={11} fill="#8A5C3E" />
      <Circle cx={144} cy={62} r={6} fill="#F7B7A3" />
      <Blush x1={66} x2={134} y={116} />
      <Ellipse cx={100} cy={112} rx={8} ry={6} fill="#3A2622" />
      <Ellipse cx={98} cy={110} rx={2.5} ry={1.6} fill="#FFFFFF" opacity={0.7} />
      <Eyes x1={78} x2={122} y={98} mood={mood} blink={blink} r={11} />
      <Mouth y={121} mood={mood} />
      {/* cup of coffee */}
      <Path d="M118 150 h26 l-3 22 h-20Z" fill="#FFFFFF" stroke="#E2C29E" strokeWidth={2} />
      <Path d="M144 156 q9 0 8 7 q-1 6 -9 5" stroke="#E2C29E" strokeWidth={3} fill="none" />
      <Path d="M118 156 h26" stroke="#C98B5B" strokeWidth={4} />
      <Path d="M126 144 q-4 -6 0 -12 M134 144 q-4 -6 0 -12" stroke="#C9B8A8" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <Ellipse cx={116} cy={164} rx={9} ry={8} fill="#FFF6EA" stroke="#E2C29E" strokeWidth={2} />
    </Svg>
  );
}

/** Basile, the bear baker at the boulangerie. */
export function Basile({ size, mood, blink }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <IrisGradient />
        <RadialGradient id="bfur" cx="45%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#D49A6A" />
          <Stop offset="1" stopColor="#A86B43" />
        </RadialGradient>
      </Defs>
      <Shadow rx={54} />
      <Path d="M56 180 C52 140 70 118 100 118 C130 118 148 140 144 180Z" fill="url(#bfur)" />
      <Path d="M70 132 C80 126 120 126 130 132 L134 180 H66Z" fill="#FFFFFF" stroke="#E7E1DA" strokeWidth={2} />
      <Path d="M84 150 h32" stroke="#E7E1DA" strokeWidth={2.5} />
      <Circle cx={56} cy={62} r={18} fill="url(#bfur)" />
      <Circle cx={56} cy={62} r={9} fill="#F2C1A0" />
      <Circle cx={144} cy={62} r={18} fill="url(#bfur)" />
      <Circle cx={144} cy={62} r={9} fill="#F2C1A0" />
      <Path d="M100 44 C140 44 160 68 160 96 C160 124 134 138 100 138 C66 138 40 124 40 96 C40 68 60 44 100 44Z" fill="url(#bfur)" stroke="#94603C" strokeWidth={2} />
      {/* chef's hat */}
      <Path d="M66 54 C56 30 80 16 92 26 C98 10 122 12 124 28 C140 20 152 40 136 54 L134 64 H68Z" fill="#FFFFFF" stroke="#E7E1DA" strokeWidth={2.5} />
      <Path d="M68 58 H134" stroke="#E7E1DA" strokeWidth={2.5} />
      <Ellipse cx={100} cy={114} rx={26} ry={19} fill="#F2D3B6" />
      <Ellipse cx={100} cy={106} rx={9} ry={6.5} fill="#3A2622" />
      <Ellipse cx={97} cy={104} rx={3} ry={1.8} fill="#FFFFFF" opacity={0.7} />
      <Blush x1={62} x2={138} y={112} />
      <Eyes x1={76} x2={124} y={90} mood={mood} blink={blink} r={11} />
      <Mouth y={118} mood={mood} />
      {/* baguette */}
      <Path d="M40 176 L132 128 C140 124 146 132 138 138 L48 186 C40 190 34 180 40 176Z" fill="#E9A84F" stroke="#C9832F" strokeWidth={2} />
      <Path d="M62 166 l8 2 M80 156 l8 2 M98 146 l8 2 M116 136 l8 2" stroke="#C9832F" strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

/** Plume, the pigeon who looks after the station. */
export function Plume({ size, mood, blink }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <IrisGradient />
        <RadialGradient id="pfur" cx="45%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#C9CCE8" />
          <Stop offset="1" stopColor="#9196C4" />
        </RadialGradient>
        <LinearGradient id="neck" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#7ED6B6" />
          <Stop offset="1" stopColor="#9C7CE8" />
        </LinearGradient>
      </Defs>
      <Shadow rx={48} />
      <Path d="M86 176 v10 M114 176 v10 M78 186 h16 M106 186 h16" stroke="#F08A7E" strokeWidth={5} strokeLinecap="round" />
      <Path d="M100 40 C146 40 162 80 160 116 C158 156 134 180 100 180 C66 180 42 156 40 116 C38 80 54 40 100 40Z" fill="url(#pfur)" stroke="#8187B8" strokeWidth={2} />
      <Path d="M52 128 C64 120 136 120 148 128 C144 140 56 140 52 128Z" fill="url(#neck)" opacity={0.85} />
      <Ellipse cx={100} cy={152} rx={30} ry={22} fill="#E3E5F6" />
      <Path d="M42 120 C24 130 26 156 44 164 C52 150 52 134 42 120Z" fill="#8187B8" />
      <Path d="M158 120 C176 130 174 156 156 164 C148 150 148 134 158 120Z" fill="#8187B8" />
      {/* station cap */}
      <Path d="M62 56 C70 34 130 34 138 56 L136 64 H64Z" fill="#26346E" />
      <Path d="M58 64 H142 C144 70 140 72 134 72 H66 C60 72 56 70 58 64Z" fill="#1B2552" />
      <Circle cx={100} cy={50} r={5} fill="#FFC94D" />
      <Path d="M92 104 L100 118 L108 104 Q100 98 92 104Z" fill="#F7B044" />
      <Blush x1={66} x2={134} y={110} />
      <G>
        <Eyes x1={76} x2={124} y={92} mood={mood} blink={blink} r={11} />
      </G>
    </Svg>
  );
}

/** Capucine, the rabbit who runs the clothes shop. */
export function Capucine({ size, mood, blink }: Props) {
  const ink = '#7A4E5A';
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <IrisGradient />
        <RadialGradient id="rfur" cx="45%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#EDE6F0" />
        </RadialGradient>
      </Defs>
      <Shadow rx={48} />
      <Path d="M70 70 C58 30 62 4 74 4 C86 4 90 34 88 62Z" fill="url(#rfur)" stroke="#D9CCE0" strokeWidth={2.5} />
      <Path d="M74 60 C68 34 70 16 75 16 C80 16 82 36 81 58Z" fill="#FFC2D1" />
      <Path d="M130 70 C142 30 138 4 126 4 C114 4 110 34 112 62Z" fill="url(#rfur)" stroke="#D9CCE0" strokeWidth={2.5} />
      <Path d="M126 60 C132 34 130 16 125 16 C120 16 118 36 119 58Z" fill="#FFC2D1" />
      <Path d="M60 180 C56 142 74 124 100 124 C126 124 144 142 140 180Z" fill="#F7A8B8" />
      <Path d="M84 128 L100 146 L116 128" fill="#FFFFFF" />
      <Path d="M100 56 C138 56 156 78 156 104 C156 130 132 144 100 144 C68 144 44 130 44 104 C44 78 62 56 100 56Z" fill="url(#rfur)" stroke="#D9CCE0" strokeWidth={2.5} />
      <Path d="M118 60 l14 -10 l4 14 Z M118 60 l-2 -16 l14 6Z" fill="#E8546E" />
      <Circle cx={121} cy={58} r={4} fill="#C23E59" />
      <Blush x1={64} x2={136} y={116} />
      <Path d="M95 110 Q100 106 105 110 Q102 115 100 115 Q98 115 95 110Z" fill="#FF8FA6" />
      <Eyes x1={78} x2={122} y={98} mood={mood} blink={blink} r={11} />
      {mood === 'happy' || mood === 'cheer' ? (
        <Path d="M92 119 Q96 124 100 119 Q104 124 108 119" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />
      ) : mood === 'sad' ? (
        <Path d="M92 124 Q100 117 108 124" stroke={ink} strokeWidth={3} fill="none" strokeLinecap="round" />
      ) : (
        <Path d="M94 121 h12" stroke={ink} strokeWidth={3} strokeLinecap="round" />
      )}
      {/* shopping bag */}
      <Path d="M120 150 h26 l-4 24 h-18Z" fill="#FFFFFF" stroke="#D9CCE0" strokeWidth={2} />
      <Path d="M126 150 q7 -10 14 0" stroke="#D9CCE0" strokeWidth={2.5} fill="none" />
      <Ellipse cx={118} cy={162} rx={8} ry={8} fill="#FFFFFF" stroke="#D9CCE0" strokeWidth={2} />
    </Svg>
  );
}

/** Olive, the owl in round glasses who works at the bank and the doctor's. */
export function Olive({ size, mood, blink }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <IrisGradient />
        <RadialGradient id="ofur" cx="45%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#9BD3B5" />
          <Stop offset="1" stopColor="#5FA884" />
        </RadialGradient>
      </Defs>
      <Shadow rx={50} />
      <Path d="M86 178 v8 M114 178 v8" stroke="#F2A31B" strokeWidth={5} strokeLinecap="round" />
      <Path d="M48 54 L62 30 L76 50Z M152 54 L138 30 L124 50Z" fill="#5FA884" />
      <Path d="M100 40 C146 40 164 74 162 112 C160 154 134 180 100 180 C66 180 40 154 38 112 C36 74 54 40 100 40Z" fill="url(#ofur)" stroke="#4E8F6F" strokeWidth={2} />
      <Ellipse cx={100} cy={146} rx={34} ry={30} fill="#E9F6EE" />
      <Path d="M84 138 q4 4 8 0 M96 148 q4 4 8 0 M108 138 q4 4 8 0 M90 158 q4 4 8 0 M102 158 q4 4 8 0" stroke="#9BD3B5" strokeWidth={2.5} fill="none" strokeLinecap="round" />
      <Circle cx={76} cy={90} r={22} fill="#FFFFFF" />
      <Circle cx={124} cy={90} r={22} fill="#FFFFFF" />
      <Path d="M40 112 C24 124 26 150 44 160 C52 144 52 128 40 112Z M160 112 C176 124 174 150 156 160 C148 144 148 128 160 112Z" fill="#4E8F6F" />
      <Eyes x1={76} x2={124} y={90} mood={mood} blink={blink} r={12} />
      {mood !== 'cheer' && (
        <G stroke="#2A2F3A" strokeWidth={3} fill="none">
          <Circle cx={76} cy={90} r={23} />
          <Circle cx={124} cy={90} r={23} />
          <Path d="M99 90 h2" />
        </G>
      )}
      <Path d="M93 108 L100 120 L107 108 Q100 103 93 108Z" fill="#F7B044" />
      <Ellipse cx={58} cy={116} rx={8} ry={5} fill="#FF9FB3" opacity={0.5} />
      <Ellipse cx={142} cy={116} rx={8} ry={5} fill="#FF9FB3" opacity={0.5} />
    </Svg>
  );
}
