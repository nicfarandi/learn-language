import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../src/components/Button';
import { Character } from '../src/components/characters/Character';
import { useFocusQuery } from '../src/hooks/useFocusQuery';
import { usePrefs } from '../src/hooks/usePrefs';
import { DAILY_GOAL_MINUTES, GOAL_CHOICES, PRACTICE_TIMES, getDailyPlan, setDailyGoal, setPracticeTime, type DailyPlan } from '../src/services/activity';
import { getStartLevel } from '../src/services/progress';
import type { CefrLevel } from '../src/utils/levels';
import { sayFrench } from '../src/services/audio';
import { setPref, type Prefs } from '../src/services/settings';
import { fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../src/theme';

const ROWS: { key: keyof Prefs; title: string; detail: string }[] = [
  { key: 'soundEffects', title: 'Sound effects', detail: 'A chime for right and wrong answers.' },
  { key: 'haptics', title: 'Vibration', detail: 'A light tick when you press a button.' },
  { key: 'listening', title: 'Listening', detail: 'Listening questions, and French that plays by itself. Off when you can’t use sound; you can still tap any speaker.' },
];

export default function Settings() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const prefs = usePrefs();
  const load = useCallback(async () => ({ plan: await getDailyPlan(), level: await getStartLevel() }), []);
  const { data, reload } = useFocusQuery<{ plan: DailyPlan; level: CefrLevel | null }>(load, { plan: { goal: DAILY_GOAL_MINUTES, time: null }, level: null });
  const pickGoal = (m: number) => { void setDailyGoal(m).then(reload); };
  const pickTime = (t: string) => { void setPracticeTime(data.plan.time === t ? null : t).then(reload); };
  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={s.body}>
        <Text style={s.title} accessibilityRole="header">Settings</Text>
        <View style={s.card}>
          {ROWS.map((r, i) => (
            <View key={r.key} style={[s.row, i > 0 && s.rowBorder]}>
              <View style={s.flex}>
                <Text style={s.rowTitle}>{r.title}</Text>
                <Text style={s.rowDetail}>{r.detail}</Text>
              </View>
              <Switch
                value={prefs[r.key]}
                onValueChange={(v) => { void setPref(r.key, v); }}
                accessibilityLabel={r.title}
                trackColor={{ true: p.success, false: p.border }}
                thumbColor={p.card}
              />
            </View>
          ))}
        </View>
        <View style={s.card}>
          <View style={s.flex}>
            <Text style={s.rowTitle}>Daily goal</Text>
            <Text style={s.rowDetail}>Minutes a day, shown as the ring on Today.</Text>
          </View>
          <View style={s.chips}>
            {GOAL_CHOICES.map((m) => (
              <Chip key={m} label={`${m} min`} selected={data.plan.goal === m} onPress={() => pickGoal(m)} />
            ))}
          </View>
          <View style={[s.flex, s.rowBorder]}>
            <Text style={s.rowTitle}>When will you practise?</Text>
            <Text style={s.rowDetail}>Picking a time makes the habit easier to keep. Tap again to clear it.</Text>
          </View>
          <View style={s.chips}>
            {PRACTICE_TIMES.map((t) => (
              <Chip key={t} label={t} selected={data.plan.time === t} onPress={() => pickTime(t)} />
            ))}
          </View>
        </View>
        <View style={s.card}>
          <View style={s.row}>
            <View style={s.flex}>
              <Text style={s.rowTitle}>Where you start: {data.level ?? 'A1'}</Text>
              <Text style={s.rowDetail}>Places before your level are open without being marked done. Change it any time.</Text>
            </View>
          </View>
          <Button label="Change level or take the test" kind="secondary" onPress={() => router.push('/placement')} />
        </View>
        <View style={s.card}>
          <View style={s.row}>
            <Character who="minou" size={sz(64)} />
            <View style={s.flex}>
              <Text style={s.rowTitle}>Test the French voice</Text>
              <Text style={s.rowDetail}>Every word and sentence is recorded. Hold any speaker to hear it slowly.</Text>
            </View>
          </View>
          <Button label="Play a sample" kind="secondary" onPress={() => sayFrench("Je m'appelle Paul.")} />
        </View>
        <Button label="Practice exams (DELF / DALF)" kind="secondary" onPress={() => router.push('/exam')} />
        <Button label="What’s new" kind="secondary" onPress={() => router.push('/releases')} />
        <Button label="Done" onPress={() => router.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const s = useStyles(makeStyles);
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={label}
      style={[s.chip, selected && s.chipOn]}>
      <Text style={[s.chipText, selected && s.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.lg },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    card: { borderWidth: 2, borderColor: p.border, borderRadius: radius.lg, padding: spacing.md, gap: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget },
    rowBorder: { borderTopWidth: 2, borderColor: p.border, paddingTop: spacing.md },
    flex: { flex: 1 },
    rowTitle: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    rowDetail: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    chip: {
      minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.md, borderRadius: radius.pill,
      borderWidth: 2, borderColor: p.border, backgroundColor: p.card,
    },
    chipOn: { borderColor: p.primary, backgroundColor: p.primaryMuted },
    chipText: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    chipTextOn: { color: p.primary },
  });
