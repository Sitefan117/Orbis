// node --test tests/grammatelier.test.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),test=require('node:test');
const root=path.join(__dirname,'../static/cours/francais/grammatelier');
const context={};
for(const name of ['catalogue','questions','engine'])vm.runInNewContext(fs.readFileSync(path.join(root,name+'.js'),'utf8'),context);
const E=context.GrammarEngine;
test('dossier 1H–8H et prérequis',()=>{
  const seen=new Set();
  for(const skill of E.catalog.skills){
    assert(!seen.has(skill.code));
    for(const code of skill.prerequisite.match(/G\d+/g)||[])assert(seen.has(code),skill.code+' dépend de '+code);
    seen.add(skill.code);
    const bank=context.GrammarBanks[skill.code];
    assert(new Set(bank.items.map(item=>item[0])).size>=20,skill.code);
    for(const q of E.generate([skill.code],null,bank.items.length,'print')){
      assert(!q.prompt.includes('\\n'));
      assert(E.grade(q,[q.answer]).correct,q.prompt);
      assert(!E.grade(q,['']).valid);
      assert(!E.grade(q,['xxx']).correct);
    }
    const {practice,validation}=E.dossier(skill.code);
    assert.equal(practice.length,12);
    assert.equal(validation.length,6);
    assert.equal(new Set([...practice,...validation].map(q=>q.sentence)).size,18,skill.code);
    assert(validation.every(q=>q.phase==='validation'));
    assert.equal(E.completeSession(skill.code).length,12);
  }
  assert.equal(E.catalog.skills.filter(s=>!s.extra).length,42);
});
test('une question au moins par compétence, y compris au-delà de 30',()=>{
  const codes=E.catalog.skills.map(s=>s.code);
  assert.equal(new Set(E.generate(codes,null,30,'print').map(q=>q.code)).size,codes.length);
});
test('repérage autonome, ponctuation et analyse double',()=>{
  for(const code of ['G501','G503','G510'])assert(E.generate([code],null,20,'print').every(q=>!q.sentence.includes('[')));
  const q=E.generate(['G103'],null,1,'print')[0];
  assert(!E.grade(q,[q.answer.slice(0,-1)]).correct);
  const double=E.generate(['G601'],null,1,'print')[0];
  assert(!E.grade(double,[double.answer.split('|')[0]]).correct);
});
test('les schémas illustrés portent une description lisible',()=>{
  for(const {code} of E.catalog.skills){
    const figure=E.illustration(E.byCode.get(code));
    assert.match(figure,/<figure/);
    assert.match(figure,/class="model-card"/);
    assert.match(figure,/<figcaption>/);
    assert.match(E.theory(E.byCode.get(code)),/À toi/);
    assert.equal((figure.match(/data-row=/g)||[]).length,code==='G304'?1:E.byCode.get(code).visual.split('~').length);
    if(code==='G304')assert.equal((figure.match(/class="model-group"/g)||[]).length,2);
    assert(!figure.includes('undefined'));
  }
});
test('banques compatibles avec les contrôles interactifs',()=>{
  for(const [code,b] of Object.entries(context.GrammarBanks)){
    for(const [sentence,answer] of b.items){
      if(b.choices?.length)assert(b.choices.includes(answer),code+' '+answer);
      if(b.labels)assert.equal(b.labels.length,answer.split('|').length,code);
      if(['locate','verb'].includes(b.kind)){
        const normalized=sentence.toLowerCase().replace(/[.,?!]/g,'');
        assert(normalized.includes(answer.split('|')[0].toLowerCase()),sentence);
      }
    }
    for(const n of [10,20,30]){
      const qs=E.generate([code],null,n,'drill');
      assert.equal(new Set(qs.map(q=>q.sentence)).size,Math.min(n,b.items.length),code);
    }
  }
});
test('sélection et impression du dossier complet sans le navigateur',()=>{
  const els={},get=id=>els[id]??={dataset:{},scrollIntoView(){},checked:false};
  const checks=E.catalog.skills.map(s=>({dataset:{courseSkill:s.code}}));
  const pages=checks.map(s=>({id:s.dataset.courseSkill}));
  const c={GrammarEngine:E,URLSearchParams,location:{hash:'#course-builder',search:'?skills=all'},
    document:{getElementById:get,body:{dataset:{}},querySelectorAll:sel=>sel==='[data-course-skill]'?checks:pages},
    addEventListener(){},print(){}};
  c.window=c;
  vm.runInNewContext(fs.readFileSync(path.join(root,'memory.js'),'utf8'),c);
  const html=get('pages').innerHTML;
  assert(!html.includes('undefined'));
  assert.equal((html.match(/class="course-validation"/g)||[]).length,44);
  for(const id of ['print-course','print-answers']){
    get(id).onclick();
    assert.equal(pages.filter(p=>!p.hidden).length,42);
  }
  get('none').onclick();
  get('print-course').onclick();
  assert.match(get('course-error').textContent,/Coche/);
});

test('44 méthodes complètes, 88 exemples commentés et illustrés',()=>{
  const examples=new Set();
  for(const s of E.catalog.skills){
    const l=s.lesson,h=E.theory(s);
    assert(l.title.length>8&&l.explanation.length>90,s.code);
    assert.equal(l.steps.length,3,s.code);
    assert(l.steps.every(step=>step.length>15),s.code);
    assert.equal(l.examples.length,2,s.code);
    assert.notEqual(l.examples[0].question,l.examples[1].question,s.code);
    assert(l.practice.length>12,s.code);
    assert.equal((h.match(/class="worked-example"/g)||[]).length,2,s.code);
    assert.equal((h.match(/<figure/g)||[]).length,2,s.code);
    assert.equal((h.match(/Je vérifie/g)||[]).length,2,s.code);
    assert.equal((h.match(/<li>/g)||[]).length,3,s.code);
    assert(!h.includes('undefined'),s.code);
    for(const ex of l.examples){
      assert(ex.analysis.length>15&&ex.check.length>15,s.code);
      assert(ex.visual.split('~').every(row=>row.split(';').every(piece=>piece.split('|').length===2&&piece.split('|').every(Boolean))),s.code);
      assert(!examples.has(s.code+ex.question),s.code);
      examples.add(s.code+ex.question);
    }
  }
  assert.equal(examples.size,88);
});
