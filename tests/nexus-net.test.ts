import assert from 'node:assert/strict';
import {classifyNet} from '../src/lib/games/geometrie/cube-net';
let shapes=new Set(['0,0']);
for(let size=1;size<6;size++){
 const next=new Set<string>();
 for(const shape of shapes){
  const points=shape.split(';').map(p=>p.split(',').map(Number));
  for(const [x,y] of points)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const p=[x+dx,y+dy];if(points.some(([a,b])=>a===p[0]&&b===p[1]))continue;
   const all=[...points,p],minX=Math.min(...all.map(a=>a[0])),minY=Math.min(...all.map(a=>a[1]));
   next.add(all.map(([a,b])=>[a-minX,b-minY].join(',')).sort().join(';'));
  }
 }
 shapes=next;
}
assert.equal(shapes.size,216);
const valid=[...shapes].filter(s=>classifyNet(s.split(';').map(p=>{const [x,y]=p.split(',').map(Number);return x+8*y}),8)==='cube');
assert.equal(valid.length,64);
assert.equal(classifyNet([0,1,2,3,4,5],8),'overlap');
assert.equal(classifyNet([0,1,2,3,4,24]),'disconnected');
console.log('216 hexominos orientés, dont 64 patrons orientés de cube vérifiés.');
