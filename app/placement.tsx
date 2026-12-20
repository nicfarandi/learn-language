import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UNITS } from '../content/fr';
import { Button } from '../src/components/Button';
import { Character } from '../src/components/characters/Character';
import { CheckIcon, CloseIcon } from '../src/components/Icons';
import { ProgressBar } from '../src/components/ProgressBar';
import { ChoiceExercise } from '../src/components/exercises/ChoiceExercise';
import { LEVEL_GUIDE } from '../src/content/beyond';
import { useFocusQuery } from '../src/hooks/useFocusQuery';
import { getStartLevel, setStartLevel } from '../src/services/progress';
import { CEFR_LEVELS, LEVEL_UNITS, type CefrLevel } from '../src/utils/levels';
import {
  answerPlacement, buildPlacementBank, currentQuestion, placementProgress, startPlacement, type PlacementState,
} from '../src/utils/placement';
import type { Verdict } from '../src/utils/text';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../src/theme';

const ABOUT: Record<CefrLevel, string> = {
  A1: 'Beginner: first words, greetings, numbers, simple questions.',
  A2: 'Elementary: everyday errands, the past, plans, short messages.',
  B1: 'Intermediate: tell a story, give an opinion, handle travel and work.',
  B2: 'Upper intermediate: argue a point, follow the news, write clearly.',
  C1: 'Advanced: long, complex texts; fluent and precise.',
  C2: 'Mastery: nuance, style, literature and fast native speech.',
};

type Phase = 'choose' | 'test' | 'result';

