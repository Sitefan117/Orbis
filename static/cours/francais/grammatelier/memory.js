/* Fiches et dossiers imprimables, construits sur les mêmes codes que l'atelier. */
(() => {
  const items=[
    {code:'PH01',chapter:'PH',title:'Reconnaître une phrase',rule:'Une phrase donne un message complet. Elle commence par une majuscule et se termine par un signe de ponctuation.',example:'Le robot avance. est une phrase ; un robot bleu est un groupe de mots.',tasks:[['Le chat dort. / dans la maison','Le chat dort.'],['Les enfants jouent. / les enfants dans','Les enfants jouent.'],['Le robot avance. / un robot bleu','Le robot avance.']]},
    {code:'PH02',chapter:'PH',title:'Ponctuer une phrase',rule:'Une phrase déclarative se termine par un point. Une question se termine par un point d’interrogation.',example:'Le chat dort. Où dort le chat ?',tasks:[['Où vas-tu','?'],['Le soleil brille','.'],['Qui arrive','?']]},
    {code:'MF01',chapter:'MF',title:'Trouver le sujet',rule:'Le sujet est le groupe qui commande l’accord du verbe. Demande-toi de qui ou de quoi on parle.',example:'Dans « La pilote décolle », « La pilote » est le sujet.',tasks:[['Le renard dort','Le renard'],['Les élèves lisent','Les élèves'],['La pilote décolle','La pilote']]}
  ];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  document.querySelector('#pages').innerHTML=items.map(s=>`<article class="memo-page paper" id="${s.code}" data-chapter="${s.chapter}"><p class="eyebrow">${s.chapter==='PH'?'LA PHRASE':'LES MOTS ET LEURS FONCTIONS'}</p><h2><span class="code">${s.code}</span> ${esc(s.title)}</h2><section class="notice"><h3>Je retiens</h3><p>${esc(s.rule)}</p><h3>Exemple</h3><p>${esc(s.example)}</p></section><section class="course-exercises"><h3>Je m’entraîne</h3><ol>${s.tasks.map(([prompt])=>`<li>${esc(prompt)}<div class="paper-work"></div>Réponse : ____________________</li>`).join('')}</ol></section><section class="answer-key"><h3>Corrigé expliqué</h3><ol>${s.tasks.map(([prompt,answer])=>`<li>${esc(prompt)} → <strong>${esc(answer)}</strong>. ${esc(s.rule)}</li>`).join('')}</ol></section><a href="index.html?skill=${s.code}">M’entraîner sur ${s.code} →</a></article>`).join('');
  const params=new URLSearchParams(location.search),requested=new Set((params.get('skills')||'').split(','));
  document.querySelectorAll('[data-course-skill]').forEach(c=>c.checked=requested.has(c.value));
  const chapter=document.querySelector('#memo-chapter'),skill=document.querySelector('#memo-skill');
  function filter(){document.querySelectorAll('.memo-page').forEach(p=>p.hidden=(chapter.value!=='all'&&p.dataset.chapter!==chapter.value)||(skill.value!=='all'&&p.id!==skill.value));}
  chapter.onchange=()=>{skill.value='all';filter();};skill.onchange=filter;
  function print(kind){const chosen=new Set([...document.querySelectorAll('[data-course-skill]:checked')].map(c=>c.value));if(!chosen.size){document.querySelector('#course-error').textContent='Choisis au moins une compétence.';return;}document.querySelectorAll('.memo-page').forEach(p=>{p.classList.toggle('chosen',chosen.has(p.id));p.hidden=!chosen.has(p.id);});document.body.dataset.printKind=kind;window.print();}
  document.querySelector('#print-course').onclick=()=>print('course');document.querySelector('#print-answers').onclick=()=>print('course-answers');window.addEventListener('afterprint',()=>{document.body.removeAttribute('data-print-kind');filter();});
  if(location.hash==='#course-builder')document.querySelector('#course-builder').open=true;
  else if(items.some(s=>'#'+s.code===location.hash)){skill.value=location.hash.slice(1);filter();}
})();
