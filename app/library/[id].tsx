import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UNITS } from '../../content/fr';
import { placeOf } from '../../src/content/places';
import { Button } from '../../src/components/Button';
import { CloseIcon } from '../../src/components/Icons';
import { LearnCard } from '../../src/components/LearnCard';
import { ReadingCard } from '../../src/components/ReadingCard';
import { VisualCard } from '../../src/components/VisualCard';
import { findLibraryItem, LEVEL_NAMES } from '../../src/utils/library';
import { fonts, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

/** One rule card, reading or picture from the Library, in full, with the unit and lesson it came from. */
export default function LibraryItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useStyles(makeStyles);
  const p = usePalette();
  const found = useMemo(() => findLibraryItem(UNITS, String(id ?? '')), [id]);

  if (!found) {
    return (
      <SafeAreaView style={[s.screen, s.body]}>
        <Text style={s.missing}>This card is no longer in the course.</Text>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <View style={s.bar}>
        <View style={s.flex}>
          <Text style={s.kicker}>{found.level} · {LEVEL_NAMES[found.level]} · Unit {found.unitNumber}</Text>
          <Text style={s.from} numberOfLines={2}>{found.unitTitle} · {found.lessonTitle}</Text>
        </View>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back to the Library" style={s.close} hitSlop={8}>
          <CloseIcon size={sz(24)} color={p.text} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={s.body}>
        {found.kind === 'note' && <LearnCard card={{ kind: 'note', note: found.item }} place={placeOf(found.unitId)} />}
        {found.kind === 'reading' && <ReadingCard reading={found.item} />}
        {found.kind === 'visual' && <VisualCard visual={found.item} />}
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    bar: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
    flex: { flex: 1, gap: 2 },
    kicker: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary },
    from: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    close: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
    body: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md },
    missing: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
  });
