(function(){
'use strict';
const E=window.MentalEngine,C=E.catalog,$=s=>document.querySelector(s),escape=E.esc;
let session=null,current=0,hintLevel=0,answered=false,externalAid=false,activeAnswer=null,records=[];
function skillRow(s){
 const prerequisites=s.prerequisites.length?`<small>À travailler avant : ${s.prerequisites.join(', ')}</small>`:'';
 return `<div class="skill-row"><label><input type="checkbox" name="skill" value="${s.code}"><span class="code">${s.code}</span><span>${escape(s.title)}${prerequisites}</span></label><a href="aide-memoire.html#${s.code}" target="_blank" rel="noopener" aria-label="Aide pour ${escape(s.title)}">Aide ↗</a></div>`;
}
$('#chapters').innerHTML=C.chapters.map(c=>`<details class="chapter"><summary><span class="chapter-code">${c.prefix}</span><h3>${escape(c.title)}</h3><span class="chapter-total">${C.skills.filter(s=>s.chapter===c.prefix).length} compétences</span></summary><div class="chapter-tools"><button type="button" data-toggle-chapter="${c.prefix}" class="text-button">Cocher ce chapitre</button></div>${C.skills.filter(s=>s.chapter===c.prefix).map(skillRow).join('')}</details>`).join('');
function selected(){return [...document.querySelectorAll('input[name="skill"]:checked')].map(i=>i.value);}
function workMode(){return $('input[name="mode"]:checked')?.value||'course';}
function setAllSkills(checked){
 document.querySelectorAll('input[name="skill"]').forEach(input=>input.checked=checked);
 updateSelection();
}
function printQuantity(skillCount){
 const perSkill=$('input[name="print-quantity"]:checked')?.value==='per-skill';
 const content=$('input[name="print-content"]:checked')?.value||'calculations';
 const field=$(perSkill?'#print-per-skill':'#print-total');
 const quantity=field.valueAsNumber,count=perSkill?quantity*skillCount:quantity;
 const total=content==='both'?count*2:count;
 let error='';
 if(!Number.isSafeInteger(quantity)||quantity<1)error='Saisis un nombre entier supérieur ou égal à 1.';
 else if(total>E.printLimit)error=`La fiche peut contenir jusqu’à ${E.printLimit} exercices.`;
 else if(count<skillCount)error=`Prévois au moins ${skillCount} exercices de chaque type choisi pour couvrir toutes les compétences.`;
 return {perSkill,content,count,total,error};
}
function updatePrintQuantity(skillCount){
 const {perSkill,content,count,total,error}=printQuantity(skillCount);
 $('#print-total-field').hidden=perSkill;
 $('#print-per-skill-field').hidden=!perSkill;
 const preview=$('#print-count-preview');
 const calculations=`${count} calcul${count>1?'s':''}`;
 const problems=`${count} problème${count>1?'s':''} court${count>1?'s':''}`;
 const summary=content==='both'?`${calculations} + ${problems} = ${total} exercices`:
  `${content==='problems'?problems:calculations} au total`;
 preview.textContent=error||(skillCount?summary:'Coche au moins une compétence pour préparer ta fiche.');
}
function updateSelection(){
 const n=selected().length;
 $('#selection-count').textContent=`${n} compétence${n>1?'s':''} sélectionnée${n>1?'s':''}`;
 $('#setup-error').textContent='';
 const allSkills=$('#print-select-all');
 allSkills.checked=n===C.skills.length;
 allSkills.indeterminate=n>0&&n<C.skills.length;
 updatePrintQuantity(n);
 for(const c of C.chapters){
  const items=[...document.querySelectorAll(`input[name="skill"][value^="${c.prefix}"]`)];
  const all=items.every(i=>i.checked);
  document.querySelector(`[data-toggle-chapter="${c.prefix}"]`).textContent=all?'Décocher ce chapitre':'Cocher ce chapitre';
 }
}
$('#chapters').addEventListener('change',updateSelection);
$('#chapters').addEventListener('click',e=>{const b=e.target.closest('[data-toggle-chapter]');if(!b)return;const items=[...document.querySelectorAll(`input[name="skill"][value^="${b.dataset.toggleChapter}"]`)];const checked=!items.every(i=>i.checked);items.forEach(i=>i.checked=checked);updateSelection();});
$('#clear-selection').addEventListener('click',()=>setAllSkills(false));
$('#count').add(new Option(`${C.skills.length} calculs · toutes les compétences`,C.skills.length));
$('#select-all').addEventListener('click',()=>{$('#count').value=String(C.skills.length);setAllSkills(true);});
$('#print-select-all').addEventListener('change',event=>setAllSkills(event.target.checked));
$('#print-quantity').addEventListener('input',updateSelection);
$('#print-content').addEventListener('change',updateSelection);
function showPath(){
 const codes=selected(),list=E.recommended(codes.length?codes:C.skills.map(s=>s.code));
 $('#recommended-path').innerHTML=`<h3>Ordre conseillé</h3><p>${codes.length?'Pour ta sélection, avec les prérequis utiles.':'Pour l’ensemble de l’atelier.'} Tu peux commencer par la compétence de ton choix.</p><ol>${list.map(code=>`<li><a href="aide-memoire.html#${code}">${code} · ${escape(E.byCode.get(code).title)}</a></li>`).join('')}</ol>`;
}
$('#recommend-path').onclick=()=>{
 const panel=$('#recommended-path');
 panel.hidden=!panel.hidden;
 $('#recommend-path').setAttribute('aria-expanded',String(!panel.hidden));
 if(!panel.hidden)showPath();
};
$('#configuration').addEventListener('change',()=>{if(!$('#recommended-path').hidden)showPath();});
$('#configuration').addEventListener('click',e=>{if(e.target.closest('[data-toggle-chapter], #select-all, #clear-selection')&&!$('#recommended-path').hidden)showPath();});
$('#count').addEventListener('change',updateSelection);
function updateMode(){
 const mode=workMode(),course=mode==='course',theory=mode==='theory-print',print=mode==='print';
 $('#drill-quantity').hidden=print;
 $('#count').disabled=course||theory||print;
 $('#settings-note').innerHTML=course?'Les calculs progressent au cours de chaque séance.<br>Tu peux choisir plusieurs compétences à enchaîner.':theory?'Le dossier réunit théorie, douze exercices progressifs et six calculs de validation par compétence.<br>Les compétences se sélectionnent ci-dessous.':'Choisis les compétences à travailler. Chaque code indique le type de calcul : par exemple avec ou sans retenue.';
 $('#print-quantity').hidden=!print;
 $('#print-content').hidden=!print;
 $('#include-problems-label').hidden=print;
 $('#print-count-preview').hidden=!print;
 $('#print-select-all-label').hidden=!print;
 $('#select-all').hidden=print;
 $('#clear-selection').hidden=print;
 updateSelection();
}
document.querySelectorAll('input[name="mode"]').forEach(input=>input.addEventListener('change',updateMode));updateMode();
const preset=new URLSearchParams(location.search).get('skill');
if(E.byCode.has(preset)){document.querySelector(`input[name="skill"][value="${preset}"]`).checked=true;updateSelection();}
function start(){try{const codes=selected(),level=2,mode=workMode();
 if(!codes.length)throw Error(mode==='course'?'Coche au moins une séquence pour commencer.':mode==='theory-print'?'Coche au moins une compétence pour créer le dossier.':'Coche au moins une compétence pour commencer.');
 if(mode==='theory-print'){session={codes,level,mode,count:0,questions:[],problems:$('#include-problems').checked,sequenceIndex:0};current=0;records=[];$('#configuration').hidden=true;$('#workspace').hidden=false;renderInlineCourse(codes);return;}
 let printOptions;
 if(mode==='print'){
  printOptions=printQuantity(codes.length);
  if(printOptions.error)throw Error(printOptions.error);
 }
 const problems=$('#include-problems').checked;
 const generated=mode==='course'?codes.flatMap(code=>E.completeSession(code)):printOptions?
  E.printExercises(codes,level,printOptions.count,printOptions.content):E.generate(codes,level,Number($('#count').value),mode==='assessment'?'drill':mode);
 const presented=!printOptions&&problems?E.includeProblems(generated):generated;
 const questions=mode==='assessment'?presented.map(p=>({...p,phase:'validation'})):presented;
 session={codes,level:mode==='course'?0:level,count:questions.length,tracking:printOptions?null:window.MentalTracking.start(),mode,questions,problems,printOptions,sequenceIndex:0};current=0;records=[];answered=false;hintLevel=0;$('#configuration').hidden=true;$('#workspace').hidden=false;
 if(mode==='print')renderPrint();else if(mode==='course')renderLesson();else renderQuestion();
 }catch(err){$('#setup-error').textContent=err.message;$('#setup-error').scrollIntoView({block:'center'});}}
$('#start').addEventListener('click',start);
function returnSetup(){if(session?.tracking&&!session.reported&&records.length){renderSummary();return;}
 session?.tracking?.dispose();session=null;document.body.removeAttribute('data-print-kind');$('#workspace').hidden=true;$('#workspace').innerHTML='';$('#configuration').hidden=false;$('#start').focus();}
function print(kind){document.body.dataset.printKind=kind;window.print();}
window.addEventListener('afterprint',()=>{if(session?.mode==='print')document.body.dataset.printKind='worksheet';else document.body.removeAttribute('data-print-kind');});
function equationSupport(p){if(p.kind!=='equation')return p.figure||'';if(p.phase==='validation'||p.level>=3)return '';if(p.level===2)return '<div class="equation-draw-space"><strong>À toi de représenter l’équation.</strong><span>Dessine les deux plateaux et garde l’égalité.</span></div>';return p.figure||'';}
function printQuestion(p,number){const label=p.kind==='estimate'?`Arrondis les deux nombres à la ${p.unit===10?'dizaine':'centaine'} la plus proche.`:'';const visual=p.phase==='practice'?equationSupport(p):p.kind==='equation'?'':p.figure||'';const extra=p.code==='EQ08'?' equation-box-question':'';const wide=(p.statement||visual)&&p.code!=='EQ08';return `<div class="paper-question${wide?' wide-question':''}${extra}"><strong>${number?`<span class="question-number">${number}. </span>`:''}${escape(p.statement||p.prompt)}</strong>${visual}${label?'<p>'+label+'</p>':''}<div class="paper-answers">${p.labels.map(l=>`<span>${escape(l)} : <i class="paper-blank"></i></span>`).join('')}</div><div class="paper-work"></div></div>`;}
function renderPrint(){
 document.body.dataset.printKind='worksheet';
 const {content,mega}=session.printOptions;
 const ordered=mega?(session.megaQuestions??=E.shuffleSheet(session.questions)):session.questions;
 const list=questions=>`<div class="paper-question-list">${questions.map(p=>printQuestion(p)).join('')}</div>`;
 const blocks=mega?`<section class="mega-questions"><div class="paper-question-list">${ordered.map((q,i)=>printQuestion(q,i+1)).join('')}</div></section>`:session.codes.map(code=>{
  const qs=session.questions.filter(q=>q.code===code),s=E.byCode.get(code);
  const exercises=content==='both'?`<h4>Calculs</h4>${list(qs.filter(q=>!q.statement))}<h4>Problèmes courts</h4>${list(qs.filter(q=>q.statement))}`:list(qs);
  return `<section class="paper-group"><h3><span class="code">${code}</span> ${escape(s.title)}</h3>${exercises}</section>`;
 }).join('');
 const answers=ordered.map((q,i)=>`<li><strong>${i+1}. ${q.code} · ${escape(q.prompt)} → ${escape(E.answerText(q))}</strong><ol>${E.strategy(q).steps.map(s=>`<li>${escape(s)}</li>`).join('')}</ol></li>`).join('');
 const title=mega?'Méga défi !':'Ma fiche d’entraînement';
 $('#workspace').innerHTML=`<div class="workspace-toolbar"><button type="button" class="secondary" id="back-setup">← Modifier ma sélection</button><button type="button" class="secondary" id="new-sheet">Nouveaux calculs</button>${session.codes.length>1?`<button type="button" class="secondary" id="mega-challenge" aria-pressed="${mega}">${mega?'Revenir aux fiches par compétence':'Méga défi ! · Tout mélanger'}</button>`:''}<button type="button" class="primary" id="print-sheet">Imprimer la fiche élève</button><button type="button" class="secondary" id="print-answers">Imprimer le corrigé</button></div><div class="notice">${session.count} exercice${session.count===1?'':'s'} · ${mega?'Compétences mélangées, sans noms sur la fiche élève':'Par compétence'}. Le corrigé s’imprime séparément.</div><article id="worksheet" class="paper${mega?' mega-sheet':''}"><header class="paper-title"><p>MON ATELIER DE CALCUL MENTAL</p><h2>${title}</h2><p>${session.count} exercice${session.count===1?'':'s'}</p><p>Prénom : _________________________ Date : _______________</p></header>${blocks}</article><details id="teacher-preview" class="teacher-preview"><summary>Voir le corrigé expliqué</summary><article id="answer-key" class="paper"><h2>Corrigé · ${title}</h2><p>${session.count} exercice${session.count===1?'':'s'}</p><ol class="answer-list">${answers}</ol></article></details>`;
 $('#back-setup').onclick=returnSetup;
 $('#new-sheet').onclick=()=>{
  const {count,content}=session.printOptions;
  session.questions=E.printExercises(session.codes,session.level,count,content);
  session.megaQuestions=null;
  renderPrint();
 };
 if(session.codes.length>1)$('#mega-challenge').onclick=()=>{session.printOptions.mega=!session.printOptions.mega;renderPrint();};
 $('#print-sheet').onclick=()=>print('worksheet');$('#print-answers').onclick=()=>{$('#teacher-preview').open=true;print('answers');};$('#workspace').scrollIntoView({block:'start'});
}
async function renderInlineCourse(codes){
 const courseSession=session;
 document.body.removeAttribute('data-print-kind');
 $('#workspace').innerHTML='<div class="workspace-toolbar"><button type="button" class="secondary" id="back-setup">← Modifier ma sélection</button><button type="button" class="primary" id="print-course">Imprimer le dossier complet</button><span>Dossier sélectionné · '+codes.length+' compétence'+(codes.length>1?'s':'')+'</span></div><div class="notice">Le dossier est affiché ici, sous ta sélection. Chaque compétence comprend une partie verte pour comprendre, une partie bleue pour s’entraîner et une partie rouge pour vérifier.</div><div class="inline-course-loading">Chargement du dossier…</div>';
 $('#back-setup').onclick=returnSetup;$('#print-course').onclick=()=>print('course');
 try{
  if(location.protocol==='file:')throw Error('Aperçu local direct');
  const response=await fetch('aide-memoire.html');
  if(!response.ok)throw Error('Le dossier n’a pas pu être chargé.');
  const markup=await response.text(),doc=new DOMParser().parseFromString(markup,'text/html');
  if(session!==courseSession)return;
  const pages=codes.map(code=>{
   const existing=doc.getElementById(code);
   const pages=window.MentalExtensionPages;
   if(!existing)return pages.page(E.byCode.get(code),courseSession.problems);
   if(courseSession.problems)pages.contextualizeStaticPage(existing);
   return existing.outerHTML;
  }).join('');
  if(!pages)throw Error('Aucune compétence sélectionnée pour le dossier.');
  $('#workspace').querySelector('.inline-course-loading').outerHTML='<section class="inline-course">'+pages+'</section>';
 }catch(error){
  if(session!==courseSession)return;
  const fallback=document.createElement('iframe');
  fallback.className='inline-course-frame';
  fallback.title='Dossier complet de calcul mental';
  fallback.src=`aide-memoire.html?skills=${encodeURIComponent(codes.join(','))}${session.problems?'&problems=1':''}#course-builder`;
  const loading=$('#workspace').querySelector('.inline-course-loading');
  loading.replaceWith(fallback);
 }
 $('#workspace').scrollIntoView({block:'start'});
}
function lessonExample(code){
 const used=new Set(session.questions.filter(q=>q.code===code).map(q=>q.key));
 for(const spec of E.poolFor(code,1)){
  const example=E.makeProblem(code,spec,1);
  if(!used.has(example.key))return example;
 }
 return null;
}
function renderLesson(){
 const code=session.codes[session.sequenceIndex],s=E.byCode.get(code),example=lessonExample(code);document.body.dataset.printKind='lesson';
 const sequenceLabels=session.codes.map((sequenceCode,index)=>{const sequence=E.byCode.get(sequenceCode);return `<span class="lesson-sequence ${index===session.sequenceIndex?'current':''}">${index+1}. ${escape(sequence.title)}</span>`;}).join('');
 $('#workspace').innerHTML=`<div class="workspace-toolbar"><button type="button" class="secondary" id="back-setup">← Modifier ma sélection</button><button type="button" class="secondary" id="print-lesson">Imprimer la théorie</button><span>Séquence ${session.sequenceIndex+1} sur ${session.codes.length}</span></div><div class="lesson-sequences" aria-label="Séquences choisies">${sequenceLabels}</div><article id="lesson-card" class="lesson-card"><header class="lesson-heading"><span class="avatar welcome" role="img" aria-label="Nox présente la stratégie"></span><div><p class="eyebrow">SÉANCE COMPLÈTE · JE COMPRENDS</p><h2><span class="code">${s.code}</span> ${escape(s.title)}</h2><p>${escape(s.objective)}</p>${s.per?`<p>${escape(s.per)}</p>`:''}</div></header><div class="lesson-grid"><section><h3>1 · ${escape(s.method1)}</h3><p>${escape(s.example1)}</p></section><section><h3>2 · ${escape(s.method2)}</h3><p>${escape(s.example2)}</p></section></div><section class="lesson-manipulation"><h3>Je manipule ou je dessine</h3><p>${escape(s.manipulation)}</p></section>${example ? `<section class="lesson-visual"><h3>Je regarde un autre exemple</h3>${example.figure||E.diagram(example)}<p>${escape(example.prompt)} → ${escape(E.answerText(example))}</p><ul>${E.strategy(example).steps.map(step=>`<li>${escape(step)}</li>`).join('')}</ul></section>` : ''}<div class="lesson-plan"><strong>Ensuite :</strong><span>6 calculs qui progressent</span><span>3 validations sans aide</span></div></article><div class="workspace-toolbar"><button type="button" class="primary" id="start-course">${session.sequenceIndex===0?'Commencer la séance':'Commencer cette séquence'} →</button></div>`;
 $('#back-setup').onclick=returnSetup;$('#print-lesson').onclick=()=>print('lesson');$('#start-course').onclick=()=>{document.body.removeAttribute('data-print-kind');renderQuestion();};$('#workspace').scrollIntoView({block:'start'});
}
function renderQuestion(){
 const p=session.questions[current],s=E.byCode.get(p.code),course=session.mode==='course',sequenceQuestions=course?session.questions.filter(q=>q.code===p.code):session.questions,localIndex=sequenceQuestions.findIndex(q=>q===p),validation=p.phase==='validation',practiceIndex=course?sequenceQuestions.slice(0,localIndex+1).filter(q=>q.phase==='practice').length:0,validationIndex=course?sequenceQuestions.slice(0,localIndex+1).filter(q=>q.phase==='validation').length:current+1,stage=validation?`Validation ${validationIndex} sur ${course?3:session.count} · sans aide`:course?`Exercice progressif ${practiceIndex} sur 6`:`Calcul ${current+1} sur ${session.count}`;hintLevel=0;externalAid=false;answered=false;
 session.tracking?.beginQuestion();
 const nextIsSequence=course&&current<session.count-1&&session.questions[current+1].code!==p.code;
 const liveVisual=validation||p.level>=3?'':equationSupport(p);$('#workspace').innerHTML=`<div class="workspace-toolbar"><button type="button" class="secondary" id="finish-early">Terminer la séance</button><button type="button" class="secondary" id="print-current">Imprimer ce calcul</button><span>${stage}</span></div><progress max="${session.count}" value="${current}" aria-label="Calculs terminés"></progress><section class="drill-card ${validation?'validation-card':''}"><div class="drill-heading"><span class="code">${p.code}</span><p>${escape(s.title)}</p>${validation?'':`<a href="aide-memoire.html#${p.code}" target="_blank" rel="noopener" id="open-memory">Aide-mémoire ↗</a>`}</div>${validation?'<p class="validation-label">JE MONTRE CE QUE JE SAIS · SANS INDICE</p>':''}<h2 id="calculation" class="${p.statement||p.kind==='geometry'?'word-problem':''}" tabindex="-1">${escape(p.statement||p.prompt)}</h2>${liveVisual}${p.kind==='estimate'?`<p>Arrondis <strong>les deux nombres</strong> à la ${p.unit===10?'dizaine':'centaine'} la plus proche.<br>Si le nombre est exactement au milieu, prends le repère supérieur.</p>`:''}${p.kind==='remainder'?'<p>Indique le nombre de groupes complets et ce qui reste.</p>':''}<form id="answer-form"><div class="answer-fields">${p.labels.map((l,i)=>`<label>${escape(l)}<input name="answer${i}" data-answer-index="${i}" inputmode="none" autocomplete="off" aria-describedby="input-error" required></label>`).join('')}</div>${numberPad(p)}<button type="submit" id="check-answer" class="primary check-answer">${validation?'Enregistrer ma réponse':'Vérifier ma réponse'}</button><p id="input-error" class="error" role="alert"></p></form>${validation?'':`<div class="hint-area"><button type="button" class="hint-button" id="show-hint">Indice 1 · Observer</button><div id="hints" aria-live="polite"></div></div>`}<div id="feedback" class="feedback-box" hidden role="status"></div><button id="next-question" type="button" class="primary next" hidden>${current===session.count-1?'Voir mon bilan':nextIsSequence?'Voir la séquence suivante →':'Calcul suivant →'}</button></section>`;
  const liveVisual=validation||p.level>=3?'':equationSupport(p);$('#workspace').innerHTML=`<div class="workspace-toolbar"><button type="button" class="secondary" id="finish-early">Terminer la séance</button><button type="button" class="secondary" id="print-current">Imprimer ce calcul</button><span>${stage}</span></div><progress max="${session.count}" value="${current}" aria-label="Calculs terminés"></progress><section class="drill-card ${validation?'validation-card':''}"><div class="drill-heading"><span class="code">${p.code}</span><p>${escape(s.title)}</p>${validation?'':`<a href="aide-memoire.html#${p.code}" target="_blank" rel="noopener" id="open-memory">Aide-mémoire ↗</a>`}</div>${validation?'<p class="validation-label">JE MONTRE CE QUE JE SAIS · SANS INDICE</p>':''}<h2 id="calculation" class="${p.statement||p.kind==='geometry'||p.kind==='algebra'?'word-problem':''}" tabindex="-1">${escape(p.statement||p.prompt)}</h2>${liveVisual}${p.kind==='estimate'?`<p>Arrondis <strong>les deux nombres</strong> à la ${p.unit===10?'dizaine':'centaine'} la plus proche.<br>Si le nombre est exactement au milieu, prends le repère supérieur.</p>`:''}${p.kind==='remainder'?'<p>Indique le nombre de groupes complets et ce qui reste.</p>':''}<form id="answer-form"><div class="answer-fields">${p.options?`<div class="algebra-options" role="group" aria-label="Choisis une réponse">${p.options.map((choice,i)=>`<button type="button" class="algebra-choice" data-choice="${i}" aria-pressed="false">${escape(choice)}</button>`).join('')}</div><input type="hidden" name="answer0" data-answer-index="0">`:p.labels.map((l,i)=>`<label>${escape(l)}<input name="answer${i}" data-answer-index="${i}" inputmode="none" autocomplete="off" aria-describedby="input-error" required></label>`).join('')}</div>${p.options?'':numberPad(p)}<button type="submit" id="check-answer" class="primary check-answer">${validation?'Enregistrer ma réponse':'Vérifier ma réponse'}</button><p id="input-error" class="error" role="alert"></p></form>${validation?'':`<div class="hint-area"><button type="button" class="hint-button" id="show-hint">Indice 1 · Observer</button><div id="hints" aria-live="polite"></div></div>`}<div id="feedback" class="feedback-box" hidden role="status"></div><button id="next-question" type="button" class="primary next" hidden>${current===session.count-1?'Voir mon bilan':nextIsSequence?'Voir la séquence suivante →':'Calcul suivant →'}</button></section>`;
 $('#answer-form').onsubmit=submit;if(!validation){$('#show-hint').onclick=showHint;$('#open-memory').onclick=()=>{externalAid=true;};}$('#finish-early').onclick=renderSummary;$('#print-current').onclick=()=>print('exercise');$('#next-question').onclick=advanceQuestion;
 if(p.options){document.querySelectorAll('.algebra-choice').forEach(button=>button.onclick=()=>{if(answered)return;document.querySelector('input[name="answer0"]').value=button.dataset.choice;document.querySelectorAll('.algebra-choice').forEach(choice=>choice.setAttribute('aria-pressed',String(choice===button)));$('#input-error').textContent='';});document.querySelector('.algebra-choice').focus({preventScroll:true});}else{bindKeypad(p);$('input[name="answer0"]').focus({preventScroll:true});}
 $('#calculation').scrollIntoView({block:'start'});
}
function advanceQuestion(){
 current++;
 if(current>=session.count){renderSummary();return;}
 if(session.mode==='course'&&session.questions[current].code!==session.questions[current-1].code){session.sequenceIndex+=1;renderLesson();return;}
 renderQuestion();
}
function numberPad(p){
 const key=(value,label=value,extra='')=>`<button type="button" data-key="${value}" aria-label="${label}" ${extra}>${value==='backspace'?'⌫':value==='next'?'Case →':value}</button>`;
 return `<div class="number-pad" aria-label="Clavier numérique intégré">${key('1')}${key('2')}${key('3')}${key('backspace','Effacer le dernier chiffre')}${key('4')}${key('5')}${key('6')}${key('next','Passer à la case suivante')}${key('7')}${key('8')}${key('9')}${key(',','Virgule',['remainder','fraction'].includes(p.kind)?'disabled':'')}${key('0','Zéro','class="zero-key"')}${p.kind==='fraction'?key('/','Barre de fraction'):p.family.startsWith('signed-')?key('-','Signe moins'):''}</div>`;
}
function bindKeypad(p){
 const inputs=[...document.querySelectorAll('#answer-form input[data-answer-index]')],pad=$('.number-pad');activeAnswer=inputs[0];
 inputs.forEach(input=>{input.addEventListener('focus',()=>activeAnswer=input);input.addEventListener('pointerdown',()=>activeAnswer=input);});
 pad.addEventListener('click',event=>{const button=event.target.closest('[data-key]');if(!button||button.disabled||answered)return;const key=button.dataset.key;
  if(key==='next'){const i=inputs.indexOf(activeAnswer);activeAnswer=inputs[(i+1)%inputs.length];activeAnswer.focus({preventScroll:true});return;}
  if(key==='backspace')activeAnswer.value=activeAnswer.value.slice(0,-1);
  else if(key==='-')activeAnswer.value=activeAnswer.value.startsWith('-')?activeAnswer.value.slice(1):'-'+activeAnswer.value;
  else if(key==='/'){if(/^[-]?\d+$/.test(activeAnswer.value))activeAnswer.value+='/';}
  else if(key===','){if(!activeAnswer.value.includes(',')&&!activeAnswer.value.includes('.'))activeAnswer.value=(activeAnswer.value||'0')+',';}
  else if(activeAnswer.value.length<10)activeAnswer.value+=key;
  activeAnswer.dispatchEvent(new Event('input',{bubbles:true}));activeAnswer.focus({preventScroll:true});
 });
}
function showHint(){
 if(answered)return;
 hintLevel=Math.min(hintLevel+1,3);
 const p=session.questions[current], hints=E.hints(p);
 $('#hints').innerHTML=hints.slice(0,hintLevel).map(hint=>`<p class="hint-step">${escape(hint)}</p>`).join('');
 $('#show-hint').textContent=['Indice 2 · Commencer','Indice 3 · Vérifier','Les trois indices sont affichés'][hintLevel-1];
 $('#show-hint').disabled=hintLevel===3;
}
function submit(e){e.preventDefault();if(answered)return;const p=session.questions[current],raw=p.labels.map((_,i)=>$(`input[name="answer${i}"]`).value),grade=E.grade(p,raw);if(!grade.valid){$('#input-error').textContent=p.options?'Choisis une réponse.':grade.message;return;}
 const validation=p.phase==='validation';answered=true;const dimensions=$('.drill-card .math-figure')?.getAttribute('aria-label');records.push({code:p.code,correct:grade.correct,hints:Math.max(hintLevel,externalAid?1:0),phase:p.phase||'practice',prompt:[p.statement||p.prompt,dimensions].filter(Boolean).join(' · ').slice(0,500),durationSeconds:session.tracking?.questionSeconds()??0,response:raw.map((value,i)=>p.options?p.options[Number(value)]:raw.length>1?`${p.labels[i]} : ${value}`:value).join(' ; ').slice(0,200),expected:E.answerText(p)});$('#input-error').textContent='';document.querySelectorAll('#answer-form input,.number-pad button,.algebra-choice').forEach(i=>i.disabled=true);$('#check-answer').disabled=true;if($('#show-hint'))$('#show-hint').disabled=true;
 const feedback=$('#feedback');feedback.hidden=false;feedback.className='feedback-box '+(validation?'recorded':grade.correct?'correct':'correction');
 feedback.innerHTML=validation?`<span class="avatar think" role="img" aria-label="Nox enregistre la réponse"></span><div><h3>Réponse enregistrée.</h3><p>La correction apparaîtra dans ton bilan à la fin.</p></div>`:`<span class="avatar ${grade.correct?'success':'think'}" role="img" aria-label="${grade.correct?'Nox t’encourage':'Nox t’accompagne dans la correction'}"></span><div><h3>${grade.correct?'Réponse juste.':'Regardons la correction.'}</h3><p class="answer-result">${escape(p.prompt)} → ${escape(E.answerText(p))}</p><ol>${E.strategy(p).steps.map(s=>`<li>${escape(s)}</li>`).join('')}</ol></div>`;$('#next-question').hidden=false;$('#next-question').focus();
}
function renderSummary(){
 const sum=E.summary(session.questions,records),assessment=session.mode==='assessment',course=['course','assessment'].includes(session.mode),validationRecords=records.filter(r=>r.phase==='validation');document.body.dataset.printKind='summary';
 const table=course?`<div class="table-wrap"><table><caption>Bilan par compétence</caption><thead><tr><th>Compétence</th><th>Sans aide</th><th>Avec aide</th><th>Corrigés</th><th>Validation</th></tr></thead><tbody>${sum.skills.map(s=>`<tr><th scope="row">${s.code} · ${escape(s.title)}</th><td>${s.independent}</td><td>${s.aided}</td><td>${s.corrected}</td><td>${s.validationCorrect} / ${s.validationDone}</td></tr>`).join('')}</tbody></table></div>`:`<div class="table-wrap"><table><caption>Bilan par compétence</caption><thead><tr><th>Compétence</th><th>Traités</th><th>Justes sans aide</th><th>Justes avec aide</th><th>Corrigés</th></tr></thead><tbody>${sum.skills.map(s=>`<tr><th scope="row">${s.code} · ${escape(s.title)}</th><td>${s.done} / ${s.planned}</td><td>${s.independent}</td><td>${s.aided}</td><td>${s.corrected}</td></tr>`).join('')}</tbody></table></div>`;
 const corrections=course&&validationRecords.length?`<section class="validation-review"><h3>Correction de ma validation</h3><ol>${validationRecords.map(r=>`<li class="${r.correct?'review-correct':'review-correction'}"><strong>${escape(r.prompt)}</strong> — ${r.correct?'juste':'à revoir'}<br><span>Réponse : ${escape(r.expected)}</span></li>`).join('')}</ol></section>`:'';
 $('#workspace').innerHTML=`<section id="session-summary" class="summary-card"><div class="summary-head"><span class="avatar finish" role="img" aria-label="Nox célèbre la fin de ta séance"></span><div><p class="eyebrow">MA SÉANCE EST TERMINÉE</p><h2>Mon bilan</h2><p>${sum.done} calcul${sum.done>1?'s':''} traité${sum.done>1?'s':''} sur ${sum.planned}.</p></div></div><div class="summary-stats">${assessment?`<div><strong>${sum.validationCorrect}</strong><span>réponses justes</span></div><div><strong>${sum.validationDone-sum.validationCorrect}</strong><span>réponses fausses</span></div><div><strong>${sum.planned-sum.done}</strong><span>questions non traitées</span></div>`:`<div><strong>${sum.independent}</strong><span>justes sans aide pendant l’entraînement</span></div><div><strong>${sum.aided}</strong><span>justes avec une aide</span></div><div><strong>${course?`${sum.validationCorrect}/${sum.validationDone}`:sum.corrected}</strong><span>${course?'validation finale':'corrigés avec une explication'}</span></div>`}</div>${table}${corrections}<p class="muted">Ce bilan décrit cette séance. Il ne certifie pas une maîtrise durable.</p><p id="tracking-status" class="muted" role="status"></p></section><div class="workspace-toolbar"><button type="button" class="primary" id="new-session">Choisir une nouvelle séance</button><button type="button" class="secondary" id="print-summary">Imprimer le bilan</button></div>`;
 $('#new-session').onclick=returnSetup;$('#print-summary').onclick=()=>print('summary');$('#workspace').scrollIntoView({block:'start'});
 if(session.tracking&&!session.reported){
  session.reported=true;
  const status=$('#tracking-status');
  const items=records.map(({code,hints,...item})=>({...item,skillId:code,hintsUsed:hints}));
  session.tracking.finish(session.mode,session.count,items,message=>{status.textContent=message;});
 }
}
})();
