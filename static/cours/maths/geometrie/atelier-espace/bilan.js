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
