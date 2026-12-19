import { useCallback, useMemo } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UNITS } from '../../content/fr';
import type { Word } from '../../src/content/types';
import { placeOf, type Place } from '../../src/content/places';
import { Character } from '../../src/components/characters/Character';
import { SpeakerIcon } from '../../src/components/Icons';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { sayFrench } from '../../src/services/audio';
import { getAllProgress, type LessonProgress } from '../../src/services/progress';
import { genderOf } from '../../src/utils/gender';
import { phonetic } from '../../src/content/phonetics';
import { hasWordIcon, WordIcon } from '../../src/components/WordIcon';
import { fonts, radius, spacing, sz, typography, usePalette, useStyles, type Palette } from '../../src/theme';

/** Every word from finished lessons, by place. Tap to hear it; the colour dot shows le / la / les. */
export default function Words() {
  const s = useStyles(makeStyles);
  const load = useCallback(() => getAllProgress(), []);
  const { data: progress } = useFocusQuery<Record<string, LessonProgress>>(load, {});
  const sections = useMemo(
    () => UNITS.map((u) => ({
      key: u.id,
      title: placeOf(u.id).name,
      ink: placeOf(u.id).ink,
      place: placeOf(u.id),
      data: u.lessons.filter((l) => progress[l.id]).flatMap((l) => l.words),
    })).filter((sec) => sec.data.length > 0),
    [progress],
  );
  const count = sections.reduce((n, sec) => n + sec.data.length, 0);

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <SectionList
        sections={sections}
        keyExtractor={(w) => w.id}
        contentContainerStyle={s.body}
        stickySectionHeadersEnabled={false}
        ListHeaderComponent={
          <View style={s.top}>
            <Text style={s.title} accessibilityRole="header">Your words</Text>
            <Text style={s.muted}>{count} words so far. Tap one to hear it.</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={s.empty}>
            <Character who="minou" mood="think" size={sz(120)} />
            <Text style={s.muted}>Words from the lessons you finish will gather here.</Text>
          </View>
        }
        // Place ink is made for the pastel postcard, not the page: in dark mode it would barely show.
        renderSectionHeader={({ section }) => <Text style={s.section}>{section.title}</Text>}
        renderItem={({ item, section }) => <WordRow word={item} place={section.place} />}
      />
    </SafeAreaView>
  );
}

function WordRow({ word, place }: { word: Word; place: Place }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const g = genderOf(word.fr);
  const dot = g === 'm' ? p.masc : g === 'f' ? p.fem : g === 'pl' ? p.plural : 'transparent';
  return (
    <Pressable3D
      onPress={() => sayFrench(word.fr)}
      onLongPress={() => sayFrench(word.fr, { slow: true })}
      face={p.card}
      edgeColor={p.borderEdge}
      radius={radius.md}
      depth={sz(2)}
      accessibilityLabel={`${word.fr}: ${word.en}`}
      accessibilityHint="Plays the French"
      style={s.rowWrap}
      faceStyle={s.row}
    >
      <View style={[s.tile, { backgroundColor: place.bg }]}>
        {hasWordIcon(word.id)
          ? <WordIcon wordId={word.id} size={sz(40)} ink={place.ink} backdrop={p.onPastel} />
          : <Character who={place.who} size={sz(40)} />}
      </View>
      <View style={s.flex}>
        <View style={s.frRow}>
          <Text style={s.fr}>{word.fr}</Text>
          {g && <View style={[s.dot, { backgroundColor: dot }]} accessibilityLabel={g === 'm' ? 'masculine' : g === 'f' ? 'feminine' : 'plural'} />}
        </View>
        {phonetic(word.fr) && <Text style={s.ipa}>{phonetic(word.fr)}</Text>}
        <Text style={s.en}>{word.en}</Text>
      </View>
      <SpeakerIcon size={sz(22)} color={p.primary} />
    </Pressable3D>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, paddingBottom: spacing.xxl },
    top: { gap: spacing.xs, marginBottom: spacing.sm },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'left' },
    empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxl },
    section: { fontSize: typography.large, fontFamily: fonts.title, color: p.text, marginTop: spacing.lg, marginBottom: spacing.sm },
    rowWrap: { marginBottom: spacing.sm },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: sz(56) },
    dot: { width: sz(9), height: sz(9), borderRadius: 999 },
    tile: { width: sz(44), height: sz(44), borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
    frRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    flex: { flex: 1 },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    en: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    ipa: { fontSize: typography.small + 1, fontFamily: fonts.ipa, color: p.primary },
  });
