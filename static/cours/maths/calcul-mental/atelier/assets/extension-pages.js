(function (g) {
 'use strict';
 const E=g.MentalEngine, esc=E.esc;
 function dossierQuestions(s){
  const seen=new Set();
  const take=(level,count,phase)=>{
   const pool=E.poolFor(s.code,level);
   const items=[];
   // Spread the examples over the available operands.
   const stride=Math.max(1,Math.floor(pool.length/(count+1)));
   for(const spec of [...pool.filter((_,i)=>i%stride===0),...pool]){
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
  const list=items=>`<ul>${items.map(p=>`<li><strong>${esc(p.statement||p.prompt)}</strong><div class="paper-answers">${p.labels.map(l=>`<span>${esc(l)} : <i class="paper-blank"></i></span>`).join('')}</div><div class="paper-work"></div></li>`).join('')}</ul>`;
  const key=items=>`<ol>${items.map(p=>`<li><strong>${esc(p.prompt)} → ${esc(p.expected)}</strong><ol>${E.strategy(p).steps.slice(0,2).map(step=>`<li>${esc(step)}</li>`).join('')}</ol></li>`).join('')}</ol>`;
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
   </div>
   <section class="course-exercises"><h3>${title} · Je m’entraîne</h3>${[1,2,3].map(level=>`<h4>Niveau ${level}</h4>${list(practice.filter(p=>p.level===level))}`).join('')}</section>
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
  let eligible=0;
  for(const item of items){
   const match=matches.get(normalize(item.textContent));
   if(match&&eligible++%3===0)item.textContent=E.contextualize(match).statement;
  }
 }
 g.MentalExtensionPages={page,dossierQuestions,contextualizeStaticPage};
})(globalThis);
