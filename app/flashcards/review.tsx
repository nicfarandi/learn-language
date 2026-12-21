import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { phonetic } from '../../src/content/phonetics';
import { placeOf } from '../../src/content/places';
import { Button } from '../../src/components/Button';
import { loadDeck } from '../../src/components/cards/loadDeck';
import { Character } from '../../src/components/characters/Character';
import { CloseIcon } from '../../src/components/Icons';
import { ProgressBar } from '../../src/components/ProgressBar';
import { RichText } from '../../src/components/RichText';
import { SpeakButton } from '../../src/components/SpeakButton';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { hasWordIcon, WordIcon } from '../../src/components/WordIcon';
import { recordAnswer, undoAnswer, type UndoToken } from '../../src/services/flashcards';
import { buildQueue, daysLate, filterDeck, isNew, requeue, type Card, type CardRow } from '../../src/utils/flashcards';
import { levelName, levelOf, nextLabel, schedule, type Rating } from '../../src/utils/srs';
import { dayKey } from '../../src/utils/streak';
import { SHORT_SESSION } from '../../src/utils/review';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

type Item = { card: Card; frenchFirst: boolean };
/** Everything a session shows; kept whole so Undo can put it back exactly. */
/** `allLevels`: the chosen level has no cards yet, so the session shows every level (and says so). */
type Session = { queue: Item[]; states: Record<string, CardRow>; at: number; right: number; again: number; allLevels?: string };

const RATINGS: { rating: Rating; label: string }[] = [
  { rating: 'again', label: 'Again' }, { rating: 'hard', label: 'Hard' },
  { rating: 'good', label: 'Good' }, { rating: 'easy', label: 'Easy' },
];

const KIND_LABEL: Record<Card['kind'], string> = { word: '', own: ' · your card', rule: ' · grammar', sentence: ' · sentence' };

/** `quick` ("Short on time?" on Today): only the first few due cards, no new ones. */
async function loadSession(quick: boolean): Promise<Session> {
  const { deck, states, prefs, newLeft } = await loadDeck();
  const chosen = filterDeck(deck, prefs.deck);
  const cards = chosen.length > 0 ? chosen : deck;
  const all = buildQueue(cards, states, dayKey(new Date()), quick ? 0 : newLeft);
  const queue = (quick ? all.slice(0, SHORT_SESSION.cards) : all).map((card) => ({
    card,
    // A rule card always shows its gap first; the others follow the "Show first" setting.
    frenchFirst: card.kind === 'rule' || prefs.front === 'fr' || (prefs.front === 'mix' && Math.random() < 0.5),
  }));
  return { queue, states, at: 0, right: 0, again: 0, allLevels: chosen.length > 0 || prefs.deck === 'all' ? undefined : prefs.deck };
}

const stateOf = (row: CardRow | undefined) => (isNew(row) ? null : { intervalDays: row!.interval_days, ease: row!.ease });

