import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LESSONS } from '../../content/fr';
import { phonetic } from '../../src/content/phonetics';
import { placeOf } from '../../src/content/places';
import { Button } from '../../src/components/Button';
import { Character } from '../../src/components/characters/Character';
import { CloseIcon } from '../../src/components/Icons';
import { ProgressBar } from '../../src/components/ProgressBar';
import { SpeakButton } from '../../src/components/SpeakButton';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { hasWordIcon, WordIcon } from '../../src/components/WordIcon';
import { getCardPrefs, getCardStates, listOwnCards, newCardsSeenToday, recordAnswer } from '../../src/services/flashcards';
import { getAllProgress } from '../../src/services/progress';
import { buildDeck, buildQueue, type Card, type CardRow } from '../../src/utils/flashcards';
import { levelName, schedule, waitLabel, type Rating } from '../../src/utils/srs';
import { dayKey } from '../../src/utils/streak';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

type Item = { card: Card; frenchFirst: boolean };
type Session = { queue: Item[]; states: Record<string, CardRow> };

const RATINGS: { rating: Rating; label: string }[] = [
  { rating: 'again', label: 'Again' }, { rating: 'hard', label: 'Hard' },
  { rating: 'good', label: 'Good' }, { rating: 'easy', label: 'Easy' },
];

async function loadSession(): Promise<Session> {
  const [progress, states, prefs, own, seen] = await Promise.all([
    getAllProgress(), getCardStates(), getCardPrefs(), listOwnCards(), newCardsSeenToday(),
  ]);
  const deck = buildDeck(LESSONS.map((l) => l.lesson), new Set(Object.keys(progress)), own);
  const queue = buildQueue(deck, states, dayKey(new Date()), prefs.newPerDay - seen).map((card) => ({
    card,
    frenchFirst: prefs.front === 'fr' || (prefs.front === 'mix' && Math.random() < 0.5),
  }));
  return { queue, states };
}

