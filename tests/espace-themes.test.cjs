const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const sandbox = {};
vm.runInNewContext(fs.readFileSync('static/cours/maths/geometrie/atelier-espace/themes.js', 'utf8'), sandbox);
const themes = sandbox.EspaceThemes;
const skills = fs.readFileSync('src/lib/orbis/teacher/espace-skills.ts','utf8');
const known = new Set([...skills.matchAll(/\['([A-Z]{2}\d{2})',/g)].map(match=>match[1]));
assert.equal(themes.length,8);
assert.equal(new Set(themes.map(t=>t.id)).size,themes.length);
for (const theme of themes) {
  assert(theme.id && theme.title && theme.intro);
  assert(theme.theory.length>=3,`${theme.id} : théorie insuffisante`);
  assert(theme.examples.length>=2,`${theme.id} : exemples insuffisants`);
  assert.equal(theme.questions.length,25,`${theme.id} : nombre de questions`);
  assert.equal(theme.tasks.length,25,`${theme.id} : nombre d'activités`);
  for(const code of theme.codes) assert(known.has(code),`${theme.id} : code inconnu ${code}`);
  for(const [i,q] of theme.questions.entries()){
    assert(['choice','multiple'].includes(q.kind)); assert(q.prompt && q.explanation);
    assert(q.choices.length>=3,`${theme.id}/${i}: choix`);
    assert.equal(new Set(q.choices).size,q.choices.length,`${theme.id}/${i}: choix doublons`);
    const answers=q.kind==='multiple'?q.answers:[q.answer];
    assert(answers.length>0 && answers.length<q.choices.length,`${theme.id}/${i}: quantité de réponses`);
    assert.equal(new Set(answers).size,answers.length);
    assert(answers.every(answer=>q.choices.includes(answer)),`${theme.id}/${i}: réponse absente`);
  }
  for(const task of theme.tasks){assert.equal(task.kind,'practice');assert(task.prompt && task.guidance && task.skills.length);for(const code of task.skills)assert(known.has(code),`${theme.id}: ${code} inconnu`);}
}
const get = (id,word)=>themes.find(t=>t.id===id).questions.find(q=>q.prompt.includes(word));
assert.equal(get('constructions','diamètre 8').answer,'4 cm');
assert.equal(get('transformations','0,5').answer,'3 cm');
assert.equal(get('droites-angles','120°').answer,'Obtus');
assert.equal(get('solides','arêtes possède un cube').answer,'12');
assert.equal(get('defis','séparés de 8').answer,'Non');
const covered = new Set(themes.flatMap(theme=>theme.tasks.flatMap(task=>task.skills)));
const memo=fs.readFileSync('static/cours/maths/geometrie/atelier-espace/aide-memoire.html','utf8');
const memoryCodes=new Set([...memo.matchAll(/data-codes="([^"]+)"/g)].flatMap(m=>m[1].split(' ')));
const bilan=fs.readFileSync('static/cours/maths/geometrie/atelier-espace/bilan.html','utf8');
assert.equal(known.size,56);
for(const code of known){assert(covered.has(code),code+' sans activité');assert(memoryCodes.has(code),code+' sans rappel');assert(bilan.includes('>'+code+'</th>'),code+' absent du bilan');}
const html=fs.readFileSync('static/cours/maths/geometrie/atelier-espace/index.html','utf8');
const js=fs.readFileSync('static/cours/maths/geometrie/atelier-espace/app.js','utf8');
assert(html.includes('data-orbis-navigation-only'));
assert(js.includes("document.body.dataset.print='student'") && js.includes("document.body.dataset.print='teacher'"));
console.log(`Atelier Espace : ${themes.length} thèmes, ${themes.reduce((n,t)=>n+t.questions.length,0)} questions et ${themes.reduce((n,t)=>n+t.tasks.length,0)} activités contrôlées.`);
