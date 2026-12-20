import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, FadeInRight, FadeOutLeft, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LESSONS, findLesson } from '../../content/fr';
import type { Note } from '../../src/content/types';
import { placeOf } from '../../src/content/places';
import { Button } from '../../src/components/Button';
import { Character } from '../../src/components/characters/Character';
import { ConfirmSheet } from '../../src/components/ConfirmSheet';
import { Feedback } from '../../src/components/Feedback';
import { CloseIcon } from '../../src/components/Icons';
import { LearnCard, type Card } from '../../src/components/LearnCard';
import { Postcard } from '../../src/components/Postcard';
import { ProgressBar } from '../../src/components/ProgressBar';
import { BuildExercise } from '../../src/components/exercises/BuildExercise';
import { ChoiceExercise } from '../../src/components/exercises/ChoiceExercise';
import { MatchExercise } from '../../src/components/exercises/MatchExercise';
import { NeighbourContext } from '../../src/components/exercises/parts';
import { TypeExercise } from '../../src/components/exercises/TypeExercise';
import { currentPrefs, setPref } from '../../src/services/settings';
import { addActivity } from '../../src/services/activity';
import { playEffect, stopAudio } from '../../src/services/audio';
import { getAllProgress, saveLessonResult } from '../../src/services/progress';
import { buildExercises, buildReview, type Exercise } from '../../src/utils/exercises';
import { clearReviewed, getReviewIds } from '../../src/services/review';
import { reviewItems } from '../../src/utils/review';
import { lessonXp } from '../../src/utils/streak';
import type { Verdict } from '../../src/utils/text';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

/** `missed`: for match pairs, the word ids that had a wrong tap. */
type Answer = { exercise: Exercise; verdict: Verdict; missed?: string[] };
type Phase = 'learn' | 'practice' | 'result';
const CARD_LABEL: Record<Card['kind'], string> = { word: 'New word', note: 'How it works', visual: 'Picture it', reading: 'Read and listen' };
/** Wall-clock time, for the minutes shown at the end; called only from event handlers. */
const now = () => Date.now();

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ref = findLesson(id ?? '');
  const s = useStyles(makeStyles);

  if (id === 'review') return <ReviewLoader />;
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

