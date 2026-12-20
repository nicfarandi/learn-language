import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { addOwnCard } from '../../src/services/flashcards';
import { fonts, radius, spacing, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

/** Add a flashcard of your own: the French, the meaning and an optional note. */
export default function AddCard() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [fr, setFr] = useState('');
  const [en, setEn] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const ready = fr.trim() !== '' && en.trim() !== '' && !saving;

  const save = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      await addOwnCard(fr, en, note);
      setAdded(fr.trim());
      setFr('');
      setEn('');
      setNote('');
    } catch (e) {
      setAdded(null);
      setSaveError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={s.screen} behavior="height">
        <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
          <Text style={s.title} accessibilityRole="header">New card</Text>
          <Text style={s.label}>French</Text>
          <TextInput value={fr} onChangeText={setFr} style={s.input} placeholder="la chouette" placeholderTextColor={p.textMuted}
            autoCapitalize="none" autoCorrect={false} accessibilityLabel="French" />
          <Text style={s.label}>Meaning</Text>
          <TextInput value={en} onChangeText={setEn} style={s.input} placeholder="the owl" placeholderTextColor={p.textMuted}
            autoCapitalize="none" accessibilityLabel="Meaning" />
          <Text style={s.label}>Note (optional)</Text>
          <TextInput value={note} onChangeText={setNote} style={[s.input, s.multi]} placeholder="Heard in a song" placeholderTextColor={p.textMuted}
            multiline accessibilityLabel="Note" />
          {added && <Text style={s.added} accessibilityLiveRegion="polite">Added “{added}”. Add another, or go back.</Text>}
          {saveError && <Text style={s.error} accessibilityLiveRegion="polite">Could not save the card: {saveError}</Text>}
          <Button label="Add card" disabled={!ready} onPress={() => void save()} />
          <Button label="Back" kind="ghost" onPress={() => router.back()} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxl },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text, marginBottom: spacing.sm },
    label: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text, marginTop: spacing.sm },
    input: {
      minHeight: touchTarget, borderRadius: radius.md, borderWidth: 2, borderColor: p.border, backgroundColor: p.card,
      paddingHorizontal: spacing.md, fontSize: typography.large, fontFamily: fonts.regular, color: p.text,
    },
    multi: { minHeight: touchTarget * 2, textAlignVertical: 'top', paddingTop: spacing.sm },
    error: { fontSize: typography.body, fontFamily: fonts.bold, color: p.dangerText, marginVertical: spacing.sm },
    added: { fontSize: typography.body, fontFamily: fonts.bold, color: p.successText, marginVertical: spacing.sm },
  });
