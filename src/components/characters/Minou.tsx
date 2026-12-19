import Svg, { Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';
import type { Mood } from './moods';
import { Eyes, IrisGradient, Shadow } from './parts';

const LINE = '#EBCBAA';

/** Minou, the learner's companion: a round calico kitten in a blue scarf. Drawn for this app. */
export function Minou({ size, mood, blink }: { size: number; mood: Mood; blink: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Defs>
        <IrisGradient />
        <RadialGradient id="fur" cx="45%" cy="35%" r="70%">
          <Stop offset="0" stopColor="#FFFBF5" />
          <Stop offset="0.7" stopColor="#FFEBD6" />
          <Stop offset="1" stopColor="#F6D3B0" />
        </RadialGradient>
        <LinearGradient id="ginger" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFB46B" />
          <Stop offset="1" stopColor="#F28C38" />
        </LinearGradient>
        <LinearGradient id="scarf" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#4C6FFF" />
          <Stop offset="1" stopColor="#3552D9" />
        </LinearGradient>
      </Defs>
      <Shadow rx={52} />
      {/* tail */}
      <Path d="M138 160 C176 160 182 122 166 108" stroke="url(#ginger)" strokeWidth={15} fill="none" strokeLinecap="round" />
      <Path d="M170 116 C168 111 166 109 164 107" stroke="#FFF4E6" strokeWidth={15} fill="none" strokeLinecap="round" />
      {/* body */}
      <Path d="M58 150 C58 118 76 104 100 104 C124 104 142 118 142 150 C142 172 126 184 100 184 C74 184 58 172 58 150Z" fill="url(#fur)" stroke={LINE} strokeWidth={2.5} />
      <Ellipse cx={100} cy={156} rx={24} ry={20} fill="#FFFFFF" opacity={0.75} />
      <Ellipse cx={80} cy={182} rx={14} ry={8} fill="#FFF7EE" />
      <Ellipse cx={120} cy={182} rx={14} ry={8} fill="#FFF7EE" />
      <Path d="M76 181v3M82 181v3M116 181v3M122 181v3" stroke="#E8C4A0" strokeWidth={2} strokeLinecap="round" />
      {/* ears */}
      <Path d="M44 62 C40 34 48 20 56 18 C66 18 78 36 84 50Z" fill="url(#ginger)" />
      <Path d="M52 54 C50 38 54 29 58 28 C63 29 70 40 74 48Z" fill="#FFB8C6" />
      <Path d="M156 62 C160 34 152 20 144 18 C134 18 122 36 116 50Z" fill="#FFF1E2" />
      <Path d="M148 54 C150 38 146 29 142 28 C137 29 130 40 126 48Z" fill="#FFB8C6" />
      {/* head */}
      <Path d="M100 34 C146 34 170 58 170 88 C170 118 142 134 100 134 C58 134 30 118 30 88 C30 58 54 34 100 34Z" fill="url(#fur)" stroke={LINE} strokeWidth={2.5} />
      <Path d="M40 70 C46 48 70 38 88 42 C84 56 76 64 72 80 C66 96 50 100 38 94 C34 86 36 78 40 70Z" fill="url(#ginger)" opacity={0.95} />
      <Path d="M100 38 v12 M90 40 l2 10 M110 40 l-2 10" stroke="#F4A259" strokeWidth={4.5} strokeLinecap="round" />
      <Ellipse cx={56} cy={104} rx={11} ry={7} fill="#FF9FB3" opacity={0.55} />
      <Ellipse cx={144} cy={104} rx={11} ry={7} fill="#FF9FB3" opacity={0.55} />
      <Eyes x1={70} x2={130} y={88} mood={mood} blink={blink} />
      {/* nose and mouth */}
      <Path d="M94 101 Q100 97 106 101 Q103 107 100 108 Q97 107 94 101Z" fill="#FF8FA6" />
      {(mood === 'happy' || mood === 'cheer') && (
        <Path d="M88 110 Q94 118 100 110 Q106 118 112 110" stroke="#7A4E3A" strokeWidth={3} fill="none" strokeLinecap="round" />
      )}
      {mood === 'cheer' && <Path d="M93 113 Q100 126 107 113 Q100 117 93 113Z" fill="#E8546E" />}
      {mood === 'sad' && <Path d="M90 117 Q100 109 110 117" stroke="#7A4E3A" strokeWidth={3} fill="none" strokeLinecap="round" />}
      {mood === 'think' && <Path d="M93 114 Q100 112 108 115" stroke="#7A4E3A" strokeWidth={3} fill="none" strokeLinecap="round" />}
      {mood === 'sleepy' && <Ellipse cx={100} cy={115} rx={3.5} ry={4.5} fill="#7A4E3A" />}
      <Path d="M38 100 L18 96 M38 106 L20 110 M162 100 L182 96 M162 106 L180 110" stroke="#D9B79A" strokeWidth={2.2} strokeLinecap="round" />
      {/* scarf */}
      <Path d="M62 128 C80 140 120 140 138 128 C140 134 140 138 138 142 C120 152 80 152 62 142 C60 138 60 133 62 128Z" fill="url(#scarf)" />
      <Path d="M116 142 l10 26 l-14 -3 l-6 -22Z" fill="url(#scarf)" />
      <Path d="M70 136 h6 M88 140 h6 M106 140 h6 M124 136 h6" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      {/* paws */}
      {mood === 'cheer' ? (
        <G>
          <Path d="M66 140 L48 120 M134 140 L152 120" stroke="#FFEBD6" strokeWidth={16} strokeLinecap="round" />
          <Ellipse cx={48} cy={118} rx={12} ry={14} fill="#FFF7EE" transform="rotate(-25 48 118)" />
          <Ellipse cx={152} cy={118} rx={12} ry={14} fill="#FFF7EE" transform="rotate(25 152 118)" />
        </G>
      ) : mood === 'think' ? (
        <G>
          <Ellipse cx={114} cy={126} rx={11} ry={10} fill="#FFF7EE" />
          <Ellipse cx={78} cy={164} rx={12} ry={10} fill="#FFF7EE" />
        </G>
      ) : (
        <G>
          <Ellipse cx={82} cy={164} rx={12} ry={10} fill="#FFF7EE" />
          <Ellipse cx={118} cy={164} rx={12} ry={10} fill="#FFF7EE" />
          <Path d="M78 167v3M86 167v3M114 167v3M122 167v3" stroke="#E8C4A0" strokeWidth={2} strokeLinecap="round" />
        </G>
      )}
      {mood === 'sleepy' && (
        <G>
          <SvgText x={156} y={40} fontSize={22} fontWeight="bold" fill="#8C9BC4">z</SvgText>
          <SvgText x={170} y={24} fontSize={16} fontWeight="bold" fill="#8C9BC4">z</SvgText>
        </G>
      )}
    </Svg>
  );
}
