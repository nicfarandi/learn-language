import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Exercise } from '../../utils/exercises';
import { checkSentence, diffWords, type Verdict } from '../../utils/text';
import { spacing, useStyles, type Palette } from '../../theme';
import { SlowButton, SpeakButton } from '../SpeakButton';
import { AnswerInput, exerciseText, SpeechBubble, Title, useNeighbour, WordDiffView } from './parts';

type Sentence = Extract<Exercise, { kind: 'write' | 'dictation' }>;

/**
 * Type a whole French sentence: from the English (write) or from what you hear (dictation, read by the
 * phone's voice where there is no recording). After checking, the answer is lined up word by word so each
 * mistake shows.
 */
export function SentenceExercise({ exercise, locked, onChange, onSubmit }: {
  exercise: Sentence; locked: boolean; onChange: (v: Verdict | null) => void; onSubmit: () => void;
}) {
  const s = useStyles(makeStyles);
  const t = useStyles(exerciseText);
  const who = useNeighbour();
  const [text, setText] = useState('');
  const diff = locked && text.trim() ? diffWords(text, exercise.answer) : null;

  return (
    <View style={s.wrap}>
      {exercise.kind === 'write' ? (
        <>
          <Title>Type this sentence in French</Title>
          <SpeechBubble who={who}>
            <Text style={t.en}>{exercise.en}</Text>
          </SpeechBubble>
        </>
      ) : (
        <>
          <Title>Type what you hear</Title>
          <View style={s.listen}>
            <SpeakButton text={exercise.audio} big autoPlay />
            <SlowButton text={exercise.audio} />
          </View>
          <Text style={[t.hint, s.center]}>Play it as often as you like. The turtle plays it slowly.</Text>
        </>
      )}
      <AnswerInput
        value={text}
        locked={locked}
        onSubmit={onSubmit}
        placeholder={exercise.kind === 'write' ? 'Type the sentence in French' : 'Type the sentence you hear'}
        label={exercise.kind === 'write' ? 'Your sentence in French' : 'The sentence you heard'}
        onChangeText={(v) => {
          setText(v);
          onChange(v.trim() ? checkSentence(v, [exercise.answer]) : null);
        }}
      />
      {diff && diff.some((d) => d.status !== 'ok') && <WordDiffView diff={diff} />}
    </View>
  );
}

const makeStyles = (_p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.xl },
    listen: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: spacing.lg, paddingVertical: spacing.md },
    center: { textAlign: 'center', marginTop: -spacing.md },
  });
