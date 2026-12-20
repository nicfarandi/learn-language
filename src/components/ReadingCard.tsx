import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Reading, ReadingQuestion } from '../content/types';
import { sayFrench, sayFrenchLines } from '../services/audio';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../theme';
import { BookIcon, SpeakerIcon } from './Icons';
import { Pressable3D } from './ui/Pressable3D';

export const READING_LABEL: Record<Reading['kind'], string> = {
  story: 'Story', dialogue: 'Dialogue', poem: 'Poem', song: 'Song', letter: 'Letter', article: 'Article', culture: 'Culture',
};

/**
 * A story, dialogue, poem, song, letter, article or culture note. Tap a line to hear it, hold for slow;
 * the English stays hidden until asked for, so the French is read first. Questions at the end check it.
 */
export function ReadingCard({ reading }: { reading: Reading }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [english, setEnglish] = useState(false);
  const verse = reading.kind === 'poem' || reading.kind === 'song';
  // A different colour per speaker in a dialogue, in order of first appearance.
  const speakers = [...new Set(reading.lines.map((l) => l.who).filter(Boolean))] as string[];
  const tints = [p.primary, p.fem, p.success, p.plural, p.warningText];

  return (
    <View style={s.wrap}>
      <View style={s.header}>
        <View style={s.icon}><BookIcon size={sz(24)} color={p.onSolid} /></View>
        <View style={s.flex}>
          <Text style={s.kind}>{READING_LABEL[reading.kind]}</Text>
          <Text style={s.title} accessibilityRole="header">{reading.title}</Text>
        </View>
      </View>
      {reading.intro && <Text style={s.intro}>{reading.intro}</Text>}
      <View style={s.card}>
        {reading.lines.map((line, i) => {
          if (!line.fr.trim()) return <View key={i} style={s.stanza} />;
          const tint = line.who ? tints[speakers.indexOf(line.who) % tints.length] : undefined;
          return (
            <Pressable key={i} onPress={() => sayFrench(line.fr)} onLongPress={() => sayFrench(line.fr, { slow: true })}
              accessibilityRole="button" accessibilityLabel={`${line.who ? `${line.who}: ` : ''}${line.fr}. ${line.en}`}
              accessibilityHint="Plays the line. Hold to hear it slowly." style={s.line}>
              {line.who && <Text style={[s.who, { color: tint }]}>{line.who}</Text>}
              <Text style={[s.fr, verse && s.verse]}>{line.fr}</Text>
              {english && <Text style={[s.en, verse && s.verse]}>{line.en}</Text>}
            </Pressable>
          );
        })}
        <Text style={s.source}>{reading.source}</Text>
      </View>
      <View style={s.tools}>
        <Pressable3D onPress={() => setEnglish((e) => !e)} face={p.card} edgeColor={p.borderEdge} borderColor={p.border} radius={999}
          accessibilityLabel={english ? 'Hide the English' : 'Show the English'} accessibilityState={{ selected: english }} faceStyle={s.tool}>
          <Text style={s.toolText}>{english ? 'Hide English' : 'Show English'}</Text>
        </Pressable3D>
        <Pressable3D onPress={() => { sayFrenchLines(reading.lines.filter((l) => l.fr.trim()).map((l) => l.fr)); }}
          face={p.primary} edgeColor={p.primaryEdge} radius={999} accessibilityLabel="Listen to it all" faceStyle={s.tool}>
          <View style={s.row}>
            <SpeakerIcon size={sz(20)} color={p.primaryText} />
            <Text style={[s.toolText, { color: p.primaryText }]}>Listen</Text>
          </View>
        </Pressable3D>
      </View>
      {reading.questions?.map((q, i) => <Question key={i} q={q} n={i + 1} />)}
    </View>
  );
}

/** One comprehension question: tap an option, see at once whether it was right. Not scored. */
function Question({ q, n }: { q: ReadingQuestion; n: number }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <View style={s.question}>
      <Text style={s.q}>{n}. {q.q}</Text>
      {q.options.map((o) => {
        const chosen = picked === o;
        const right = picked !== null && o === q.answer;
        const face = right ? p.successMuted : chosen ? p.dangerMuted : p.card;
        return (
          <Pressable3D key={o} onPress={() => setPicked(o)} disabled={picked !== null} face={face} edgeColor={p.borderEdge}
            borderColor={right ? p.success : chosen ? p.danger : p.border} radius={radius.md}
            accessibilityLabel={o} accessibilityState={{ selected: chosen }} faceStyle={s.option}>
            <Text style={[s.optionText, right && { color: p.successText }, chosen && !right && { color: p.dangerText }]}>{o}</Text>
          </Pressable3D>
        );
      })}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.md },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    icon: { width: sz(44), height: sz(44), borderRadius: radius.sm, backgroundColor: p.success, alignItems: 'center', justifyContent: 'center' },
    flex: { flex: 1 },
    kind: { fontSize: typography.small, fontFamily: fonts.bold, color: p.successText, textTransform: 'uppercase', letterSpacing: 1 },
    title: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    intro: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, lineHeight: typography.body * 1.4 },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.xs, ...cardShadow(p) },
    line: { paddingVertical: spacing.xs, minHeight: sz(36), justifyContent: 'center' },
    stanza: { height: spacing.md },
    who: { fontSize: typography.small, fontFamily: fonts.bold },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text, lineHeight: typography.large * 1.35 },
    en: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    verse: { fontStyle: 'italic', textAlign: 'center' },
    source: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'right', marginTop: spacing.sm },
    tools: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' },
    tool: { minHeight: touchTarget, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center' },
    toolText: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    question: { gap: spacing.sm, marginTop: spacing.sm },
    q: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    option: { minHeight: touchTarget, paddingHorizontal: spacing.md, justifyContent: 'center' },
    optionText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
  });
