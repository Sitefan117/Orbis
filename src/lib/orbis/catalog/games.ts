/** Catalogue d’affichage de l’arcade ; les règles de chaque jeu restent dans son propre dossier. */
import type { CatalogStatus } from './status';
import type { CatalogDates } from './order';

export type WorldId =
  | 'dactylographie'
  | 'livrets'
  | 'geometrie'
  | 'calculs'
  | 'numeria'
  | 'pcp'
  | 'mesurovia'
  | 'conju_lab'
  | 'race'
  | 'shift'
  | 'mathhunt'
  | 'fractionstower2'
  | 'grammaire_lab'
  | 'musee_vocabulaire'
  | 'bazar'
  | 'english_lab'
  | 'bureau_algebre'
  | 'deutsch_werkstatt'
  | 'maree_x';

export type WorldSubject =
  | 'MATHS'
  | 'FRANÇAIS'
  | 'ANGLAIS'
  | 'ALLEMAND'
  | 'SCIENCES'
  | 'ÉDUCATION NUMÉRIQUE'
  | 'AUTRES'
  | 'À CLASSER';

export type GameStatus = CatalogStatus;

export interface World extends CatalogDates {
  id: WorldId;
  title: string;
  subtitle: string;
  route: string;
  /** Image facultative : les jeux sans illustration gardent leur tuile de fond. */
  image?: string;
  /** Conservé pour compatibilité avec d'éventuels usages existants. */
  emoji: string;
  color: string;
  /** Matière affichée et utilisée par les filtres de l'Arcade. */
  subject: WorldSubject;
  /** Statut affiché sur la carte. */
  status: GameStatus;
}

