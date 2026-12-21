import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ChoiceQuestion, Reading, TextLine, TrueFalseQuestion } from '../content/types';
import { usePrefs } from '../hooks/usePrefs';
import { sayFrench, sayFrenchLines } from '../services/audio';
import { getReadingScore, saveReadingScore } from '../services/readings';
import { saveReadingMisses } from '../services/review';
import { currentPrefs } from '../services/settings';
import {
  canProve, isRight, isTrueFalse, missedQuestions, needsLine, readingScore, rightAnswer, startsHidden, type QuestionAnswer,
} from '../utils/reading';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../theme';
import { BookIcon, HeadphonesIcon, SpeakerIcon } from './Icons';
import { Pressable3D } from './ui/Pressable3D';

export const READING_LABEL: Record<Reading['kind'], string> = {
  story: 'Story', dialogue: 'Dialogue', poem: 'Poem', song: 'Song', letter: 'Letter', article: 'Article', culture: 'Culture',
};

/**
 * A story, dialogue, poem, song, letter, article or culture note. Tap a line to hear it, hold for slow;
 * the English stays hidden until asked for, so the French is read first.
 *
 * Listen first: with listening on and questions to answer, the text starts hidden. The learner plays it,
 * answers from what they heard, and the text shows once every question is answered (or on "Show the text").
 * Questions are scored; a true-or-false question also asks for the line that proves it, tapped in the text.
 */
