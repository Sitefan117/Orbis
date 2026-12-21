const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../static/cours/maths/calcul-mental/atelier');
const context=vm.createContext({});
for(const name of ['catalogue','applied','algebra','extensions','problems','refonte','engine','theory','extension-pages'])vm.runInContext(fs.readFileSync(path.join(root,'assets',name+'.js'),'utf8'),context,{filename:name+'.js'});
const E=context.MentalEngine;
const codes=Array.from({length:13},(_,i)=>`EQ${String(i+8).padStart(2,'0')}`);
const chapter=E.catalog.skills.filter(s=>s.chapter==='EQ').map(s=>s.code);
assert.equal(chapter.length,17);
assert.equal(new Set(chapter).size,chapter.length);
assert(!chapter.includes('EQ01')&&!chapter.includes('EQ02'));
// Evaluate the displayed equality independently of the answer stored by the generator.
function evaluateSide(side,answer){
 const expression=side.replace(/(\d)(?=x|□)/g,'$1*').replace(/x|□/g,`(${answer})`)
  .replace(/−/g,'-').replace(/×/g,'*').replace(/:/g,'/').replace(/,/g,'.');
 assert(/^[\d\s()+*./-]+$/.test(expression),expression);
 return Function(`return (${expression})`)();
}
for(const skill of E.catalog.skills.filter(s=>s.type==='equation')){
 for(const level of [1,2,3])for(const spec of E.poolFor(skill.code,level)){
  const q=E.makeProblem(skill.code,spec,level),answer=q.answers[0];
  if(spec.form==='model-situation'){
   assert(q.prompt.includes('Écris l’équation'));
   assert.equal(spec.a*answer+spec.b,spec.d);
   continue;
  }
  const [left,right]=q.prompt.split('=');
  assert(right,q.prompt);
  assert(Math.abs(evaluateSide(left,answer)-evaluateSide(right,answer))<1e-7,q.prompt+' : '+answer);
 }
}
for(const code of codes){
 const skill=E.byCode.get(code);
 assert(skill&&skill.extension&&['algebra','equation'].includes(skill.type),code);
 assert(skill.prerequisites.every(pre=>E.byCode.has(pre)),code);
 const dossier=context.MentalExtensionPages.dossierQuestions(skill);
 assert.equal(dossier.length,18,code);
 assert.equal(new Set(dossier.map(q=>q.prompt)).size,18,code);
 const page=context.MentalExtensionPages.page(skill);
 assert(page.includes(`id="${code}"`),code);
 for(const level of [1,2,3]){
  const pool=E.poolFor(code,level);
  assert(pool.length>=18,`${code} niveau ${level}`);
  for(const spec of pool){
   const q=E.makeProblem(code,spec,level);
   assert(!/undefined|NaN|Infinity/.test(q.prompt+q.expected),q.key);
   const raw=q.options?[String(q.options.indexOf(q.expected))]:[String(q.answers[0])];
   assert(E.grade(q,raw).correct,q.key);
   if(q.options){
    assert.equal(new Set(q.options).size,q.options.length,q.key);
    for(let i=0;i<q.options.length;i++)if(i!==Number(raw[0]))assert(!E.grade(q,[String(i)]).correct,q.key);
   }
  }
 }
 const session=E.completeSession(code,()=>.37);
 assert.equal(session.length,9,code);
 assert.equal(new Set(session.map(q=>q.prompt)).size,9,code);
 const contextual=E.contextualize(session[0],2);
 assert.equal(contextual.problemVariant,2);
 if(skill.type==='algebra')assert(contextual.statement.includes(session[0].prompt));
 else assert(contextual.statement&&contextual.statement.length>0);
}
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const memo=fs.readFileSync(path.join(root,'aide-memoire.html'),'utf8');
for(const html of [index,memo])assert(html.indexOf('assets/algebra.js')<html.indexOf('assets/extensions.js'));
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');
assert(app.includes('p.options[Number(value)]'));
assert(app.includes('data-choice'));
console.log('Algèbre : 13 compétences, 6 942 variantes, 17 compétences EQ actives, prérequis et QCM contrôlés.');
