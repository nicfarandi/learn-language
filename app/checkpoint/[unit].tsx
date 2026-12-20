import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LESSONS, UNITS } from '../../content/fr';
import { placeOf } from '../../src/content/places';
import { Button } from '../../src/components/Button';
import { Character } from '../../src/components/characters/Character';
import { CheckIcon, CloseIcon, StarIcon } from '../../src/components/Icons';
import { PRACTICE_KINDS, PracticeRun, type RunAnswer } from '../../src/components/PracticeRun';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { addActivity } from '../../src/services/activity';
import { getCourseState, saveCheckpointResult, type CourseState } from '../../src/services/checkpoints';
import { currentPrefs } from '../../src/services/settings';
import { buildCheckpoint } from '../../src/utils/checkpoint';
import type { Exercise } from '../../src/utils/exercises';
import { CHECKPOINT_PASS, CHECKPOINT_SIZE, checkpointPassed, isCheckpointOpen, toCourseUnits } from '../../src/utils/unlock';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

const COURSE = toCourseUnits(UNITS);
const NEED = Math.ceil(CHECKPOINT_SIZE * CHECKPOINT_PASS);

type Phase = { kind: 'intro' } | { kind: 'run'; exercises: Exercise[]; round: number }
  | { kind: 'result'; score: number; total: number; passed: boolean; minutes: number; saveError: string | null; saved: boolean };

