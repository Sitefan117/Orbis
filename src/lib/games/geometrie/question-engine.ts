import { getFiguresForLevel } from './figures';
import type { GeometryFigure, Level, Mode, PlayMode, Question, QuestionOption } from './types';

/** Mélange Fisher–Yates : contrairement à sort(Math.random), chaque permutation
 * est produite par un algorithme de mélange correct. */
export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function choose<T>(items: T[], random: () => number): T {
  if (items.length === 0) throw new Error('Impossible de choisir un élément dans une liste vide.');
  return items[Math.min(items.length - 1, Math.floor(random() * items.length))];
}

function optionsFor(figures: GeometryFigure[]): QuestionOption[] {
  return figures.map((figure) => ({ id: figure.id, label: figure.name, figure }));
}

/** Les questions passent toutes par ce validateur avant d'être affichées. */
export function validateQuestion(question: Question): boolean {
  if (!question.text.trim() || question.options.length < 2 || question.correctIds.length === 0) return false;
  const optionIds = question.options.map((option) => option.id);
  const optionLabels = question.options.map((option) => option.label.trim().toLocaleLowerCase('fr'));
  if (new Set(optionIds).size !== optionIds.length) return false;
  if (new Set(optionLabels).size !== optionLabels.length) return false;
  if (question.correctIds.some((id) => !optionIds.includes(id))) return false;
  if (new Set(question.correctIds).size !== question.correctIds.length) return false;
  if (question.type === 'single' && question.correctIds.length !== 1) return false;
  if (question.type === 'multiple' && (question.correctIds.length < 2 || question.correctIds.length >= question.options.length)) return false;
  return true;
}

type Clue = { text: string; matches: (figure: GeometryFigure) => boolean };

/** Crée des indices à partir de données géométriques explicites, jamais du nom. */
function buildClues(target: GeometryFigure): Clue[] {
  const p = target.properties;
  const clues: Clue[] = [];
  clues.push({ text: target.kind === 'plane' ? 'Je suis une figure plane (2D).' : 'Je suis un solide (3D).', matches: (figure) => figure.kind === target.kind });
  if (target.kind === 'plane') {
    if (p.curvedBoundary) {
      clues.push({ text: 'Mon contour est entièrement courbe.', matches: (figure) => figure.properties.curvedBoundary === true });
    } else if (p.straightSides !== undefined) {
      clues.push({ text: `Mon contour possède ${p.straightSides} côtés droits.`, matches: (figure) => figure.kind === 'plane' && figure.properties.straightSides === p.straightSides });
    }
    if (p.vertices !== undefined) clues.push({ text: `Je possède ${p.vertices} sommet${p.vertices > 1 ? 's' : ''}.`, matches: (figure) => figure.kind === 'plane' && figure.properties.vertices === p.vertices });
    if (p.rightAngles !== undefined) clues.push({ text: p.rightAngles === 0 ? 'Je ne possède aucun angle droit.' : `Je possède ${p.rightAngles} angle${p.rightAngles > 1 ? 's' : ''} droit${p.rightAngles > 1 ? 's' : ''}.`, matches: (figure) => figure.kind === 'plane' && figure.properties.rightAngles === p.rightAngles });
    if (p.equalSidePattern !== undefined) {
      const texts = {
        none: 'Aucun de mes côtés n’a la même longueur qu’un autre.',
        'all-different': 'Mes trois côtés ont des longueurs différentes.',
        'one-pair': 'Je possède exactement un couple de côtés égaux dans cette catégorie.',
        'opposite-pairs': 'Mes côtés opposés sont égaux deux à deux.',
        'adjacent-pairs': 'Je possède deux couples de côtés voisins égaux.',
        all: 'Tous mes côtés ont la même longueur.'
      } as const;
      const pattern = p.equalSidePattern;
      clues.push({ text: texts[pattern], matches: (figure) => {
        if (figure.kind !== 'plane') return false;
        const candidate = figure.properties.equalSidePattern;
        if (pattern === 'none') return candidate === 'none' || candidate === 'all-different';
        if (pattern === 'all-different') return figure.properties.straightSides === 3 && candidate === 'all-different';
        if (pattern === 'opposite-pairs') return candidate === 'opposite-pairs' || candidate === 'all';
        if (pattern === 'adjacent-pairs') return candidate === 'adjacent-pairs' || candidate === 'all';
        return candidate === pattern;
      } });
    }
    if (p.parallelPairs !== undefined) clues.push({ text: p.parallelPairs === 0 ? 'Je ne possède aucune paire de côtés parallèles.' : `Je possède ${p.parallelPairs} paire${p.parallelPairs > 1 ? 's' : ''} de côtés parallèles.`, matches: (figure) => figure.kind === 'plane' && figure.properties.parallelPairs === p.parallelPairs });
    if (p.symmetryAxes !== undefined) clues.push({ text: p.symmetryAxes === Infinity ? 'Je possède une infinité d’axes de symétrie.' : p.symmetryAxes === 0 ? 'Je ne possède aucun axe de symétrie.' : `Je possède ${p.symmetryAxes} axe${p.symmetryAxes > 1 ? 's' : ''} de symétrie.`, matches: (figure) => figure.kind === 'plane' && figure.properties.symmetryAxes === p.symmetryAxes });
    if (p.isConvex !== undefined) clues.push({ text: p.isConvex ? 'Je suis convexe.' : 'Je suis concave.', matches: (figure) => figure.kind === 'plane' && figure.properties.isConvex === p.isConvex });
  } else {
    if (p.faces !== undefined) clues.push({ text: `Je possède ${p.faces} faces.`, matches: (figure) => figure.kind === 'solid' && figure.properties.faces === p.faces });
    if (p.edges !== undefined) clues.push({ text: `Je possède ${p.edges} arêtes.`, matches: (figure) => figure.kind === 'solid' && figure.properties.edges === p.edges });
    if (p.vertices !== undefined) clues.push({ text: `Je possède ${p.vertices} sommets.`, matches: (figure) => figure.kind === 'solid' && figure.properties.vertices === p.vertices });
    if (p.allFacesSameShape !== undefined) clues.push({ text: p.allFacesSameShape ? 'Toutes mes faces ont la même forme.' : 'Toutes mes faces n’ont pas la même forme.', matches: (figure) => figure.kind === 'solid' && figure.properties.allFacesSameShape === p.allFacesSameShape });
    if (p.triangularFaces !== undefined) clues.push({ text: `Je possède ${p.triangularFaces} face${p.triangularFaces > 1 ? 's' : ''} triangulaire${p.triangularFaces > 1 ? 's' : ''}.`, matches: (figure) => figure.kind === 'solid' && figure.properties.triangularFaces === p.triangularFaces });
  }
  return clues.filter((clue) => clue.matches(target));
}

