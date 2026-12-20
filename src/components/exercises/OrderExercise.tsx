import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, ZoomIn } from 'react-native-reanimated';
import type { Exercise } from '../../utils/exercises';
import type { Verdict } from '../../utils/text';
import { fonts, radius, spacing, touchTarget, typography, usePalette, useStyles, type Palette } from '../../theme';
import { Pressable3D } from '../ui/Pressable3D';
import { exerciseText, Title } from './parts';

type Order = Extract<Exercise, { kind: 'order' }>;

/**
 * Order by nuance: tap a scale's words from one end to the other (from "worry" to "dread"). A tapped word
 * moves into the numbered list; tap it there to send it back. Once checked, the list shows the right order
 * with each word's meaning.
 */
export function OrderExercise({ exercise, locked, onChange }: { exercise: Order; locked: boolean; onChange: (v: Verdict | null) => void }) {
  const s = useStyles(makeStyles);
  const t = useStyles(exerciseText);
  const p = usePalette();
  const [chosen, setChosen] = useState<number[]>([]);
  const right = exercise.items.map((i) => i.fr);

  const update = (next: number[]) => {
    setChosen(next);
    if (next.length < exercise.tiles.length) return onChange(null);
    onChange(next.every((i, k) => exercise.tiles[i] === right[k]) ? 'right' : 'wrong');
  };

  return (
    <View style={s.wrap}>
      <Title>Put them in order</Title>
      <Text style={t.hint}>{exercise.title}</Text>
      <View style={s.ends}>
        <Text style={s.end}>{exercise.from}</Text>
        <Text style={s.arrow} accessibilityLabel="to">→</Text>
        <Text style={[s.end, s.endRight]}>{exercise.to}</Text>
      </View>
      <View style={s.list}>
        {locked
          ? exercise.items.map((item, k) => {
            const ok = exercise.tiles[chosen[k]] === item.fr;
            return (
              <View key={item.fr} style={[s.slot, ok ? s.slotRight : s.slotWrong]}>
                <Text style={s.number}>{k + 1}</Text>
                <View style={s.flex}>
                  <Text style={[s.label, { color: ok ? p.successText : p.dangerText }]}>{item.fr}</Text>
                  <Text style={t.hint}>{item.en}</Text>
                </View>
              </View>
            );
          })
          : chosen.map((i, k) => (
            <Animated.View key={i} entering={ZoomIn.duration(160)} layout={LinearTransition.springify().damping(18)}>
              <Pressable3D onPress={() => update(chosen.filter((c) => c !== i))} face={p.primaryMuted} edgeColor={p.primary}
                borderColor={p.primary} radius={radius.sm} faceStyle={s.tile} accessibilityLabel={`${k + 1}: ${exercise.tiles[i]}. Tap to take it back`}>
                <Text style={s.number}>{k + 1}</Text>
                <Text style={[s.label, s.flex]}>{exercise.tiles[i]}</Text>
              </Pressable3D>
            </Animated.View>
          ))}
      </View>
      {!locked && (
        <View style={s.pool}>
          {exercise.tiles.map((tile, i) => (chosen.includes(i) ? null : (
            <Animated.View key={i} entering={FadeIn}>
              <Pressable3D onPress={() => update([...chosen, i])} face={p.card} edgeColor={p.border} borderColor={p.border}
                radius={radius.sm} faceStyle={s.tile} accessibilityLabel={tile}>
                <Text style={[s.label, s.flex]}>{tile}</Text>
              </Pressable3D>
            </Animated.View>
          )))}
        </View>
      )}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.lg },
    ends: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    end: { flex: 1, fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    endRight: { textAlign: 'right' },
    arrow: { fontSize: typography.large, fontFamily: fonts.bold, color: p.textMuted },
    list: { gap: spacing.sm },
    pool: { gap: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 2, borderColor: p.border },
    tile: { minHeight: touchTarget, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    slot: { minHeight: touchTarget, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.sm, borderWidth: 2 },
    slotRight: { backgroundColor: p.successMuted, borderColor: p.success },
    slotWrong: { backgroundColor: p.dangerMuted, borderColor: p.danger },
    number: { fontSize: typography.body, fontFamily: fonts.title, color: p.textMuted, minWidth: spacing.lg },
    label: { fontSize: typography.large, fontFamily: fonts.regular, color: p.text },
    flex: { flex: 1 },
  });
