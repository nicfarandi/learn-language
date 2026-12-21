import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import type { Note } from '../content/types';
import type { Explain } from '../utils/exercises';
import { keepPunctuation, type Verdict } from '../utils/text';
import { fonts, spacing, sz, typography, usePalette, useStyles, type Palette } from '../theme';
import { Button } from './Button';
import { Character } from './characters/Character';
import { CheckIcon, CloseIcon } from './Icons';
import { RichText } from './RichText';
import { phonetic } from '../content/phonetics';
import { SpeakButton } from './SpeakButton';

const PRAISE = ['Bravo !', 'Super !', 'Parfait !', 'Très bien !', 'Excellent !', 'C’est ça !'];

/**
 * After every answer, a sheet slides up from the bottom: green for right, amber for almost, red for wrong.
 * Coco reacts, the right French is shown and can be heard, and a wrong answer gets the rule that explains it.
 */
export function Feedback({ verdict, explain, note, onContinue, bottomInset, heading }: {
  verdict: Verdict; explain?: Explain; note?: Note; onContinue: () => void; bottomInset: number;
  /** Replaces the usual heading, e.g. for an answer right on the second try. */
  heading?: string;
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [praise] = useState(() => PRAISE[Math.floor(Math.random() * PRAISE.length)]);
  const tone = {
    right: { bg: p.successMuted, ink: p.successText, solid: p.success, heading: praise, button: 'success' as const },
    almost: { bg: p.warningMuted, ink: p.warningText, solid: p.warning, heading: 'Almost! Mind the spelling:', button: 'primary' as const },
    wrong: { bg: p.dangerMuted, ink: p.dangerText, solid: p.danger, heading: 'Not quite. It’s:', button: 'danger' as const },
  }[verdict];

  return (
    <Animated.View
      entering={SlideInDown.springify().damping(20).stiffness(180)}
      style={[s.sheet, { backgroundColor: tone.bg, paddingBottom: spacing.lg + bottomInset }]}
      accessibilityLiveRegion="polite"
    >
      <View style={s.top}>
        <View style={[s.badge, { backgroundColor: tone.solid }]}>
          {verdict === 'wrong' ? <CloseIcon size={sz(22)} color={p.onSolid} /> : <CheckIcon size={sz(22)} color={p.onSolid} />}
        </View>
        <Text style={[s.heading, { color: tone.ink }]} accessibilityRole="header">{heading ?? tone.heading}</Text>
        <View style={s.mascot}>
          <Character who="minou" mood={verdict === 'wrong' ? 'sad' : 'cheer'} size={sz(76)} />
        </View>
      </View>
      <ScrollView style={s.scroll} contentContainerStyle={s.scrollBody}>
        {explain && (
          <View style={s.row}>
            <SpeakButton text={explain.fr} autoPlay={verdict !== 'right'} />
            <View style={s.flex}>
              <Text style={[s.fr, { color: tone.ink }]}>{keepPunctuation(explain.fr)}</Text>
              {phonetic(explain.fr) && <Text style={[s.ipa, { color: tone.ink }]}>{phonetic(explain.fr)}</Text>}
              <Text style={[s.en, { color: tone.ink }]}>{explain.en}</Text>
            </View>
          </View>
        )}
        {explain?.tip && <Text style={[s.tip, { color: tone.ink }]}>{explain.tip}</Text>}
        {note && verdict !== 'right' && (
          <View style={s.note}>
            <Text style={[s.noteTitle, { color: tone.ink }]}>Why: {note.title}</Text>
            <RichText text={note.body} style={[s.noteBody, { color: tone.ink }]} />
          </View>
        )}
      </ScrollView>
      <Button label={verdict === 'wrong' ? 'Got it' : 'Continue'} kind={tone.button} onPress={onContinue} />
    </Animated.View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    sheet: {
      position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: spacing.lg, paddingTop: spacing.lg,
      gap: spacing.md, maxHeight: '70%', borderTopLeftRadius: sz(28), borderTopRightRadius: sz(28),
      shadowColor: p.shadow, shadowOpacity: 0.12, shadowRadius: 12, elevation: 12,
    },
    top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    badge: { width: sz(36), height: sz(36), borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
    heading: { flex: 1, fontSize: typography.title, fontFamily: fonts.title },
    mascot: { marginTop: -sz(48) },
    scroll: { flexGrow: 0 },
    scrollBody: { gap: spacing.sm },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    flex: { flex: 1 },
    fr: { fontSize: typography.large, fontFamily: fonts.bold },
    en: { fontSize: typography.body, fontFamily: fonts.regular },
    ipa: { fontSize: typography.body - 1, fontFamily: fonts.ipa, opacity: 0.8 },
    tip: { fontSize: typography.body, fontFamily: fonts.regular },
    note: { gap: spacing.xs, paddingTop: spacing.xs },
    noteTitle: { fontSize: typography.body, fontFamily: fonts.bold },
    noteBody: { fontSize: typography.body, fontFamily: fonts.regular, lineHeight: typography.body * 1.4, color: p.text },
  });