/** Trouve le plus petit ensemble d'indices qui distingue la cible des options. */
function findDiscriminatingClues(target: GeometryFigure, others: GeometryFigure[]): Clue[] {
  const clues = buildClues(target);
  // D'abord un seul indice, puis deux, puis trois. Les combinaisons sont courtes.
  for (let size = 1; size <= Math.min(3, clues.length); size += 1) {
    const search = (start: number, picked: Clue[]): Clue[] | null => {
      if (picked.length === size) {
        const uniquelyIdentifiesTarget = others.every((other) => !picked.every((clue) => clue.matches(other)));
        return uniquelyIdentifiesTarget ? [...picked] : null;
      }
      for (let i = start; i < clues.length; i += 1) {
        const found = search(i + 1, [...picked, clues[i]]);
        if (found) return found;
      }
      return null;
    };
    const found = search(0, []);
    if (found) return found;
  }
  return [];
}

function buildModeA(pool: GeometryFigure[], random: () => number): Question {
  // Recommence les tirages si les propriétés choisies ne distinguent pas la cible.
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const target = choose(pool, random);
    const otherFigures = shuffle(pool.filter((figure) => figure.id !== target.id), random);
    const selected = [target, ...otherFigures.slice(0, Math.min(3, pool.length - 1))];
    const clueSet = findDiscriminatingClues(target, selected.filter((figure) => figure.id !== target.id));
    if (selected.length >= 3 && clueSet.length > 0) {
      const ordered = shuffle(selected, random);
      const allHints = clueSet.map((clue) => clue.text);
      return {
        mode: 'A',
        text: 'Identifie la figure qui correspond aux indices géométriques.',
        type: 'single',
        options: optionsFor(ordered),
        correctIds: [target.id],
        explanation: `${target.name} : ${target.definition}`,
        progressiveHints: allHints,
        // Tous les indices nécessaires à une réponse unique sont visibles dès le départ.
        initialHintCount: allHints.length
      };
    }
  }
  // Dernier recours sûr : question descriptive avec options qui diffèrent par dimension.
  const target = choose(pool, random);
  const others = shuffle(pool.filter((figure) => figure.id !== target.id && figure.kind !== target.kind), random);
  const fallbackOptions = [target, ...others.slice(0, 3)];
  if (fallbackOptions.length >= 2) {
    return {
      mode: 'A', text: 'La figure recherchée appartient à la catégorie indiquée par son dessin.', type: 'single',
      options: optionsFor(shuffle(fallbackOptions, random)), correctIds: [target.id],
      explanation: `${target.name} : ${target.definition}`,
      progressiveHints: [target.kind === 'plane' ? 'Observe une figure plane, sans volume.' : 'Observe un solide en trois dimensions.'],
      initialHintCount: 1
    };
  }
  throw new Error('La banque ne contient pas assez de figures pour construire une question.');
}