/** Start at my level: pick A1–C2, or take a short adaptive test that suggests where to start. */
export default function Placement() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const load = useCallback(() => getStartLevel(), []);
  const { data: current } = useFocusQuery<CefrLevel | null>(load, null);
  const [phase, setPhase] = useState<Phase>('choose');
  const [test, setTest] = useState<PlacementState | null>(null);
  const [candidate, setCandidate] = useState<Verdict | null>(null);
  const [error, setError] = useState<string | null>(null);

  const choose = (level: CefrLevel) => {
    setStartLevel(level).then(() => router.back(), (e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  };
  const begin = () => {
    setTest(startPlacement(buildPlacementBank(UNITS, Date.now() % 2147483647)));
    setCandidate(null);
    setPhase('test');
  };
  const answer = (correct: boolean) => {
    if (!test) return;
    const next = answerPlacement(test, correct);
    setTest(next);
    setCandidate(null);
    if (next.recommended) setPhase('result');
  };

  const close = (
    <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close" style={s.close} hitSlop={8}>
      <CloseIcon size={sz(24)} color={p.textMuted} />
    </Pressable>
  );

  if (phase === 'test' && test) {
    const q = currentQuestion(test);
    const { answered, most } = placementProgress(test);
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
        <View style={s.header}>
          {close}
          <View style={s.flex}><ProgressBar value={most ? answered / most : 0} /></View>
        </View>
        <Text style={s.kicker}>Placement test · level {q?.level} · question {answered + 1}</Text>
        <ScrollView contentContainerStyle={s.body}>
          {q && (
            <ChoiceExercise
              key={`${q.id}-${answered}`}
              exercise={{
                kind: 'gap', id: q.id, itemId: q.id, prompt: q.prompt, hint: q.hint, options: q.options, answer: q.answer,
                explain: { fr: q.prompt.replace('___', q.answer), en: q.hint },
              }}
              locked={false}
              onChange={setCandidate}
            />
          )}
        </ScrollView>
        <View style={s.footer}>
          <Button label="Next" kind="success" disabled={!candidate} onPress={() => answer(candidate === 'right')}
            accessibilityHint={candidate ? undefined : 'Choose an answer first'} />
          <Button label="I don’t know" kind="ghost" onPress={() => answer(false)} />
        </View>
      </SafeAreaView>
    );
  }

  if (phase === 'result' && test?.recommended) {
    const level = test.recommended;
    const first = LEVEL_UNITS.find((l) => l.level === level)!.first;
    return (
      <SafeAreaView style={[s.screen, { backgroundColor: p.warningMuted }]} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={s.body}>
          <View style={s.center}>
            <Character who="minou" mood="cheer" size={sz(140)} />
            <Text style={s.title} accessibilityRole="header">Start at {level}</Text>
            <Text style={s.mutedCenter}>{ABOUT[level]}</Text>
          </View>
          <View style={s.card}>
            {test.results.map((r) => (
              <View key={r.level} style={s.row}>
                {r.passed ? <CheckIcon size={sz(18)} color={p.success} /> : <View style={s.dotWrong} />}
                <Text style={s.text}>{r.level}: {r.right} of {r.asked} right</Text>
              </View>
            ))}
            <Text style={s.small}>
              {first > 0 ? `Units 0–${first - 1} open straight away, so you can go back to anything. Nothing is marked done.` : 'You start at the very beginning.'}
              {' '}The next exam on the way is the {LEVEL_GUIDE[level].exam}.
            </Text>
          </View>
          {error && <Text style={s.error}>Could not save: {error}</Text>}
        </ScrollView>
        <View style={s.footer}>
          <Button label="Start here" onPress={() => choose(level)} />
          <Button label="Take the test again" kind="secondary" onPress={begin} />
          {level !== 'A1' && <Button label="Start from A1 instead" kind="ghost" onPress={() => choose('A1')} />}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <View style={s.header}>{close}</View>
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.center}>
          <Character who="minou" mood="think" size={sz(120)} />
          <Text style={s.title} accessibilityRole="header">Where shall we start?</Text>
          <Text style={s.mutedCenter}>
            Places before your level open straight away; nothing is marked done, and you can change this any time in Settings.
          </Text>
        </View>
        <View style={s.card}>
          <Text style={s.cardTitle}>Not sure?</Text>
          <Text style={s.text}>Take a short test: gap questions from each level, harder as you go. It stops at the level that’s new to you.</Text>
          <Button label="Take the placement test" onPress={begin} />
        </View>
        <Text style={s.section} accessibilityRole="header">Or pick a level</Text>
        {CEFR_LEVELS.map((level) => {
          const chosen = (current ?? 'A1') === level;
          return (
            <Pressable
              key={level}
              onPress={() => choose(level)}
              accessibilityRole="radio"
              accessibilityState={{ selected: chosen }}
              accessibilityLabel={`${level}. ${ABOUT[level]}`}
              style={[s.level, chosen && s.levelChosen]}
            >
              <Text style={[s.levelName, chosen && { color: p.primary }]}>{level}</Text>
              <Text style={[s.text, s.flex]}>{ABOUT[level]}</Text>
              {chosen && <CheckIcon size={sz(20)} color={p.primary} />}
            </Pressable>
          );
        })}
        {error && <Text style={s.error}>Could not save: {error}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
    close: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
    flex: { flex: 1 },
    kicker: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted, paddingHorizontal: spacing.lg, marginTop: spacing.xs },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    center: { alignItems: 'center', gap: spacing.xs },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    mutedCenter: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    section: { fontSize: typography.large + 1, fontFamily: fonts.title, color: p.text, marginTop: spacing.sm },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, ...cardShadow(p) },
    cardTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    text: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    error: { fontSize: typography.body, fontFamily: fonts.regular, color: p.dangerText },
    dotWrong: { width: sz(18), height: sz(18), borderRadius: 999, borderWidth: 2, borderColor: p.danger },
    level: {
      flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget, padding: spacing.md,
      borderRadius: radius.lg, borderWidth: 2, borderColor: p.border, backgroundColor: p.card,
    },
    levelChosen: { borderColor: p.primary, backgroundColor: p.primaryMuted },
    levelName: { fontSize: typography.title, fontFamily: fonts.title, color: p.text, width: sz(48) },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, gap: spacing.sm },
  });
