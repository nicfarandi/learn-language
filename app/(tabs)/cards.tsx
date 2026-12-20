import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LESSONS } from '../../content/fr';
import { Button } from '../../src/components/Button';
import { ConfirmSheet } from '../../src/components/ConfirmSheet';
import { CloseIcon } from '../../src/components/Icons';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import {
  deleteOwnCard, getCardPrefs, getCardStates, listOwnCards, newCardsSeenToday, setCardPref,
  type CardPrefs, type FrontSide,
} from '../../src/services/flashcards';
import { getAllProgress } from '../../src/services/progress';
import { buildDeck, summarise, type DeckSummary, type OwnCard } from '../../src/utils/flashcards';
import { addDays, LEVEL_DAYS, levelName, LONG_TERM, waitLabel } from '../../src/utils/srs';
import { dayKey } from '../../src/utils/streak';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

type Data = { summary: DeckSummary; newToday: number; prefs: CardPrefs; own: OwnCard[] };
const EMPTY: Data = {
  summary: { total: 0, fresh: 0, levels: Array(LONG_TERM + 1).fill(0), dueToday: 0, dueTomorrow: 0 },
  newToday: 0,
  prefs: { newPerDay: 10, front: 'fr' },
  own: [],
};

const NEW_PER_DAY = [0, 5, 10, 20, 30];
const FRONTS: { value: FrontSide; label: string }[] = [
  { value: 'fr', label: 'French' }, { value: 'en', label: 'English' }, { value: 'mix', label: 'Mix' },
];

async function loadCards(): Promise<Data> {
  const [progress, states, prefs, own, seen] = await Promise.all([
    getAllProgress(), getCardStates(), getCardPrefs(), listOwnCards(), newCardsSeenToday(),
  ]);
  const today = dayKey(new Date());
  const deck = buildDeck(LESSONS.map((l) => l.lesson), new Set(Object.keys(progress)), own);
  const summary = summarise(deck, states, today, addDays(today, 1));
  return { summary, newToday: Math.min(summary.fresh, Math.max(0, prefs.newPerDay - seen)), prefs, own };
}

