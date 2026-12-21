import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { examForLevel } from '../../content/fr/exams';
import { LEVEL_GUIDE } from '../../src/content/beyond';
import { CheckIcon, CloseIcon, LockIcon } from '../../src/components/Icons';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { getExamSummaries, type ExamSummary } from '../../src/services/exams';
import { examMinutes, formatMinutes, formatScore } from '../../src/utils/exam';
import { CEFR_LEVELS } from '../../src/utils/levels';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

/** Practice exams, one per level in the format of the real DELF or DALF, with the best result of each. */
export default function ExamList() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const load = useCallback(() => getExamSummaries(), []);
  const { data } = useFocusQuery<Record<string, ExamSummary>>(load, {});
  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.head}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" style={s.close} hitSlop={8}>
            <CloseIcon size={sz(24)} color={p.textMuted} />
          </Pressable>
          <Text style={s.title} accessibilityRole="header">Practice exams</Text>
        </View>
        <Text style={s.muted}>
          A full mock DELF or DALF for each level: the same papers, timings and pass rules as the real exam. Take the whole exam,
          or practise one paper at a time.
        </Text>
        {CEFR_LEVELS.map((level) => {
          const exam = examForLevel(level);
          const best = exam ? data[exam.id] : undefined;
          let status = 'Not taken yet';
          if (best?.bestTotal != null) status = `Best: ${formatScore(best.bestTotal)} / ${best.maxScore ?? 100}${best.passed ? ' · passed' : ''}`;
          else if (best?.practised) status = `${best.practised} ${best.practised === 1 ? 'paper' : 'papers'} practised`;
          return (
            <Pressable3D key={level} onPress={() => exam && router.push(`/exam/${exam.id}`)} disabled={!exam} face={p.card}
              edgeColor={p.borderEdge} radius={radius.lg}
              accessibilityLabel={exam ? `${exam.title}. ${formatMinutes(examMinutes(exam))}. ${status}` : `${LEVEL_GUIDE[level].exam}: coming soon`}
              faceStyle={[s.row, !exam && s.locked]}>
              <View style={[s.badge, best?.passed && s.badgePassed]}>
                <Text style={[s.badgeText, best?.passed && s.badgeTextPassed]}>{level}</Text>
              </View>
              <View style={s.flex}>
                <Text style={s.rowTitle}>{exam?.title ?? LEVEL_GUIDE[level].exam}</Text>
                <Text style={s.small}>
                  {exam ? `${exam.papers.length} papers · ${formatMinutes(examMinutes(exam))}` : 'Coming soon'}
                </Text>
                {exam && <Text style={[s.small, best?.passed && s.passed]}>{status}</Text>}
              </View>
              {!exam ? <LockIcon size={sz(18)} color={p.lockedIcon} /> : best?.passed ? <CheckIcon size={sz(20)} color={p.success} /> : null}
            </Pressable3D>
          );
        })}
        <View style={s.card}>
          <Text style={s.cardTitle}>How it’s marked</Text>
          <Text style={s.muted}>
            Listening and reading are marked by the app. Writing and speaking you mark yourself, against a model answer and the
            examiner’s checklist: take that mark as an estimate. Pass with 50 out of 100 and the minimum in every paper.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    close: { minWidth: touchTarget, minHeight: touchTarget, justifyContent: 'center' },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, lineHeight: typography.body * 1.4 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, minHeight: touchTarget },
    locked: { opacity: 0.55 },
    badge: {
      width: sz(48), height: sz(48), borderRadius: 999, borderWidth: 2, borderColor: p.primary, alignItems: 'center',
      justifyContent: 'center',
    },
    badgePassed: { backgroundColor: p.success, borderColor: p.success },
    badgeText: { fontSize: typography.large, fontFamily: fonts.title, color: p.primary },
    badgeTextPassed: { color: p.onSolid },
    flex: { flex: 1, gap: 2 },
    rowTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    passed: { color: p.successText, fontFamily: fonts.bold },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, ...cardShadow(p) },
    cardTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
  });