export function ReadingCard({ reading }: { reading: Reading }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const prefs = usePrefs();
  const questions = reading.questions ?? [];
  const [english, setEnglish] = useState(false);
  const [hidden, setHidden] = useState(() => startsHidden(reading, currentPrefs().listening));
  const [answers, setAnswers] = useState<(QuestionAnswer | undefined)[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [showMisses, setShowMisses] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const stopRun = useRef<(() => void) | null>(null);
  const saved = useRef(-1);

  // Listening turned off mid-reading: show the text, as a reading without listen-first.
  const textHidden = hidden && prefs.listening;
  const score = readingScore(questions, answers);
  const proving = questions.findIndex((q, i) => needsLine(q, answers[i]));
  const verse = reading.kind === 'poem' || reading.kind === 'song';
  // A different colour per speaker in a dialogue, in order of first appearance.
  const speakers = [...new Set(reading.lines.map((l) => l.who).filter(Boolean))] as string[];
  const tints = [p.primary, p.fem, p.success, p.plural, p.warningText];

  useEffect(() => () => { stopRun.current?.(); }, []);

  useEffect(() => {
    let live = true;
    getReadingScore(reading.id).then((r) => { if (live && r) setBest(r.best_score); }).catch(() => {});
    return () => { live = false; };
  }, [reading.id]);

  // Every question answered: show the text and keep the score (once per attempt).
  useEffect(() => {
    if (!score.done || saved.current === attempt) return;
    saved.current = attempt;
    setHidden(false);
    setBest((b) => Math.max(b ?? 0, score.right));
    saveReadingScore(reading.id, score.right, score.total).catch(() => {});
    // Missed questions go to Quick review; those right this time leave it.
    const asked = reading.questions ?? [];
    saveReadingMisses(reading.id, asked.length, missedQuestions(asked, answers)).catch(() => {});
  }, [score.done, score.right, score.total, attempt, reading.id, reading.questions, answers]);

  const listenAll = useCallback(() => {
    stopRun.current = sayFrenchLines(reading.lines.filter((l) => l.fr.trim()).map((l) => l.fr));
  }, [reading.lines]);

  const answer = (i: number, patch: QuestionAnswer) =>
    setAnswers((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], ...patch };
      return next;
    });

  const tapLine = (i: number, line: TextLine) => {
    if (proving >= 0 && canProve(reading.lines, i)) answer(proving, { line: i });
    else sayFrench(line.fr);
  };

  const tryAgain = () => {
    stopRun.current?.();
    setAnswers([]);
    setShowMisses(false);
    setHidden(startsHidden(reading, currentPrefs().listening));
    setAttempt((a) => a + 1);
  };

  const misses = missedQuestions(questions, answers);

  return (
    <View style={s.wrap}>
      <View style={s.header}>
        <View style={s.icon}><BookIcon size={sz(24)} color={p.onSolid} /></View>
        <View style={s.flex}>
          <Text style={s.kind}>{READING_LABEL[reading.kind]}</Text>
          <Text style={s.title} accessibilityRole="header">{reading.title}</Text>
        </View>
      </View>
      {reading.intro && <Text style={s.intro}>{reading.intro}</Text>}

      {textHidden ? (
        <View style={[s.card, s.center]}>
          <HeadphonesIcon size={sz(40)} color={p.primary} />
          <Text style={s.listenTitle}>Listen first</Text>
          <Text style={s.listenText}>Play it, answer the questions from what you hear, then read it.</Text>
          <Pressable3D onPress={listenAll} face={p.primary} edgeColor={p.primaryEdge} radius={999}
            accessibilityLabel="Listen to it" faceStyle={s.tool}>
            <View style={s.row}>
              <SpeakerIcon size={sz(20)} color={p.primaryText} />
              <Text style={[s.toolText, { color: p.primaryText }]}>Listen</Text>
            </View>
          </Pressable3D>
          <Pressable onPress={() => setHidden(false)} accessibilityRole="button" accessibilityLabel="Show the text"
            style={s.textButton} hitSlop={8}>
            <Text style={s.link}>Show the text</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={s.card}>
            {proving >= 0 && (
              <Text style={s.proveHint} accessibilityLiveRegion="polite">
                Tap the line that proves your answer to question {proving + 1}.
              </Text>
            )}
            {reading.lines.map((line, i) => {
              if (!line.fr.trim()) return <View key={i} style={s.stanza} />;
              const tint = line.who ? tints[speakers.indexOf(line.who) % tints.length] : undefined;
              const pickable = proving >= 0;
              return (
                <Pressable key={i} onPress={() => tapLine(i, line)} onLongPress={() => sayFrench(line.fr, { slow: true })}
                  accessibilityRole="button" accessibilityLabel={`${line.who ? `${line.who}: ` : ''}${line.fr}. ${line.en}`}
                  accessibilityHint={pickable ? 'Picks this line as the proof.' : 'Plays the line. Hold to hear it slowly.'}
                  style={[s.line, pickable && s.linePickable]}>
                  {line.who && <Text style={[s.who, { color: tint }]}>{line.who}</Text>}
                  <Text style={[s.fr, verse && s.verse]}>{line.fr}</Text>
                  {english && <Text style={[s.en, verse && s.verse]}>{line.en}</Text>}
                </Pressable>
              );
            })}
            <Text style={s.source}>{reading.source}</Text>
          </View>
          <View style={s.tools}>
            <Pressable3D onPress={() => setEnglish((e) => !e)} face={p.card} edgeColor={p.borderEdge} borderColor={p.border} radius={999}
              accessibilityLabel={english ? 'Hide the English' : 'Show the English'} accessibilityState={{ selected: english }} faceStyle={s.tool}>
              <Text style={s.toolText}>{english ? 'Hide English' : 'Show English'}</Text>
            </Pressable3D>
            <Pressable3D onPress={listenAll} face={p.primary} edgeColor={p.primaryEdge} radius={999}
              accessibilityLabel="Listen to it all" faceStyle={s.tool}>
              <View style={s.row}>
                <SpeakerIcon size={sz(20)} color={p.primaryText} />
                <Text style={[s.toolText, { color: p.primaryText }]}>Listen</Text>
              </View>
            </Pressable3D>
          </View>
        </>
      )}

      {questions.map((q, i) => (
        isTrueFalse(q)
          ? <TrueFalse key={`${attempt}-${i}`} q={q} n={i + 1} a={answers[i]} lines={reading.lines} textHidden={textHidden}
              active={proving === i} onPick={(truth) => answer(i, { truth })} />
          : <Choice key={`${attempt}-${i}`} q={q} n={i + 1} a={answers[i]} onPick={(choice) => answer(i, { choice })} />
      ))}

      {score.done && (
        <View style={[s.card, s.summary]} accessibilityLiveRegion="polite">
          <Text style={s.summaryTitle}>{score.right} of {score.total} right</Text>
          {best !== null && best > score.right && <Text style={s.muted}>Your best: {best} of {score.total}</Text>}
          {showMisses && misses.map((i) => {
            const q = questions[i];
            const r = rightAnswer(q, reading.lines);
            return (
              <View key={i} style={s.miss}>
                <Text style={s.q}>{i + 1}. {q.q}</Text>
                <Text style={s.answerText}>{r.answer}</Text>
                {r.proof && <Text style={s.proof}>« {r.proof} »</Text>}
              </View>
            );
          })}
          <View style={s.tools}>
            {misses.length > 0 && (
              <Pressable3D onPress={() => setShowMisses((m) => !m)} face={p.card} edgeColor={p.borderEdge} borderColor={p.border}
                radius={999} accessibilityLabel={showMisses ? 'Hide your misses' : 'Review your misses'} faceStyle={s.tool}>
                <Text style={s.toolText}>{showMisses ? 'Hide misses' : `Review misses (${misses.length})`}</Text>
              </Pressable3D>
            )}
            <Pressable3D onPress={tryAgain} face={p.card} edgeColor={p.borderEdge} borderColor={p.border} radius={999}
              accessibilityLabel="Answer the questions again" faceStyle={s.tool}>
              <Text style={s.toolText}>Try again</Text>
            </Pressable3D>
          </View>
        </View>
      )}
    </View>
  );
}

