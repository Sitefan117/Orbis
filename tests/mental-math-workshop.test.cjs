const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=process.argv[2]?path.resolve(process.argv[2]):path.resolve(__dirname,'../static/cours/maths/calcul-mental/atelier');
const ctx=vm.createContext({MentalRefonte:{register(){},filter(_skill,pool){return pool;}},MentalAlgebra:{register(){}}});for(const file of ['catalogue','applied','extensions','problems','engine','theory','extension-pages'])vm.runInContext(fs.readFileSync(path.join(root,'assets',file+'.js'),'utf8'),ctx);const E=ctx.MentalEngine;
const legacy=E.catalog.skills.filter(s=>!s.extension), extensions=E.catalog.skills.filter(s=>s.extension);
let cases=0;assert.equal(legacy.length,52);assert.equal(extensions.length,43);assert.equal(new Set(E.catalog.skills.map(s=>s.code)).size,E.catalog.skills.length);
for(const s of legacy){assert(s.method1&&s.method2&&s.manipulation);for(const level of [1,2,3]){
 const pool=E.poolFor(s.code,level);assert(pool.length>0);
 for(const spec of pool){const p=E.makeProblem(s.code,spec);cases++;assert(p.answers.every(n=>Number.isFinite(n)&&n>=0),p.key);assert(!(p.op==='/'&&p.b===0));
 let expected=p.op==='+'?p.a+p.b:p.op==='-'?p.a-p.b:p.op==='*'?p.a*p.b:p.a/p.b;
 if(p.kind==='remainder'){assert.equal(p.answers[0]*p.b+p.answers[1],p.a);assert(p.answers[1]>=0&&p.answers[1]<p.b);}
 else if(p.kind==='estimate'){const a=Math.round(p.a/p.unit)*p.unit,b=Math.round(p.b/p.unit)*p.unit;assert.equal(p.answers[0],p.op==='+'?a+b:a-b);assert.equal(p.answers[1],expected);}
 else assert(Math.abs(expected-p.answers[0])<1e-7,p.key);
 assert(E.grade(p,p.answers.map(E.fmt)).correct,p.key);assert(!E.grade(p,p.answers.map(n=>String(n+1))).correct,p.key);assert(!E.grade(p,p.answers.map(()=>'' )).valid);
 const a=E.strategy(p),diagram=E.diagram(p);assert(a.h2&&a.h3&&a.steps.length>=2);for(const text of [p.prompt,a.h2,a.h3,...a.steps,diagram]){assert(!/undefined|NaN|Infinity/.test(text),p.key);assert(!text.includes('□'),p.key);}
 if(p.op==='/'&&!['divide-power','decimal-divide10'].includes(p.family)){assert(diagram.includes('1 · Le tas de'),p.key);assert(diagram.includes('2 · Je partage en'),p.key);if(p.kind==='remainder')assert(diagram.includes(`${E.fmt(p.a)} = ${E.fmt(p.b)} ×`),p.key);}
 if(['times-power','divide-power','decimal-times10','decimal-divide10'].includes(p.family))assert(diagram.includes('Valeur de position'),p.key);
 if(['hundreds-add','hundreds-sub'].includes(p.family))assert(diagram.includes('Tableau de numération'),p.key);
 else if(['decimal-add','decimal-sub'].includes(p.family))assert(diagram.includes('unités-dixièmes'),p.key);
 else if((p.op==='+'||p.op==='-')&&p.kind!=='estimate')assert(diagram.includes('Droite graduée'),p.key);
 if(p.family==='times25')assert(diagram.includes('Quatre groupes de 25'),p.key);
 }
 for(const n of [10,20,30,52])for(const mode of ['print','drill']){const qs=E.generate([s.code],level,n,mode);assert.equal(qs.length,n);assert(qs.every(q=>q.code===s.code));}
}}
for(const s of E.catalog.skills){const sequence=E.completeSession(s.code,()=>0.37);assert.equal(sequence.length,9,s.code);assert.deepEqual([...sequence].map(q=>q.level),[1,1,2,2,3,3,3,3,3]);assert.deepEqual([...sequence].map(q=>q.phase),['practice','practice','practice','practice','practice','practice','validation','validation','validation']);assert.equal(sequence.filter(q=>q.phase==='validation').length,3);}
for(const size of [1,3,7,10,20,30,52])for(const n of [10,20,30,52]){const codes=E.catalog.skills.slice(0,size).map(s=>s.code);if(size>n){assert.throws(()=>E.generate(codes,2,n));continue;}
 const qs=E.generate(codes,2,n,'print');assert.equal(qs.length,n);const counts=codes.map(c=>qs.filter(q=>q.code===c).length);assert(Math.max(...counts)-Math.min(...counts)<=1);assert(counts.every(n=>n>=1));assert.equal(new Set(qs.map(q=>q.code)).size,size);
 const indices=qs.map(q=>codes.indexOf(q.code));assert(indices.every((n,i)=>i===0||n>=indices[i-1]));}