// Les pages d’accueil s’appuient sur ces fiches pour afficher les tuiles et leurs routes.
export const worlds: World[] = [
  {
    id: 'dactylographie',
    image: 'dactylographie.jpg',
    title: 'Académie de dactylographie',
    subtitle: 'Apprends à taper sur le clavier suisse romand.',
    route: '/dactylographie', emoji: '⌨️', color: 'blue',
    subject: 'ÉDUCATION NUMÉRIQUE', status: 'prototype'
  },
  {
    id: 'maree_x', releaseDate: '2026-12-14', image: 'maree-x.jpg',
    title: 'Marée X', subtitle: 'Un remorqueur, des cargaisons et seize escales pour apprendre l’algèbre.',
    route: '/maree-x', emoji: '⚓', color: 'teal', subject: 'MATHS', status: 'prototype'
  },
  {
    id: 'bureau_algebre',
    releaseDate: '2026-12-10',
    image: 'bureau-algebre.jpg',
    title: 'Le Bureau des objets introuvables',
    subtitle: 'Mène une enquête en seize salles pour apprendre l’algèbre.',
    route: '/jeux/bureau-algebre/index.html',
    emoji: '🔎',
    color: 'amber',
    subject: 'MATHS',
    status: 'prototype'
  },
  {
    id: 'race',
    releaseDate: '2026-09-17',
    updatedDate: '2026-11-20',
    image: 'race.png',
    title: 'Racer',
    subtitle: 'Arriveras-tu à franchir la ligne d’arrivée ?',
    route: '/race',
    emoji: '🏎️',
    color: 'blue',
    subject: 'MATHS',
    status: 'available'
  },
  {
    id: 'livrets',
    releaseDate: '2026-07-08',
    updatedDate: '2026-11-13',
    image: 'livrets.png',
    title: "L'Atelier des Livrets",
    subtitle: 'Défis de tables de multiplication.',
    route: '/livrets',
    emoji: '✖️',
    color: 'indigo',
    subject: 'MATHS',
    status: 'available'
  },
  {
    id: 'geometrie',
    releaseDate: '2026-07-08',
    updatedDate: '2026-11-17',
    image: 'geometrie.png',
    title: 'Nexus - Le Défi des Formes',
    subtitle: 'Connais-tu tes figures et solides sur le bout des doigts ?',
    route: '/geometrie',
    emoji: '📐',
    color: 'emerald',
    subject: 'MATHS',
    status: 'development'
  },
  {
    id: 'calculs',
    releaseDate: '2026-07-08',
    updatedDate: '2026-11-23',
    image: 'calculs.png',
    title: 'Le Calcul Décimal',
    subtitle: 'Les nombres à virgule ont-ils encore des secrets pour toi ?',
    route: '/calculs',
    emoji: '🔢',
    color: 'rose',
    subject: 'MATHS',
    status: 'available'
  },
  {
    id: 'numeria',
    releaseDate: '2026-07-08',
    updatedDate: '2026-11-23',
    image: 'numeria.png',
    title: 'Les Royaumes de Numéria',
    subtitle: 'Arriveras-tu à maîtriser les nombres aussi grands que les millions ?',
    route: '/numeria',
    emoji: '📜',
    color: 'purple',
    subject: 'MATHS',
    status: 'development'
  },
  {
    id: 'pcp',
    releaseDate: '2026-07-08',
    updatedDate: '2026-11-13',
    image: 'pcp.png',
    title: 'Espace PCP / Orientation',
    subtitle: 'Prêt à voir dans ton avenir ?',
    route: '/pcp',
    emoji: '💼',
    color: 'amber',
    subject: 'AUTRES',
    status: 'prototype'
  },
  {
    id: 'mesurovia',
    image: 'mesurovia.jpg',
    releaseDate: '2026-07-22',
    updatedDate: '2026-11-23',
    title: 'Mesurovia',
    subtitle: 'Les nombres ont différents noms, arriveras-tu à les décoder ?',
    route: '/mesurovia',
    emoji: '🔄',
    color: 'blue',
    subject: 'MATHS',
    status: 'development'
  },
  {
    id: 'conju_lab',
    releaseDate: '2026-09-17',
    updatedDate: '2026-11-13',
    image: 'conju_fighter.png',
    title: 'ConjuFighter',
    subtitle: 'Enchaîne les bonnes réponses et bats le boss des verbes !',
    route: '/conju_lab',
    emoji: '🔄',
    color: 'blue',
    subject: 'FRANÇAIS',
    status: 'available'
  },
  {
    id: 'bazar',
    releaseDate: '2026-11-20',
    updatedDate: '2026-11-20',
    image: 'bazar.svg',
    title: 'Le Bazar',
    subtitle: 'Neuf échoppes pour jouer avec le français.',
    route: '/bazar',
    emoji: '🎪',
    color: 'rose',
    subject: 'FRANÇAIS',
    status: 'prototype'
  },
  {
    id: 'grammaire_lab',
    releaseDate: '2026-10-30',
    updatedDate: '2026-11-13',
    image: 'grammaire_lab.svg',
    title: 'L’Atelier des phrases',
    subtitle: 'Construis des phrases qui tiennent debout !',
    route: '/grammaire_lab',
    emoji: '🧱',
    color: 'emerald',
    subject: 'FRANÇAIS',
    status: 'available'
  },
  {
    id: 'musee_vocabulaire',
    releaseDate: '2026-11-11',
    updatedDate: '2026-11-20',
    image: 'musee_vocabulaire.png',
    title: 'Le musée des mots',
    subtitle: 'Observe, associe et reconstruis les mots de l’école.',
    route: '/musee_vocabulaire',
    emoji: '🏛️',
    color: 'amber',
    subject: 'FRANÇAIS',
    status: 'prototype'
  },
  {
    id: 'english_lab',
    releaseDate: '2026-11-18',
    updatedDate: '2026-11-25',
    image: 'english_lab.png',
    title: 'English Lab',
    subtitle: 'Teste les mots et les phrases dans un laboratoire de langue.',
    route: '/english_lab',
    emoji: '🧪',
    color: 'blue',
    subject: 'ANGLAIS',
    status: 'prototype'
  },
  {
    id: 'deutsch_werkstatt',
    image: 'deutsch-werkstatt.jpg',
    title: 'Deutsch Werkstatt',
    subtitle: 'Vokabeln üben, wiederholen und sicher anwenden.',
    route: '/deutsch-werkstatt',
    emoji: '🏭',
    color: 'amber',
    subject: 'ALLEMAND',
    status: 'available'
  },
  {
    id: 'shift',
    image: 'shift.jpg',
    releaseDate: '2026-09-17',
    updatedDate: '2026-11-23',
    title: 'Shift',
    subtitle: 'Arriveras-tu maîtriser petits et grands nombres ?',
    route: '/shift',
    emoji: '🎮',
    color: 'green',
    subject: 'MATHS',
    status: 'available'
  },
  {
    id: 'fractionstower2',
    releaseDate: '2026-10-06',
    updatedDate: '2026-11-17',
    image: 'fractionstower2.png',
    title: 'Fractions Tower',
    subtitle: 'Vaincras-tu la tour ?',
    route: '/fractionstower2',
    emoji: '🎮',
    color: 'green',
    subject: 'MATHS',
    status: 'available'
  },
  {
    id: 'mathhunt',
    releaseDate: '2026-09-23',
    updatedDate: '2026-11-13',
    image: 'mathhunt.png',
    title: 'Math Hunt',
    subtitle: 'Chasse aux canards !',
    route: '/mathhunt',
    emoji: '🔍',
    color: 'yellow',
    subject: 'MATHS',
    status: 'available'
  }
];

export const worldLabels: Record<WorldId, string> = {
  dactylographie: 'Académie de dactylographie',
  livrets: "L'Atelier des Livrets",
  geometrie: 'Le Défi des Formes',
  calculs: 'Le Calcul Décimal',
  numeria: 'Les Royaumes de Numéria',
  pcp: 'Espace PCP / Orientation',
  mesurovia: 'Mesurovia',
  conju_lab: 'conju_lab',
  race: 'race',
  shift: 'shift',
  mathhunt: 'mathhunt',
  fractionstower2: 'Tour des Fractions 2',
  grammaire_lab: 'L’Atelier des phrases',
  musee_vocabulaire: 'Le musée des mots',
  bazar: 'Le Bazar',
  english_lab: 'English Lab',
  maree_x: 'Marée X',
  bureau_algebre: 'Le Bureau des objets introuvables',
  deutsch_werkstatt: 'Deutsch Werkstatt'
};