/** Multiple choice: tap an option, see at once whether it was right, and the right answer if not. */
function Choice({ q, n, a, onPick }: { q: ChoiceQuestion; n: number; a?: QuestionAnswer; onPick: (o: string) => void }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const picked = a?.choice ?? null;
  return (
    <View style={s.question}>
      <Text style={s.q}>{n}. {q.q}</Text>
      {q.options.map((o) => {
        const chosen = picked === o;
        const right = picked !== null && o === q.answer;
        const face = right ? p.successMuted : chosen ? p.dangerMuted : p.card;
        return (
          <Pressable3D key={o} onPress={() => onPick(o)} disabled={picked !== null} face={face} edgeColor={p.borderEdge}
            borderColor={right ? p.success : chosen ? p.danger : p.border} radius={radius.md}
            accessibilityLabel={o} accessibilityState={{ selected: chosen }} faceStyle={s.option}>
            <Text style={[s.optionText, right && { color: p.successText }, chosen && !right && { color: p.dangerText }]}>{o}</Text>
          </Pressable3D>
        );
      })}
      {picked !== null && (
        <Text style={[s.verdict, { color: picked === q.answer ? p.successText : p.dangerText }]} accessibilityLiveRegion="polite">
          {picked === q.answer ? 'Right!' : `Not quite. The answer: ${q.answer}`}
        </Text>
      )}
    </View>
  );
}