type Criterion = {
  id: string;
  label: string;
  check: (figure: GeometryFigure) => boolean;
  explanation: string;
};

function criteriaFor(pool: GeometryFigure[]): Criterion[] {
  const candidates: Criterion[] = [
    { id: 'plane', label: 'figure plane', check: (figure) => figure.kind === 'plane', explanation: 'Une figure plane se représente en deux dimensions : elle ne possède pas de volume.' },
    { id: 'solid', label: 'solide', check: (figure) => figure.kind === 'solid', explanation: 'Un solide est un objet géométrique en trois dimensions.' },
    { id: 'triangle', label: 'triangle', check: (figure) => figure.kind === 'plane' && figure.isTriangle, explanation: 'Un triangle est un polygone qui possède trois côtés et trois sommets.' },
    { id: 'quadrilateral', label: 'quadrilatère', check: (figure) => figure.kind === 'plane' && figure.properties.straightSides === 4, explanation: 'Un quadrilatère est un polygone qui possède quatre côtés.' },
    { id: 'right-angle', label: 'au moins un angle droit', check: (figure) => figure.kind === 'plane' && (figure.properties.rightAngles ?? 0) > 0, explanation: 'Un angle droit mesure 90 degrés.' },
    { id: 'parallel-pair', label: 'au moins une paire de côtés parallèles', check: (figure) => figure.kind === 'plane' && (figure.properties.parallelPairs ?? 0) > 0, explanation: 'Des droites parallèles gardent toujours le même écart et ne se rencontrent pas.' },
    { id: 'all-equal', label: 'tous les côtés égaux', check: (figure) => figure.kind === 'plane' && figure.properties.equalSidePattern === 'all', explanation: 'Tous les côtés égaux ont la même longueur. Cette seule propriété ne suffit pas toujours à nommer la figure.' },
    { id: 'symmetric', label: 'au moins un axe de symétrie', check: (figure) => figure.kind === 'plane' && (figure.properties.symmetryAxes ?? 0) > 0, explanation: 'Un axe de symétrie partage une figure en deux parties qui se superposent par pliage.' },
    { id: 'concave', label: 'figure concave', check: (figure) => figure.kind === 'plane' && figure.properties.isConvex === false, explanation: 'Une figure concave présente au moins un angle rentrant.' }
  ];
  // Ne conserve que les critères capables de créer un groupe de trois et un intrus.
  return candidates.filter((criterion) => {
    const matches = pool.filter(criterion.check).length;
    const misses = pool.length - matches;
    return matches >= 3 && misses >= 1;
  });
}

function buildModeB(pool: GeometryFigure[], random: () => number): Question {
  const criteria = criteriaFor(pool);
  if (criteria.length === 0) {
    // Ce cas est signalé clairement au lieu d'accéder à un tableau vide.
    return buildModeC(pool, random);
  }
  const criterion = choose(criteria, random);
  const matching = shuffle(pool.filter(criterion.check), random);
  const nonMatching = shuffle(pool.filter((figure) => !criterion.check(figure)), random);
  const group = matching.slice(0, 3);
  const intruder = choose(nonMatching, random);
  const figures = shuffle([...group, intruder], random);
  return {
    mode: 'B',
    text: `Trois figures partagent la propriété « ${criterion.label} ». Trouve l'intrus.`,
    type: 'single', options: optionsFor(figures), correctIds: [intruder.id],
    explanation: `${intruder.name} est l'intrus : il ne vérifie pas le critère « ${criterion.label} ». ${criterion.explanation}`,
    progressiveHints: ['Compare chaque figure au critère annoncé.', 'Vérifie la propriété une figure après l’autre, sans te fier uniquement à son apparence.'],
    initialHintCount: 1, criterionId: criterion.id, criterionLabel: criterion.label
  };
}

