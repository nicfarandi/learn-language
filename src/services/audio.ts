import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { CLIPS } from '../audio/clips';
import { speakable } from '../utils/text';
import { currentPrefs } from './settings';

/**
 * French audio. Every text in the course has a recorded clip (a neural French voice, made by
 * scripts/make_audio.py) bundled with the app. A text without a clip (new content not yet recorded) falls
 * back to the phone's best French voice.
 */

const SLOW_RATE = 0.7;

let voice: AudioPlayer | null = null;
let effects: AudioPlayer | null = null;
let modeSet = false;
const listeners = new Set<(playing: string | null) => void>();
/** Bumped on every play/stop, so a late callback from an earlier utterance can't clear the current one. */
let generation = 0;

function setPlaying(text: string | null) {
  listeners.forEach((fn) => fn(text));
}

/** Tells a speak button whether its text is the one playing, so it can animate. */
export function subscribePlaying(fn: (text: string | null) => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  // Play even with the ringer on silent: the learner pressed play on purpose.
  setAudioModeAsync({ playsInSilentMode: true }).catch(() => { modeSet = false; });
}

function voicePlayer(): AudioPlayer {
  if (!voice) {
    voice = createAudioPlayer(null);
    voice.addListener('playbackStatusUpdate', (s) => {
      if (s.didJustFinish) setPlaying(null);
    });
  }
  return voice;
}

export function hasClip(text: string): boolean {
  return CLIPS[text.trim()] !== undefined;
}

/** Says a French text aloud; `slow` plays it at 70 % speed, same pitch. */
export function sayFrench(text: string, options: { slow?: boolean } = {}): void {
  stopAudio();
  ensureMode();
  const mine = ++generation;
  const clip = CLIPS[text.trim()];
  setPlaying(text);
  if (clip !== undefined) {
    const p = voicePlayer();
    p.replace(clip);
    p.shouldCorrectPitch = true;
    p.setPlaybackRate(options.slow ? SLOW_RATE : 1, 'high');
    p.play();
    return;
  }
  void bestFrenchVoice().then((id) => {
    if (generation !== mine) return;
    // Speech.stop() reports onStopped for the previous utterance asynchronously, after this one has started.
    const done = () => { if (generation === mine) setPlaying(null); };
    Speech.speak(speakable(text), {
      language: 'fr-FR',
      voice: id,
      rate: options.slow ? 0.65 : 0.9,
      onDone: done,
      onStopped: done,
      onError: done,
    });
  });
}

/**
 * Says several lines one after another (a whole story or song), each with its own clip when it has one.
 * Any other play or stop ends the run. Returns a function that stops it. `onEnd` is called once when the run
 * ends, however it ends (the last line finished, something else played, or stopped).
 */
export function sayFrenchLines(lines: readonly string[], onEnd?: () => void): () => void {
  let i = 0;
  let cancelled = false;
  let started = false;
  let ended = false;
  const end = () => {
    unsubscribe();
    if (!ended) { ended = true; onEnd?.(); }
  };
  const unsubscribe = subscribePlaying((text) => {
    if (cancelled) return;
    if (text === null && started) {
      // The current line ended on its own (a stop from elsewhere changes `generation` first, see below).
      started = false;
      if (generation === mine && ++i < lines.length) playNext();
      else end();
    } else if (text !== null && text !== lines[i]) {
      cancelled = true; // something else started playing
      end();
    }
  });
  let mine = -1;
  const playNext = () => {
    sayFrench(lines[i]);
    mine = generation;
    started = true;
  };
  if (lines.length) playNext(); else end();
  return () => { cancelled = true; stopAudio(); end(); };
}

/** Plays French that the learner didn't ask for (a new card, a chosen option) only while listening is on. */
export function sayIfListening(text: string): void {
  if (currentPrefs().listening) sayFrench(text);
}

export function stopAudio(): void {
  generation++;
  voice?.pause();
  Speech.stop();
  setPlaying(null);
}

type Effect = 'correct' | 'wrong' | 'complete';
const EFFECTS: Record<Effect, number> = {
  correct: require('../../assets/sfx/correct.m4a'),
  wrong: require('../../assets/sfx/wrong.m4a'),
  complete: require('../../assets/sfx/complete.m4a'),
};

/** Short chime for a right or wrong answer and the end of a lesson. Off in Settings. */
export function playEffect(effect: Effect): void {
  if (!currentPrefs().soundEffects) return;
  ensureMode();
  effects ??= createAudioPlayer(null);
  effects.replace(EFFECTS[effect]);
  effects.volume = 0.6;
  effects.play();
}

let voiceId: Promise<string | undefined> | null = null;
/** The phone's best installed French voice: France French first, enhanced quality first. */
function bestFrenchVoice(): Promise<string | undefined> {
  voiceId ??= Speech.getAvailableVoicesAsync()
    .then((voices) => {
      const french = voices.filter((v) => v.language.toLowerCase().replace('_', '-').startsWith('fr'));
      const score = (v: Speech.Voice) =>
        (v.language.toLowerCase().replace('_', '-') === 'fr-fr' ? 2 : 0) + (v.quality === Speech.VoiceQuality.Enhanced ? 1 : 0);
      return french.sort((a, b) => score(b) - score(a))[0]?.identifier;
    })
    .catch(() => undefined);
  return voiceId;
}
