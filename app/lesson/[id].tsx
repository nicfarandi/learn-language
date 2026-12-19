import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInRight, FadeOutLeft, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LESSONS, findLesson } from '../../content/fr';
import type { Note } from '../../src/content/types';
import { Button } from '../../src/components/Button';
import { Character } from '../../src/components/characters/Character';
import { Confetti } from '../../src/components/Confetti';
import { ConfirmSheet } from '../../src/components/ConfirmSheet';
import { Feedback } from '../../src/components/Feedback';
import { CloseIcon, FlameIcon, StarIcon, CheckIcon } from '../../src/components/Icons';
import { LearnCard, type Card } from '../../src/components/LearnCard';
import { ProgressBar } from '../../src/components/ProgressBar';
import { StatCard } from '../../src/components/StatCard';
import { BuildExercise } from '../../src/components/exercises/BuildExercise';
import { ChoiceExercise } from '../../src/components/exercises/ChoiceExercise';
import { MatchExercise } from '../../src/components/exercises/MatchExercise';
import { TypeExercise } from '../../src/components/exercises/TypeExercise';
import { addActivity } from '../../src/services/activity';
import { playEffect, stopAudio } from '../../src/services/audio';
import { saveLessonResult } from '../../src/services/progress';
import { buildExercises, type Exercise } from '../../src/utils/exercises';
import { lessonXp } from '../../src/utils/streak';
import type { Verdict } from '../../src/utils/text';
import { fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

/** `missed`: for match pairs, the word ids that had a wrong tap. */
type Answer = { exercise: Exercise; verdict: Verdict; missed?: string[] };
type Phase = 'learn' | 'practice' | 'result';
/** Wall-clock time, for the minutes shown at the end; called only from event handlers. */
const now = () => Date.now();

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ref = findLesson(id ?? '');
  const s = useStyles(makeStyles);

  if (!ref) {
    return (
      <SafeAreaView style={[s.screen, s.body]}>
        <Text style={s.title}>Lesson not found</Text>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }
  return <Lesson key={ref.lesson.id} lessonId={ref.lesson.id} />;
}

function Lesson({ lessonId }: { lessonId: string }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { lesson, index } = findLesson(lessonId)!;

  const cards: Card[] = useMemo(
    () => [{ kind: 'words', words: lesson.words }, ...lesson.notes.map((note) => ({ kind: 'note' as const, note }))],
    [lesson],
  );
  const notesById = useMemo(() => new Map<string, Note>(lesson.notes.map((n) => [n.id, n])), [lesson]);

  const [phase, setPhase] = useState<Phase>('learn');
  const [card, setCard] = useState(0);
  // A fresh order every time the lesson is opened; built once, in the state initialiser.
  const [queue, setQueue] = useState<Exercise[]>(() => {
    const earlier = LESSONS.slice(0, index).flatMap((l) => l.lesson.words);
    return buildExercises(lesson, earlier, Date.now() % 2147483647);
  });
  const [retrying, setRetrying] = useState(false);
  const [step, setStep] = useState(0);
  /** What the current answer would be if checked now; null until the learner has chosen something. */
  const [candidate, setCandidate] = useState<Verdict | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [xp, setXp] = useState(0);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [minutes, setMinutes] = useState(0);

  const current = queue[step];
  const score = answers.filter((a) => a.verdict !== 'wrong').length;
  const mistakes = answers.filter((a) => a.verdict === 'wrong');
  let combo = 0;
  for (let i = answers.length - 1; i >= 0 && answers[i].verdict !== 'wrong'; i--) combo++;

  // Leaving halfway loses the run, so ask first (Android back included). Nothing to lose on the result screen.
  const askToLeave = useCallback(() => {
    if (phase === 'result') { router.back(); return; }
    setConfirmQuit(true);
  }, [phase]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (phase === 'result') return false;
      setConfirmQuit(true);
      return true;
    });
    return () => sub.remove();
  }, [phase]);
  useEffect(() => () => stopAudio(), []);

  // Guards against a fast double tap recording two answers before the buttons lock on re-render.
  const answered = useRef(false);
  const answer = (v: Verdict, missed?: string[]) => {
    if (answered.current) return;
    answered.current = true;
    setVerdict(v);
    setAnswers((a) => [...a, { exercise: current, verdict: v, missed }]);
    playEffect(v === 'wrong' ? 'wrong' : 'correct');
  };
  const check = () => { if (candidate) answer(candidate); };

  const next = () => {
    stopAudio();
    answered.current = false;
    setVerdict(null);
    setCandidate(null);
    if (step + 1 < queue.length) {
      setStep(step + 1);
      return;
    }
    setPhase('result');
    setMinutes(Math.max(1, Math.round((Date.now() - startedAt) / 60000)));
    playEffect('complete');
    // Only the first full run counts as the lesson's score; "Practise mistakes" is extra practice.
    const right = answers.filter((a) => a.verdict !== 'wrong').length;
    const earned = retrying ? 5 : lessonXp(right, answers.length);
    setXp(earned);
    const save = async () => {
      if (!retrying) {
        const wrong = answers
          .filter((a) => a.verdict === 'wrong')
          .flatMap((a) =>
            a.exercise.kind === 'match'
              ? (a.missed ?? []).map((itemId) => ({ itemId, kind: 'match' }))
              : [{ itemId: a.exercise.itemId, kind: a.exercise.kind }],
          );
        await saveLessonResult(lesson.id, right, answers.length, wrong);
      }
      await addActivity(earned);
    };
    save().catch((e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)));
  };

  const retryMistakes = () => {
    setQueue(mistakes.map((m) => m.exercise));
    setAnswers([]);
    setStep(0);
    answered.current = false;
    setCandidate(null);
    setRetrying(true);
    setPhase('practice');
    setStartedAt(now());
  };

  const explainNote = (x: Exercise): Note | undefined =>
    x.kind === 'match' ? undefined : x.explain.noteId ? notesById.get(x.explain.noteId) : undefined;

  // One bar across the whole lesson: learn cards are the first third, practice the rest.
  const progress = phase === 'learn'
    ? (card / cards.length) * 0.3
    : phase === 'practice' ? (retrying ? 0 : 0.3) + (answers.length / queue.length) * (retrying ? 1 : 0.7) : 1;

  if (phase === 'result') {
    const accuracy = answers.length ? Math.round((score / answers.length) * 100) : 100;
    const perfect = accuracy === 100;
    return (
      <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
        <Stack.Screen options={{ headerShown: false }} />
        <ScrollView contentContainerStyle={[s.body, s.resultBody]}>
          <Animated.View entering={ZoomIn.springify().damping(10)} style={s.center}>
            <Character who="coco" mood="cheer" size={sz(170)} />
          </Animated.View>
          <Animated.Text entering={FadeIn.delay(200)} style={[s.resultTitle, { color: perfect ? p.warning : p.primary }]} accessibilityRole="header">
            {retrying ? 'Practice done!' : perfect ? 'Perfect lesson!' : 'Lesson complete!'}
          </Animated.Text>
          <Text style={s.muted}>{lesson.title}</Text>
          <View style={s.stats}>
            <StatCard label="TOTAL XP" value={xp} color={p.xp} icon={<StarIcon size={sz(22)} color={p.xp} />} delay={300} />
            <StatCard label={perfect ? 'AMAZING' : 'ACCURACY'} value={accuracy} suffix="%" color={p.success}
              icon={<CheckIcon size={sz(22)} color={p.success} />} delay={450} />
            <StatCard label="MINUTES" value={minutes} color={p.primary} icon={<FlameIcon size={sz(22)} color={p.streak} />} delay={600} />
          </View>
          {saveError && <Text style={s.error}>Could not save your progress: {saveError}</Text>}
          {mistakes.length > 0 && (
            <View style={s.mistakes}>
              <Text style={s.subtitle}>Worth another look</Text>
              {mistakes.map(({ exercise: x }) => (
                <View key={x.id} style={s.mistake}>
                  {x.kind === 'match' ? (
                    <Text style={s.fr}>Match the pairs</Text>
                  ) : (
                    <>
                      <Text style={s.fr}>{x.explain.fr}</Text>
                      <Text style={s.muted}>{x.explain.en}</Text>
                      {explainNote(x) && <Text style={s.small}>Why: {explainNote(x)!.title}</Text>}
                    </>
                  )}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
        <View style={[s.footer, s.footerStack]}>
          {mistakes.length > 0 && <Button label="Practise mistakes" kind="secondary" onPress={retryMistakes} />}
          <Button label="Continue" onPress={() => router.back()} />
        </View>
        <Confetti />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={s.header}>
        <Pressable onPress={askToLeave} accessibilityRole="button" accessibilityLabel="Leave lesson" style={s.close} hitSlop={8}>
          <CloseIcon size={sz(26)} color={p.textMuted} />
        </Pressable>
        <View style={s.flex}>
          <ProgressBar value={progress} />
        </View>
        {combo >= 3 && phase === 'practice' && (
          <Animated.View entering={ZoomIn} style={s.combo} accessibilityLabel={`${combo} right in a row`}>
            <FlameIcon size={sz(20)} color={p.streak} />
            <Text style={[s.comboText, { color: p.streak }]}>{combo}</Text>
          </Animated.View>
        )}
      </View>
      {retrying && phase === 'practice' && <Text style={s.retryTag}>Practising your mistakes</Text>}

      <ScrollView contentContainerStyle={[s.body, verdict && s.bodyUnderSheet]} keyboardShouldPersistTaps="handled">
        {phase === 'learn' && (
          <Animated.View key={`card-${card}`} entering={FadeInRight.duration(220)} exiting={FadeOutLeft.duration(150)}>
            <LearnCard card={cards[card]} goal={card === 0 ? lesson.goal : undefined} />
          </Animated.View>
        )}
        {phase === 'practice' && current && (
          <Animated.View key={`${current.id}-${retrying}`} entering={FadeInRight.duration(220)}>
            <ExerciseView exercise={current} locked={verdict !== null} onChange={setCandidate} onAnswer={answer} onSubmit={check} />
          </Animated.View>
        )}
      </ScrollView>

      <View style={[s.footer, phase === 'learn' && s.footerRow]}>
        {phase === 'learn' && (
          <>
            {card > 0 && (
              <View style={s.backButton}>
                <Button label="Back" kind="secondary" onPress={() => setCard(card - 1)} />
              </View>
            )}
            <View style={s.flex}>
              {card + 1 < cards.length ? (
                <Button label="Next" onPress={() => setCard(card + 1)} />
              ) : (
                <Button label="Start practice" kind="success" onPress={() => setPhase('practice')} />
              )}
            </View>
          </>
        )}
        {phase === 'practice' && current?.kind !== 'match' && (
          <Button label="Check" kind="success" disabled={!candidate} onPress={check}
            accessibilityHint={candidate ? undefined : 'Choose an answer first'} />
        )}
        {phase === 'practice' && current?.kind === 'match' && (
          <Text style={[s.muted, s.centerText]}>Find every pair to carry on.</Text>
        )}
      </View>

      {verdict && phase === 'practice' && (
        <Feedback
          verdict={verdict}
          explain={current.kind === 'match' ? undefined : current.explain}
          note={explainNote(current)}
          onContinue={next}
          bottomInset={insets.bottom}
        />
      )}

      <ConfirmSheet
        visible={confirmQuit}
        title="Wait, don’t go!"
        body="If you leave now, you’ll lose this lesson’s progress."
        stay="Keep learning"
        leave="End lesson"
        onStay={() => setConfirmQuit(false)}
        onLeave={() => { setConfirmQuit(false); stopAudio(); router.back(); }}
      />
    </SafeAreaView>
  );
}

function ExerciseView({ exercise, locked, onChange, onAnswer, onSubmit }: {
  exercise: Exercise; locked: boolean; onChange: (v: Verdict | null) => void;
  onAnswer: (v: Verdict, missed?: string[]) => void; onSubmit: () => void;
}) {
  switch (exercise.kind) {
    case 'pick':
    case 'listen':
    case 'gap':
      return <ChoiceExercise exercise={exercise} locked={locked} onChange={onChange} />;
    case 'match':
      return <MatchExercise exercise={exercise} locked={locked} onAnswer={onAnswer} />;
    case 'build':
      return <BuildExercise exercise={exercise} locked={locked} onChange={onChange} />;
    case 'type':
      return <TypeExercise exercise={exercise} locked={locked} onChange={onChange} onSubmit={onSubmit} />;
  }
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
    close: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
    flex: { flex: 1 },
    combo: { flexDirection: 'row', alignItems: 'center', gap: 2, minWidth: sz(40) },
    comboText: { fontSize: typography.body, fontFamily: fonts.black },
    retryTag: { fontSize: typography.small, fontFamily: fonts.bold, color: p.warningText, textAlign: 'center' },
    body: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
    bodyUnderSheet: { paddingBottom: sz(320) },
    resultBody: { alignItems: 'stretch', paddingTop: spacing.xxl },
    center: { alignItems: 'center' },
    title: { fontSize: typography.hero, fontFamily: fonts.black, color: p.text },
    resultTitle: { fontSize: typography.hero, fontFamily: fonts.black, textAlign: 'center' },
    subtitle: { fontSize: typography.large, fontFamily: fonts.black, color: p.text },
    stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    centerText: { textAlign: 'center' },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    error: { fontSize: typography.body, fontFamily: fonts.regular, color: p.dangerText },
    mistakes: { gap: spacing.sm, marginTop: spacing.md },
    mistake: { backgroundColor: p.card, borderRadius: radius.md, padding: spacing.md, borderWidth: 2, borderColor: p.border, gap: 2 },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, borderTopWidth: 2, borderColor: p.border },
    footerRow: { flexDirection: 'row', gap: spacing.md },
    footerStack: { gap: spacing.sm },
    backButton: { width: sz(120) },
  });
