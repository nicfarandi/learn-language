export type Release = { version: string; released: string; title: string; notes: string[] };

/** Patch notes, newest first. The first entry's version must match app.json and package.json. */
export const RELEASES: readonly Release[] = [
  {
    version: '0.48.0',
    released: '2026-12-21 16:30',
    title: 'Pass it on, and story recaps',
    notes: [
      "\"Pass it on\": in eight B1 and B2 places, read a real-life French message (a voicemail, a town notice, a neighbour's note) and choose what you would tell a friend who doesn't speak French.",
      "Stories now start with a short \"Previously\" line when they carry on from an earlier place.",
      "Fixes so the characters stay the same person: Madame Lambert runs the newspaper, and Noisette is a biology PhD student.",
    ],
  },
  {
    version: '0.47.1',
    released: '2026-12-21 15:30',
    title: 'Long texts and writing review',
    notes: [
      "A second check of the B2 long texts and every writing task from A2 to C1: model answers now only use grammar you have already learned, stay within the word count and agree with the stories.",
      "Fixes in the long texts: dates, figures and small story details now add up.",
    ],
  },
  {
    version: '0.47.0',
    released: '2026-12-21 14:30',
    title: 'C2 and exam review',
    notes: [
      "A final check of the C2 places and all six practice exams: famous poems and quotes checked word for word, dates and figures checked, and about 60 small fixes to the French and the English.",
      "The B1 and B2 practice exams now follow the new DELF format: B1 reading has a third article, and B2 has five listening documents, three reading exercises and multiple-choice questions like the real exam.",
    ],
  },
  {
    version: '0.46.0',
    released: '2026-12-21 08:20',
    title: 'Practice exams, long texts and writing',
    notes: [
      "Practice exams for every level: DELF A1, A2, B1, B2 and DALF C1, C2, timed like the real ones, from Settings or the exam places. Listening and reading are marked for you; for writing and speaking you compare with a model answer and tick the official checklist.",
      "Longer texts: a 500–700-word reading in every B2 place, long articles at C1 and four-document dossiers at C2, with questions in French and true or false questions where you show the line that proves it.",
      "A writing task with a model answer in every place from A2 on.",
      "One more try when you get an answer wrong. Gaps you know come back without options. The lessons of a place can be done in any order, and More words lessons can wait.",
      "From B2, short checks between blocks of new words. \"Short on time?\" on Today for a two-minute session. Now and then a surprise postcard with a French joke. Share your postcards and your week.",
      "Fixes in the stories: places, dates and names now agree across units.",
    ],
  },
  {
    version: '0.45.0',
    released: '2026-12-21 09:10',
    title: "Cards like Anki, a Library, and start at your level",
    notes: [
      "Cards work like Anki: each card learns its own spacing, grammar rules come back as cards too, and you can browse, suspend, reset and edit cards, study one level, see stats and undo an answer.",
      "Name the objects: see a picture and pick or type its French name. 432 more words have pictures.",
      "New exercises for higher levels: type the whole sentence, dictation with a word-by-word check, put words in order of strength, and long sentences built from phrase tiles. Runs get longer as you climb.",
      "Start at your level with a placement test, and pass a checkpoint at the end of each place to open the next one.",
      "A daily goal and practice time, a streak that allows one rest day a week, a level bar with your next exam, a warm-up, and tips for practice beyond the app.",
      "The Words tab is now the Library: words, grammar rules, phrases, readings and pictures, all searchable.",
      "Readings: listen first with the text hidden, then answer; true or false questions where you tap the line that proves it.",
    ],
  },
  {
    version: '0.44.0',
    released: '2026-12-21 09:00',
    title: "Pictures in every early lesson, and the gaps the level check found",
    notes: [
      "Every lesson in A1 and A2 now has a picture of its idea: a table, timeline, scale or chart (144 new ones).",
      "12 new A1–A2 lessons that a check against the official French levels found missing: the alphabet and forms, me/toi/lui, little words, a pronunciation review, pour and chez, DELF A1 practice, venir de, si + present, c'est or il est, phone calls, tout, and more little words. All recorded.",
      "Getting things done for you (faire réparer, se faire couper les cheveux) in unit 78.",
      "Reading questions are now in French from B2.",
    ],
  },
  {
    version: '0.43.0',
    released: '2026-12-21 07:30',
    title: "C2 complete: the whole course",
    notes: [
      "The last four units: speaking without notes, writing like a professional, a full review of grammar, confusing words and spelling traps, and a DALF C2 practice unit.",
      "Minou tells the final story: a summer evening in Vallonsec with every friend from the course.",
      "The course now runs from your first bonjour to the DALF C2.",
    ],
  },
  {
    version: '0.42.0',
    released: '2026-12-21 07:20',
    title: "C2: units 123–125",
    notes: [
      "French around the world in depth, wordplay and humour, and proverbs and cultural allusions.",
      "Chat with Hugo's Montréal flatmate, laugh at a sketch in Basile's bakery, and read Ronsard's Mignonne, allons voir si la rose.",
    ],
  },
  {
    version: '0.41.0',
    released: '2026-12-21 07:10',
    title: "C2: units 120–122",
    notes: [
      "Science writing, economics and editorials, and law and institutions.",
      "Read a popular-science article on the bacteria myth, an editorial on trade, and the first articles of the 1789 Declaration.",
    ],
  },
  {
    version: '0.40.0',
    released: '2026-12-21 07:00',
    title: "C2: units 117–119",
    notes: [
      "Literature of the 20th century, history through its texts, and the great French essayists.",
      "Read Apollinaire's Le Pont Mirabeau, the first verse of La Marseillaise, and Pascal's thinking reed.",
    ],
  },
  {
    version: '0.39.0',
    released: '2026-12-21 06:50',
    title: "C2: units 114–116",
    notes: [
      "Rhetoric, and French literature from Molière to Zola.",
      "Analyse Capucine's speech, read Molière's prose lesson from Le Bourgeois gentilhomme, La Cigale et la Fourmi and Baudelaire's L'Albatros.",
    ],
  },
  {
    version: '0.38.0',
    released: '2026-12-21 06:40',
    title: "C2: units 111–113",
    notes: [
      "Fine synonyms for looking, speaking, walking and thinking; shades of meaning from understatement to hyperbole; rewriting one text in four registers.",
      "Read Rimbaud's Ma Bohème, Plume's concert review, and Minou's market theft told four ways.",
    ],
  },
  {
    version: '0.37.0',
    released: '2026-12-21 06:30',
    title: "C1 complete, C2 begins: units 108–110",
    notes: [
      "C1 is complete with more idioms and a full DALF C1 practice unit: listening, reading, synthesis, essay and presentation.",
      "C2 begins with every tense, including the imperfect and pluperfect subjunctive. From here the rules are explained in French.",
      "Sing Auprès de ma blonde and read the end of Maupassant's La Parure.",
      "Many small fixes in the C1 units.",
    ],
  },
  {
    version: '0.36.0',
    released: '2026-12-21 05:10',
    title: "C1: units 105–107",
    notes: [
      "French society today, spoken French and verlan, and humour and implicit meaning.",
      "Attend a citizenship ceremony, listen to teenagers at the médiathèque, and read an original comic story about a mystery inspector.",
    ],
  },
  {
    version: '0.35.0',
    released: '2026-12-21 05:00',
    title: "C1: units 102–104",
    notes: [
      "Media and information, arts and heritage, and philosophy and ideas.",
      "Learn to spot fake news, meet the Impressionists, and read the end of Voltaire's Candide.",
    ],
  },
  {
    version: '0.34.0',
    released: '2026-12-21 04:50',
    title: "C1: units 99–101",
    notes: [
      "Politics and geopolitics, education and work, and science and the environment.",
      "Read an editorial on international cooperation, Léa's performance review, and Baudelaire's L'Invitation au voyage.",
    ],
  },
  {
    version: '0.33.0',
    released: '2026-12-21 04:40',
    title: "C1: units 96–98",
    notes: [
      "The economy and finance, law and justice, and medicine and ethics.",
      "Read how inflation works, sit in on a court hearing, and weigh both sides of the end-of-life debate.",
    ],
  },
  {
    version: '0.32.0',
    released: '2026-12-21 04:30',
    title: "C1: units 93–95",
    notes: [
      "Debating, building words from prefixes, suffixes and roots, and natural word pairs (collocations).",
      "Follow a heated town-council meeting, find out how French words are born, and read a sports report packed with collocations.",
    ],
  },
  {
    version: '0.31.0',
    released: '2026-12-21 04:20',
    title: "C1: units 90–92",
    notes: [
      "Summarising several documents, the argued essay, and giving a presentation, the skills the DALF C1 tests.",
      "Read a model synthesis, an essay on school marks, and Capucine presenting a shared-garden project.",
    ],
  },
  {
    version: '0.30.0',
    released: '2026-12-21 04:10',
    title: "C1: units 87–89",
    notes: [
      "Inversion and style, the subtle subjunctive (including the imparfait du subjonctif), and writing with nouns.",
      "Read Victor Hugo's 1849 speech against poverty, a letter from 1890, and a report summary.",
    ],
  },
  {
    version: '0.29.0',
    released: '2026-12-21 04:00',
    title: "C1 begins: units 84–86",
    notes: [
      "C1 starts. Rules are now explained in simple French, with a short English summary.",
      "The literary past (passé simple), hedging the news, and quoi que, quel que, si… que.",
      "Read La Fontaine's Le Corbeau et le Renard, Verlaine's Chanson d'automne, and a news story about a rumour in Vallonsec.",
      "Many small fixes in the B2 units, and an updated DELF B2 format.",
    ],
  },
  {
    version: '0.28.0',
    released: '2026-12-21 03:00',
    title: "B2 complete: units 80–83",
    notes: [
      "The last four B2 units: understanding fast everyday speech, formal letters and essays, more idioms and proverbs, and a full DELF B2 practice unit.",
      "Sing the traditional Plaisir d'amour, read Basile's complaint letter, and listen in on two friends chatting at the café.",
    ],
  },
  {
    version: '0.27.0',
    released: '2026-12-21 02:50',
    title: "B2: units 77–79",
    notes: [
      "Politics and citizenship, health and lifestyle, and the French-speaking world.",
      "How France votes, Basile at the doctor's, and French from Québec to Senegal, with a chart of speakers by region.",
    ],
  },
  {
    version: '0.26.0',
    released: '2026-12-21 02:40',
    title: "B2: units 74–76",
    notes: [
      "Science and technology, society (school, equality, housing, cities), and culture.",
      "An article on artificial intelligence, housing in Paris, the Nouvelle Vague, and an original song about the cinema.",
    ],
  },
  {
    version: '0.25.0',
    released: '2026-12-21 02:30',
    title: "B2: units 71–73",
    notes: [
      "Idioms about the body, food, animals and money, and where they come from; the environment; work and the economy.",
      "A day full of idioms told by Minou, France's electricity mix in a chart, and Léa negotiating her salary.",
    ],
  },
  {
    version: '0.24.0',
    released: '2026-12-21 02:20',
    title: "B2: units 68–70",
    notes: [
      "Concession (bien que, avoir beau, malgré), building an argument, and registers from formal to familiar.",
      "Read Victor Hugo's Demain, dès l'aube, a model essay on mass tourism, and the same story told three ways.",
    ],
  },
  {
    version: '0.23.0',
    released: '2026-12-21 02:10',
    title: "B2: units 65–67",
    notes: [
      "The present participle, nouns made from verbs, and conditions (au cas où, à condition que, pourvu que).",
      "Read job ads, the front page of the local paper, and visit a flat to rent with Noisette.",
    ],
  },
  {
    version: '0.22.0',
    released: '2026-12-21 02:00',
    title: "B2: units 62–64",
    notes: [
      "Lequel, auquel and duquel; past participle agreement; highlighting with c'est… qui and ce qui…, c'est.",
      "Read a company profile of a family bike shop, a formal letter about the festival, and a TV debate on a new hypermarket.",
    ],
  },
  {
    version: '0.21.0',
    released: '2026-12-21 01:50',
    title: "B2: units 59–61",
    notes: [
      "Pour que, avant que and à moins que; the past subjunctive; reported speech with tense shifts.",
      "Organise Vallonsec's festival with the committee, throw Basile a surprise party, and follow a witness when the takings go missing.",
    ],
  },
  {
    version: '0.20.0',
    released: '2026-12-21 01:40',
    title: "B2 begins: units 56–58",
    notes: [
      "B2 starts: telling a life story with every past tense, regrets with the past conditional, and the futur antérieur.",
      "Read the life of Marie Curie, a poem written for the course, Si j'avais su, and help plan Plume and Théo's wedding.",
    ],
  },
  {
    version: '0.19.0',
    released: '2026-12-21 01:30',
    title: "B1 complete, and 300 more A2 words",
    notes: [
      "The last four B1 units: giving and justifying opinions on media and society, formal emails and job applications, health, travel problems and consumer rights, and a full DELF B1 practice unit.",
      "A second More words lesson in units 19 to 34: about 315 new everyday A2 words, all recorded. A1–A2 now teaches about 1,800 words, as planned.",
      "Read a forum debate, Plume's cover letter, sing Le temps des cerises and learn about the Paris Commune.",
      "Fixes: three gaps that had two right answers, a few story contradictions, and the pronunciation of e-mail.",
    ],
  },
  {
    version: '0.18.0',
    released: '2026-12-21 09:00',
    title: 'B1: units 48–51',
    notes: [
      'Four more B1 units: contrast (pourtant, alors que, même si), reported speech, the passive, and formal questions with lequel.',
      'Should Léa and Hugo move to the countryside? Take a phone message for Léa, read about the French inventions that changed the world, and register at the town hall with Hugo.',
      'New pictures: contrast scales and tables, a timeline of French inventions, the steps of a procedure at the town hall, and charts.',
    ],
  },
  {
    version: '0.17.0',
    released: '2026-12-21 07:00',
    title: 'B1: units 44–47',
    notes: [
      'Four more B1 units: dont and où, two pronouns together (je te la prête), the gérondif and adverbs, and cause and result.',
      'Go back with Hugo to the town where he grew up, borrow Basile’s car for the weekend, bake Basile’s apple tart from his own recipe, and read the news on the day of the transport strike.',
      'New pictures: relative pronoun and pronoun-order tables, adverb tables, a recipe timeline, cause-and-consequence timelines and charts.',
    ],
  },
  {
    version: '0.16.0',
    released: '2026-12-21 05:00',
    title: 'B1: units 40–43',
    notes: [
      'Four more B1 units: the conditional (“If I could…”), the subjunctive (“It’s necessary that…”), feelings and doubt, and “this one, mine”.',
      'Sing the original song “Si j’avais des ailes”, read Verlaine’s famous poem “Il pleure dans mon cœur”, set the house rules of Léa, Hugo and Capucine’s shared flat, and choose a phone with Capucine.',
      'New pictures: conditional and subjunctive tables, polite-to-direct and sure-to-doubtful scales, and a chart comparing two (made-up) phones.',
    ],
  },
  {
    version: '0.15.0',
    released: '2026-12-21 03:00',
    title: 'B1 begins: units 36–39',
    notes: [
      'Four new units start level B1: telling a story well (venir de, en train de, sur le point de), the past before the past (plus-que-parfait), time words (depuis, il y a, pendant, dans) and every kind of “not”.',
      'Each B1 unit has five lessons of 12 new words, plus stories and dialogues: Hugo’s lost keys, Grandpa Louis’s love letter, Hugo’s job interview, and the day the whole town lost its phones.',
      'B1 lessons use the phone’s French voice for now; A1–A2 keep their recorded voice.',
    ],
  },
  {
    version: '0.14.0',
    released: '2026-12-21 01:00',
    title: 'More words, units 31–34: A1–A2 complete',
    notes: [
      'Units 31 to 34 each get a new fifth lesson: describing people and places, holidays and celebrations, films and books, and the news.',
      'Visit Léa’s grandmother’s house in the country, sing À la claire fontaine, argue about a film with Léa and Hugo, and read the news story about Basile’s prize-winning baguette.',
      'That finishes the extra word lessons: A1 and A2 now teach about 1,500 words, up from about 900, every one recorded.',
    ],
  },
  {
    version: '0.13.0',
    released: '2026-12-21 00:00',
    title: 'More words, units 25–30',
    notes: [
      'Units 25 to 30 each get a new fifth lesson: gifts and favours, groceries, plans and the future, town or country, work and technology, and the doctor.',
      'Choose a present for Léa with Hugo, sing “Au marché, j’en prends”, hear Olive read everyone’s future in the stars, weigh up Paris against the countryside, read Hugo’s first work email and visit Dr Olive.',
      'New pictures: le, la, lui or leur, questions answered with en, past–now–future, rents in Paris and in the country, how to write an email, and how strong a piece of advice is.',
    ],
  },
  {
    version: '0.12.0',
    released: '2026-12-20 23:00',
    title: 'More words, units 19–24',
    notes: [
      'Units 19 to 24 each get a new fifth lesson: verbs of change and the market, weekend outings, coming and going, story words, childhood and school, and breaks and mishaps.',
      'Read Léa’s postcard from Lyon, a trip back from Bordeaux, Minou’s strange evening (who is making that noise?) and Plume’s very bad Saturday, and sing Au clair de la lune.',
      'New pictures: the “être house” of verbs that use être in the past, a weekend timeline, then and now, and a timeline that shows when to use the imparfait and when the passé composé.',
    ],
  },
  {
    version: '0.11.0',
    released: '2026-12-20 22:00',
    title: 'More words, units 13–18',
    notes: [
      'Units 13 to 18 each get a new fifth lesson: money and the bank, making plans, fabric and fit, travel things, feelings and health, and getting ready in the morning.',
      'Dance to Sur le pont d’Avignon, take money out with Olive at the bank, text Hugo about Saturday, return a jumper at Capucine’s shop, nurse Minou’s cold and live through Hugo’s crazy Monday.',
      'New pictures: what everyday things cost, plans for Saturday, a size scale, a train journey, a how-I-feel scale and Léa’s day.',
    ],
  },
  {
    version: '0.10.0',
    released: '2026-12-20 21:00',
    title: 'More words, units 7–12',
    notes: [
      'Units 7 to 12 each get a new fifth lesson: everyday verbs, seasons and time, the town, furniture and chores, nature, and eating out.',
      'Sing along to Frère Jacques, read two little poems about the seasons and a sunny day, help Plume find the town hall, move in with Hugo and order lunch from Noisette.',
      'New pictures: a day from morning to night, the four seasons, where to buy what, a weather scale from very cold to very hot, and a restaurant menu.',
    ],
  },
  {
    version: '0.9.0',
    released: '2026-12-20 20:00',
    title: 'More words, units 1–6',
    notes: [
      'Units 1 to 6 each get a new fifth lesson with about 15 more everyday words: goodbyes and good wishes, jobs, classroom things, fruit and meals, shop quantities, and the wider family and pets.',
      'Each new lesson has something to read or sing: a chat on the stairs, a job chat, Léa’s school bag, the market song, a morning at Basile’s stall, Hugo’s family album. Plus tables and a chart.',
      'If you are further on, “Continue” takes you back to these new lessons first; everything you have done stays open.',
      '“Listen” on a story or song now plays it line by line in the recorded voice.',
    ],
  },
  {
    version: '0.8.0',
    released: '2026-12-20 19:00',
    title: 'Stories, songs and pictures',
    notes: [
      'Lessons can now hold more than drills: stories, dialogues, poems, songs, letters, articles and culture notes. Tap any line to hear it, hold it to hear it slowly; the English stays hidden until you ask for it, and a few questions at the end check you understood.',
      'New "Picture it" cards show an idea as a timeline, a table, a scale or a chart.',
      'Each lesson in a unit shows what it holds, for example "Song · Picture it".',
      'Lessons you have finished stay open even when new lessons are added before them.',
    ],
  },
  {
    version: '0.7.0',
    released: '2026-12-20 18:00',
    title: 'Flashcards',
    notes: [
      'New Cards tab: every word from the lessons you finish becomes a flashcard. See one side, try to remember the other, flip, then tap Again, Hard, Good or Easy.',
      'Memory levels: each card climbs from Level 1 to Level 5, then long-term memory. Reviews come back after 1, 3, 7, 16 and 35 days, then every few months. Forget one and it starts over.',
      'Choose how many new cards a day (0 to 30) and which side shows first: French, English or a mix.',
      'Add your own cards for words you meet outside the course.',
    ],
  },
  {
    version: '0.6.0',
    released: '2026-12-20 12:00',
    title: 'The whole course',
    notes: [
      'All 36 units are here: Stage 2 (complete A1), Stage 3 (A2: the past tenses, the future, pronouns, comparing, opinions) and Stage 4 (DELF A2 exam skills). Almost 900 words and 144 lessons.',
      'Phonetic symbols (IPA) under every French word and sentence: on word cards, under each answer in listening questions, in feedback and in the Words tab.',
      'Every new word has its own picture, and every new line is recorded.',
      'Two new neighbours: Capucine the rabbit at the clothes shop and Olive the owl at the bank and the doctor’s. 23 new places to visit in town.',
    ],
  },
  {
    version: '0.5.0',
    released: '2026-12-20 01:00',
    title: 'Pictures for words, listening switch',
    notes: [
      'Every word card now shows a picture of the word, drawn in the colours of its place. Numbers show the numeral, colours a swatch, days and months a little calendar.',
      'The Words tab shows each word’s picture too.',
      'Listening switch: tap the headphones on Today (or use Settings) when you can’t use sound. No listening questions and nothing plays by itself; you can still tap any speaker.',
      'On a listening question, “Can’t listen now” turns listening off and skips the rest.',
      'Speaking practice is gone, and the app no longer asks for the microphone.',
    ],
  },
  {
    version: '0.4.0',
    released: '2026-12-19 23:00',
    title: 'Promenade',
    notes: [
      'A new look: learn French on a stroll through a little town with Minou the kitten. Softer colours, rounder letters.',
      'Each unit is now a place, with a neighbour: Noisette at the café, Basile at the bakery, Plume at the station.',
      'Today shows one Continue card, a 5-minute goal ring and a quick review of words you missed.',
      'New words come one at a time on their own card, with le / la / les colour-coded.',
      'Say it out loud: one line per lesson to say to a neighbour. Words turn green as the phone hears them. Skip any time, or turn it off in Settings.',
      'Finish a lesson to stamp the place’s postcard; collect all four stamps to complete it.',
      'New tabs: Words (everything you’ve learnt, tap to hear) and Minou (your days, minutes and postcards).',
    ],
  },
  {
    version: '0.3.0',
    released: '2026-12-19 20:00',
    title: 'A brighter look, real voices',
    notes: [
      'Meet Coco, a little French rooster who cheers you on, and friends Léa and Hugo, who say the sentences.',
      'Home is now a winding path: tap a lesson to see what it teaches, then start. Unit banners show what you’ll be able to do.',
      'Every French word and sentence now has a natural recorded voice, the same on every phone. Hold a speaker, or tap the turtle, to hear it slowly.',
      'Choose an answer, then press Check: you can change your mind first. Right and wrong answers slide up with the spoken answer and the rule.',
      'Chunky buttons, animations, chimes and a light vibration (both can be turned off in Settings).',
      'Earn XP for each lesson and keep a day streak. Lessons end with your XP, accuracy and time.',
      'Leaving a lesson halfway now asks first.',
    ],
  },
  {
    version: '0.2.0',
    released: '2026-11-27 19:00',
    title: 'All of Stage 1',
    notes: [
      'Units 4–12: food and drink, numbers, family, everyday verbs, time and days, places, home, weather and free time, and real-life scenes to put it together. 52 lessons in total.',
      'Full screen: the phone’s top and bottom bars are hidden. Swipe from the edge to show them.',
      'A "type it" question never asks you to type a pattern with a blank in it.',
    ],
  },
  {
    version: '0.1.0',
    released: '2026-11-27 16:00',
    title: 'First build',
    notes: [
      'Units 0–3: the sounds of French, hello, who I am (être), things and articles.',
      'Each lesson starts with Learn cards: new words with audio and the rule explained.',
      'Exercises: pick the meaning, match pairs, listen and pick, fill the gap, build the sentence, type it.',
      'Every answer explains why, and each lesson ends with your score and your mistakes.',
      'Progress is saved on the phone. Lessons unlock in order.',
      'Audio uses the phone’s French voice for now; recorded voices come later.',
    ],
  },
];

export const CURRENT_RELEASE = RELEASES[0];
