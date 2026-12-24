(function(){
 const themes=window.EspaceThemes,extras=window.EspaceEnrichment,levels=window.EspaceLevels;
 levels.install(themes,extras);
 const sums={'6':0,'78':0,'9':0},vSums={'6':0,'78':0,'9':0},skills=new Map();
 const tbody=document.querySelector('#level-table tbody');
 const put=(row,tag,value)=>{const n=document.createElement(tag);n.textContent=value;row.append(n);return n;};
 for(const t of themes){
  const rows=levels.rows(t,extras[t.id]),tr=document.createElement('tr');put(tr,'th',t.title);
  for(const band of ['6','78','9']){
   const all=rows.filter(r=>r.band===band),n=all.length,v=all.filter(r=>r.kind==='V').length;sums[band]+=n;vSums[band]+=v;
   const td=put(tr,'td',''),a=document.createElement('a');a.href='index.html?theme='+t.id+'&level='+band;a.textContent=n+' ('+v+' V)';td.append(a);
  }
  put(tr,'td',rows.length);tbody.append(tr);
  for(const row of rows){
   for(const skill of window.EspaceSkillIndex.skills(t.id,row)){if(!skills.has(skill))skills.set(skill,[]);skills.get(skill).push({...row,theme:t});}
  }
 }
 const total=document.createElement('tr');put(total,'th','Total');for(const band of ['6','78','9'])put(total,'td',sums[band]+' ('+vSums[band]+' V)');put(total,'td',Object.values(sums).reduce((a,b)=>a+b,0));tbody.append(total);
 for(const tr of document.querySelectorAll('#code-table tbody tr')){
  const code=tr.cells[0].textContent,rows=skills.get(code)||[],cell=tr.cells[3];cell.replaceChildren();
  const line=document.createElement('p');line.textContent=rows.length+' activités · '+['6','78','9'].map(b=>levels.labels[b]+' : '+rows.filter(r=>r.band===b).length).join(' · ');cell.append(line);
  const list=document.createElement('p');
  for(const row of rows.slice(0,4)){const a=document.createElement('a');a.href='index.html?theme='+row.theme.id+'&level='+row.band+'#'+({Q:'question',A:'activity',V:'validation'})[row.kind]+'-'+row.theme.id+'-'+(row.index+1);a.textContent=row.theme.title+' '+row.id+' ('+levels.labels[row.band]+')';list.append(a,document.createTextNode(' ; '));}
  cell.append(list);
 }
})();

(function(){
 const root=document.querySelector('#parcours'),choose=document.querySelector('#plan-theme'),query=document.querySelector('#plan-search');
 const catalog=new Map([...document.querySelectorAll('#code-table tbody tr')].map(tr=>[tr.cells[0].textContent,tr.cells[1].textContent]));
 const themes=window.EspaceThemes,rows=themes.flatMap(t=>window.EspaceLevels.rows(t,window.EspaceEnrichment[t.id]).map(r=>({...r,t,codes:window.EspaceSkillIndex.skills(t.id,r)})));
 function add(p,tag,value){let n=document.createElement(tag);n.textContent=value;p.append(n);return n;}
 function link(p,label,url){let n=add(p,'a',label);n.href=url;return n;}
 for(const t of themes)add(choose,'option',t.title).value=t.id;
 for(const tr of document.querySelectorAll('#code-table tbody tr'))link(tr.cells[0],' · Parcours','#plan-'+tr.cells[0].textContent.trim());
 function clean(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
 function render(){
  root.replaceChildren();let count=0;
  for(const [code,name] of catalog){
   const group=rows.filter(r=>r.codes.includes(code)&&(!choose.value||r.t.id===choose.value));
   if(!group.length||!clean(code+' '+name).includes(clean(query.value)))continue;
   count++;const d=add(root,'details','');d.id='plan-'+code;add(d,'summary',code+' · '+name);
   const fields=window.AtlasPlans.get(code);['Prérequis','Diagnostic','Critère observable','Reprise en cas de difficulté','Prolongement'].forEach((title,i)=>{const p=add(d,'p','');add(p,'strong',title+' — ');p.append(document.createTextNode(fields[i]));});
   for(const t of themes){
    const subset=group.filter(r=>r.t===t);if(!subset.length)continue;
    const p=add(d,'p','');link(p,t.title+' · aide-mémoire','aide-memoire.html#'+t.id);
    for(const r of subset){p.append(document.createTextNode(' · '));const anchor={Q:'question',A:'activity',V:'validation'}[r.kind];const l=link(p,r.id+' ('+window.EspaceLevels.labels[r.band]+')','index.html?theme='+t.id+'&level='+r.band+'#'+anchor+'-'+t.id+'-'+(r.index+1));l.title=r.item.prompt;}
   }
   if(!group.some(r=>r.kind==='V'))add(d,'p','Aucune validation dédiée dans cette sélection. Prévoir un transfert autonome.');
  }
  document.querySelector('#plan-count').textContent=count+' compétences dans cette sélection.';
 }
 function jump(){const m=location.hash.match(/^#plan-([A-Z]{2}\d{2})$/);if(!m)return;let d=document.getElementById('plan-'+m[1]);if(!d){choose.value='';query.value='';render();d=document.getElementById('plan-'+m[1]);}if(d){d.open=true;d.scrollIntoView();d.querySelector('summary').focus();}}
 choose.onchange=render;query.oninput=render;window.addEventListener('hashchange',jump);
 const t=new URLSearchParams(location.search).get('theme');if(themes.some(x=>x.id===t))choose.value=t;render();jump();
})();
