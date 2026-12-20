# What makes language learning engaging and effective

December 2026. What research and well-regarded apps say keeps people learning, and remembering what they
learn; how Learn Language compares; and what to build next. Every recommendation fits a local-first phone
app with no server.

**Short answer:** the app already gets the hard things right: spaced flashcards, immediate feedback with
the rule, a gentle daily goal, no punishment for a missed day, and a cast of characters in a town. The
biggest wins left are (1) making learners *produce* and *listen* more, not just recognise, (2) bringing
grammar back on a schedule, (3) mixing old material into new sessions, and (4) giving more choice and a
clearer sense of progress.

## Contents

1. [What the research says](#1-what-the-research-says)
2. [Pitfalls to avoid](#2-pitfalls-to-avoid)
3. [What the app does today](#3-what-the-app-does-today)
4. [Recommendations, in priority order](#4-recommendations-in-priority-order)
5. [References](#5-references)

---

## 1. What the research says

### Memory: how things stick

| Principle | What the evidence shows | What it means for an app |
| --- | --- | --- |
| **Spaced repetition** | Spreading study over time beats massing it, across hundreds of studies; the best gap grows with how long you want to remember ([Cepeda et al. 2006](https://pubmed.ncbi.nlm.nih.gov/16719566/)). With flashcards, spacing beat cramming for 90% of learners, though most believed cramming worked better ([Kornell 2009](https://cir.nii.ac.jp/crid/1361699994055985152)). Duolingo's model that learns each word's forgetting rate improved recall prediction and engagement ([Settles & Meeder 2016](https://aclanthology.org/P16-1174/)). Anki's open FSRS scheduler outperforms fixed schedules in large benchmarks ([FSRS](https://github.com/open-spaced-repetition/fsrs4anki), [benchmark](https://expertium.github.io/Benchmark.html)) | Schedule every item, not just words; adapt each item's gap to how hard it is *for this learner* |
| **Retrieval practice** | Testing yourself beats rereading for long-term memory, even with no feedback ([Roediger & Karpicke 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/)). A review of ten study techniques rated only practice testing and distributed practice as "high utility" ([Dunlosky et al. 2013](https://www.psychologicalscience.org/journals/pspi/1529100612453266/)) | Every screen should ask the learner to pull something out of memory, not just look |
| **Interleaving** | Mixing kinds of problem beats doing them in blocks. For French-style verb conjugation (Spanish), alternating study plus mixed practice beat blocked practice on a 48-hour test ([Pan et al. 2019](https://sc-pan.github.io/pdf/PLPR_2019.pdf)) | Mix today's lesson with items from earlier units; mix tenses and pronouns rather than drilling one |
| **Desirable difficulty** | Things that make practice feel harder (spacing, mixing, recalling instead of recognising, generating an answer) slow learning in the moment but improve memory later ([Bjork & Bjork 2011](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf)) | Move from multiple choice to typing; drop the options once an item is known; but keep success high enough to stay motivating |
| **Immediate, specific feedback** | Feedback is among the strongest influences on learning, most of all when it says what was wrong and how to fix it, not just "wrong" ([Hattie & Timperley 2007](https://www.uky.edu/~gmswan3/575/Hattie_Timperly_2007.pdf)) | Show the right answer, the rule, and let the learner try once more before moving on |

### Input: how a language is acquired

| Principle | What the evidence shows | What it means for an app |
| --- | --- | --- |
| **Comprehensible input** | Learners acquire language by understanding messages slightly above their level ([Krashen, input hypothesis](https://en.wikipedia.org/wiki/Input_hypothesis)). Reading for pleasure needs about 98% of the words known ([Nation 2006](https://www.wgtn.ac.nz/__data/assets/pdf_file/0018/1626120/2006-How-large-a-vocab.pdf)) | Lots of stories and dialogues built from words already taught, with only a few new ones |
| **Narrative** | Stories are understood and remembered better than expository text, across a meta-analysis of 37 articles and about 33,000 readers ([Mar et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8219577/)) | Teach through recurring characters and a continuing story, not isolated sentences |
| **Listening and shadowing** | Shadowing (repeating a recording a split second behind) improves listening and phoneme perception; it helps lower-level learners most and works best on material already studied; most studies are small ([Hamada 2019, review](https://journals.sagepub.com/doi/10.1177/0033688218771380)) | Offer audio-first practice, and an optional "say it with the recording" mode |

### Motivation: why people keep coming back

| Principle | What the evidence shows | What it means for an app |
| --- | --- | --- |
| **Self-determination theory** | People stay motivated when three needs are met: **autonomy** (choice), **competence** (feeling of progress and mastery), **relatedness** (connection to others) ([Ryan & Deci 2000](https://pubmed.ncbi.nlm.nih.gov/11392867/)) | Let learners choose; show progress in real abilities; give them people (or characters) to care about |
| **Habits** | A daily behaviour took about 66 days on average to become automatic, and **missing a single day did not matter** ([Lally et al., UCL](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)). Deciding *when and where* you'll do something ("after breakfast I'll…") had a medium-to-large effect on reaching goals in a meta-analysis of about 94 studies (d ≈ 0.65) ([Gollwitzer & Sheeran 2006](https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes)) | A small daily goal at a chosen time; forgive missed days |
| **Streaks** | Duolingo reports learners who reach a 7-day streak are 3.6× more likely to finish their course; letting learners hold two "streak freezes" raised daily learners and did **not** lead to more days off ([Duolingo 2022](https://blog.duolingo.com/how-duolingo-streak-builds-habit)) | Streaks help early; give them slack |
| **Variable rewards** | Uncertain rewards raise engagement and attention in learning games, compared with predictable ones ([Howard-Jones & Demetriou, "Toward a Science of Learning Games"](https://www.mrcbndu.ox.ac.uk/sites/default/files/pdf_files/Toward%20a%20Science%20of%20Learning%20Games.pdf)) | Occasional surprises (a bonus postcard, a culture card) work; slot-machine mechanics don't belong |
| **Micro-lessons** | Short sessions fit the spacing effect and daily habits; the 5-minute day is the model of Drops and Duolingo (see Kornell and Lally above) | Keep lessons short and offer an even shorter "2-minute" option |
| **Social features** | Relatedness is one of the three needs (Ryan & Deci); apps use friends, leagues and classes | Without a server: characters who remember you, letters from them, and sharing a postcard through the phone's share sheet |

---

## 2. Pitfalls to avoid

| Pitfall | Why | Source |
| --- | --- | --- |
| **Rewards that crowd out interest** | Expected, tangible rewards tied to doing a task lower intrinsic motivation; informative feedback doesn't | [Deci, Koestner & Ryan 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/) |
| **Streak anxiety** | Streaks work through loss aversion; a long streak can make one missed day feel like failure and lead people to quit, or to do token lessons just to keep it | [Duolingo 2022](https://blog.duolingo.com/how-duolingo-streak-builds-habit) (it names loss aversion as the driver), [Lally et al.](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit) (one missed day doesn't matter) |
| **Too easy feels good, teaches little** | Recognition (multiple choice) feels fluent but is weaker for memory than recall | [Bjork & Bjork 2011](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf) |
| **Too hard makes people quit** | Desirable difficulty only helps if learners can succeed; keep most answers right | Bjork & Bjork 2011 |
| **Leaderboards and hearts** | Compare and punish; against the app's own design ("no hearts, no scores to stress over") | `DESIGN.md` |

---

## 3. What the app does today

Read from `app/`, `src/utils/srs.ts`, `src/utils/streak.ts`, `src/utils/exercises.ts`,
`app/lesson/[id].tsx`, `DESIGN.md` and `docs/concept/`.

| Principle | What the app does | Fit |
| --- | --- | --- |
| Spaced repetition | Flashcards with a Leitner ladder (1, 3, 7, 16, 35 days, then 75 days growing to a year) and Anki-style Again / Hard / Good / Easy buttons; 0–30 new cards a day (`src/utils/srs.ts`). Words only | Good, but fixed gaps (not adaptive), and grammar and sentences aren't in the deck. Per-card ease is on the board (**In progress**) |
| Retrieval practice | Each lesson: learn cards, then about 11 exercises from recognise (pick, listen, match) to apply (gap) to produce (build, type one word) | Good shape; production is thin (one typed word, two builds); reading questions aren't scored |
| Interleaving | Quick review mixes missed words and gaps from anywhere; flashcards mix units | Partial: lessons are blocked, and only *missed* items come back |
| Desirable difficulty | Recognise → produce inside a lesson | Options never go away; the same 11-item shape at A1 and C2 |
| Feedback | Immediate colour sheet, the right French spoken, the rule note on a mistake, chime, haptic, Minou reacts | **Excellent**. One gap: no second try |
| Comprehensible input | 256 readings in seven genres, built from taught words; English hidden until asked; "Listen to it all" | Good; texts are short at upper levels and always shown with the text |
| Narrative and characters | A town (Vallonsec), one neighbour per place, Minou as host, recurring humans (Hugo, Léa); the C2 finale brings everyone back | **Strong**, a real asset; the story is episodic rather than one thread |
| Listening and shadowing | Recorded A1–A2 (Kokoro), phone voice B1–C2; slow replay on long press; listening switch | Good basics; no audio-first mode; speaking and shadowing removed in v0.5 at the owner's request |
| Autonomy | Listening on/off, cards per day, card side; strict lesson order | Weak on choice of *what* to learn; placement test and level picker are **In progress** |
| Competence | Postcard stamps, % right, minutes, "You'll be able to" list per place | Good; the can-do list is never ticked off, and there's no view of progress toward the next exam |
| Relatedness | Characters with moods | Good for a solo app; no sharing |
| Goals and streaks | 5-minute daily ring; "days in a row" shown gently in Minou's tab, never lost until a whole day passes; no hearts, no leaderboards | **Healthy by design**. Goal is fixed at 5 minutes; no reminder; no grace day |
| Variable rewards | Stamps and postcards are fixed and predictable | None |
| Micro-lessons | ~11 exercises after the learn cards | Good; learn phase gets long at C1–C2 (20–25 word cards before practice) |
| Social | None | Expected for local-first; a share sheet is possible |

---

## 4. Recommendations, in priority order

Effort: **S** a day or less, **M** a few days, **L** a week or more. All run on the phone, no server.

| # | What | Why (source) | Effort | Files |
| --- | --- | --- | --- | --- |
| 1 | **Listen first, then read.** On every reading: hide the text, play it, answer the questions, then reveal the text and English. Score the questions and save misses to Quick review | Comprehensible input through the ear; retrieval of meaning ([Krashen](https://en.wikipedia.org/wiki/Input_hypothesis); [Roediger & Karpicke 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/)); the audit's biggest skill gap | M | `src/components/ReadingCard.tsx`, `app/lesson/[id].tsx`, `src/services/review.ts` |
| 2 | **Put grammar and sentences in the spaced deck.** Each finished lesson adds its gaps as "rule cards" (sentence with the gap on the front, answer and the note's title on the back) and a few sentence cards (English → French) | Spacing works for any material, not only words ([Cepeda et al. 2006](https://pubmed.ncbi.nlm.nih.gov/16719566/)); `GOAL.md` asks for it | M | `src/utils/flashcards.ts`, `src/services/flashcards.ts`, `app/flashcards/review.tsx`, `src/db/flashcardsSchema.ts` (add columns only) |
| 3 | **Adaptive scheduling.** Give each card its own difficulty and stability (FSRS-style, or a per-card ease as already planned) instead of fixed Leitner gaps | Per-item forgetting models predict recall better ([Settles & Meeder 2016](https://aclanthology.org/P16-1174/); [FSRS benchmark](https://expertium.github.io/Benchmark.html)) | M | `src/utils/srs.ts`, `src/db/flashcardsSchema.ts` |
| 4 | **Mixed practice every day.** A "Warm-up" on Today: 6–8 items mixing the last three units' gaps and sentences with anything due, before Continue | Interleaving beats blocked practice ([Pan et al. 2019](https://sc-pan.github.io/pdf/PLPR_2019.pdf); [Dunlosky et al. 2013](https://www.psychologicalscience.org/journals/pspi/1529100612453266/)) | S | `src/utils/exercises.ts` (`buildReview`), `app/(tabs)/index.tsx` |
| 5 | **More producing, fewer options.** (a) "Type the sentence" from English with tolerant checking; (b) a gap shown *without* options once it's been answered right before; (c) long sentences built from phrase chunks; (d) one retry before the answer is shown | Generating beats recognising ([Bjork & Bjork 2011](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf)); feedback that lets you fix it ([Hattie & Timperley 2007](https://www.uky.edu/~gmswan3/575/Hattie_Timperly_2007.pdf)) | M | `src/utils/exercises.ts`, `src/utils/text.ts`, `src/components/exercises/TypeExercise.tsx`, `BuildExercise.tsx` |
| 6 | **Choose your daily goal and time.** 5 / 10 / 15 / 20 minutes, and "When will you practise?" (after breakfast, on the train, before bed) shown back on Today | Implementation intentions help people follow through ([Gollwitzer & Sheeran 2006](https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes)); autonomy ([Ryan & Deci 2000](https://pubmed.ncbi.nlm.nih.gov/11392867/)) | S | `src/services/activity.ts`, `app/settings.tsx`, `app/(tabs)/index.tsx` |
| 7 | **A gentle reminder at that time** (local notification, no server), one a day, easy to turn off, never guilt-tripping | Habit cue at a fixed time ([Lally et al.](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)). Needs `expo-notifications`, a new dependency: ask the owner first | S | `app/settings.tsx`, new `src/services/reminders.ts`, `app.json` plugin |
| 8 | **Streak with slack.** A week strip instead of a bare count; one "rest day" a week that keeps the streak; celebrate 7, 30, 100 days with a postcard, never warn about losing | Missed days don't break habits ([Lally et al.](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)); freezes kept learners without more days off ([Duolingo 2022](https://blog.duolingo.com/how-duolingo-streak-builds-habit)) | S | `src/utils/streak.ts` (pure, tested), `app/(tabs)/minou.tsx` |
| 9 | **Show real progress.** Tick each "You'll be able to" line when the unit is finished; a level bar ("B1: 12 of 20 places") with the next exam named; words known per level | Competence need ([Ryan & Deci 2000](https://pubmed.ncbi.nlm.nih.gov/11392867/)); CEFR can-do statements as goals | S | `app/unit/[id].tsx`, `app/(tabs)/index.tsx`, `src/services/progress.ts` |
| 10 | **Let learners choose.** Placement test and level picker (already **In progress**); then let any open lesson in the current unit be done in any order, and the "More words" lessons be skipped and come back later | Autonomy ([Ryan & Deci 2000](https://pubmed.ncbi.nlm.nih.gov/11392867/)) | M | `src/utils/unlock.ts`, `app/unit/[id].tsx` |
| 11 | **One story per level.** Thread the readings of each level into a serial (Hugo's year in Vallonsec), with a "Previously…" line at the start of each story lesson and a letter from a neighbour when a place is finished | Narratives are remembered better ([Mar et al. 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8219577/)); relatedness | M (content), S (app) | Story lessons' `readings`; `src/content/places.ts`; `app/(tabs)/index.tsx` |
| 12 | **Optional "say it with Minou" (shadowing).** Off by default, since speaking was removed at the owner's request: play a line, record yourself on the phone, play both back. No scoring, nothing leaves the phone | Shadowing helps listening and pronunciation ([Hamada 2019](https://journals.sagepub.com/doi/10.1177/0033688218771380)) | M | `src/components/ReadingCard.tsx`, `src/services/audio.ts` (`expo-audio` recording), `app/settings.tsx` |
| 13 | **Small surprises.** Now and then (say 1 lesson in 8, at random) a bonus: a culture card, a neighbour's postcard with a joke, a song. Never tied to buying or streaks | Uncertain rewards raise engagement ([Howard-Jones & Demetriou](https://www.mrcbndu.ox.ac.uk/sites/default/files/pdf_files/Toward%20a%20Science%20of%20Learning%20Games.pdf)); keep them informational, not controlling ([Deci et al. 1999](https://pubmed.ncbi.nlm.nih.gov/10589297/)) | S | `app/lesson/[id].tsx` (result screen), `src/components/Postcard.tsx`, content |
| 14 | **Split long learn phases.** From B2, show 5 word cards, then 2–3 quick questions, then the next 5, instead of 20–25 cards before any practice | Retrieval soon after study; shorter blocks hold attention ([Roediger & Karpicke 2006](https://pubmed.ncbi.nlm.nih.gov/16507066/)) | M | `app/lesson/[id].tsx`, `src/utils/exercises.ts` |
| 15 | **A 2-minute option.** "Short on time?" on Today runs only due flashcards and the warm-up | Micro-sessions keep the habit on busy days ([Lally et al.](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)) | S | `app/(tabs)/index.tsx` |
| 16 | **Share a postcard.** The phone's share sheet sends a picture of a finished place's postcard or a weekly summary to a friend; no accounts, no server | Relatedness without a social network ([Ryan & Deci 2000](https://pubmed.ncbi.nlm.nih.gov/11392867/)) | S | `src/components/Postcard.tsx`, `app/(tabs)/minou.tsx` (React Native `Share`) |

**Keep as they are:** the feedback sheet with the rule, no hearts or leaderboards, the gentle tone, the
cast and the town, the listening switch. They match the research and the app's own design rules.

---

## 5. References

- Bjork, E. L. & Bjork, R. A. (2011). Making things hard on yourself, but in a good way. https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/04/EBjork_RBjork_2011.pdf
- Cepeda, N. J. et al. (2006). Distributed practice in verbal recall tasks. *Psychological Bulletin.* https://pubmed.ncbi.nlm.nih.gov/16719566/
- Deci, E. L., Koestner, R. & Ryan, R. M. (1999). Extrinsic rewards and intrinsic motivation: a meta-analytic review. *Psychological Bulletin.* https://pubmed.ncbi.nlm.nih.gov/10589297/
- Duolingo (2022). How the Duolingo streak builds habit. https://blog.duolingo.com/how-duolingo-streak-builds-habit
- Dunlosky, J. et al. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest.* https://www.psychologicalscience.org/journals/pspi/1529100612453266/
- FSRS (open-spaced-repetition). https://github.com/open-spaced-repetition/fsrs4anki · Benchmark: https://expertium.github.io/Benchmark.html
- Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis. https://www.socmot.uni-konstanz.de/publications/implementation-intentions-and-goal-achievement-meta-analysis-effects-and-processes
- Hamada, Y. (2019; online 2018). Shadowing: what is it? How to use it. Where will it go? *RELC Journal.* https://journals.sagepub.com/doi/10.1177/0033688218771380
- Hattie, J. & Timperley, H. (2007). The power of feedback. *Review of Educational Research.* https://www.uky.edu/~gmswan3/575/Hattie_Timperly_2007.pdf
- Howard-Jones, P. & Demetriou, S. Toward a science of learning games. https://www.mrcbndu.ox.ac.uk/sites/default/files/pdf_files/Toward%20a%20Science%20of%20Learning%20Games.pdf
- Kornell, N. (2009). Optimising learning using flashcards: spacing is more effective than cramming. *Applied Cognitive Psychology.* https://cir.nii.ac.jp/crid/1361699994055985152
- Krashen, S. Input hypothesis (overview). https://en.wikipedia.org/wiki/Input_hypothesis
- Lally, P. et al. (2009/2010). How long does it take to form a habit? UCL. https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit
- Mar, R. A. et al. (2021). Memory and comprehension of narrative versus expository texts: a meta-analysis. *Psychonomic Bulletin & Review.* https://pmc.ncbi.nlm.nih.gov/articles/PMC8219577/
- Nation, I. S. P. (2006). How large a vocabulary is needed for reading and listening? https://www.wgtn.ac.nz/__data/assets/pdf_file/0018/1626120/2006-How-large-a-vocab.pdf
- Pan, S. C., Lovelett, J. T., Phun, V. & Rickard, T. C. (2019). The synergistic benefits of systematic and random interleaving for second language grammar learning. *JARMAC.* https://sc-pan.github.io/pdf/PLPR_2019.pdf
- Roediger, H. L. & Karpicke, J. D. (2006). Test-enhanced learning. *Psychological Science.* https://pubmed.ncbi.nlm.nih.gov/16507066/
- Ryan, R. M. & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation. *American Psychologist.* https://pubmed.ncbi.nlm.nih.gov/11392867/
- Settles, B. & Meeder, B. (2016). A trainable spaced repetition model for language learning. *ACL.* https://aclanthology.org/P16-1174/
- The level audit that goes with this: [`docs/audit-levels.md`](audit-levels.md)
