# Writing the course: how to continue in any session

The goal right now is **all the content first**: the A1–A2 top-up, then every unit from 36 (B1) to 129
(C2). This file is the hand-over: read it, look at `TODO.md`, and pick up the next unticked module.

## Where things are

| What | Where |
| --- | --- |
| Board: what's done, what's next | `TODO.md` (one card per module, in order) |
| The plan per level (grammar, themes, word targets) | `planning/LEVELS.md` |
| The outline per module (lessons and extras) | `planning/OUTLINE.md` |
| Sources behind the plan | `docs/french-sources.md` |
| JSON shape (words, notes, sentences, gaps, visuals, readings) | `src/content/types.ts` |
| Content checks | `__tests__/content.test.ts` |
| The writer agent (Haiku) | `.claude/agents/content-writer.md` |
| Unit files | `content/fr/uNN.json`, registered in `content/fr/index.ts` |

## One module, start to finish

1. **Board:** move the module's card to *In progress* in `TODO.md`.
2. **Write:** run the `content-writer` agent, one per module, in course order. Tell it which module and
   which file. Example prompt: *"Write unit 36 (Telling it well) as content/fr/u36.json."* or *"Write the
   More words top-up lesson for unit 4 as content/fr/drafts/u04-l5.json."*
3. **Register:**
   - A unit: `node scripts/register-unit.js 36` (adds the import and the `UNITS` entry in
     `content/fr/index.ts`). Every planned unit already has a place in `src/content/places.ts`.
   - A top-up lesson: `node scripts/add-lesson.js content/fr/drafts/u04-l5.json` appends it to its unit
     and deletes the draft.
4. **Check:** `node scripts/check-words.js <file>` (words the course already teaches), make the audio and
   phonetics (below), then `npm test`. Then review the French yourself (spelling, accents, gender, agreement, natural
   phrasing, quoted public-domain texts word for word) and fix what's wrong. `node scripts/show-unit.js 36`
   prints a unit's French compactly for review.
5. **Ship:** add a patch-notes entry at the top of `src/releases.ts` and bump the version in `app.json`,
   `package.json` and `package-lock.json` (minor for new content). Run `/code-review` (one round),
   `npm test && npm run lint && npm run typecheck`, then commit and push to `main`. Every push builds the APK.
6. **Board:** tick the card and move it to *Done* with a one-line summary.

Top-up modules group several units (e.g. "units 1–6"): one agent per unit's lesson, then one push for the group.
Units can be written four at a time in parallel to save time: tell each agent which words the others are
likely to use, and run `check-words.js` on all of them together afterwards (it also catches two new units
teaching the same word). Push each unit, or the batch, once reviewed.

## Things to know

- **Audio and phonetics (after each module):**
  ```
  apt-get install -y espeak-ng ffmpeg && pip install kokoro-onnx soundfile
  # model files, once: kokoro-v1.0.onnx and voices-v1.0.bin from
  # https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0  (into a scratch folder)
  python3 scripts/make_audio.py <model folder>     # records units 0–35 only (A1–A2), incl. readings
  python3 scripts/make_phonetics.py                 # IPA for every unit
  ```
  Recordings stop after unit 35 (about 11 KB a line; all of B1–C2 would add ~300 MB to the app). B1 and up
  use the phone's French voice. The tests check clips up to unit 35 and IPA for everything. Wrong IPA:
  add the text to `OVERRIDES` in `scripts/make_phonetics.py`.
- **Word pictures:** `content/fr/word-icons.json`; new words show the place's neighbour instead. Fine for now.
- **Learners mid-course:** a top-up lesson added to a unit they've finished becomes the next lesson to do
  ("Continue" goes there); lessons already finished stay open.
- **Copyright:** see the rule at the top of `planning/OUTLINE.md`.
