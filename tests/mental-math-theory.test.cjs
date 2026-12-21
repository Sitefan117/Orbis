const assert = require('node:assert/strict');
const fs = require('node:fs');
const {root,load,update} = require('../scripts/acm-theories.cjs');
const context = load();
const {MentalEngine:E, MentalTheory:T, MentalExtensionPages:P} = context;
const read = file => fs.readFileSync(root+'/'+file,'utf8');
const memo=read('aide-memoire.html');
const count=(s,r)=>[...s.matchAll(r)].length;
assert.equal(update(memo,context),memo,'Relancer node scripts/acm-theories.cjs');
assert.equal(T.lessons.size,125);
assert.equal(count(memo,/data-model="/g),44);
for(const page of [memo,read('index.html')]){
  assert(page.includes('assets/theory.css'));
  assert(page.indexOf('assets/engine.js')<page.indexOf('assets/theory.js'));
  assert(page.indexOf('assets/theory.js')<page.indexOf('assets/extension-pages.js'));
}
assert(read('assets/app.js').includes('MentalTheory.render(s)'));
const teacher=fs.readFileSync(root+'/../../../../../src/lib/orbis/teacher/CompetencyTracker.svelte','utf8');
const models = new Map();
for(const skill of E.catalog.skills){
  const {code}=skill, model=T.render(skill);
  models.set(code,model);
  assert.equal(count(model,/data-example="/g),2,code);
  assert.equal(count(model,/<svg /g),T.lessons.get(code).second.visual?2:1,code);
  assert(model.indexOf('Je comprends la méthode') < model.indexOf('Exemple 1'),code);
  const lesson=T.lessons.get(code);
  assert(lesson.teaching.explanation.length>100,code);
  assert.equal(lesson.teaching.instructions.length,3,code);
  assert(lesson.second.question!==lesson.question,code);
  assert(lesson.second.method.length>25&&lesson.second.check.length>5,code);
  assert(!lesson.practice.includes(lesson.second.question),code);
  assert.match(model,/role="img" aria-label="[^"]+"/);
  assert(!/NaN|undefined|Infinity|<script|\[object|−0\b(?!,)/.test(model),code);
  assert(model.includes('Je vérifie')&&model.includes('À toi'),code);
  if(code.startsWith('EQ'))assert.equal(teacher.split("['"+code+"',").length,2,code);
  const dynamic=skill.extension||skill.dynamicPage;
  const fixed=!dynamic&&memo.split('id="'+code+'" data-chapter=')[1].split('</article>')[0];
  for(const page of dynamic?[P.page(skill,false),P.page(skill,true)]:[fixed]){
    const [theory,exercise]=page.split('<section class="course-exercises">');
    assert(theory.includes(model),code);
    assert(!exercise.includes('data-model='),code);
    assert.equal(count(exercise,/<section class="course-validation">/g),1);
    assert.equal(count(exercise,/<section class="course-answer-key">/g),1);
  }
}
assert.equal(models.size,125);
const model=code=>models.get(code).split('data-example="2"')[0];
assert.equal(count(model('FR05'),/<rect /g),12);
assert.equal(count(model('FR05'),/>×<\/text>/g),6);
assert.equal(count(model('FR06'),/<circle /g),5);
assert(model('FR06').includes('1/2 × 4/3 = 4/6 = 2/3'));
assert.equal(count(model('DM02'),/<circle /g),21);
assert.equal(count(model('DM02'),/>5<\/text>/g),4);
assert.equal(count(model('EQ07'),/>7<\/text>/g),3);
assert.equal(count(model('EQ07'),/>x<\/text>/g),1);
for(const [code,check] of Object.entries({EQ09:'12 − 7 = 5',EQ10:'24 ÷ 4 = 6',GE10:'2 × (8 + 3) = 22',GE12:'6 + 6 + 6 + 6 = 24'}))assert(model(code).includes(check),code);
const products=new Set(),quotients=new Set();
for(let i=1;i<=8;i++){
  const tm='TM0'+i,dr='DR0'+i;
  const [a,b]=T.lessons.get(tm).question.split(' × ').map(Number);
  const [c,d]=T.lessons.get(dr).question.split(' ÷ ').map(Number);
  assert.equal(count(model(tm),/<circle /g),a*b);
  assert.equal(count(model(dr),/<circle /g),c);
  assert.equal(count(model(dr),/<rect /g),d);
  products.add(a);quotients.add(c/d);
}
assert.equal(products.size,8);assert.equal(quotients.size,8);
console.log('ACM : 125 théories illustrées, 44 fixes et 81 générées. Contrôles des schémas et séparation des validations réussis.');