function buildModeC(pool: GeometryFigure[], random: () => number): Question {
  const target = choose(pool, random);
  return {
    mode: 'C',
    text: 'Observe le dessin, puis classe-le.',
    type: 'single',
    options: [
      { id: 'plane', label: 'Figure plane (2D)' },
      { id: 'solid', label: 'Solide (3D)' }
    ],
    correctIds: [target.kind],
    explanation: `${target.name} : ${target.definition}`,
    progressiveHints: ['Regarde si le dessin représente une forme plane ou un objet en trois dimensions.'],
    initialHintCount: 1,
    focusFigure: target
  };
}

function buildModeD(pool: GeometryFigure[], random: () => number): Question {
  const criteria = criteriaFor(pool).filter((criterion) => {
    const matches = pool.filter(criterion.check).length;
    return matches >= 2 && matches < pool.length;
  });
  if (criteria.length === 0) return buildModeA(pool, random);
  const criterion = choose(criteria, random);
  const matching = shuffle(pool.filter(criterion.check), random);
  const nonMatching = shuffle(pool.filter((figure) => !criterion.check(figure)), random);
  const selectedMatches = matching.slice(0, Math.min(3, matching.length));
  const selectedNonMatches = nonMatching.slice(0, Math.min(3, nonMatching.length));
  const selected = shuffle([...selectedMatches, ...selectedNonMatches], random);
  const correctIds = selected.filter(criterion.check).map((figure) => figure.id);
  return {
    mode: 'D',
    text: `Parmi ces propositions, sélectionne toutes les figures qui vérifient : « ${criterion.label} ».`,
    type: 'multiple', options: optionsFor(selected), correctIds,
    explanation: `${criterion.explanation} Dans cette question, les réponses correspondantes sont : ${selected.filter(criterion.check).map((figure) => figure.name).join(', ')}.`,
    progressiveHints: ['Lis le critère jusqu’au bout.', 'Vérifie chaque proposition séparément : plusieurs réponses sont attendues.'],
    initialHintCount: 1, criterionId: criterion.id, criterionLabel: criterion.label
  };
}

/** Point d'entrée unique du moteur : valide le niveau, le mode et le résultat. */
export function generateQuestion(level: Level, requestedMode: Mode, random: () => number = Math.random): Question {
  const pool = getFiguresForLevel(level);
  if (pool.length < 4) throw new Error(`La banque de figures du niveau ${level} est trop petite (minimum : 4).`);
  const chosenMode: PlayMode = requestedMode === 'Mixte'
    ? choose<PlayMode>(['A', 'B', 'C', 'D'], random)
    : requestedMode;

  // Un mode est retenté si sa génération produit une question invalide.
  for (let attempt = 0; attempt < 30; attempt += 1) {
    let question: Question;
    switch (chosenMode) {
      case 'A': question = buildModeA(pool, random); break;
      case 'B': question = buildModeB(pool, random); break;
      case 'C': question = buildModeC(pool, random); break;
      case 'D': question = buildModeD(pool, random); break;
    }
    if (validateQuestion(question)) return question;
  }

  // Ce repli ne révèle jamais le nom de la réponse dans la consigne.
  const fallback = buildModeC(pool, random);
  if (validateQuestion(fallback)) return fallback;
  throw new Error(`Le moteur n'a pas réussi à créer une question valide pour ${level} / ${chosenMode}.`);
}

