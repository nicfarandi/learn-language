import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming,
} from 'react-native-reanimated';
import { useSpeechRecognitionEvent } from 'expo-speech-recognition';
import type { Exercise } from '../../utils/exercises';
import { keepPunctuation, type Verdict } from '../../utils/text';
import { displayPieces, matchSpoken, spokenVerdict } from '../../utils/speech';
import { stopAudio } from '../../services/audio';
import { askToListen, speechAvailable, startListening, stopListening } from '../../services/speech';
import { fonts, spacing, sz, typography, usePalette, useStyles, type Palette } from '../../theme';
import { MicIcon } from '../Icons';
import { SpeakButton } from '../SpeakButton';
import { Pressable3D } from '../ui/Pressable3D';
import { exerciseText, SpeechBubble, Title, useNeighbour } from './parts';

type Speak = Extract<Exercise, { kind: 'speak' }>;
type Status = 'idle' | 'listening' | 'unheard' | 'denied' | 'unavailable';

/**
 * Say the line to the neighbour. The phone listens; each word turns green as it is heard. When the
 * learner stops talking the answer is checked. "Can't speak now" (in the lesson footer) skips it.
 */
export function SpeakExercise({ exercise, locked, onAnswer }: { exercise: Speak; locked: boolean; onAnswer: (v: Verdict) => void }) {
  const s = useStyles(makeStyles);
  const t = useStyles(exerciseText);
  const p = usePalette();
  const who = useNeighbour();
  const [status, setStatus] = useState<Status>(() => (speechAvailable() ? 'idle' : 'unavailable'));
  const [heard, setHeard] = useState('');
  const matched = matchSpoken(exercise.fr, heard);
  const pieces = displayPieces(exercise.fr);

  useEffect(() => () => stopListening(), []);

  useSpeechRecognitionEvent('result', (e) => {
    if (locked) return;
    const best = e.results
      .map((r) => r.transcript)
      .sort((a, b) => matchSpoken(exercise.fr, b).filter(Boolean).length - matchSpoken(exercise.fr, a).filter(Boolean).length)[0] ?? '';
    setHeard(best);
    if (e.isFinal) {
      setStatus('idle');
      onAnswer(spokenVerdict(matchSpoken(exercise.fr, best)));
    }
  });
  useSpeechRecognitionEvent('error', (e) => {
    if (e.error === 'aborted') return;
    setStatus(e.error === 'not-allowed' ? 'denied' : e.error === 'no-speech' || e.error === 'speech-timeout' ? 'unheard' : 'unavailable');
  });
  useSpeechRecognitionEvent('nomatch', () => setStatus('unheard'));
  useSpeechRecognitionEvent('end', () => setStatus((st) => (st === 'listening' ? 'idle' : st)));

  const listen = async () => {
    if (status === 'listening') { stopListening(); setStatus('idle'); return; }
    stopAudio();
    try {
      if (!(await askToListen())) { setStatus('denied'); return; }
      setHeard('');
      setStatus('listening');
      startListening();
    } catch {
      // The recogniser can refuse to start (busy, no service): don't leave the mic stuck on "listening".
      setStatus('unavailable');
    }
  };

  const message = {
    idle: heard ? 'Tap the microphone to try again.' : 'Tap the microphone, then say the line.',
    listening: 'Listening… words turn green as you say them.',
    unheard: 'I didn’t catch that. Tap and try again.',
    denied: 'The app needs the microphone for this. You can allow it in the phone’s settings, or skip.',
    unavailable: 'Speech recognition isn’t available on this phone. Skip this one for now.',
  }[status];

  return (
    <View style={s.wrap}>
      <Title>Say it out loud</Title>
      <SpeechBubble who={who}>
        <Text style={t.hint}>{exercise.en}</Text>
        <Text style={s.line} accessibilityLabel={exercise.fr}>
          {pieces.map((piece, i) => {
            const on = piece.tokens.length > 0 && piece.tokens.every((k) => matched[k]);
            return <Text key={i} style={on ? s.heard : heard ? s.missed : null}>{keepPunctuation(piece.text)}</Text>;
          })}
        </Text>
      </SpeechBubble>
      <View style={s.hear}>
        <SpeakButton text={exercise.fr} />
        <Text style={t.hint}>Hear it first</Text>
      </View>
      <View style={s.micArea}>
        <Pulse active={status === 'listening'} color={p.primary} />
        <Pressable3D
          onPress={() => { void listen(); }}
          disabled={locked || status === 'unavailable'}
          face={status === 'listening' ? p.danger : p.primary}
          edgeColor={status === 'listening' ? p.dangerEdge : p.primaryEdge}
          radius={999}
          depth={sz(4)}
          accessibilityLabel={status === 'listening' ? 'Stop listening' : 'Start speaking'}
          faceStyle={s.mic}
        >
          <MicIcon size={sz(44)} color={p.onSolid} />
        </Pressable3D>
      </View>
      <Text style={[t.hint, s.center]} accessibilityLiveRegion="polite">{message}</Text>
    </View>
  );
}

/** Soft rings that breathe around the microphone while it listens. */
function Pulse({ active, color }: { active: boolean; color: string }) {
  const reduce = useReducedMotion();
  const v = useSharedValue(0);
  useEffect(() => {
    if (!active || reduce) { cancelAnimation(v); v.value = 0; return; }
    v.value = withRepeat(withTiming(1, { duration: 1200, easing: Easing.out(Easing.quad) }), -1, false);
    return () => cancelAnimation(v);
  }, [active, reduce, v]);
  const ring = useAnimatedStyle(() => ({ opacity: active ? 0.25 * (1 - v.value) : 0, transform: [{ scale: 1 + v.value * 0.6 }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: sz(96), height: sz(96), borderRadius: 999, backgroundColor: color }, ring]} />;
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    wrap: { gap: spacing.lg },
    line: { fontSize: typography.large + 1, fontFamily: fonts.title, color: p.text, lineHeight: (typography.large + 1) * 1.35 },
    heard: { color: p.successText },
    missed: { color: p.textMuted },
    hear: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
    micArea: { alignItems: 'center', justifyContent: 'center', height: sz(140) },
    mic: { width: sz(96), height: sz(96), alignItems: 'center', justifyContent: 'center' },
    center: { textAlign: 'center' },
  });
