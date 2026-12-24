const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={window:{},TextEncoder,Uint8Array,DataView};vm.createContext(c);
for(const p of ['themes','diagrams','enrichment','levels','skill-index','atlas-demonstrations','export'])vm.runInContext(fs.readFileSync('static/cours/maths/geometrie/atelier-espace/'+p+'.js','utf8'),c);
const t=c.EspaceThemes,e=c.window.EspaceEnrichment,l=c.window.EspaceLevels;
l.install(t,e);l.install(t,e);
const totals={'6':0,'78':0,'9':0};let n=0;const codes=new Set();
for(const theme of t){
 const rows=l.rows(theme,e[theme.id]); n+=rows.length;
 const counts={};for(const band of ['6','78','9']) {
  const sub=rows.filter(r=>r.band===band); assert(sub.length>0);assert(sub.some(r=>r.kind==='V'),theme.id+' '+band+' sans validation');totals[band]+=sub.length;counts[band]=sub.length;
 }
 console.log(theme.id,counts,rows.length);
 for(const r of rows){const tags=c.window.EspaceSkillIndex.skills(theme.id,r);assert(tags.length);for(const s of tags){assert(/^(FP|SO|TR|RP|PG)\d{2}$/.test(s),s);codes.add(s);}}
}
assert.equal(n,505);assert.equal(codes.size,56);
const files=c.window.EspaceExport.files(t,e,c.window.EspaceDiagrams,l);assert.equal(files.length,10);
for(const [i,theme] of t.entries()){
 const file=files[i];assert(file.content.includes(theme.title));assert(file.content.includes(c.window.AtlasDemonstrations.demos[theme.id].title));assert.equal(c.window.AtlasDemonstrations.demos[theme.id].steps.length,3);
 assert(!file.content.includes('Corrigé enseignant'));assert(!file.content.includes('Voir une piste de vérification'));
 for(const r of l.rows(theme,e[theme.id]))assert(file.content.includes(r.id+' · '),r.id);
 assert.equal((file.content.match(/class="level"/g)||[]).length,l.rows(theme,e[theme.id]).length);
}
const zip=c.window.EspaceExport.zip(files);assert.equal(new DataView(zip.buffer).getUint32(0,true),0x04034b50);
if(process.env.ESPACE_ZIP_TEST)fs.writeFileSync(process.env.ESPACE_ZIP_TEST,zip);
console.log('505 activités, 56 codes et archive de 10 fichiers vérifiés.',totals);