/** Quick review: loads the items missed before, then runs them as a practice-only lesson. */
function ReviewLoader() {
  const s = useStyles(makeStyles);
  const [review, setReview] = useState<Exercise[] | null>(null);
  useEffect(() => {
    let live = true;
    getReviewIds()
      .then((ids) => {
        const { words, gaps } = reviewItems(LESSONS.map((l) => l.lesson), ids);
        const earlier = LESSONS.flatMap((l) => l.lesson.words);
        if (live) setReview(buildReview(words, gaps, earlier, ids.length * 7919 + words.length, { listen: currentPrefs().listening }));
      })
      .catch(() => { if (live) setReview([]); });
    return () => { live = false; };
  }, []);
  if (review === null) return <SafeAreaView style={s.screen} />;
  if (review.length === 0) {
    return (
      <SafeAreaView style={[s.screen, s.body, s.center]}>
        <Character who="minou" mood="cheer" size={sz(140)} />
        <Text style={s.resultTitle}>Nothing to review!</Text>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }
  return <Lesson lessonId={LESSONS[0].lesson.id} review={review} />;
}

function Lesson({ lessonId, review }: { lessonId: string; review?: Exercise[] }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const { lesson, unit, index } = findLesson(lessonId)!;
  const place = placeOf(review ? 'review' : unit.id);

  // One card per new word, then the rules, the visuals, and last the things to read.
  const cards: Card[] = useMemo(
    () => [
      ...lesson.words.map((word) => ({ kind: 'word' as const, word })),
      ...lesson.notes.map((note) => ({ kind: 'note' as const, note })),
      ...(lesson.visuals ?? []).map((visual) => ({ kind: 'visual' as const, visual })),
      ...(lesson.readings ?? []).map((reading) => ({ kind: 'reading' as const, reading })),
    ],
    [lesson],
  );
  // A review mixes items from every lesson, so its "Why" notes come from the whole course.
  const notesById = useMemo(
    () => new Map<string, Note>((review ? LESSONS.flatMap((l) => l.lesson.notes) : lesson.notes).map((n) => [n.id, n])),
    [lesson, review],
  );

  const [phase, setPhase] = useState<Phase>(review ? 'practice' : 'learn');
  const [card, setCard] = useState(0);
  // A fresh order every time the lesson is opened; built once, in the state initialiser.
  const [queue, setQueue] = useState<Exercise[]>(() => {
    if (review) return review;
    const earlier = LESSONS.slice(0, index).flatMap((l) => l.lesson.words);
    return buildExercises(lesson, earlier, Date.now() % 2147483647, { listen: currentPrefs().listening });
  });
  const [retrying, setRetrying] = useState(false);
  const [step, setStep] = useState(0);
  /** What the current answer would be if checked now; null until the learner has chosen something. */
  const [candidate, setCandidate] = useState<Verdict | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [minutes, setMinutes] = useState(0);
  const [stamps, setStamps] = useState(0);

  const current = queue[step];
  const score = answers.filter((a) => a.verdict !== 'wrong').length;
  const mistakes = answers.filter((a) => a.verdict === 'wrong');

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

  const finish = (all: Answer[]) => {
    setPhase('result');
    const spent = Math.max(1, Math.round((now() - startedAt) / 60000));
    setMinutes(spent);
    playEffect('complete');
    // Only the first full run counts as the lesson's score; "Practise mistakes" is extra practice.
    const right = all.filter((a) => a.verdict !== 'wrong').length;
    const save = async () => {
      if (review) {
        // Items answered right leave the review list; for match, every pair without a wrong tap.
        const fixed = all.flatMap((a) => (a.exercise.kind === 'match'
          ? a.exercise.pairs.map((x) => x.itemId).filter((x) => !(a.missed ?? []).includes(x))
          : a.verdict !== 'wrong' ? [a.exercise.itemId] : []));
        await clearReviewed(fixed);
        await addActivity(5, spent);
        return;
      }
      if (!retrying) {
        const wrong = all
          .filter((a) => a.verdict === 'wrong')
          .flatMap((a) =>
            a.exercise.kind === 'match'
              ? (a.missed ?? []).map((itemId) => ({ itemId, kind: 'match' }))
              : [{ itemId: a.exercise.itemId, kind: a.exercise.kind }],
          );
        await saveLessonResult(lesson.id, right, all.length, wrong);
      }
      await addActivity(retrying ? 5 : lessonXp(right, all.length), spent);
      const progress = await getAllProgress();
      setStamps(unit.lessons.filter((l) => progress[l.id]).length);
    };
    save().catch((e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)));
  };

  const advance = (all: Answer[]) => {
    stopAudio();
    answered.current = false;
    setVerdict(null);
    setCandidate(null);
    if (step + 1 < queue.length) setStep(step + 1);
    else finish(all);
  };
  const next = () => advance(answers);
  // "Can't listen now": turns listening off and drops this run's listening questions (not counted as wrong).
  const [listeningOff, setListeningOff] = useState(false);
  const cantListen = () => {
    stopAudio();
    void setPref('listening', false);
    setListeningOff(true);
    const rest = queue.slice(step).filter((x) => x.kind !== 'listen');
    answered.current = false;
    setCandidate(null);
    if (rest.length === 0) { setQueue(queue.slice(0, step)); finish(answers); return; }
    setQueue([...queue.slice(0, step), ...rest]);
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
  const practiceOnly = retrying || Boolean(review);
  const progress = phase === 'learn'
    ? (card / cards.length) * 0.3
    : phase === 'practice' ? (practiceOnly ? 0 : 0.3) + (step / queue.length) * (practiceOnly ? 1 : 0.7) : 1;

  if (phase === 'result') {
    const accuracy = answers.length ? Math.round((score / answers.length) * 100) : 100;
    return (
      <SafeAreaView style={[s.screen, { backgroundColor: p.warningMuted }]} edges={['top', 'bottom']}>
        <Stack.Screen options={{ headerShown: false }} />
        <ScrollView contentContainerStyle={[s.body, s.resultBody]}>
          <Animated.View entering={ZoomIn.springify().damping(10)} style={s.center}>
            <Character who="minou" mood="cheer" size={sz(160)} />
          </Animated.View>
          <Animated.Text entering={FadeIn.delay(150)} style={s.resultTitle} accessibilityRole="header">
            {review ? 'Review done!' : retrying ? 'Practice done!' : accuracy >= 90 ? 'C’est parfait !' : 'Bien joué !'}
          </Animated.Text>
          <Text style={s.mutedCenter}>{review || retrying ? 'Those words should feel a little easier now.' : lesson.goal}</Text>
          {!retrying && !review && <Postcard place={place} stamps={stamps} total={unit.lessons.length} />}
          <View style={s.stats}>
            <Stat value={String(minutes)} label={minutes === 1 ? 'minute' : 'minutes'} />
            {!review && <Stat value={String(lesson.words.length)} label="new words" />}
            <Stat value={`${accuracy}%`} label="right" color={p.successText} />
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
                      <Text style={s.small}>{x.explain.en}</Text>
                      {explainNote(x) && <Text style={s.small}>Why: {explainNote(x)!.title}</Text>}
                    </>
                  )}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
        <View style={[s.footer, s.footerStack, { borderColor: 'transparent' }]}>
          {mistakes.length > 0 && <Button label="Practise mistakes" kind="secondary" onPress={retryMistakes} />}
          <Button label="Back to town" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <NeighbourContext.Provider value={place.who}>
      <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={s.header}>
          <Pressable onPress={askToLeave} accessibilityRole="button" accessibilityLabel="Leave lesson" style={s.close} hitSlop={8}>
            <CloseIcon size={sz(24)} color={p.textMuted} />
          </Pressable>
          <View style={s.flex}>
            <ProgressBar value={progress} />
          </View>
        </View>
        <Text style={s.kicker}>
          {phase === 'learn'
            ? `${CARD_LABEL[cards[card].kind]} · ${card + 1} of ${cards.length}`
            : review ? 'Quick review' : retrying ? 'Practising your mistakes' : `${place.name} · ${lesson.title}`}
        </Text>

        <ScrollView contentContainerStyle={[s.body, verdict && s.bodyUnderSheet]} keyboardShouldPersistTaps="handled">
          {phase === 'learn' && (
            <Animated.View key={`card-${card}`} entering={FadeInRight.duration(220)} exiting={FadeOutLeft.duration(150)}>
              <LearnCard card={cards[card]} place={place} />
            </Animated.View>
          )}
          {phase === 'practice' && current && (
            <Animated.View key={`${current.id}-${retrying}`} entering={FadeInRight.duration(220)}>
              <ExerciseView exercise={current} locked={verdict !== null} onChange={setCandidate} onAnswer={answer} onSubmit={check} />
            </Animated.View>
          )}
        </ScrollView>

        <View style={[s.footer, s.footerGap, phase === 'learn' && s.footerRow]}>
          {phase === 'learn' && (
            <>
              {card > 0 && (
                <View style={s.backButton}>
                  <Button label="Back" kind="secondary" onPress={() => setCard(card - 1)} />
                </View>
              )}
              <View style={s.flex}>
                {card + 1 < cards.length ? (
                  <Button label="Got it" onPress={() => setCard(card + 1)} />
                ) : (
                  <Button label="Let’s practise" kind="success" onPress={() => setPhase('practice')} />
                )}
              </View>
            </>
          )}
          {listeningOff && phase === 'practice' && (
            <Text style={s.notice} accessibilityLiveRegion="polite">Listening is off. Turn it back on from Today or Settings.</Text>
          )}
          {phase === 'practice' && current && current.kind !== 'match' && (
            <Button label="Check" kind="success" disabled={!candidate} onPress={check}
              accessibilityHint={candidate ? undefined : 'Choose an answer first'} />
          )}
          {phase === 'practice' && current?.kind === 'listen' && !verdict && (
            <Button label="Can’t listen now" kind="ghost" onPress={cantListen}
              accessibilityHint="Turns listening off and skips listening questions" />
          )}
          {phase === 'practice' && current?.kind === 'match' && (
            <Text style={s.mutedCenter}>Find every pair to carry on.</Text>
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
          title="Leaving already?"
          body="Minou will wait here. If you leave now, this lesson starts again next time."
          stay="Keep going"
          leave="Leave lesson"
          onStay={() => setConfirmQuit(false)}
          onLeave={() => { setConfirmQuit(false); stopAudio(); router.back(); }}
        />
      </SafeAreaView>
    </NeighbourContext.Provider>
  );
}

function Stat({ value, label, color }: { value: string; label: string; color?: string }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.stat} accessible accessibilityLabel={`${value} ${label}`}>
      <Text style={[s.statValue, color ? { color } : null]}>{value}</Text>
      <Text style={s.small}>{label}</Text>
    </View>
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
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
    close: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
    flex: { flex: 1 },
    kicker: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted, paddingHorizontal: spacing.lg, marginTop: spacing.xs },
    body: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
    bodyUnderSheet: { paddingBottom: sz(320) },
    resultBody: { paddingTop: spacing.xl },
    center: { alignItems: 'center' },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    resultTitle: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    subtitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    stats: { flexDirection: 'row', gap: spacing.sm },
    stat: { flex: 1, backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.md, ...cardShadow(p) },
    statValue: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    mutedCenter: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    error: { fontSize: typography.body, fontFamily: fonts.regular, color: p.dangerText },
    mistakes: { gap: spacing.sm },
    mistake: { backgroundColor: p.card, borderRadius: radius.md, padding: spacing.md, gap: 2, ...cardShadow(p) },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    notice: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted, textAlign: 'center' },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, borderTopWidth: 1, borderColor: p.border },
    footerRow: { flexDirection: 'row', gap: spacing.md },
    footerGap: { gap: spacing.sm },
    footerStack: { gap: spacing.sm },
    backButton: { width: sz(120) },
  });
