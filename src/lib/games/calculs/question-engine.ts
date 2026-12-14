/** Données suffisantes pour afficher une question sans lier le moteur à l’écran. */
export type Operation = '+' | '−' | '×' | '÷';

export type DecimalQuestion = {
  left: string;
  right: string;
  operation: Operation;
  answer: number;
  level: number;
};

// Fabrique un entier aléatoire compris entre min et max inclus.
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Fabrique une valeur décimale sous forme de texte pour garder ses zéros utiles.
function randomDecimal(min: number, max: number, digits: number): string {
  return (Math.random() * (max - min) + min).toFixed(digits);
}

/** Choisit un niveau et une opération puis construit un calcul adapté au niveau. */
export function generateDecimalQuestion(activeLevels: number[], activeOperations: Operation[]): DecimalQuestion | null {
  if (activeLevels.length === 0 || activeOperations.length === 0) return null;

  const level = activeLevels[Math.floor(Math.random() * activeLevels.length)];
  const operation = activeOperations[Math.floor(Math.random() * activeOperations.length)];
  let left: string;
  let right: string;
  let answer: number;

  if (operation === '÷') {
    // Le diviseur reste entier et la division tombe juste, avec une réponse plus précise aux niveaux supérieurs.
    const divisor = randomInt(2, level === 1 ? 10 : 12);
    const quotient = level === 1
      ? randomInt(2, 30)
      : Number(randomDecimal(1, 25, level === 2 ? 1 : 2));
    const precision = level === 1 ? 0 : level === 2 ? 1 : 2;
    right = String(divisor);
    left = (divisor * quotient).toFixed(precision);
    answer = quotient;
  } else if (operation === '×') {
    // Les produits restent lisibles : entiers au niveau 1, puis décimaux de précision croissante.
    const digits = level === 1 ? 0 : level === 2 ? 1 : 2;
    left = digits === 0 ? String(randomInt(2, 20)) : randomDecimal(2, 20, digits);
    right = digits === 0 ? String(randomInt(2, 12)) : randomDecimal(2, 12, digits);
    answer = Number((Number(left) * Number(right)).toFixed(digits * 2));
  } else {
    // Les additions et soustractions conservent la difficulté décimale déjà proposée.
    if (level === 1) {
      left = Math.random() > 0.5 ? randomDecimal(10, 60, 1) : String(randomInt(20, 99));
      right = Math.random() > 0.5 ? randomDecimal(1, 20, 1) : String(randomInt(5, 44));
    } else if (level === 2) {
      left = randomDecimal(10, 60, 1);
      right = randomDecimal(5, 45, 1);
    } else {
      left = randomDecimal(10, 60, 2);
      right = randomDecimal(5, 45, 2);
    }

    if (operation === '−' && Number(left) < Number(right)) [left, right] = [right, left];

    const precision = level === 3 ? 2 : 1;
    const rawAnswer = operation === '+' ? Number(left) + Number(right) : Number(left) - Number(right);
    answer = Number(rawAnswer.toFixed(precision));
  }

  return { left, right, operation, answer, level };
}
