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

// Fabrique un décimal dont la partie après la virgule n'est jamais nulle.
function randomDecimal(min: number, max: number, digits: number): string {
  let value = '';
  do {
    value = (Math.random() * (max - min) + min).toFixed(digits);
  } while (Number.isInteger(Number(value)));
  return value;
}

/** Génère des calculs adaptés au niveau et contenant toujours un véritable nombre décimal. */
export function generateDecimalQuestion(activeLevels: number[], activeOperations: Operation[]): DecimalQuestion | null {
  if (activeLevels.length === 0 || activeOperations.length === 0) return null;

  const level = activeLevels[Math.floor(Math.random() * activeLevels.length)];
  const operation = activeOperations[Math.floor(Math.random() * activeOperations.length)];
  let left: string;
  let right: string;
  let answer: number;

  if (operation === '÷') {
    // Un dividende décimal et un diviseur entier donnent une division exacte.
    const divisor = randomInt(2, 9);
    const precision = level === 3 ? 2 : 1;
    let quotient = 0;
    let dividend = 0;

    // Écarte les réponses entières et les dividendes qui deviendraient entiers.
    do {
      quotient = Number(randomDecimal(level === 1 ? 2 : 1, level === 1 ? 30 : 25, precision));
      dividend = divisor * quotient;
    } while (Number.isInteger(dividend));

    right = String(divisor);
    left = dividend.toFixed(precision);
    answer = quotient;
  } else if (operation === '×') {
    // Les deux facteurs sont décimaux à chaque niveau.
    const digits = level === 1 ? 1 : level === 2 ? 1 : 2;
    left = randomDecimal(2, 20, digits);
    right = randomDecimal(2, 12, digits);
    answer = Number((Number(left) * Number(right)).toFixed(digits * 2));
  } else {
    // Les deux termes sont décimaux, avec une précision croissante selon le niveau.
    const digits = level === 1 ? 1 : level === 2 ? 1 : 2;
    left = randomDecimal(10, 60, digits);
    right = randomDecimal(level === 1 ? 1 : 5, level === 1 ? 20 : 45, digits);

    if (operation === '−' && Number(left) < Number(right)) [left, right] = [right, left];

    const precision = level === 3 ? 2 : 1;
    const rawAnswer = operation === '+' ? Number(left) + Number(right) : Number(left) - Number(right);
    answer = Number(rawAnswer.toFixed(precision));
  }

  return { left, right, operation, answer, level };
}
