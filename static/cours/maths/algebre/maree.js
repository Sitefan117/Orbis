(() => {
  const student=new URLSearchParams(location.search).get('eleve');
  const path=(zone,mode)=>{
    const u=new URL('../../../maree-x',location.href);
    if(student)u.searchParams.set('eleve',student);
    u.searchParams.set('zone',zone);
    if(mode==='practice'||mode==='solo')u.searchParams.set('phase',mode);
    else if(mode)u.searchParams.set('atelier',mode);
    return u.href;
  };
  function link(parent,label,n,mode){
    const a=document.createElement('a');a.href=path(n,mode);a.textContent=label;parent.append(a);
  }
  const trips={4:'La première traversée',9:'La tempête',15:'Le grand sauvetage'};
  const toolbar=document.createElement('nav');toolbar.className='ocean-links no-print';
  link(toolbar,'Mes révisions',0,'revision');
  for(const [n,title] of Object.entries(trips))link(toolbar,title,n,'bilan');
  document.querySelector('header').after(toolbar);
  let current=null;
  window.addEventListener('message',e=>{
    if(current&&e.origin===location.origin&&e.source===current.frame.contentWindow&&e.data?.type==='orbis-cahier'&&Number.isFinite(e.data.height))
      current.frame.style.height=Math.min(3200,e.data.height+36)+'px';
  });
  function action(parent,zone,mode,label){
    const btn=document.createElement('button');btn.type='button';btn.textContent=label;
    btn.setAttribute('aria-expanded','false');
    btn.onclick=()=>{
      const close=current?.btn===btn;
      current?.frame.remove();
      current?.btn.setAttribute('aria-expanded','false');current=null;
      if(close)return;
      const frame=document.createElement('iframe');frame.title=label;frame.className='no-print';
      frame.src=path(zone,mode);
      parent.after(frame);current={btn,frame};btn.setAttribute('aria-expanded','true');
      frame.scrollIntoView({block:'start'});
    };
    parent.append(btn);
  }
  for(let n=0;n<16;n++){
    const part=document.querySelector('#sequence'+n);
    const dock=document.createElement('nav');dock.className='dock no-print';
    const title=document.createElement('strong');title.textContent='Marée X · '+part.querySelector('h2').textContent;dock.append(title);
    link(dock,'Au port avec Noireau',n,'');link(dock,'Entraînement',n,'practice');link(dock,'Test au large',n,'solo');
    part.querySelector('h2').after(dock);
    const checks=document.createElement('div');checks.className='ocean-links no-print';
    action(checks,n,'guide','Je vérifie ma compréhension');
    (part.querySelector('.theory')||dock).after(checks);
    const end=document.createElement('div');end.className='dock no-print';
    const text=document.createElement('strong');text.textContent='À toi de résoudre sans les choix du jeu.';end.append(text);
    action(end,n,'cahier','Défi écrit');link(end,'En plein écran',n,'cahier');
    if(trips[n])link(end,trips[n],n,'bilan');
    part.append(end);
  }
  if(/^#sequence\d+$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
