# Design references and inspiration (Dec 2026)

What I looked at before redesigning, and what we took from each. We borrow **mechanics and feel**, never
another app's characters, art, colours or names: the cast, icons and palette here are drawn for this app.

## Duolingo (the main reference for feel)
- **Shape language:** everything is built from rounded, simple shapes; characters are near-caricatures
  with exaggerated key details, and art angles point the eye at the UI. ([Duolingo blog: shape language](https://blog.duolingo.com/shape-language-duolingos-art-style/))
- **Characters built to move:** their in-lesson characters run on a rig system so they react to every
  answer. ([Apple: Behind the Design](https://developer.apple.com/news/?id=jhkvppla))
- **Chunky "3D" buttons:** a darker band under each control that disappears on press; generous radii
  (≈12 px buttons, 16–20 px cards, pills for progress). (Community breakdowns, not official:
  [open-design.ai](https://open-design.ai/systems/duolingo/), [shadcn.io](https://www.shadcn.io/design/duolingo))
- **Taken:** the winding lesson path, chunky press, select-then-Check flow, bottom feedback sheet,
  celebration screen with count-up stats, character reactions.

## Gallery and concept work
- [Made Good Designs: playful lesson screens](https://madegooddesigns.com/inspiration/ui/language-lesson-question-mobile-playful-a4244fa59d13):
  rounded display type (Fredoka/Nunito), pill buttons, a speaking character beside the sentence. **Taken:**
  Nunito, speech bubbles.
- [Uxcel: LinguaQuest](https://app.uxcel.com/showcase/linguaquest-866): map-style path with an avatar at
  the current checkpoint. **Taken:** characters standing beside the path.
- [Lazyweb: lesson-start flows](https://www.lazyweb.com/canvas/flows/duolingo/start-lesson): node →
  popover → start, celebration with a large mascot.
- [Ling: gentle gamification](https://ling-app.com/blog/gentle-gamification-in-language-apps/): pressure
  (hearts, streak-loss guilt) puts some learners off. **Taken:** no hearts or lives; the streak is shown,
  never used to nag.

## UI/UX golden rules
There is no standard list of nine. We used **Shneiderman's Eight Golden Rules**
([cs.umd.edu](https://www.cs.umd.edu/~ben/goldenrules.html)) plus a ninth for accessibility. How each is
applied is in `DESIGN.md`.
