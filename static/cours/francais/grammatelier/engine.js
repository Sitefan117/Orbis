(function(g){
  'use strict';
  const catalog=g.GrammarCatalogue, byCode=new Map(catalog.skills.map(s=>[s.code,s]));
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function shuffled(rows){
    const out=rows.slice();
    for(let i=out.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  }
  function series(code){
    const bank=g.GrammarBanks[code];
    if(!byCode.has(code)||!bank?.items.length)throw Error('Compétence inconnue : '+code);
    const {items,task,labels=['Réponse'],choices=[],kind='text'}=bank;
    return [0,1,2].map(i=>{
      const section=items.slice(Math.floor(i*items.length/3),Math.floor((i+1)*items.length/3));
      // Alterner les réponses possibles pour éviter un bilan tout positif ou tout négatif.
      let draw=shuffled(section);
      if(choices.length){
        const buckets=choices.map(choice=>draw.filter(item=>item[1]===choice));
        draw=[];
        while(buckets.some(bucket=>bucket.length)){
          for(const bucket of shuffled(buckets))if(bucket.length)draw.push(bucket.pop());
        }
      }
      return draw.map(([sentence,answer])=>({
        code,task,sentence,answer,labels,choices,kind,level:i+1,
        prompt:task+'\n'+sentence,phase:'practice'
      }));
    });
  }
  // Même tirage pour le dossier, le corrigé et le bilan. Deux phrases inédites par tiers.
  function dossier(code,perStage=4){
    const practice=[],validation=[];
    for(const part of series(code)){
      practice.push(...part.slice(2,perStage+2));
      validation.push(...part.slice(0,2).map(q=>({...q,phase:'validation'})));
    }
    return {practice,validation};
  }
  function completeSession(code){
    const {practice,validation}=dossier(code,2);
    return practice.concat(validation);
  }
  function generate(codes,level,count,mode){
    if(!codes?.length)throw Error('Coche au moins une compétence.');
    count=Math.max(codes.length,Number(count)||1);
    const queues=codes.map((code,i)=>{
      const n=Math.ceil((count-i)/codes.length);
      const parts=series(code);
      if(level){
        const part=parts[level-1];
        return Array.from({length:n},(_,j)=>part[j%part.length]);
      }
      // Répartir les exercices entre les trois tiers, sans doublon si la banque suffit.
      const total=parts.flat().length;
      const sizes=parts.map(part=>Math.floor(n/total)*part.length);
      let remainder=n%total;
      for(let j=0;j<remainder;j++)sizes[Math.floor(3*j/remainder)]++;
      for(let i=0;i<3;i++){
        const limit=Math.ceil(n/total)*parts[i].length;
        if(sizes[i]>limit){
          const k=sizes.findIndex((s,j)=>s<Math.ceil(n/total)*parts[j].length);
          if(k>=0){sizes[i]--;sizes[k]++;}
        }
      }
      return parts.flatMap((part,k)=>Array.from({length:sizes[k]},(_,j)=>part[j%part.length]));
    });
    return Array.from({length:count},(_,i)=>{
      const q=queues[i%codes.length][Math.floor(i/codes.length)];
      return {...q,id:q.code+'-'+i,phase:mode==='validation'?'validation':'practice'};
    });
  }
  const clean=s=>String(s??'').normalize('NFC').trim().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/\s+([?.!,])/g,'$1');
  const normal=s=>clean(s).toLowerCase().replace(/[.,!?;:]/g,'').trim();
  const aliases={'complément du nom':'cn','complément de phrase':'cp','complément direct du verbe':'cvd','complément indirect du verbe':'cvi','groupe nominal':'gn','groupe adjectival':'gadj','groupe nominal avec préposition':'gn avec préposition','affirmative':'positive'};
  function grade(q,input){
    const raw=Array.isArray(input)?input.join('|'):input;
    const fields=String(raw??'').split(/[|/]/);
    const expected=q.answer.split('|');
    const valid=fields.length===expected.length&&fields.every(x=>x.trim());
    const format=x=>q.code==='G103'?clean(x):aliases[normal(x)]||normal(x);
    return {valid,correct:valid&&fields.every((x,i)=>format(x)===format(expected[i])),message:'Complète chaque réponse avant de valider.'};
  }
  function answerText(q){return q.answer.replaceAll('|',' / ');}
  function strategy(q){const s=byCode.get(q.code);return {steps:[s.method1,s.method2]};}
  // Chaque rangée représente un état ou un découpage du même exemple.
  function illustration(s){
    const card=(label,value)=>'<span class="model-card" data-role="'+esc(label)+'"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></span>';
    const rows=s.visual.split('~').map((row,i)=>'<div class="model-row" data-row="'+i+'">'+row.split(';').map(piece=>card(...piece.split('|'))).join('')+'</div>').join('');
    // Montrer l'inclusion du GAdv dans le GV sans répéter les mots de la phrase.
    const nested=s.code==='G304'?'<div class="model-row" data-row="0">'+card('GN sujet','Le bus')+'<div class="model-group"><small>Groupe verbal</small><div class="model-row">'+card('Verbe','roule')+'<div class="model-group"><small>Groupe adverbial</small><div class="model-row">'+card('Adverbe','très')+card('Adverbe noyau','vite')+'</div></div></div></div></div>':rows;
    return '<figure class="grammar-illustration grammar-model" data-theory="'+esc(s.code)+'"><figcaption>Je regarde les mots et leurs rôles</figcaption>'+
      nested+'</figure>';
  }
  function diagram(q){return illustration(byCode.get(q.code));}
  function theory(s){
    const l=s.lesson;
    if(!l)throw Error('Méthode absente : '+s.code);
    const examples=l.examples.map((e,i)=>'<section class="worked-example" data-example="'+(i+1)+'"><h4>Exemple '+(i+1)+' · '+esc(e.question)+'</h4>'+
      illustration({...s,code:s.code+'-example-'+(i+1),visual:e.visual}).replace('Je regarde les mots et leurs rôles','J’observe le découpage')+
      '<p><strong>J’applique</strong> · '+esc(e.analysis)+'</p><p class="worked-check"><strong>Je vérifie</strong> · '+esc(e.check)+'</p></section>').join('');
    return '<div class="grammar-theory" data-method="'+esc(s.code)+'"><section class="method-explanation"><h3>Je comprends la méthode</h3>'+
      '<h4>'+esc(l.title)+'</h4><p>'+esc(l.explanation)+'</p><ol class="method-steps">'+l.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol></section>'+
      '<div class="worked-examples">'+examples+'</div><section class="try"><h3>À toi</h3><p>'+esc(l.practice)+'</p></section></div>';
  }
  function summary(questions,records){const skills=[...new Set(questions.map(q=>q.code))].map(code=>{const s=byCode.get(code),rs=records.filter(r=>r.code===code),v=rs.filter(r=>r.phase==='validation');return {code,title:s.title,done:rs.length,planned:questions.filter(q=>q.code===code).length,independent:rs.filter(r=>r.correct&&!r.hints).length,aided:rs.filter(r=>r.correct&&r.hints).length,corrected:rs.filter(r=>!r.correct).length,validationDone:v.length,validationCorrect:v.filter(r=>r.correct).length};});return {done:records.length,planned:questions.length,independent:records.filter(r=>r.correct&&!r.hints).length,aided:records.filter(r=>r.correct&&r.hints).length,corrected:records.filter(r=>!r.correct).length,skills};}
  g.GrammarEngine={catalog,byCode,esc,generate,dossier,completeSession,grade,answerText,strategy,diagram,illustration,theory,summary};
})(globalThis);