/** Flashcards: today's reviews, the memory ladder, settings and the learner's own cards. */
export default function CardsTab() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  // loadCards is module-level, so it is already stable between renders.
  const { data, reload } = useFocusQuery<Data>(loadCards, EMPTY);
  const { summary, newToday, prefs, own } = data;
  const [removing, setRemoving] = useState<OwnCard | null>(null);
  const toStudy = summary.dueToday + newToday;

  const [saveError, setSaveError] = useState<string | null>(null);
  const attempt = async (task: () => Promise<void>) => {
    setSaveError(null);
    try {
      await task();
      await reload();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    }
  };
  const change = <K extends keyof CardPrefs>(key: K, value: CardPrefs[K]) => attempt(() => setCardPref(key, value));

  const ladder: { name: string; count: number; wait: string }[] = [
    { name: levelName(null), count: summary.fresh, wait: `${prefs.newPerDay} a day` },
    { name: levelName(0), count: summary.levels[0], wait: 'again today' },
    ...LEVEL_DAYS.map((d, i) => ({ name: levelName(i + 1), count: summary.levels[i + 1], wait: `every ${waitLabel(d)}` })),
    { name: levelName(LONG_TERM), count: summary.levels[LONG_TERM], wait: 'every 2+ mo' },
  ];
  const most = Math.max(1, ...ladder.map((r) => r.count));

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.body}>
        <Text style={s.title} accessibilityRole="header">Flashcards</Text>

        <View style={s.panel}>
          <Text style={s.big}>{toStudy === 0 ? 'All done for today' : `${toStudy} ${toStudy === 1 ? 'card' : 'cards'} to study`}</Text>
          <Text style={s.muted}>
            {summary.total === 0
              ? 'Words from the lessons you finish become cards here. You can also add your own.'
              : `${summary.dueToday} to review · ${newToday} new · ${summary.dueTomorrow} due tomorrow`}
          </Text>
          <Button label="Study now" disabled={toStudy === 0} onPress={() => router.push('/flashcards/review')} />
        </View>

        <Text style={s.section} accessibilityRole="header">Memory levels</Text>
        <Text style={s.muted}>
          Each right answer moves a card up a level, and it waits longer before you see it again. Forget it and it
          starts over. After Level 5 it counts as long-term memory.
        </Text>
        <View style={s.panel}>
          {ladder.map((r) => (
            <View key={r.name} style={s.rung} accessible accessibilityLabel={`${r.name}: ${r.count} cards, ${r.wait}`}>
              <Text style={s.rungName}>{r.name}</Text>
              <View style={s.track}>
                <View style={[s.fill, { width: `${(r.count / most) * 100}%`, backgroundColor: r.name === 'Long-term' ? p.success : p.primary }]} />
              </View>
              <Text style={s.rungCount}>{r.count}</Text>
              <Text style={s.rungWait}>{r.wait}</Text>
            </View>
          ))}
        </View>

        {saveError && <Text style={s.error} accessibilityLiveRegion="polite">Could not save: {saveError}</Text>}
        <Text style={s.section} accessibilityRole="header">Settings</Text>
        <Text style={s.label}>New cards a day</Text>
        <View style={s.chips}>
          {NEW_PER_DAY.map((n) => (
            <Chip key={n} label={String(n)} on={prefs.newPerDay === n} onPress={() => void change('newPerDay', n)} />
          ))}
        </View>
        <Text style={s.label}>Show first</Text>
        <View style={s.chips}>
          {FRONTS.map((f) => (
            <Chip key={f.value} label={f.label} on={prefs.front === f.value} onPress={() => void change('front', f.value)} />
          ))}
        </View>

        <Text style={s.section} accessibilityRole="header">Your own cards</Text>
        <Text style={s.muted}>Words you meet outside the course: a song, a menu, a show.</Text>
        {own.map((c) => (
          <View key={c.id} style={s.own}>
            <View style={s.flex}>
              <Text style={s.ownFr}>{c.fr}</Text>
              <Text style={s.muted}>{c.en}</Text>
            </View>
            <Pressable3D
              onPress={() => setRemoving(c)}
              face={p.card}
              edgeColor={p.card}
              depth={0}
              radius={999}
              accessibilityLabel={`Delete ${c.fr}`}
              faceStyle={s.remove}
            >
              <CloseIcon size={sz(20)} color={p.textMuted} />
            </Pressable3D>
          </View>
        ))}
        <Button label="Add a card" kind="secondary" onPress={() => router.push('/flashcards/add')} />
      </ScrollView>
      <ConfirmSheet
        visible={removing !== null}
        title="Delete this card?"
        body={removing ? `“${removing.fr}” and its progress will be gone.` : ''}
        stay="Keep it"
        leave="Delete"
        mood="think"
        onStay={() => setRemoving(null)}
        onLeave={() => {
          const c = removing;
          setRemoving(null);
          if (c) void attempt(() => deleteOwnCard(c.id));
        }}
      />
    </SafeAreaView>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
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
      faceStyle={s.chip}
    >
      <Text style={[s.chipText, { color: on ? p.primaryText : p.text }]}>{label}</Text>
    </Pressable3D>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    panel: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, ...cardShadow(p) },
    big: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    section: { fontSize: typography.large + 1, fontFamily: fonts.title, color: p.text, marginTop: spacing.md },
    error: { fontSize: typography.body, fontFamily: fonts.bold, color: p.dangerText },
    label: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
    rung: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    rungName: { width: sz(82), fontSize: typography.small + 1, fontFamily: fonts.bold, color: p.text },
    track: { flex: 1, height: sz(10), borderRadius: 999, backgroundColor: p.sunken, overflow: 'hidden' },
    fill: { height: '100%', borderRadius: 999 },
    rungCount: { width: sz(36), textAlign: 'right', fontSize: typography.small + 1, fontFamily: fonts.bold, color: p.text },
    rungWait: { width: sz(84), fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    chip: { minHeight: touchTarget, minWidth: touchTarget, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center' },
    chipText: { fontSize: typography.body, fontFamily: fonts.bold },
    own: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: p.card, borderRadius: radius.md, paddingLeft: spacing.md, ...cardShadow(p) },
    flex: { flex: 1, paddingVertical: spacing.sm },
    ownFr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    remove: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  });
