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

import {lessonMission,LESSON_STEPS,voyageScene} from '../src/lib/games/maree-x/lessons';
import {correctionSteps,MAX_ATTEMPTS} from '../src/lib/games/maree-x/curriculum';
assert.equal(MAX_ATTEMPTS,2);assert.equal(LESSON_STEPS,3);
for(let s=0;s<16;s++)for(let step=0;step<3;step++)for(let r=0;r<3;r++){
 const m=lessonMission(s,step,r);assert.equal(m.kind,'concept');assert.equal(m.options?.length,3);assert.equal(m.options?.filter(v=>v===m.expected).length,1);assert(isCorrect(m,m.expected));assert.equal(padActions(m).length,3);assert(correctionSteps(m).length);
}
for(let s=0;s<16;s++)for(const phase of ['practice','solo'] as Phase[]){const m=mission(s,phase,1);assert(correctionSteps(m).every(line=>!line.includes('NaN')));}
assert.equal(voyageScene('guide',0,3,false),'harbor');assert.equal(voyageScene('practice',2,3,false),'coast');assert.equal(voyageScene('solo',0,3,false),'fog');assert.equal(voyageScene('solo',2,3,true),'harbor');assert.equal(voyageScene('solo',2,3,false),'coast');
console.log('Guided lessons: all 48 comprehension checks, two-attempt corrections and independent lighthouse progress checked.');

import {praiseFor,errorTip} from '../src/lib/games/maree-x/coach';
for(let stage=0;stage<16;stage++)assert(errorTip(stage).length>10);
let last='';const phrases=new Set<string>();for(let i=0;i<12;i++){const next=praiseFor(last,(i%6)/6);assert.notEqual(next,last);phrases.add(next);last=next;}assert(phrases.size>=4);
console.log('Noireau: non-repeating praise and a concise error explanation for all sixteen zones checked.');

import{practiceGoal,practiceReady,successRate,testLength,testPassed}from '../src/lib/games/maree-x/progression';
import{generateMission,missionKey}from '../src/lib/games/maree-x/generator';
assert.equal(practiceGoal(0),10);assert.equal(practiceGoal(1),6);assert.equal(practiceGoal(11),6);
assert(!practiceReady(0,9,Array(9).fill(true)));
assert(practiceReady(0,10,Array(10).fill(true)));
assert(!practiceReady(0,16,[...Array(16).fill(true),...Array(4).fill(false)]),'80% is not more than 80%');
assert(practiceReady(0,17,[...Array(17).fill(true),...Array(3).fill(false)]));
assert(practiceReady(0,20,[...Array(100).fill(false),...Array(20).fill(true)]),'old errors must not trap the learner');
assert.equal(successRate([true,false]),.5);
assert(!testPassed([true,true],0));assert(testPassed([true,true,true],0));assert(!testPassed([true,false,true],0));
assert.equal(testLength(15),6);assert(testPassed([true,true,true,true,true,false],15));
for(let s=0;s<16;s++)for(const phase of ['practice','solo'] as Phase[]){
 let recent:string[]=[],serial=0;
 for(let n=0;n<100;n++){
  const g=generateMission(s,phase,serial,731882,recent),m=g.question;assert(!recent.includes(g.key));assert.equal(g.key,missionKey(m));
  assert.deepEqual(generateMission(s,phase,serial,731882,recent),g,'seeded question must resume identically');
  if(m.equation){let e={...m.equation};if(e.c)e=transform(e,'x',-e.c);if(e.b)e=transform(e,'add',-e.b);if(!near(e.a,1))e=transform(e,'divide',e.a);assert(isCorrect(m,equationText(e),e));}
  else assert(isCorrect(m,m.expected));
  if(m.kind==='number'){assert.notEqual(m.groups,m.per);assert.equal(Number(m.expected),m.groups!*m.per!+m.extra!);}
  recent=[...recent,g.key].slice(-20);serial=g.serial+1;
 }
}
console.log('Progression: strict 80% gate, 6/10 goals, finite tests and 3,200 deterministic generated questions with no recent duplicates checked.');

