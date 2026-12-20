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
  function diagram(q){
    const s=byCode.get(q.code);
    return '<div class="grammar-puzzle">'+s.parts.split(';').map(x=>{
      const [label,value]=x.split('|');
      return '<div><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';
    }).join('')+'</div>';
  }
  function illustration(skill){
    const code=skill.code;
    if (!['G101','G201','G202','G302','G501','G502','G508','G510','G605'].includes(code)) return '';
    // These examples are demonstrations, separate from the exercises.
    const picture=code==='G302'
      ? '<rect x="8" y="16" width="83" height="46" rx="9" fill="#eaf5f0" stroke="#285f4c" stroke-width="2"/><text x="49" y="36" text-anchor="middle" font-size="11" fill="#20332e">AUJOURD’HUI</text><text x="49" y="53" text-anchor="middle" font-size="15" fill="#285f4c">ferme</text><path d="M95 39h22m-7-7 8 7-8 7" fill="none" stroke="#205f89" stroke-width="3"/><rect x="123" y="16" width="88" height="46" rx="9" fill="#edf5fb" stroke="#205f89" stroke-width="2"/><text x="167" y="36" text-anchor="middle" font-size="11" fill="#20332e">HIER</text><text x="167" y="53" text-anchor="middle" font-size="15" fill="#205f89">fermait</text>'
      : ['G510','G605'].includes(code)
      ? '<rect x="6" y="14" width="64" height="35" rx="8" fill="#eaf5f0" stroke="#285f4c" stroke-width="2"/><text x="38" y="37" text-anchor="middle" font-size="14" fill="#20332e">le vélo</text><rect x="79" y="14" width="130" height="35" rx="8" fill="#edf5fb" stroke="#205f89" stroke-width="2"/><text x="144" y="37" text-anchor="middle" font-size="14" fill="#20332e">qui roule</text><path d="M145 57c0 23-85 23-85 0m-5 7 5-7 5 7" fill="none" stroke="#205f89" stroke-width="2"/>'
      : code==='G508'
      ? '<circle cx="30" cy="30" r="14" fill="#e7b96f" stroke="#285f4c" stroke-width="2"/><path d="M30 44v31m-17-16 17-12 17 12" fill="none" stroke="#285f4c" stroke-width="3"/><rect x="91" y="37" width="36" height="28" rx="3" fill="#edf5fb" stroke="#205f89" stroke-width="3"/><path d="M109 39v24M57 51h23m-7-6 7 6-7 6M136 51h23m-7-6 7 6-7 6" fill="none" stroke="#205f89" stroke-width="3"/><circle cx="188" cy="30" r="14" fill="#e7b96f" stroke="#285f4c" stroke-width="2"/><path d="M188 44v31m-17-16 17-12 17 12" fill="none" stroke="#285f4c" stroke-width="3"/>'
      : code==='G501'
      ? '<circle cx="62" cy="40" r="26" fill="#fff" stroke="#205f89" stroke-width="3"/><path d="M62 21v19l13 8" fill="none" stroke="#205f89" stroke-width="3"/><path d="M119 54h45l10-15h-55z" fill="#e7b96f" stroke="#285f4c" stroke-width="2"/><circle cx="130" cy="59" r="6" fill="#285f4c"/><circle cx="163" cy="59" r="6" fill="#285f4c"/>'
      : '<circle cx="52" cy="27" r="13" fill="#e7b96f" stroke="#285f4c" stroke-width="3"/><path d="M52 41v34m-25-21 25-12 25 12M52 75 35 94m17-19 17 19" fill="none" stroke="#285f4c" stroke-width="4" stroke-linecap="round"/><path d="M99 61h32m-9-8 10 8-10 8" fill="none" stroke="#205f89" stroke-width="3"/><path d="M153 48h45l-6 28h-33z" fill="#e7b96f" stroke="#285f4c" stroke-width="3"/><path d="M158 48c1-14 34-14 35 0" fill="#f6e1b6" stroke="#285f4c" stroke-width="3"/>';
    const caption=code==='G302'?'Lina ferme la porte aujourd’hui. Hier, elle fermait la porte. Le verbe change avec le temps.'
      : ['G510','G605'].includes(code)?'Le vélo qui roule est bleu. « Qui roule » précise le vélo. « Qui » reprend le vélo.'
      : code==='G508'?'Noé donne un livre à Léa. Il donne quoi ? Un livre. Il le donne à qui ? À Léa.'
      : code==='G501'?'Le matin, le bus roule. « Le matin » précise le moment.'
      :'Lina prépare un repas. Le dessin aide à repérer qui agit et ce qui est préparé.';
    return '<figure class="grammar-illustration"><svg viewBox="0 0 220 105" role="img" aria-label="'+esc(caption)+'" xmlns="http://www.w3.org/2000/svg">'+picture+'</svg><figcaption>'+esc(caption)+'</figcaption></figure>';
  }
  function summary(questions,records){const skills=[...new Set(questions.map(q=>q.code))].map(code=>{const s=byCode.get(code),rs=records.filter(r=>r.code===code),v=rs.filter(r=>r.phase==='validation');return {code,title:s.title,done:rs.length,planned:questions.filter(q=>q.code===code).length,independent:rs.filter(r=>r.correct&&!r.hints).length,aided:rs.filter(r=>r.correct&&r.hints).length,corrected:rs.filter(r=>!r.correct).length,validationDone:v.length,validationCorrect:v.filter(r=>r.correct).length};});return {done:records.length,planned:questions.length,independent:records.filter(r=>r.correct&&!r.hints).length,aided:records.filter(r=>r.correct&&r.hints).length,corrected:records.filter(r=>!r.correct).length,skills};}
  g.GrammarEngine={catalog,byCode,esc,generate,dossier,completeSession,grade,answerText,strategy,diagram,illustration,summary};
})(globalThis);
