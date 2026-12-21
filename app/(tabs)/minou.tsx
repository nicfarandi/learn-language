import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LESSONS, UNITS } from '../../content/fr';
import { placeOf } from '../../src/content/places';
import { Button } from '../../src/components/Button';
import { Character } from '../../src/components/characters/Character';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { CheckIcon } from '../../src/components/Icons';
import { shareText } from '../../src/components/Postcard';
import { postcardMessage, weekMessage } from '../../src/utils/share';
import { getActivity, getPracticeDays, type Activity } from '../../src/services/activity';
import { STREAK_POSTCARDS, longestStreak, weekStrip, type WeekDay } from '../../src/utils/streak';
import { getAllProgress, type LessonProgress } from '../../src/services/progress';
import { cardShadow, fonts, radius, spacing, sz, typography, usePalette, useStyles, type Palette } from '../../src/theme';

type Data = { progress: Record<string, LessonProgress>; activity: Activity; week: WeekDay[]; best: number };
const EMPTY: Data = {
  progress: {}, week: [], best: 0,
  activity: { streak: 0, totalXp: 0, todayXp: 0, practisedToday: false, todayMinutes: 0, totalMinutes: 0 },
};
const STREAK_CARDS: Record<(typeof STREAK_POSTCARDS)[number], { fr: string; en: string }> = {
  7: { fr: 'Une semaine', en: 'A week of walks' },
  30: { fr: 'Un mois', en: 'A month of walks' },
  100: { fr: 'Cent jours', en: 'A hundred days' },
};

