import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { ICON_SHAPES } from '../content/iconShapes';
import WORD_ICONS from '../../content/fr/word-icons.json';
import { fonts } from '../theme';

const ICONS = WORD_ICONS as Record<string, string>;

/** True when a word has a picture; words without one (le, du, mon…) show the place's neighbour instead. */
export function hasWordIcon(wordId: string): boolean {
  return ICONS[wordId] !== undefined;
}

/**
 * The picture for a word: an outline icon (Tabler / Lucide) drawn in the place's ink on a soft round
 * backdrop; numbers as numerals, colours as swatches, days and months on a little calendar.
 */
export function WordIcon({ wordId, size, ink, backdrop }: { wordId: string; size: number; ink: string; backdrop: string }) {
  const key = ICONS[wordId];
  if (!key) return null;
  let art;
  if (key.startsWith('num:')) {
    const n = key.slice(4);
    art = (
      <SvgText x={50} y={66} fontSize={n.length > 3 ? 30 : n.length > 2 ? 37 : n.length > 1 ? 46 : 52} fontFamily={fonts.title} fontWeight="600" fill={ink} textAnchor="middle">{n}</SvgText>
    );
  } else if (key.startsWith('sw:')) {
    art = <Circle cx={50} cy={50} r={26} fill={key.slice(3)} stroke={ink} strokeWidth={2.5} />;
  } else if (key.startsWith('cal:')) {
    const label = key.slice(4);
    art = (
      <G>
        <Rect x={24} y={26} width={52} height={50} rx={9} fill={backdrop} stroke={ink} strokeWidth={3} />
        <Path d="M24 40 h52" stroke={ink} strokeWidth={3} />
        <Path d="M36 20 v12 M64 20 v12" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />
        <SvgText x={50} y={66} fontSize={label.length > 3 ? 14 : 17} fontFamily={fonts.title} fontWeight="600" fill={ink} textAnchor="middle">{label}</SvgText>
      </G>
    );
  } else {
    const shapes = ICON_SHAPES[key] ?? [];
    // The 24-unit icon, scaled into the middle of the 100-unit picture.
    art = (
      <G transform="translate(22 22) scale(2.333)" stroke={ink} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" fill="none">
        {shapes.map((s, i) => (s[0] === 'p' ? <Path key={i} d={s[1]} />
          : s[0] === 'c' ? <Circle key={i} cx={s[1]} cy={s[2]} r={s[3]} />
            : <Rect key={i} x={s[1]} y={s[2]} width={s[3]} height={s[4]} rx={s[5]} />))}
      </G>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>
      <Circle cx={50} cy={50} r={46} fill={backdrop} />
      {art}
    </Svg>
  );
}
