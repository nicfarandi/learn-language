import { useCallback, useDeferredValue, useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UNITS } from '../../content/fr';
import type { Note, Reading, Sentence, Visual, Word } from '../../src/content/types';
import { placeOf } from '../../src/content/places';
import { Character } from '../../src/components/characters/Character';
import { ChevronIcon, CloseIcon, SpeakerIcon } from '../../src/components/Icons';
import { READING_LABEL } from '../../src/components/ReadingCard';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { sayFrench } from '../../src/services/audio';
import { getAllProgress, type LessonProgress } from '../../src/services/progress';
import { genderOf } from '../../src/utils/gender';
import {
  buildLibrary, filterReadings, groupByLevel, groupByUnit, LEVEL_NAMES, preview, readingKinds, searchEntries,
  type Entry, type Level, type LevelSection, type UnitSection,
} from '../../src/utils/library';
import { phonetic } from '../../src/content/phonetics';
import { hasWordIcon, WordIcon } from '../../src/components/WordIcon';
import { fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

type Segment = 'words' | 'grammar' | 'phrases' | 'readings' | 'pictures';

const SEGMENTS: { value: Segment; label: string }[] = [
  { value: 'words', label: 'Words' },
  { value: 'grammar', label: 'Grammar' },
  { value: 'phrases', label: 'Phrases' },
  { value: 'readings', label: 'Readings' },
  { value: 'pictures', label: 'Pictures' },
];

const PLACEHOLDER: Record<Segment, string> = {
  words: 'Search words', grammar: 'Search rules', phrases: 'Search phrases', readings: 'Search readings', pictures: 'Search pictures',
};

const VISUAL_LABEL: Record<Visual['kind'], string> = { timeline: 'Timeline', table: 'Table', scale: 'Scale', bars: 'Chart' };

type Row =
  | { kind: 'word'; entry: Entry<Word> }
  | { kind: 'note'; entry: Entry<Note> }
  | { kind: 'phrase'; entry: Entry<Sentence> }
  | { kind: 'reading'; entry: Entry<Reading> }
  | { kind: 'visual'; entry: Entry<Visual> };

type Section = { key: string; title: string; banner?: string; data: Row[] };

const levelTitle = (level: Level) => `${level} · ${LEVEL_NAMES[level]}`;

function byUnit<T>(sections: UnitSection<T>[], row: (e: Entry<T>) => Row, title: (s: UnitSection<T>) => string): Section[] {
  return sections.map((sec) => ({
    key: sec.key, title: title(sec), banner: sec.firstOfLevel ? levelTitle(sec.level) : undefined, data: sec.data.map(row),
  }));
}

function byLevel<T>(sections: LevelSection<T>[], row: (e: Entry<T>) => Row): Section[] {
  return sections.map((sec) => ({ key: sec.key, title: levelTitle(sec.level), data: sec.data.map(row) }));
}

const unitTitle = <T,>(sec: UnitSection<T>) => `Unit ${sec.unitNumber} · ${sec.unitTitle}`;

/**
 * The Library: everything from finished lessons. Words (tap to hear), Grammar (every rule card, by level and
 * unit), Phrases (lesson sentences, tap to hear), Readings (stories, dialogues, songs… by kind) and Pictures.
 * The course is indexed once per progress change; search and grouping work on that index.
 */
export default function Library() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const load = useCallback(() => getAllProgress(), []);
  const { data: progress } = useFocusQuery<Record<string, LessonProgress>>(load, {});
  const [segment, setSegment] = useState<Segment>('words');
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<Reading['kind'] | 'all'>('all');
  const search = useDeferredValue(query);

  const library = useMemo(() => buildLibrary(UNITS, new Set(Object.keys(progress))), [progress]);
  const kinds = useMemo(() => readingKinds(library.readings), [library]);

  const { sections, count } = useMemo((): { sections: Section[]; count: number } => {
    switch (segment) {
      case 'words': {
        const found = searchEntries(library.words, search);
        return { count: found.length, sections: byUnit(groupByUnit(found), (entry) => ({ kind: 'word', entry }), (sec) => placeOf(sec.unitId).name) };
      }
      case 'grammar': {
        const found = searchEntries(library.notes, search);
        return { count: found.length, sections: byUnit(groupByUnit(found), (entry) => ({ kind: 'note', entry }), unitTitle) };
      }
      case 'phrases': {
        const found = searchEntries(library.phrases, search);
        return { count: found.length, sections: byUnit(groupByUnit(found), (entry) => ({ kind: 'phrase', entry }), unitTitle) };
      }
      case 'readings': {
        const found = searchEntries(filterReadings(library.readings, kinds.includes(kind as Reading['kind']) ? kind : 'all'), search);
        return { count: found.length, sections: byLevel(groupByLevel(found), (entry) => ({ kind: 'reading', entry })) };
      }
      case 'pictures': {
        const found = searchEntries(library.visuals, search);
        return { count: found.length, sections: byLevel(groupByLevel(found), (entry) => ({ kind: 'visual', entry })) };
      }
    }
  }, [library, segment, search, kind, kinds]);

  const total = {
    words: library.words.length, grammar: library.notes.length, phrases: library.phrases.length,
    readings: library.readings.length, pictures: library.visuals.length,
  }[segment];
  const searching = search.trim().length > 0;
  const nothingYet = total === 0;

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <View style={s.top}>
        <Text style={s.title} accessibilityRole="header">Library</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}
          accessibilityRole="tablist">
          {SEGMENTS.map((seg) => (
            <Chip key={seg.value} label={seg.label} on={segment === seg.value} onPress={() => setSegment(seg.value)} />
          ))}
        </ScrollView>
        {!nothingYet && (
          <View style={s.searchBox}>
            <TextInput value={query} onChangeText={setQuery} placeholder={PLACEHOLDER[segment]} placeholderTextColor={p.textMuted}
              style={s.input} autoCapitalize="none" autoCorrect={false} returnKeyType="search" accessibilityLabel={PLACEHOLDER[segment]} />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear the search" style={s.clear} hitSlop={4}>
                <CloseIcon size={sz(18)} color={p.textMuted} />
              </Pressable>
            )}
          </View>
        )}
        {segment === 'readings' && kinds.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
            <Chip label="All" small on={kind === 'all' || !kinds.includes(kind)} onPress={() => setKind('all')} />
            {kinds.map((k) => <Chip key={k} label={READING_LABEL[k]} small on={kind === k} onPress={() => setKind(k)} />)}
          </ScrollView>
        )}
      </View>
      <SectionList
        key={segment}
        sections={sections}
        keyExtractor={(row) => row.entry.item.id}
        contentContainerStyle={s.body}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={12}
        windowSize={7}
        ListHeaderComponent={nothingYet ? undefined : <Text style={s.muted}>{countLine(segment, count, searching)}</Text>}
        ListEmptyComponent={
          <View style={s.empty}>
            <Character who="minou" mood="think" size={sz(120)} />
            <Text style={s.emptyText}>{nothingYet ? EMPTY[segment] : `Nothing matches “${search.trim()}”.`}</Text>
          </View>
        }
        // Place ink is made for the pastel postcard, not the page: in dark mode it would barely show.
        renderSectionHeader={({ section }) => (
          <View>
            {section.banner && <Text style={s.banner} accessibilityRole="header">{section.banner}</Text>}
            <Text style={s.section} accessibilityRole="header">{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => <LibraryRow row={item} />}
      />
    </SafeAreaView>
  );
}

