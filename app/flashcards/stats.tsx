import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ForecastBars } from '../../src/components/cards/ForecastBars';
import { Heatmap } from '../../src/components/cards/Heatmap';
import { loadDeck } from '../../src/components/cards/loadDeck';
import { CloseIcon } from '../../src/components/Icons';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { getReviewStats } from '../../src/services/flashcards';
import { dueForecast, heatmapWeeks, isNew, summarise, type HeatDay } from '../../src/utils/flashcards';
import { addDays } from '../../src/utils/srs';
import { dayKey } from '../../src/utils/streak';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

/** Weeks shown in the heatmap. */
const WEEKS = 20;

type Data = {
  today: number; retention: number | null; retentionOf: number; dueToday: number; studied: number; total: number;
  forecast: number[]; weeks: HeatDay[][]; activeDays: number;
};
const EMPTY: Data = {
  today: 0, retention: null, retentionOf: 0, dueToday: 0, studied: 0, total: 0, forecast: Array(30).fill(0), weeks: [], activeDays: 0,
};

async function loadStats(): Promise<Data> {
  const now = new Date();
  const today = dayKey(now);
  const [{ deck, states }, stats] = await Promise.all([loadDeck(), getReviewStats(now, WEEKS * 7)]);
  const summary = summarise(deck, states, today, addDays(today, 1));
  return {
    today: stats.today,
    retention: stats.retention,
    retentionOf: stats.retentionOf,
    dueToday: summary.dueToday,
    studied: deck.filter((c) => !isNew(states[c.id])).length,
    total: deck.length,
    forecast: dueForecast(deck, states, today, 30),
    weeks: heatmapWeeks(stats.perDay, today, WEEKS),
    activeDays: Object.values(stats.perDay).filter((n) => n > 0).length,
  };
}

/** Flashcard stats: today's answers, how much you remember, what's coming due, and the days you studied. */
export default function Stats() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const { data } = useFocusQuery<Data>(loadStats, EMPTY);
  const tiles: { label: string; value: string }[] = [
    { label: 'Answers today', value: String(data.today) },
    { label: 'Remembered, 30 days', value: data.retention == null ? '–' : `${Math.round(data.retention * 100)}%` },
    { label: 'Due today', value: String(data.dueToday) },
    { label: 'Cards studied', value: `${data.studied} of ${data.total}` },
  ];

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.titleRow}>
          <Pressable3D onPress={() => router.back()} face={p.background} edgeColor={p.background} depth={0} radius={999}
            accessibilityLabel="Back" faceStyle={s.close}>
            <CloseIcon size={sz(24)} color={p.textMuted} />
          </Pressable3D>
          <Text style={s.title} accessibilityRole="header">Card stats</Text>
        </View>

        <View style={s.tiles}>
          {tiles.map((t) => (
            <View key={t.label} style={s.tile} accessible accessibilityLabel={`${t.label}: ${t.value}`}>
              <Text style={s.value}>{t.value}</Text>
              <Text style={s.tileLabel}>{t.label}</Text>
            </View>
          ))}
        </View>
        <Text style={s.muted}>
          {data.retention == null
            ? 'Your share of remembered cards shows once cards come back for review.'
            : `Out of ${data.retentionOf} review ${data.retentionOf === 1 ? 'answer' : 'answers'} in the last 30 days, the share that wasn’t Again. Around 85–90% is a healthy pace.`}
        </Text>

        <Text style={s.section} accessibilityRole="header">Coming due</Text>
        <View style={s.panel}>
          <ForecastBars counts={data.forecast} />
        </View>

        <Text style={s.section} accessibilityRole="header">Days you studied</Text>
        <View style={s.panel}>
          <Text style={s.muted}>
            {data.activeDays} {data.activeDays === 1 ? 'day' : 'days'} in the last {WEEKS} weeks. Every day counts, and a missed one undoes nothing.
          </Text>
          {data.weeks.length > 0 && <Heatmap weeks={data.weeks} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    close: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    tile: { flexBasis: '48%', flexGrow: 1, backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.md, gap: spacing.xs, ...cardShadow(p) },
    value: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    tileLabel: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    section: { fontSize: typography.large + 1, fontFamily: fonts.title, color: p.text, marginTop: spacing.md },
    panel: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, ...cardShadow(p) },
  });
