import { useCallback, useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Chip } from '../../src/components/cards/Chip';
import { loadDeck, type LoadedDeck } from '../../src/components/cards/loadDeck';
import { ConfirmSheet } from '../../src/components/ConfirmSheet';
import { CloseIcon } from '../../src/components/Icons';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { DEFAULT_CARD_PREFS, deleteOwnCard, resetCard, setSuspended } from '../../src/services/flashcards';
import {
  browseCards, cardState, type Card, type CardRow, type CardState, type DeckChoice,
} from '../../src/utils/flashcards';
import { CEFR_LEVELS } from '../../src/utils/levels';
import { daysBetween, waitLabel } from '../../src/utils/srs';
import { dayKey } from '../../src/utils/streak';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

const EMPTY: LoadedDeck = { deck: [], states: {}, prefs: DEFAULT_CARD_PREFS, own: [], newLeft: 0 };

const STATES: { value: CardState | 'all'; label: string }[] = [
  { value: 'all', label: 'All' }, { value: 'new', label: 'New' }, { value: 'learning', label: 'Learning' },
  { value: 'review', label: 'Review' }, { value: 'suspended', label: 'Suspended' },
];
const LEVELS: { value: DeckChoice; label: string }[] = [
  { value: 'all', label: 'All levels' }, ...CEFR_LEVELS.map((l) => ({ value: l, label: l })),
];
const KIND: Record<Card['kind'], string> = { word: 'Word', rule: 'Grammar', sentence: 'Sentence', own: 'Your card' };

/** When a card comes back, in words. */
function dueText(row: CardRow | undefined, today: string): string {
  const state = cardState(row);
  if (state === 'new') return 'New';
  if (state === 'suspended') return 'Suspended';
  const days = daysBetween(today, row!.due_day);
  if (days < 0) return `Overdue ${waitLabel(-days)}`;
  if (days === 0) return 'Due today';
  return `Due in ${waitLabel(days)}`;
}

