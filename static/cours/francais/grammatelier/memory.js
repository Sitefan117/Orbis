(function(){
  'use strict';
  const E=window.GrammarEngine,{esc,catalog:C}=E,$=id=>document.getElementById(id);
  const requested=new Set((new URLSearchParams(location.search).get('skills')||'').split(','));
  const chapter=$('memo-chapter'),skill=$('memo-skill'),builder=$('course-builder');
  chapter.innerHTML='<option value="all">Tous les chapitres</option>'+C.chapters.map(c=>`<option value="${c.prefix}">${esc(c.title)}</option>`).join('');
  const options=()=> {
    skill.innerHTML='<option value="all">Toutes les fiches</option>'+C.skills.filter(s=>chapter.value==='all'||s.chapter===chapter.value).map(s=>`<option value="${s.code}">${s.code} · ${esc(s.title)}</option>`).join('');
  };
  options();
  $('course-skills').innerHTML=C.chapters.map(c=>`<fieldset><legend>${esc(c.title)}</legend><div class="course-skill-grid">${C.skills.filter(s=>s.chapter===c.prefix).map(s=>`<label><input type="checkbox" data-course-skill="${s.code}">${s.code} · ${esc(s.title)}</label>`).join('')}</div></fieldset>`).join('');
  const checks=[...document.querySelectorAll('[data-course-skill]')];
  const chosen=()=>new Set(checks.filter(x=>x.checked).map(x=>x.dataset.courseSkill));
  function update(){
    const n=chosen().size;
    const bonus=Number($('include-transfer').checked);
    $('count').textContent=n+' compétence'+(n>1?'s':'')+' · '+(n*3+bonus)+' pages élève et '+(n+bonus)+' pages de corrigé';
    $('course-error').textContent='';
  }
  function select(set){
    checks.forEach(x=>x.checked=set.has(x.dataset.courseSkill)||(set.has('all')&&!E.byCode.get(x.dataset.courseSkill).extra));
    update();
  }
  $('all').onclick=()=>select(new Set(['all']));
  $('none').onclick=()=>select(new Set());
  builder.onchange=update;
  select(requested);
  const identity='<div class="identity"><span>Prénom _____________________</span><span>Date ______________</span></div>';
  const title=(s,label)=>`<div class="folio">${s.code} · ${esc(s.title)}</div><h3>${label}</h3>`;
  function exercises(s,qs,validation){
    const q=qs[0], pair=q.labels.length===2&&q.kind!=='verb';
    const task=esc(q.task);
    const items=pair?
      `<table class="grammar-grid"><thead><tr><th>Phrase ou groupe</th><th>${q.labels[0]}</th><th>${q.labels[1]}</th></tr></thead><tbody>${qs.map((x,i)=>`<tr><td>${i+1}. ${esc(x.sentence)}</td><td></td><td></td></tr>`).join('')}</tbody></table>`:
      `<ol class="grammar-lines ${q.kind}">${qs.map(x=>`<li><span>${esc(x.sentence)}</span>${q.kind==='locate'||q.kind==='oral'?'':`<span class="write">${q.kind==='verb'?'Infinitif ':''}</span>`}</li>`).join('')}</ol>`;
    return `<section class="${validation?'course-validation':'course-exercises'}">${identity}${title(s,validation?'Je montre ce que je sais':'Je m’entraîne')}<p><strong>${task}</strong></p>
      ${q.choices.length?'<p>'+q.choices.map(esc).join(' · ')+'</p>':''}
      ${items}${validation?'<div class="validation-result">Résultat ______ / 6</div>':''}</section>`;
  }
  function key(qs){
    return `<ol>${qs.map(q=>`<li>${esc(E.answerText(q))}</li>`).join('')}</ol>`;
  }
  function page(s){
    const {practice,validation}=E.dossier(s.code);
    const pre=(s.prerequisite.match(/G\d+/g)||[]).map(c=>`<a href="#${c}">${c} · ${esc(E.byCode.get(c).title)}</a>`).join('<br>');
    return `<article class="memo-page" data-chapter="${s.chapter}" id="${s.code}">
      <section class="course-theory">${identity}<div class="folio">${s.code} · ${s.grades}</div>
      <h2>${esc(s.title)}</h2><h3>Je comprends</h3><p>${esc(s.objective)}</p>
      <div class="method"><strong>1 · ${esc(s.method1)}</strong><p>${esc(s.example1)}</p></div>
      <div class="method"><strong>2 · ${esc(s.method2)}</strong><p>${esc(s.example2)}</p></div>
      ${E.illustration(s)}${E.diagram(s)}<div class="try"><h3>Mon astuce</h3><p>${esc(s.manipulation)}</p></div>
      ${pre?'<p class="pre"><strong>Pour préparer cette fiche</strong><br>'+pre+'</p>':''}</section>
      ${exercises(s,practice,false)}${exercises(s,validation,true)}
      <section class="course-answer-key">${title(s,'Corrigé enseignant')}<p>${esc(s.method1)}</p>
      ${practice[0].labels.length===2?'<p>'+practice[0].labels.join(' / ')+'</p>':''}
      <h4>Je m’entraîne</h4>${key(practice)}<h4>Je montre ce que je sais · / 6</h4>${key(validation)}</section>
      <p class="memo-bottom"><a href="index.html?skill=${s.code}">M’entraîner sur ${s.code} →</a></p></article>`;
  }
  const transfer=`<article class="memo-page" id="transfer" data-chapter="writing">
    <section class="course-exercises"><h3>J’écris pour être compris</h3>
    <p>Tu as raté le bus. Explique ton retard avec « parce que ». Indique ton heure d’arrivée.</p>
    <div class="free-writing"></div>
    <p>Un camarade hésite à demander de l’aide. Écris deux phrases pour l’encourager. Relie-les de deux façons et compare le sens.</p>
    <div class="free-writing"></div>
    <p>« Petit à petit, l’oiseau fait son nid. » Explique ce proverbe avec une situation de ta vie quotidienne.</p>
    <div class="free-writing"></div></section>
    <section class="course-answer-key"><h3>J’écris pour être compris</h3>
    <p>1. Le message indique la raison du retard et l’heure prévue. Exemple : « Je serai là à huit heures et demie parce que j’ai raté le bus. »</p>
    <p>2. Les deux propositions gardent un sens et le lien est expliqué. On peut comparer « Tu peux demander de l’aide et je peux venir avec toi » et « Tu peux demander de l’aide ou je peux venir avec toi ».</p>
    <p>3. L’exemple décrit un effort régulier et son résultat. Plusieurs réponses sont possibles.</p></section></article>`;
  $('pages').innerHTML=C.skills.map(page).join('')+transfer;
  const articles=[...document.querySelectorAll('.memo-page')];
  function filter(){
    articles.forEach(p=>p.hidden=(chapter.value!=='all'&&p.dataset.chapter!==chapter.value)||(skill.value!=='all'&&p.id!==skill.value));
  }
  chapter.onchange=()=>{options();filter();};
  skill.onchange=filter;
  function openTarget(){
    const id=location.hash.slice(1);
    if(id==='course-builder'){builder.open=true;$('course-builder').scrollIntoView();}
    if(E.byCode.has(id)){chapter.value='all';options();skill.value=id;filter();$(id).scrollIntoView();}
  }
  function print(kind){
    const codes=chosen();
    if(!codes.size){$('course-error').textContent='Coche au moins une compétence.';return;}
    if($('include-transfer').checked)codes.add('transfer');
    articles.forEach(p=>p.hidden=!codes.has(p.id));
    document.body.dataset.printKind=kind;
    window.print();
  }
  $('print-course').onclick=()=>print('course');
  $('print-answers').onclick=()=>print('course-answers');
  window.addEventListener('afterprint',()=>{delete document.body.dataset.printKind;filter();});
  window.addEventListener('hashchange',openTarget);
  openTarget();
})();
