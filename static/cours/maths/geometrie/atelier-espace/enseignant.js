(function(){
 'use strict';
 const themes=window.EspaceThemes, extra=window.EspaceEnrichment, levels=window.EspaceLevels;
 levels.install(themes,extra);
 const select=document.querySelector('#teacher-level'), tbody=document.querySelector('#teacher-themes');
 function render(){
   tbody.replaceChildren();
   for(const theme of themes){
     const row=document.createElement('tr'), name=document.createElement('th');name.scope='row';name.textContent=theme.title;row.append(name);
     const activities=levels.rows(theme,extra[theme.id]);
     for(const band of ['6','78','9']){const cell=document.createElement('td');cell.textContent=String(activities.filter(r=>r.band===band).length);row.append(cell);}
     const cell=document.createElement('td'), link=document.createElement('a');link.href='index.html?'+new URLSearchParams({theme:theme.id,level:select.value,mode:'enseignant'});link.textContent='Préparer le dossier';link.setAttribute('aria-label','Préparer le dossier : '+theme.title);cell.append(link);row.append(cell);tbody.append(row);
   }
 }
 select.addEventListener('change',render);render();
 document.querySelector('#download-all').addEventListener('click',()=>{
   try{window.EspaceExport.download(themes,extra,window.EspaceDiagrams,levels);document.querySelector('#download-status').textContent='Archive des huit dossiers préparée.';}
   catch(error){document.querySelector('#download-status').textContent='Téléchargement impossible. Réessaie.';console.error(error);}
 });
})();
