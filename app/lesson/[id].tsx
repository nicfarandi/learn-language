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
import { CultureBonus, JokePostcard, Postcard, ShareButton } from '../../src/components/Postcard';
import { JOKES } from '../../src/content/jokes';
import { ProgressBar } from '../../src/components/ProgressBar';
import { ExerciseView } from '../../src/components/exercises/ExerciseView';
import { NeighbourContext } from '../../src/components/exercises/parts';
import { WritingTask } from '../../src/components/WritingTask';
import { currentPrefs, setPref } from '../../src/services/settings';
import { addActivity } from '../../src/services/activity';
import { playEffect, stopAudio } from '../../src/services/audio';
import { getAllProgress, saveLessonResult } from '../../src/services/progress';
import {
  buildExercises, buildReview, canRetry, learnBlocks, needsListening, typeKnownGaps, type Exercise,
} from '../../src/utils/exercises';
import { clearReviewed, getKnownIds, getReviewIds, forgetKnown, markKnown } from '../../src/services/review';
import { reviewItems } from '../../src/utils/review';
import { postcardMessage } from '../../src/utils/share';
import { dayKey, lessonXp } from '../../src/utils/streak';
import { culturesUpTo, surpriseFor, type Surprise } from '../../src/utils/surprise';
import type { Verdict } from '../../src/utils/text';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

/**
 * `missed`: for match pairs, the word ids that had a wrong tap. `secondTry`: wrong at first, right on the one
 * retry (recorded as wrong: only a first-try answer counts).
 */
