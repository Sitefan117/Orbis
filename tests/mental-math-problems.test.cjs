const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../static/cours/maths/calcul-mental/atelier'),ctx=vm.createContext({MentalRefonte:{register(){},filter(_skill,pool){return pool;}},MentalAlgebra:{register(){}}});
for(const name of ['catalogue','applied','extensions','problems','engine','theory','extension-pages'])vm.runInContext(fs.readFileSync(path.join(root,'assets',name+'.js'),'utf8'),ctx);
const E=ctx.MentalEngine;
let checks=0;
for(const s of E.catalog.skills){
 for(const level of [1,2,3]){
  const pool=E.poolFor(s.code,level);
  const positions=[...new Set([0,1,pool.length-1,...Array.from({length:12},(_,i)=>Math.floor((pool.length-1)*i/11))])];
  for(const position of positions){
   const p=E.makeProblem(s.code,pool[position],level),statements=new Set();
   for(let variant=0;variant<5;variant++){
    const q=E.contextualize(p,variant);checks++;
    statements.add(q.statement);
    assert.equal(q.problemVariant,variant);
    assert.deepEqual([...q.answers],[...p.answers]);
    assert.equal(q.expected,p.expected);
    assert.equal(q.key,p.key);
    assert.equal(q.figure,p.figure);
    assert.equal(q.labels.length,q.answers.length);
    assert(q.statement.includes('\n'),s.code);
    assert(q.statement.length<500,s.code+' : énoncé trop long pour la transmission');
    assert(!/undefined|NaN|Infinity|\b1 (?:livres|ballons|boutons|pommes|cartes|sachets|boîtes|pochettes|tubes|lots|graines|agrafes|autocollants|perles|points|articles|buts|niveaux|billets|emplacements|crayons)\b/.test(q.statement),s.code+' : '+q.statement);
    assert(!/à 0 CHF|0 places|1 jetons|Quelle volume|de heures|\b1 montage identiques/.test(q.statement),q.statement);
    assert(!/\b1 (?:opération|manche|mouvement de stock|ajustement|étape) identiques|une seule (?:mouvement|ajustement)|ayant chacune/.test(q.statement),q.statement);
    const raw=q.kind==='fraction'?[q.expected]:q.answers.map(E.fmt);
    assert(E.grade(q,raw).correct,q.statement);
    if(q.kind!=='fraction')assert(!E.grade(q,q.answers.map(n=>E.fmt(n+1))).correct,q.statement);
   }
   assert.equal(statements.size,5,s.code+' : cinq situations distinctes pour les mêmes paramètres');
  }
 }
 const worksheet=E.printExercises([s.code],2,10,'problems');
 assert.equal(new Set(worksheet.slice(0,5).map(p=>p.problemType)).size,5,s.code+' : rotation sur la fiche');
 for(let i=1;i<worksheet.length;i++)assert.notEqual(worksheet[i].problemType,worksheet[i-1].problemType,s.code);
 const training=E.includeProblems(E.generate([s.code],2,30,'print'));
 assert(training.filter(p=>p.statement).every(p=>Number.isInteger(p.problemVariant)));
 if(s.code!=='CV06')assert.equal(new Set(training.filter(p=>p.statement).slice(0,5).map(p=>p.problemType)).size,5,s.code+' : rotation en entraînement');
 const validation=E.includeProblems(E.completeSession(s.code)).filter(p=>p.phase==='validation');
 assert(validation.every(p=>!p.statement),'La validation conserve son format existant.');
}
const zero=E.makeProblem('PC09',{a:1,b:0,op:'*'},1);
for(let i=0;i<5;i++){
 const p=E.contextualize(zero,i);
 assert(p.statement.includes('reste vide.'));
 assert(E.grade(p,['0']).correct);
}
const doses=E.makeProblem('FR06',{a:1,b:2,c:3,d:4},1);
for(let i=0;i<5;i++){
 const p=E.contextualize(doses,i);
 assert(p.statement.includes('doses de référence'));
 assert(E.grade(p,['2/3']).correct);
}
for(const code of ['NE03','NE04']){
 const spec=E.poolFor(code,2).find(s=>s.a<0&&s.b<0);
 for(let i=0;i<5;i++){
  const p=E.contextualize(E.makeProblem(code,spec,2),i);
  assert(p.statement.includes('annul'));
  assert(p.statement.includes(String(Math.abs(spec.b))));
 }
}
const heavy=E.poolFor('CV03',1).find(s=>s.from==='t'&&s.n===19);
for(let i=0;i<5;i++){
 const p=E.contextualize(E.makeProblem('CV03',heavy,1),i);
 assert(!/véhicule|balance de cuisine|pont/.test(p.statement));
}
for(const code of ['EQ01','EQ02','EQ03'])for(let i=0;i<5;i++){
 const p=E.contextualize(E.makeProblem(code,E.poolFor(code,3)[0],3),i);
 assert(p.statement.includes('\nx représente '));
 assert(!/x\s*=\s*[−-]?\d/.test(p.statement));
}
for(let i=0;i<5;i++){
 const line=E.contextualize(E.makeProblem('GE07',E.poolFor('GE07',2)[0],2),i);
 assert(line.statement.includes('trajet ouvert'));
 const area=E.contextualize(E.makeProblem('GE08',E.poolFor('GE08',2)[0],2),i);
 assert(area.statement.includes('aire'));
 assert(!area.statement.includes('tour complet'));
}
console.log(`Problèmes du quotidien : ${E.catalog.skills.length} compétences × 5 situations, ${checks} contextes contrôlés, rotation, cas zéro, fractions, relatifs, unités et réponses préservées.`);
