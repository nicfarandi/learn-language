import Svg, { Circle, Path, Rect } from 'react-native-svg';

type P = { size: number; color: string };

/** Hand-made icons for this app: simple, rounded, filled shapes that match the chunky buttons. */
export function SpeakerIcon({ size, color, waves = 2 }: P & { waves?: 0 | 1 | 2 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3 9.5a1.5 1.5 0 0 1 1.5-1.5H7l4.2-3.6c.8-.7 2-.1 2 .9v13.4c0 1-1.2 1.6-2 .9L7 16H4.5A1.5 1.5 0 0 1 3 14.5v-5Z" fill={color} />
      {waves >= 1 && <Path d="M16 9.2a4 4 0 0 1 0 5.6" stroke={color} strokeWidth={2.2} strokeLinecap="round" fill="none" />}
      {waves >= 2 && <Path d="M18.6 6.6a7.6 7.6 0 0 1 0 10.8" stroke={color} strokeWidth={2.2} strokeLinecap="round" fill="none" />}
    </Svg>
  );
}

export function TurtleIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 15c0-4 3.6-7 8-7s8 3 8 7H4Z" fill={color} />
      <Circle cx={21} cy={13} r={2} fill={color} />
      <Rect x={6} y={15} width={3} height={3.5} rx={1.4} fill={color} />
      <Rect x={15} y={15} width={3} height={3.5} rx={1.4} fill={color} />
    </Svg>
  );
}

export function FlameIcon({ size, color, inner = '#FFE08A' }: P & { inner?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2.5c.6 3.2 5.5 5.6 5.5 11a5.5 5.5 0 0 1-11 0c0-2.4 1.1-4 2.3-5.2.3 1.6 1 2.6 1.9 3C10 8 11 5 12 2.5Z" fill={color} />
      <Path d="M12 12c.4 1.6 2.6 2.6 2.6 4.6a2.6 2.6 0 0 1-5.2 0c0-1.4.9-2.4 2.6-4.6Z" fill={inner} />
    </Svg>
  );
}

export function StarIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2.8c.4 0 .8.2 1 .6l2.3 4.6 5 .8c.9.1 1.3 1.2.6 1.9l-3.6 3.6.8 5c.2.9-.8 1.6-1.6 1.2L12 18.1l-4.5 2.4c-.8.4-1.8-.3-1.6-1.2l.8-5-3.6-3.6c-.7-.7-.3-1.8.6-1.9l5-.8L11 3.4c.2-.4.6-.6 1-.6Z"
        fill={color}
      />
    </Svg>
  );
}

export function CheckIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5 12.5 10 17.5 19 7" stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function CloseIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 6l12 12M18 6 6 18" stroke={color} strokeWidth={3} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function LockIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      <Rect x={5} y={10} width={14} height={11} rx={3} fill={color} />
    </Svg>
  );
}

export function CrownIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5-1.8 10H5.3l-1.8-10Z" fill={color} strokeLinejoin="round" />
    </Svg>
  );
}

export function BookIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3 5.5C3 4.7 3.7 4 4.5 4H9c1.7 0 3 1.3 3 3v13c0-1.1-.9-2-2-2H4.5c-.8 0-1.5-.7-1.5-1.5v-11Z" fill={color} />
      <Path d="M21 5.5c0-.8-.7-1.5-1.5-1.5H15c-1.7 0-3 1.3-3 3v13c0-1.1.9-2 2-2h5.5c.8 0 1.5-.7 1.5-1.5v-11Z" fill={color} opacity={0.75} />
    </Svg>
  );
}

export function GearIcon({ size, color, hole }: P & { hole: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M10.3 2.6h3.4l.5 2.6 1.6.9 2.5-.9 1.7 2.9-2 1.8v1.9l2 1.8-1.7 2.9-2.5-.9-1.6.9-.5 2.6h-3.4l-.5-2.6-1.6-.9-2.5.9-1.7-2.9 2-1.8v-1.9l-2-1.8 1.7-2.9 2.5.9 1.6-.9.5-2.6Z"
        fill={color}
      />
      <Circle cx={12} cy={12} r={3.2} fill={hole} />
    </Svg>
  );
}

export function DumbbellIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={2} y={8} width={4} height={8} rx={1.5} fill={color} />
      <Rect x={18} y={8} width={4} height={8} rx={1.5} fill={color} />
      <Rect x={5} y={6} width={3.5} height={12} rx={1.5} fill={color} />
      <Rect x={15.5} y={6} width={3.5} height={12} rx={1.5} fill={color} />
      <Rect x={8} y={10.8} width={8} height={2.4} rx={1} fill={color} />
    </Svg>
  );
}

export function MicIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={9} y={3} width={6} height={11} rx={3} fill={color} />
      <Path d="M6 11a6 6 0 0 0 12 0M12 17v3.5M9 20.5h6" stroke={color} strokeWidth={2} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function HomeIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M3.5 11 12 4l8.5 7v8a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-6v6H5A1.5 1.5 0 0 1 3.5 19v-8Z" fill={color} />
    </Svg>
  );
}

export function PawIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 12c3 0 5.5 3 5.5 5.2 0 1.8-1.6 2.6-3 2.2-1-.3-1.6-.6-2.5-.6s-1.5.3-2.5.6c-1.4.4-3-.4-3-2.2C6.5 15 9 12 12 12Z" fill={color} />
      <Circle cx={6} cy={10} r={2.2} fill={color} />
      <Circle cx={9.5} cy={6} r={2.3} fill={color} />
      <Circle cx={14.5} cy={6} r={2.3} fill={color} />
      <Circle cx={18} cy={10} r={2.2} fill={color} />
    </Svg>
  );
}

export function ChevronIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M9 5l7 7-7 7" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** Headphones; `off` adds a slash, for "listening is off". */
export function HeadphonesIcon({ size, color, off }: P & { off?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 15v-3a8 8 0 0 1 16 0v3" stroke={color} strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Rect x={3} y={13} width={5} height={8} rx={2} fill={color} />
      <Rect x={16} y={13} width={5} height={8} rx={2} fill={color} />
      {off && <Path d="M3 3l18 18" stroke={color} strokeWidth={2.4} strokeLinecap="round" />}
    </Svg>
  );
}

/** Two stacked flashcards, for the Cards tab. */
export function CardsIcon({ size, color }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect x={7} y={3} width={14} height={17} rx={2.5} fill={color} opacity={0.45} />
      <Rect x={3} y={5.5} width={14} height={16} rx={2.5} fill={color} />
    </Svg>
  );
}