import{equationWork,operationLabel}from '../src/lib/games/maree-x/equation-work';
import{term}from '../src/lib/games/maree-x/curriculum';
const five={...mission(5,'practice',0),equation:{a:5,b:0,c:0,d:55},display:'5x = 55',expected:'x = 11'};
const toolsFive=padActions(five);assert.equal(toolsFive[0].label,'÷ 5');assert(!toolsFive.some(a=>a.op==='divide'&&a.quantity===2));
const dividedTwo=transform(five.equation,'divide',2);assert.equal(term(dividedTwo.a,0),'(5/2)x');assert(padActions(five,dividedTwo).some(a=>a.op==='divide'&&a.quantity===2.5));
const lines=equationWork(['5x = 55 → 5/2x = 55/2 (÷ 2 des deux côtés)','(5/2) · x = 55/2 → 5x = 55 (Retour à l’équation de départ)','5x = 55 → x = 11 (÷ 5 des deux côtés)']);
assert.equal(lines.length,3);assert.equal(lines[0].after,'(5/2)x = 55/2');assert.equal(lines[2].expanded,'(5x) ÷ 5 = (55) ÷ 5');assert.equal(lines[2].after,'x = 11');
assert.equal(operationLabel('divide',-.5),'÷ (-1/2)');
for(let stage=4;stage<16;stage++)for(let n=0;n<30;n++){
 const m=generateMission(stage,'solo',n,4281,[]).question;if(!m.equation)continue;let e={...m.equation};
 for(let step=0;step<5&&!isCorrect(m,equationText(e),e);step++){const action=padActions(m,e).find(a=>a.kind==='operation');assert(action?.op&&action.quantity!==undefined);e=transform(e,action.op,action.quantity);}
 assert(isCorrect(m,equationText(e),e),`context tools do not isolate x in ${m.id}`);
}
console.log('Equation tools: 5x=55 divides by 5, current coefficients remain solvable, and all legacy/new steps stay readable.');

const fractionalStep=equationWork(['(5/2) · x = 55/2 → x = 11 (÷ (5/2) des deux côtés)'])[0];
assert.equal(fractionalStep.after,'x = 11');assert.equal(fractionalStep.action,'÷ (5/2) des deux côtés');assert.equal(fractionalStep.expanded,'((5/2)x) ÷ (5/2) = (55/2) ÷ (5/2)');

import{equationChoicePads,separateEquationChoices,isEquationOperator,type EquationOperator}from '../src/lib/games/maree-x/equation-choices';
assert(!separateEquationChoices('guide',20));assert(!separateEquationChoices('practice',1));assert(separateEquationChoices('practice',2));assert(separateEquationChoices('solo',0));
assert(isEquationOperator('÷'));assert(!isEquationOperator('divide'));
const triple={a:3,b:0,c:0,d:30};
assert.deepEqual(equationChoicePads(triple,null).map(p=>p.label),['+','−','·','÷']);
const divisors=equationChoicePads(triple,'÷');
assert(divisors.some(p=>p.label==='3'&&p.op==='divide'&&p.quantity===3));
assert(divisors.some(p=>p.label==='30'&&p.op==='divide'&&p.quantity===30));
assert(!divisors.some(p=>p.label==='10'),'do not calculate the solution in the choice list');
assert(divisors.some(p=>p.kind==='back'));
assert.equal(equationChoicePads({a:1,b:0,c:0,d:10},null)[0].kind,'verify');
let splitChecked=0;
for(let stage=4;stage<16;stage++)for(let n=0;n<50;n++)for(const phase of ['practice','solo'] as Phase[]){
 const m=generateMission(stage,phase,n,618230,[]).question;if(!m.equation)continue;let e={...m.equation};
 for(let step=0;step<5&&!isCorrect(m,equationText(e),e);step++){
  const ideal=padActions(m,e).find(a=>a.kind==='operation')!;
  const symbol:EquationOperator=ideal.op==='divide'?'÷':ideal.op==='multiply'?'·':ideal.quantity!<0?'−':'+';
  const choices=equationChoicePads(e,symbol),action=choices.find(a=>a.op===ideal.op&&a.quantity!==undefined&&near(a.quantity,ideal.quantity!));
  assert(action,`missing independent choice ${ideal.label} for ${equationText(e)}`);
  for(const op of ['+','−','·','÷'] as const){
   const pads=equationChoicePads(e,op);assert.equal(pads.length,4);assert.equal(new Set(pads.map(p=>p.label)).size,4);
   for(const a of pads.filter(p=>p.kind==='operand'))assert(a.quantity!==undefined&&Number.isFinite(a.quantity)&&!near(a.quantity,0));
  }
  e=transform(e,action.op!,action.quantity!);
 }
 assert(isCorrect(m,equationText(e),e));splitChecked++;
}
const detour=transform(triple,'divide',30);
assert(equationChoicePads(detour,'·').some(a=>a.quantity===10),'wrong divisor must remain recoverable');
assert(equationChoicePads({a:4,b:2,c:1,d:20},'−').some(a=>a.label==='1x'&&a.op==='x'&&a.quantity===-1));
assert(equationChoicePads({a:-3,b:0,c:0,d:12},'÷').some(a=>a.quantity===-3));
console.log(`Independent equation choices: guided fading, plausible divisors, signed quantities, recovery and ${splitChecked} generated equations checked.`);

