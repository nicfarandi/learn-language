# Fresh concept: "Promenade" (proposed for v0.4, waiting on approval)

![Concept](promenade-v0.4.png)

All sources: [../references.md](../references.md).

Learn French by strolling through a little French town with **Minou**, a calico cat in a blue scarf. Each
unit is a **place** (bakery, café, station, market), with a neighbour who lives there. Fewer screens, a
softer look, speaking practice, and postcards to collect instead of scores.

## What changes from v0.3, and why

| v0.3 (Duolingo-like) | Promenade | Taken from |
| --- | --- | --- |
| Long winding path of nodes | **Today** screen: one Continue card, a 5-minute goal ring, a quick review; the course as postcards of places | Babbel's "never overwhelming" minimal layout; Drops' 5-minute day |
| Words shown in a list | **One picture card per word**, gender colour-coded (le = blue, la = coral) | Drops pairs every word with an illustration |
| Tap-only exercises | **Speaking**: say the line to a neighbour, words turn green as they're heard; always skippable | Speak highlights words as you say them |
| XP, streak flame, combo | **Postcards and stamps**: no leaderboards, no punishment for missing a day | Finch's low-pressure pet; Ling on gentle gamification |
| Chunky saturated buttons | Cream background, soft cards, pill buttons, gentle shadows; Fredoka titles, Nunito text | Headspace's warmer, simpler look with a range of emotions |
| Simple flat mascot | Detailed characters with gradients, shine in the eyes, blush, outfits, 5 moods | Shape language of character-led apps |

## Cast (drawn for this app; source in `characters.py`, ported to react-native-svg on approval)
- **Minou**: your companion. Hosts every lesson, gives the pronunciation tips, reacts (happy, cheer,
  sad, think, sleepy when you haven't practised).
- **Noisette** (hedgehog barista, café), **Basile** (bear baker, boulangerie), **Plume** (pigeon guard, gare).
  One new neighbour per place.
- Animation: same breathing and blinking as v0.3 for now. **Rive** ([React Native runtime](https://github.com/rive-app/rive-react-native))
  is the upgrade path if we want smooth, rigged animation later; it needs the characters rebuilt in the Rive editor.

## Templates and assets looked at
- Paid Figma kits exist (e.g. [Jolingo](https://dribbble.com/shots/24206531-Jolingo-Language-Learning-App-UI-Kit),
  [Lingo Simple](https://dribbble.com/shots/23746812-LingoSimple-Language-Learning-App)); no free, open
  language-learning kit was found. Not needed: the design system already lives in code.
- Free characters: CC0 packs ([Kenney shapes](https://www.svgrepo.com/illustration/kenney-shape-characters/),
  [FreeSVG animals](https://freesvg.org/cute-animals-collection)) are too generic to give the app its own
  face, so the cast is drawn by hand.

## Voice and speech recognition: the options

**Voice (what you hear)**, recorded once and bundled, so it costs nothing per use:

| Option | Quality | Voices | Cost | Needs |
| --- | --- | --- | --- | --- |
| A. Kokoro, current | Good, slightly synthetic | 1 (female) | Free | Nothing |
| **B. Google Chirp 3 HD** (recommended) | Very natural | Many French voices, male and female: one per character | The whole course (~16,000 characters) fits inside the free 1M characters a month | A Google Cloud API key, used only here to record |
| C. ElevenLabs | Most expressive | Many, can clone | Paid plan | An ElevenLabs key |

**Speech recognition (for the new speaking exercise)**:

| Option | What it checks | Cost | Offline | Notes |
| --- | --- | --- | --- | --- |
| **1. Phone's built-in recogniser** ([expo-speech-recognition](https://github.com/jamsch/expo-speech-recognition)) (recommended to start) | Did you say the right words | Free | Yes, if the French language pack is installed | Simple; no key in the app |
| 2. Azure Pronunciation Assessment | Score per sound (accuracy, fluency) | Pay per minute | No | The key would ship inside the APK (no server), so anyone could extract it. French scoring has known weak spots (nasal vowels, liaison) |
| 3. Whisper on the phone ([whisper.rn](https://github.com/mybigday/whisper.rn)) | Words, more robust to accents | Free | Yes | Adds ~75–150 MB to the app |

Suggested: **B + 1**, with speaking switchable in Settings ("I can't speak right now" always available).
