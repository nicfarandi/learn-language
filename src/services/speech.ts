import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';

/**
 * The phone's own speech recogniser (Android's SpeechRecognizer). Free, no key, offline when the French
 * language pack is installed. Only the speaking exercise uses it, and it can be switched off in Settings.
 */
export function speechAvailable(): boolean {
  try {
    return ExpoSpeechRecognitionModule.isRecognitionAvailable();
  } catch {
    return false;
  }
}

export async function askToListen(): Promise<boolean> {
  const r = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
  return r.granted;
}

export function startListening(): void {
  ExpoSpeechRecognitionModule.start({
    lang: 'fr-FR',
    interimResults: true,
    maxAlternatives: 3,
    continuous: false,
    // Give the learner time to think between words.
    androidIntentOptions: { EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS: 1800 },
  });
}

export function stopListening(): void {
  try { ExpoSpeechRecognitionModule.abort(); } catch { /* not listening */ }
}
