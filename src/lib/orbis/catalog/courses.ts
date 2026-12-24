/** Catalogue éditorial des cours ; les adresses physiques restent centralisées dans course-paths.ts. */
import { coursePaths } from './course-paths';
import type { CourseDomain, CourseSubject } from './course-subjects';
import type { CatalogStatus } from './status';
import type { CatalogDates } from './order';

export interface CourseEntry extends CatalogDates {
  id: string;
  title: string;
  subject: CourseSubject;
  domain: CourseDomain;
  status: CatalogStatus;
  image?: string;        // Nom du fichier sous static/images/courses/
  description: string;
  level: string;         // ex: "8H", "9H", "10H"
  startingGrade: 7 | 8 | 9; // Degré conseillé pour commencer avec le public actuel.
  grades?: { from?: number; to: number }; // Degrés HarmoS inclusifs. Borne basse facultative si seul le maximum est indiqué.
  duration?: string;     // ex: "15 min"
  isInteractive: boolean;
  href: string;          // Chemin vers le fichier HTML/Svelte autonome
  gameLink?: {
    title: string;
    route: string;
  };
}

// Chaque entrée donne le titre, la matière, le chemin publié et, si utile, le jeu associé.
export const courses: CourseEntry[] = [
  {
    id: 'atelier-espace',
    releaseDate: '2026-12-24',
    grades: { from: 6, to: 9 },
    title: 'Atelier Espace — géométrie par thèmes',
    subject: 'Mathématiques', domain: 'Géométrie', status: 'prototype',
    image: 'geometrie.jpg',
    description: 'Huit dossiers : théorie, questions, constructions et corrigés à consulter en ligne ou imprimer.',
    level: 'Par thèmes · cycle 2 et prolongements', startingGrade: 7,
    duration: 'À ton rythme', isInteractive: true, href: coursePaths.geometry.workshop,
    gameLink: { title: 'Jouer à Nexus', route: '/geometrie' }
  },
  {
    id: 'grammatelier',
    image: 'grammatelier.jpg',
    releaseDate: '2026-12-16',
    grades: { from: 7, to: 9 },
    title: 'Gramm’Atelier',
    subject: 'Français', domain: 'Grammaire', status: 'prototype',
    description: 'Deux thèmes et trois compétences : séances en ligne, fiches et corrigés de grammaire.',
    level: 'Prototype · compétences', startingGrade: 7, duration: 'À ton rythme',
    isInteractive: true, href: coursePaths.french.grammarWorkshop
  },

  {
    id: 'calcul-mental-atelier',
    releaseDate: '2026-11-04',
    updatedDate: '2026-11-30',
    grades: { from: 7, to: 8 },
    title: 'Calcul mental — mon atelier',
    subject: 'Mathématiques',
    domain: 'Calcul mental',
    status: 'available',
    image: 'calcul-mental.jpg',
    description: '52 compétences au choix : aide-mémoire, fiches imprimables et entraînement en ligne. Séries de 10, 20 ou 30 calculs avec indices et corrections expliquées.',
    level: 'Progressif · cycle 2',
    startingGrade: 7,
    duration: 'À ton rythme',
    isInteractive: true,
    href: coursePaths.mentalMath.workshop
  },
  {
    id: 'atelier-des-phrases',
    releaseDate: '2026-10-30',
    updatedDate: '2026-11-06',
    grades: { from: 2, to: 8 },
    title: 'Grammaire — construire une phrase',
    subject: 'Français',
    domain: 'Grammaire',
    status: 'prototype',
    image: 'grammaire.jpg',
    description: 'Un parcours Lego et Tetris en 14 niveaux : phrase, groupes, compléments, transformations et accords jusqu’à la 8H.',
    level: '2H–8H',
    startingGrade: 7,
    duration: '14 niveaux',
    isInteractive: true,
    href: coursePaths.french.grammar,
    gameLink: { title: 'Jouer à l’Atelier des phrases', route: '/grammaire_lab' }
  },
  {
    id: 'mathracer-calcul-mental',
    releaseDate: '2026-10-30',
    updatedDate: '2026-10-31',
    grades: { to: 8 },
    title: 'MathRacer — livret complet',
    subject: 'Mathématiques',
    domain: 'Calcul mental',
    status: 'available',
    image: 'calcul-mental.jpg',
    description: 'Un livret à faire en ligne ou à imprimer : théorie, exercices, validations et cinq évaluations de synthèse.',
    level: 'Jusqu’à la 8H',
    startingGrade: 7,
    duration: '18 étapes',
    isInteractive: true,
    href: coursePaths.mentalMath.course,
    gameLink: { title: 'Jouer à MathRacer', route: '/race' }
  },
  {
    id: "fractions-complet",
    releaseDate: '2026-10-27',
    updatedDate: '2026-11-30',
    grades: { from: 7, to: 8 },
    title: "Fractions — cours complet",
    subject: "Mathématiques",
    domain: "Fractions",
    status: "available",
    image: "fractions.jpg",
    description: "Un parcours progressif, du partage équitable aux opérations sur les fractions.",
    level: "Progressif",
    startingGrade: 7,
    isInteractive: true,
    href: coursePaths.fractions.complete,
    gameLink: { title: "Fraction Tower", route: "/fractionstower2" }
  },
  {
    id: "fractions-etapes",
    releaseDate: '2026-10-27',
    updatedDate: '2026-11-30',
    grades: { from: 7, to: 8 },
    title: "Fractions — cours par étapes",
    subject: "Mathématiques",
    domain: "Fractions",
    status: "available",
    image: "fractions.jpg",
    description: "Choisis une étape parmi les neuf notions, ou ouvre le cahier complet.",
    level: "Étapes 1 à 9",
    startingGrade: 7,
    isInteractive: true,
    href: coursePaths.fractions.stages,
    gameLink: { title: "Fraction Tower", route: "/fractionstower2" }
  },
  {
    id: "algebre-debut",
    releaseDate: '2026-11-27',
    updatedDate: '2026-12-07',
    grades: { from: 9, to: 11 },
    title: "Algèbre — de l’inconnue à la résolution d’équations",
    subject: "Mathématiques",
    domain: "Algèbre et fonctions",
    status: "development",
    image: "algebre.jpg",
    description: "Un cahier illustré en seize séquences, de l’inconnue aux équations avec deux membres, des nombres négatifs et des fractions.",
    level: "Progressif · cycle 3",
    startingGrade: 9,
    duration: "16 séquences",
    isInteractive: true,
    href: coursePaths.algebra.complete
  },
  {
    id: 'mesures-premiers-pas',
    releaseDate: '2026-12-07',
    grades: { from: 7, to: 8 },
    title: 'Mesures et conversions avec Nox',
    subject: 'Mathématiques',
    domain: 'Grandeurs et mesures',
    status: 'available',
    image: 'mesures.jpg',
    description: 'Découvrir les mesures et les conversions avec des exemples illustrés et 103 exercices corrigés.',
    level: 'Progressif · cycle 2',
    startingGrade: 7,
    duration: 'À ton rythme',
    isInteractive: true,
    href: coursePaths.measures.premiersPas
  },
  {
    id: "mesures-reference",
    releaseDate: '2026-10-27',
    updatedDate: '2026-10-27',
    title: "Conversions de mesures — référence",
    subject: "Mathématiques",
    domain: "Grandeurs et mesures",
    status: "prototype",
    image: "mesures.jpg",
    description: "Repères sur les unités, les conversions, les durées, les aires et les volumes.",
    level: "Référence",
    startingGrade: 7,
    isInteractive: true,
    href: coursePaths.measures.reference,
    gameLink: { title: "Mesurovia", route: "/mesurovia" }
  },
  {
    id: "mesurovia-fondations",
    releaseDate: '2026-10-29',
    updatedDate: '2026-10-29',
    grades: { from: 7, to: 7 },
    title: "Mesurovia — Fondations de la mesure",
    subject: "Mathématiques",
    domain: "Grandeurs et mesures",
    status: "prototype",
    image: "mesures.jpg",
    description: "Grandeurs, unités adaptées, repères, longueurs et mesures réelles.",
    level: "Parcours 1",
    startingGrade: 7,
    isInteractive: true,
    href: coursePaths.measures.mesurovia['fondations-mesure'],
    gameLink: { title: "Jouer à Mesurovia", route: "/mesurovia" }
  },
  {
    id: "mesurovia-conversions",
    releaseDate: '2026-10-29',
    updatedDate: '2026-10-29',
    grades: { from: 7, to: 7 },
    title: "Mesurovia — Royaume des conversions",
    subject: "Mathématiques",
    domain: "Grandeurs et mesures",
    status: "prototype",
    image: "mesures.jpg",
    description: "Tableaux des longueurs, capacités et masses, puis durées non décimales.",
    level: "Parcours 2",
    startingGrade: 7,
    isInteractive: true,
    href: coursePaths.measures.mesurovia['royaume-conversions'],
    gameLink: { title: "Jouer à Mesurovia", route: "/mesurovia" }
  },
  {
    id: "mesurovia-aires-perimetres",
    releaseDate: '2026-10-29',
    updatedDate: '2026-10-29',
    grades: { from: 7, to: 8 },
    title: "Mesurovia — Cité des aires et périmètres",
    subject: "Mathématiques",
    domain: "Grandeurs et mesures",
    status: "prototype",
    image: "mesures.jpg",
    description: "Contours, surfaces, quadrillages, carrés et rectangles, sans angles.",
    level: "Parcours 3",
    startingGrade: 7,
    isInteractive: true,
    href: coursePaths.measures.mesurovia['aires-perimetres'],
    gameLink: { title: "Jouer à Mesurovia", route: "/mesurovia" }
  },
  {
    id: "mesurovia-volumes-capacites",
    releaseDate: '2026-10-29',
    updatedDate: '2026-10-29',
    grades: { from: 8, to: 8 },
    title: "Mesurovia — Ateliers des volumes",
    subject: "Mathématiques",
    domain: "Grandeurs et mesures",
    status: "prototype",
    image: "mesures.jpg",
    description: "Solides, unités cubiques, pavés droits et liens entre volumes et capacités.",
    level: "Parcours 4",
    startingGrade: 8,
    isInteractive: true,
    href: coursePaths.measures.mesurovia['volumes-capacites'],
    gameLink: { title: "Jouer à Mesurovia", route: "/mesurovia" }
  },
  {
    id: "mesurovia-missions-maitrise",
    releaseDate: '2026-10-29',
    updatedDate: '2026-10-29',
    grades: { from: 8, to: 8 },
    title: "Mesurovia — Expéditions de maîtrise",
    subject: "Mathématiques",
    domain: "Grandeurs et mesures",
    status: "prototype",
    image: "mesures.jpg",
    description: "Réinvestir masses, aires et durées dans des problèmes expliqués et contrôlés.",
    level: "Parcours 5",
    startingGrade: 8,
    isInteractive: true,
    href: coursePaths.measures.mesurovia['missions-maitrise'],
    gameLink: { title: "Jouer à Mesurovia", route: "/mesurovia" }
  },
  {
    id: "carnet-geometrie",
    releaseDate: '2026-09-27',
    updatedDate: '2026-10-27',
    grades: { from: 8, to: 10 },
    title: "Géométrie — carnet complet",
    subject: "Mathématiques",
    domain: "Géométrie",
    status: "prototype",
    image: "geometrie.jpg",
    description: "Tracés de précision, compas, perpendiculaires, parallèles, recherche de points et figures usuelles.",
    level: "8H-10H",
    startingGrade: 8,
    duration: "45 min",
    isInteractive: true,
    href: coursePaths.geometry.notebook,
    gameLink: {
      title: "Le Défi des Formes",
      route: "/geometrie"
    }
  },
  {
    id: "croquis-solides",
    releaseDate: '2026-09-25',
    updatedDate: '2026-10-27',
    grades: { from: 8, to: 8 },
    title: "Construire un croquis de solide",
    subject: "Mathématiques",
    domain: "Géométrie",
    status: "prototype",
    image: "solides.jpg",
    description: "Apprendre à représenter des solides en perspective cavalière et identifier faces, arêtes et sommets.",
    level: "8H",
    startingGrade: 8,
    duration: "20 min",
    isInteractive: true,
    href: coursePaths.geometry.sketch,
    gameLink: {
      title: "Le Défi des Formes",
      route: "/geometrie"
    }
  },
  {
    id: "aide-memoire-geometrie",
    releaseDate: '2026-11-16',
    updatedDate: '2026-11-16',
    grades: { from: 6, to: 8 },
    title: "Géométrie — aide-mémoire par thèmes",
    subject: "Mathématiques",
    domain: "Géométrie",
    status: "prototype",
    image: "geometrie.jpg",
    description: "Huit fiches de référence : figures, droites, angles, constructions, solides, transformations, repérage et problèmes.",
    level: "6H-8H",
    startingGrade: 7,
    duration: "10 min",
    isInteractive: false,
    href: coursePaths.geometry.aideMemoire,
    gameLink: {
      title: "Jouer à Nexus",
      route: "/geometrie"
    }
  }
];

export const courseGrades = Array.from(new Set(courses.flatMap(({ grades }) => {
  if (!grades) return [];
  const first = grades.from ?? grades.to;
  return Array.from({ length: grades.to - first + 1 }, (_, index) => first + index);
}))).sort((a, b) => a - b);