/** Deux enquêtes ciblées, indépendantes des quatre modes historiques. */
export function generateFocusedQuestion(level: Level, focus: 'triangles' | 'solides' | 'angles' | 'symetries', random: () => number = Math.random): Question {
  const pool = getFiguresForLevel(level).filter((figure) => focus === 'triangles' ? figure.isTriangle : focus === 'solides' ? figure.kind === 'solid' : figure.kind === 'plane' && (focus !== 'angles' || (figure.properties.straightSides ?? 0) > 0));
  const target = choose(pool, random);
  if (focus === 'angles' || focus === 'symetries') {
    const yes = focus === 'angles' ? (target.properties.rightAngles ?? 0) > 0 : (target.properties.symmetryAxes ?? 0) > 0;
    return {
      mode: 'A', text: focus === 'angles' ? 'Cette figure possède-t-elle au moins un angle droit ?' : 'Cette figure possède-t-elle au moins un axe de symétrie ?', type: 'single',
      options: [{ id: 'yes', label: 'Oui' }, { id: 'no', label: 'Non' }], correctIds: [yes ? 'yes' : 'no'], focusFigure: target,
      explanation: `${target.name} : ${target.definition}`,
      progressiveHints: [focus === 'angles' ? 'Imagine le coin d’une équerre sur la figure.' : 'Imagine un pliage qui superpose exactement les deux parties.'], initialHintCount: 1
    };
  }
  if (focus === 'triangles') {
    const right = (target.properties.rightAngles ?? 0) > 0;
    return {
      mode: 'A', text: 'Ce triangle possède-t-il un angle droit ?', type: 'single',
      options: [{ id: 'yes', label: 'Oui, il possède un angle droit' }, { id: 'no', label: 'Non, aucun angle droit' }],
      correctIds: [right ? 'yes' : 'no'], focusFigure: target,
      explanation: `${target.name} : ${target.definition}`,
      progressiveHints: ['Cherche un coin qui forme un quart de tour.', 'Un angle droit peut être vérifié avec une équerre.'], initialHintCount: 1
    };
  }
  const count = choose(['faces', 'edges', 'vertices'] as const, random);
  const expected = target.properties[count] ?? 0;
  const label = count === 'faces' ? 'faces' : count === 'edges' ? 'arêtes' : 'sommets';
  // Cube et pavé ont les mêmes dénombrements en 6H : varier avec la forme des faces.
  if (level === '6H') return {
    mode: 'C', text: 'Quelle forme ont les faces de ce solide ?', type: 'single', focusFigure: target,
    options: [{ id: 'square', label: 'Des carrés identiques' }, { id: 'rectangle', label: 'Des rectangles, pas tous carrés' }],
    correctIds: [target.id === 'cube' ? 'square' : 'rectangle'],
    explanation: `${target.name} : ${target.definition}`,
    progressiveHints: ['Observe les faces visibles.', 'Un carré a quatre côtés égaux.'], initialHintCount: 1
  };
  const values = shuffle([expected, expected + 1, Math.max(1, expected - 1)], random);
  return {
    mode: 'C', text: `Combien ce solide possède-t-il de ${label} ?`, type: 'single', focusFigure: target,
    options: values.map((value) => ({ id: String(value), label: String(value) })), correctIds: [String(expected)],
    explanation: `${target.name} : ${target.definition}`,
    progressiveHints: ['Compte aussi les éléments cachés.', 'Imagine le solide tourné dans tes mains.'], initialHintCount: 1
  };
}

