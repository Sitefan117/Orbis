/* Vérification du contrôleur sans navigateur : l'impression visuelle reste à contrôler. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
class Node {
  constructor(tag='div'){this.tag=tag;this.children=[];this.listeners={};this.attrs={};this.hidden=false;this.value='';this.checked=false;this.dataset={};this.classList={add(){},remove(){},toggle(){}};}
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=[...items]}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,fn){this.listeners[k]=fn}
  focus(){}
  getContext(){return {clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}}}
  getBoundingClientRect(){return {left:0,top:0,width:640,height:220}}
  querySelectorAll(selector){const out=[];function walk(n){for(const c of n.children){if(c instanceof Node){if(selector==='input:checked'&&c.tag==='input'&&c.checked)out.push(c);walk(c)}}}walk(this);return out}
}
const selectors=['#home','#lesson','#lesson-title','#intro','.answer-title','#theory','#examples','#questions','#tasks','#answer-list','#task-answers','#diagram','#theme-list','#back','#print-student','#print-teacher','#home h1','#continuation-links','#select-all','#select-none','#include-theory','#worked','#validation-tasks','#validation-answers','#home-level','#lesson-level','#level-count','#download-all','#download-status'];
const nodes=Object.fromEntries(selectors.map(s=>[s,new Node()]));
const document={querySelector:s=>{assert(nodes[s],`Sélecteur manquant ${s}`);return nodes[s]},createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t),body:new Node('body')};
const location={href:'https://orbis.example/cours/maths/geometrie/atelier-espace/index.html'};
const history={replaceState:(_a,_b,url)=>location.href=String(url)};
const window={addEventListener(){},print(){window.printed=(window.printed||0)+1}};
const sandbox={document,window,location,history,URL,URLSearchParams,console};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('static/cours/maths/geometrie/atelier-espace/themes.js','utf8'),sandbox);
window.EspaceThemes=sandbox.EspaceThemes;
vm.runInContext(fs.readFileSync('static/cours/maths/geometrie/atelier-espace/diagrams.js','utf8'),sandbox);
vm.runInContext(fs.readFileSync('static/cours/maths/geometrie/atelier-espace/enrichment.js','utf8'),sandbox);
vm.runInContext(fs.readFileSync('static/cours/maths/geometrie/atelier-espace/levels.js','utf8'),sandbox);
vm.runInContext(fs.readFileSync('static/cours/maths/geometrie/atelier-espace/app.js','utf8'),sandbox);
assert.equal(nodes['#theme-list'].children.length,8);
for(const [index,card] of nodes['#theme-list'].children.entries()){
  card.listeners.click();
  const theme=window.EspaceThemes[index];
  assert.equal(nodes['#lesson-title'].textContent,theme.title);
  assert.equal(nodes['#questions'].children.length,25);
  const extra=window.EspaceEnrichment[theme.id];
  assert.equal(nodes['#tasks'].children.length,25+extra.practice.length);
  assert.equal(nodes['#validation-tasks'].children.length,extra.validation.length);
  assert.equal(nodes['#validation-answers'].children.length,extra.validation.length);
  assert(nodes['#validation-tasks'].children.every(c=>!c.children.some(n=>n.tag==='details')));
  assert(nodes['#worked'].children.length>=2);
  assert.equal(nodes['#answer-list'].children.length,25);
  for(const [qi,q] of theme.questions.entries()){
    const form=nodes['#questions'].children[qi].children.find(child=>child.tag==='form');
    const group=form.children[0]; const inputs=group.children.filter(c=>c.tag==='label').map(label=>label.children[0]);
    const correct=q.kind==='multiple'?q.answers:[q.answer];
    const answerInputs=inputs.filter(input=>correct.includes(input.value));
    for(const input of answerInputs) input.checked=true;
    form.listeners.submit({preventDefault(){}});
    const feedback=form.children.find(child=>child.attrs.role==='status');
    assert.match(feedback.textContent,/Bien joué/,`${theme.id} ${qi} : bonne réponse refusée`);
    for(const input of inputs)input.checked=false;
    inputs.find(input=>!correct.includes(input.value)).checked=true;
    form.listeners.submit({preventDefault(){}});
    assert.match(feedback.textContent,/pas encore/,`${theme.id} ${qi} : mauvaise réponse acceptée`);
  }
}
nodes['#select-none'].listeners.click();assert(nodes['#questions'].children.every(c=>c.dataset.include==='no'));assert(nodes['#task-answers'].children.every(c=>c.dataset.include==='no'));nodes['#select-all'].listeners.click();assert(nodes['#questions'].children.every(c=>c.dataset.include==='yes'));nodes['#print-student'].listeners.click();assert.equal(document.body.dataset.print,'student');
nodes['#print-teacher'].listeners.click();assert.equal(document.body.dataset.print,'teacher');
assert.equal(window.printed,2);
const allExtra=Object.values(window.EspaceEnrichment);
assert.equal(allExtra.reduce((s,e)=>s+e.practice.length,0),59);
assert.equal(allExtra.reduce((s,e)=>s+e.validation.length,0),46);
assert.equal(allExtra.reduce((s,e)=>s+e.worked.length,0),24);
nodes['#lesson-level'].value='6';nodes['#lesson-level'].listeners.change();
assert(nodes['#questions'].children.some(c=>c.dataset.levelHidden==='yes'));
assert(nodes['#validation-tasks'].children.some(c=>c.dataset.levelHidden==='no'));
nodes['#lesson-level'].value='all';nodes['#lesson-level'].listeners.change();
assert(nodes['#questions'].children.every(c=>c.dataset.levelHidden==='no'));
console.log('Atelier Espace : 8 thèmes, 200 bonnes réponses, 200 réponses erronées et deux commandes d’impression testées sans navigateur.');
