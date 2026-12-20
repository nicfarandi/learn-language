import { StyleSheet, Text, View } from 'react-native';
import { heatLevel, type HeatDay } from '../../utils/flashcards';
import { fonts, spacing, sz, typography, usePalette, useStyles, type Palette } from '../../theme';

const CELL = sz(11);
const GAP = sz(3);

/** Review days as a grid: one column per week, Monday at the top; darker means more answers that day. */
export function Heatmap({ weeks }: { weeks: readonly HeatDay[][] }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const days = weeks.flat().filter((d): d is NonNullable<HeatDay> => d !== null);
  const most = Math.max(0, ...days.map((d) => d.count));
  const active = days.filter((d) => d.count > 0).length;
  const shade = (level: number) =>
    level === 0 ? { backgroundColor: p.sunken } : level === 1 ? { backgroundColor: p.primaryMuted } : { backgroundColor: p.primary, opacity: 0.25 + level * 0.1875 };
  return (
    <View accessible accessibilityLabel={`You studied on ${active} of the last ${days.length} days`} style={s.wrap}>
      <View style={s.grid}>
        {weeks.map((week, w) => (
          <View key={w} style={s.column}>
            {week.map((d, i) => (
              <View key={i} style={[s.cell, d ? shade(heatLevel(d.count, most)) : null]} />
            ))}
          </View>
        ))}
      </View>
      <View style={s.legend}>
        <Text style={s.label}>Less</Text>
        {[0, 1, 2, 3, 4].map((l) => <View key={l} style={[s.cell, shade(l)]} />)}
        <Text style={s.label}>More</Text>
      </View>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.sm },
    grid: { flexDirection: 'row', gap: GAP },
    column: { gap: GAP },
    cell: { width: CELL, height: CELL, borderRadius: sz(3) },
    legend: { flexDirection: 'row', alignItems: 'center', gap: GAP, alignSelf: 'flex-end' },
    label: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted, marginHorizontal: spacing.xs },
  });
