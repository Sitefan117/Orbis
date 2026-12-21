// Régénère uniquement le bloc théorique des pages statiques actives de l’ACM.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../static/cours/maths/calcul-mental/atelier');
function load() {
  const context = vm.createContext({});
  for (const name of ['catalogue','applied','algebra','extensions','problems','refonte','engine','theory','extension-pages']) {
    vm.runInContext(fs.readFileSync(path.join(root, 'assets', name+'.js'), 'utf8'), context, {filename:name+'.js'});
  }
  return context;
}
function update(source, {MentalEngine:E, MentalTheory:T}) {
  return source.replace(/(<article class="memo-page" id="(\w+)"[^>]*>[\s\S]*?<div class="course-theory">)[\s\S]*?(?=<section class="course-exercises">)/g,
    (whole,head,code)=>{
      const skill=E.byCode.get(code);
      if(!skill)return whole;
      return head+'\n'+T.render(skill)+'\n</div>\n';
    });
}
if (require.main===module) {
  const file=path.join(root,'aide-memoire.html');
  const source=fs.readFileSync(file,'utf8');
  const next=update(source,load());
  if((next.match(/data-model="/g)||[]).length!==44)throw Error('Nombre de pages fixes inattendu');
  if(source!==next)fs.writeFileSync(file,next);
}
module.exports={load,update,root};
