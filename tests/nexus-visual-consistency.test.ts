import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GEOMETRY_FIGURES } from '../src/lib/games/geometrie/figures';

function sides(id: string): number[] {
  const figure = GEOMETRY_FIGURES.find((entry) => entry.id === id);
  assert(figure, `Figure absente : ${id}`);
  const match = figure.svg.match(/<polygon points="([^"]+)"/);
  assert(match, `Polygone absent : ${id}`);
  const points = match[1].trim().split(/\s+/).map((pair) => pair.split(',').map(Number));
  return points.map(([x, y], i) => Math.hypot(x - points[(i + 1) % points.length][0], y - points[(i + 1) % points.length][1]));
}

const triangle = sides('tri_equilateral');
assert(Math.max(...triangle) - Math.min(...triangle) < 0.001, 'Triangle non équilatéral');
const trapeze = sides('trapeze_quelconque');
assert(Math.abs(trapeze[1] - trapeze[3]) > 1, 'Trapèze représenté isocèle');
const lance = GEOMETRY_FIGURES.find((entry) => entry.id === 'fer_de_lance')!;
const lanceSides = sides(lance.id);
assert.equal(lance.properties.equalSidePattern, 'adjacent-pairs');
assert(Math.abs(lanceSides[0] - lanceSides[3]) < 0.001 && Math.abs(lanceSides[1] - lanceSides[2]) < 0.001);

const carnet = readFileSync('static/cours/maths/geometrie/carnet.html', 'utf8');
const section = carnet.split('Exercice 3 : La carte mystère complète')[1]?.split('FICHE DE VALIDATION')[0];
assert(section?.includes('6,5 cm de C et à 6,5 cm de E'));
const ce = Math.hypot(3, 6 + 3 * Math.sqrt(3));
assert(ce < 13, 'Les cercles ne se croisent pas');
assert(section.includes('Les deux intersections possibles conviennent.'));
console.log('Nexus : cohérence indépendante des trois figures et carte mystère vérifiée.');
