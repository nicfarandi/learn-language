import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { findExam } from '../../content/fr/exams';
import type { Exam } from '../../src/content/exam';
import { Button } from '../../src/components/Button';
import { Character } from '../../src/components/characters/Character';
import { ExamPaperRun } from '../../src/components/exam/ExamPaperRun';
import { CheckIcon, CloseIcon } from '../../src/components/Icons';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { addActivity } from '../../src/services/activity';
import { getExamAttempts, saveExamResult, type ExamAttempt } from '../../src/services/exams';
import { PAPER_LABEL, examMinutes, examOutcome, formatMinutes, formatScore, type PaperResult } from '../../src/utils/exam';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

type Phase =
  | { kind: 'intro' }
  /** `order`: indexes of the papers to take (all of them, or one practised alone). */
  | { kind: 'run'; order: number[]; at: number; results: PaperResult[]; minutes: number; run: number }
  | { kind: 'result'; results: PaperResult[]; full: boolean; saved: boolean; saveError: string | null };

/** One practice exam: its papers and rules, then each paper in turn, then the result by the real rules. */
export default function ExamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useStyles(makeStyles);
  const p = usePalette();
  const exam = findExam(id ?? '');
  const load = useCallback(() => (exam ? getExamAttempts(exam.id, 5) : Promise.resolve([])), [exam]);
  const { data: attempts, reload } = useFocusQuery<ExamAttempt[]>(load, []);
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' });
  const [runs, setRuns] = useState(0);

  if (!exam) {
    return (
      <SafeAreaView style={[s.screen, s.body]}>
        <Text style={s.title}>Exam not found</Text>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const begin = (order: number[]) => {
    setRuns((r) => r + 1);
    setPhase({ kind: 'run', order, at: 0, results: [], minutes: 0, run: runs + 1 });
  };

  const save = (results: PaperResult[], full: boolean, minutes: number) => {
    setPhase({ kind: 'result', results, full, saved: false, saveError: null });
    const outcome = examOutcome(exam, results);
    const attempt = full
      ? { papers: results, total: outcome.total, maxScore: outcome.maxScore, passed: outcome.passed, complete: true }
      : { papers: results, total: results[0].score, maxScore: results[0].maxScore, passed: false, complete: false };
    void (async () => {
      await saveExamResult(exam.id, attempt);
      setPhase({ kind: 'result', results, full, saved: true, saveError: null });
      void reload();
      await addActivity(full ? 30 : 10, minutes);
    })().catch((e: unknown) =>
      setPhase({ kind: 'result', results, full, saved: false, saveError: e instanceof Error ? e.message : String(e) }));
  };

  if (phase.kind === 'run') {
    const paper = exam.papers[phase.order[phase.at]];
    const full = phase.order.length === exam.papers.length;
    const last = phase.at === phase.order.length - 1;
    const onDone = (result: PaperResult, minutes: number) => {
      const results = [...phase.results, result];
      if (last) save(results, full, phase.minutes + minutes);
      else setPhase({ ...phase, at: phase.at + 1, results, minutes: phase.minutes + minutes });
    };
    return (
      <ExamPaperRun key={`${phase.run}-${paper.id}`} paper={paper}
        label={full ? `${exam.title} · paper ${phase.at + 1} of ${phase.order.length}` : `${exam.title} · one paper`}
        doneLabel={last ? 'See your result' : 'Next paper'} onDone={onDone} onQuit={() => setPhase({ kind: 'intro' })} />
    );
  }

  if (phase.kind === 'result') {
    return <ResultView exam={exam} phase={phase} onBack={() => setPhase({ kind: 'intro' })} />;
  }

  const lastFull = attempts.find((a) => a.complete);
  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.head}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back" style={s.close} hitSlop={8}>
            <CloseIcon size={sz(24)} color={p.textMuted} />
          </Pressable>
          <View style={s.flex}>
            <Text style={s.kicker}>PRACTICE EXAM · {exam.level}</Text>
            <Text style={s.title} accessibilityRole="header">{exam.title}</Text>
          </View>
        </View>
        <Text style={s.muted}>{exam.summary}</Text>
        <View style={s.card}>
          <Text style={s.cardTitle}>The papers</Text>
          {exam.papers.map((paper, i) => (
            <View key={paper.id} style={[s.paper, i > 0 && s.divider]}>
              <View style={s.flex}>
                <Text style={s.paperKind}>{PAPER_LABEL[paper.kind]}</Text>
                <Text style={s.paperTitle}>{paper.title}</Text>
                <Text style={s.small}>
                  {formatMinutes(paper.minutes)}{paper.prepMinutes ? ` + ${formatMinutes(paper.prepMinutes)} to prepare` : ''} · {paper.maxScore} marks
                </Text>
              </View>
              <Pressable onPress={() => begin([i])} accessibilityRole="button" accessibilityLabel={`Practise ${paper.title} on its own`}
                style={s.practise} hitSlop={4}>
                <Text style={s.practiseText}>Practise</Text>
              </Pressable>
            </View>
          ))}
        </View>
        <View style={s.card}>
          <Text style={s.cardTitle}>To pass</Text>
          <Text style={s.text}>
            {exam.passMark} out of {exam.papers.reduce((n, x) => n + x.maxScore, 0)}, and at least {exam.minPerPaper} in every paper.
            Listening and reading are marked for you; writing and speaking you mark yourself against a model answer and the examiner’s
            checklist.
          </Text>
          {lastFull && (
            <View style={s.row}>
              {lastFull.passed && <CheckIcon size={sz(18)} color={p.success} />}
              <Text style={s.small}>
                Last full exam: {formatScore(lastFull.total)} / {lastFull.maxScore} · {lastFull.passed ? 'passed' : 'not passed'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      <View style={s.footer}>
        <Button label={`Start the full exam · ${formatMinutes(examMinutes(exam))}`} onPress={() => begin(exam.papers.map((_, i) => i))} />
      </View>
    </SafeAreaView>
  );
}

/** Each paper's mark, the total and the verdict by the real rules (or one paper's mark when practised alone). */
function ResultView({ exam, phase, onBack }: {
  exam: Exam; phase: Extract<Phase, { kind: 'result' }>; onBack: () => void;
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const outcome = examOutcome(exam, phase.results);
  const passed = phase.full && outcome.passed;
  const reasons: string[] = [];
  if (phase.full && !outcome.passed) {
    if (outcome.total < exam.passMark) reasons.push(`The total is under ${exam.passMark}.`);
    for (const id of outcome.belowMinimum) {
      const paper = exam.papers.find((x) => x.id === id);
      if (paper) reasons.push(`${PAPER_LABEL[paper.kind]} is under the minimum of ${exam.minPerPaper}: in the real exam that fails it, whatever the total.`);
    }
  }
  const selfMarked = phase.results.some((r) => r.selfEstimate);
  return (
    <SafeAreaView style={[s.screen, { backgroundColor: phase.full ? (passed ? p.successMuted : p.warningMuted) : p.background }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={[s.body, s.center]}>
        <Character who="minou" mood={passed ? 'cheer' : 'think'} size={sz(130)} />
        <Text style={[s.title, s.centerText]} accessibilityRole="header">
          {phase.full ? (passed ? `${exam.title}: passed!` : 'Not passed yet') : 'Paper done'}
        </Text>
        {phase.full && (
          <Text style={s.big} accessibilityLabel={`${formatScore(outcome.total)} out of ${outcome.maxScore}`}>
            {formatScore(outcome.total)} / {outcome.maxScore}
          </Text>
        )}
        <View style={[s.card, s.stretch]}>
          {phase.results.map((r, i) => {
            const paper = exam.papers.find((x) => x.id === r.paperId);
            const low = phase.full && r.score < exam.minPerPaper;
            return (
              <View key={r.paperId} style={[s.paper, i > 0 && s.divider]}>
                <View style={s.flex}>
                  <Text style={s.paperTitle}>{paper ? PAPER_LABEL[paper.kind] : r.paperId}</Text>
                  {r.selfEstimate && <Text style={s.small}>Your own estimate</Text>}
                </View>
                <Text style={[s.score, low && { color: p.dangerText }]}>{formatScore(r.score)} / {r.maxScore}</Text>
              </View>
            );
          })}
        </View>
        {reasons.map((r) => <Text key={r} style={[s.text, s.centerText]}>{r}</Text>)}
        {phase.full && passed && <Text style={[s.text, s.centerText]}>That’s the level of the real {exam.title}. Bravo !</Text>}
        {selfMarked && (
          <Text style={[s.small, s.centerText]}>
            Writing and speaking marks are your own estimate. An examiner also marks grammar, vocabulary and pronunciation, and
            usually marks harder: aim well above the minimum.
          </Text>
        )}
        {phase.saveError && <Text style={s.error}>Could not save the result: {phase.saveError}</Text>}
      </ScrollView>
      <View style={s.footer}>
        <Button label="Back to the exam" onPress={onBack} />
        <Button label="Done" kind="ghost" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    center: { alignItems: 'center', paddingTop: spacing.xl },
    centerText: { textAlign: 'center' },
    stretch: { alignSelf: 'stretch' },
    head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    close: { minWidth: touchTarget, minHeight: touchTarget, justifyContent: 'center' },
    flex: { flex: 1, gap: 2 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    kicker: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary, letterSpacing: 0.6 },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    big: { fontSize: typography.hero * 1.4, fontFamily: fonts.title, color: p.text },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, lineHeight: typography.body * 1.4 },
    text: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, lineHeight: typography.body * 1.4 },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, ...cardShadow(p) },
    cardTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    paper: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.border, paddingTop: spacing.sm },
    paperKind: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary, textTransform: 'uppercase', letterSpacing: 1 },
    paperTitle: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    practise: {
      minHeight: touchTarget, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 2, borderColor: p.border,
      justifyContent: 'center',
    },
    practiseText: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary },
    score: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    error: { fontSize: typography.body, fontFamily: fonts.regular, color: p.dangerText, textAlign: 'center' },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, gap: spacing.sm },
  });