/** Missions complémentaires : raisonnement sans prétendre évaluer le geste instrumenté. */
export type ExtensionMission = 'transformations' | 'reperage' | 'developpements' | 'constructions';
export function generateExtensionQuestion(level: Level, mission: ExtensionMission, random: () => number = Math.random): Question {
  const pick = <T>(items: T[]) => choose(items, random);
  const q = (text: string, answer: string, distractors: string[], explanation: string, hint: string, diagram?: Question['diagram']): Question => ({
    mode: mission === 'developpements' ? 'C' : 'A', type: 'single', text,
    options: shuffle([answer,...distractors],random).map(label=>({id:label,label})),
    correctIds:[answer], explanation, progressiveHints:[hint], initialHintCount:1, diagram
  });
  const line=(x:number,y:number,u:number,v:number,extra='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" ${extra}/>`;
  const label=(x:number,y:number,t:string)=>`<text x="${x}" y="${y}">${t}</text>`;
  const dot=(x:number,y:number)=>`<circle cx="${x}" cy="${y}" r="4" class="point"/>`;
  const grid=Array.from({length:13},(_,i)=>line(60+i*20,15,60+i*20,135,'class="grid"')).join('')+Array.from({length:7},(_,i)=>line(60,15+i*20,300,15+i*20,'class="grid"')).join('');
  const coordinateDiagram={label:'Repère à carreaux unités. P se situe deux carreaux à gauche de O et un au-dessus.',svg:grid+line(60,75,300,75)+line(180,15,180,135)+dot(140,55)+label(130,48,'P')+label(192,89,'O')+label(200,90,'1')+label(168,55,'1')+label(313,78,'x')+label(180,12,'y')};
  const mirrorDiagram={label:'A est trois carreaux à gauche de l’axe vertical en pointillés. Les points B, C et D sont à droite : B à trois carreaux, même ligne ; C à deux, même ligne ; D à trois, une ligne plus haut.',svg:grid+line(180,10,180,143,'stroke-dasharray="5 4"')+dot(120,75)+label(108,69,'A')+dot(240,75)+label(251,70,'B')+dot(220,75)+label(212,91,'C')+dot(240,55)+label(251,50,'D')};
  const net=(cells:number[][],x:number,y:number)=>cells.map(([a,b])=>`<rect x="${x+a*26}" y="${y+b*26}" width="26" height="26"/>`).join('');
  const netDiagram={label:'A : quatre carrés alignés et un au-dessus et un au-dessous du deuxième. B : rectangle de deux rangées de trois carrés.',svg:net([[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]],38,25)+net([[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],235,38)+label(90,137,'A')+label(274,137,'B')};
  const circleDiagram={label:'Cercle de centre O avec A et B sur le contour ; le segment AB traverse O et porte la mesure 8 cm.',svg:'<circle cx="180" cy="75" r="54"/>'+line(126,75,234,75)+dot(180,75)+label(180,66,'O')+label(116,80,'A')+label(244,80,'B')+label(180,103,'8 cm')};
  const anglesDiagram={label:'Triangle avec deux angles connus, 45° et 45°, et un troisième marqué d’un point d’interrogation.',svg:'<polygon points="100,125 260,125 180,45"/>'+label(126,117,'45°')+label(234,117,'45°')+label(180,80,'?')};
  const n = pick(level === '6H' ? [1,2,3] : [2,3,4,5]);
  if (mission === 'reperage') {
    const x=pick(level==='8H'?[-3,-2,1,2,3]:[1,2,3]),y=pick([1,2,3,4]);
    const a=x+n,b=y+1, point=(u:number,v:number)=>`(${u} ; ${v})`;
    return pick([
      q(`Départ ${point(x,y)}. Avance de ${n} unités vers la droite, puis d’une unité vers le haut. Où arrives-tu ?`,point(a,b),[point(x-n,b),point(a,y-1),point(x,b)],`On ajoute ${n} à l’abscisse et 1 à l’ordonnée : ${point(a,b)}.`,'Le premier nombre est horizontal.'),
      q(`Dans le repère usuel, quelle est l’ordonnée de ${point(x,y)} ?`,String(y),[String(y+1),String(y+2)],`L’ordonnée est le deuxième nombre : ${y}.`,'Lis le deuxième nombre.'),
      q('Lis les coordonnées du point P.', '(-2 ; 1)', ['(2 ; 1)','(1 ; -2)','(-2 ; -1)'],'P est à gauche de l’origine et au-dessus : abscisse −2 et ordonnée 1.','Lis d’abord l’axe horizontal.',coordinateDiagram),
      q(`Tu avances de ${n} cases à droite et 2 vers le haut. Quel trajet annule ces étapes en ordre inverse ?`,`2 en bas puis ${n} à gauche`,[`2 en haut puis ${n} à gauche`,`2 en bas puis ${n} à droite`],'On inverse le sens de chaque déplacement.','Inverse chaque direction.')
    ]);
  }
  if (mission === 'transformations') return pick([
    q(`Un point est à ${n} cases à gauche d’un axe vertical. Où est son image miroir ?`,`${n} cases à droite, même hauteur`,[`${n+1} cases à droite, même hauteur`,`${n} cases à gauche, même hauteur`],'Les points correspondants sont à égale distance de l’axe sur une perpendiculaire.','Imagine un pliage.'),
    q('Quel point est l’image de A par symétrie axiale ?', 'B',['C','D'],'B est à même distance de l’axe, sur la même perpendiculaire.','Compare la ligne et la distance à l’axe.',mirrorDiagram),
    q('Une figure glisse sans tourner ni changer de taille. Quelle transformation ?', 'Translation',['Rotation','Agrandissement'],'Tous les points subissent le même déplacement.','Observe si la figure tourne.'),
    q(`Un point est à ${n} cases à droite de O. On le tourne de 90° dans le sens inverse des aiguilles d’une montre. Où arrive-t-il ?`,`${n} cases au-dessus de O`,[`${n} cases au-dessous de O`,`${n} cases à gauche de O`],'Un quart de tour antihoraire fait passer la direction droite vers le haut.','Imagine les aiguilles d’une horloge.'),
    q(`Un segment de ${n} cm est agrandi avec un facteur 2. Quelle longueur ?`,`${2*n} cm`,[`${n} cm`,`${2*n+1} cm`],'Toutes les longueurs sont multipliées par 2.','Multiplie la longueur par le facteur.'),
    q(`A se trouve à ${n} cases au-dessus de O. Où est son image par symétrie centrale de centre O ?`,`${n} cases au-dessous de O`,[`${n} cases à droite de O`,`${n} cases au-dessus de O`],'La symétrie centrale est un demi-tour.','O est le milieu entre le point et son image.')
  ]);
  if (mission === 'developpements') return pick([
    q('Quel assemblage peut se replier en cube ?', 'A',['B'],'A ferme six faces distinctes ; les faces de B se superposent au pliage.','Imagine plier autour de la rangée.',netDiagram),
    q('Quelles faces faut-il pour fabriquer un cube ?', '6 carrés identiques',['4 carrés identiques','6 triangles'],'Le cube possède six faces carrées.','Compte toutes les faces.'),
    q('Six carrés identiques alignés en une seule rangée peuvent-ils fermer un cube ?', 'Non',['Oui'],'La rangée se superpose au pliage ; elle ne ferme pas toutes les faces.','Imagine replier la bande autour du cube.'),
    q('Quels polygones forment le développement d’un prisme droit à base triangulaire ?', '2 triangles et 3 rectangles',['3 triangles et 2 rectangles','6 carrés'],'Deux bases triangulaires et trois faces latérales rectangulaires.','Compte les côtés de la base.'),
    q('Un pavé droit de dimensions 2, 3 et 4 cm comporte combien de faces de dimensions 2 × 3 cm ?', '2',['1','4'],'Les faces opposées ont les mêmes dimensions.','Cherche les faces opposées.'),
    q('Un cube est observé perpendiculairement à l’une de ses faces. Quelle est sa silhouette ?', 'Carré',['Triangle','Cercle'],'La silhouette est celle d’une face carrée.','Imagine te placer exactement en face.')
  ]);
  return pick([
    q(`Pour tracer un cercle de diamètre ${2*n} cm, à quelle ouverture régler le compas ?`,`${n} cm`,[`${2*n} cm`,`${2*n+1} cm`],'Le rayon est la moitié du diamètre.','Le compas trace à distance du centre.'),
    q('Observe le cercle. À quelle ouverture régler le compas pour le reproduire ?', '4 cm',['8 cm','16 cm'],'AB est le diamètre de 8 cm. Le rayon vaut 4 cm.','Repère le centre O.',circleDiagram),
    q('Quelle est la mesure de l’angle marqué ?', '90°',['45°','100°'],'180° − 45° − 45° = 90°.','La somme des angles du triangle vaut 180°.',anglesDiagram),
    q('Quel instrument permet de contrôler un angle droit ?', 'Équerre',['Compas seul','Règle graduée seule'],'L’équerre possède un angle droit de référence.','Cherche un outil avec un angle de 90°.'),
    q('Peut-on construire un triangle de côtés 2 cm, 3 cm et 6 cm ?', 'Non',['Oui'],'2 + 3 est inférieur à 6 : les deux arcs ne peuvent pas se rencontrer.','Compare la somme des deux plus petits côtés au plus grand.'),
    q('Quel point faut-il marquer pour tracer la médiatrice d’un segment ?', 'Son milieu',['Une extrémité seulement','Un point quelconque'],'La médiatrice est perpendiculaire au segment en son milieu.','Elle partage le segment en deux parties égales.'),
    q('Un triangle possède deux angles de 40° et 60°. Quel est le troisième ?', '80°',['100°','90°'],'180° − 40° − 60° = 80°.','La somme des angles d’un triangle est 180°.')
  ]);
}