/** A flashcard session: see one side, try to recall the other, flip, and say how well you knew it. */
export default function Review() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [at, setAt] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [counts, setCounts] = useState({ right: 0, again: 0 });
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    loadSession().then(setSession, (e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  if (error) {
    return (
      <SafeAreaView style={[s.screen, s.center]}>
        <Text style={s.muted}>Could not load the cards: {error}</Text>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }
  if (!session) return <SafeAreaView style={s.screen} />;

  const { queue, states } = session;
  if (at >= queue.length) {
    return (
      <SafeAreaView style={[s.screen, s.center]}>
        <Character who="minou" mood="happy" size={sz(150)} />
        <Text style={s.big} accessibilityRole="header">{queue.length === 0 ? 'Nothing due right now' : 'All done for today'}</Text>
        {queue.length > 0 && (
          <Text style={s.muted}>{counts.right} remembered · {counts.again} to practise again. See you tomorrow!</Text>
        )}
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const { card, frenchFirst } = queue[at];
  const state = states[card.id];
  const front = frenchFirst ? card.fr : card.en;
  const back = frenchFirst ? card.en : card.fr;
  const showFrench = frenchFirst || flipped;
  const unit = card.own ? null : card.id.split('-')[0];
  const place = unit ? placeOf(unit) : null;

  const answer = async (rating: Rating) => {
    if (busy) return;
    setBusy(true);
    setSaveError(null);
    try {
      const row = await recordAnswer(card.id, rating);
      setSession((cur) => {
        if (!cur) return cur;
        // A card with no wait (Again, or Hard while still learning) comes back at the end of today's queue.
        const nextQueue = row.interval_days === 0 ? [...cur.queue, { card, frenchFirst }] : cur.queue;
        return { queue: nextQueue, states: { ...cur.states, [card.id]: row } };
      });
      setCounts((c) => (rating === 'again' ? { ...c, again: c.again + 1 } : { ...c, right: c.right + 1 }));
      setFlipped(false);
      setAt((i) => i + 1);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.top}>
        <Pressable3D onPress={() => router.back()} face={p.background} edgeColor={p.background} depth={0} radius={999}
          accessibilityLabel="Stop for now" faceStyle={s.close}>
          <CloseIcon size={sz(26)} color={p.textMuted} />
        </Pressable3D>
        <View style={s.flex}><ProgressBar value={at / queue.length} /></View>
        <Text style={s.small}>{queue.length - at} left</Text>
      </View>

      <ScrollView contentContainerStyle={s.body}>
        <Text style={s.level}>{levelName(state ? state.level : null)}{card.own ? ' · your card' : ''}</Text>
        <View style={s.card}>
          {place && hasWordIcon(card.id) && (flipped || frenchFirst) && (
            <View style={[s.tile, { backgroundColor: place.bg }]}>
              <WordIcon wordId={card.id} size={sz(64)} ink={place.ink} backdrop={p.onPastel} />
            </View>
          )}
          <Text style={s.front}>{front}</Text>
          {frenchFirst && phonetic(card.fr) && <Text style={s.ipa}>{phonetic(card.fr)}</Text>}
          {flipped && (
            <>
              <View style={s.rule} />
              <Text style={s.back}>{back}</Text>
              {!frenchFirst && phonetic(card.fr) && <Text style={s.ipa}>{phonetic(card.fr)}</Text>}
              {card.tip && <Text style={s.tip}>{card.tip}</Text>}
            </>
          )}
          {showFrench && <SpeakButton key={`${card.id}-${at}`} text={card.fr} autoPlay />}
        </View>
      </ScrollView>

      <View style={s.bottom}>
        {saveError && <Text style={s.error} accessibilityLiveRegion="polite">Could not save that answer: {saveError}. Try again.</Text>}
        {!flipped ? (
          <Button label="Show answer" onPress={() => setFlipped(true)} />
        ) : (
          <View style={s.ratings}>
            {RATINGS.map(({ rating, label }) => {
              const wait = schedule(state ? { level: state.level, intervalDays: state.interval_days } : null, rating).intervalDays;
              // Hard on a learning card brings it back later in the session; Again shows it again right away.
              const when = wait === 0 && rating === 'hard' ? 'soon' : waitLabel(wait);
              const look = rating === 'again' ? [p.danger, p.dangerEdge] : rating === 'good' ? [p.success, p.successEdge] : rating === 'easy' ? [p.primary, p.primaryEdge] : [p.warning, p.warningEdge];
              return (
                <Pressable3D key={rating} onPress={() => void answer(rating)} disabled={busy} face={look[0]} edgeColor={look[1]}
                  radius={radius.md} accessibilityLabel={`${label}: next ${when}`} style={s.flex} faceStyle={s.rating}>
                  <Text style={s.ratingLabel}>{label}</Text>
                  <Text style={s.ratingWait}>{when}</Text>
                </Pressable3D>
              );
            })}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    center: { justifyContent: 'center', alignItems: 'center', padding: spacing.xl, gap: spacing.lg },
    top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingTop: spacing.sm },
    close: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
    flex: { flex: 1 },
    small: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted },
    body: { padding: spacing.lg, gap: spacing.md, flexGrow: 1, justifyContent: 'center' },
    level: { fontSize: typography.small + 1, fontFamily: fonts.bold, color: p.primary, textAlign: 'center' },
    card: { backgroundColor: p.card, borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', gap: spacing.md, minHeight: sz(280), justifyContent: 'center', ...cardShadow(p) },
    tile: { width: sz(88), height: sz(88), borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
    front: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    back: { fontSize: typography.title, fontFamily: fonts.bold, color: p.text, textAlign: 'center' },
    ipa: { fontSize: typography.body, fontFamily: fonts.ipa, color: p.primary },
    tip: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    rule: { alignSelf: 'stretch', height: 2, backgroundColor: p.border },
    big: { fontSize: typography.title, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    bottom: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.sm },
    error: { fontSize: typography.body, fontFamily: fonts.bold, color: p.dangerText, textAlign: 'center' },
    ratings: { flexDirection: 'row', gap: spacing.sm },
    rating: { minHeight: touchTarget + sz(12), alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm },
    ratingLabel: { fontSize: typography.body, fontFamily: fonts.title, color: p.onSolid },
    ratingWait: { fontSize: typography.small, fontFamily: fonts.regular, color: p.onSolid },
  });
