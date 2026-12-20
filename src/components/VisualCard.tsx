import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Visual } from '../content/types';
import { sayFrench } from '../services/audio';
import { cardShadow, fonts, radius, spacing, sz, typography, usePalette, useStyles, type Palette } from '../theme';
import { RichText } from './RichText';

/** A picture of an idea: a timeline, a table, a scale from one end to the other, or a bar chart. */
export function VisualCard({ visual }: { visual: Visual }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.wrap}>
      <Text style={s.kind}>Picture it</Text>
      <Text style={s.title} accessibilityRole="header">{visual.title}</Text>
      <View style={s.card}>
        {visual.kind === 'timeline' && <Timeline points={visual.points} />}
        {visual.kind === 'table' && <Table head={visual.head} rows={visual.rows} />}
        {visual.kind === 'scale' && <Scale from={visual.from} to={visual.to} items={visual.items} />}
        {visual.kind === 'bars' && <Bars items={visual.items} unit={visual.unit} />}
      </View>
      {visual.caption && <RichText text={visual.caption} style={s.caption} />}
    </View>
  );
}

function Timeline({ points }: { points: { label: string; fr: string; en: string }[] }) {
  const s = useStyles(makeStyles);
  return (
    <View>
      {points.map((pt, i) => (
        <Pressable key={i} onPress={() => sayFrench(pt.fr)} accessibilityRole="button" accessibilityLabel={`${pt.label}: ${pt.fr}. ${pt.en}`} style={s.point}>
          <View style={s.rail}>
            <View style={[s.track, i === 0 && s.trackStart, i === points.length - 1 && s.trackEnd]} />
            <View style={s.dot} />
          </View>
          <View style={s.flex}>
            <Text style={s.label}>{pt.label}</Text>
            <Text style={s.fr}>{pt.fr}</Text>
            <Text style={s.en}>{pt.en}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  const s = useStyles(makeStyles);
  // Wide tables scroll sideways instead of squashing their columns.
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View>
        <View style={[s.tr, s.thead]}>
          {head.map((h, i) => <Text key={i} style={[s.td, s.th]}>{h}</Text>)}
        </View>
        {rows.map((r, i) => (
          <View key={i} style={[s.tr, i % 2 === 1 && s.zebra]}>
            {r.map((c, j) => <Text key={j} style={[s.td, j === 0 && s.tdFirst]}>{c}</Text>)}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function Scale({ from, to, items }: { from: string; to: string; items: { fr: string; en: string }[] }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <View style={s.scale}>
      <View style={s.scaleEnds}>
        <Text style={s.label}>{from}</Text>
        <Text style={s.label}>{to}</Text>
      </View>
      <View style={[s.gradient, { backgroundColor: p.primaryMuted }]}>
        <View style={[s.gradientFill, { backgroundColor: p.primary }]} />
      </View>
      {items.map((it, i) => (
        <Pressable key={i} onPress={() => sayFrench(it.fr)} accessibilityRole="button" accessibilityLabel={`${it.fr}: ${it.en}`}
          style={[s.step, { marginLeft: `${(i / Math.max(1, items.length - 1)) * 45}%` }]}>
          <Text style={s.fr}>{it.fr}</Text>
          <Text style={s.en}>{it.en}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Bars({ items, unit }: { items: { label: string; value: number }[]; unit?: string }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const most = Math.max(1, ...items.map((i) => i.value));
  return (
    <View style={s.bars}>
      {items.map((it, i) => (
        <View key={i} style={s.bar} accessible accessibilityLabel={`${it.label}: ${it.value}${unit ? ` ${unit}` : ''}`}>
          <Text style={s.barLabel}>{it.label}</Text>
          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${(it.value / most) * 100}%`, backgroundColor: p.primary }]} />
          </View>
          <Text style={s.barValue}>{it.value}{unit ? ` ${unit}` : ''}</Text>
        </View>
      ))}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.sm },
    kind: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary, textTransform: 'uppercase', letterSpacing: 1 },
    title: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, ...cardShadow(p) },
    caption: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, lineHeight: typography.body * 1.4 },
    flex: { flex: 1, paddingBottom: spacing.md },
    point: { flexDirection: 'row', gap: spacing.md },
    rail: { width: sz(20), alignItems: 'center' },
    track: { position: 'absolute', top: 0, bottom: 0, width: 3, backgroundColor: p.primaryMuted },
    trackStart: { top: sz(8) },
    trackEnd: { bottom: undefined, height: sz(8) },
    dot: { width: sz(16), height: sz(16), borderRadius: 999, backgroundColor: p.primary, marginTop: sz(2) },
    label: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    en: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    tr: { flexDirection: 'row' },
    thead: { borderBottomWidth: 2, borderBottomColor: p.border },
    zebra: { backgroundColor: p.sunken },
    td: { minWidth: sz(96), maxWidth: sz(180), padding: spacing.sm, fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    tdFirst: { fontFamily: fonts.bold },
    th: { fontFamily: fonts.bold, color: p.primary },
    scale: { gap: spacing.sm },
    scaleEnds: { flexDirection: 'row', justifyContent: 'space-between' },
    gradient: { height: sz(10), borderRadius: 999, overflow: 'hidden' },
    gradientFill: { width: '100%', height: '100%', opacity: 0.6, borderRadius: 999 },
    step: { paddingVertical: spacing.xs },
    bars: { gap: spacing.md },
    bar: { gap: 4 },
    barLabel: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    barTrack: { height: sz(14), borderRadius: 999, backgroundColor: p.sunken, overflow: 'hidden' },
    barFill: { height: '100%', borderRadius: 999 },
    barValue: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
  });