/** Minou's corner: how the walk is going (gently), the postcard collection, settings. */
export default function MinouTab() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const load = useCallback(async () => {
    const days = await getPracticeDays();
    return { progress: await getAllProgress(), activity: await getActivity(), week: weekStrip(days, new Date()), best: longestStreak(days) };
  }, []);
  const { data } = useFocusQuery<Data>(load, EMPTY);
  const { progress, activity } = data;
  const words = LESSONS.filter((l) => progress[l.lesson.id]).reduce((n, l) => n + l.lesson.words.length, 0);
  const complete = UNITS.filter((u) => u.lessons.every((l) => progress[l.id]));
  const line = activity.practisedToday
    ? 'Merci ! That was a lovely walk today.'
    : activity.streak > 0 ? 'A little walk today? Five minutes is plenty.' : 'Shall we go for a walk? Five minutes is plenty.';

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.hero}>
          <Character who="minou" mood={activity.practisedToday ? 'happy' : 'sleepy'} size={sz(170)} />
          <Text style={s.title} accessibilityRole="header">Minou</Text>
          <Text style={s.line}>{line}</Text>
        </View>
        <View style={s.stats}>
          <Stat value={activity.streak} label={activity.streak === 1 ? 'day in a row' : 'days in a row'} />
          <Stat value={activity.totalMinutes} label="minutes" />
          <Stat value={words} label="words" />
        </View>
        <View style={s.week} accessible accessibilityLabel={`This week: ${data.week.filter((d) => d.state === 'done').length} days with practice`}>
          {data.week.map((d) => (
            <View key={d.key} style={s.weekDay}>
              <View style={[s.weekDot,
                d.state === 'done' && { backgroundColor: p.success, borderColor: p.success },
                d.state === 'today' && { borderColor: p.primary },
                d.state === 'rest' && s.weekRest,
                (d.state === 'missed' || d.state === 'later') && s.faded]}>
                {d.state === 'done' && <CheckIcon size={sz(14)} color={p.onSolid} />}
                {d.state === 'rest' && <Text style={s.restText}>rest</Text>}
              </View>
              <Text style={[s.small, d.state === 'today' && { color: p.primary }]}>{d.label}</Text>
            </View>
          ))}
        </View>
        <Text style={s.muted}>One rest day a week keeps your days in a row going.</Text>
        <Button label="Share my week" kind="secondary" accessibilityHint="Opens your phone's share sheet with a short summary"
          onPress={() => shareText(weekMessage({
            days: data.week.filter((d) => d.state === 'done').length, minutes: activity.totalMinutes, words, streak: activity.streak,
            postcards: complete.map((u) => placeOf(u.id).name),
          }))} />

        <Text style={s.section} accessibilityRole="header">Walking postcards</Text>
        <View style={s.streakCards}>
          {STREAK_POSTCARDS.map((n, i) => {
            const got = data.best >= n;
            const bg = [p.warningMuted, p.successMuted, p.primaryMuted][i];
            return (
              <View key={n} style={[s.streakCard, got ? { backgroundColor: bg, borderColor: bg } : s.streakLocked]}
                accessible accessibilityLabel={`${n} days in a row, ${STREAK_CARDS[n].en}: ${got ? 'collected' : 'not yet'}`}>
                <Character who="minou" mood={got ? 'cheer' : 'sleepy'} size={sz(56)} />
                <Text style={s.streakDays}>{n} days</Text>
                <Text style={s.small} numberOfLines={1}>{STREAK_CARDS[n].fr}</Text>
              </View>
            );
          })}
        </View>
        <Text style={s.muted}>Your best run: {data.best} {data.best === 1 ? 'day' : 'days'}.</Text>

        <Text style={s.section} accessibilityRole="header">Postcards</Text>
        <Text style={s.muted}>{complete.length} of {UNITS.length} collected. Finish every lesson in a place to complete its postcard; tap one you have to share it.</Text>
        <View style={s.cards}>
          {UNITS.map((u) => {
            const place = placeOf(u.id);
            const got = complete.includes(u);
            const style = [s.mini, { backgroundColor: got ? place.bg : 'transparent', borderColor: got ? place.bg : place.ink }];
            const name = <Text style={[s.miniText, { color: got ? place.ink : s.section.color }, !got && s.faded]} numberOfLines={2}>{place.name}</Text>;
            return got ? (
              <Pressable key={u.id} style={style} accessibilityRole="button" accessibilityLabel={`${place.name}: collected`}
                accessibilityHint="Shares this postcard"
                onPress={() => shareText(postcardMessage(placeOf(u.id), u.lessons.length, u.lessons.length))}>
                {name}
              </Pressable>
            ) : (
              <View key={u.id} style={style} accessible accessibilityLabel={`${place.name}: not yet`}>{name}</View>
            );
          })}
        </View>
        <View style={s.buttons}>
          <Button label="Settings" kind="secondary" onPress={() => router.push('/settings')} />
          <Button label={`What’s new · v${Constants.expoConfig?.version}`} kind="ghost" onPress={() => router.push('/releases')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <Text style={s.statValue}>{value}</Text>
      <Text style={s.small}>{label}</Text>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    hero: { alignItems: 'center', gap: spacing.xs, paddingTop: spacing.md },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    line: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
    stat: { flex: 1, backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.md, ...cardShadow(p) },
    statValue: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    section: { fontSize: typography.large + 1, fontFamily: fonts.title, color: p.text, marginTop: spacing.md },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    cards: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    mini: { width: '31%', flexGrow: 1, minHeight: sz(56), borderRadius: radius.md, borderWidth: 2, borderStyle: 'dashed', padding: spacing.sm, justifyContent: 'center' },
    miniText: { fontSize: typography.small, fontFamily: fonts.title, textAlign: 'center' },
    faded: { opacity: 0.6 },
    buttons: { gap: spacing.sm, marginTop: spacing.lg },
    week: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.md, ...cardShadow(p) },
    weekDay: { alignItems: 'center', gap: spacing.xs },
    weekDot: { width: sz(34), height: sz(34), borderRadius: 999, borderWidth: 2, borderColor: p.border, alignItems: 'center', justifyContent: 'center' },
    weekRest: { borderStyle: 'dashed', borderColor: p.goal },
    restText: { fontSize: typography.small - 3, fontFamily: fonts.bold, color: p.warningText },
    streakCards: { flexDirection: 'row', gap: spacing.sm },
    streakCard: { flex: 1, alignItems: 'center', borderRadius: radius.md, borderWidth: 2, padding: spacing.sm, gap: 2 },
    streakLocked: { borderStyle: 'dashed', borderColor: p.border, opacity: 0.7 },
    streakDays: { fontSize: typography.body, fontFamily: fonts.title, color: p.text },
  });
