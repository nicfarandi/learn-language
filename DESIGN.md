# Design direction: Learn Language

> **Status:** "Promenade", shipped in v0.4.0 (approved). Concept and options: `docs/concept/`. Every source:
> `docs/references.md`. Real screens: `docs/v0.4-screens.png`. The earlier Duolingo-style look (v0.3) is in
> `docs/v0.3-overview.png`.

## Feel
A calm, warm stroll through a little French town with Minou. Few screens, one clear next step, soft
cards on cream paper, characters with feelings. Gentle motivation (a 5-minute ring, stamps, postcards);
no hearts, no scores to stress over, no punishment for a missed day.

## Structure
- **Today** tab: greeting, 5-minute goal ring, one **Continue** card, a **Quick review** of missed words,
  and **Your town**: one postcard per unit (place), with stamps.
- **Place** screen: the neighbour, "You'll be able to…", the four lessons with stamps.
- **Lesson**: one **word card** at a time, with the word's **icon** (Tabler / Lucide outline in the place's
  colour; numerals, colour swatches, calendar days), gender chip (le blue, la coral, les violet), Minou's tip; rule
  cards, then practice. Choose → Check → feedback sheet.
  Ends with a **postcard stamp**, minutes, new words and % right.
- **Words** tab: everything learnt, by place, tap to hear. **Minou** tab: days in a row, minutes,
  words, postcard collection, settings.

## Cast (`src/components/characters/`, drawn for this app in SVG)
- **Minou** (calico kitten, blue scarf): companion and host; happy, cheer, sad, think, sleepy.
- **Noisette** (hedgehog barista), **Basile** (bear baker), **Plume** (pigeon station guard), **Capucine**
  (rabbit, clothes shop), **Olive** (owl in glasses, bank and doctor's): each
  place has one (`src/content/places.ts`); they say the lesson's lines.
- They breathe, blink and react; still with the phone's "remove animations" setting.

## System (`src/theme.ts`)
- **Fonts:** Fredoka (titles, buttons), Nunito (reading).
- **Colours:** cream `#FFF8F0`, navy ink `#1E2A4A`, blue `#4060F0` for the next action, mint for right,
  coral for wrong, orange for the goal; pastel postcard colours per place. Dark palette with the same keys.
- **Shape:** pill buttons with a soft 3 px band, 16–28 px card radii, soft shadows instead of borders.

## Speech
- Phonetics: IPA for every French line (`content/fr/phonetics.json`, made by `scripts/make_phonetics.py`
  with espeak-ng, liaisons shown with ‿, wrong ones fixed by rule or override). Shown under word cards,
  listening options, French prompts, feedback and the Words tab, in the system font (it has every IPA symbol).
- Listening: recorded clips for every line (`scripts/make_audio.py`, Kokoro, offline). Google Chirp 3 HD
  voices (one per character) are ready to use once a key is added; see `docs/concept/README.md`.
- No speaking exercises (removed in v0.5 at your request).
- **Listening switch** (headphones pill on Today, and Settings): off means no listening questions (they
  become reading ones) and no French that plays by itself; any speaker can still be tapped. "Can't listen
  now" on a listening question turns it off and skips the rest of that lesson's listening questions.

## The golden rules, and where they show
1. **Consistency:** one button, one press feel, one exercise anatomy (title, neighbour's bubble, answers,
   footer button).
2. **Universal usability:** light and dark, sizes scale, touch targets ≥ 48, checked contrast, gender is
   shown by word and colour, never colour alone.
3. **Informative feedback:** colour sheet, heading, the right French spoken, the rule for a mistake, chime,
   haptic, Minou's reaction.
4. **Closure:** every lesson ends on its postcard stamp and a list of what to look at again.
5. **Prevent errors:** Check stays disabled until there's an answer; locked lessons say why.
6. **Easy reversal:** change a choice until Check; tiles go back with a tap; Back on learn cards; leaving a
   lesson asks first.
7. **User in control:** listening on/off in one tap, slow audio, replay, Settings for sound, vibration and
   listening.
8. **Reduce memory load:** one word per card; hints and English stay visible; "You'll be able to" per place;
   missed words come back in Quick review.
9. **Accessibility:** spoken labels and hints on every control, characters hidden from screen readers,
   feedback announced, motion respects the system setting.
