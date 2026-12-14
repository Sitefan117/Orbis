import assert from 'node:assert/strict';
import { stages, mission, transform, near, isCorrect, equationText, equivalent, ActiveClock, type Phase } from '../src/lib/games/maree-x/curriculum';
assert.equal(stages.length,16);
let checked=0;
for(let stage=0;stage<16;stage++) for(const phase of ['guide','practice','solo'] as Phase[]) for(let round=0;round<12;round++) {
  const m=mission(stage,phase,round);
  assert(m.lines.length&&m.instruction&&m.expected);
  assert(m.id.includes(phase));
  if(m.kind==='balance'&&m.equation) {
    const source=m.equation;let e={...source};const solution=(e.d-e.b)/(e.a-e.c);
    assert(Number.isFinite(solution));
    if(e.c)e=transform(e,'x',-e.c);
    if(e.b)e=transform(e,'add',-e.b);
    if(!near(e.a,1))e=transform(e,'divide',e.a);
    assert(isCorrect(m,equationText(e),e),`failed ${m.id}`);
    assert(near(e.d,solution));
    assert(!isCorrect(m,'', {...e,d:e.d+1}));
    for(const op of ['add','x','divide','multiply'] as const){
      const t=transform(source,op,-3);
      assert(near(t.a*solution+t.b,t.c*solution+t.d));
    }
    assert.deepEqual(transform(source,'multiply',0),source,'zero destroys equivalence');
    assert.deepEqual(transform(source,'divide',0),source);
  }else if(m.kind==='build'){
    assert(isCorrect(m,m.expected));
    assert(!isCorrect(m,'x + 9999'));
    for(const token of m.expected.split(' '))assert(m.tokens?.includes(token),`missing token ${m.id}: ${token}`);
  }else if(m.kind==='number'){
    assert.equal(Number(m.expected),m.groups!*m.per!+m.extra!);
    assert.notEqual(m.groups,m.per,'avoid confusion between x and its coefficient');
    assert(!m.display?.includes(`= ${m.expected}`),'do not reveal calculated answer');
  }else assert(isCorrect(m,m.expected));
  checked++;
}
assert(equivalent('x · 4 + 3','4 · x + 3'));
assert(equivalent('15 = 4 · x + 3','4 · x + 3 = 15'));
assert(!equivalent('x + 4 + 3','4 · x + 3'));
assert(!equivalent('alert(1)','x'));
const clock=new ActiveClock(0);clock.tick(500);clock.visible(false,1000);clock.tick(20000);clock.visible(true,30000);assert.equal(clock.take(30250),1.25);
assert.equal(clock.take(30500),.25);
for(let stage=1;stage<16;stage++)assert.notDeepEqual([mission(stage,'practice',1).display,mission(stage,'practice',1).lines,mission(stage,'practice',1).expected],[mission(stage,'solo',4).display,mission(stage,'solo',4).lines,mission(stage,'solo',4).expected],`phase variation ${stage}`);
console.log(`Marée X: ${checked} missions checked, equivalence, timing and no answer leaks.`);

import { coalesceActivitySessions, activityQuestionHistory } from '../src/lib/orbis/teacher/activity-question-history';
import type { RemoteActivityEvent } from '../src/lib/orbis/teacher/remote';
const fragments=[false,false,true].map((correct,i)=>({event_id:`e${i}`,student_id:'student',game_id:'maree_x',activity_id:'pontons',session_id:'question-session',occurred_at:`2026-12-14T10:00:0${i}Z`,response_details:[{questionIndex:0,questionId:'0-guide-0',attempts:i+1,response:String(i),expected:'2',correct,attemptDurationSeconds:i+.5}]} as RemoteActivityEvent));
const grouped=coalesceActivitySessions([...fragments,fragments[1]]);
assert.equal(grouped.length,1);
assert.equal(grouped[0].error_count,2);
assert.equal(grouped[0].correct_count,1);
assert.equal(grouped[0].duration_seconds,5);
assert.deepEqual(activityQuestionHistory(grouped[0])[0].history.map(h=>h.correct),[false,false,true]);
assert.equal(coalesceActivitySessions([...fragments,{...fragments[0],student_id:'other'}]).length,2);
assert.equal(coalesceActivitySessions(fragments.map(f=>({...f,game_id:'race'}))).length,3);
console.log('Marée X: fragmented attempts, reload, duplicate delivery and student isolation checked.');

import {padActions,visiblePads,landedPad,padCenters} from '../src/lib/games/maree-x/jump-controls';
for(let stage=0;stage<16;stage++)for(const phase of ['guide','practice','solo'] as Phase[])for(let r=0;r<8;r++){
 const m=mission(stage,phase,r), actions=padActions(m);
 assert(actions.length>0);
 if(m.kind==='number'||m.kind==='compare'){
  assert.equal(actions.filter(a=>a.value===m.expected).length,1);
  assert(actions.every(a=>a.kind==='answer'));
 }else if(m.kind==='build'){
  assert(actions.some(a=>a.kind==='verify'));
  for(const t of m.expected.split(' '))assert(actions.some(a=>a.value===t));
 }
 const seen=new Set<string>();
 for(let p=0;p<Math.ceil(actions.length/3);p++)for(const a of visiblePads(actions,p))seen.add(JSON.stringify(a));
 assert(actions.every(a=>seen.has(JSON.stringify(a))));
}
assert.equal(landedPad(20,0,-100,padCenters(3)[1],3),1);
assert.equal(landedPad(0,0,0,padCenters(3)[1],3),-1,'walking cannot answer');
assert.equal(landedPad(5,10,100,padCenters(3)[1],3),-1,'rising cannot answer');
assert.equal(landedPad(20,0,-100,94,3),-1,'missing a pad cannot answer');
console.log('Jump controls: choices, construction pieces, pagination and landing-only collision checked.');

for(let count=1;count<=4;count++) {const centers=padCenters(count);assert.equal(centers.length,count);assert.equal((centers[0]+centers.at(-1)!)/2,50);}
