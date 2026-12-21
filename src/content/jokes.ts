/**
 * Little French jokes ("blagues"), sent now and then on a neighbour's postcard at the end of a lesson (see
 * `surpriseFor` in src/utils/surprise.ts). Each has its English and why it is funny, since most are wordplay.
 * Classic playground jokes, retold for the course.
 */
export type Joke = { fr: string; en: string; why: string };

export const JOKES: readonly Joke[] = [
  {
    fr: 'Quel est le comble pour un boulanger ? C’est d’être dans le pétrin !',
    en: 'What’s the worst thing that can happen to a baker? Being in the kneading trough!',
    why: 'Le pétrin is the trough bakers knead dough in, and être dans le pétrin means to be in a fix.',
  },
  {
    fr: 'Quel est le comble pour un électricien ? C’est de ne pas être au courant !',
    en: 'What’s the worst thing for an electrician? Not being in the current!',
    why: 'Le courant is an electric current, and être au courant means to know what’s going on.',
  },
  {
    fr: 'Quel est le comble pour un jardinier ? C’est de raconter des salades !',
    en: 'What’s the worst thing for a gardener? Telling salads!',
    why: 'Raconter des salades, to tell salads, means to tell tall stories.',
  },
  {
    fr: 'Pourquoi les plongeurs plongent-ils toujours en arrière ? Parce que sinon, ils tombent dans le bateau !',
    en: 'Why do divers always dive backwards? Because otherwise they’d fall into the boat!',
    why: 'No wordplay this time: just picture it.',
  },
  {
    fr: 'Que dit le zéro au huit ? « Jolie ceinture ! »',
    en: 'What does zero say to eight? “Nice belt!”',
    why: 'Look at the shape of an 8.',
  },
  {
    fr: 'Comment appelle-t-on un chat tombé dans un pot de peinture le jour de Noël ? Un chat-peint de Noël !',
    en: 'What do you call a cat that fell into a pot of paint on Christmas Day? A painted Christmas cat!',
    why: 'Chat peint, a painted cat, sounds just like sapin: un sapin de Noël is a Christmas tree.',
  },
  {
    fr: 'Pourquoi les poissons n’aiment-ils pas jouer au tennis ? Parce qu’ils ont peur du filet !',
    en: 'Why don’t fish like playing tennis? Because they’re scared of the net!',
    why: 'Un filet is both a tennis net and a fishing net.',
  },
  {
    fr: 'Que dit un oignon quand il se cogne ? Aïe !',
    en: 'What does an onion say when it bumps into something? Ouch!',
    why: 'Aïe, ouch, sounds just like ail, garlic: the onion’s cousin.',
  },
  {
    fr: 'Que fait une vache quand elle ferme les yeux ? Du lait concentré !',
    en: 'What does a cow make when she closes her eyes? Condensed milk!',
    why: 'Du lait concentré is condensed milk, and concentré also means focused.',
  },
  {
    fr: 'Quel animal a le plus de dents ? La petite souris !',
    en: 'Which animal has the most teeth? The little mouse!',
    why: 'In France it isn’t a fairy but la petite souris, a little mouse, who collects children’s lost teeth.',
  },
];
