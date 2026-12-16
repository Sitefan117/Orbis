const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'../static/cours/maths/calcul-mental/atelier');
const context=vm.createContext({});
for(const name of ['catalogue','applied','algebra','extensions','problems','refonte','engine','extension-pages']){
 vm.runInContext(fs.readFileSync(path.join(root,'assets',name+'.js'),'utf8'),context,{filename:name+'.js'});
}
const E=context.MentalEngine,R=context.MentalRefonte;
assert.equal(R.rows.length,44);
assert.equal(E.catalog.skills.length,126);
assert.equal(E.catalog.archivedSkills.length,26);
assert(E.byCode.has('PC09'));
assert(!E.byCode.has('PC12'));
assert(!E.byCode.has('PC13'));
for(const skill of E.catalog.archivedSkills){
 assert(!E.byCode.has(skill.code),skill.code);
}
const codes=E.catalog.skills.map(skill=>skill.code);
assert.equal(new Set(codes).size,codes.length);
const order=E.recommended(codes);
assert.equal(order.length,codes.length);
for(const skill of E.catalog.skills){
 for(const before of skill.prerequisites){
  assert(E.byCode.has(before),skill.code+' : '+before);
  assert(order.indexOf(before)<order.indexOf(skill.code),skill.code+' : '+before);
 }
}
for(const [code,,source,variant] of R.rows){
 const skill=E.byCode.get(code);
 assert.equal(skill.sourceCode,source);
 assert.equal(skill.variant,variant);
 const dossier=context.MentalExtensionPages.dossierQuestions(skill);
 assert.equal(dossier.length,18,code);
 assert.equal(new Set(dossier.map(q=>q.key)).size,18,code);
 for(const level of [1,2,3]){
  const pool=E.poolFor(code,level);
  assert(pool.length>=9,`${code} niveau ${level}`);
  const questions=E.generate([code],level,20,'print');
  assert.equal(questions.length,20,code);
  for(const q of questions){
   const raw=q.kind==='fraction'?[q.expected]:q.answers.map(E.fmt);
   assert(E.grade(q,raw).correct,q.prompt);
   assert(!/undefined|NaN|Infinity/.test(q.prompt+E.answerText(q)),q.prompt);
  }
 }
 const problems=E.printExercises([code],2,10,'problems');
 assert(problems.every(q=>q.statement?.includes('\n')),code);
 assert.equal(new Set(problems.slice(0,5).map(q=>q.problemType)).size,5,code);
}
for(const code of ['PC10','PC11'])for(const spec of E.poolFor(code,3))assert.equal(spec.a,code==='PC10'?10:20);
for(const code of ['DC17','DC18'])for(const spec of E.poolFor(code,3))assert(code==='DC17'?spec.a%10+spec.b%10<10:spec.a%10>=spec.b%10);
for(const code of ['GE10','GE12','GE14'])assert(E.poolFor(code,3).every(spec=>spec.missing===undefined));
for(const code of ['GE11','GE13','GE15'])assert(E.poolFor(code,1).every(spec=>spec.missing!==undefined));
for(const code of ['CV07','CV09','CV11'])assert(E.poolFor(code,2).every(spec=>spec.usual));
for(const code of ['CV08','CV10','CV12'])assert(E.poolFor(code,2).every(spec=>!spec.usual));
const grouped=E.printExercises(['PC10','GE14','FR07'],2,9,'calculations');
const mixed=E.shuffleSheet(grouped,()=>0.37);
assert.equal(mixed.length,grouped.length);
assert.deepEqual([...mixed.map(q=>q.key)].sort(),[...grouped.map(q=>q.key)].sort());
assert(mixed.every((q,i)=>i===0||q.code!==mixed[i-1].code));
const teacher=fs.readFileSync(path.resolve(__dirname,'../src/lib/orbis/teacher/CompetencyTracker.svelte'),'utf8');
for(const [code,title] of R.rows)assert(teacher.includes(`['${code}','${title}','Maths']`),code);
assert(teacher.includes("archivedCodes.has(code) ? 'Historique' : branch"));
assert(teacher.includes('cells = saved.cells ?? {}'));
const teacherArchive=teacher.match(/const archivedCodes = new Set\('([^']+)'\.split/);
assert(teacherArchive);
assert.deepEqual(teacherArchive[1].split(' ').sort(),[...E.catalog.archivedSkills.map(s=>s.code)].sort());
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const memory=fs.readFileSync(path.join(root,'aide-memoire.html'),'utf8');
for(const html of [index,memory])assert(html.indexOf('assets/refonte.js')<html.indexOf('assets/engine.js'));
assert(!index.includes('id="level"'));
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');
assert(app.includes('Méga défi !'));
assert(app.includes('session.megaQuestions'));
assert(app.includes('ordered.map((q,i)=>'));
assert(fs.readFileSync(path.join(root,'assets/worksheet.css'),'utf8').includes('break-inside: avoid-page'));
console.log(`Refonte et Méga défi : ${E.catalog.skills.length} compétences actives, ${E.catalog.archivedSkills.length} historiques, générateurs et fiches contrôlés.`);
