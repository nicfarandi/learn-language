import { useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LESSONS } from '../../content/fr';
import type { Note } from '../content/types';
import type { Who } from './characters/Character';
import { playEffect, stopAudio } from '../services/audio';
import { setPref } from '../services/settings';
import { needsListening, type Exercise } from '../utils/exercises';
import type { Verdict } from '../utils/text';
import { fonts, spacing, typography, sz, touchTarget, usePalette, useStyles, type Palette } from '../theme';
import { Button } from './Button';
import { ConfirmSheet } from './ConfirmSheet';
import { Feedback } from './Feedback';
import { CloseIcon } from './Icons';
import { ProgressBar } from './ProgressBar';
import { ExerciseView } from './exercises/ExerciseView';
import { NeighbourContext } from './exercises/parts';

/** `missed`: for match pairs, the word ids that had a wrong tap. */
export type RunAnswer = { exercise: Exercise; verdict: Verdict; missed?: string[] };

/**
 * The exercise kinds this runner can show. Builders are given this list so a run never holds a kind that
 * has no screen here yet (a new kind gets a case in `ExerciseView` and a place in this list).
 */
export const PRACTICE_KINDS: readonly Exercise['kind'][] = [
  'pick', 'listen', 'gap', 'match', 'build', 'type', 'picture', 'write', 'dictation', 'order', 'pair',
];

/** Ids of the items answered right: for match, every pair without a wrong tap. */
export function rightItemIds(answers: readonly RunAnswer[]): string[] {
  return answers.flatMap((a) => (a.exercise.kind === 'match'
    ? a.exercise.pairs.map((x) => x.itemId).filter((x) => !(a.missed ?? []).includes(x))
    : a.verdict !== 'wrong' ? [a.exercise.itemId] : []));
}

let notesCache: Map<string, Note> | null = null;
/** Every rule card in the course, for the "Why" on a wrong answer (practice mixes lessons). */
function allNotes(): Map<string, Note> {
  notesCache ??= new Map(LESSONS.flatMap((l) => l.lesson.notes).map((n) => [n.id, n]));
  return notesCache;
}

/**
 * A practice-only run of exercises (checkpoint, warm-up): one question at a time, Check, feedback sheet,
 * then `onDone` with every answer and the minutes spent. Leaving halfway asks first.
 */
export function PracticeRun({ exercises, label, who, onDone }: {
  exercises: Exercise[]; label: string; who: Who; onDone: (answers: RunAnswer[], minutes: number) => void;
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const [queue, setQueue] = useState(() => exercises.filter((x) => PRACTICE_KINDS.includes(x.kind)));
  const [step, setStep] = useState(0);
  const [candidate, setCandidate] = useState<Verdict | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [answers, setAnswers] = useState<RunAnswer[]>([]);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [listeningOff, setListeningOff] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const notes = useMemo(() => allNotes(), []);
  const current = queue[step];

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setConfirmQuit(true); return true; });
    return () => sub.remove();
  }, []);
  useEffect(() => () => stopAudio(), []);

  const finish = (all: RunAnswer[]) => {
    playEffect('complete');
    onDone(all, Math.max(1, Math.round((Date.now() - startedAt) / 60000)));
  };

  // Guards against a fast double tap recording two answers before the buttons lock on re-render.
  const answered = useRef(false);
  const answer = (v: Verdict, missed?: string[]) => {
    if (answered.current || !current) return;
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
    if (step + 1 < queue.length) setStep(step + 1);
    else finish(answers);
  };
  // "Can't listen now": turns listening off and drops this run's listening questions (not counted as wrong).
  const cantListen = () => {
    stopAudio();
    void setPref('listening', false);
    setListeningOff(true);
    const rest = queue.slice(step).filter((x) => !needsListening(x));
    answered.current = false;
    setCandidate(null);
    if (rest.length === 0) { setQueue(queue.slice(0, step)); finish(answers); return; }
    setQueue([...queue.slice(0, step), ...rest]);
  };
  const note = (x: Exercise): Note | undefined =>
    x.kind === 'match' || !x.explain.noteId ? undefined : notes.get(x.explain.noteId);

  return (
    <NeighbourContext.Provider value={who}>
      <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
        <View style={s.header}>
          <Pressable onPress={() => setConfirmQuit(true)} accessibilityRole="button" accessibilityLabel="Leave" style={s.close} hitSlop={8}>
            <CloseIcon size={sz(24)} color={p.textMuted} />
          </Pressable>
          <View style={s.flex}><ProgressBar value={queue.length ? step / queue.length : 1} /></View>
        </View>
        <Text style={s.kicker}>{label} · {Math.min(step + 1, queue.length)} of {queue.length}</Text>
        <ScrollView contentContainerStyle={[s.body, verdict && s.bodyUnderSheet]} keyboardShouldPersistTaps="handled">
          {current && (
            <Animated.View key={current.id} entering={FadeInRight.duration(220)}>
              <ExerciseView exercise={current} locked={verdict !== null} onChange={setCandidate} onAnswer={answer} onSubmit={check} />
            </Animated.View>
          )}
        </ScrollView>
        <View style={s.footer}>
          {listeningOff && (
            <Text style={s.notice} accessibilityLiveRegion="polite">Listening is off. Turn it back on from Today or Settings.</Text>
          )}
          {current && current.kind !== 'match' && (
            <Button label="Check" kind="success" disabled={!candidate} onPress={check}
              accessibilityHint={candidate ? undefined : 'Choose an answer first'} />
          )}
          {current && needsListening(current) && !verdict && (
            <Button label="Can’t listen now" kind="ghost" onPress={cantListen}
              accessibilityHint="Turns listening off and skips listening questions" />
          )}
          {current?.kind === 'match' && <Text style={s.notice}>Find every pair to carry on.</Text>}
        </View>
        {verdict && current && (
          <Feedback verdict={verdict} explain={current.kind === 'match' ? undefined : current.explain}
            note={note(current)} onContinue={next} bottomInset={insets.bottom} />
        )}
        <ConfirmSheet
          visible={confirmQuit}
          title="Leaving already?"
          body="If you leave now, this starts again next time."
          stay="Keep going"
          leave="Leave"
          onStay={() => setConfirmQuit(false)}
          onLeave={() => { setConfirmQuit(false); stopAudio(); router.back(); }}
        />
      </SafeAreaView>
    </NeighbourContext.Provider>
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
    notice: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted, textAlign: 'center' },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.lg, borderTopWidth: 1, borderColor: p.border, gap: spacing.sm },
  });
