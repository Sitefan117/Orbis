/* Local, dependency-free ZIP export of student-only, offline, printable dossiers. */
(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const css=`
@page{size:A4;margin:15mm}*{box-sizing:border-box}body{font:16px/1.6 Verdana,Arial,sans-serif;color:#17272a;max-width:850px;margin:24px auto;padding:16px}h1{font-size:28px;line-height:1.15}h2{font-size:20px;padding:8px;border-left:5px solid;break-after:avoid}h3{font-size:15px;margin:0 0 8px;break-after:avoid}.theory h2{background:#e9f5ec;color:#207451}.practice h2{background:#eaf1fa;color:#245d9a}.validation h2{background:#faedef;color:#a12e38}.item{border:1px solid #aeb9ba;padding:10px;margin:12px 0;break-inside:avoid}.level{font-size:12px;font-weight:bold;color:#34424b;border-bottom:1px solid #aab4b8;padding-bottom:4px;margin:0 0 7px}.figure{margin:8px auto;background:#fff}.figure svg{width:100%;max-height:50mm;display:block;fill:none;stroke:#226a5b;stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round}.figure text{fill:#173d35;stroke:none;font:14px Verdana,Arial,sans-serif;text-anchor:middle}.point{fill:#173d35;stroke:none}.grid{stroke:#aac7be;stroke-width:1}figcaption{font-size:12px}.option{display:block;padding:4px 0}.box{display:inline-block;width:4mm;height:4mm;border:1px solid #222;margin-right:3mm;vertical-align:middle}.lines{height:30mm;background:repeating-linear-gradient(to bottom,transparent 0,transparent 7.5mm,#aaa 7.5mm,#aaa 7.7mm);border-bottom:1px solid #999}.drawing{height:77mm;border:1px solid #aaa;margin:8px 0;background:linear-gradient(#d7dedc 1px,transparent 1px),linear-gradient(90deg,#d7dedc 1px,transparent 1px);background-size:5mm 5mm}.footer{border-top:1px solid #999;padding:10px 0}.sheet+.sheet{break-before:page}.name{margin:20px 0}.print{padding:8px}.demo-static ol{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;padding-left:18px}.demo-static svg{display:block;width:100%;height:auto;max-height:35mm}.demo-static svg text{font:13px Verdana,Arial,sans-serif;fill:#182f42}@media screen and (max-width:600px){.demo-static ol{grid-template-columns:1fr}}@media print{body{margin:0;padding:0;max-width:none;font-size:11pt}h1{font-size:23pt}h2{font-size:16pt}h3{font-size:12pt}*{print-color-adjust:exact;-webkit-print-color-adjust:exact}.print{display:none}.validation{break-before:page}.item{margin:3mm 0;padding:3mm}.figure svg{max-height:45mm}}
`;
const figure=d=>d?`<figure class="figure"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 155" role="img" aria-label="${esc(d.label)}">${d.svg}</svg><figcaption>${esc(d.label)}</figcaption></figure>`:'';
const label=(levels,id,type,index,item)=>`<p class="level">Niveau conseillé : ${levels.labels[levels.get(id,type,index,item)]}</p>`;
const code=(type,i)=>type+String(i+1).padStart(2,'0');
const info=(title,text,diagram)=>`<article class="item"><h3>${esc(title)}</h3>${figure(diagram)}<p>${esc(text)}</p></article>`;
function demo(t){const d=root.AtlasDemonstrations?.demos[t.id];if(!d)return '';return `<article class="item demo-static"><h3>${esc(d.title)}</h3><ol>${d.steps.map(([text,shape])=>`<li><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 310 190" aria-hidden="true">${shape}</svg>${esc(text)}</li>`).join('')}</ol></article>`;}
function sheet(t,e,diagram,levels){
 const open=(item,i,kind)=>`<article class="item">${label(levels,t.id,kind,i,item)}<h3>${code(kind,i)} · ${esc(item.prompt)}</h3>${figure(item.diagram)}<div class="lines" aria-label="Espace réponse"></div>${item.sketch?'<p>Croquis ou construction (utilise une feuille séparée si nécessaire).</p><div class="drawing"></div>':''}</article>`;
 const questions=t.questions.map((q,i)=>{const k=i%q.choices.length,options=q.choices.slice(k).concat(q.choices.slice(0,k));return `<article class="item">${label(levels,t.id,'Q',i,q)}<h3>${code('Q',i)} · ${esc(q.prompt)}</h3>${q.kind==='multiple'?'<p>Plusieurs réponses possibles.</p>':''}${options.map(x=>`<span class="option"><span class="box"></span>${esc(x)}</span>`).join('')}</article>`;}).join('');
 return `<section class="sheet"><h1>${esc(t.title)}</h1><p class="name">Prénom : _____________________________ Date : _______________</p><p>${esc(t.intro)}</p><section class="theory"><h2>Théorie · Je comprends</h2>${figure(diagram)}${demo(t)}${t.theory.map(x=>info(...x)).join('')}${t.examples.map(x=>info(...x)).join('')}${e.worked.map(x=>info(x.title,x.text,x.diagram)).join('')}</section><section class="practice"><h2>Exercices · Je m’entraîne</h2>${questions}<h2>Exercices · Je manipule et je construis</h2>${t.tasks.concat(e.practice).map((x,i)=>open(x,i,'A')).join('')}</section><section class="validation"><h2>Validation · Je vérifie mes acquis</h2><p>Travaille sans aide-mémoire. Les constructions précises se font aux instruments. Les réponses ouvertes sont vérifiées avec ton enseignant·e.</p>${e.validation.map((x,i)=>open(x,i,'V')).join('')}</section><footer class="footer">Pour aller plus loin : Orbis → Cours → Atelier Espace → ${esc(t.title)}. Consulte l’aide-mémoire du thème et les missions Nexus associées.</footer></section>`;
}
const html=(title,body)=>`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${css}</style></head><body><button class="print" onclick="window.print()">Imprimer / Enregistrer en PDF</button>${body}</body></html>`;
function files(themes,extras,diagrams,levels){
 levels.install(themes,extras);
 const pages=themes.map(t=>({name:t.id+'.html',body:sheet(t,extras[t.id],diagrams[t.id],levels)}));
 return pages.map((p,i)=>({name:p.name,content:html(themes[i].title,p.body)})).concat([
 {name:'tous-les-dossiers.html',content:html('Atelier Espace — huit dossiers',pages.map(p=>p.body).join(''))},
 {name:'index.html',content:html('Dossiers élèves — Atelier Espace','<h1>Les huit dossiers élèves</h1><p>Ouvre un dossier pour le consulter ou l’imprimer. Ils sont autonomes, sans connexion Internet ni corrigés enseignants.</p><p><a href="tous-les-dossiers.html">Tous les dossiers en un document</a></p><ul>'+pages.map((p,i)=>'<li><a href="'+p.name+'">'+esc(themes[i].title)+'</a></li>').join('')+'</ul>')}
 ]);
}
function crc32(bytes){let c=0xffffffff;for(const byte of bytes){c^=byte;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function zip(entries){
 const enc=new TextEncoder(),chunks=[],central=[];let offset=0,centralSize=0;
 for(const entry of entries){
  const name=enc.encode(entry.name),data=enc.encode(entry.content),crc=crc32(data);
  const h=new Uint8Array(30+name.length),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,0x21,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true);h.set(name,30);
  const c=new Uint8Array(46+name.length),w=new DataView(c.buffer);w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,0x21,true);w.setUint32(16,crc,true);w.setUint32(20,data.length,true);w.setUint32(24,data.length,true);w.setUint16(28,name.length,true);w.setUint32(42,offset,true);c.set(name,46);
  chunks.push(h,data);central.push(c);offset+=h.length+data.length;centralSize+=c.length;
 }
 const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);
 const result=new Uint8Array(offset+centralSize+22);let at=0;for(const part of [...chunks,...central,end]){result.set(part,at);at+=part.length;}return result;
}
function download(...args){const blob=new Blob([zip(files(...args))],{type:'application/zip'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Orbis-Espace-dossiers-eleves.zip';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
root.EspaceExport={files,zip,download};
})(typeof window!=='undefined'?window:globalThis);
