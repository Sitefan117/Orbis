(function () {
  'use strict';
  const themes = window.EspaceThemes;
  const levels=window.EspaceLevels; levels.install(themes,window.EspaceEnrichment);
  const byId = new Map(themes.map(theme => [theme.id, theme]));
  const $ = selector => document.querySelector(selector);
  function element(tag, text, className) { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (className) node.className = className; return node; }
  function appendText(parent, tag, text, cls) { const node = element(tag,text,cls); parent.append(node); return node; }
  function choicesFor(question, index) {
    const options = question.choices.slice();
    const offset = index % options.length;
    return options.slice(offset).concat(options.slice(0,offset));
  }
  function sketchPanel(id) {
    const panel = element('div',undefined,'sketch');
    const note = appendText(panel,'p','Croquis facultatif : dessine ici avec la souris ou le doigt, ou utilise une feuille.');
    note.id = `${id}-note`;
    const canvas = element('canvas'); canvas.width=640; canvas.height=220; canvas.setAttribute('aria-label','Zone de croquis facultative'); canvas.setAttribute('aria-describedby',note.id);
    panel.append(canvas);
    const context = canvas.getContext('2d'); let drawing = false;
    function position(event) { const r = canvas.getBoundingClientRect(); return { x:(event.clientX-r.left)*canvas.width/r.width, y:(event.clientY-r.top)*canvas.height/r.height }; }
    canvas.addEventListener('pointerdown', event => { drawing=true; canvas.setPointerCapture(event.pointerId); const p=position(event); context.beginPath(); context.moveTo(p.x,p.y); });
    canvas.addEventListener('pointermove', event => { if (!drawing) return; const p=position(event); context.lineWidth=2; context.lineCap='round'; context.strokeStyle='#18352f'; context.lineTo(p.x,p.y); context.stroke(); });
    canvas.addEventListener('pointerup', () => {drawing=false;}); canvas.addEventListener('pointercancel', () => {drawing=false;});
    const clear=appendText(panel,'button','Effacer le croquis','sketch-clear'); clear.type='button'; clear.addEventListener('click',()=>context.clearRect(0,0,canvas.width,canvas.height));
    return panel;
  }
  const nextSteps={
    figures:['classification','Centre de tri','1 et 4','Vérifie les propriétés de figures tournées et classe-les.'],
    'droites-angles':['angles','Observer les angles droits','2','Entraîne-toi à reconnaître un angle droit puis trace-le avec l’équerre.'],
    constructions:['constructions','Préparer les constructions','1, 3 et 4','Choisis les outils puis réalise la construction aux instruments.'],
    solides:['solides','Expédition des solides',null,'Identifie les faces, arêtes et sommets ; vérifie sur un objet réel.'],
    representations:['developpements','Ouvrir les solides',null,'Identifie les faces puis vérifie ton développement par pliage.'],
    transformations:['transformations','Trajectoires des figures',null,'Prévois une image puis reproduis-la sur quadrillage.'],
    reperage:['reperage','Coordonnées et trajets',null,'Anticipe l’arrivée puis vérifie sur un quadrillage.'],
    defis:['constructions','Préparer les constructions','5','Réinvestis les contraintes dans un programme de construction.']
  };
  function renderContinuation(id){
    const [mission,title,modules,description]=nextSteps[id];const links=$('#continuation-links');links.replaceChildren();
    const add=(label,href,description)=>{const p=element('p');const a=element('a',label);a.href=href;p.append(a,element('span',' — '+description));links.append(p);};
    add('Aide-mémoire', 'aide-memoire.html#'+id,'Retrouve les règles et les méthodes de ce thème.');
    add('Nexus : '+title,'../../../../geometrie/?mission='+mission,description);
    if(modules)add('Carnet : module(s) '+modules,'../carnet.html#module-'+modules.charAt(0),'Construis avec les instruments.');
    appendText(links,'p','Sur Orbis : Cours → Atelier Espace → '+byId.get(id).title+'. Jeu : Nexus → '+title+'.','print-route');
  }
  let printSelections=[], activeLevel='all', activeTheme=null;
  const tabNames=['theory','exercises','validation'];
  const panels={theory:'#comprendre',exercises:'#panel-exercices',validation:'#validation'};
  let activeTab='theory';
  const params=new URL(location.href).searchParams;
  document.body.dataset.teacherMode=params.get('mode')==='enseignant'?'yes':'no';
  const tabForHash=hash=>/^#(?:activity-|question-|entrainer$|pratiquer$|panel-exercices$)/.test(hash)?'exercises':/^#validation(?:-|$)/.test(hash)?'validation':'theory';
  function setTab(name,focus=false){
    activeTab=tabNames.includes(name)?name:'theory';
    if(activeTab!=='theory')window.AtlasDemonstrations?.stop();
    for(const key of tabNames){
      const tab=$('#tab-'+key), selected=key===activeTab;
      tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;
      $(panels[key]).dataset.tabHidden=String(!selected);
    }
    if(focus)$('#tab-'+activeTab).focus();
  }
  for(const name of tabNames){
    const tab=$('#tab-'+name);
    tab.addEventListener('click',()=>setTab(name));
    tab.addEventListener('keydown',event=>{
      const i=tabNames.indexOf(name);
      const next={ArrowLeft:tabNames[(i+2)%3],ArrowRight:tabNames[(i+1)%3],Home:tabNames[0],End:tabNames[2]}[event.key];
      if(next){event.preventDefault();setTab(next,true);}
    });
  }
  function revealHash(){
    if(!activeTheme||!location.hash)return;
    const target=document.getElementById(location.hash.slice(1));
    if(!target)return;
    if(location.hash!=='#aller-plus-loin')setTab(tabForHash(location.hash));
    target.scrollIntoView();
  }
  window.addEventListener('hashchange',revealHash);
  const cardSummaries=[];
  function setLevel(band){
    activeLevel=Object.hasOwn(levels.labels,band)?band:'all';
    $('#home-level').value=activeLevel;$('#lesson-level').value=activeLevel;
    for(const {theme,summary} of cardSummaries){
      const rows=levels.rows(theme,window.EspaceEnrichment[theme.id]);
      summary.textContent=activeLevel==='all'?['6','78','9'].map(k=>levels.labels[k]+' : '+rows.filter(r=>r.band===k).length).join(' · '):rows.filter(r=>r.band===activeLevel).length+' activités · '+levels.labels[activeLevel];
    }
    let visible=0;
    for(const row of printSelections){const show=activeLevel==='all'||row.band===activeLevel;row.card.dataset.levelHidden=show?'no':'yes';row.answer.dataset.levelHidden=row.card.dataset.levelHidden;if(show)visible++;}
    if(activeTheme)$('#level-count').textContent=visible+' activités affichées dans ce niveau.';
  }
  function levelMark(card,id,kind,index,item){
    const band=levels.get(id,kind,index,item);appendText(card,'p','Niveau conseillé : '+levels.labels[band],'level-mark');return band;
  }

  function addPrintSelection(card, answer, labelText,band){
    const label=element('label',undefined,'print-selection');const input=element('input');input.type='checkbox';input.checked=true;
    label.append(input,element('span',labelText));card.append(label);
    const update=()=>{card.dataset.include=input.checked?'yes':'no';answer.dataset.include=card.dataset.include;};
    input.addEventListener('change',update);printSelections.push({input,update,band,card,answer});update();
  }
  function renderVisual(parent,diagram){
    if(!diagram)return;
    const figure=element('figure',undefined,'diagram enrichment-visual');
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 420 155');svg.setAttribute('role','img');svg.setAttribute('aria-label',diagram.label);svg.innerHTML=diagram.svg;
    figure.append(svg);appendText(figure,'figcaption',diagram.label);parent.append(figure);
  }
  function openTheme(id, focus=true) {
    const theme=byId.get(id); if(!theme){showHome(focus);return;}
    activeTheme=id;setTab('theory');window.AtlasDemonstrations?.mount($('#atlas-demonstration'),id);printSelections=[]; $('#include-theory').checked=true; document.body.dataset.includeTheory="yes"; renderContinuation(id); $('#home').hidden=true; $('#lesson').hidden=false; $('#lesson-title').textContent=theme.title; $('#intro').textContent=theme.intro;
    $('.answer-title').textContent=theme.title; const containers=['#theory','#examples','#questions','#tasks','#answer-list','#task-answers','#worked','#validation-tasks','#validation-answers']; containers.forEach(selector=>$(selector).replaceChildren());
    const diagram=window.EspaceDiagrams[id]; $('#diagram').replaceChildren();
    if(diagram){const figure=element('figure',undefined,'diagram');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 420 155');svg.setAttribute('role','img');svg.setAttribute('aria-label',diagram.label);svg.innerHTML=diagram.svg;figure.append(svg);appendText(figure,'figcaption',diagram.label);$('#diagram').append(figure);}
    theme.theory.forEach(([title,text])=>{const card=element('article',undefined,'info');appendText(card,'h3',title);appendText(card,'p',text);$('#theory').append(card);});
    theme.examples.forEach(([title,text])=>{const card=element('article',undefined,'example');appendText(card,'h4',title);appendText(card,'p',text);$('#examples').append(card);});
    const extra=window.EspaceEnrichment[id];
    extra.worked.forEach(item=>{const card=element('article',undefined,'info worked');appendText(card,'h3',item.title);renderVisual(card,item.diagram);appendText(card,'p',item.text);$('#worked').append(card);});
    theme.questions.forEach((question,index)=>{
      const card=element('article',undefined,'exercise'); card.id=`question-${id}-${index+1}`; const band=levelMark(card,id,'Q',index,question); const heading=appendText(card,'h3',`Q${String(index+1).padStart(2,"0")} · ${question.prompt}`); heading.id=`q-${id}-${index}`;
      const form=element('form'); const group=element('fieldset'); group.setAttribute('aria-labelledby',heading.id);
      const multiple=question.kind==='multiple'; if(multiple)appendText(group,'p','Plusieurs réponses sont possibles.');
      const options=choicesFor(question,index); options.forEach((value,optionIndex)=>{const label=element('label',undefined,'choice');const input=element('input');input.type=multiple?'checkbox':'radio';input.name=`q-${id}-${index}`;input.value=value;input.id=`q-${id}-${index}-${optionIndex}`;label.append(input,element('span',value));group.append(label);});
      form.append(group);const button=appendText(form,'button','Vérifier','choice-check');button.type='submit';const feedback=element('p',undefined,'feedback');feedback.hidden=true;feedback.setAttribute('role','status');
      form.addEventListener('submit',event=>{event.preventDefault();const selected=[...form.querySelectorAll('input:checked')].map(input=>input.value);feedback.hidden=false;if(!selected.length){feedback.textContent='Choisis une proposition avant de vérifier.';feedback.classList.remove('success');return;}const expected=multiple?question.answers:[question.answer];const correct=selected.length===expected.length&&selected.every(value=>expected.includes(value)); feedback.classList.toggle('success',correct);feedback.textContent=correct?`Bien joué. ${question.explanation}`:'Ce n’est pas encore ça. Relis la consigne et essaie une autre réponse.';});
      const answerText=multiple?question.answers.join(' ; '):question.answer;
      const solution=element('details');appendText(solution,'summary','Voir l’explication');appendText(solution,'p',`${answerText}. ${question.explanation}`);form.append(feedback,solution);card.append(form);$('#questions').append(card);
      const answer=appendText($('#answer-list'),'p',`Q${String(index+1).padStart(2,"0")} · ${levels.labels[band]} · ${question.prompt} — ${answerText}. ${question.explanation}`); addPrintSelection(card,answer,'Inclure cette question à l’impression',band);
    });
    function renderTask(task,index,validation=false){
      const code=(validation?'V':'A')+String(index+1).padStart(2,'0');
      const card=element('article',undefined,validation?'task validation-task':'task');
      card.id=`${validation?'validation':'activity'}-${id}-${index+1}`;
      const band=levelMark(card,id,validation?'V':'A',index,task);
      appendText(card,'h3',`${code} · ${task.prompt}`);renderVisual(card,task.diagram);
      const label=appendText(card,'label','Ma réponse ou mes observations :');label.htmlFor=`task-${code}-${id}`;
      const answer=element('textarea',undefined,'practice-response');answer.id=label.htmlFor;answer.rows=3;const printed=element('div',undefined,'print-response');answer.addEventListener('input',()=>{printed.textContent=answer.value;});card.append(answer,printed);
      if(task.sketch)card.append(sketchPanel(`sketch-${id}-${code}`));
      if(!validation){const detail=element('details');appendText(detail,'summary','Voir une piste de vérification');appendText(detail,'p',task.guidance);card.append(detail);}
      $(validation?'#validation-tasks':'#tasks').append(card);
      const correction=appendText($(validation?'#validation-answers':'#task-answers'),'p',`${code} · ${levels.labels[band]} · ${task.prompt} — ${task.guidance}`);
      addPrintSelection(card,correction,'Inclure cette activité à l’impression',band);
    }
    theme.tasks.concat(extra.practice).forEach((task,index)=>renderTask(task,index));
    extra.validation.forEach((task,index)=>renderTask(task,index,true));
    setLevel(activeLevel);
    if(focus){const url=new URL(location.href);url.searchParams.set('theme',id);url.hash='';history.replaceState(null,'',url);$('#lesson-title').focus();}
  }
  function showHome(focus=true) {window.AtlasDemonstrations?.stop();activeTheme=null;$('#lesson').hidden=true;$('#home').hidden=false;if(focus){const url=new URL(location.href);url.searchParams.delete('theme');url.hash='';history.replaceState(null,'',url);$('#home h1').setAttribute('tabindex','-1');$('#home h1').focus();}}
  themes.forEach((theme,index)=>{
    const button=element('button',undefined,'theme-card');button.type='button';
    const plate=element('span',undefined,'atlas-plate');plate.dataset.plate=String(index);plate.setAttribute('aria-hidden','true');button.append(plate);
    const copy=element('span',undefined,'atlas-chapter');appendText(copy,'span','Chapitre '+(index+1),'chapter-number');appendText(copy,'strong',theme.title);appendText(copy,'span',theme.intro);
    const summary=appendText(copy,'span','','level-summary');cardSummaries.push({theme,summary});button.append(copy);appendText(button,'span','→','chapter-arrow').setAttribute('aria-hidden','true');
    button.addEventListener('click',()=>openTheme(theme.id));$('#theme-list').append(button);
  });
  $('#home-level').addEventListener('change',()=>setLevel($('#home-level').value));
  $('#lesson-level').addEventListener('change',()=>setLevel($('#lesson-level').value));
  setLevel(params.get('level')||'all');
  $('#select-all').addEventListener('click',()=>printSelections.filter(r=>activeLevel==='all'||r.band===activeLevel).forEach(({input,update})=>{input.checked=true;update();}));
  $('#select-none').addEventListener('click',()=>printSelections.filter(r=>activeLevel==='all'||r.band===activeLevel).forEach(({input,update})=>{input.checked=false;update();}));
  $('#include-theory').addEventListener('change',()=>{document.body.dataset.includeTheory=$('#include-theory').checked?'yes':'no';});
  $('#back').addEventListener('click',()=>showHome());
  $('#print-student').addEventListener('click',()=>{document.body.dataset.print='student';window.print();});
  $('#print-teacher').addEventListener('click',()=>{document.body.dataset.print='teacher';window.print();});
  window.addEventListener('afterprint',()=>{delete document.body.dataset.print;});
  const initial=params.get('theme');if(initial&&byId.has(initial)){openTheme(initial,false);revealHash();}
})();