for(const codes of [[],['UNKNOWN']])assert.throws(()=>E.generate(codes,1,10));
assert.equal(E.numeric(' 2,5 '),2.5);for(const raw of ['','2e3','1/2','NaN','2,3,4'])assert.equal(E.numeric(raw),null);
const qs=E.generate(['PC01','DM02'],1,10);const sum=E.summary(qs,[{code:'PC01',correct:true,hints:0},{code:'PC01',correct:true,hints:2},{code:'DM02',correct:false,hints:0}]);
assert.equal(sum.done,3);assert.equal(sum.independent,1);assert.equal(sum.aided,1);assert.equal(sum.corrected,1);assert.equal(sum.planned,10);
const courseQs=E.completeSession('PC01',()=>0.25),courseRecords=courseQs.map((q,i)=>({code:q.code,correct:i!==7,hints:0,phase:q.phase})),courseSum=E.summary(courseQs,courseRecords);assert.equal(courseSum.validationDone,3);assert.equal(courseSum.validationCorrect,2);assert.equal(courseSum.skills[0].validationCorrect,2);
const memo=fs.readFileSync(path.join(root,'aide-memoire.html'),'utf8');for(const s of legacy)assert(memo.includes('id="'+s.code+'"'));assert(memo.includes('data-course-skill'));assert(memo.includes('course-print'));assert(memo.includes('Créer un dossier : théorie, exercices et validation'));assert.equal((memo.match(/class="course-theory"/g)||[]).length,52);assert.equal((memo.match(/class="course-exercises"/g)||[]).length,52);assert.equal((memo.match(/class="course-validation"/g)||[]).length,52);assert.equal((memo.match(/class="course-answer-key"/g)||[]).length,52);assert.equal((memo.match(/Douze exercices progressifs\./g)||[]).length,52);assert.equal((memo.match(/Réalise ces six calculs/g)||[]).length,52);assert(memo.includes('Imprimer le dossier complet'));assert(memo.includes('Imprimer le corrigé'));
for(const match of memo.matchAll(/<article class="memo-page" id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)){const [,code,body]=match,exercises=body.match(/<section class="course-exercises">([\s\S]*?)<\/section>/)[1],validation=body.match(/<section class="course-validation">([\s\S]*?)<\/section>/)[1],exercisePrompts=[...exercises.matchAll(/<li><strong>(.*?)<\/strong>/g)].map(item=>item[1]),validationPrompts=[...validation.matchAll(/<li><strong>(.*?)<\/strong>/g)].map(item=>item[1]),all=[...exercisePrompts,...validationPrompts];assert.equal(exercisePrompts.length,12,code);assert.equal(validationPrompts.length,6,code);assert.equal(new Set(all).size,18,code+' contient un doublon');}
assert(!memo.includes('□'));assert(memo.includes('Orientation portrait nécessaire'));
const app=fs.readFileSync(path.join(root,'assets','app.js'),'utf8');assert(app.includes('Clavier numérique intégré'));assert(app.includes("$('#select-all')"));assert(!app.includes('class="chapter" open'));
assert(app.includes("$('#count').value=String(C.skills.length)"));assert(app.includes('Imprimer ce calcul'));assert(app.includes("mode==='course'"));assert(app.includes('Imprimer la théorie'));assert(app.includes('validation finale'));
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(index.includes('name="mode" value="course"'));assert(index.includes('name="mode" value="theory-print"'));assert(app.includes('aide-memoire.html?skills='));assert(app.includes("encodeURIComponent(codes.join(','))"));
assert(index.includes('data-orbis-course-id="calcul-mental-atelier"'));
assert(E.poolFor('LM07',3).some(p=>p.b===1000));assert(E.poolFor('DM06',3).some(p=>p.b===1000));assert(E.poolFor('CD03',3).some(p=>p.b===1000));assert(E.poolFor('CD04',3).some(p=>p.b===1000));
for(const p of [E.makeProblem('DC04',{a:23,b:9,op:'+'},2),E.makeProblem('DC05',{a:45,b:9,op:'-'},2)]){const diagram=E.diagram(p);assert(diagram.includes('chaque graduation vaut une unité'),p.prompt);assert(diagram.includes('>25<')||diagram.includes('>40<'),p.prompt);}
for(const code of ['TM01','TM02','TM03','TM04','TM05','TM06','TM07','TM08']){const p=E.makeProblem(code,E.poolFor(code,2).find(x=>x.a===5),2),a=E.strategy(p);assert(!a.h3.includes('0 groupe'),code);}
for(const code of ['TM01','TM02','TM03','TM04','TM05','TM06','TM07','TM08'])for(const level of [1,2,3]){const factors=E.poolFor(code,level).map(p=>p.a);assert.equal(Math.min(...factors),1,code);assert.equal(Math.max(...factors),10,`${code} niveau ${level}`);}
assert(app.includes('paper-question-list'));assert(!app.includes('${index+1}. ${escape(p.prompt)}'));
for(const match of memo.matchAll(/<section class="course-(?:exercises|validation)">([\s\S]*?)<\/section>/g)){assert(match[1].includes('<ul>'));assert(!match[1].includes('<ol>'));}
assert(!E.catalog.skills.find(s=>s.code==='PC02').manipulation.includes('Retires-en'));
const teacher=fs.readFileSync(path.join(__dirname,'../src/lib/orbis/teacher/CompetencyTracker.svelte'),'utf8');
const order=E.recommended(E.catalog.skills.map(s=>s.code));
assert.equal(order.length,E.catalog.skills.length);
for(const s of E.catalog.skills){
 assert(teacher.includes(`'${s.code}'`)||['TM','DR'].includes(s.chapter),s.code);
 for(const pre of s.prerequisites)assert(order.includes(pre)&&order.indexOf(pre)<order.indexOf(s.code),s.code);
 assert(E.includeProblems(E.generate([s.code],1,10)).some(p=>p.statement));
 assert(E.includeProblems(E.completeSession(s.code)).filter(p=>p.phase==='validation').every(p=>!p.statement));
}
for(const s of extensions){
 assert(teacher.includes(`['${s.code}','${s.title}','Maths']`),s.code);
 const dossier=ctx.MentalExtensionPages.dossierQuestions(s);
 assert.equal(dossier.length,18,s.code);
 assert.equal(new Set(dossier.map(p=>p.key)).size,18,s.code);
 for(const level of [1,2,3]){
  const pool=E.poolFor(s.code,level);
  assert(pool.length>=6,s.code);
  for(const spec of pool){
   const p=E.makeProblem(s.code,spec,level);
   if(s.type==='exchange'){
    const rank=spec.rank??s.rank??(level===3?100:10);
    const left=Math.floor(spec.left*rank+1e-8),right=Math.round(spec.right*rank);
    const result=left+(s.subtract?-right:right);
    const changed=Math.floor(result/10)!==Math.floor(left/10)+(s.subtract?-1:1)*Math.floor(right/10);
    assert.equal(changed,!s.noExchange,p.prompt);
   }
   const raw=s.type==='fraction'?[p.expected]:p.answers.map(E.fmt);
   assert(E.grade(p,raw).correct,p.prompt);
   assert(!E.grade(p,raw.map(()=>'' )).valid,p.prompt);
   assert(!/NaN|undefined|Infinity/.test(p.detail+p.expected+p.context),p.prompt);
  }
 }
}
const example=E.poolFor('CD05',1).map(spec=>E.makeProblem('CD05',spec,1)).find(p=>p.prompt==='1,2 + 0,9');
assert.equal(example.expected,'2,1');
const crosses=p=>p.op==='+'?p.a%10+p.b%10>=10:p.a%10<p.b%10;
for(const code of ['DC04','DC05']){
 for(const rng of [()=>0.17,()=>0.37,()=>0.83]){
  const series=E.generate([code],2,10,'print',rng);
  assert.equal(series.filter(crosses).length,5,code+' : mélange équilibré dès le niveau 2');
  const course=E.completeSession(code,rng).filter(p=>p.phase==='practice'&&p.level===2);
  assert.equal(course.filter(crosses).length,1,code+' : deux structures dans la séance complète');
 }
 assert(E.poolFor(code,1).every(p=>!crosses(p)));
 assert(E.poolFor(code,3).every(crosses));
}
function exchanges(left,right,subtract){
 let carry=0,count=0;
 while(left||right){const a=left%10,b=right%10;carry=Number(subtract?a-b-carry<0:a+b+carry>=10);count+=carry;left=Math.floor(left/10);right=Math.floor(right/10);}
 return count;
}
for(const code of ['DC15','DC16'])for(const level of [1,2,3])for(const spec of E.poolFor(code,level)){
 assert(exchanges(spec.left,spec.right,code==='DC16')>=2,code+' : au moins deux échanges');
 const q=E.makeProblem(code,spec,level);
 assert(q.answers[0]>=0&&q.answers[0]<10000);
}
assert(E.poolFor('DC15',2).some(s=>s.left===268&&s.right===157));
assert(E.poolFor('DC16',2).some(s=>s.left===302&&s.right===178));
for(const code of ['NE03','NE04'])for(const level of [1,2,3]){
 const pool=E.poolFor(code,level),signs=new Set();
 for(const spec of pool){
  assert.notEqual(spec.b,0);
  signs.add(`${Math.sign(spec.a)},${Math.sign(spec.b)}`);
  const q=E.makeProblem(code,spec,level),expected=code==='NE03'?spec.a*spec.b:spec.a/spec.b;
  assert.equal(q.answers[0],expected);
  assert(E.grade(q,[String(expected)]).correct);
  assert(!E.grade(q,[String(-expected)]).correct);
 }
 if(level>1)assert.equal(signs.size,4,code+' : les quatre combinaisons de signes');
 if(level>1)for(const rng of [()=>0.17,()=>0.37,()=>0.83])for(const mode of ['print','drill']){
  const series=E.generate([code],level,10,mode,rng).slice(0,4);
  assert.equal(new Set(series.map(p=>`${Math.sign(p.spec.a)},${Math.sign(p.spec.b)}`)).size,4,code+' : signes variés dès les quatre premiers exercices');
 }
}
for(const s of E.catalog.skills.filter(s=>s.chapter==='GE')){
 const units=new Set();
 for(const spec of E.poolFor(s.code,3)){
  units.add(spec.unit);const q=E.makeProblem(s.code,spec,3);
  assert(q.labels[0].endsWith(spec.unit+(spec.missing===undefined&&['GE02','GE04','GE06','GE08','GE09'].includes(s.code)?'²':'')));
  assert(q.figure.includes(' '+spec.unit));
  if(spec.unit!=='m')assert(!/\d m(?:²)?[< ,]/.test(q.figure+q.prompt+q.detail));
 }
 assert.deepEqual([...units].sort(),['cm','dm','m','mm']);
}
const tariffs=E.contextualize(E.makeProblem('EQ03',{a:6,b:6,c:1,d:56,x:10},1),0);
assert(tariffs.statement.includes('\n\nTarif A\n6 CHF par partie.\n6 CHF de frais fixes.\n\nTarif B\n'));
assert(!tariffs.statement.includes('x = 10'));
assert(ctx.MentalExtensionPages.page(E.byCode.get('EQ03'),true).includes('\nTarif A\n'));
for(const level of [1,2,3]){
 const eq1=E.poolFor('EQ01',level);
 assert(eq1.some(s=>s.b>0&&s.a===1));
 assert(eq1.some(s=>s.b<0));
 assert(eq1.some(s=>s.a>1&&s.b===0));
 assert(eq1.some(s=>s.form==='divide'));
 const eq2=E.poolFor('EQ02',level);
 assert(eq2.some(s=>s.b>0&&!s.form));
 assert(eq2.some(s=>s.b<0&&!s.form));
 assert(eq2.some(s=>s.form==='split-add'));
 assert(eq2.some(s=>s.form==='split-sub'));
 for(const code of ['GE01','GE02','GE07']){
  const pool=E.poolFor(code,level);
  assert(pool.some(s=>s.missing===undefined));
  assert.equal(pool.some(s=>s.missing!==undefined),level>=2);
  if(level>=2)for(const rng of [()=>0.17,()=>0.83]){
   const first=E.generate([code],level,10,'print',rng).slice(0,2);
   assert.equal(new Set(first.map(p=>p.spec.missing===undefined)).size,2,code+' : direct et inverse');
  }
 }
}
for(const code of ['EQ01','EQ02']){
 const first=E.generate([code],2,10,'print',()=>0.37).slice(0,4);
 assert.equal(new Set(first.map(p=>p.spec.form??(p.spec.a>1&&code==='EQ01'?'multiplier':p.spec.b<0?'soustraire':'additionner'))).size,4,code+' : quatre formes dès la première série');
}
for(const code of ['GE01','GE02','GE07']){
 const spec=E.poolFor(code,3).find(s=>s.missing!==undefined&&s.unit==='cm'&&(s.shape==='line'?s.lengths.filter(n=>n===s.lengths[s.missing]).length===1:s.w!==s.h));
 const p=E.makeProblem(code,spec,3),story=E.contextualize(p,2);
 assert(p.figure.includes('? cm'));
 assert(p.figure.includes('inconnue'));
 assert(story.statement.includes('\n'));
 assert(story.statement.includes('« ? »'));
 assert(p.prompt.includes('Retrouve'));
 assert(E.grade(p,[E.fmt(p.answers[0])]).correct);
 assert(!E.grade(p,[E.fmt(p.answers[0]+1)]).correct);
 if(code==='GE07')assert(!p.figure.includes(`${E.fmt(p.answers[0])} cm`));
 else assert(!p.figure.includes(`${E.fmt(spec.h)} cm`));
}
assert(E.poolFor('GE07',3).some(s=>s.lengths.some(n=>!Number.isInteger(n))));
for(const s of E.catalog.skills.filter(s=>s.chapter==='FR'))assert(E.makeProblem(s.code,E.poolFor(s.code,1)[0],1).labels.every(label=>label==='Réponse'));
const metricFamilies={CV01:['km','hm','dam','m','dm','cm','mm'],CV02:['kL','hL','daL','L','dL','cL','mL'],CV03:['kg','hg','dag','g','dg','cg','mg']};
for(const [code,units] of Object.entries(metricFamilies))for(const level of [1,2,3]){
 const pool=E.poolFor(code,level),pairs=new Set(pool.map(s=>s.from+'>'+s.to));
 for(const from of units)for(const to of units)if(from!==to)assert(pairs.has(from+'>'+to),`${code} : ${from} → ${to}, niveau ${level}`);
 for(const spec of pool){
  if(spec.from==='t'||spec.to==='t')continue;
  const expected=spec.n*10**(units.indexOf(spec.to)-units.indexOf(spec.from));
  const q=E.makeProblem(code,spec,level);
  assert(Math.abs(q.answers[0]-expected)<=Math.max(1e-8,Math.abs(expected)*1e-12),q.key);
  assert(q.answers[0]>0,q.key);
 }
}
for(const code of ['CV01','CV02','CV03','CV06'])for(const mode of ['print','drill']){
 const questions=E.generate([code],2,mode==='print'?12:20,mode,()=>0.37);
 assert.equal(questions.filter(p=>p.spec.usual).length,questions.length*0.75,code+' : priorité aux unités usuelles');
 assert(questions.some(p=>!p.spec.usual),code+' : présence des autres unités');
 if(code==='CV06'){
  const counts=Object.keys(metricFamilies).map(c=>questions.filter(p=>p.spec.measureCode===c).length);
  assert(Math.max(...counts)-Math.min(...counts)<=1);
  const contexts=E.includeProblems(questions).filter(p=>p.statement);
  assert.equal(new Set(contexts.map(p=>p.spec.measureCode)).size,3,'Problèmes des trois grandeurs');
 }
}
const mixedDossier=ctx.MentalExtensionPages.dossierQuestions(E.byCode.get('CV06'));
assert.equal(new Set(mixedDossier.map(p=>p.spec.measureCode)).size,3);
const tinySpec=E.poolFor('CV01',3).find(s=>s.from==='mm'&&s.to==='km'&&s.n===2);
assert(tinySpec);
const tiny=E.makeProblem('CV01',tinySpec,3);
assert.equal(tiny.answers[0],0.000002);
assert(E.grade(tiny,['0,000002']).correct);
assert(!E.grade(tiny,['0,00000202']).correct);
assert(!E.grade(tiny,['0']).correct);
const rational=E.makeProblem('FR01',{a:1,b:4,c:1,d:4},1);
assert(E.grade(rational,['2/4']).correct);
assert(!E.grade(rational,['1/0']).valid);
assert(!E.grade(rational,['1/3']).correct);
for(const count of [10,20,30,52,E.catalog.skills.length]){
 const codes=count===E.catalog.skills.length?E.catalog.skills.map(s=>s.code):['CD05','FR01'];
 assert.equal(E.generate(codes,1,count,'print').length,count);
 assert(E.includeProblems(E.generate(codes,1,count,'print')).some(question=>question.statement));
}
const customCodes=['CD05','FR01','PO01'];
const customTotal=E.generate(customCodes,1,17,'print');
assert.equal(customTotal.length,17);
assert.deepEqual(customCodes.map(code=>customTotal.filter(question=>question.code===code).length).sort(),[5,6,6]);
const perSkill=E.generate(customCodes,1,customCodes.length*4,'print');
assert(customCodes.every(code=>perSkill.filter(question=>question.code===code).length===4));
assert.equal(E.generate(['CD05'],1,1,'print').length,1);
assert.equal(E.generate(['FR01'],1,E.printLimit,'print').length,E.printLimit);
for(const count of [0,2.5,NaN,E.printLimit+1])assert.throws(()=>E.generate(['FR01'],1,count,'print'));
assert.throws(()=>E.generate(customCodes,1,2,'print'),/3 compétences pour 2 calculs/);
assert.throws(()=>E.generate(customCodes,1,17,'drill'),/dans la liste/);
const plainSheet=E.printExercises(customCodes,1,12,'calculations');
const problemSheet=E.printExercises(customCodes,1,12,'problems');
const mixedSheet=E.printExercises(customCodes,1,12,'both');
assert.equal(plainSheet.length,12);
assert(plainSheet.every(question=>!question.statement));
assert.equal(problemSheet.length,12);
assert(problemSheet.every(question=>question.statement));
assert.equal(mixedSheet.length,24);
for(const code of customCodes){
 const group=mixedSheet.filter(question=>question.code===code);
 assert.equal(group.length,8);
 assert(group.slice(0,4).every(question=>!question.statement));
 assert(group.slice(4).every(question=>question.statement));
}
assert.throws(()=>E.printExercises(['FR01'],1,501,'both'),/1000 exercices/);
const applied=extensions.filter(s=>['CV','EQ','GE'].includes(s.chapter));
assert.equal(applied.length,18);
const compoundPractice=ctx.MentalExtensionPages.dossierQuestions(E.byCode.get('GE06')).filter(p=>p.level===3&&p.phase==='practice');
assert.deepEqual([...new Set(compoundPractice.map(p=>p.spec.shape))].sort(),['L','U','house']);
const durationPractice=ctx.MentalExtensionPages.dossierQuestions(E.byCode.get('CV04')).filter(p=>p.phase==='practice');
assert(durationPractice.some(p=>p.spec.reverse&&p.labels.length===2));
for(const s of applied)for(const level of [1,2,3])for(const spec of E.poolFor(s.code,level)){
 const p=E.makeProblem(s.code,spec,level);
 assert(p.context&&p.labels.length===p.answers.length,p.key);
 assert.deepEqual([...E.contextualize(p).answers],[...p.answers],p.key);
 if(s.chapter==='EQ'){
  const {x,a,b,c,d}=spec;
  assert.notEqual(a,c,p.key);
  assert.equal(spec.form?(x+b)/spec.divisor:a*x+b,c*x+d,p.key);
  assert(!/x\s*=\s*[-−]?\d/.test(E.hints(p).join(' ')),p.key);
 }else if(s.chapter==='CV'){
  if(spec.h!==undefined)assert.deepEqual([...p.answers],spec.reverse?[spec.h,spec.min]:[spec.h*60+spec.min],p.key);
  else assert(Math.abs(p.answers[0]-(spec.from===spec.big?spec.n*spec.factor:spec.n/spec.factor))<1e-6,p.key);
 }else{
  if(s.code==='GE07'){
   assert.equal(p.answers[0],spec.missing===undefined?spec.lengths.reduce((sum,n)=>sum+n,0):spec.lengths[spec.missing]);
   assert(p.figure.includes('<polyline'));
   continue;
  }
  const points=p.figure.match(/points="([^"]+)"/)[1].split(' ').map(point=>point.split(',').map(Number));
  const len=points.length, scale=s.code==='GE09'?Math.abs(points[1][0]-points[3][0])/spec.w:Math.abs(points[1][0]-points[0][0])/spec.w;
  let perimeter=0,area=0;
  points.forEach(([x,y],i)=>{const [u,v]=points[(i+1)%len];perimeter+=Math.hypot(u-x,v-y)/scale;area+=x*v-y*u;});
  const expected=['GE02','GE04','GE06','GE08','GE09'].includes(s.code)?Math.abs(area)/(2*scale**2):perimeter;
  assert(Math.abs(p.answers[0]-(spec.missing===undefined?expected:spec.h))<1e-7,p.key);
 }
}
for(const s of legacy){
 const body=memo.match(new RegExp(`<article class="memo-page" id="${s.code}"[^>]*>([\\s\\S]*?)</article>`))[1];
 const exercises=body.match(/<section class="course-exercises">([\s\S]*?)<\/section>/)[1];
 const items=[...exercises.matchAll(/<li><strong>(.*?)<\/strong>/g)].map(m=>({textContent:m[1]}));
 const initial=items.map(i=>i.textContent);
 ctx.MentalExtensionPages.contextualizeStaticPage({id:s.code,querySelectorAll:()=>items});
 assert.equal(items.filter((item,i)=>item.textContent!==initial[i]).length,4,s.code);
}

assert.equal(E.generate(E.catalog.skills.map(s=>s.code),1,E.catalog.skills.length).length,E.catalog.skills.length);
for(const file of ['catalogue','applied','extensions','problems','engine','theory','extension-pages','tracking','app']){
 assert.match(index,new RegExp(`<script defer src="assets/${file}\\.js(?:\\?[^"<>]+)?"></script>`));
}
assert(index.includes('value="assessment"'));
assert(index.includes('data-orbis-navigation-only'));
console.log(`Calcul mental : ${cases} calculs historiques vérifiés, ${E.catalog.skills.length} compétences × 3 niveaux, nouveaux échanges, fractions, problèmes et suivi enseignant.`);
