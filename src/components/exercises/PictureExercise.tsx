import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Exercise } from '../../utils/exercises';
import { checkTyped, type Verdict } from '../../utils/text';
import { sayIfListening } from '../../services/audio';
import { fonts, spacing, sz, typography, useStyles, usePalette, type Palette } from '../../theme';
import { OptionButton, type OptionState } from '../OptionButton';
import { WordIcon } from '../WordIcon';
import { AnswerInput, exerciseText, Title } from './parts';

type Picture = Extract<Exercise, { kind: 'picture' }>;

/**
 * Name the object: a word's picture, and its French name to pick from four (A1–A2) or to type (B1 on).
 * Typed names are checked like "type the word": accents and one slip in a long word are "almost".
 */
export function PictureExercise({ exercise, locked, onChange, onSubmit }: {
  exercise: Picture; locked: boolean; onChange: (v: Verdict | null) => void; onSubmit: () => void;
}) {
  const s = useStyles(makeStyles);
  const t = useStyles(exerciseText);
  const p = usePalette();
  const [chosen, setChosen] = useState<string | null>(null);
  const [text, setText] = useState('');
  const article = /^(le|la|les|un|une|des|du|l['’]|de la|de l['’])/i.test(exercise.answer);

  const stateOf = (option: string): OptionState => {
    if (!locked) return option === chosen ? 'selected' : 'idle';
    if (option === exercise.answer) return 'right';
    if (option === chosen) return 'wrong';
    return 'faded';
  };

  return (
    <View style={s.wrap}>
      <Title>{exercise.typed ? 'Name this in French' : 'What is this called?'}</Title>
      <View style={s.picture} accessible accessibilityLabel="A picture of the word to name">
        <WordIcon wordId={exercise.itemId} size={sz(150)} ink={p.primary} backdrop={p.primaryMuted} />
      </View>
      {exercise.typed ? (
        <>
          {exercise.hint && (
            <Text style={s.hint} accessibilityLabel={`Hint: it starts with ${exercise.hint[0]}`}>
              {exercise.hint}
            </Text>
          )}
          {article && <Text style={[t.hint, s.center]}>Give the article too (le, la, l’, un, une…).</Text>}
          <AnswerInput
            value={text}
            locked={locked}
            onSubmit={onSubmit}
            onChangeText={(v) => {
              setText(v);
              onChange(v.trim() ? checkTyped(v, exercise.accepted) : null);
            }}
          />
        </>
      ) : (
        <View style={s.grid}>
          {exercise.options.map((o) => (
            <View key={o} style={s.cell}>
              <OptionButton label={o} state={stateOf(o)} disabled={locked} center
                onPress={() => {
                  setChosen(o);
                  onChange(o === exercise.answer ? 'right' : 'wrong');
                  sayIfListening(o);
                }} />
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.xl },
    picture: { alignItems: 'center' },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    cell: { flexGrow: 1, flexBasis: '45%' },
    hint: { fontSize: typography.title, fontFamily: fonts.bold, color: p.textMuted, textAlign: 'center', letterSpacing: 2 },
    center: { textAlign: 'center' },
  });
