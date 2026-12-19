import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { Exercise } from '../../utils/exercises';
import { checkTyped, type Verdict } from '../../utils/text';
import { fonts, radius, spacing, sz, typography, useStyles, usePalette, type Palette } from '../../theme';
import { exerciseText, SpeechBubble, Title, useNeighbour } from './parts';

type TypeIt = Extract<Exercise, { kind: 'type' }>;

/** Type the French. Accents and small typos count as "almost right". */
export function TypeExercise({ exercise, locked, onChange, onSubmit }: {
  exercise: TypeIt; locked: boolean; onChange: (v: Verdict | null) => void; onSubmit: () => void;
}) {
  const s = useStyles(makeStyles);
  const t = useStyles(exerciseText);
  const who = useNeighbour();
  const palette = usePalette();
  const [text, setText] = useState('');

  return (
    <View style={s.wrap}>
      <Title>Type this in French</Title>
      <SpeechBubble who={who}>
        <Text style={t.en}>{exercise.en}</Text>
      </SpeechBubble>
      <TextInput
        style={s.input}
        value={text}
        onChangeText={(v) => {
          setText(v);
          onChange(v.trim() ? checkTyped(v, exercise.accepted) : null);
        }}
        editable={!locked}
        autoCapitalize="none"
        autoCorrect={false}
        multiline
        submitBehavior="submit"
        placeholder="Type in French"
        placeholderTextColor={palette.textMuted}
        onSubmitEditing={() => { if (text.trim() && !locked) onSubmit(); }}
        returnKeyType="done"
        accessibilityLabel="Your answer in French"
      />
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.xl },
    input: {
      minHeight: sz(120), borderRadius: radius.md, borderWidth: 2, borderColor: p.border, backgroundColor: p.sunken,
      padding: spacing.md, fontSize: typography.large, fontFamily: fonts.regular, color: p.text, textAlignVertical: 'top',
    },
  });