import{algebraNotation}from '../src/lib/games/maree-x/notation';
import{normalizeMissionNotation}from '../src/lib/games/maree-x/curriculum';
import{pictureExpression,pictureDescription}from '../src/lib/games/maree-x/expression-picture';
import{automaticObjects,nextObjectStreak}from '../src/lib/games/maree-x/object-support';
assert.equal(algebraNotation('2 · x + 2 · 4'),'2x + 2 · 4');
assert.equal(algebraNotation('(5/2) · x + 2/3x'),'(5/2)x + (2/3)x');
assert(equivalent('(1/3)x','x / 3'));assert(equivalent('3 x + 2','3x + 2'));
assert(!equivalent('3x + 2','3 + x + 2'));
for(let s=0;s<16;s++)for(const phase of ['guide','practice','solo'] as Phase[])for(let n=0;n<10;n++){
 const m=phase==='guide'?lessonMission(s,n%3,n):generateMission(s,phase,n,161220,[]).question;
 assert(!/·\s*x|x\s*·/.test([m.display,m.expected,m.hint,m.meaning,...m.lines,...m.tokens??[],...m.options??[]].join(' ')),`explicit dot by x in ${m.id}`);
 if(m.kind==='build')assert(isCorrect(m,m.expected));
}
const old={...mission(2,'practice',0),expected:'3 · x + 2',tokens:['3','·','x','+','2']};
const migrated=normalizeMissionNotation(old);assert.equal(migrated.id,old.id);assert.equal(migrated.expected,'3x + 2');assert(migrated.tokens?.includes('3x'));assert(!migrated.tokens?.includes('·'));assert(isCorrect(migrated,'3 · x + 2'));
const legacyLabel=normalizeMissionNotation({...mission(10,'practice',0),expected:'5 · x',display:'5x',tokens:['5','·','x','+']});assert.equal(legacyLabel.display,'5 fois x');assert.notEqual(legacyLabel.display,legacyLabel.expected);
const literal=pictureExpression('2x + 3')!;assert.equal(literal.left.kind,'sum');assert.deepEqual((literal.left as any).parts[0].node,{kind:'group',count:2,child:{kind:'unknown',letter:'x'}});assert.deepEqual((literal.left as any).parts[1].node,{kind:'units',count:3});
const bracket=pictureExpression('3(x + 2)')!;assert.equal(bracket.left.kind,'group');assert.equal((bracket.left as any).child.kind,'sum','do not distribute and reveal the answer');
assert.equal(pictureExpression('5x + 2 = 37')?.sign,'=');assert.equal(pictureExpression('2 + 3 ? 5')?.sign,'?');assert(pictureExpression('? + 4 = 13'));assert(pictureExpression('(1/3)x = 4'));assert.equal(pictureExpression('alert(1)'),null);assert.equal(pictureExpression('Recette du bateau'),null);
assert(automaticObjects('guide',3));assert(automaticObjects('practice',2));assert(!automaticObjects('practice',3));assert(!automaticObjects('solo',0));
assert.equal(nextObjectStreak(2,true,1,0),3);assert.equal(nextObjectStreak(2,true,2,0),0);assert.equal(nextObjectStreak(2,true,1,1),0);assert.equal(nextObjectStreak(2,false,2,0),0);
console.log('Notation and representations: compact coefficients, legacy saves, unsimplified object models, no answer leaks, and reversible fading checked.');