const EMPTY: Record<Segment, string> = {
  words: 'Words from the lessons you finish will gather here.',
  grammar: 'The rule cards from the lessons you finish will gather here.',
  phrases: 'Sentences from the lessons you finish will gather here.',
  readings: 'Stories, dialogues, poems and songs from the lessons you finish will gather here.',
  pictures: 'Timelines, tables and charts from the lessons you finish will gather here.',
};

function countLine(segment: Segment, n: number, searching: boolean): string {
  const num = n.toLocaleString('en');
  const found = searching ? ' found' : '';
  switch (segment) {
    case 'words': return `${num} ${n === 1 ? 'word' : 'words'}${found}. Tap one to hear it.`;
    case 'grammar': return `${num} rule ${n === 1 ? 'card' : 'cards'}${found}. Tap one to open it.`;
    case 'phrases': return `${num} ${n === 1 ? 'phrase' : 'phrases'}${found}. Tap one to hear it.`;
    case 'readings': return `${num} ${n === 1 ? 'reading' : 'readings'}${found}. Tap one to read it.`;
    case 'pictures': return `${num} ${n === 1 ? 'picture' : 'pictures'}${found}. Tap one to open it.`;
  }
}

function LibraryRow({ row }: { row: Row }) {
  switch (row.kind) {
    case 'word': return <WordRow entry={row.entry} />;
    case 'phrase': return <PhraseRow entry={row.entry} />;
    case 'note': return <OpenRow id={row.entry.item.id} kicker={`Lesson: ${row.entry.lessonTitle}`} title={row.entry.item.title} sub={preview(row.entry.item.body)} />;
    case 'reading': {
      const r = row.entry.item;
      return <OpenRow id={r.id} kicker={`${READING_LABEL[r.kind]} · Unit ${row.entry.unitNumber}`} title={r.title} sub={r.source} />;
    }
    case 'visual': {
      const v = row.entry.item;
      return <OpenRow id={v.id} kicker={`${VISUAL_LABEL[v.kind]} · Unit ${row.entry.unitNumber}`} title={v.title} sub={v.caption ? preview(v.caption) : undefined} />;
    }
  }
}

