import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LESSONS, UNITS } from '../content/fr';
import { Button } from '../src/components/Button';
import { Character } from '../src/components/characters/Character';
import { PRACTICE_KINDS, PracticeRun, rightItemIds, type RunAnswer } from '../src/components/PracticeRun';
import { addActivity } from '../src/services/activity';
import { getCourseState } from '../src/services/checkpoints';
import { clearReviewed, getReviewIds } from '../src/services/review';
import { currentPrefs } from '../src/services/settings';
import { buildWarmUp } from '../src/utils/checkpoint';
import type { Exercise } from '../src/utils/exercises';
import { reviewItems, shortRun } from '../src/utils/review';
import { toCourseUnits } from '../src/utils/unlock';
import { fonts, spacing, sz, typography, usePalette, useStyles, type Palette } from '../src/theme';

const COURSE = toCourseUnits(UNITS);
const UNIT_LESSONS = LESSONS.map((l) => ({ unit: l.unit.number, lesson: l.lesson }));

/**
 * The daily warm-up: about 8 mixed questions from the last three places worked on, plus words and gaps
 * missed before. Mixing old material into each day beats practising one thing at a time (Pan et al. 2019).
 */
export default function WarmUp() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [run, setRun] = useState<Exercise[] | null>(null);
  const [result, setResult] = useState<{ score: number; total: number; minutes: number; error: string | null } | null>(null);
  // `size`: a shorter warm-up ("Short on time?" asks for 4 questions).
  const size = Number(useLocalSearchParams<{ size?: string }>().size) || 0;

  useEffect(() => {
    let live = true;
    void (async () => {
      const [state, ids] = await Promise.all([getCourseState(COURSE), getReviewIds()]);
      const missed = reviewItems(LESSONS.map((l) => l.lesson), ids);
      const exercises = buildWarmUp(UNIT_LESSONS, state.unlock.finished, missed, Date.now() % 2147483647, { listen: currentPrefs().listening, kinds: PRACTICE_KINDS });
      if (live) setRun(shortRun(exercises, size));
    })().catch(() => { if (live) setRun([]); });
    return () => { live = false; };
  }, [size]);

  const done = (answers: RunAnswer[], minutes: number) => {
    const score = answers.filter((a) => a.verdict !== 'wrong').length;
    setResult({ score, total: answers.length, minutes, error: null });
    void (async () => {
      // Missed items answered right leave the Quick review list.
      await clearReviewed(rightItemIds(answers));
      await addActivity(5, minutes);
    })().catch((e: unknown) => setResult({ score, total: answers.length, minutes, error: e instanceof Error ? e.message : String(e) }));
  };

  if (run === null) return <SafeAreaView style={s.screen} />;
  if (result || run.length === 0) {
    return (
      <SafeAreaView style={[s.screen, { backgroundColor: p.warningMuted }]} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={s.body}>
          <Character who="minou" mood={run.length ? 'cheer' : 'sleepy'} size={sz(150)} />
          <Text style={s.title} accessibilityRole="header">{run.length ? 'Warmed up!' : 'Nothing to warm up yet'}</Text>
          <Text style={s.muted}>
            {result
              ? `${result.score} of ${result.total} right in ${result.minutes} ${result.minutes === 1 ? 'minute' : 'minutes'}. Ready for today’s lesson.`
              : 'Finish a lesson first; the warm-up mixes what you have learnt.'}
          </Text>
          {result?.error && <Text style={s.error}>Could not save: {result.error}</Text>}
        </ScrollView>
        <View style={s.footer}>
          <Button label="Back to Today" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }
  return <PracticeRun exercises={run} label="Warm-up" who="minou" onDone={done} />;
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, alignItems: 'center', paddingTop: spacing.xxl },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    error: { fontSize: typography.body, fontFamily: fonts.regular, color: p.dangerText, textAlign: 'center' },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg },
  });
