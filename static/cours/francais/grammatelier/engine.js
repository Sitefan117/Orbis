(function(g){
  'use strict';
  const catalog=g.GrammarCatalogue||require('./catalogue.js'),byCode=new Map(catalog.skills.map(s=>[s.code,s]));
  const banks={G101:[['Le chat dort.','Le chat dort.'],['La fille lit.','La fille lit.'],['Les enfants jouent.','Les enfants jouent.']],G102:[['Les enfants jouent.','complète'],['Le chien aboie.','complète'],['Dans le jardin','incomplète']],G201:[['Le renard avance.','Le renard|avance'],['Les filles courent.','Les filles|courent'],['Maman prépare le repas.','Maman|prépare le repas']],G202:[['Le renard avance.','Le renard|avance'],['Les oiseaux chantent.','Les oiseaux|chantent'],['Mila dessine.','Mila|dessine']],G301:[['la maison','la|maison'],['un grand arbre','un|arbre'],['les vacances','les|vacances']],G302:[['Les élèves lisent.','lisent'],['Paul écrira.','écrira'],['Nous avons couru.','avons couru']],G401:[['Tu viens ici ?','interrogative'],['Ferme la porte !','impérative'],['Le soleil brille.','déclarative'],['Quelle belle journée !','exclamative']],G402:[['Lina ne court pas.','négative'],['Nous partons demain.','affirmative'],['Il ne vient jamais.','négative']],G501:[['Demain, nous partons à Berne.','temps'],['Le chat dort sur le canapé.','lieu'],['Il répond calmement.','manière']],G502:[['Mila mange une pomme.','une pomme'],['Tom regarde le film.','le film'],['Léo est malade.','attribut']],G601:[['Le petit renard avance rapidement.','D,N,Adj,V,Adv'],['Nous visitons le musée.','Pro,V,D,N'],['La pluie tombe.','D,N,V']],G602:[['Je viens car tu m’appelles.','subordination'],['Il pleut et je lis.','coordination'],['Le vent souffle, la porte claque.','juxtaposition']]};
  // Short sentences first; expansions and compound verbs come later.
  Object.assign(banks,{
    G101:[['Lina chante.','Lina chante.'],['La fille lit un livre.','La fille lit un livre.'],['Les enfants jouent dans le jardin.','Les enfants jouent dans le jardin.']],
    G102:[['Lina chante.','complète'],['Dans le jardin','incomplète'],['Les enfants du voisin jouent dans le jardin.','complète']],
    G201:[['Lina chante.','Lina|chante'],['Les filles courent vite.','Les filles|courent vite'],['Les enfants du voisin préparent un gâteau.','Les enfants du voisin|préparent un gâteau']],
    G202:[['Lina chante.','Lina|chante'],['Les oiseaux du jardin chantent.','Les oiseaux du jardin|chantent'],['Les enfants du voisin ont préparé un gâteau.','Les enfants du voisin|ont préparé']],
    G301:[['la maison','la|maison'],['un grand arbre','un|arbre'],['les belles maisons du village','les|maisons']],
    G401:[['Le soleil brille.','déclarative'],['Est-ce que tu viens demain ?','interrogative'],['Ferme doucement la porte !','impérative']],
    G601:[['La pluie tombe.','D,N,V'],['Nous visitons le musée.','Pro,V,D,N'],['Le petit renard avance rapidement.','D,Adj,N,V,Adv']],
    G602:[['Le vent souffle, la porte claque.','juxtaposition'],['Il pleut et je lis.','coordination'],['Je lis pendant que la pluie tombe.','subordination']]
  });
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Each skill advances independently, even when several skills share a worksheet.
  // Missing banks are reported explicitly instead of dereferencing undefined.length.
  function generate(codes,level,count,mode){
    if(!Array.isArray(codes)||!codes.length)throw Error('Choisis au moins une compétence.');
    const out=[];
    // Pick a fresh starting point per skill and stage, then cycle without
    // repeating until the available examples in that stage are exhausted.
    const rotations=new Map();
    function rotatedIndex(key,position,size){
      if(!rotations.has(key))rotations.set(key,Math.floor(Math.random()*size));
      return (rotations.get(key)+position)%size;
    }
    const instructions={G101:'Remets les mots dans l’ordre pour écrire une phrase.',G102:'Écris « complète » ou « incomplète ».',G201:'Écris le groupe sujet puis le groupe verbal, séparés par /.',G202:'Écris le sujet puis le verbe, séparés par /.',G301:'Écris le déterminant puis le nom, séparés par /.',G302:'Recopie le verbe conjugué.',G401:'Écris le type de phrase.',G402:'Écris « affirmative » ou « négative ».',G501:'Indique la valeur du groupe entre crochets : temps, lieu ou manière.',G502:'Recopie le complément du verbe ou écris « attribut ».',G601:'Indique la classe de chaque mot dans l’ordre : D, N, Adj, Pro, V ou Adv.',G602:'Écris « juxtaposition », « coordination » ou « subordination ».'};
    for(let i=0;i<count;i++){
      const code=codes[i%codes.length],s=byCode.get(code),bank=banks[code],extension=g.GrammarExtensions?.[code];
      if(!s||(!extension&&!bank?.length))throw Error(`La compétence ${code} ne dispose pas encore d’exercices.`);
      const position=Math.floor(i/codes.length),total=Math.floor(count/codes.length)+(codes.indexOf(code)<count%codes.length?1:0);
      const difficulty=level||Math.min(3,1+Math.floor(position*3/Math.max(1,total)));
      // Keep all sentences within one stage distinct; validation uses the last
      // three entries, leaving the practice examples available separately.
      if(extension){
        const totalItems=extension.items.length;
        const validationCount=totalItems>=20?3:2;
        const practiceCount=totalItems-validationCount;
        const stage=mode==='validation'?3:difficulty;
        const start=mode==='validation'?practiceCount:Math.floor((stage-1)*practiceCount/3);
        const end=mode==='validation'?totalItems:Math.floor(stage*practiceCount/3);
        const size=end-start;
        const first=level||mode==='validation'?0:Math.ceil((stage-1)*total/3);
        const [sentence,answer]=extension.items[start+rotatedIndex(code+':'+stage,position-first,size)];
        out.push({id:code+'-'+mode+'-'+i,code,level:stage,prompt:extension.task+'\n« '+sentence+' »',labels:['Réponse'],answer,kind:'text',phase:'practice'});
        continue;
      }
      const pool=g.GrammarQuestions?.[code]?.[difficulty-1];
      const stageSize=level?total:Math.ceil(total/3);
      const offset=mode==='validation'?5+position:rotatedIndex(code+':'+difficulty,position,Math.max(1,Math.min(5,pool?.length||1)));
      const row=pool?.length?pool[offset%pool.length]:bank[Math.min(difficulty-1,bank.length-1)];
      let sentence=row[0];
      if(code==='G101')sentence=sentence.replace(/[.]/g,'').split(' ').reverse().join(' / ');
      if(code==='G501'&&!pool)sentence=['[Demain], nous partons.','Le chat dort [sur le canapé].','Il répond [calmement].'][difficulty-1];
      const task=code==='G302'?(mode==='print'?'Souligne le verbe conjugué et écris son infinitif.':'Écris le verbe conjugué puis son infinitif, séparés par /.'):instructions[code];
      out.push({id:`${code}-${difficulty}-${i}-${Date.now()}`,code,level:difficulty,prompt:`${task}\n« ${sentence} »`,labels:['Réponse'],answer:row[1],kind:'text',phase:'practice'});
    }
    return out;
  }
  function completeSession(code){const qs=[];for(let level=1;level<=3;level++)qs.push(...generate([code],level,2,'course'));qs.push(...generate([code],3,g.GrammarExtensions?.[code]?2:3,'validation').map(q=>({...q,phase:'validation'})));return qs;}
  function normal(v){return String(v??'').trim().toLocaleLowerCase('fr').replace(/[’']/g,"'").replace(/[.!?;:]/g,'').replace(/\s*,\s*/g,',').replace(/\s+/g,' ');}
  function grade(q,raw){
    const text=String(Array.isArray(raw)?raw[0]:raw??'').trim();
    // Punctuation and capitals are precisely the skills assessed in G103.
    const punctuation=s=>s.replace(/[’']/g,"'").replace(/\s+/g,' ').replace(/\s*([?.!])$/,'$1');
    const answer=q.code==='G103'?punctuation(text):normal(text).replace(/\s*[|/]\s*/g,'|');
    const expected=q.code==='G103'?punctuation(q.answer):normal(q.answer);
    return {valid:Boolean(text),correct:answer===expected,message:'Écris une réponse avant de valider.'};
  }
  function answerText(q){return q.answer.replace('|',' / ');} function strategy(q){const s=byCode.get(q.code);return {h2:s.method1,h3:s.method2,steps:[s.method1,s.method2,`Réponse attendue : ${answerText(q)}`]};} function diagram(q){const s=byCode.get(q.code);return `<div class="diagram"><strong>${esc(s.visual)}</strong><p>${esc(s.example1)}</p></div>`;}
  function summary(questions,records){const skills=[...new Set(questions.map(q=>q.code))].map(code=>{const s=byCode.get(code),rs=records.filter(r=>r.code===code),v=rs.filter(r=>r.phase==='validation');return {code,title:s.title,done:rs.length,planned:questions.filter(q=>q.code===code).length,independent:rs.filter(r=>r.correct&&!r.hints).length,aided:rs.filter(r=>r.correct&&r.hints).length,corrected:rs.filter(r=>!r.correct).length,validationDone:v.length,validationCorrect:v.filter(r=>r.correct).length};});return {done:records.length,planned:questions.length,independent:records.filter(r=>r.correct&&!r.hints).length,aided:records.filter(r=>r.correct&&r.hints).length,corrected:records.filter(r=>!r.correct).length,skills};}
  const api={catalog,byCode,esc,generate,completeSession,grade,answerText,strategy,diagram,summary};if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.GrammarEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);
