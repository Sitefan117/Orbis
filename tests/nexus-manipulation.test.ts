import assert from 'node:assert/strict';
import {SCENARIOS,imagePoint,isCorrect,type Point} from '../src/lib/games/geometrie/manipulation';
assert.equal(SCENARIOS.length,12);
const expected:Point[][]=[
 [[0,-1],[2,-1],[0,1]],[[3,-2],[1,-1],[2,1]],[[-1,0],[1,-1],[0,1]],[[-2,-1],[1,-3],[2,-1]],
 [[1,-2],[3,0],[4,-2]],[[3,-2],[1,1],[2,3]],[[1,-3],[2,-1],[-2,0]],[[-1,1],[-1,3],[-3,1]],
 [[4,-1],[3,-3],[2,-1]],[[-2,3],[-3,2],[-1,1]],[[0,-4],[1,-2],[-1,-1]],[[0,-1],[-2,-3],[-3,-1]]
];
for(const [i,s] of SCENARIOS.entries()){
 const result=s.source.map(p=>imagePoint(p,s.move));assert.deepEqual(result,expected[i],s.id);assert(isCorrect(s,result));assert(!isCorrect(s,result.slice(1)));assert(!isCorrect(s,[...result.slice(0,2),[99,99]]));assert(result.every(p=>p.every(n=>n>=-4&&n<=4)));
 for(let j=0;j<3;j++)for(let k=0;k<3;k++){const distance=(p:Point,q:Point)=>(p[0]-q[0])**2+(p[1]-q[1])**2;assert.equal(distance(s.source[j],s.source[k]),distance(result[j],result[k]));}
}
console.log('Nexus : 12 manipulations fixes, images, invariants et erreurs contrôlés.');