type Answer = { exercise: Exercise; verdict: Verdict; missed?: string[]; secondTry?: boolean };
type Phase = 'learn' | 'practice' | 'result';
/** The Learn phase: cards, and from B2 a few quick questions after each block of word cards. */
type LearnStep = { kind: 'card'; card: Card } | { kind: 'check'; exercise: Exercise };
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
        const { words, gaps, questions } = reviewItems(LESSONS.map((l) => l.lesson), ids);
        const earlier = LESSONS.flatMap((l) => l.lesson.words);
        if (live) {
          setReview(buildReview(words, gaps, earlier, ids.length * 7919 + words.length, { listen: currentPrefs().listening, questions }));
        }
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
  const stampsInUnit = unit.lessons.length;

  // A fresh order every time the lesson is opened.
  const [seed] = useState(() => Date.now() % 2147483647);
  const earlier = useMemo(() => LESSONS.slice(0, index).flatMap((l) => l.lesson.words), [index]);
  // One card per new word, then the rules, the visuals, and last the things to read. From B2 the word cards
  // come in blocks of 5, each followed by 2–3 quick questions on its words.
  const steps: LearnStep[] = useMemo(() => {
    const card = (c: Card): LearnStep => ({ kind: 'card', card: c });
    const blocks = review ? null : learnBlocks(lesson, earlier, seed, { listen: currentPrefs().listening });
    const words: LearnStep[] = blocks
      ? blocks.flatMap((b) => [
        ...b.words.map((word) => card({ kind: 'word', word })),
        ...b.checks.map((exercise): LearnStep => ({ kind: 'check', exercise })),
      ])
      : lesson.words.map((word) => card({ kind: 'word', word }));
    return [
      ...words,
      ...lesson.notes.map((note) => card({ kind: 'note', note })),
      ...(lesson.visuals ?? []).map((visual) => card({ kind: 'visual', visual })),
      ...(lesson.readings ?? []).map((reading) => card({ kind: 'reading', reading })),
    ];
  }, [lesson, earlier, seed, review]);
  const checks = useMemo(() => steps.filter((x) => x.kind === 'check').map((x) => (x.kind === 'check' ? x.exercise.id : '')), [steps]);
  // A review mixes items from every lesson, so its "Why" notes come from the whole course.
  const notesById = useMemo(
    () => new Map<string, Note>((review ? LESSONS.flatMap((l) => l.lesson.notes) : lesson.notes).map((n) => [n.id, n])),
    [lesson, review],
  );

  const [phase, setPhase] = useState<Phase>(review ? 'practice' : 'learn');
  const [learnAt, setLearnAt] = useState(0);
  // Built once, in the state initialiser; gaps known from earlier runs turn typed when practice starts.
  const [queue, setQueue] = useState<Exercise[]>(() => {
    if (review) return review;
    return buildExercises(lesson, earlier, seed, { listen: currentPrefs().listening });
  });
  const [known, setKnown] = useState<ReadonlySet<string> | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [step, setStep] = useState(0);
  /** What the current answer would be if checked now; null until the learner has chosen something. */
  const [candidate, setCandidate] = useState<Verdict | null>(null);
  /** The option chosen or text typed for the candidate, to cross out a wrong option on the second try. */
  const [candidateValue, setCandidateValue] = useState<string | undefined>(undefined);
  /** The question on its second (last) try, with the options already tried. */
  const [second, setSecond] = useState<{ id: string; struck: string[] } | null>(null);
  const [bonus, setBonus] = useState<Surprise | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [minutes, setMinutes] = useState(0);
  const [stamps, setStamps] = useState(0);

  const current = queue[step];
  const learnStep = steps[learnAt];
  const onSecondTry = Boolean(current && second?.id === current.id);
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
  // Gaps answered right in an earlier run are asked without options.
  useEffect(() => {
    if (review) return;
    let live = true;
    getKnownIds().then((ids) => { if (live) setKnown(ids); }).catch(() => {});
    return () => { live = false; };
  }, [review]);

  // Guards against a fast double tap recording two answers before the buttons lock on re-render.
  const answered = useRef(false);
  const answer = (v: Verdict, missed?: string[]) => {
    if (answered.current) return;
    answered.current = true;
    setVerdict(v);
    // Only a first-try answer counts as right; a right second try is cheered but saved as a mistake.
    const entry: Answer = onSecondTry ? { exercise: current, verdict: 'wrong', secondTry: v !== 'wrong' } : { exercise: current, verdict: v, missed };
    setAnswers((a) => [...a, entry]);
    playEffect(v === 'wrong' ? 'wrong' : 'correct');
  };
  const choose = (v: Verdict | null, value?: string) => {
    setCandidate(v);
    setCandidateValue(value);
  };
  const check = () => {
    if (!candidate || answered.current) return;
    // One more try on a wrong pick, gap or typed word, before the answer is shown.
    if (candidate === 'wrong' && canRetry(current) && !onSecondTry) {
      playEffect('wrong');
      const pickedOption = current.kind === 'pick' || (current.kind === 'gap' && !current.typed);
      setSecond({ id: current.id, struck: pickedOption && candidateValue !== undefined ? [candidateValue] : [] });
      setCandidate(null);
      setCandidateValue(undefined);
      return;
    }
    answer(candidate);
  };

  // Quick questions in the Learn phase: checked and explained, but not scored or saved.
  const checkLearn = () => {
    if (!candidate || verdict) return;
    setVerdict(candidate);
    playEffect(candidate === 'wrong' ? 'wrong' : 'correct');
  };
  const startPractice = () => {
    stopAudio();
    setVerdict(null);
    setCandidate(null);
    setCandidateValue(undefined);
    if (known) setQueue((q) => typeKnownGaps(q, known));
    setPhase('practice');
  };
  const shownChecks = useRef(new Set<number>());
  const nextLearn = () => {
    stopAudio();
    setVerdict(null);
    setCandidate(null);
    setCandidateValue(undefined);
    shownChecks.current.add(learnAt);
    // Quick questions already answered are skipped when the learner goes back and forward again.
    let to = learnAt + 1;
    while (to < steps.length && steps[to].kind !== 'card' && shownChecks.current.has(to)) to++;
    if (to < steps.length) setLearnAt(to);
    else startPractice();
  };
  // Back skips the quick questions: they are asked once, on the way forward.
  const backLearn = () => {
    const back = steps.slice(0, learnAt).map((x, i) => (x.kind === 'card' ? i : -1)).filter((i) => i >= 0);
    if (back.length) setLearnAt(back[back.length - 1]);
  };

  const finish = (all: Answer[]) => {
    setPhase('result');
    const spent = Math.max(1, Math.round((now() - startedAt) / 60000));
    setMinutes(spent);
    playEffect('complete');
    // Only the first full run counts as the lesson's score; "Practise mistakes" is extra practice.
    const right = all.filter((a) => a.verdict !== 'wrong').length;
    // Now and then a bonus: the same lesson on the same day gives the same one, whatever the score.
    if (!review && !retrying) {
      const cultures = culturesUpTo(LESSONS.map((l) => l.lesson), lesson.id);
      setBonus(surpriseFor(lesson.id, dayKey(new Date()), cultures, JOKES));
    }
    // Gaps right on the first try are typed next time; a gap missed again goes back to multiple choice.
    const knownGaps = all.flatMap((a) => (a.exercise.kind === 'gap' && a.verdict !== 'wrong' ? [a.exercise.itemId] : []));
    const missedGaps = all.flatMap((a) => (a.exercise.kind === 'gap' && a.verdict === 'wrong' ? [a.exercise.itemId] : []));
    // Saved after the lesson result, and on its own: a failure here must never cost the learner their stamp.
    const saveKnown = () => markKnown(knownGaps).then(() => forgetKnown(missedGaps)).catch(() => {});
    const save = async () => {
      if (review) {
        // Items answered right leave the review list; for match, every pair without a wrong tap.
        const fixed = all.flatMap((a) => (a.exercise.kind === 'match'
          ? a.exercise.pairs.map((x) => x.itemId).filter((x) => !(a.missed ?? []).includes(x))
          : a.verdict !== 'wrong' ? [a.exercise.itemId] : []));
        await clearReviewed(fixed);
        await addActivity(5, spent);
        await saveKnown();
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
      await saveKnown();
    };
    save().catch((e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)));
  };

  const advance = (all: Answer[]) => {
    stopAudio();
    answered.current = false;
    setVerdict(null);
    setCandidate(null);
    setCandidateValue(undefined);
    setSecond(null);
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
    const rest = queue.slice(step).filter((x) => !needsListening(x));
    answered.current = false;
    setCandidate(null);
    setCandidateValue(undefined);
    setSecond(null);
    if (rest.length === 0) { setQueue(queue.slice(0, step)); finish(answers); return; }
    setQueue([...queue.slice(0, step), ...rest]);
  };

  const retryMistakes = () => {
    setQueue(mistakes.map((m) => m.exercise));
    setAnswers([]);
    setStep(0);
    answered.current = false;
    setCandidate(null);
    setCandidateValue(undefined);
    setSecond(null);
    setBonus(null);
    setRetrying(true);
    setPhase('practice');
    setStartedAt(now());
  };

  const explainNote = (x: Exercise): Note | undefined =>
    x.kind === 'match' ? undefined : x.explain.noteId ? notesById.get(x.explain.noteId) : undefined;

  // One bar across the whole lesson: learn cards are the first third, practice the rest.
  const practiceOnly = retrying || Boolean(review);
  const progress = phase === 'learn'
    ? (learnAt / steps.length) * 0.3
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
          {!retrying && !review && <Postcard place={place} stamps={stamps} total={stampsInUnit} />}
          {!retrying && !review && stamps >= stampsInUnit && (
            <ShareButton message={postcardMessage(place, stamps, stampsInUnit)} />
          )}
          {bonus?.kind === 'joke' && <JokePostcard place={place} joke={bonus.joke} />}
          {bonus?.kind === 'culture' && <CultureBonus reading={bonus.reading} />}
          <View style={s.stats}>
            <Stat value={String(minutes)} label={minutes === 1 ? 'minute' : 'minutes'} />
            {!review && <Stat value={String(lesson.words.length)} label="new words" />}
            <Stat value={`${accuracy}%`} label="right" color={p.successText} />
          </View>
          {saveError && <Text style={s.error}>Could not save your progress: {saveError}</Text>}
          {mistakes.length > 0 && (
            <View style={s.mistakes}>
              <Text style={s.subtitle}>Worth another look</Text>
              {mistakes.map(({ exercise: x, secondTry }) => (
                <View key={x.id} style={s.mistake}>
                  {x.kind === 'match' ? (
                    <Text style={s.fr}>Match the pairs</Text>
                  ) : (
                    <>
                      <Text style={s.fr}>{x.explain.fr}</Text>
                      <Text style={s.small}>{x.explain.en}</Text>
                      {explainNote(x) && <Text style={s.small}>Why: {explainNote(x)!.title}</Text>}
                      {secondTry && <Text style={s.small}>Right on the second try</Text>}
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
            ? learnStep.kind === 'card'
              ? `${CARD_LABEL[learnStep.card.kind]} · ${learnAt + 1} of ${steps.length}`
              : `Quick check · ${checks.indexOf(learnStep.exercise.id) + 1} of ${checks.length}`
            : review ? 'Quick review' : retrying ? 'Practising your mistakes' : `${place.name} · ${lesson.title}`}
        </Text>

        <ScrollView contentContainerStyle={[s.body, verdict && s.bodyUnderSheet]} keyboardShouldPersistTaps="handled">
          {phase === 'learn' && learnStep.kind === 'card' && (
            <Animated.View key={`card-${learnAt}`} entering={FadeInRight.duration(220)} exiting={FadeOutLeft.duration(150)}>
              <LearnCard card={learnStep.card} place={place} />
            </Animated.View>
          )}
          {phase === 'learn' && learnStep.kind === 'check' && (
            <Animated.View key={`check-${learnAt}`} entering={FadeInRight.duration(220)}>
              <ExerciseView exercise={learnStep.exercise} locked={verdict !== null} onChange={choose} onAnswer={() => {}} onSubmit={checkLearn} />
            </Animated.View>
          )}
          {/* The lesson's writing task, under its last learn card. */}
          {phase === 'learn' && learnAt === steps.length - 1 && learnStep.kind === 'card' && lesson.writing && (
            <WritingTask key={lesson.writing.id} task={lesson.writing} />
          )}
          {phase === 'practice' && current && (
            <Animated.View key={`${current.id}-${retrying}-${onSecondTry ? 2 : 1}`} entering={FadeInRight.duration(220)}>
              <ExerciseView exercise={current} locked={verdict !== null} onChange={choose} onAnswer={answer} onSubmit={check}
                struck={onSecondTry ? second?.struck : undefined} />
            </Animated.View>
          )}
        </ScrollView>

        <View style={[s.footer, s.footerGap, phase === 'learn' && s.footerRow]}>
          {phase === 'learn' && learnStep.kind === 'card' && (
            <>
              {learnAt > 0 && (
                <View style={s.backButton}>
                  <Button label="Back" kind="secondary" onPress={backLearn} />
                </View>
              )}
              <View style={s.flex}>
                {learnAt + 1 < steps.length ? (
                  <Button label="Got it" onPress={nextLearn} />
                ) : (
                  <Button label="Let’s practise" kind="success" onPress={startPractice} />
                )}
              </View>
            </>
          )}
          {phase === 'learn' && learnStep.kind === 'check' && learnStep.exercise.kind !== 'match' && (
            <View style={s.flex}>
              <Button label="Check" kind="success" disabled={!candidate} onPress={checkLearn}
                accessibilityHint={candidate ? undefined : 'Choose an answer first'} />
            </View>
          )}
          {phase === 'practice' && onSecondTry && !verdict && (
            <Text style={s.retry} accessibilityLiveRegion="polite">Not quite. Have one more go.</Text>
          )}
          {listeningOff && phase === 'practice' && (
            <Text style={s.notice} accessibilityLiveRegion="polite">Listening is off. Turn it back on from Today or Settings.</Text>
          )}
          {phase === 'practice' && current && current.kind !== 'match' && (
            <Button label="Check" kind="success" disabled={!candidate} onPress={check}
              accessibilityHint={candidate ? undefined : 'Choose an answer first'} />
          )}
          {phase === 'practice' && current && needsListening(current) && !verdict && (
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
            heading={onSecondTry && verdict !== 'wrong' ? (verdict === 'right' ? 'Got it on the second try!' : 'Second try! Mind the spelling:') : undefined}
          />
        )}
        {verdict && phase === 'learn' && learnStep.kind === 'check' && (
          <Feedback
            verdict={verdict}
            explain={learnStep.exercise.kind === 'match' ? undefined : learnStep.exercise.explain}
            onContinue={nextLearn}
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
    retry: { fontSize: typography.body, fontFamily: fonts.bold, color: p.dangerText, textAlign: 'center' },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, borderTopWidth: 1, borderColor: p.border },
    footerRow: { flexDirection: 'row', gap: spacing.md },
    footerGap: { gap: spacing.sm },
    footerStack: { gap: spacing.sm },
    backButton: { width: sz(120) },
  });
