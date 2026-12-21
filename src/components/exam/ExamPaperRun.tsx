import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ExamPaper } from '../../content/exam';
import type { Reading, ReadingQuestion, TextLine, Writing } from '../../content/types';
import { useCountdown } from '../../hooks/useCountdown';
import { sayFrench, sayFrenchLines, stopAudio } from '../../services/audio';
import {
  MAX_PLAYS, PAPER_LABEL, examQuestionAnswered, examQuestionRight, formatClock, formatMinutes, formatScore, isQuestionPaper,
  scoreChecklistPaper, scoreQuestionPaper, tallyQuestions, type PaperAnswers, type PaperResult,
} from '../../utils/exam';
import { canProve, countWords, isTrueFalse, wordCountState, type QuestionAnswer } from '../../utils/reading';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../theme';
import { Button } from '../Button';
import { ConfirmSheet } from '../ConfirmSheet';
import { CheckIcon, CloseIcon, HeadphonesIcon, SpeakerIcon } from '../Icons';
import { Pressable3D } from '../ui/Pressable3D';

/** ready: the paper's instructions; prep: speaking preparation; work: the timed paper; review: marks. */
type Stage = 'ready' | 'prep' | 'work' | 'review';

type Props = {
  paper: ExamPaper;
  /** "DELF A2 · paper 1 of 4". */
  label: string;
  /** The last button, after the marks: "Next paper", "See your result". */
  doneLabel: string;
  onDone: (result: PaperResult, minutes: number) => void;
  onQuit: () => void;
};

/**
 * One paper of a practice exam, timed like the real one. The clock can be paused (the paper hides while it
 * is). Listening: each document plays twice at most and its text shows only after the paper is handed in.
 * Reading: the text is shown; a true-or-false answer also needs the line that proves it. Answers can be
 * changed until the paper is handed in, then they are marked. Writing and speaking: write or prepare, then
 * compare with a model answer and tick the official checklist, which gives a self-estimated mark.
 */