/** True or false, then the line that proves it. Both must be right to score. */
function TrueFalse({ q, n, a, lines, textHidden, active, onPick }: {
  q: TrueFalseQuestion; n: number; a?: QuestionAnswer; lines: readonly TextLine[]; textHidden: boolean; active: boolean;
  onPick: (truth: boolean) => void;
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const truth = a?.truth;
  const waiting = truth !== undefined && a?.line === undefined;
  const done = truth !== undefined && a?.line !== undefined;
  const truthRight = truth === q.answer;
  const proof = lines[q.line]?.fr;

  let verdict = '';
  if (done) {
    if (isRight(q, a)) verdict = 'Right, and that line proves it.';
    else if (truthRight) verdict = `${q.answer ? 'True' : 'False'} is right, but the proof is another line.`;
    else verdict = `Not quite: it’s ${q.answer ? 'true' : 'false'}.`;
  }

  return (
    <View style={s.question}>
      <Text style={s.q}>{n}. {q.q}</Text>
      <View style={s.tfRow}>
        {[true, false].map((value) => {
          const chosen = truth === value;
          const right = done && value === q.answer;
          const wrong = chosen && done && !truthRight;
          const face = right ? p.successMuted : wrong ? p.dangerMuted : chosen ? p.primaryMuted : p.card;
          return (
            <View key={String(value)} style={s.flex}>
              <Pressable3D onPress={() => onPick(value)} disabled={truth !== undefined} face={face} edgeColor={p.borderEdge}
                borderColor={right ? p.success : wrong ? p.danger : chosen ? p.primary : p.border} radius={radius.md}
                accessibilityLabel={value ? 'True' : 'False'} accessibilityState={{ selected: chosen }} faceStyle={[s.option, s.center]}>
                <Text style={[s.optionText, s.bold, right && { color: p.successText }, wrong && { color: p.dangerText }]}>
                  {value ? 'True' : 'False'}
                </Text>
              </Pressable3D>
            </View>
          );
        })}
      </View>
      {waiting && (
        <Text style={[s.muted, active && { color: p.primary }]} accessibilityLiveRegion="polite">
          {textHidden ? 'Now show the text and tap the line that proves it.' : active ? 'Now tap the line in the text that proves it.' : 'Then tap the line that proves it.'}
        </Text>
      )}
      {done && (
        <View accessibilityLiveRegion="polite">
          <Text style={[s.verdict, { color: isRight(q, a) ? p.successText : p.dangerText }]}>{verdict}</Text>
          {!isRight(q, a) && proof && <Text style={s.proof}>« {proof} »</Text>}
        </View>
      )}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    icon: { width: sz(44), height: sz(44), borderRadius: radius.sm, backgroundColor: p.success, alignItems: 'center', justifyContent: 'center' },
    flex: { flex: 1 },
    center: { alignItems: 'center' },
    bold: { fontFamily: fonts.bold },
    kind: { fontSize: typography.small, fontFamily: fonts.bold, color: p.successText, textTransform: 'uppercase', letterSpacing: 1 },
    title: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    intro: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, lineHeight: typography.body * 1.4 },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.xs, ...cardShadow(p) },
    listenTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text, marginTop: spacing.sm },
    listenText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center', marginBottom: spacing.md },
    textButton: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: spacing.lg, marginTop: spacing.xs },
    link: { fontSize: typography.body, fontFamily: fonts.bold, color: p.primary },
    proveHint: { fontSize: typography.body, fontFamily: fonts.bold, color: p.primary, marginBottom: spacing.xs },
    line: { paddingVertical: spacing.xs, minHeight: sz(36), justifyContent: 'center' },
    linePickable: { backgroundColor: p.primaryMuted, borderRadius: radius.sm, paddingHorizontal: spacing.sm, marginVertical: sz(2) },
    stanza: { height: spacing.md },
    who: { fontSize: typography.small, fontFamily: fonts.bold },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text, lineHeight: typography.large * 1.35 },
    en: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    verse: { fontStyle: 'italic', textAlign: 'center' },
    source: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'right', marginTop: spacing.sm },
    tools: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
    tool: { minHeight: touchTarget, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center' },
    toolText: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    question: { gap: spacing.sm, marginTop: spacing.sm },
    q: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    option: { minHeight: touchTarget, paddingHorizontal: spacing.md, justifyContent: 'center' },
    optionText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    tfRow: { flexDirection: 'row', gap: spacing.sm },
    verdict: { fontSize: typography.body, fontFamily: fonts.bold },
    proof: { fontSize: typography.body, fontFamily: fonts.regular, fontStyle: 'italic', color: p.text },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    summary: { gap: spacing.sm, alignItems: 'stretch' },
    summaryTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    miss: { gap: spacing.xs, paddingVertical: spacing.xs, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: p.border },
    answerText: { fontSize: typography.body, fontFamily: fonts.bold, color: p.successText },
  });
