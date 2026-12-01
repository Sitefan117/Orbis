/** Notions du catalogue, formulées pour les élèves à partir du PER (cycles 2 et 3). */
const languageDomains = ['Lire', 'Écrire', 'Écouter', 'Parler et interagir', 'Vocabulaire et grammaire'] as const;

export const courseSubjects = {
  Mathématiques: [
    'Calcul mental',
    'Nombres et numération',
    'Fractions',
    'Opérations et problèmes',
    'Géométrie',
    'Grandeurs et mesures',
    'Algèbre et fonctions',
    'Données et hasard'
  ],
  Français: ['Lecture', 'Écriture', 'Compréhension et expression orales', 'Grammaire', 'Conjugaison', 'Orthographe', 'Vocabulaire'],
  Allemand: languageDomains,
  Anglais: languageDomains,
  Sciences: ['Phénomènes naturels et techniques', 'Corps humain et santé', 'Diversité du vivant', 'Démarche scientifique'],
  'Éducation numérique': ['Médias', 'Science informatique', 'Usages numériques']
} as const;

export type CourseSubject = keyof typeof courseSubjects;
export type CourseDomain = (typeof courseSubjects)[CourseSubject][number];

export const courseSubjectNames = Object.keys(courseSubjects) as CourseSubject[];

const renamedMathDomains: Readonly<Record<string, CourseDomain | undefined>> = {
  Espace: 'Géométrie',
  Mesures: 'Grandeurs et mesures',
  Mesurovia: 'Grandeurs et mesures',
  Algèbre: 'Algèbre et fonctions'
};

export function courseDomainFromParam(subject: CourseSubject | null, param: string | null): CourseDomain | null {
  if (!subject || !param) return null;
  const domain = subject === 'Mathématiques' && Object.hasOwn(renamedMathDomains, param)
    ? renamedMathDomains[param]
    : param;
  return courseSubjects[subject].find((option) => option === domain) ?? null;
}
