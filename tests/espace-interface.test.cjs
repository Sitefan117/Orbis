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
const selectors=['#home','#lesson','#lesson-title','#intro','.answer-title','#theory','#examples','#questions','#tasks','#answer-list','#task-answers','#diagram','#theme-list','#back','#print-student','#print-teacher','#home h1','#continuation-links','#select-all','#select-none','#include-theory','#worked','#validation-tasks','#validation-answers','#home-level','#lesson-level','#level-count','#tab-theory','#tab-exercises','#tab-validation','#comprendre','#panel-exercices','#validation','#atlas-demonstration'];
const nodes=Object.fromEntries(selectors.map(s=>[s,new Node()]));
let scrolled=null;
const document={getElementById(id){return {scrollIntoView(){scrolled=id;}}},querySelector:s=>{assert(nodes[s],`Sélecteur manquant ${s}`);return nodes[s]},createElement:t=>new Node(t),createElementNS:(_,t)=>new Node(t),body:new Node('body')};
const location={href:'https://orbis.example/cours/maths/geometrie/atelier-espace/index.html',hash:''};
const history={replaceState:(_a,_b,url)=>location.href=String(url)};
const events={};
const window={addEventListener(k,fn){events[k]=fn},print(){window.printed=(window.printed||0)+1}};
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
  assert.equal(nodes['#tab-theory'].attrs['aria-selected'],'true');
  nodes['#tab-exercises'].listeners.click();
  assert.equal(nodes['#panel-exercices'].dataset.tabHidden,'false');
  assert.equal(nodes['#comprendre'].dataset.tabHidden,'true');
  nodes['#tab-exercises'].listeners.keydown({key:'ArrowRight',preventDefault(){}});
  assert.equal(nodes['#validation'].dataset.tabHidden,'false');
  assert.equal(nodes['#tab-validation'].attrs['aria-selected'],'true');
  nodes['#tab-theory'].listeners.click();
  assert.equal(nodes['#validation'].dataset.tabHidden,'true');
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
    nodes['#tab-validation'].listeners.click();nodes['#tab-exercises'].listeners.click();
    assert(answerInputs.every(input=>input.checked));
    assert.match(feedback.textContent,/Bien joué/,`${theme.id} ${qi} : bonne réponse refusée`);
    for(const input of inputs)input.checked=false;
    inputs.find(input=>!correct.includes(input.value)).checked=true;
    form.listeners.submit({preventDefault(){}});
    assert.match(feedback.textContent,/pas encore/,`${theme.id} ${qi} : mauvaise réponse acceptée`);
  }
}
location.hash='#validation-defis-1';events.hashchange();assert.equal(nodes['#tab-validation'].attrs['aria-selected'],'true');assert.equal(scrolled,'validation-defis-1');
location.hash='#activity-defis-1';events.hashchange();assert.equal(nodes['#tab-exercises'].attrs['aria-selected'],'true');assert.equal(scrolled,'activity-defis-1');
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
console.log('Atlas : 8 thèmes, 200 bonnes réponses, 200 réponses erronées, onglets, conservation des réponses, ancres, niveaux et deux commandes d’impression testés sans navigateur.');
// Separate teacher controller uses the same counts and makes explicit preparation links.
for(const selector of ['#teacher-level','#teacher-themes','#download-all','#download-status'])nodes[selector]=new Node();
nodes['#teacher-level'].value='all';
let downloaded=0;window.EspaceExport={download(){downloaded++}};
vm.runInContext(fs.readFileSync('static/cours/maths/geometrie/atelier-espace/enseignant.js','utf8'),sandbox);
assert.equal(nodes['#teacher-themes'].children.length,8);
assert.equal(nodes['#teacher-themes'].children.reduce((total,row)=>total+row.children.slice(1,4).reduce((s,c)=>s+Number(c.textContent),0),0),505);
nodes['#teacher-level'].value='9';nodes['#teacher-level'].listeners.change();
assert(nodes['#teacher-themes'].children.every(r=>r.children[4].children[0].href.includes('level=9&mode=enseignant')));
nodes['#download-all'].listeners.click();assert.equal(downloaded,1);
console.log('Atlas : page enseignant, 505 activités, préparation 9H et téléchargement contrôlés.');
// All seven HTML geometry supports use Atlas comfort and a shared visual layer.
const path=require('node:path');
const geometry='static/cours/maths/geometrie';
function htmlPages(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?htmlPages(path.join(dir,e.name)):e.name.endsWith('.html')?[path.join(dir,e.name)]:[]);}
const pages=htmlPages(geometry);
assert.equal(pages.length,7);
for(const page of pages){
 const html=fs.readFileSync(page,'utf8');
 assert.match(html,/data-atlas-comfort/,page);
 assert.match(html,/href="[^"]*atlas\.css"/,page);
 assert.match(html,/src="[^"]*atlas-comfort\.js"/,page);
}
const home=fs.readFileSync(geometry+'/atelier-espace/index.html','utf8');
const memo=fs.readFileSync(geometry+'/atelier-espace/aide-memoire.html','utf8');
for(const theme of window.EspaceThemes){
 assert(home.includes('?theme='+theme.id+'#atlas-demonstration'),theme.id);
 assert(memo.includes('?theme='+theme.id+'#atlas-demonstration'),theme.id);
}
assert.equal((memo.match(/class="atlas-plate"/g)||[]).length,8);
location.hash='#atlas-demonstration';events.hashchange();
assert.equal(nodes['#tab-theory'].attrs['aria-selected'],'true');
assert.equal(scrolled,'atlas-demonstration');
console.log('Atlas : 7 pages harmonisées, 8 liens de démonstration depuis l’accueil et l’aide-mémoire.');