/** Every card in the deck: search, filter by state and level, see its schedule, and suspend, reset or edit it. */
export default function Browse() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const { data, reload } = useFocusQuery<LoadedDeck>(loadDeck, EMPTY);
  const [query, setQuery] = useState('');
  const [state, setState] = useState<CardState | 'all'>('all');
  const [level, setLevel] = useState<DeckChoice>('all');
  const [open, setOpen] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ kind: 'reset' | 'delete'; card: Card } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const today = dayKey(new Date());

  const cards = useMemo(
    () => browseCards(data.deck, data.states, { query, state, level }),
    [data.deck, data.states, query, state, level],
  );

  const attempt = useCallback(async (task: () => Promise<void>) => {
    setSaveError(null);
    try {
      await task();
      await reload();
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e));
    }
  }, [reload]);

  const renderCard = ({ item }: { item: Card }) => {
    const row = data.states[item.id];
    const st = cardState(row);
    const studied = row != null && row.reviews > 0;
    const isOpen = open === item.id;
    const details = studied
      ? `${dueText(row, today)} · ease ${Math.round(row.ease * 100)}% · ${row.reviews} reviews · ${row.lapses} lapses`
      : dueText(row, today);
    return (
      <View style={s.item}>
        <Pressable3D
          onPress={() => setOpen(isOpen ? null : item.id)}
          face={p.card}
          edgeColor={p.card}
          depth={0}
          radius={radius.md}
          accessibilityLabel={`${item.fr}, ${item.en}. ${KIND[item.kind]}. ${details}`}
          accessibilityHint={isOpen ? 'Hides the actions' : 'Shows the actions'}
          accessibilityState={{ selected: isOpen }}
          faceStyle={s.itemFace}
        >
          <Text style={s.kind}>{KIND[item.kind]}</Text>
          <Text style={s.fr}>{item.fr}</Text>
          <Text style={s.en}>{item.en}</Text>
          <Text style={[s.details, st === 'suspended' && { color: p.warningText }]}>{details}</Text>
        </Pressable3D>
        {isOpen && (
          <View style={s.actions}>
            <Button
              label={st === 'suspended' ? 'Unsuspend' : 'Suspend'}
              kind="secondary"
              accessibilityHint={st === 'suspended' ? 'The card comes back in your sessions' : 'The card stops coming up until you unsuspend it'}
              onPress={() => void attempt(() => setSuspended(item.id, st !== 'suspended'))}
            />
            {studied && <Button label="Reset to new" kind="secondary" onPress={() => setConfirm({ kind: 'reset', card: item })} />}
            {item.own && (
              <>
                <Button label="Edit" kind="secondary"
                  onPress={() => router.push({ pathname: '/flashcards/add', params: { id: item.id.slice('own-'.length) } })} />
                <Button label="Delete" kind="danger" onPress={() => setConfirm({ kind: 'delete', card: item })} />
              </>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.head}>
        <View style={s.titleRow}>
          <Pressable3D onPress={() => router.back()} face={p.background} edgeColor={p.background} depth={0} radius={999}
            accessibilityLabel="Back" faceStyle={s.close}>
            <CloseIcon size={sz(24)} color={p.textMuted} />
          </Pressable3D>
          <Text style={s.title} accessibilityRole="header">Browse cards</Text>
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          style={s.input}
          placeholder="Search French or English"
          placeholderTextColor={p.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search French or English"
          clearButtonMode="while-editing"
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
          {STATES.map((o) => <Chip key={o.value} label={o.label} on={state === o.value} onPress={() => setState(o.value)} />)}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
          {LEVELS.map((o) => <Chip key={o.value} label={o.label} on={level === o.value} onPress={() => setLevel(o.value)} />)}
        </ScrollView>
        <Text style={s.count} accessibilityLiveRegion="polite">{cards.length} {cards.length === 1 ? 'card' : 'cards'}</Text>
        {saveError && <Text style={s.error} accessibilityLiveRegion="polite">Could not save: {saveError}</Text>}
      </View>
      <FlatList
        data={cards}
        keyExtractor={(c) => c.id}
        renderItem={renderCard}
        extraData={`${open}|${today}`}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={20}
        ListEmptyComponent={
          <Text style={s.empty}>
            {data.deck.length === 0 ? 'Finish a lesson and its words and grammar become cards here.' : 'No cards match.'}
          </Text>
        }
      />
      <ConfirmSheet
        visible={confirm !== null}
        title={confirm?.kind === 'delete' ? 'Delete this card?' : 'Start this card over?'}
        body={confirm
          ? confirm.kind === 'delete'
            ? `“${confirm.card.fr}” and its progress will be gone.`
            : `“${confirm.card.fr}” becomes a new card again. Its past answers stay in your stats.`
          : ''}
        stay="Keep it"
        leave={confirm?.kind === 'delete' ? 'Delete' : 'Reset'}
        mood="think"
        onStay={() => setConfirm(null)}
        onLeave={() => {
          const c = confirm;
          setConfirm(null);
          if (!c) return;
          if (c.kind === 'delete') void attempt(() => deleteOwnCard(Number(c.card.id.slice('own-'.length))));
          else void attempt(() => resetCard(c.card.id));
        }}
      />
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    head: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: spacing.sm },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    close: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: typography.title, fontFamily: fonts.title, color: p.text },
    input: {
      minHeight: touchTarget, borderRadius: radius.md, borderWidth: 2, borderColor: p.border, backgroundColor: p.card,
      paddingHorizontal: spacing.md, fontSize: typography.body, fontFamily: fonts.regular, color: p.text,
    },
    chips: { flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.xs },
    count: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted },
    error: { fontSize: typography.body, fontFamily: fonts.bold, color: p.dangerText },
    list: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxl },
    item: { backgroundColor: p.card, borderRadius: radius.md, ...cardShadow(p) },
    itemFace: { padding: spacing.md, gap: sz(2), minHeight: touchTarget },
    kind: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary },
    fr: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text },
    en: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    details: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.md },
    empty: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center', marginTop: spacing.xl },
  });