const description=pictureDescription(pictureExpression('3x + 2 = 17')!);assert(!description.includes('3x + 2 = 17'));assert(description.includes('3 groupes'));assert(description.includes('17 unités'));

import{approachPad}from '../src/lib/games/maree-x/pad-motion';
for(const start of [7,20,50,90])for(const target of padCenters(4)){
 let p=start,arrived=false;for(let i=0;i<200&&!arrived;i++){const move=approachPad(p,target,.016);assert(Math.abs(target-move.position)<=Math.abs(target-p));p=move.position;arrived=move.arrived;}assert(arrived);assert.equal(p,target);
}
assert.equal(approachPad(50,50,.016).arrived,true);assert.equal(approachPad(80,17,.016).direction,-1);
console.log('Pointer movement: all landing pads are reached without overshoot; a fresh landing remains the only selection trigger.');

import { exposure, rescueDuration, rescuePose } from '../src/lib/games/maree-x/rescue';
for (const start of [7, 25, 50, 75, 90]) {
  const film = Array.from({length:rescueDuration/exposure}, (_,i)=>rescuePose(i,start));
  assert(film.every(p=>p.x>=7 && p.x<=90));
  const dive = film.findIndex(p=>p.height<0);
  const ride = film.findIndex(p=>p.back>0 && p.back===p.height && p.whaleX===p.x);
  assert(dive>0 && ride>dive);
  assert(film.slice(ride).some(p=>p.height>38));
  const landing = film[film.length-1];
  assert.deepEqual([landing.x,landing.height,Math.abs(landing.angle),landing.squash],[start,38,0,1]);
}

import {sheet,accepts,trips,status} from '../src/lib/games/maree-x/journal';
for(let stage=0;stage<16;stage++)for(let seed=0;seed<140;seed++){
 const challenge=sheet(stage,seed);
 for(const field of challenge.fields){
   assert(accepts(field,field.value),JSON.stringify(field));
   assert(!accepts(field,''));
   assert(!accepts(field,'9999999'));
   if(field.choices)for(const c of field.choices)assert.equal(accepts(field,c),c===field.value);
 }
}
assert.equal(new Set(Object.values(trips).flatMap(t=>t.skills)).size,16);
assert.equal(status({written:1},false),'Cahier réussi');
assert.equal(status({written:1},true),'Maîtrisé');
assert.equal(status({written:1,reviewed:2},true),'Consolidé');
assert.equal(status({written:1,reviewed:2,retry:true},true),'À retravailler');
assert(accepts({rule:'check',label:'',value:'2 · 8 + 4 = 20'},'20=4+8*2'));
assert(!accepts({rule:'check',label:'',value:'2 · 8 + 4 = 20'},'20=20'));
assert(!accepts({rule:'reduced',label:'',value:'3x'},'x+x+x'));
assert(accepts({rule:'line',label:'',value:'3x = 12'},'12 = 3x'));
console.log('Cahier Marée X · 2 240 défis, trois bilans, syntaxe et statuts vérifiés.');

import {markResult, delay} from '../src/lib/games/maree-x/journal';
const written=markResult(undefined,'cahier',true,true,100);
assert.equal(written.due,100+delay);
assert.equal(markResult(written,'revision',true,true,delay).reviewed,undefined);
assert.equal(markResult(written,'revision',true,false,100+delay).reviewed,undefined);
const afterThreeDays=markResult(written,'revision',true,true,100+delay);
assert.equal(afterThreeDays.due,100+delay+7*86400000);
assert.equal(status(afterThreeDays,true),'Consolidé');
assert.equal(status(markResult(afterThreeDays,'revision',false,true,afterThreeDays.due!),true),'À retravailler');
