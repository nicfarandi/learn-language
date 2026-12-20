import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Exercise } from '../../utils/exercises';
import type { Verdict } from '../../utils/text';
import { phonetic } from '../../content/phonetics';
import { spacing, useStyles, type Palette } from '../../theme';
import { OptionButton, type OptionState } from '../OptionButton';
import { SlowButton, SpeakButton } from '../SpeakButton';
import { exerciseText, Title } from './parts';

type Pair = Extract<Exercise, { kind: 'pair' }>;

/**
 * Which did you hear? Two words that differ by one sound (beau / bon). Choosing doesn't play the words, so the
 * ear decides; once checked, each word can be heard and shows how it is said.
 */
export function PairExercise({ exercise, locked, onChange }: { exercise: Pair; locked: boolean; onChange: (v: Verdict | null) => void }) {
  const s = useStyles(makeStyles);
  const t = useStyles(exerciseText);
  const [chosen, setChosen] = useState<string | null>(null);

  const stateOf = (option: string): OptionState => {
    if (!locked) return option === chosen ? 'selected' : 'idle';
    if (option === exercise.answer) return 'right';
    if (option === chosen) return 'wrong';
    return 'faded';
  };

  return (
    <View style={s.wrap}>
      <Title>Which word did you hear?</Title>
      <View style={s.listen}>
        <SpeakButton text={exercise.audio} big autoPlay />
        <SlowButton text={exercise.audio} />
      </View>
      <Text style={[t.hint, s.center]}>They differ by just one sound. Listen closely.</Text>
      <View style={s.options}>
        {exercise.options.map((o) => (
          <View key={o} style={s.row}>
            <View style={s.flex}>
              <OptionButton label={o} state={stateOf(o)} disabled={locked} center big
                sub={locked ? phonetic(o) : undefined}
                onPress={() => { setChosen(o); onChange(o === exercise.answer ? 'right' : 'wrong'); }} />
            </View>
            {locked && <SpeakButton text={o} />}
          </View>
        ))}
      </View>
    </View>
  );
}

const makeStyles = (_p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.xl },
    listen: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: spacing.lg, paddingVertical: spacing.md },
    center: { textAlign: 'center', marginTop: -spacing.md },
    options: { gap: spacing.md },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    flex: { flex: 1 },
  });
