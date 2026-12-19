import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, ZoomIn } from 'react-native-reanimated';
import type { Exercise } from '../../utils/exercises';
import { normalize, type Verdict } from '../../utils/text';
import { fonts, radius, spacing, touchTarget, typography, usePalette, useStyles, type Palette } from '../../theme';
import { Pressable3D } from '../ui/Pressable3D';
import { exerciseText, SpeechBubble, Title, useNeighbour } from './parts';

type Build = Extract<Exercise, { kind: 'build' }>;

/**
 * Tap the word tiles in order to make the French sentence. A tile hops up onto the answer lines and leaves
 * its outline in the word bank; tap it again to send it back.
 */
export function BuildExercise({ exercise, locked, onChange }: { exercise: Build; locked: boolean; onChange: (v: Verdict | null) => void }) {
  const s = useStyles(makeStyles);
  const t = useStyles(exerciseText);
  const who = useNeighbour();
  // Tiles are tracked by position, because a sentence can use the same word twice.
  const [chosen, setChosen] = useState<number[]>([]);

  const update = (next: number[]) => {
    setChosen(next);
    if (next.length === 0) return onChange(null);
    const built = next.map((i) => exercise.tiles[i]).join(' ');
    onChange(normalize(built) === normalize(exercise.answer) ? 'right' : 'wrong');
  };

  return (
    <View style={s.wrap}>
      <Title>Write this in French</Title>
      <SpeechBubble who={who}>
        <Text style={t.en}>{exercise.en}</Text>
      </SpeechBubble>
      <View style={s.lines}>
        <View style={s.rule} />
        <View style={[s.rule, { top: touchTarget + spacing.md * 2 }]} />
        <View style={s.answerRow}>
          {chosen.map((i) => (
            <Animated.View key={i} entering={ZoomIn.duration(160)} layout={LinearTransition.springify().damping(18)}>
              <Tile label={exercise.tiles[i]} disabled={locked} onPress={() => update(chosen.filter((c) => c !== i))} />
            </Animated.View>
          ))}
        </View>
      </View>
      <View style={s.pool}>
        {exercise.tiles.map((tile, i) =>
          chosen.includes(i) ? (
            <Animated.View key={i} entering={FadeIn} style={s.slot}>
              <Text style={[s.tileLabel, s.hidden]}>{tile}</Text>
            </Animated.View>
          ) : (
            <Animated.View key={i} entering={FadeIn}>
              <Tile label={tile} disabled={locked} onPress={() => update([...chosen, i])} />
            </Animated.View>
          ),
        )}
      </View>
    </View>
  );
}

function Tile({ label, onPress, disabled }: { label: string; onPress: () => void; disabled: boolean }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <Pressable3D onPress={onPress} disabled={disabled} face={p.card} edgeColor={p.border} borderColor={p.border} radius={radius.sm} faceStyle={s.tile} accessibilityLabel={label}>
      <Text style={s.tileLabel}>{label}</Text>
    </Pressable3D>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.xl },
    lines: { minHeight: (touchTarget + spacing.md) * 2 },
    rule: { position: 'absolute', left: 0, right: 0, top: touchTarget + spacing.sm, height: 2, backgroundColor: p.border },
    answerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, rowGap: spacing.md },
    pool: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
    tile: { minHeight: touchTarget, paddingHorizontal: spacing.md, justifyContent: 'center' },
    slot: {
      minHeight: touchTarget, paddingHorizontal: spacing.md + 2, justifyContent: 'center', borderRadius: radius.sm,
      backgroundColor: p.border, marginBottom: 4,
    },
    hidden: { opacity: 0 },
    tileLabel: { fontSize: typography.large, fontFamily: fonts.regular, color: p.text },
  });
