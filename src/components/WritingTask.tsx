import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Writing } from '../content/types';
import { sayFrenchLines } from '../services/audio';
import { getWriting, saveWriting, type WritingAnswer } from '../services/readings';
import { countWords, wordCountState } from '../utils/reading';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../theme';
import { CheckIcon, SpeakerIcon } from './Icons';
import { Pressable3D } from './ui/Pressable3D';

/** Wait this long after the last keystroke before writing the text to the phone. */
const SAVE_DELAY_MS = 800;

/**
 * A free-writing task: the prompt, a text box with a live word count, then a model answer and a checklist
 * from the DELF/DALF grid for the learner to mark their own text. The text and the ticks stay on the phone.
 */
export function WritingTask({ task }: { task: Writing }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [text, setText] = useState('');
  const [checked, setChecked] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const latest = useRef<WritingAnswer>({ text: '', checked: [] });
  const loaded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const persist = useCallback(() => {
    timer.current = null;
    if (loaded.current) saveWriting(task.id, latest.current).catch(() => {});
  }, [task.id]);

  useEffect(() => {
    let live = true;
    getWriting(task.id)
      .then((r) => {
        if (!live) return;
        // Don't overwrite anything typed while the saved text was loading.
        if (r && !latest.current.text) {
          latest.current = r;
          setText(r.text);
          setChecked(r.checked);
        }
      })
      .catch(() => {})
      .finally(() => { if (live) loaded.current = true; });
    return () => { live = false; };
  }, [task.id]);

  // Leaving the card saves anything still waiting.
  useEffect(() => () => {
    if (timer.current) { clearTimeout(timer.current); persist(); }
  }, [persist]);

  const update = (next: Partial<WritingAnswer>, delay = SAVE_DELAY_MS) => {
    latest.current = { ...latest.current, ...next };
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(persist, delay);
  };

  const onText = (value: string) => { setText(value); update({ text: value }); };
  const toggle = (i: number) => {
    const next = checked.includes(i) ? checked.filter((c) => c !== i) : [...checked, i];
    setChecked(next);
    update({ checked: next }, 0);
  };

  const words = countWords(text);
  const state = wordCountState(words, task.minWords, task.maxWords);
  const range = task.maxWords ? `${task.minWords}–${task.maxWords}` : `at least ${task.minWords}`;
  const countColor = state === 'ok' ? p.successText : state === 'long' ? p.warningText : p.textMuted;

  return (
    <View style={s.wrap}>
      <View style={s.card}>
        <Text style={s.kind}>Your turn to write</Text>
        <Text style={s.prompt}>{task.prompt}</Text>
        <Text style={s.muted}>Aim for {range} words.</Text>
      </View>
      <TextInput value={text} onChangeText={onText} onBlur={() => { if (timer.current) { clearTimeout(timer.current); persist(); } }}
        multiline style={s.input} placeholder="Écrivez ici…" placeholderTextColor={p.textMuted} autoCapitalize="sentences"
        accessibilityLabel="Your text" accessibilityHint={`Write ${range} words in French`} />
      <Text style={[s.count, { color: countColor }]} accessibilityLiveRegion="polite">
        {words} {words === 1 ? 'word' : 'words'}{state === 'short' ? ` · ${task.minWords - words} to go` : state === 'long' ? ' · a bit long' : ' · good length'}
      </Text>

      {!revealed ? (
        <Pressable3D onPress={() => setRevealed(true)} disabled={words === 0} face={words === 0 ? p.locked : p.primary}
          edgeColor={words === 0 ? p.lockedEdge : p.primaryEdge} radius={999} accessibilityLabel="Compare with a model answer"
          accessibilityState={{ disabled: words === 0 }} faceStyle={s.button}>
          <Text style={[s.buttonText, { color: words === 0 ? p.lockedIcon : p.primaryText }]}>Compare with a model answer</Text>
        </Pressable3D>
      ) : (
        <>
          <View style={s.card}>
            <View style={s.row}>
              <Text style={[s.kind, s.flex]}>A model answer</Text>
              <Pressable onPress={() => { sayFrenchLines(task.model.split(/\n+/).filter((l) => l.trim())); }} accessibilityRole="button"
                accessibilityLabel="Listen to the model answer" style={s.speaker} hitSlop={4}>
                <SpeakerIcon size={sz(22)} color={p.primary} />
              </Pressable>
            </View>
            <Text style={s.model}>{task.model}</Text>
          </View>
          <View style={s.card}>
            <Text style={s.kind}>Check your text · {checked.length} of {task.checklist.length}</Text>
            {task.checklist.map((item, i) => {
              const on = checked.includes(i);
              return (
                <Pressable key={i} onPress={() => toggle(i)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                  accessibilityLabel={item} style={s.check}>
                  <View style={[s.box, on && s.boxOn]}>{on && <CheckIcon size={sz(16)} color={p.onSolid} />}</View>
                  <Text style={[s.checkText, s.flex]}>{item}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.md, marginTop: spacing.lg },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, ...cardShadow(p) },
    flex: { flex: 1 },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    kind: { fontSize: typography.small, fontFamily: fonts.bold, color: p.primary, textTransform: 'uppercase', letterSpacing: 1 },
    prompt: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text, lineHeight: typography.body * 1.4 },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    input: {
      minHeight: sz(160), backgroundColor: p.card, borderRadius: radius.md, borderWidth: 1, borderColor: p.border,
      padding: spacing.md, fontSize: typography.body, fontFamily: fonts.regular, color: p.text, textAlignVertical: 'top',
    },
    count: { fontSize: typography.small, fontFamily: fonts.bold, textAlign: 'right' },
    button: { minHeight: touchTarget, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center' },
    buttonText: { fontSize: typography.body, fontFamily: fonts.bold },
    speaker: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
    model: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, lineHeight: typography.body * 1.5 },
    check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: touchTarget },
    box: {
      width: sz(26), height: sz(26), borderRadius: sz(8), borderWidth: 2, borderColor: p.borderEdge,
      alignItems: 'center', justifyContent: 'center',
    },
    boxOn: { backgroundColor: p.success, borderColor: p.success },
    checkText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
  });
