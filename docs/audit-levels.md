# Audit: is each level up to the official standard?

December 2026. All 130 units (0–129) checked against the official French yardsticks. Covers what each
level should teach, what the course teaches, where the gaps are and how to fix them.

**Short answer:** the course *content* covers the official grammar and themes well at every level. The few
real holes are at A1–A2. The *skills* are uneven: reading and vocabulary are strong; listening is thin;
writing and speaking are barely practised in the app. Exam readiness is the weakest part: every exam
unit explains the papers, but none has a full timed practice paper. Most fixes are app work, not content.

## Contents

1. [How this was checked](#1-how-this-was-checked)
2. [The verdict, level by level](#2-the-verdict-level-by-level)
3. [Findings that apply to every level](#3-findings-that-apply-to-every-level)
4. [A1](#4-a1-units-018) · [A2](#5-a2-units-1935) · [B1](#6-b1-units-3655) · [B2](#7-b2-units-5683) ·
   [C1](#8-c1-units-84109) · [C2](#9-c2-units-110129)
10. [The gaps, in priority order](#10-the-gaps-in-priority-order)
11. [What an app can't do](#11-what-an-app-cant-do)
12. [References](#12-references)

---

## 1. How this was checked

**Yardsticks**

| Yardstick | What it gives | Used for |
| --- | --- | --- |
| CEFR, Council of Europe [2001](https://rm.coe.int/1680459f97) and the [2020 Companion Volume](https://rm.coe.int/16809ea0d4) | "Can do" descriptors per level and skill; the 2020 volume adds mediation, online interaction and a new phonology scale | Functions, skills, what "being B2" means |
| Beacco et al., *Niveau A1 / A2 / B1 / B2 pour le français* (Didier, 2004–2016); see the [Council of Europe list of reference-level descriptions](https://www.coe.int/fr/web/lang-migrants/reference-level-descriptions-by-language-rld-) | The full French inventory per level | Grammar order and notions (copyrighted, not online: used through the summaries below) |
| [Inventaire des contenus clés aux niveaux du CECR, Eaquals/CIEP 2015](https://www.eaquals.org/resources/inventaire-des-contenus-cles-aux-niveaux-du-cecr/) ([PDF](https://www.eaquals.org/wp-content/uploads/Inventaire_ONLINE_full.pdf), also at [France Éducation international](https://france-education-international.fr/document/cecrl)) | Grammar, functions, discourse markers and topics per level, A1–C1, with sample scenarios | Main checklist |
| [Digischool: "Grammaire du DELF A1, A2, B1 et B2"](https://www.digischool.fr/articles/fle/grammaire-delf-a1-a2-b1-b2/) | A level-by-level summary of the France Éducation international grammar inventory (it notes that the DELF has no official grammar syllabus) | Cross-check of the grammar tables, since the Inventaire PDF's tables didn't survive text extraction |
| DELF and DALF specifications from France Éducation international: [DELF tout public](https://france-education-international.fr/diplome/delf-tout-public), [DELF A2](https://www.france-education-international.fr/diplome/delf-tout-public/niveau-a2), [DELF B2](https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2), [DALF C1](https://www.france-education-international.fr/article/dalf-c1), [DALF sample papers](https://france-education-international.fr/diplome/dalf/exemples-sujets), [2020 format changes](https://france-education-international.fr/document/kit-evolutions-dd) | Papers, timings, text lengths, word counts | Exam readiness. The FEI site blocks automated reading, so exact figures were cross-checked against the [Sorbonne DALF C1 description](https://q-lettres.dsi.sorbonne-universite.fr/sites/default/files/media/2021-02/descriptif_DALF_C1.pdf) (older than the 2020 change, which removed the subject choice but kept the timings) and the tables already in units 35, 55, 83, 109 and 129 |
| [Milton & Alexiou, vocabulary size and CEFR levels](https://www.enl.auth.gr/gala/14th/Papers/English%20papers/Milton&Alexiou.pdf) | Measured vocabulary sizes of French learners at each level (X-Lex test, capped at the 5,000 most frequent words) | Word targets |

**Method**

- Counted words, readings, sentences and gaps per level from the JSON with small Node scripts (kept outside
  the repo). Levels: A1 units 0–18, A2 19–35, B1 36–55, B2 56–83, C1 84–109, C2 110–129. A "word" is one
  entry in a lesson's `words` list (a noun with its article, a verb, or a set phrase); repeats are counted once.
- Listed every lesson's rule-card (note) titles and searched note titles and bodies for each grammar point.
- Searched every French line (words, sentences, gaps, note examples, readings) for the first appearance of
  common function words.
- Read the app's lesson flow (`app/lesson/[id].tsx`, `src/utils/exercises.ts`, `src/components/ReadingCard.tsx`)
  to see which skills are actually practised, not just shown.
- Not done: checking each word's level against FLELex (the host is still not reachable from the build machine).

---

## 2. The verdict, level by level

| Level | Units | Words (new / total) | Grammar vs reference | Themes and functions | Skills practised | Exam readiness | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **A1** | 0–18 (19) | 770 / 770 | Good, with holes: stress pronouns, *pour* + infinitive, *chez*, the alphabet, a first *passé composé* | Good | Reading, word listening | No DELF A1 unit | **Nearly there** |
| **A2** | 19–35 (17) | 1,002 / 1,772 | Good, with holes: *si* + present, *c'est / il est*, *tout*, exclamations | Good | Reading, word listening; no free writing | Exam unit explains the papers; no mock paper | **Content at level; exam not yet** |
| **B1** | 36–55 (20) | 1,175 / 2,947 | Complete. A few items placed at B2 (fine) | Good | Reading; listening and writing thin | Format explained; one short mock reading | **Content at level; exam not yet** |
| **B2** | 56–83 (28) | 2,100 / 5,047 | Complete except the causative (*faire / laisser* + infinitive) | Very good | Reading; texts shorter than the exam | Format explained; no mock paper | **Content at level; exam not yet** |
| **C1** | 84–109 (26) | 2,600 / 7,647 | Complete | Very good | Reading; texts a third of exam length | Method taught; no 1,500-word text, no 8-minute audio | **Content at level; exam far off** |
| **C2** | 110–129 (20) | 2,500 / 10,147 | Complete | Very good | Reading | Method taught; no dossier, no long audio | **Content at level; exam far off** |

"Content at level" means a learner who finishes the level has *met* everything the references list. "Exam
not yet" means the app does not yet train the exam's skills at its length and speed.

---

## 3. Findings that apply to every level

### 3.1 Skills: what the app actually practises

| Skill (CEFR) | What the app does | Gap |
| --- | --- | --- |
| **Reading** | 256 readings (stories, dialogues, letters, articles, poems, songs, culture notes), English hidden until asked, 855 comprehension questions | Questions are always in English and always multiple choice, not scored; texts get short compared with the exam from B2 (table 3.2) |
| **Listening** | Every line can be heard; "Listen to it all" on readings; "listen and pick the word" exercises (3 options); slow playback | Listening is always *with the text visible*; listen exercises are single words; no long audio, no several voices, no exam-style announcements or radio. A1–A2 are recorded (Kokoro, one voice); B1–C2 use the phone's own voice, whose quality varies by phone |
| **Writing** | "Type the word" (one word per lesson), build a sentence from tiles | No sentence typing, no dictation, no free writing. DELF writing starts at 60 words (A2) and reaches 700 words (DALF C2) |
| **Speaking** | None (removed in v0.5 at the owner's request; see `DESIGN.md`) | Every DELF/DALF has a speaking paper worth 25% (50% at C2). See section 11 |
| **Interaction** | Dialogues to read | No turn-taking practice. Needs a person (section 11) |
| **Mediation** (new in the 2020 Companion Volume) | Summarising is taught as content at C1 (unit 90) and C2 (unit 129) | Never practised as a task |
| **Phonology** | Unit 0 (sounds, accents, nasals, liaison); IPA under every line | Nothing after unit 0: no minimal pairs (*u / ou*, *é / è*, *an / on / in*), no intonation. The 2020 volume has a full phonological-control scale |

### 3.2 Reading length against the exam

| Level | Readings | Median length | Longest | What the exam reads |
| --- | --- | --- | --- | --- |
| A1 | 18 | 73 words | 116 | Short everyday documents: notices, messages, ads |
| A2 | 30 | 109 | 204 | Short everyday documents |
| B1 | 53 | 152 | 286 | Practical documents plus a longer article |
| B2 | 59 | 199 | 405 | An informative text and an argued text, several hundred words each |
| C1 | 52 | 305 | 522 | One idea text of **1,500–2,000 words** ([Sorbonne](https://q-lettres.dsi.sorbonne-universite.fr/sites/default/files/media/2021-02/descriptif_DALF_C1.pdf)) |
| C2 | 44 | 230 | 481 | A dossier of about **2,000 words**, then a 700-word text (unit 129's own table) |

A1–B1 are fine. From B2, the longest text in the course is shorter than an average exam text, and at C1–C2
it is a quarter to a third of the length. Reading stamina is a separate skill from reading level.

### 3.3 Practice depth

- A lesson's practice is about 11 items: 7 on words, 2 gap-fills and 2 sentence builds
  (`src/utils/exercises.ts`). Lessons at C1 have about 20 words, 7 gaps and 12 sentences, so in one run
  roughly half the words and over two thirds of the gaps and sentences are never practised.
- Sentence building only uses sentences of 2–8 words. That's 99% of A1 sentences but only **22% at C1 and
  C2** (334 of 1,550 and 261 of 1,206): the higher the level, the less production practice.
- Grammar comes back only when the learner got it wrong (Quick review). Flashcards hold words only.
  `planning/GOAL.md` asks for "words **and grammar rules** come back over time".

### 3.4 Time on task

A finished course is about 664 lessons. At roughly 15 minutes each that's about 165 hours, plus perhaps as
much again in flashcards: around 300–350 hours. Classroom courses quote about 1,000 hours to C2
([Alliance Française Brisbane](https://www.afbrisbane.com/french-courses/our-levels/)). The app covers what
must be *learnt*; the hours of *input* (listening and reading real French) have to come from outside, as
`planning/LEVELS.md` already says under "Beyond the app". The app should say so to the learner too.

### 3.5 Vocabulary size

| Level | New words | Total by the end | Plan (`LEVELS.md`) | Milton & Alexiou, French learners (X-Lex) |
| --- | --- | --- | --- | --- |
| A1 | 770 | 770 | ~800 | ~1,160 |
| A2 | 1,002 | 1,772 | ~1,800 | ~1,650 |
| B1 | 1,175 | 2,947 | ~2,900 | ~2,420 |
| B2 | 2,100 | 5,047 | ~5,000 | ~2,630 (of the top 5,000 only) |
| C1 | 2,600 | 7,647 | ~7,800 | ~3,210 (of the top 5,000 only) |
| C2 | 2,500 | 10,147 | ~10,300 | ~3,530 (of the top 5,000 only) |

Totals match the plan and the usual targets (A2 1,500–2,000, B2 ~5,000, C2 10,000+). The X-Lex figures only
measure the 5,000 most frequent words, so they aren't comparable above B1. A1 is a little light, but 770 is
inside the usual A1 range.

**But some very common words come late as list words** (so they don't become flashcards until then), and a
few are missing from A1 text altogether:

| Word | First in any French line | First as a list word |
| --- | --- | --- |
| *pour* (for, in order to) | unit 20 | unit 33, only inside a set phrase |
| *chez* (at someone's place) | unit 20 (a story) | never taught as a word |
| *homme, femme* | units 21, 31 | unit 31 |
| *autre* (other), *seul* (alone) | units 36, 37 | units 36, 39 |
| *entre* (between), *car* (because) | unit 43 | — / unit 47 |
| *si* (if) | unit 26 (a story) | — |
| *eux* (them, stressed) | unit 55 | — |
| *là*, *fort*, *gros*, *servir*, *œil* | — | units 58, 81, 66, 64, 71 |

*Pour*, *chez*, *avec*, *parce que* and *mais* are A1 items in every reference. This is the clearest content
gap in the course.

---

## 4. A1 (units 0–18)

**CEFR global scale:** understand and use familiar everyday expressions; introduce yourself; ask and answer
simple personal questions; interact simply if the other person talks slowly.

### Grammar: expected vs taught

| Expected at A1 | Where taught | Status |
| --- | --- | --- |
| Present of regular and common irregular verbs; *être, avoir* | 2, 6, 7, 9, 11, 14, 16 | ✓ |
| *Futur proche* (aller + infinitive) | 9 | ✓ |
| Pronominal verbs | 18 | ✓ |
| Modal verbs + infinitive; *il faut* | 14 | ✓ |
| Polite conditional in set phrases (*je voudrais*) | 4, 12 | ✓ |
| Questions: intonation, *est-ce que*, question words | 7 | ✓ (inversion waits for B1, unit 51) |
| Negation *ne… pas*, *ne… jamais*, *pas de* | 2, 4, 11 | ✓ |
| Articles incl. partitive; gender and number | 3, 4 | ✓ |
| Adjective agreement and place; possessive and demonstrative adjectives | 6, 10, 15 | ✓ |
| Prepositions of place, countries, time | 9, 10, 16, 8 | ✓ |
| Presentatives *c'est, il y a, voici* | 3, 10, 4 | ✓ |
| Numbers, dates, time | 5, 8, 13 | ✓ |
| **Stress pronouns** (*moi, toi, lui, elle, nous, vous, eux, elles*) | Only *moi aussi / moi non plus* (33) | ✗ |
| **Pour + infinitive**; preposition **chez** | Never taught as a rule; *pour* absent from A1 text | ✗ |
| *Passé récent* (venir de) and *présent progressif* (être en train de) | 36 (B1) | Late |
| *Passé composé* of a few common verbs | 20 (A2) | Late (the Inventaire puts it at A2, Beacco and the FEI summary at A1: acceptable) |
| Imperative of a few verbs | 30 (A2) | Late (directions in 9 use the present, *tu tournes à droite*, which is fine) |
| **The alphabet and spelling a name** | 25 lesson 6 (A2) | ✗ at A1 |

### Functions and themes
Greeting, introducing yourself, nationality, family, food and the café, numbers and prices, time and days,
directions, home, weather, hobbies, shopping, travel, body and health, daily routine: all the A1 topics are
there, each with a top-up "More words" lesson. Missing function: **filling in a form** (name, spelling,
address, date of birth), which DELF A1 writing asks for.

### Exam readiness
There is no DELF A1 unit. Units 12 and 18 are reviews. The course goal is the DELF A2 (`planning/GOAL.md`),
so this is minor, but `LEVELS.md` lists DELF A1 as the A1 exam.

---

## 5. A2 (units 19–35)

**CEFR global scale:** understand sentences and common expressions about areas of immediate relevance;
communicate in simple routine tasks; describe your background and immediate needs.

### Grammar: expected vs taught

| Expected at A2 | Where taught | Status |
| --- | --- | --- |
| *Passé composé* with *avoir* and *être*, agreement with *être* | 20, 21 | ✓ |
| *Imparfait*; *passé composé* vs *imparfait* | 23, 24 | ✓ |
| *Futur simple* | 27 | ✓ |
| Direct and indirect object pronouns; *y, en* | 25, 26 | ✓ |
| Comparatives and superlatives | 28 | ✓ |
| Relatives *qui, que, où* | 31 | ✓ |
| Imperative; polite conditional; advice | 30 | ✓ |
| Wider negation (*rien, personne, jamais* in the past) | 22 | ✓ |
| *Depuis, il y a, pendant* | 22, 29 | ✓ |
| Connectors of order, cause, consequence, opposition | 22, 33 | ✓ |
| **Si + present → present / future** (real condition) | Nowhere in the course; *si* + imperfect at B1 (40) | ✗ |
| **C'est vs il est** | Nowhere as a rule | ✗ |
| **Tout, toute, tous, toutes** | Only as set phrases (*tous les jours*, 23) | ✗ |
| **Exclamations** (*Quel… !, Que c'est… !, Comme… !*) | Not as a rule | ✗ |
| Possessive pronouns (*le mien*) | 43 (B1) | Late (acceptable) |
| Stress pronouns | — | ✗ (carried over from A1) |
| *Venir de*, *être en train de* (in the Inventaire's A2 scenarios) | 36 (B1) | Late |

### Functions and themes
Telling a story in the past, describing how things were, plans, comparing, work, advice and the doctor,
holidays and hotel problems, opinions and agreeing: all there. The A2 vocabulary top-up themes from
`LEVELS.md` (food, town, house, nature, feelings, media, money, celebrations) are all covered. Missing
function: **a phone call / leaving a message** (comes at B1, unit 49), which DELF A2 listening uses a lot
(voicemails).

### Exam readiness (DELF A2, the course goal)
Unit 35 explains the four papers and has strategy notes. Missing: the 10 timed practice papers that
`GOAL.md` asks for, recorded exam-style audio (announcements, voicemails), the two 60–80-word writing tasks,
and any speaking practice. A board card for timed DELF A2 exams is already in **To do**.

---

## 6. B1 (units 36–55)

**CEFR global scale:** understand the main points of clear standard input on familiar matters; deal with
most travel situations; produce simple connected text; describe experiences, events, dreams and ambitions
and give reasons.

### Grammar: expected vs taught

| Expected at B1 | Where taught | Status |
| --- | --- | --- |
| Conditional present and its uses; *si* + imperfect | 40 | ✓ |
| Present subjunctive after obligation, will, feeling, doubt; vs indicative | 41, 42 | ✓ |
| *Plus-que-parfait*; past tenses together | 37, 36 | ✓ |
| Time words (*depuis, il y a, pendant, pour, dans, en, ça fait… que*) | 38 | ✓ |
| Negatives incl. *ne… que, aucun, ni… ni* | 39 | ✓ |
| Demonstrative and possessive pronouns | 43 | ✓ |
| *Dont, où*, *ce qui / ce que* | 44 | ✓ |
| Double object pronouns | 45 | ✓ |
| *Gérondif*, *-ment* adverbs | 46 | ✓ |
| Cause, consequence, opposition | 47, 48 | ✓ |
| Reported speech in the present | 49 | ✓ |
| Passive | 50 | ✓ |
| *Lequel*, inversion | 51 | ✓ |
| Opinion and argument markers | 52 | ✓ |
| *Pour que* + subjunctive (Inventaire B1 scenario) | 59 (B2) | Late |
| Past participle agreement with *avoir*; nominalisation; compound relatives; *bien que, malgré* | 63, 66, 62, 68 (B2) | Late (several references put these at B2: acceptable) |
| Real condition *si* + present | — | ✗ (see A2) |

### Functions and themes
Anecdotes, memories, wishes, rules, feelings, shopping, favours, recipes, news, pros and cons, messages,
inventions, forms and the town hall, media, formal emails, CV and interview, health and consumer rights:
a close match with the Inventaire's B1 scenarios ("préparer une sortie", "passer un entretien d'embauche").

### Exam readiness (DELF B1)
Unit 55 explains the papers correctly (listening ~25 min, reading 45 min, writing 45 min for 160 words,
speaking 15 min + 10 min preparation) and has one mock reading and writing prompt. Missing: timed papers,
exam-length audio, marked writing, speaking.

---

## 7. B2 (units 56–83)

**CEFR global scale:** understand the main ideas of complex text, including technical discussion in your
field; interact with a degree of fluency and spontaneity; produce clear, detailed text and explain a
viewpoint giving advantages and disadvantages.

### Grammar: expected vs taught

| Expected at B2 | Where taught | Status |
| --- | --- | --- |
| All past tenses together | 56 | ✓ |
| Conditional past; *si* + plus-que-parfait; regrets, reproaches | 57 | ✓ |
| *Futur antérieur* | 58 | ✓ |
| Subjunctive after conjunctions; past subjunctive; subjunctive vs infinitive; past infinitive | 59, 60 | ✓ |
| Reported speech in the past (sequence of tenses) | 61 | ✓ |
| Compound relatives (*lequel, auquel, duquel*) | 62 | ✓ |
| Past participle agreement incl. hard cases | 63 | ✓ |
| *Mise en relief* | 64 | ✓ |
| Present participle vs verbal adjective | 65 | ✓ |
| Nominalisation | 66 | ✓ |
| Condition and concession | 67, 68 | ✓ |
| Argument connectors; registers | 69, 70 | ✓ |
| *Se* passive (*ça se mange*) | 72, 79 | ✓ |
| **Causative *faire* / *laisser* + infinitive, *se faire* + infinitive** | Only in an idiom note (71) and at C1 (102) | ✗ |

### Functions and themes
Arguing, negotiating, presenting figures, reviewing, stating positions, advising and warning, registers,
idioms, francophone varieties, fast speech: matches the Inventaire's B2 list ("argumenter et défendre une
position, développer une argumentation logique, répondre à des objections, persuader") and its themes
(business, economy, social trends, politics, health, technology).

### Exam readiness (DELF B2)
Unit 83's table matches the official format (listening ~30 min, reading 1 h, writing 1 h for 250 words,
speaking 20 min + 30 min preparation). Missing: texts at exam length (longest course text 405 words),
comprehension questions in French with "true/false, justify", a 250-word argued text with feedback, and
speaking (half an hour of the exam, 25 points).

---

## 8. C1 (units 84–109)

**CEFR global scale:** understand demanding, longer texts and recognise implicit meaning; express ideas
fluently and spontaneously; use language flexibly for social, academic and professional purposes; produce
clear, well-structured, detailed text on complex subjects.

### Grammar and discourse: expected vs taught

| Expected at C1 | Where taught | Status |
| --- | --- | --- |
| *Passé simple* and *passé antérieur* (reading) | 84 | ✓ |
| Hedging: journalistic conditional, *il semblerait que* | 85 | ✓ |
| Advanced concession (*quoi que, quel que, si… que*) | 86 | ✓ |
| Stylistic inversion, *ne* explétif, *ne* alone | 87 | ✓ |
| Subjunctive in relatives and after superlatives; *imparfait du subjonctif* (recognition) | 88 | ✓ |
| Nominal style; reports and abstracts | 89 | ✓ |
| Reformulation, transitions, nuance (Inventaire C1 functions) | 90–93 | ✓ |
| Word formation; collocations | 94, 95 | ✓ |
| Implicit meaning, irony, humour | 107 | ✓ |
| Anteriority / simultaneity / posteriority; purpose, cause, consequence, hypothesis | Spread over 85–101 | ✓ |

### Themes
Economy, law, medicine and ethics, geopolitics, education and work, science, media, arts, philosophy,
French society, spoken French, idioms: wider than the Inventaire's C1 list. Explanations switch to French
with English summaries, as planned.

### Exam readiness (DALF C1)
Unit 109 states the format correctly (listening ~40 min with an ~8-minute long document heard twice,
reading 50 min on a 1,500–2,000-word text, writing 2 h 30 for a ~220-word synthesis and a ~250-word essay,
speaking 30 min after 1 h preparation). The synthesis and essay *method* is well taught (90, 91). Missing:
any text near 1,500 words (longest is 522), any long audio, any written production with feedback, and the
oral presentation.

---

## 9. C2 (units 110–129)

**CEFR global scale:** understand virtually everything; summarise information from different sources and
reconstruct arguments coherently; express yourself spontaneously, very fluently and precisely,
differentiating finer shades of meaning.

### Grammar and style: expected vs taught

| Expected at C2 | Where taught | Status |
| --- | --- | --- |
| Full literary tense system (*subjonctif imparfait / plus-que-parfait*, *conditionnel passé 2e forme*) | 110 | ✓ |
| Near-synonyms and fine nuance | 111, 112 | ✓ |
| Moving between registers | 113 | ✓ |
| Rhetoric and figures | 114 | ✓ |
| Literary and historical texts, essays | 115–119 | ✓ |
| Specialist press, science writing, institutional texts | 120–122 | ✓ |
| Regional French, wordplay, proverbs and allusions | 123–125 | ✓ |
| Trickiest grammar and confusables | 128 | ✓ |

All public-domain texts are genuine (La Fontaine, Molière, Hugo, Baudelaire, Verlaine, Rimbaud,
Apollinaire, Maupassant, Pascal, the 1789 Declaration); modern authors are pastiched, which respects the
copyright rule.

### Exam readiness (DALF C2)
Unit 129 states the two papers correctly (oral: restitution of a recording heard twice + debate, 30 min
after 1 h preparation, /50; written: a 700-word text from a ~2,000-word dossier in 3 h 30, /50). Missing: a
real dossier, a long recording to restitute, and any marking of a 700-word text. C2 is by nature a
production exam; an app can prepare it but cannot certify it (section 11).

---

## 10. The gaps, in priority order

**Content** = new or changed JSON in `content/fr/`. **App** = code. Effort: S (a day or less), M (a few
days), L (a week or more).

| # | Gap | Fix | Where | Type | Effort |
| --- | --- | --- | --- | --- | --- |
| 1 | **No exam practice at exam length.** Every exam unit explains the papers, none has a full paper | An **Exam mode** per level: timed papers built from new long readings and recordings, French questions (MCQ and true/false-justify), a writing prompt with a model answer and the official criteria as a self-check list. Start with DELF A2 (the course goal, card already in **To do**), then B1, B2, C1, C2 | New `app/exam/`, `src/utils/exam.ts`, content `content/fr/exams/*.json`, units 35, 55, 83, 109, 129 | App + content | L |
| 2 | **Listening is only ever with the text visible**, and only single words are tested | "Listen first" on every reading: the text stays hidden, play it, answer the questions, then show the text. Score the questions. Record B1–C2 with real voices (the Chirp 3 HD card, waiting on a key) | `src/components/ReadingCard.tsx`, `app/lesson/[id].tsx`, `scripts/make_audio.py` | App | M |
| 3 | **No writing beyond one typed word** | (a) "Type the sentence" from English, with the same tolerant checking as words, from A2; (b) dictation from B1 (in the **Level variations** card); (c) one free-writing task per unit from A2 with prompt, model answer and a checklist from the DELF grid, self-marked (AI marking stays optional and online, as `GOAL.md` describes) | `src/utils/exercises.ts`, `src/components/exercises/`, new `Writing` type in `src/content/types.ts` | App + content | M |
| 4 | **Common words missing or late** (*pour, chez, entre, autre, si, car, seul, homme, femme, là*) | Add a "Little words" lesson to unit 12 (A1 review: *pour, chez, avec, entre, homme, femme, autre, mais, aussi*) and unit 34 (A2 review: *si, car, sans, seul, même, là, chaque, plusieurs*), each word with a note and sentences. Then check A1–B1 lists against the top 1,000 of the Lonsdale & Le Bras frequency list | `content/fr/u12.json`, `u34.json` (new lessons) | Content | S |
| 5 | **A1–A2 grammar holes** | New lessons: **stress pronouns** (unit 6, lesson 6: *moi, toi, lui… chez moi, avec eux, c'est moi*); **pour + infinitive and chez** (unit 14, lesson 6); **the alphabet and spelling your name, filling in a form** (unit 1, lesson 6; leave unit 25 lesson 6 as a review); **si + present** (unit 27, lesson 7: *S'il pleut, on restera à la maison*); **c'est / il est** (unit 29, lesson 7, with jobs and nationalities); **tout / tous / toute / toutes** and **exclamations** (unit 33, lesson 7); a first look at **venir de / être en train de** (unit 24, lesson 7) | Units 1, 6, 14, 24, 27, 29, 33 | Content | M |
| 6 | **Reading texts too short from B2** | One long text per unit in its last lesson: B2 500–700 words, C1 one 1,200–1,800-word text every few units (start with 96, 101, 105, 109), C2 a three- or four-document dossier of ~2,000 words in 127 and 129 | Units 56–129, last lessons | Content | L |
| 7 | **Comprehension questions are English multiple choice at every level** | From B2 (unit 56) write the questions in French; add "true or false, and quote the line" questions (needs a small app change: pick the line that proves it) | Content from 56 on; `ReadingQuestion` in `src/content/types.ts`, `ReadingCard.tsx` | Content + app | M |
| 8 | **Practice shrinks as levels rise**: about 11 items whatever the level; sentence building ignores sentences over 8 words (78% of C1–C2 sentences) | Scale the run with the lesson (e.g. every gap once, 12–16 items from B2); build long sentences from phrase chunks instead of words; add a "More practice" button | `src/utils/exercises.ts`, `src/utils/text.ts` | App | M |
| 9 | **Grammar doesn't come back unless missed** | Put gaps in the flashcard deck as "rule cards" (prompt with the gap, answer and the note on the back), on the same schedule as words | `src/utils/flashcards.ts`, `src/services/flashcards.ts`, `app/flashcards/review.tsx` | App | M |
| 10 | **Causative missing at B2** | A lesson on *faire / laisser + infinitive* and *se faire + infinitive* (*faire réparer, se faire vacciner, laisser tomber*) in unit 78 (health), lesson 6 | `content/fr/u78.json` | Content | S |
| 11 | **No pronunciation work after unit 0** | Minimal-pair listening ("which did you hear: *dessus* or *dessous*?") using the IPA data; short pronunciation lessons in units 12 and 18 (A1 reviews) on *u / ou*, *é / è*, nasals, *r*, question intonation | `src/utils/exercises.ts`, `content/fr/phonetics.json`, units 12, 18 | App + content | M |
| 12 | **No DELF A1 practice** | Lesson 6 in unit 18: the four DELF A1 papers, a short mock (form, postcard, notices) | `content/fr/u18.json` | Content | S |
| 13 | **Mediation never practised** (2020 Companion Volume) | From B1, a "Pass it on" task: read a message, answer what you would tell a friend (multiple choice at first, then writing once item 3 exists). At C1–C2 it becomes the synthesis | Content in units 49, 52, 90; exercise type in `exercises.ts` | Content + app | M |
| 14 | **Phone call / voicemail comes late** (DELF A2 uses them) | A short phone lesson at A2 (unit 30, lesson 7: *allô, c'est de la part de qui, je rappelle*) | `content/fr/u30.json` | Content | S |
| 15 | **The app doesn't tell learners about the hours of outside input they need** | A "Beyond the app" card in each exam unit and on the level screen: what to listen to and read at that level (RFI *Journal en français facile* at B1, TV5Monde, podcasts), and the advice to book a tutor for speaking | Exam units; a level card in `app/unit/[id].tsx` | Content + app | S |
| 16 | B1 items taught at B2 (*pour que*, participle agreement, nominalisation, *bien que*) | Acceptable. Add one "You'll meet this soon" note in unit 47 or 48 so B1 exam texts don't surprise | `content/fr/u48.json` | Content | S |

---

## 11. What an app can't do

Being honest about the limits:

- **Speaking with a person.** Interaction (turn-taking, repair, being interrupted) and spoken production
  are half of real-world use and a quarter of every DELF/DALF score. A phone app without a server can't
  hold a free conversation or judge fluency. Speaking was also removed at the owner's request in v0.5. The
  right answer is a **tutor or exchange partner every week from B1**, as `LEVELS.md` already says; the app
  can help with optional, unscored *shadowing* (repeat after the recording and compare), which needs no
  server (see `docs/engagement.md`).
- **Marking free writing.** An offline app can check typed words and sentences, not a 250-word argument.
  Self-marking against the official criteria works for honest learners; real feedback needs a person or the
  optional online AI marking that `GOAL.md` describes.
- **Certifying a level.** Only the DELF/DALF does that. The app can make the exam feel familiar and
  measure the receptive papers; the productive papers need a person.
- **Hours of input.** The CEFR levels assume hundreds of hours of listening and reading. The app teaches
  what must be learnt; the input has to come from real French (radio, podcasts, series, books).

---

## 12. References

- Council of Europe (2001). *Common European Framework of Reference for Languages.* https://rm.coe.int/1680459f97
- Council of Europe (2020). *CEFR Companion Volume.* https://rm.coe.int/16809ea0d4
- Council of Europe. *Reference level descriptions by language.* https://www.coe.int/fr/web/lang-migrants/reference-level-descriptions-by-language-rld-
- Beacco, J.-C. et al. *Niveau A1 / A2 / B1 / B2 pour le français* (Didier, 2004–2016). Print only.
- Eaquals / CIEP (2015). *Inventaire des contenus clés aux niveaux du CECR.* https://www.eaquals.org/resources/inventaire-des-contenus-cles-aux-niveaux-du-cecr/ · PDF: https://www.eaquals.org/wp-content/uploads/Inventaire_ONLINE_full.pdf · https://france-education-international.fr/document/cecrl
- Digischool. *Grammaire du DELF A1, A2, B1 et B2 : le vrai programme.* https://www.digischool.fr/articles/fle/grammaire-delf-a1-a2-b1-b2/
- France Éducation international. *DELF tout public.* https://france-education-international.fr/diplome/delf-tout-public · A2: https://www.france-education-international.fr/diplome/delf-tout-public/niveau-a2 · B2: https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2
- France Éducation international. *DALF C1* https://www.france-education-international.fr/article/dalf-c1 · *DALF sample papers* https://france-education-international.fr/diplome/dalf/exemples-sujets · *2020 changes* https://france-education-international.fr/document/kit-evolutions-dd
- Sorbonne Université. *Descriptif du DALF C1.* https://q-lettres.dsi.sorbonne-universite.fr/sites/default/files/media/2021-02/descriptif_DALF_C1.pdf
- Milton, J. & Alexiou, T. *Vocabulary size and the CEFR.* https://www.enl.auth.gr/gala/14th/Papers/English%20papers/Milton&Alexiou.pdf
- FLELex (UCLouvain). https://cental.uclouvain.be/cefrlex/flelex/ (not yet reachable from the build machine)
- Alliance Française Brisbane, hours per level. https://www.afbrisbane.com/french-courses/our-levels/
- Course sources already gathered: [`docs/french-sources.md`](french-sources.md)
