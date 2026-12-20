import { StyleSheet, Text, View } from 'react-native';
import { fonts, spacing, sz, typography, usePalette, useStyles, type Palette } from '../../theme';

/** Cards due on each of the coming days, as a row of bars; today first. */
export function ForecastBars({ counts }: { counts: readonly number[] }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const most = Math.max(1, ...counts);
  const total = counts.reduce((a, b) => a + b, 0);
  const week = counts.slice(0, 7).reduce((a, b) => a + b, 0);
  return (
    <View
      accessible
      accessibilityLabel={`${counts[0] ?? 0} due today, ${week} in the next 7 days, ${total} in the next ${counts.length} days`}
    >
      <Text style={s.most}>{most}</Text>
      <View style={s.chart}>
        {counts.map((n, i) => (
          <View key={i} style={s.slot}>
            <View
              style={[
                s.bar,
                { height: n === 0 ? 2 : `${Math.max(4, (n / most) * 100)}%`, backgroundColor: n === 0 ? p.border : i === 0 ? p.goal : p.primary },
              ]}
            />
          </View>
        ))}
      </View>
      <View style={s.axis}>
        <Text style={s.tick}>Today</Text>
        <Text style={s.tick}>+1 wk</Text>
        <Text style={s.tick}>+2 wk</Text>
        <Text style={s.tick}>+3 wk</Text>
        <Text style={s.tick}>+{counts.length - 1} days</Text>
      </View>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    most: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    chart: { flexDirection: 'row', alignItems: 'flex-end', height: sz(110), gap: sz(2), borderBottomWidth: 1, borderBottomColor: p.border },
    slot: { flex: 1, height: '100%', justifyContent: 'flex-end' },
    bar: { borderTopLeftRadius: sz(3), borderTopRightRadius: sz(3) },
    axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.xs },
    tick: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
  });