function WordRow({ entry }: { entry: Entry<Word> }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const word = entry.item;
  const place = placeOf(entry.unitId);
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

/** A lesson sentence: tap plays it, hold plays it slowly. */
function PhraseRow({ entry }: { entry: Entry<Sentence> }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const { fr, en } = entry.item;
  return (
    <Pressable3D
      onPress={() => sayFrench(fr)}
      onLongPress={() => sayFrench(fr, { slow: true })}
      face={p.card}
      edgeColor={p.borderEdge}
      radius={radius.md}
      depth={sz(2)}
      accessibilityLabel={`${fr}: ${en}`}
      accessibilityHint="Plays the French. Hold to hear it slowly."
      style={s.rowWrap}
      faceStyle={s.row}
    >
      <View style={s.speaker}><SpeakerIcon size={sz(22)} color={p.primary} /></View>
      <View style={s.flex}>
        <Text style={s.phrase}>{fr}</Text>
        {phonetic(fr) && <Text style={s.ipa}>{phonetic(fr)}</Text>}
        <Text style={s.en}>{en}</Text>
      </View>
    </Pressable3D>
  );
}

/** A rule card, reading or picture: tap opens it in full. */
function OpenRow({ id, kicker, title, sub }: { id: string; kicker: string; title: string; sub?: string }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <Pressable3D
      onPress={() => router.push({ pathname: '/library/[id]', params: { id } })}
      face={p.card}
      edgeColor={p.borderEdge}
      radius={radius.md}
      depth={sz(2)}
      accessibilityLabel={`${title}. ${kicker}`}
      accessibilityHint="Opens it in full"
      style={s.rowWrap}
      faceStyle={s.row}
    >
      <View style={s.flex}>
        <Text style={s.kicker}>{kicker}</Text>
        <Text style={s.rowTitle}>{title}</Text>
        {sub ? <Text style={s.en} numberOfLines={2}>{sub}</Text> : null}
      </View>
      <ChevronIcon size={sz(22)} color={p.primary} />
    </Pressable3D>
  );
}

function Chip({ label, on, small, onPress }: { label: string; on: boolean; small?: boolean; onPress: () => void }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <Pressable3D
      onPress={onPress}
      face={on ? p.primary : p.card}
      edgeColor={on ? p.primaryEdge : p.borderEdge}
      borderColor={on ? undefined : p.border}
      radius={999}
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      faceStyle={[s.chip, small && s.chipSmall]}
    >
      <Text style={[s.chipText, small && s.chipTextSmall, { color: on ? p.primaryText : p.text }]}>{label}</Text>
    </Pressable3D>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    top: { gap: spacing.sm, paddingTop: spacing.lg, paddingBottom: spacing.xs },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text, paddingHorizontal: spacing.lg },
    chips: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.xs },
    chip: { minHeight: touchTarget, minWidth: touchTarget, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center' },
    chipSmall: { paddingHorizontal: spacing.md },
    chipText: { fontSize: typography.body, fontFamily: fonts.bold },
    chipTextSmall: { fontSize: typography.small + 1 },
    searchBox: {
      flexDirection: 'row', alignItems: 'center', marginHorizontal: spacing.lg, backgroundColor: p.card, borderRadius: radius.md,
      borderWidth: 1, borderColor: p.border, minHeight: touchTarget,
    },
    input: { flex: 1, minHeight: touchTarget, paddingHorizontal: spacing.md, fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    clear: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
    body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, marginTop: spacing.xs },
    empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xxl },
    emptyText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    banner: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary, letterSpacing: 1, marginTop: spacing.xl, textTransform: 'uppercase' },
    section: { fontSize: typography.large, fontFamily: fonts.title, color: p.text, marginTop: spacing.md, marginBottom: spacing.sm },
    rowWrap: { marginBottom: spacing.sm },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minHeight: sz(56) },
    dot: { width: sz(9), height: sz(9), borderRadius: 999 },
    tile: { width: sz(44), height: sz(44), borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
    speaker: { width: sz(40), height: sz(40), borderRadius: 999, backgroundColor: p.primaryMuted, alignItems: 'center', justifyContent: 'center' },
    frRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    flex: { flex: 1, gap: 2 },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    phrase: { fontSize: typography.body + 1, fontFamily: fonts.bold, color: p.text },
    kicker: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary },
    rowTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    en: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    ipa: { fontSize: typography.small + 1, fontFamily: fonts.ipa, color: p.primary },
  });
