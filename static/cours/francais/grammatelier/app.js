(function(){
'use strict';
const E=window.GrammarEngine,C=E.catalog,$=s=>document.querySelector(s),esc=E.esc;let session=null,current=0,hint=0,answered=false,externalAid=false,records=[];
let activeSince=0, activeMilliseconds=0, questionSince=0, questionMilliseconds=0, running=false, awaitingAnswer=false, sessionId='', sessionOwner=null;
function clockPause(){if(!running)return;const now=performance.now();activeMilliseconds+=now-activeSince;questionMilliseconds+=now-questionSince;running=false;}
function clockResume(){if(running||document.hidden||!session||!awaitingAnswer)return;activeSince=questionSince=performance.now();running=true;}
document.addEventListener('visibilitychange',()=>document.hidden?clockPause():clockResume());
function row(s){return `<div class="skill-row" data-skill-code="${s.code}"><label><input type="checkbox" name="skill" value="${s.code}"><span class="code">${s.code}</span><span><strong>${esc(s.title)}</strong><small>${esc(s.grades)} · prérequis : ${esc(s.prerequisite)}</small></span></label><a href="aide-memoire.html#${s.code}" target="_blank">Aide ↗</a></div>`;}
$('#chapters').innerHTML=C.chapters.map(c=>`<details data-chapter="${c.prefix}" class="chapter"><summary><span class="chapter-code">${c.prefix==="plus"?"+":c.prefix}</span><h3>${esc(c.title)}</h3><span class="chapter-total">${C.skills.filter(s=>s.chapter===c.prefix).length} compétences</span></summary><div class="chapter-tools"><button type="button" data-toggle-chapter="${c.prefix}" class="text-button">Cocher ce chapitre</button></div>${C.skills.filter(s=>s.chapter===c.prefix).map(row).join('')}</details>`).join('');
const selected=()=>[...document.querySelectorAll('input[name="skill"]:checked')].map(x=>x.closest('.skill-row').dataset.skillCode);function update(){const n=selected().length;$('#setup-error').textContent='';$('#selection-count').textContent=`${n} compétence${n>1?'s':''} sélectionnée${n>1?'s':''}`;for(const c of C.chapters){const a=[...document.querySelectorAll(`[data-chapter="${c.prefix}"] input`)];document.querySelector(`[data-toggle-chapter="${c.prefix}"]`).textContent=a.length&&a.every(x=>x.checked)?'Décocher ce chapitre':'Cocher ce chapitre';}}
$('#chapters').onchange=update;$('#chapters').onclick=e=>{const b=e.target.closest('[data-toggle-chapter]');if(!b)return;const a=[...document.querySelectorAll(`[data-chapter="${b.dataset.toggleChapter}"] input`)],v=!a.every(x=>x.checked);a.forEach(x=>x.checked=v);update();};$('#clear-selection').onclick=()=>{document.querySelectorAll('input[name="skill"]').forEach(x=>x.checked=false);update();};$('#select-all').onclick=()=>{document.querySelectorAll('input[name="skill"]').forEach(x=>x.checked=!E.byCode.get(x.value).extra);update();};
function modes(){const m=$('input[name="mode"]:checked').dataset.mode,full=m==='course'||m==='theory-print';$('#count').disabled=full;$('#settings-note').textContent=m==='course'?'Une théorie courte, puis 6 exercices et 6 questions sans aide.':m==='theory-print'?'Le dossier suit l’ordre des prérequis.':'Au moins un exercice par compétence. La difficulté augmente dans la série.';}document.querySelectorAll('input[name="mode"]').forEach(x=>x.onchange=modes);modes();
const preset=new URLSearchParams(location.search).get('skill');if(E.byCode.has(preset)){document.querySelector(`input[value="${preset}"]`).checked=true;update();}
function start(){try{const codes=selected(),level=null,count=+$('#count').value,mode=$('input[name="mode"]:checked').dataset.mode;if(!codes.length)throw Error('Coche au moins une compétence.');if(mode==='theory-print'){location.href=`aide-memoire.html?v=8h2&skills=${encodeURIComponent(codes.join(','))}&eleve=${encodeURIComponent(new URLSearchParams(location.search).get('eleve')||'')}#course-builder`;return;}if(mode==='course'&&codes.length!==1)throw Error('Pour une séance complète, choisis exactement une compétence.');const questions=mode==='course'?E.completeSession(codes[0]):E.generate(codes,level,count,mode);session={codes,level,count:questions.length,mode,questions};current=0;records=[];activeMilliseconds=0;questionMilliseconds=0;running=false;sessionId=crypto.randomUUID();sessionOwner=window.GrammarResults.owner();$('#configuration').hidden=true;$('#workspace').hidden=false;mode==='print'?printView():mode==='course'?lesson():question();}catch(e){$('#setup-error').textContent=e.message;}}$('#start').onclick=start;
function back(){clockPause();session=null;$('#workspace').hidden=true;$('#workspace').innerHTML='';$('#configuration').hidden=false;}function doPrint(k){document.body.dataset.printKind=k;window.print();}
function printView(){
  const blocks=session.codes.map(code=>{
    const s=E.byCode.get(code),qs=session.questions.filter(q=>q.code===code),q=qs[0];
    const rows=qs.map((x,i)=>{
      const labels=x.kind==='verb'?['Infinitif']:x.labels;
      const fields=['locate','oral'].includes(x.kind)?'':labels.map(label=>'<span class="write">'+esc(label)+'</span>').join('');
      return `<div class="paper-question"><span>${i+1}. ${esc(x.sentence)}</span>${fields}</div>`;
    }).join('');
    return `<section class="paper-group"><h3>${code} · ${esc(s.title)}</h3><p><strong>${esc(q.task)}</strong> ${q.choices.map(esc).join(' · ')}</p><div class="paper-question-list">${rows}</div></section>`;
  }).join('');
  const answers=session.codes.map(code=>{
    const s=E.byCode.get(code),qs=session.questions.filter(q=>q.code===code);
    return `<section><h3>${code} · ${esc(s.title)}</h3><p>${esc(s.method1)}</p><ol>${qs.map(q=>'<li>'+esc(E.answerText(q))+'</li>').join('')}</ol></section>`;
  }).join('');
  $('#workspace').innerHTML=`<div class="workspace-toolbar"><button class="secondary" id="back">← Modifier</button><button class="secondary" id="new">Nouveaux exercices</button><button class="primary" id="sheet">Imprimer la fiche élève</button><button class="secondary" id="answers">Imprimer le corrigé</button></div><div class="notice">${session.count} exercices · du plus facile au plus difficile.</div><article id="worksheet" class="paper"><header class="paper-title"><p>MON GRAMM’ATELIER</p><h2>Ma fiche de grammaire</h2><p>Prénom : _________________________ Date : _______________</p></header>${blocks}</article><details id="teacher-preview" class="teacher-preview"><summary>Voir le corrigé expliqué</summary><article id="answer-key" class="paper"><h2>Corrigé enseignant</h2>${answers}</article></details>`;$('#back').onclick=back;$('#new').onclick=()=>{session.questions=E.generate(session.codes,session.level,session.count,'print');printView();};$('#sheet').onclick=()=>doPrint('worksheet');$('#answers').onclick=()=>{$('#teacher-preview').open=true;doPrint('answers');};}
function lesson(){const s=E.byCode.get(session.codes[0]),q=session.questions[0];$('#workspace').innerHTML=`<div class="workspace-toolbar"><button class="secondary" id="back">← Modifier</button><button class="secondary" id="lesson-print">Imprimer la théorie</button></div><article class="lesson-card"><header class="lesson-heading"><span class="avatar welcome"></span><div><p class="eyebrow">SÉANCE COMPLÈTE · JE COMPRENDS</p><h2><span class="code">${s.code}</span> ${esc(s.title)}</h2><p>${esc(s.objective)}</p><p class="muted">Prérequis : ${esc(s.prerequisite)}</p></div></header><div class="lesson-grid"><section><h3>1 · ${esc(s.method1)}</h3><p>${esc(s.example1)}</p></section><section><h3>2 · ${esc(s.method2)}</h3><p>${esc(s.example2)}</p></section></div><section class="lesson-manipulation"><h3>Je manipule ou je dessine</h3><p>${esc(s.manipulation)}</p></section><section class="lesson-visual"><h3>Je regarde un exemple</h3>${E.illustration(s)}${E.diagram(q)}</section><div class="lesson-plan"><strong>Ensuite :</strong><span>2 exercices faciles</span><span>2 exercices intermédiaires</span><span>2 exercices plus difficiles</span><span>Validation sans aide</span></div></article><div class="workspace-toolbar"><button class="primary" id="go">Commencer les exercices →</button></div>`;$('#back').onclick=back;$('#lesson-print').onclick=()=>doPrint('lesson');$('#go').onclick=question;}
function question(){
  const q=session.questions[current],s=E.byCode.get(q.code),validation=q.phase==='validation';
  clockPause();questionMilliseconds=0;awaitingAnswer=true;clockResume();
  const mark=['verb','locate'].includes(q.kind),oral=q.kind==='oral';
  hint=0;answered=false;externalAid=false;
  const words=oral?q.sentence.split(' / '):q.sentence.split(' ');
  const task=mark?q.task.replace('Souligne','Sélectionne'):q.task;
  const sentence=mark||oral?
    '<div class="sentence-words" id="words">'+words.map((word,i)=>`<button type="button" class="word-choice" data-index="${i}" aria-pressed="false">${esc(word)}</button>`).join('')+'</div>':
    '<p class="sentence"><strong>'+esc(q.sentence)+'</strong></p>';
  const labels=mark?q.labels.slice(1):oral?[]:q.labels;
  const fields=labels.map((label,i)=>{
    const choices=q.code==='G601'?(i===0?['sujet','CVD','CVI','attribut du sujet','CN','CP']:['GN','pronom','GN avec préposition','GAdj','adverbe']):q.choices;
    return '<label>'+esc(label)+(choices.length?
      '<select required><option value="">Choisis…</option>'+choices.map(c=>'<option>'+esc(c)+'</option>').join('')+'</select>':
      '<input autocomplete="off" spellcheck="false" required>')+'</label>';
  }).join('');
  $('#workspace').innerHTML=`<div class="workspace-toolbar"><button class="secondary" id="finish">Terminer</button><button class="secondary" id="one-print">Imprimer</button>
    <span>${validation?'Validation sans aide':'Exercice'} · ${current+1} sur ${session.count}</span></div>
    <progress max="${session.count}" value="${current}"></progress>
    <section class="drill-card ${validation?'validation-card':''}"><div class="drill-heading"><span class="code">${q.code}</span><p>${esc(s.title)}</p>
    ${validation?'':'<a href="aide-memoire.html#'+q.code+'" target="_blank" id="memory">Aide-mémoire ↗</a>'}</div>
    <h2>${esc(task)}</h2>${sentence}
    ${oral?'<p>Choisis les étiquettes dans l’ordre. Pour enlever une étiquette, touche-la à nouveau.</p><p class="oral-order" aria-live="polite" id="order"></p>':''}
    ${'speechSynthesis' in window?'<button class="secondary" id="speak">Écouter</button>':''}
    <form id="answer-form"><div class="answer-fields">${fields}</div>
    <button class="primary check-answer">${validation?'Enregistrer ma réponse':'Vérifier ma réponse'}</button>
    <p id="input-error" role="alert" class="error"></p></form>
    ${validation?'':'<div class="hint-area"><button type="button" class="hint-button" id="show-hint">Indice 1 · Comprendre</button><div id="hints"></div></div>'}
    <div id="feedback" class="feedback-box" aria-live="polite" hidden></div>
    <button id="next" class="primary next" hidden>${current===session.count-1?'Voir mon bilan':'Exercice suivant →'}</button></section>`;
  const order=[];
  const say=text=>{
    if(!('speechSynthesis' in window))return;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);u.lang='fr-CH';speechSynthesis.speak(u);
  };
  $('#speak')?.addEventListener('click',()=>say(task+' '+q.sentence.replaceAll(' / ','. ')));
  const buttons=[...document.querySelectorAll('#words button')];
  buttons.forEach((button,i)=>button.onclick=()=>{
    if(answered)return;
    const index=order.indexOf(i);
    if(index<0)order.push(i);else order.splice(index,1);
    button.setAttribute('aria-pressed',String(index<0));
    if(oral){$('#order').textContent=order.map(j=>words[j]).join(' ');say(words[i]);}
  });
  $('#answer-form').onsubmit=e=>{
    e.preventDefault();
    if(answered)return;
    const values=[...document.querySelectorAll('.answer-fields input,.answer-fields select')].map(x=>x.value);
    if(oral)values.unshift(order.map(j=>words[j]).join(' '));
    if(mark)values.unshift(words.filter((_,i)=>order.includes(i)).join(' '));
    submit(q,values);
  };
  $('#show-hint')?.addEventListener('click',showHint);
  $('#memory')?.addEventListener('click',()=>externalAid=true);
  $('#finish').onclick=summary;
  $('#one-print').onclick=()=>doPrint('exercise');
  $('#next').onclick=()=>{current++;current>=session.count?summary():question();};
  $('#workspace button.word-choice,.answer-fields input,.answer-fields select')?.focus();
}
function showHint(){
  const q=session.questions[current],s=E.byCode.get(q.code);
  hint=Math.min(3,hint+1);
  const answer=q.answer.toLocaleLowerCase('fr').replace(/[.?!]/g,'').trim();
  const reveals=text=>answer.length>2&&text.toLocaleLowerCase('fr').includes(answer);
  const visual=E.diagram(q);
  $('#hints').innerHTML='<p>'+esc(reveals(s.method1)?'Relis la consigne et observe la phrase.':s.method1)+'</p>'+
    (hint>=2&&!reveals(visual)?visual:'')+(hint===3&&!reveals(s.method2)?'<p>'+esc(s.method2)+'</p>':'');
  $('#show-hint').textContent=hint===1?'Indice 2 · Exemple':'Indice 3 · Vérifier';
  $('#show-hint').disabled=hint===3;
}
function submit(q,values){
  const raw=values.join(' / '),g=E.grade(q,values);
  if(!g.valid){$('#input-error').textContent=g.message;return;}
  clockPause();awaitingAnswer=false;
  $('#input-error').textContent='';
  answered=true;
  records.push({id:q.id||q.code+'-'+current,code:q.code,correct:g.correct,hints:Math.max(hint,externalAid?1:0),phase:q.phase,prompt:q.prompt,expected:E.answerText(q),response:raw,seconds:questionMilliseconds/1000});
  document.querySelectorAll('#answer-form input,#answer-form select,#answer-form button,#words button,#show-hint').forEach(x=>x.disabled=true);
  const fb=$('#feedback');fb.hidden=false;
  fb.className='feedback-box '+(g.correct?'correct':'correction');
  fb.innerHTML='<div><h3>'+(g.correct?'Réponse juste.':'Regardons la correction.')+'</h3><p>Réponse attendue <strong>'+esc(E.answerText(q))+'</strong></p>'+
    (g.correct?'':'<p>'+esc(E.byCode.get(q.code).method1)+'</p>')+'</div>';
  $('#next').hidden=false;$('#next').focus();
}
async function report(sum){clockPause();const target=$('#report-status');const text=await window.GrammarResults.report(records,session.mode,activeMilliseconds/1000,sessionId,sessionOwner);if(target?.isConnected)target.textContent=text;}
function summary(){const sum=E.summary(session.questions,records),course=session.mode==='course';$('#workspace').innerHTML=`<section class="summary-card"><div class="summary-head"><span class="avatar finish"></span><div><p class="eyebrow">MA SÉANCE EST TERMINÉE</p><h2>Mon bilan</h2><p>${sum.done} exercice${sum.done>1?'s':''} traité${sum.done>1?'s':''} sur ${sum.planned}.</p></div></div><div class="summary-stats"><div><strong>${sum.independent}</strong><span>justes sans aide</span></div><div><strong>${sum.aided}</strong><span>justes avec aide</span></div><div><strong>${course?`${sum.skills[0]?.validationCorrect||0}/${sum.skills[0]?.validationDone||0}`:sum.corrected}</strong><span>${course?'validation finale':'à revoir'}</span></div></div><div class="table-wrap"><table><caption>Bilan par compétence</caption><tbody>${sum.skills.map(s=>`<tr><th>${s.code} · ${esc(s.title)}</th><td>${s.done}/${s.planned}</td><td>${s.independent+s.aided} justes</td><td>${s.corrected} à revoir</td></tr>`).join('')}</tbody></table></div><p id="report-status" class="muted">Envoi du bilan…</p></section><div class="workspace-toolbar"><button class="primary" id="new-session">Nouvelle séance</button><button class="secondary" id="print-summary">Imprimer le bilan</button></div>`;$('#new-session').onclick=back;$('#print-summary').onclick=()=>doPrint('summary');report(sum);}
})();

