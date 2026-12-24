const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root='static/cours/maths/geometrie/atelier-espace/';
const c={};c.window=c;vm.createContext(c);
for(const f of ['themes','diagrams','enrichment','levels','skill-index','progression','atlas-demonstrations'])vm.runInContext(fs.readFileSync(root+f+'.js','utf8'),c);
c.EspaceLevels.install(c.EspaceThemes,c.EspaceEnrichment);
const coverage=new Map();let total=0;
for(const t of c.EspaceThemes){
 const rows=c.EspaceLevels.rows(t,c.EspaceEnrichment[t.id]);total+=rows.length;
 for(const r of rows){
  assert(r.item.prompt||r.item.text);
  for(const tag of c.EspaceSkillIndex.skills(t.id,r)){assert(c.AtlasPlans.has(tag));if(!coverage.has(tag))coverage.set(tag,new Set());coverage.get(tag).add(r.kind);}
 }
 for(let i=0;i<=200;i++){const svg=c.AtlasDemonstrations.frame(t.id,i/100);assert(svg.includes('<'));assert(!/NaN|undefined|Infinity/.test(svg));}
}
assert.equal(total,547);assert.equal(c.AtlasPlans.size,56);
for(const [code,fields] of c.AtlasPlans){assert.equal(fields.length,5,code);assert(fields.every(s=>s.length>7));assert(coverage.get(code)?.has('A'),code+' exercice');assert(coverage.get(code)?.has('V'),code+' validation');assert(fs.readFileSync(root+'bilan.html','utf8').includes('>'+code+'</th>'));}
for(let i=0;i<=20;i++)for(const face of c.AtlasDemonstrations.fold(Math.PI*i/40)){for(let j=0;j<4;j++){const a=face[j],b=face[(j+1)%4];assert(Math.abs(Math.hypot(...a.map((x,k)=>x-b[k]))-1)<1e-9);}}
console.log('56 parcours, 56 codes avec validation, 547 activités, 1 608 images intermédiaires et rigidité du pliage contrôlés.');
