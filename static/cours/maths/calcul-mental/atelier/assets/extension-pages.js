(function (g) {
 'use strict';
 const E=g.MentalEngine, esc=E.esc;
 function spread(pool,count,s,level){
  if(['CV01','CV02','CV03','CV06'].includes(s.code))return E.practiceBag(s.code,level,()=>0.37);
  const groups=new Map();
  for(const spec of pool){
   const key=s.type==='geometry'?`${spec.shape}:${spec.missing===undefined?'direct':'inverse'}`:s.type==='conversion'?(spec.h===undefined?spec.from+' → '+spec.to:spec.reverse?'durée à décomposer':'durée à regrouper'):s.type==='equation'?spec.form??`${spec.a===1?'simple':'produit'}:${Math.sign(spec.b)}`:'';
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(spec);
  }
  const bands=[...groups.entries()].sort(([a],[b])=>Number(String(b).startsWith('durée'))-Number(String(a).startsWith('durée'))).map(([,items])=>items);
  // Start with one item of each structure, then vary its numbers.
  const first=[];
  for(let i=0;i<count;i++)for(const band of bands){
   const pick=band[Math.floor(band.length*(i+1)/(count+1))];
   if(pick)first.push(pick);
  }
  return [...first,...pool];
 }
 function dossierQuestions(s){
  const seen=new Set();
  const take=(level,count,phase)=>{
   const pool=E.poolFor(s.code,level);
   const items=[];
   for(const spec of spread(pool,count,s,level)){
    const p=E.makeProblem(s.code,spec,level);
    if(seen.has(p.key))continue;
    seen.add(p.key);
    items.push({...p,phase});
    if(items.length===count)break;
   }
   return items;
  };
  return [...[1,2,3].flatMap(level=>take(level,4,'practice')),...take(3,6,'validation')];
 }
 function page(s,problems=false){
  const generated=dossierQuestions(s);
  const questions=problems?E.includeProblems(generated):generated;
  const practice=questions.filter(p=>p.phase==='practice'), validation=questions.filter(p=>p.phase==='validation');
  const used=new Set(questions.map(p=>p.key));
  const example=s.type==='geometry'&&E.poolFor(s.code,1).map(spec=>E.makeProblem(s.code,spec,1)).find(p=>!used.has(p.key));
  const equationVisual=p=>p.kind!=='equation'?'':p.level===1?p.figure:p.level===2?'<div class="equation-draw-space"><strong>À toi de représenter l’équation.</strong><span>Dessine les deux plateaux et garde l’égalité.</span></div>':'';
  const list=items=>`<ul>${items.map(p=>{const visual=p.kind==='equation'?equationVisual(p):p.figure||'',wide=(p.statement||visual)&&p.code!=='EQ08',classes=[wide?'wide-question':'',p.code==='EQ08'?'equation-box-question':''].filter(Boolean).join(' ');return `<li${classes?` class="${classes}"`:''}><strong>${esc(p.statement||p.prompt)}</strong>${visual}${p.options?`<div class="algebra-print-options">${p.options.map((choice,i)=>`<span>${'ABC'[i]}. ${esc(choice)}</span>`).join('')}</div>`:''}<div class="paper-answers">${p.labels.map(l=>`<span>${esc(l)} : <i class="paper-blank"></i></span>`).join('')}</div><div class="paper-work"></div></li>`;}).join('')}</ul>`;
  const key=items=>`<ul>${items.map(p=>`<li><strong>${esc(p.statement||p.prompt)} → ${esc(p.expected)}</strong>${p.figure||''}<ul>${E.strategy(p).steps.map(step=>`<li>${esc(step)}</li>`).join('')}</ul></li>`).join('')}</ul>`;
  const title=`<span class="code">${s.code}</span> ${esc(s.title)}`;
  const requirements=s.prerequisites.length?`<p>À travailler avant : ${s.prerequisites.map(code=>`<a href="aide-memoire.html#${code}">${code}</a>`).join(', ')}.</p>`:'';
  return `<article class="memo-page" id="${s.code}" data-chapter="${s.chapter}">
   <div class="course-theory">
    <p class="memo-chapter">Repère de travail · ${esc(s.per)}</p>
    <h2>${title}</h2>
    <section class="learn"><h3>Je comprends</h3><p>${esc(s.objective)}</p>${requirements}
     <div class="method"><strong>${esc(s.method1)}</strong><p>${esc(s.example1)}</p></div>
     <div class="method"><strong>${esc(s.method2)}</strong><p>${esc(s.example2)}</p></div>
    </section>
    <section class="manipulate"><h3>Je représente le calcul</h3><p>${esc(s.manipulation)}</p></section>
    ${example?`<section class="memo-example"><h3>J’observe un autre exemple</h3>${example.figure}<p>${esc(example.detail)}</p></section>`:''}
   </div>
   <section class="course-exercises"><h3>${title} · Je m’entraîne</h3>${list(practice)}</section>
   <section class="course-validation"><h3>${title} · Je montre ce que je sais</h3><p>Calcule sans consulter les aides.</p>${list(validation)}</section>
   <section class="course-answer-key"><h3>${title} · Corrigé enseignant</h3><h4>Entraînement</h4>${key(practice)}<h4>Validation</h4>${key(validation)}</section>
   <p class="memo-bottom"><a href="index.html?skill=${s.code}">M’entraîner sur ${s.code} →</a></p>
  </article>`;
 }
 function contextualizeStaticPage(article){
  const items=[...article.querySelectorAll('.course-exercises li > strong')];
  const normalize=prompt=>prompt.replace(/\s/g,'').replace(/[−–]/g,'-').replace(/[÷:]/g,':');
  const prompts=new Set(items.map(item=>normalize(item.textContent)));
  const matches=new Map();
  for(const level of [1,2,3]){
   for(const spec of E.poolFor(article.id,level)){
    const p=E.makeProblem(article.id,spec,level),key=normalize(p.prompt);
    if(prompts.has(key)&&!matches.has(key))matches.set(key,p);
   }
  }
  let eligible=0,variant;
  for(const item of items){
   const match=matches.get(normalize(item.textContent));
   if(match&&eligible++%3===0){
    variant??=E.contextualize(match).problemVariant;
    item.textContent=E.contextualize(match,variant++).statement;
    item.parentElement?.classList.add('wide-question');
   }
  }
 }
 g.MentalExtensionPages={page,dossierQuestions,contextualizeStaticPage};
})(globalThis);