export function ExamPaperRun({ paper, label, doneLabel, onDone, onQuit }: Props) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const questionPaper = isQuestionPaper(paper);
  const docs = paper.documents ?? [];
  const tasks = paper.tasks ?? [];

  const [stage, setStage] = useState<Stage>('ready');
  const [timeUp, setTimeUp] = useState(false);
  const [answers, setAnswers] = useState<PaperAnswers>([]);
  const [texts, setTexts] = useState<string[]>([]);
  const [ticked, setTicked] = useState<number[][]>([]);
  const [plays, setPlays] = useState<number[]>([]);
  const [playing, setPlaying] = useState<number | null>(null);
  const [proving, setProving] = useState<{ d: number; i: number } | null>(null);
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [confirmHandIn, setConfirmHandIn] = useState(false);
  const stopRun = useRef<(() => void) | null>(null);
  const startedAt = useRef(0);
  const scroll = useRef<ScrollViewInstance>(null);
  // What happens when the clock runs out depends on the stage; set after each render, below.
  const onExpire = useRef<() => void>(() => {});
  const clock = useCountdown(useCallback(() => onExpire.current(), []));

  const stopPlaying = (refund: boolean) => {
    if (playing === null) return;
    if (refund) setPlays((prev) => prev.map((n, i) => (i === playing ? Math.max(0, n - 1) : n)));
    stopRun.current?.();
    stopRun.current = null;
    setPlaying(null);
  };

  const handIn = () => {
    stopPlaying(false);
    clock.stop();
    setProving(null);
    setConfirmHandIn(false);
    setStage('review');
  };

  const startWork = () => {
    setStage('work');
    clock.start(paper.minutes * 60);
  };

  useEffect(() => {
    onExpire.current = () => {
      if (stage === 'prep') {
        startWork();
      } else if (stage === 'work') {
        setTimeUp(true);
        handIn();
      }
    };
  });

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setConfirmQuit(true); return true; });
    return () => sub.remove();
  }, []);
  useEffect(() => () => { stopRun.current?.(); stopAudio(); }, []);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [stage]);

  const timed = stage === 'prep' || stage === 'work';
  const paused = timed && !clock.running;

  const start = () => {
    startedAt.current = Date.now();
    if (paper.kind === 'speaking' && paper.prepMinutes) {
      setStage('prep');
      clock.start(paper.prepMinutes * 60);
    } else {
      startWork();
    }
  };

  const pause = () => {
    // A document cut short by the pause doesn't use up one of its plays.
    stopPlaying(true);
    clock.pause();
  };

  const play = (d: number) => {
    if (playing !== null || (plays[d] ?? 0) >= MAX_PLAYS) return;
    const lines = docs[d].lines.map((l) => l.fr).filter((t) => t.trim());
    setPlays((prev) => { const next = [...prev]; next[d] = (next[d] ?? 0) + 1; return next; });
    setPlaying(d);
    stopRun.current = sayFrenchLines(lines, () => setPlaying((cur) => (cur === d ? null : cur)));
  };

  const answer = (d: number, i: number, patch: QuestionAnswer) =>
    setAnswers((prev) => {
      const next = prev.map((row) => [...row]);
      next[d] ??= [];
      next[d][i] = { ...next[d][i], ...patch };
      return next;
    });

  const pickTruth = (d: number, i: number, truth: boolean) => {
    answer(d, i, { truth });
    // In reading, the proof comes next: tap its line in the text.
    if (paper.kind === 'reading' && answers[d]?.[i]?.line === undefined) setProving({ d, i });
  };

  const tapLine = (d: number, i: number, line: TextLine) => {
    if (stage === 'work' && proving?.d === d && canProve(docs[d].lines, i)) {
      answer(d, proving.i, { line: i });
      setProving(null);
    } else if (stage === 'review') {
      sayFrench(line.fr);
    }
  };

  const toggleTick = (t: number, c: number) =>
    setTicked((prev) => {
      const next = [...prev];
      const cur = next[t] ?? [];
      next[t] = cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c];
      return next;
    });

  const result = questionPaper ? scoreQuestionPaper(paper, answers) : scoreChecklistPaper(paper, ticked);
  const tally = questionPaper ? tallyQuestions(paper, answers) : null;
  const finish = () => onDone(result, minutesSince(startedAt.current));

  // Question numbers run on across the paper's documents.
  const firstNumber = docs.map((_, d) => docs.slice(0, d).reduce((n, doc) => n + (doc.questions?.length ?? 0), 0) + 1);

  const handInBody = () => {
    const time = `${formatClock(clock.left)} left.`;
    if (tally) return `${tally.answered} of ${tally.total} questions answered. ${time} Answers can’t be changed after this.`;
    if (paper.kind === 'writing') {
      const short = tasks.filter((t, i) => countWords(texts[i] ?? '') < t.minWords).length;
      return `${short ? `${short} ${short === 1 ? 'text is' : 'texts are'} under the length asked for. ` : ''}${time}`;
    }
    return `${time} Then compare with a model answer.`;
  };

  let body;
  if (stage === 'ready') {
    body = (
      <View style={s.card}>
        <Text style={s.kind}>{PAPER_LABEL[paper.kind]}</Text>
        <Text style={s.title} accessibilityRole="header">{paper.title}</Text>
        <Text style={s.text}>{paper.intro}</Text>
        <View style={s.facts}>
          <Fact label="Time" value={formatMinutes(paper.minutes)} />
          {paper.prepMinutes ? <Fact label="Preparation" value={formatMinutes(paper.prepMinutes)} /> : null}
          <Fact label="Marks" value={String(paper.maxScore)} />
        </View>
        <Text style={s.small}>{READY_TIP[paper.kind]}</Text>
      </View>
    );
  } else if (paused) {
    body = (
      <View style={[s.card, s.center]}>
        <Text style={s.title}>Paused</Text>
        <Text style={[s.small, s.centerText]}>The paper is hidden while the clock is stopped. {formatClock(clock.left)} left.</Text>
        <Button label="Resume" onPress={clock.resume} />
      </View>
    );
  } else if (questionPaper) {
    body = (
      <>
        {stage === 'review' && tally && (
          <View style={[s.card, s.center]} accessibilityLiveRegion="polite">
            {timeUp && <Text style={s.warn}>Time’s up: the paper was handed in.</Text>}
            <Text style={s.big}>{formatScore(result.score)} / {paper.maxScore}</Text>
            <Text style={s.small}>{tally.right} of {tally.total} questions right</Text>
          </View>
        )}
        {docs.map((doc, d) => (
          <View key={doc.id} style={s.section}>
            <DocumentBlock doc={doc} kind={paper.kind} stage={stage} plays={plays[d] ?? 0} playing={playing === d}
              busy={playing !== null} proving={proving?.d === d ? firstNumber[d] + proving.i : null}
              onPlay={() => play(d)} onLine={(i, line) => tapLine(d, i, line)} />
            {(doc.questions ?? []).map((q, i) => (
              stage === 'review'
                ? <ReviewQuestion key={i} q={q} n={firstNumber[d] + i} a={answers[d]?.[i]} lines={doc.lines} kind={paper.kind} />
                : <ExamQuestion key={i} q={q} n={firstNumber[d] + i} a={answers[d]?.[i]} lines={doc.lines} kind={paper.kind}
                    active={proving?.d === d && proving.i === i} onChoice={(choice) => answer(d, i, { choice })}
                    onTruth={(truth) => pickTruth(d, i, truth)} onProve={() => setProving({ d, i })} />
            ))}
          </View>
        ))}
      </>
    );
  } else {
    body = (
      <>
        {stage === 'review' && (
          <View style={[s.card, s.center]} accessibilityLiveRegion="polite">
            {timeUp && <Text style={s.warn}>Time’s up.</Text>}
            <Text style={s.small}>Compare with the model answers and tick what you did. Your estimate:</Text>
            <Text style={s.big}>{formatScore(result.score)} / {paper.maxScore}</Text>
            <Text style={[s.small, s.centerText]}>A self-estimate: an examiner also marks grammar and vocabulary, and marks harder.</Text>
          </View>
        )}
        {stage === 'prep' && (
          <Text style={s.notice}>Preparation: read the tasks and jot down ideas. Notes are for you; in the real exam you can’t read them out.</Text>
        )}
        {stage === 'work' && paper.kind === 'speaking' && (
          <Text style={s.notice}>Speak now, out loud, as if to the examiner. Your phone’s voice recorder lets you listen back afterwards.</Text>
        )}
        {/* DALF C2: the oral paper's recording (heard during preparation, text hidden like listening) and the
            written paper's dossier (shown as text). Their questions, if any, are not marked. */}
        {docs.map((doc, d) => (
          <View key={doc.id} style={s.section}>
            <DocumentBlock doc={doc} kind={paper.kind === 'speaking' ? 'listening' : 'reading'} stage={stage}
              plays={plays[d] ?? 0} playing={playing === d} busy={playing !== null} proving={null}
              onPlay={() => play(d)} onLine={(i, line) => tapLine(d, i, line)} />
          </View>
        ))}
        {tasks.map((task, t) => (
          <TaskBlock key={task.id} task={task} n={t + 1} count={tasks.length} kind={paper.kind} stage={stage}
            text={texts[t] ?? ''} onText={(v) => setTexts((prev) => { const next = [...prev]; next[t] = v; return next; })}
            ticked={ticked[t] ?? []} onTick={(c) => toggleTick(t, c)} />
        ))}
      </>
    );
  }

  const left = clock.left;
  const clockColor = left <= 60 ? p.dangerText : left <= 300 ? p.warningText : p.text;

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <View style={s.bar}>
        <Pressable onPress={() => setConfirmQuit(true)} accessibilityRole="button" accessibilityLabel="Leave the exam" style={s.icon} hitSlop={8}>
          <CloseIcon size={sz(24)} color={p.textMuted} />
        </Pressable>
        <Text style={s.label} numberOfLines={1}>{label}</Text>
        {timed && (
          <>
            <Text style={[s.clock, { color: clockColor }]} accessibilityLabel={`${formatClock(left)} left${stage === 'prep' ? ' to prepare' : ''}`}
              accessibilityLiveRegion="none">
              {stage === 'prep' ? 'Prep ' : ''}{formatClock(left)}
            </Text>
            <Pressable onPress={paused ? clock.resume : pause} accessibilityRole="button" accessibilityLabel={paused ? 'Resume the clock' : 'Pause the clock'}
              style={s.pause} hitSlop={4}>
              <Text style={s.pauseText}>{paused ? 'Resume' : 'Pause'}</Text>
            </Pressable>
          </>
        )}
      </View>
      <ScrollView ref={scroll} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
        {body}
      </ScrollView>
      <View style={s.footer}>
        {stage === 'ready' && <Button label={`Start · ${formatMinutes(paper.minutes)}`} onPress={start} />}
        {stage === 'prep' && !paused && <Button label="Start speaking now" onPress={() => { clock.stop(); startWork(); }} />}
        {stage === 'work' && !paused && (
          <Button label={paper.kind === 'speaking' ? 'I’ve finished speaking' : 'Hand in the paper'} onPress={() => setConfirmHandIn(true)} />
        )}
        {stage === 'review' && <Button label={doneLabel} onPress={finish} />}
      </View>
      <ConfirmSheet
        visible={confirmHandIn}
        title={paper.kind === 'speaking' ? 'Finished speaking?' : 'Hand in the paper?'}
        body={handInBody()}
        stay="Keep working"
        leave={paper.kind === 'speaking' ? 'Yes, I’ve finished' : 'Hand it in'}
        mood="think"
        onStay={() => setConfirmHandIn(false)}
        onLeave={handIn}
      />
      <ConfirmSheet
        visible={confirmQuit}
        title="Leave the exam?"
        body="Your answers in this exam won’t be kept."
        stay="Keep going"
        leave="Leave"
        onStay={() => setConfirmQuit(false)}
        onLeave={() => { setConfirmQuit(false); stopRun.current?.(); stopAudio(); clock.stop(); onQuit(); }}
      />
    </SafeAreaView>
  );
}

