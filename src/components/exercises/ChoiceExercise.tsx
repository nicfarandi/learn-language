import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Exercise } from '../../utils/exercises';
import { checkTyped, keepPunctuation, type Verdict } from '../../utils/text';
import { sayIfListening } from '../../services/audio';
import { phonetic } from '../../content/phonetics';
import { fonts, radius, spacing, typography, useStyles, type Palette } from '../../theme';
import { OptionButton, type OptionState } from '../OptionButton';
import { SlowButton, SpeakButton } from '../SpeakButton';
import { AnswerInput, exerciseText, SpeechBubble, Title, useNeighbour } from './parts';

type Choice = Extract<Exercise, { kind: 'pick' | 'listen' | 'gap' | 'question' }>;

/**
 * Pick the meaning, listen and pick, fill the gap, or answer a reading question again: one right option among
 * a few. Choosing only selects (and can be changed); the Check button in the lesson footer commits the answer.
 * A gap answered right in an earlier run comes `typed`: no options, the learner types the missing word.
 * `struck`: options already tried and wrong (a second try), shown crossed out.
 */
export function ChoiceExercise({ exercise, locked, onChange, onSubmit, struck = [] }: {
  exercise: Choice; locked: boolean; onChange: (v: Verdict | null, value?: string) => void; onSubmit?: () => void;
  struck?: readonly string[];
}) {
  const s = useStyles(makeStyles);
  const t = useStyles(exerciseText);
  const who = useNeighbour();
  const [chosen, setChosen] = useState<string | null>(null);
  const [text, setText] = useState('');
  const typed = exercise.kind === 'gap' && exercise.typed === true;
  const accepted = exercise.kind === 'gap' ? exercise.accepted ?? [exercise.answer] : [exercise.answer];
  // Options are French when the learner hears or builds French: selecting one says it.
  const frenchOptions = exercise.kind === 'listen' || exercise.kind === 'gap' || (exercise.kind === 'pick' && exercise.direction === 'en-fr');

  const stateOf = (option: string): OptionState => {
    if (!locked) return option === chosen ? 'selected' : struck.includes(option) ? 'wrong' : 'idle';
    if (option === exercise.answer) return 'right';
    if (option === chosen || struck.includes(option)) return 'wrong';
    return 'faded';
  };

  const choose = (o: string) => {
    setChosen(o);
    onChange(o === exercise.answer ? 'right' : 'wrong', o);
    if (frenchOptions && exercise.kind !== 'gap') sayIfListening(o);
  };
  const typedVerdict = text.trim() ? checkTyped(text, accepted) : null;
  const gapFill = typed ? (text.trim() || null) : chosen;
  const gapState = !locked ? 'idle' : typed ? (typedVerdict === 'wrong' ? 'wrong' : 'right') : chosen === exercise.answer ? 'right' : 'wrong';

  return (
    <View style={s.wrap}>
      {exercise.kind === 'pick' && exercise.direction === 'fr-en' && (
        <>
          <Title>What does this mean?</Title>
          <SpeechBubble who={who}>
            <View style={s.row}>
              <SpeakButton text={exercise.prompt} autoPlay />
              <View style={s.flex}>
                <Text style={t.fr}>{exercise.prompt}</Text>
                {phonetic(exercise.prompt) && <Text style={t.ipa}>{phonetic(exercise.prompt)}</Text>}
              </View>
            </View>
          </SpeechBubble>
        </>
      )}
      {exercise.kind === 'pick' && exercise.direction === 'en-fr' && (
        <>
          <Title>How do you say this in French?</Title>
          <SpeechBubble who={who}>
            <Text style={t.en}>{exercise.prompt}</Text>
          </SpeechBubble>
        </>
      )}
      {exercise.kind === 'listen' && (
        <>
          <Title>Tap what you hear</Title>
          <View style={s.listen}>
            <SpeakButton text={exercise.audio} big autoPlay />
            <SlowButton text={exercise.audio} />
          </View>
          <Text style={[t.hint, s.centerText]}>The turtle plays it slowly.</Text>
        </>
      )}
      {exercise.kind === 'gap' && (
        <>
          <Title>{typed ? 'Type the missing word' : 'Fill in the blank'}</Title>
          <SpeechBubble who={who}>
            <GapSentence prompt={exercise.prompt} filled={gapFill} state={gapState} />
          </SpeechBubble>
          <Text style={t.hint}>{exercise.hint}</Text>
          {typed && <Text style={t.hint}>You got this one right before, so no options this time.</Text>}
        </>
      )}
      {exercise.kind === 'question' && (
        <>
          <Title>A question on your reading</Title>
          <SpeechBubble who={who}>
            <Text style={t.hint}>{exercise.title}</Text>
            <Text style={t.en}>{exercise.prompt}</Text>
          </SpeechBubble>
        </>
      )}
      {typed ? (
        <AnswerInput
          value={text}
          locked={locked}
          onSubmit={() => onSubmit?.()}
          placeholder="Type the missing word"
          label="The missing word in French"
          onChangeText={(v) => {
            setText(v);
            onChange(v.trim() ? checkTyped(v, accepted) : null, v);
          }}
        />
      ) : (
        <View style={exercise.kind === 'listen' || exercise.kind === 'gap' ? s.grid : s.options}>
          {exercise.options.map((o) => (
            <View key={o} style={exercise.kind === 'listen' || exercise.kind === 'gap' ? s.cell : undefined}>
              <OptionButton label={o} state={stateOf(o)} disabled={locked || struck.includes(o)} onPress={() => choose(o)}
                center={exercise.kind !== 'pick' && exercise.kind !== 'question'}
                sub={exercise.kind === 'listen' ? phonetic(o) : undefined} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

/** "Je ___ français." with the chosen word dropped into the blank. */
function GapSentence({ prompt, filled, state }: { prompt: string; filled: string | null; state: 'idle' | 'right' | 'wrong' }) {
  const s = useStyles(makeStyles);
  const [before, after] = keepPunctuation(prompt).split('___');
  return (
    <Text style={s.gapText}>
      {before}
      <Text style={[s.blank, filled ? (state === 'right' ? s.blankRight : state === 'wrong' ? s.blankWrong : s.blankFilled) : null]}>
        {filled ? ` ${filled} ` : '\u2003\u2003\u2003'}
      </Text>
      {after}
    </Text>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.xl },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    flex: { flex: 1 },
    listen: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: spacing.lg, paddingVertical: spacing.md },
    centerText: { textAlign: 'center', marginTop: -spacing.md },
    options: { gap: spacing.md },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    cell: { flexGrow: 1, flexBasis: '45%' },
    gapText: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text, lineHeight: typography.large * 1.6 },
    blank: { textDecorationLine: 'underline', color: p.textMuted, borderRadius: radius.sm },
    blankFilled: { color: p.primary, backgroundColor: p.primaryMuted },
    blankRight: { color: p.successText, backgroundColor: p.successMuted },
    blankWrong: { color: p.dangerText, backgroundColor: p.dangerMuted },
  });
