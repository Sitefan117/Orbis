/* Restore the portal link without running generic tracking on the workshop. */
(()=>{const student=new URLSearchParams(location.search).get('eleve');
document.querySelectorAll('[data-orbis-catalog-return]').forEach(link=>{
  try { const saved=JSON.parse(sessionStorage.getItem('orbis-catalog-cours')||'null');
    const candidate=new URL(saved?.href||link.href,location.href), root=new URL('../../../',location.href);
    if(candidate.origin===root.origin&&candidate.pathname===root.pathname&&candidate.searchParams.get('vue')==='cours')link.href=candidate.href;
  } catch { /* conserve le lien de retour */ }
  if(student){const url=new URL(link.href);url.searchParams.set('eleve',student);link.href=url.href;}
});
if(!student)return;
function update(){document.querySelectorAll('a[href]').forEach(a=>{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&/\/(index|aide-memoire)\.html$/.test(u.pathname)){u.searchParams.set('eleve',student);if(a.href!==u.href)a.href=u.href;}});}
update();new MutationObserver(update).observe(document.querySelector('main'),{childList:true,subtree:true});})();
