import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import type { Note, Reading, Visual, Word } from '../content/types';
import type { Place } from '../content/places';
import { sayFrench } from '../services/audio';
import { genderOf } from '../utils/gender';
import { phonetic } from '../content/phonetics';
import { cardShadow, fonts, radius, spacing, sz, typography, usePalette, useStyles, type Palette } from '../theme';
import { Character } from './characters/Character';
import { BookIcon, SpeakerIcon } from './Icons';
import { ReadingCard } from './ReadingCard';
import { RichText } from './RichText';
import { SlowButton, SpeakButton } from './SpeakButton';
import { VisualCard } from './VisualCard';
import { hasWordIcon, WordIcon } from './WordIcon';
import { Pressable3D } from './ui/Pressable3D';

export type Card =
  | { kind: 'word'; word: Word }
  | { kind: 'note'; note: Note }
  | { kind: 'visual'; visual: Visual }
  | { kind: 'reading'; reading: Reading };

/**
 * One Learn card: a single new word, big and clear, a rule with examples, a visual, or something to read
 * (story, dialogue, poem, song…). Every French line plays.
 */
export function LearnCard({ card, place }: { card: Card; place: Place }) {
  if (card.kind === 'word') return <WordCard word={card.word} place={place} />;
  if (card.kind === 'visual') return <VisualCard visual={card.visual} />;
  if (card.kind === 'reading') return <ReadingCard reading={card.reading} />;
  return <NoteCard note={card.note} />;
}

const GENDER = {
  m: { label: 'le · masculine', key: 'masc' },
  f: { label: 'la · feminine', key: 'fem' },
  pl: { label: 'les · plural', key: 'plural' },
} as const;

function WordCard({ word, place }: { word: Word; place: Place }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const g = genderOf(word.fr);
  const chip = g ? GENDER[g] : null;
  return (
    <View style={s.wrap}>
      <View style={s.card}>
        <View style={[s.picture, { backgroundColor: place.bg }]}>
          <Animated.View entering={ZoomIn.springify().damping(12)}>
            {hasWordIcon(word.id)
              ? <WordIcon wordId={word.id} size={sz(150)} ink={place.ink} backdrop={p.onPastel} />
              : <Character who={place.who} size={sz(150)} />}
          </Animated.View>
          {hasWordIcon(word.id) && (
            <View style={s.peek}><Character who={place.who} size={sz(64)} /></View>
          )}
        </View>
        {chip && (
          <View style={[s.chip, { backgroundColor: p[`${chip.key}Muted`] }]}>
            <Text style={[s.chipText, { color: p[chip.key] }]}>{chip.label}</Text>
          </View>
        )}
        <Text style={s.word} accessibilityRole="header">{word.fr}</Text>
        {phonetic(word.fr) && <Text style={s.ipa} accessibilityLabel={`Pronounced ${phonetic(word.fr)}`}>{phonetic(word.fr)}</Text>}
        <Text style={s.meaning}>{word.en}</Text>
        <View style={s.speakers}>
          <SpeakButton text={word.fr} big autoPlay />
          <SlowButton text={word.fr} />
        </View>
      </View>
      {word.tip && (
        <Animated.View entering={FadeInDown.delay(250)} style={s.tip}>
          <Character who="minou" mood="think" size={sz(56)} />
          <RichText text={word.tip} style={s.tipText} />
        </Animated.View>
      )}
    </View>
  );
}

function NoteCard({ note }: { note: Note }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <View style={s.wrap}>
      <View style={s.noteHeader}>
        <View style={s.noteIcon}><BookIcon size={sz(24)} color={p.onSolid} /></View>
        <Text style={s.noteTitle} accessibilityRole="header">{note.title}</Text>
      </View>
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

/** A tappable French line with its English: tap plays it, hold plays it slowly. */
function FrenchRow({ fr, en }: { fr: string; en: string }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <Pressable3D
      onPress={() => sayFrench(fr)}
      onLongPress={() => sayFrench(fr, { slow: true })}
      face={p.card}
      edgeColor={p.borderEdge}
      borderColor={p.border}
      radius={radius.md}
      accessibilityLabel={`${fr}: ${en}`}
      accessibilityHint="Plays the French. Hold to hear it slowly."
      faceStyle={s.row}
    >
      <View style={s.speaker}><SpeakerIcon size={sz(22)} color={p.primary} /></View>
      <View style={s.flex}>
        <Text style={s.fr}>{fr}</Text>
        {phonetic(fr) && <Text style={s.ipaSmall}>{phonetic(fr)}</Text>}
        <Text style={s.en}>{en}</Text>
      </View>
    </Pressable3D>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.md },
    card: { backgroundColor: p.card, borderRadius: radius.xl, padding: spacing.lg, alignItems: 'center', gap: spacing.xs, ...cardShadow(p) },
    picture: { alignSelf: 'stretch', borderRadius: radius.lg, alignItems: 'center', paddingVertical: spacing.md, marginBottom: spacing.md },
    peek: { position: 'absolute', left: spacing.sm, bottom: -spacing.xs },
    chip: { borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: 3 },
    chipText: { fontSize: typography.small, fontFamily: fonts.bold },
    word: { fontSize: typography.hero + 2, fontFamily: fonts.title, color: p.text, textAlign: 'center', marginTop: spacing.xs },
    ipa: { fontSize: typography.large, fontFamily: fonts.ipa, color: p.primary, textAlign: 'center' },
    ipaSmall: { fontSize: typography.small + 1, fontFamily: fonts.ipa, color: p.primary },
    meaning: { fontSize: typography.large, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    speakers: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.lg, marginTop: spacing.md },
    tip: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.sm, paddingRight: spacing.lg, ...cardShadow(p) },
    tipText: { flex: 1, fontSize: typography.body, fontFamily: fonts.regular, color: p.text, lineHeight: typography.body * 1.4 },
    noteHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    noteIcon: { width: sz(44), height: sz(44), borderRadius: radius.sm, backgroundColor: p.primary, alignItems: 'center', justifyContent: 'center' },
    noteTitle: { flex: 1, fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    noteCard: { backgroundColor: p.primaryMuted, borderRadius: radius.lg, padding: spacing.lg },
    body: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, lineHeight: typography.body * 1.5 },
    more: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted, lineHeight: typography.small * 1.5 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
    speaker: { width: sz(40), height: sz(40), borderRadius: 999, backgroundColor: p.primaryMuted, alignItems: 'center', justifyContent: 'center' },
    flex: { flex: 1, gap: 2 },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    en: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
  });