/** A flashcard session: see one side, try to recall the other, flip, and say how well you knew it. */
export default function Review() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [session, setSession] = useState<Session | null>(null);
  const [history, setHistory] = useState<{ before: Session; undo: UndoToken }[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const quick = useLocalSearchParams<{ quick?: string }>().quick === '1';

  useEffect(() => {
    loadSession(quick).then(setSession, (e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, [quick]);

  if (error) {
    return (
      <SafeAreaView style={[s.screen, s.center]}>
        <Text style={s.muted}>Could not load the cards: {error}</Text>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }
  if (!session) return <SafeAreaView style={s.screen} />;

  const undo = async () => {
    const last = history[history.length - 1];
    if (!last || busy) return;
    setBusy(true);
    setSaveError(null);
    try {
      await undoAnswer(last.undo);
      setSession(last.before);
      setHistory((h) => h.slice(0, -1));
      // Back to the card as it was answered: its answer side showing, ready for a new rating.
      setFlipped(true);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const { queue, states, at } = session;
  const top = (
    <View style={s.top}>
      <Pressable3D onPress={() => router.back()} face={p.background} edgeColor={p.background} depth={0} radius={999}
        accessibilityLabel="Stop for now" faceStyle={s.close}>
        <CloseIcon size={sz(26)} color={p.textMuted} />
      </Pressable3D>
      <View style={s.flex}><ProgressBar value={queue.length === 0 ? 1 : at / queue.length} /></View>
      {history.length > 0 ? (
        <Pressable3D onPress={() => void undo()} disabled={busy} face={p.background} edgeColor={p.background} depth={0}
          radius={999} accessibilityLabel="Undo the last answer" faceStyle={s.undo}>
          <Text style={s.undoText}>Undo</Text>
        </Pressable3D>
      ) : (
        <Text style={s.small}>{queue.length - at} left</Text>
      )}
    </View>
  );

  if (at >= queue.length) {
    return (
      <SafeAreaView style={s.screen}>
        {history.length > 0 && top}
        <View style={[s.flex, s.center]}>
          <Character who="minou" mood="happy" size={sz(150)} />
          <Text style={s.big} accessibilityRole="header">{queue.length === 0 ? 'Nothing due right now' : quick ? 'Cards done' : 'All done for today'}</Text>
          {queue.length > 0 && (
            <Text style={s.muted}>{session.right} remembered · {session.again} to practise again.{quick ? '' : ' See you tomorrow!'}</Text>
          )}
          {saveError && <Text style={s.error} accessibilityLiveRegion="polite">Could not undo: {saveError}</Text>}
          {quick && (
            <Button label={`Now a ${SHORT_SESSION.warmUp}-question warm-up`} onPress={() => router.replace(`/warmup?size=${SHORT_SESSION.warmUp}`)} />
          )}
          <Button label="Back" kind={quick ? 'ghost' : 'primary'} onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const { card, frenchFirst } = queue[at];
  const row = states[card.id];
  const today = dayKey(new Date());
  const late = daysLate(row, today);
  const unit = card.unit == null ? null : card.id.split('-')[0];
  const place = unit && card.kind === 'word' ? placeOf(unit) : null;
  const isSentence = card.kind === 'sentence' || card.kind === 'rule';

  const answer = async (rating: Rating) => {
    if (busy) return;
    setBusy(true);
    setSaveError(null);
    try {
      const { row: next, undo: token } = await recordAnswer(card.id, rating);
      const before = session;
      setHistory((h) => [...h, { before, undo: token }]);
      setSession((cur) => {
        if (!cur) return cur;
        // A card that stays learning comes back later in this session.
        const nextQueue = next.interval_days === 0 ? requeue(cur.queue, cur.at, { card, frenchFirst }, rating === 'again') : cur.queue;
        return {
          queue: nextQueue,
          states: { ...cur.states, [card.id]: next },
          at: cur.at + 1,
          right: cur.right + (rating === 'again' ? 0 : 1),
          again: cur.again + (rating === 'again' ? 1 : 0),
        };
      });
      setFlipped(false);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const ipa = phonetic(card.fr);
  return (
    <SafeAreaView style={s.screen}>
      {top}

      <ScrollView contentContainerStyle={s.body}>
        {session.allLevels && at === 0 && <Text style={s.tip}>No {session.allLevels} cards yet, so this session shows every level.</Text>}
        <Text style={s.level}>{levelName(isNew(row) ? null : levelOf(row.interval_days))}{KIND_LABEL[card.kind]}</Text>
        <View style={s.card}>
          {card.kind === 'rule' && card.rule ? (
            <>
              <Text style={s.sentence}>{flipped ? card.fr : card.rule.prompt}</Text>
              <Text style={s.tip}>{card.en}</Text>
              {flipped && (
                <>
                  <View style={s.rule} />
                  <Text style={s.answer}>{card.rule.answer}</Text>
                  {ipa && <Text style={s.ipa}>{ipa}</Text>}
                  {card.rule.title && <Text style={s.ruleTitle}>{card.rule.title}</Text>}
                  {card.rule.body && <RichText text={card.rule.body} style={s.ruleBody} />}
                  <SpeakButton key={`${card.id}-${at}`} text={card.fr} autoPlay />
                </>
              )}
            </>
          ) : (
            <>
              {place && hasWordIcon(card.id) && (flipped || frenchFirst) && (
                <View style={[s.tile, { backgroundColor: place.bg }]}>
                  <WordIcon wordId={card.id} size={sz(64)} ink={place.ink} backdrop={p.onPastel} />
                </View>
              )}
              <Text style={isSentence ? s.sentence : s.front}>{frenchFirst ? card.fr : card.en}</Text>
              {frenchFirst && ipa && <Text style={s.ipa}>{ipa}</Text>}
              {flipped && (
                <>
                  <View style={s.rule} />
                  <Text style={s.back}>{frenchFirst ? card.en : card.fr}</Text>
                  {!frenchFirst && ipa && <Text style={s.ipa}>{ipa}</Text>}
                  {card.tip && <Text style={s.tip}>{card.tip}</Text>}
                </>
              )}
              {(frenchFirst || flipped) && <SpeakButton key={`${card.id}-${at}`} text={card.fr} autoPlay />}
            </>
          )}
        </View>
      </ScrollView>

      <View style={s.bottom}>
        {saveError && <Text style={s.error} accessibilityLiveRegion="polite">Could not save that answer: {saveError}. Try again.</Text>}
        {!flipped ? (
          <Button label="Show answer" onPress={() => setFlipped(true)} />
        ) : (
          <View style={s.ratings}>
            {RATINGS.map(({ rating, label }) => {
              const when = nextLabel(rating, schedule(stateOf(row), rating, late).intervalDays);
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
    undo: { minWidth: touchTarget, height: touchTarget, paddingHorizontal: spacing.sm, alignItems: 'center', justifyContent: 'center' },
    undoText: { fontSize: typography.body, fontFamily: fonts.bold, color: p.primary },
    flex: { flex: 1 },
    small: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted },
    body: { padding: spacing.lg, gap: spacing.md, flexGrow: 1, justifyContent: 'center' },
    level: { fontSize: typography.small + 1, fontFamily: fonts.bold, color: p.primary, textAlign: 'center' },
    card: { backgroundColor: p.card, borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', gap: spacing.md, minHeight: sz(280), justifyContent: 'center', ...cardShadow(p) },
    tile: { width: sz(88), height: sz(88), borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
    front: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    sentence: { fontSize: typography.title, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    back: { fontSize: typography.title, fontFamily: fonts.bold, color: p.text, textAlign: 'center' },
    answer: { fontSize: typography.title, fontFamily: fonts.title, color: p.successText, textAlign: 'center' },
    ipa: { fontSize: typography.body, fontFamily: fonts.ipa, color: p.primary, textAlign: 'center' },
    tip: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    ruleTitle: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text, textAlign: 'center' },
    ruleBody: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, textAlign: 'center' },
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