/** Whole minutes since `start` (at least 1), for the daily goal. */
function minutesSince(start: number): number {
  return Math.max(1, Math.round((Date.now() - start) / 60000));
}

const READY_TIP: Record<ExamPaper['kind'], string> = {
  listening: `Each recording plays ${MAX_PLAYS} times at most, as in the exam. Read the questions first; the text shows after you hand in.`,
  reading: 'For “true or false”, also tap the line of the text that proves your answer: without it the answer scores nothing.',
  writing: 'Keep to the word count: the DELF counts every group of letters between two spaces as one word.',
  speaking: 'You’ll prepare, then speak out loud. Afterwards you compare with a model answer and tick the examiner’s checklist.',
};

function Fact({ label, value }: { label: string; value: string }) {
  const s = useStyles(makeStyles);
  return (
    <View style={s.fact}>
      <Text style={s.factValue}>{value}</Text>
      <Text style={s.small}>{label}</Text>
    </View>
  );
}

/** A document: played (listening, text hidden until the paper is handed in) or shown (reading). */
function DocumentBlock({ doc, kind, stage, plays, playing, busy, proving, onPlay, onLine }: {
  doc: Reading; kind: ExamPaper['kind']; stage: Stage; plays: number; playing: boolean; busy: boolean;
  /** The number of the question waiting for its proving line in this document, if any. */
  proving: number | null; onPlay: () => void; onLine: (i: number, line: TextLine) => void;
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const hidden = kind === 'listening' && stage !== 'review';
  const left = MAX_PLAYS - plays;
  const canPlay = !busy && left > 0;
  return (
    <View style={s.card}>
      <Text style={s.kind}>Document</Text>
      <Text style={s.docTitle}>{doc.title}</Text>
      {doc.intro && <Text style={s.small}>{doc.intro}</Text>}
      {hidden ? (
        <View style={[s.center, s.listen]}>
          <HeadphonesIcon size={sz(36)} color={p.primary} />
          <Pressable3D onPress={onPlay} disabled={!canPlay} face={canPlay ? p.primary : p.locked} edgeColor={canPlay ? p.primaryEdge : p.lockedEdge}
            radius={999} accessibilityLabel={playing ? 'Playing' : `Play the recording, ${left} ${left === 1 ? 'play' : 'plays'} left`}
            accessibilityState={{ disabled: !canPlay }} faceStyle={s.tool}>
            <View style={s.row}>
              <SpeakerIcon size={sz(20)} color={canPlay ? p.primaryText : p.lockedIcon} />
              <Text style={[s.toolText, { color: canPlay ? p.primaryText : p.lockedIcon }]}>{playing ? 'Playing…' : 'Play'}</Text>
            </View>
          </Pressable3D>
          <Text style={s.small}>{left > 0 ? `${left} ${left === 1 ? 'play' : 'plays'} left` : 'No plays left'}</Text>
        </View>
      ) : (
        <>
          {kind === 'listening' && <Text style={s.small}>Transcript (tap a line to hear it):</Text>}
          {proving !== null && <Text style={s.proveHint} accessibilityLiveRegion="polite">Tap the line that proves question {proving}.</Text>}
          {doc.lines.map((line, i) => {
            if (!line.fr.trim()) return <View key={i} style={s.stanza} />;
            const pickable = proving !== null;
            return (
              <Pressable key={i} onPress={() => onLine(i, line)} disabled={stage === 'work' && !pickable}
                accessibilityRole={pickable || stage === 'review' ? 'button' : 'text'}
                accessibilityLabel={`${line.who ? `${line.who}: ` : ''}${line.fr}`}
                accessibilityHint={pickable ? 'Picks this line as the proof.' : undefined}
                style={[s.line, pickable && s.linePickable]}>
                {line.who && <Text style={s.who}>{line.who}</Text>}
                <Text style={s.fr}>{line.fr}</Text>
              </Pressable>
            );
          })}
          <Text style={s.source}>{doc.source}</Text>
        </>
      )}
    </View>
  );
}

/** A question while the paper runs: answers stay open to change and nothing is marked yet. */
function ExamQuestion({ q, n, a, lines, kind, active, onChoice, onTruth, onProve }: {
  q: ReadingQuestion; n: number; a?: QuestionAnswer; lines: readonly TextLine[]; kind: ExamPaper['kind']; active: boolean;
  onChoice: (o: string) => void; onTruth: (t: boolean) => void; onProve: () => void;
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const pick = (label: string, chosen: boolean, onPress: () => void, wide = true) => (
    <View key={label} style={wide ? undefined : s.flex}>
      <Pressable3D onPress={onPress} face={chosen ? p.primaryMuted : p.card} edgeColor={p.borderEdge}
        borderColor={chosen ? p.primary : p.border} radius={radius.md} accessibilityLabel={label}
        accessibilityState={{ selected: chosen }} faceStyle={[s.option, !wide && s.center]}>
        <Text style={[s.optionText, chosen && { color: p.primary, fontFamily: fonts.bold }]}>{label}</Text>
      </Pressable3D>
    </View>
  );
  if (!isTrueFalse(q)) {
    return (
      <View style={s.question}>
        <Text style={s.q}>{n}. {q.q}</Text>
        {q.options.map((o) => pick(o, a?.choice === o, () => onChoice(o)))}
      </View>
    );
  }
  const proof = a?.line !== undefined ? lines[a.line]?.fr : undefined;
  return (
    <View style={s.question}>
      <Text style={s.q}>{n}. {q.q}</Text>
      <View style={s.tfRow}>
        {pick('True', a?.truth === true, () => onTruth(true), false)}
        {pick('False', a?.truth === false, () => onTruth(false), false)}
      </View>
      {kind === 'reading' && a?.truth !== undefined && (
        <View style={s.proofRow}>
          <Text style={[s.small, s.flex, active && { color: p.primary }]} accessibilityLiveRegion="polite">
            {active ? 'Now tap the line in the text above that proves it.' : proof ? `Proof: « ${proof} »` : 'No proving line yet.'}
          </Text>
          {!active && (
            <Pressable onPress={onProve} accessibilityRole="button" accessibilityLabel={proof ? 'Change the proving line' : 'Pick the proving line'}
              style={s.linkButton} hitSlop={4}>
              <Text style={s.link}>{proof ? 'Change' : 'Pick the line'}</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

/** A question after the paper is handed in: your answer, marked, and the right one. */
function ReviewQuestion({ q, n, a, lines, kind }: {
  q: ReadingQuestion; n: number; a?: QuestionAnswer; lines: readonly TextLine[]; kind: ExamPaper['kind'];
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const right = examQuestionRight(kind, q, a);
  const answered = examQuestionAnswered(kind, q, a);
  let yours = 'No answer';
  let correct: string;
  if (isTrueFalse(q)) {
    if (a?.truth !== undefined) yours = a.truth ? 'True' : 'False';
    if (kind === 'reading' && a?.line !== undefined) yours += ` · « ${lines[a.line]?.fr ?? ''} »`;
    correct = `${q.answer ? 'True' : 'False'}${kind === 'reading' ? ` · « ${lines[q.line]?.fr ?? ''} »` : ''}`;
  } else {
    if (a?.choice !== undefined) yours = a.choice;
    correct = q.answer;
  }
  return (
    <View style={[s.question, s.review]} accessible accessibilityLabel={`${n}. ${q.q} Your answer: ${yours}. ${right ? 'Right.' : `The answer: ${correct}.`}`}>
      <Text style={s.q}>{n}. {q.q}</Text>
      <View style={s.row}>
        {right ? <CheckIcon size={sz(18)} color={p.success} /> : <CloseIcon size={sz(18)} color={p.danger} />}
        <Text style={[s.optionText, s.flex, { color: right ? p.successText : answered ? p.dangerText : p.textMuted }]}>{yours}</Text>
      </View>
      {!right && <Text style={s.answerText}>Answer: {correct}</Text>}
    </View>
  );
}

/** A writing or speaking task: the prompt and a box (text or notes), then the model and the checklist. */
function TaskBlock({ task, n, count, kind, stage, text, onText, ticked, onTick }: {
  task: Writing; n: number; count: number; kind: ExamPaper['kind']; stage: Stage; text: string; onText: (v: string) => void;
  ticked: readonly number[]; onTick: (c: number) => void;
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const writing = kind === 'writing';
  const words = countWords(text);
  const state = wordCountState(words, task.minWords, task.maxWords);
  const range = task.maxWords ? `${task.minWords}–${task.maxWords}` : `at least ${task.minWords}`;
  const countColor = state === 'ok' ? p.successText : state === 'long' ? p.warningText : p.textMuted;
  const review = stage === 'review';
  return (
    <View style={s.section}>
      <View style={s.card}>
        <Text style={s.kind}>{count > 1 ? `Task ${n} of ${count}` : 'Task'}</Text>
        <Text style={s.prompt}>{task.prompt}</Text>
        {writing && task.minWords > 0 && <Text style={s.small}>{range} words.</Text>}
      </View>
      {(!review || text.trim().length > 0) && (
        <TextInput value={text} onChangeText={onText} editable={!review} multiline
          style={[s.input, !writing && s.notes, review && s.inputDone]}
          placeholder={writing ? 'Écrivez ici…' : 'Your notes (key words, not full sentences)…'} placeholderTextColor={p.textMuted}
          autoCapitalize="sentences" accessibilityLabel={writing ? `Your text for task ${n}` : `Your notes for task ${n}`} />
      )}
      {writing && (
        <Text style={[s.count, { color: countColor }]} accessibilityLiveRegion="polite">
          {words} {words === 1 ? 'word' : 'words'}
          {task.minWords > 0 && (state === 'short' ? ` · ${task.minWords - words} to go` : state === 'long' ? ' · too long' : ' · good length')}
        </Text>
      )}
      {review && (
        <>
          <View style={s.card}>
            <View style={s.row}>
              <Text style={[s.kind, s.flex]}>A model answer</Text>
              <Pressable onPress={() => { sayFrenchLines(task.model.split(/\n+/).filter((l) => l.trim())); }} accessibilityRole="button"
                accessibilityLabel="Listen to the model answer" style={s.icon} hitSlop={4}>
                <SpeakerIcon size={sz(22)} color={p.primary} />
              </Pressable>
            </View>
            <Text style={s.model}>{task.model}</Text>
          </View>
          <View style={s.card}>
            <Text style={s.kind}>Tick what you did · {ticked.length} of {task.checklist.length}</Text>
            {task.checklist.map((item, i) => {
              const on = ticked.includes(i);
              return (
                <Pressable key={i} onPress={() => onTick(i)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                  accessibilityLabel={item} style={s.check}>
                  <View style={[s.box, on && s.boxOn]}>{on && <CheckIcon size={sz(16)} color={p.onSolid} />}</View>
                  <Text style={[s.text, s.flex]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
    icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
    label: { flex: 1, fontSize: typography.body, fontFamily: fonts.bold, color: p.textMuted },
    clock: { fontSize: typography.large, fontFamily: fonts.title, fontVariant: ['tabular-nums'] },
    pause: {
      minHeight: touchTarget, minWidth: touchTarget, paddingHorizontal: spacing.md, borderRadius: radius.pill, borderWidth: 2,
      borderColor: p.border, alignItems: 'center', justifyContent: 'center', backgroundColor: p.card,
    },
    pauseText: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary },
    body: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
    section: { gap: spacing.md },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, ...cardShadow(p) },
    center: { alignItems: 'center' },
    centerText: { textAlign: 'center' },
    flex: { flex: 1 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    kind: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary, textTransform: 'uppercase', letterSpacing: 1 },
    title: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    docTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    big: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    text: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, lineHeight: typography.body * 1.4 },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    warn: { fontSize: typography.body, fontFamily: fonts.bold, color: p.warningText },
    notice: { fontSize: typography.body, fontFamily: fonts.bold, color: p.primary },
    facts: { flexDirection: 'row', gap: spacing.md, marginVertical: spacing.xs },
    fact: { flex: 1, backgroundColor: p.sunken, borderRadius: radius.md, padding: spacing.sm, alignItems: 'center' },
    factValue: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    listen: { gap: spacing.sm, paddingVertical: spacing.sm },
    tool: { minHeight: touchTarget, paddingHorizontal: spacing.xl, alignItems: 'center', justifyContent: 'center' },
    toolText: { fontSize: typography.body, fontFamily: fonts.bold },
    proveHint: { fontSize: typography.body, fontFamily: fonts.bold, color: p.primary },
    line: { paddingVertical: spacing.xs, minHeight: sz(36), justifyContent: 'center' },
    linePickable: { backgroundColor: p.primaryMuted, borderRadius: radius.sm, paddingHorizontal: spacing.sm, marginVertical: sz(2) },
    stanza: { height: spacing.md },
    who: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary },
    fr: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, lineHeight: typography.body * 1.45 },
    source: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'right', marginTop: spacing.xs },
    question: { gap: spacing.sm },
    review: { backgroundColor: p.card, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: p.border },
    q: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    option: { minHeight: touchTarget, paddingHorizontal: spacing.md, justifyContent: 'center' },
    optionText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    tfRow: { flexDirection: 'row', gap: spacing.sm },
    proofRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    linkButton: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.sm },
    link: { fontSize: typography.body, fontFamily: fonts.bold, color: p.primary },
    answerText: { fontSize: typography.body, fontFamily: fonts.bold, color: p.successText },
    prompt: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text, lineHeight: typography.body * 1.4 },
    input: {
      minHeight: sz(200), backgroundColor: p.card, borderRadius: radius.md, borderWidth: 1, borderColor: p.border,
      padding: spacing.md, fontSize: typography.body, fontFamily: fonts.regular, color: p.text, textAlignVertical: 'top',
    },
    notes: { minHeight: sz(120) },
    inputDone: { backgroundColor: p.sunken },
    count: { fontSize: typography.small, fontFamily: fonts.bold, textAlign: 'right' },
    model: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, lineHeight: typography.body * 1.5 },
    check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget },
    box: {
      width: sz(26), height: sz(26), borderRadius: sz(8), borderWidth: 2, borderColor: p.borderEdge,
      alignItems: 'center', justifyContent: 'center',
    },
    boxOn: { backgroundColor: p.success, borderColor: p.success },
    footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.lg, gap: spacing.sm },
  });
