import assert from 'node:assert/strict';
import { generateExtensionQuestion, validateQuestion } from '../src/lib/games/geometrie/question-engine';
import { GEOMETRY_MISSIONS, dailyQuestionRandom } from '../src/lib/games/geometrie/gamification';
const missions = ['transformations','reperage','developpements','constructions'] as const;
for(const mission of missions) {
 assert(GEOMETRY_MISSIONS.some(m=>m.id===mission));
 for(const level of ['6H','7H','8H'] as const) {
  const prompts = new Set<string>();
  const illustrated = new Set<string>();
  for(let i=0;i<1000;i++) {
   const q=generateExtensionQuestion(level,mission,dailyQuestionRandom(mission+level,i));
   assert(validateQuestion(q)); prompts.add(q.text); if(q.diagram){assert(q.diagram.label && q.diagram.svg.includes('<')); illustrated.add(q.text);
     const expected:Record<string,string>={'Lis les coordonnées du point P.':'(-2 ; 1)','Quel point est l’image de A par symétrie axiale ?':'B','Quel assemblage peut se replier en cube ?':'A','Observe le cercle. À quelle ouverture régler le compas pour le reproduire ?':'4 cm','Quelle est la mesure de l’angle marqué ?':'90°'}; assert.equal(q.correctIds[0],expected[q.text]);} assert(q.explanation && q.progressiveHints.length);
   const coords=q.text.match(/Départ \((-?\d+) ; (\d+)\).*?de (\d+) unités/);
   if(coords) assert.equal(q.correctIds[0],`(${Number(coords[1])+Number(coords[3])} ; ${Number(coords[2])+1})`);
   const factor=q.text.match(/segment de (\d+) cm est agrandi/);
   if(factor) assert.equal(q.correctIds[0],`${2*Number(factor[1])} cm`);
   const diameter=q.text.match(/diamètre (\d+) cm/);
   if(diameter) assert.equal(q.correctIds[0],`${Number(diameter[1])/2} cm`);
  }
  assert(prompts.size>=3);
  assert.equal(illustrated.size,mission==='constructions'?2:1);
 }
}
assert.equal(GEOMETRY_MISSIONS.length,10);
console.log('Nexus : 12 000 questions des quatre nouvelles missions contrôlées.');
