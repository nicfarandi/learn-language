import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Chip } from '../../src/components/cards/Chip';
import { loadDeck } from '../../src/components/cards/loadDeck';
import { ConfirmSheet } from '../../src/components/ConfirmSheet';
import { CloseIcon } from '../../src/components/Icons';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import {
  DEFAULT_CARD_PREFS, deleteOwnCard, getReviewStats, setCardPref, type CardPrefs, type FrontSide,
} from '../../src/services/flashcards';
import { CARD_MIXES, filterDeck, summarise, type DeckChoice, type DeckSummary, type OwnCard } from '../../src/utils/flashcards';
import { CEFR_LEVELS } from '../../src/utils/levels';
import { addDays, levelName, LONG_TERM } from '../../src/utils/srs';
import { dayKey } from '../../src/utils/streak';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

type DeckTab = { choice: DeckChoice; label: string; toStudy: number };
type Data = {
  summary: DeckSummary; newToday: number; prefs: CardPrefs; own: OwnCard[]; decks: DeckTab[];
  reviewsToday: number; retention: number | null;
};
const EMPTY: Data = {
  summary: { total: 0, fresh: 0, levels: Array(LONG_TERM + 1).fill(0), dueToday: 0, dueTomorrow: 0, suspended: 0 },
  newToday: 0,
  prefs: DEFAULT_CARD_PREFS,
  own: [],
  decks: [],
  reviewsToday: 0,
  retention: null,
};

const NEW_PER_DAY = [0, 5, 10, 20, 30];
const FRONTS: { value: FrontSide; label: string }[] = [
  { value: 'fr', label: 'French' }, { value: 'en', label: 'English' }, { value: 'mix', label: 'Mix' },
];
/** The waits each rung of the ladder covers (see levelOf in src/utils/srs.ts). */
const RUNG_WAITS = ['again today', '1–2 days', '3–6 days', '1–2 wk', '16–34 days', '5–10 wk', '11+ wk'];

async function loadCards(): Promise<Data> {
  const [{ deck, states, prefs, own, newLeft }, stats] = await Promise.all([loadDeck(), getReviewStats()]);
  const today = dayKey(new Date());
  const tomorrow = addDays(today, 1);
  const study = (sum: DeckSummary) => sum.dueToday + Math.min(sum.fresh, newLeft);
  const tabs: DeckTab[] = [{ choice: 'all', label: 'All', toStudy: 0 }, ...CEFR_LEVELS.map((l) => ({ choice: l, label: l, toStudy: 0 }))];
  const decks = tabs
    .map((d) => {
      const cards = filterDeck(deck, d.choice);
      return { ...d, toStudy: cards.length === 0 ? -1 : study(summarise(cards, states, today, tomorrow)) };
    })
    // A level shows once it has cards; "All" always shows.
    .filter((d) => d.choice === 'all' || d.toStudy >= 0);
  const chosen = decks.some((d) => d.choice === prefs.deck) ? prefs.deck : 'all';
  const summary = summarise(filterDeck(deck, chosen), states, today, tomorrow);
  return {
    summary, newToday: Math.min(summary.fresh, newLeft), prefs: { ...prefs, deck: chosen }, own, decks,
    reviewsToday: stats.today, retention: stats.retention,
  };
}

/** Flashcards: today's reviews, decks by level, the memory ladder, settings and the learner's own cards. */
export default function CardsTab() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  // loadCards is module-level, so it is already stable between renders.
  const { data, reload } = useFocusQuery<Data>(loadCards, EMPTY);
  const { summary, newToday, prefs, own, decks, reviewsToday, retention } = data;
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
    ...RUNG_WAITS.map((wait, level) => ({ name: levelName(level), count: summary.levels[level], wait })),
  ];
  const most = Math.max(1, ...ladder.map((r) => r.count));
  const deckName = prefs.deck === 'all' ? '' : ` in ${prefs.deck}`;

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.body}>
        <Text style={s.title} accessibilityRole="header">Flashcards</Text>

        {decks.length > 1 && (
          <View style={s.chips}>
            {decks.map((d) => (
              <Chip key={d.choice} label={d.label} on={prefs.deck === d.choice}
                hint={`${d.toStudy} to study`} onPress={() => void change('deck', d.choice)} />
            ))}
          </View>
        )}

        <View style={s.panel}>
          <Text style={s.big}>
            {toStudy === 0 ? `All done for today${deckName}` : `${toStudy} ${toStudy === 1 ? 'card' : 'cards'} to study${deckName}`}
          </Text>
          <Text style={s.muted}>
            {summary.total === 0
              ? 'Words and grammar from the lessons you finish become cards here. You can also add your own.'
              : `${summary.dueToday} to review · ${newToday} new · ${summary.dueTomorrow} due tomorrow`}
          </Text>
          <Button label="Study now" disabled={toStudy === 0} onPress={() => router.push('/flashcards/review')} />
          <Text style={s.muted}>
            {reviewsToday} {reviewsToday === 1 ? 'answer' : 'answers'} today
            {retention != null ? ` · ${Math.round(retention * 100)}% remembered over 30 days` : ''}
          </Text>
          <View style={s.row}>
            <View style={s.flex}><Button label="Browse" kind="secondary" onPress={() => router.push('/flashcards/browse')} /></View>
            <View style={s.flex}><Button label="Stats" kind="secondary" onPress={() => router.push('/flashcards/stats')} /></View>
          </View>
        </View>

        <Text style={s.section} accessibilityRole="header">Memory levels</Text>
        <Text style={s.muted}>
          Each card has its own pace. Remember it and its wait grows (faster for cards you find easy); forget it and
          it starts over today. A card that waits 11 weeks or more is in long-term memory.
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
          {summary.suspended > 0 && <Text style={s.small}>{summary.suspended} put aside (suspended)</Text>}
        </View>

        {saveError && <Text style={s.error} accessibilityLiveRegion="polite">Could not save: {saveError}</Text>}
        <Text style={s.section} accessibilityRole="header">Settings</Text>
        <Text style={s.label}>Cards to study</Text>
        <View style={s.chips}>
          {CARD_MIXES.map((m) => (
            <Chip key={m.value} label={m.label} on={prefs.mix === m.value} onPress={() => void change('mix', m.value)} />
          ))}
        </View>
        <Text style={s.small}>Grammar cards bring back each lesson’s fill-the-gap sentences with their rule.</Text>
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
            <Pressable3D
              onPress={() => router.push({ pathname: '/flashcards/add', params: { id: String(c.id) } })}
              face={p.card}
              edgeColor={p.card}
              depth={0}
              radius={radius.md}
              accessibilityLabel={`Edit ${c.fr}`}
              style={s.flex}
              faceStyle={s.ownText}
            >
              <Text style={s.ownFr}>{c.fr}</Text>
              <Text style={s.muted}>{c.en}</Text>
            </Pressable3D>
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
    row: { flexDirection: 'row', gap: spacing.sm },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    own: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: p.card, borderRadius: radius.md, paddingLeft: spacing.md, ...cardShadow(p) },
    flex: { flex: 1 },
    ownText: { minHeight: touchTarget, paddingVertical: spacing.sm, justifyContent: 'center' },
    ownFr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    remove: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  });