/** The checkpoint at the end of a unit: 15 mixed questions from its lessons; 90 % right opens the next place. */
export default function CheckpointScreen() {
  const { unit: param } = useLocalSearchParams<{ unit: string }>();
  const s = useStyles(makeStyles);
  const p = usePalette();
  const unit = UNITS.find((u) => String(u.number) === param);
  const load = useCallback(() => getCourseState(COURSE), []);
  const { data, loading } = useFocusQuery<CourseState | null>(load, null);
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' });
  const [round, setRound] = useState(0);
  const earlier = useMemo(() => {
    if (!unit) return [];
    const first = LESSONS.findIndex((l) => l.unit.id === unit.id);
    return LESSONS.slice(0, Math.max(0, first)).flatMap((l) => l.lesson.words);
  }, [unit]);

  if (!unit) {
    return (
      <SafeAreaView style={[s.screen, s.body]}>
        <Text style={s.title}>Checkpoint not found</Text>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }
  const place = placeOf(unit.id);
  const next = UNITS.find((u) => u.number === unit.number + 1);

  const start = () => {
    const seed = (Date.now() + round * 104729) % 2147483647;
    setRound(round + 1);
    setPhase({ kind: 'run', exercises: buildCheckpoint(unit.lessons, earlier, seed, { listen: currentPrefs().listening, kinds: PRACTICE_KINDS }), round });
  };

  const done = (answers: RunAnswer[], minutes: number) => {
    const total = answers.length;
    const score = answers.filter((a) => a.verdict !== 'wrong').length;
    const passed = checkpointPassed(score, total);
    setPhase({ kind: 'result', score, total, passed, minutes, saveError: null, saved: false });
    // The next unit only opens once the pass is saved, so "Go to…" waits for the save.
    void (async () => {
      await saveCheckpointResult(unit.number, score, total);
      setPhase({ kind: 'result', score, total, passed, minutes, saveError: null, saved: true });
      await addActivity(passed ? 15 : 5, minutes);
    })().catch((e: unknown) => setPhase({ kind: 'result', score, total, passed, minutes, saveError: e instanceof Error ? e.message : String(e), saved: false }));
  };

  if (phase.kind === 'run') {
    return <PracticeRun key={phase.round} exercises={phase.exercises} label={`Checkpoint · ${place.name}`} who={place.who} onDone={done} />;
  }

  if (phase.kind === 'result') {
    const pct = phase.total ? Math.round((phase.score / phase.total) * 100) : 0;
    return (
      <SafeAreaView style={[s.screen, { backgroundColor: phase.passed ? p.successMuted : p.warningMuted }]} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={[s.body, s.center]}>
          <Animated.View entering={ZoomIn.springify().damping(10)}>
            <Character who={phase.passed ? 'minou' : place.who} mood={phase.passed ? 'cheer' : 'think'} size={sz(150)} />
          </Animated.View>
          {phase.passed && (
            <Animated.View entering={ZoomIn.delay(400).springify().damping(8)} style={[s.bigStamp, { borderColor: place.ink, backgroundColor: place.bg }]}>
              <StarIcon size={sz(30)} color={place.ink} />
              <Text style={[s.bigStampText, { color: place.ink }]}>{place.name}</Text>
            </Animated.View>
          )}
          <Text style={s.title} accessibilityRole="header">{phase.passed ? 'Checkpoint passed!' : 'Not quite yet'}</Text>
          <Text style={s.mutedCenter}>
            {phase.score} of {phase.total} right ({pct} %).{' '}
            {phase.passed
              ? next ? `${placeOf(next.id).name} is open.` : 'That was the last place in town. Félicitations !'
              : `You need ${Math.round(CHECKPOINT_PASS * 100)} %. Look over the lessons you found hard, then try again: the questions change each time.`}
          </Text>
          {phase.saveError && <Text style={s.error}>Could not save the result: {phase.saveError}</Text>}
        </ScrollView>
        <View style={s.footer}>
          {!phase.passed && <Button label="Try again" onPress={start} />}
          {!phase.passed && <Button label="Back to the lessons" kind="secondary" onPress={() => router.replace(`/unit/${unit.id}`)} />}
          {phase.passed && phase.saved && next && <Button label={`Go to ${placeOf(next.id).name}`} onPress={() => router.replace(`/unit/${next.id}`)} />}
          <Button label="Back to town" kind={phase.passed ? 'secondary' : 'ghost'} onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const summary = data?.checkpoints[unit.number];
  const open = data ? isCheckpointOpen(COURSE, unit.number, data.unlock) : false;
  const carried = summary?.passed && summary.attempts === 0;
  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={[s.hero, { backgroundColor: place.bg }]}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" style={s.close} hitSlop={8}>
            <CloseIcon size={sz(24)} color={place.ink} />
          </Pressable>
          <Character who={place.who} size={sz(130)} />
          <Text style={[s.kicker, { color: place.ink }]}>UNIT {unit.number} · CHECKPOINT</Text>
          <Text style={[s.title, { color: place.ink }]} accessibilityRole="header">{place.name}</Text>
        </View>
        <View style={s.card}>
          <Text style={s.cardTitle}>How it works</Text>
          <Text style={s.text}>
            {CHECKPOINT_SIZE} questions mixed from this place’s lessons. Get {NEED} right ({Math.round(CHECKPOINT_PASS * 100)} %) to earn the stamp
            {next ? ` and open ${placeOf(next.id).name}` : ''}. Try as often as you like; the questions change each time.
          </Text>
          {summary?.passed && (
            <View style={s.row}>
              <CheckIcon size={sz(18)} color={p.success} />
              <Text style={s.text}>{carried ? 'Stamped already: you finished this place before checkpoints came in.' : `Passed. Best: ${summary.bestPercent} %.`}</Text>
            </View>
          )}
          {summary && !summary.passed && summary.attempts > 0 && (
            <Text style={s.small}>Best so far: {summary.bestPercent} % · {summary.attempts} {summary.attempts === 1 ? 'try' : 'tries'}</Text>
          )}
        </View>
        {!loading && !open && <Text style={s.mutedCenter}>Finish every lesson in this place to take its checkpoint.</Text>}
      </ScrollView>
      <View style={s.footer}>
        <Button label={summary?.passed ? 'Take it again' : 'Start the checkpoint'} disabled={!open} onPress={start}
          accessibilityHint={open ? undefined : 'Finish the lessons first'} />
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    center: { alignItems: 'center', paddingTop: spacing.xl },
    hero: { borderRadius: radius.xl, alignItems: 'center', padding: spacing.lg, paddingTop: spacing.md },
    close: { alignSelf: 'flex-start', minWidth: touchTarget, minHeight: touchTarget, justifyContent: 'center' },
    kicker: { fontSize: typography.small, fontFamily: fonts.bold, letterSpacing: 0.6, marginTop: spacing.sm },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, ...cardShadow(p) },
    cardTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
    text: { flex: 1, fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    mutedCenter: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    error: { fontSize: typography.body, fontFamily: fonts.regular, color: p.dangerText, textAlign: 'center' },
    bigStamp: {
      alignItems: 'center', justifyContent: 'center', width: sz(130), height: sz(130), borderRadius: 999, borderWidth: 3,
      borderStyle: 'dashed', padding: spacing.sm, transform: [{ rotate: '-10deg' }],
    },
    bigStampText: { fontSize: typography.small, fontFamily: fonts.title, textAlign: 'center' },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, gap: spacing.sm },
  });
