import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { Note, Word } from '../content/types';
import { sayFrench } from '../services/audio';
import { fonts, radius, spacing, sz, typography, usePalette, useStyles, type Palette } from '../theme';
import { BookIcon, SpeakerIcon } from './Icons';
import { RichText } from './RichText';
import { SpeechBubble } from './exercises/parts';
import { Pressable3D } from './ui/Pressable3D';

export type Card = { kind: 'words'; words: Word[] } | { kind: 'note'; note: Note };

/** One Learn card: Coco introduces the lesson's new words, or a rule with examples. Every French line plays. */
export function LearnCard({ card, goal }: { card: Card; goal?: string }) {
  const s = useStyles(makeStyles);
  if (card.kind === 'words') {
    return (
      <View style={s.wrap}>
        <SpeechBubble who="coco">
          <Text style={s.bubbleTitle}>New words!</Text>
          {goal && <Text style={s.bubbleText}>{goal}</Text>}
        </SpeechBubble>
        <Text style={s.hint}>Tap a word to hear it. Hold to hear it slowly.</Text>
        {card.words.map((w, i) => (
          <Animated.View key={w.id} entering={FadeInDown.delay(60 * i).springify().damping(16)}>
            <FrenchRow fr={w.fr} en={w.en} tip={w.tip} />
          </Animated.View>
        ))}
      </View>
    );
  }
  const { note } = card;
  return (
    <View style={s.wrap}>
      <NoteHeader title={note.title} />
      <View style={s.noteCard}>
        <RichText text={note.body} style={s.body} />
      </View>
      {note.examples.map((e, i) => (
        <Animated.View key={i} entering={FadeInDown.delay(80 * i).springify().damping(16)}>
          <FrenchRow fr={e.fr} en={e.en} />
        </Animated.View>
      ))}
      {note.more && <RichText text={note.more} style={s.more} />}
    </View>
  );
}

function NoteHeader({ title }: { title: string }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <View style={s.noteHeader}>
      <View style={s.noteIcon}><BookIcon size={sz(24)} color={p.onSolid} /></View>
      <Text style={s.noteTitle} accessibilityRole="header">{title}</Text>
    </View>
  );
}

/** A tappable French line with its English: tap plays it, hold plays it slowly. */
function FrenchRow({ fr, en, tip }: { fr: string; en: string; tip?: string }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <Pressable3D
      onPress={() => sayFrench(fr)}
      onLongPress={() => sayFrench(fr, { slow: true })}
      face={p.card}
      edgeColor={p.border}
      borderColor={p.border}
      radius={radius.md}
      accessibilityLabel={`${fr}: ${en}`}
      accessibilityHint="Plays the French. Hold to hear it slowly."
      faceStyle={s.row}
    >
      <View style={s.speaker}><SpeakerIcon size={sz(22)} color={p.primary} /></View>
      <View style={s.flex}>
        <Text style={s.fr}>{fr}</Text>
        <Text style={s.en}>{en}</Text>
        {tip && <Text style={s.tip}>{tip}</Text>}
      </View>
    </Pressable3D>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.md },
    bubbleTitle: { fontSize: typography.large, fontFamily: fonts.black, color: p.text },
    bubbleText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    hint: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    noteIcon: { width: sz(44), height: sz(44), borderRadius: radius.md, backgroundColor: p.primary, alignItems: 'center', justifyContent: 'center' },
    noteTitle: { flex: 1, fontSize: typography.title, fontFamily: fonts.black, color: p.text },
    noteCard: { backgroundColor: p.primaryMuted, borderRadius: radius.lg, padding: spacing.lg },
    body: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, lineHeight: typography.body * 1.5 },
    more: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted, lineHeight: typography.small * 1.5 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
    speaker: { width: sz(40), height: sz(40), borderRadius: radius.sm, backgroundColor: p.primaryMuted, alignItems: 'center', justifyContent: 'center' },
    flex: { flex: 1, gap: 2 },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    en: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    tip: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted, fontStyle: 'italic' },
  });
