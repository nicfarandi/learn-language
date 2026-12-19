# Design direction: Learn Language

> **Status:** playful redesign shipped in v0.3.0, at your request ("like Duolingo, with characters and
> animations"). This replaces the earlier calm "exercise book" proposal. References: `docs/design-references.md`.

## Feel
Bright, friendly and tactile: rounded shapes, chunky buttons that sink when pressed, characters that react.
Gentle gamification: XP and a day streak, but no hearts, no lives, no guilt.

## Cast (original, drawn in code with SVG, `src/components/characters/`)
- **Coco**: a round little French rooster with a tricolour tail. The mascot: hosts the Learn cards, reacts to
  every answer (jumps on right, droops on wrong), cheers at the end of a lesson.
- **Léa** (red beret, striped top) and **Hugo** (curls, round glasses): say the sentences in exercises,
  in speech bubbles, and stand beside the path on Home.
- Every character breathes, blinks and has four moods: happy, cheer, sad, think.

## System
- **Font:** Nunito (SemiBold body, ExtraBold/Black headings), bundled.
- **Palette** (`src/theme.ts`): white or deep navy background, blue primary, green right, red wrong,
  orange streak, gold XP; one colour per unit for banners and path nodes. Each solid colour has an `Edge`
  twin for the 3D band. White text on colour is ≥ 3:1 (bold, large) and body text ≥ 4.5:1.
- **Pressable3D** is the one press behaviour for buttons, answer cards, word tiles, path nodes and speakers.
- **Motion** (Reanimated): springy progress bar, sheet slides up, right answers pop, wrong ones shake, tiles
  hop onto the answer line, confetti and count-up stats at the end. All of it stops with the phone's
  "remove animations" setting.
- **Sound:** recorded French for every line (see `scripts/make_audio.py`), short chimes for right, wrong and
  lesson complete (switchable in Settings), light haptic tick on press (switchable).

## The golden rules, and where they show
1. **Consistency:** one button component, one press feel, one title style per exercise ("Tap what you hear",
   "Fill in the blank"…), the same footer Check button in every exercise.
2. **Universal usability:** light and dark palettes, sizes scale with the screen, touch targets ≥ 48,
   checked contrast, French and English never depend on colour alone.
3. **Informative feedback:** every answer gets a colour sheet, a heading, the right French spoken, the
   English, and the rule behind a mistake; plus chime, haptic and Coco's reaction.
4. **Dialogs that yield closure:** each lesson ends on a result screen (XP, accuracy, minutes) and a list
   of what to look at again.
5. **Prevent errors:** Check stays disabled until there is an answer; locked lessons explain why they are
   locked instead of doing nothing.
6. **Easy reversal:** a choice can be changed until Check; a placed word tile goes back with one tap;
   Learn cards have Back; leaving a lesson halfway asks first ("Keep learning / End lesson").
7. **User in control:** tap a path node to see the lesson before starting; replay any audio, slowly with
   the turtle or by holding; Settings for sound and vibration.
8. **Reduce short-term memory load:** the hint and English stay on screen; the blank fills in place;
   unit banners open to show what you'll be able to do; mistakes are listed at the end.
9. **Accessibility:** every control has a spoken label and hint, characters are hidden from screen readers,
   feedback is announced (live region), motion respects the system setting.
