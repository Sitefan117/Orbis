(function (g) {
 'use strict';
 const applied=typeof module!=='undefined'&&module.exports?require('./applied.js'):g.MentalApplied;
 const algebra=typeof module!=='undefined'&&module.exports?require('./algebra.js'):g.MentalAlgebra;

 const chapters = [
  {prefix:'FR', title:'Calculs avec des fractions'},
  {prefix:'PO', title:'Pourcentages'},
  {prefix:'NE', title:'Nombres négatifs'},
  {prefix:'PA', title:'Calculs avec parenthèses'}
 ];
 const skills = [];
 function skill(code,title,prerequisites,config){
  const chapter=code.slice(0,2), cycle3=['FR','PO','NE'].includes(chapter);
  skills.push({code,chapter,title,prerequisites,objective:title+'.',extension:true,
   per:cycle3?`9H · Cycle 3 · ${['FR','NE'].includes(chapter)?'MSN 32':'MSN 33'}`:'7H–8H · Cycle 2 · MSN 23',
   family:config.type,...config});
 }
 function exchange(code,title,pre,rank,subtract,example){
  const [name,next]=rank===100?['centièmes','dixième']:rank===10?['dixièmes','unité']:rank===1?['unités','dizaine']:['dizaines','centaine'];
  skill(code,title,pre,{type:'exchange',rank,subtract,
   method1:subtract?'Échanger avant de retirer':'Regrouper dix éléments',
   example1:example,
   method2:'Passer par le repère',
   example2:'Sur la droite, avance ou recule jusqu’au repère, puis fais le reste du trajet.',
   manipulation:`Dessine un tableau de numération. Montre que 10 ${name} valent 1 ${next}.`});
 }
 exchange('DC11','Additionner avec une retenue vers les dizaines',['PC06','DC04'],1,false,'47 + 8 : 47 + 3 = 50, puis 50 + 5 = 55.');
 exchange('DC12','Soustraire avec un emprunt aux dizaines',['PC07','DC05'],1,true,'62 − 7 : 62 − 2 = 60, puis 60 − 5 = 55.');
 exchange('DC13','Additionner avec une retenue vers les centaines',['DC08','DC11'],0.1,false,'470 + 80 : 470 + 30 = 500, puis 500 + 50 = 550.');
 exchange('DC14','Soustraire avec un emprunt aux centaines',['DC09','DC12'],0.1,true,'620 − 70 : 620 − 20 = 600, puis 600 − 50 = 550.');
 exchange('CD05','Additionner des dixièmes avec retenue',['CD01','DC11'],10,false,'1,2 + 0,9 : 1,2 + 0,8 = 2, puis 2 + 0,1 = 2,1.');
 exchange('CD06','Soustraire des dixièmes avec emprunt',['CD02','DC12'],10,true,'2,1 − 0,9 : 2,1 − 0,1 = 2, puis 2 − 0,8 = 1,2.');
 exchange('CD07','Additionner des centièmes avec retenue',['CD05'],100,false,'1,27 + 0,08 : 1,27 + 0,03 = 1,30, puis 1,30 + 0,05 = 1,35.');
 exchange('CD08','Soustraire des centièmes avec emprunt',['CD06'],100,true,'1,32 − 0,07 : 1,32 − 0,02 = 1,30, puis 1,30 − 0,05 = 1,25.');
 for(const [code,subtract,title,pre,example] of [
  ['CD09',false,'Additionner des décimaux sans retenue','CD01','1,2 + 0,7 = 1,9. Seuls les dixièmes changent.'],
  ['CD10',true,'Soustraire des décimaux sans emprunt','CD02','1,9 − 0,7 = 1,2. Seuls les dixièmes changent.']
 ]){
  skill(code,title,[pre],{type:'exchange',subtract,noExchange:true,
   method1:'Repérer le rang qui change',example1:example,method2:'Décomposer le nombre',
   example2:subtract?'1,29 − 0,07 : garde 1 unité et 2 dixièmes. Retire 7 centièmes de 9 centièmes.':'1,22 + 0,07 : garde 1 unité et 2 dixièmes. Ajoute 7 centièmes aux 2 centièmes.',
   manipulation:'Écris le nombre dans un tableau unités, dixièmes, centièmes. Entoure le rang modifié.'});
 }
 function lesson(code,title,pre,config,method1,example1,method2,example2,manipulation){
  skill(code,title,pre,{...config,method1,example1,method2,example2,manipulation});
 }
 for(const [code,op,different,pre,example] of [
  ['FR01','+',false,[],'2/7 + 3/7 = 5/7'],
  ['FR02','−',false,[],'5/7 − 2/7 = 3/7'],
  ['FR03','+',true,['FR01'],'1/2 + 1/4 = 2/4 + 1/4 = 3/4'],
  ['FR04','−',true,['FR02'],'3/4 − 1/2 = 3/4 − 2/4 = 1/4'],
  ['FR05','×',false,['LM01'],'2/3 × 3/4 = 6/12 = 1/2'],
  ['FR06','÷',false,['FR05'],'1/2 ÷ 3/4 = 1/2 × 4/3 = 2/3']
 ]){
  const add=op==='+', sub=op==='−';
  const verb=add?'Additionner':sub?'Soustraire':op==='×'?'Multiplier':'Diviser';
  const suffix=add||sub?different?' avec des dénominateurs différents':' avec le même dénominateur':'';
  const method=different?'Transformer en parts de même taille':add||sub?'Compter les parts de même taille':op==='×'?'Multiplier numérateurs et dénominateurs':'Multiplier par l’inverse du diviseur';
  lesson(code,verb+' des fractions'+suffix,pre,{type:'fraction',op,different},
   method,example,'Vérifier le résultat',sub?'Ajoute ce que tu as retiré pour retrouver la fraction de départ.':op==='÷'?'Multiplie le quotient par le diviseur pour retrouver la fraction de départ.':'Compare le résultat à une fraction repère comme 1/2 ou 1.',
   op==='÷'?'Compare deux quarts à une portion de trois quarts. Quelle fraction de cette portion as-tu ?':op==='×'?'Partage un rectangle en quatre colonnes et trois rangées. Garde deux rangées sur les trois premières colonnes.':'Sur deux bandes de même longueur, marque les parts, puis réunis-les ou retire-les.');
 }
 lesson('PO01','Calculer un pourcentage d’une quantité',['PC04','DM06'],{type:'percent'},
  'Utiliser une fraction repère','25 % de 80, c’est un quart de 80, donc 20.',
  'Partir de 10 %','30 % de 80 : 10 % vaut 8, donc 30 % vaut 24.','Dessine une grille de 100 cases et colorie 25 cases.');
 lesson('PO02','Calculer un prix après une réduction',['PO01','DC05'],{type:'discount'},
  'Calculer puis retirer la réduction','25 % de 80 CHF vaut 20 CHF. Prix final : 80 − 20 = 60 CHF.',
  'Calculer la part payée','Après 25 % de réduction, on paie 75 % du prix.','Sur une barre représentant le prix, barre la partie retirée.');
 lesson('NE01','Additionner des nombres négatifs et positifs',['PC06','PC07'],{type:'signed-add'},
  'Avancer ou reculer','−3 + 5 : pars de −3 et avance de 5. Tu arrives à 2.',
  'Former des paires opposées','Dans −3 + 5, trois +1 annulent trois −1. Il reste deux +1.','Trace une droite avec zéro au centre et dessine tes déplacements.');
 lesson('NE02','Soustraire des nombres négatifs et positifs',['NE01'],{type:'signed-sub'},
  'Ajouter l’opposé','2 − (−3) revient à 2 + 3, donc 5.',
  'Vérifier avec l’opération inverse','Si 2 − (−3) = 5, alors 5 + (−3) = 2.','Sur une droite, compare les déplacements +3 et −3.');
 lesson('NE03','Multiplier des nombres négatifs et positifs',['NE01','LM01'],{type:'signed-multiply'},
  'Déterminer le signe, puis calculer','(−3) × 4 = −12. Deux facteurs de même signe donnent un produit positif ; de signes différents, un produit négatif.',
  'S’appuyer sur une suite de produits','3 × (−2) = −6 ; 2 × (−2) = −4 ; 1 × (−2) = −2 ; 0 × (−2) = 0 ; (−1) × (−2) = 2.',
  'Dessine des groupes de jetons positifs ou négatifs. Compare ajouter des débits et annuler des débits.');
 lesson('NE04','Diviser des nombres négatifs et positifs',['NE03','DM01'],{type:'signed-divide'},
  'Déterminer le signe du quotient','(−24) ÷ 6 = −4. Deux nombres de même signe donnent un quotient positif ; de signes différents, un quotient négatif.',
  'Vérifier par multiplication','(−24) ÷ (−6) = 4 car 4 × (−6) = −24. On ne divise jamais par zéro.',
  'Sur une droite, représente plusieurs déplacements identiques et retrouve la valeur signée d’un déplacement.');
 for(const subtract of [false,true])lesson(subtract?'DC16':'DC15',
  subtract?'Soustraire avec des emprunts successifs':'Additionner avec des retenues successives',
  subtract?['DC12','DC14']:['DC11','DC13'],{type:'cascade',subtract},
  'Décomposer le deuxième nombre',subtract?'302 − 178 : retire 100, puis 70, puis 8. Tu obtiens 124.':'268 + 157 : ajoute 100, puis 50, puis 7. Tu obtiens 425.',
  'Passer par un nombre rond',subtract?'302 − 178 = 302 − 180 + 2 = 124.':'268 + 157 = 268 + 160 − 3 = 425.',
  'Utilise un tableau de numération. Représente chaque regroupement ou échange, y compris lorsque tu traverses un zéro.');
 lesson('PA01','Calculer une expression avec parenthèses',['PC06','LM01'],{type:'parentheses'},
  'Calculer d’abord dans les parenthèses','3 × (4 + 2) = 3 × 6 = 18.',
  'Représenter des groupes','Dessine 3 groupes de 4 + 2 objets. Chaque groupe contient 6 objets.','Compare 3 groupes de 4 auxquels tu ajoutes 2 objets, et 3 groupes qui contiennent chacun 4 + 2 objets.');
 applied.register(chapters,lesson);

 const prior = {PC03:['PC01'],PC04:['PC03'],PC05:['PC01'],PC06:['PC05'],PC07:['PC02','PC05'],
  DC02:['DC01'],DC03:['PC05','DC01'],DC04:['PC06','DC01'],DC05:['PC07','DC02'],
  DC06:['PC03','DC01'],DC07:['PC04','DC06'],DC08:['DC04'],DC09:['DC05'],DC10:['DC04','DC05'],
  LM02:['LM01'],LM03:['LM01'],LM04:['LM01'],LM05:['LM01'],LM06:['LM02'],LM07:['LM01'],
  DM01:['LM01'],DM02:['DM01'],DM03:['PC04','DM01'],DM04:['LM03','DM01'],DM05:['DM01'],DM06:['LM07','DM01'],
  CD01:['PC01'],CD02:['PC02'],CD03:['LM07','CD01'],CD04:['DM06','CD01']};
 function extend(catalog){
  catalog.chapters.push(...chapters);
  catalog.skills.push(...skills);
  for(const s of catalog.skills){
   const table=s.chapter==='TM'?['LM01']:s.chapter==='DR'?['DM01',s.code.replace('DR','TM')]:[];
   s.prerequisites ??= prior[s.code] || table;
  }
 }
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 function fraction(n,d){
  const g=gcd(n,d);
  return [n/g,d/g];
 }
 const fractionText=([n,d])=>d===1?String(n):`${n}/${d}`;
 const fmt=n=>String(Math.round(n*10000)/10000).replace('.',',');
 const signed=n=>n<0?`(−${-n})`:String(n);
 function pool(s,level){
  if(['conversion','equation','geometry'].includes(s.type)){
   const generatedCode=s.type==='equation'&&/^EQ(08|09|10|11|12)$/.test(s.code)?s.code:(s.sourceCode||s.code);
   return applied.pool({...s,code:generatedCode},['inverse','mixedDuration','distantArea','otherCompound'].includes(s.variant)&&level===1?2:level);
  }
  if(s.type==='algebra')return algebra.pool(s,level);
  if(['unrelated','composed','parenSub','negativeAdd','negativeSub'].includes(s.variant)&&level===1)level=2;
  const out=[];
  if(s.type==='exchange'){
   const {subtract,noExchange}=s,rank=s.rank??(level===3?100:10);
   const starts=s.code.startsWith('DC')?[1,2,3]:rank===100?[10,11,12]:[1,2,3];
   const limit=rank===100&&!noExchange&&level===3?20:starts[level-1]+[3,5,6][level-1];
   for(let high=starts[level-1];high<=limit;high++){
    for(let a=1;a<=9;a++)for(let b=1;b<=9;b++){
     const crosses=subtract?a<b:a+b>=10;
     if(crosses===Boolean(noExchange))continue;
     const upper=level===1||noExchange?0:level-1;
     const left=(10*high+a)/rank,right=(10*upper+b)/rank;
     if(left>right && (s.code!=='DC11'||left+right<=100)){
      out.push({left,right,a,b,upper});
     }
    }
   }
   if(noExchange&&level===2){
    for(let a=1;a<=9;a++)for(let b=1;b<=9;b++){
     if(subtract?a<=b:a+b>=10)continue;
     const tenth=(a%4+1)/10;
     out.push({left:a+tenth,right:b,a,b,rank:1});
    }
   }
  }else if(s.type==='cascade'){
   for(let h=1;h<=2+level;h++)for(let t=0;t<=3;t++)for(let u=0;u<=3;u++)for(let bt=5;bt<=8;bt++)for(let bu=6;bu<=9;bu++){
    const left=s.subtract?(level===3?h*1000:h*100)+10*t+u:(level===3?h*1000+700:h*100)+10*(t+6)+u+6;
    const right=(level>=2?100:0)+10*bt+bu;
    if(left>right)out.push({left,right});
   }
  }else if(['signed-multiply','signed-divide'].includes(s.type)){
   const signs=level===1?[[-1,1],[1,1]]:[[-1,1],[1,-1],[-1,-1],[1,1]];
   for(let x=1;x<=[5,9,12][level-1];x++)for(let y=2;y<=[5,9,12][level-1];y++)for(const [sa,sb] of signs){
    out.push({a:sa*(s.type==='signed-divide'?x*y:x),b:sb*y});
   }
  }else if(s.type==='fraction'){
   for(let b=2;b<=4+2*level;b++)for(let d=2;d<=4+2*level;d++){
    if(['+','−'].includes(s.op)){
     if(s.different?b===d:b!==d)continue;
     if(s.different&&level===1&&b%d!==0&&d%b!==0)continue;
    }
    for(let a=1;a<b;a++)for(let c=1;c<d;c++){
     if(s.op==='−'&&a*d<=c*b)continue;
     out.push({a,b,c,d});
    }
   }
  }else if(['percent','discount'].includes(s.type)){
   for(const percent of (s.variant==='benchmark'?[10,25,50]:s.variant==='composed'?[15,30,35,60]:[[10,25,50],[5,20,50,75],[15,30,35,60]][level-1])){
    for(let amount=20;amount<=100+level*40;amount+=5){
     if(percent*amount%100===0)out.push({percent,amount});
    }
   }
  }else if(s.type==='parentheses'){
   for(let a=2;a<=3+level;a++)for(let b=3;b<=5+level;b++)for(let c=1;c<b;c++){
    out.push({a,b,c,op:s.variant==='parenAdd'?'+':s.variant==='parenSub'?'−':level===1?'+':level===2?'−':c%2===0?'−':'+'});
   }
  }else{
   for(let a=-3*level;a<=3*level;a++)for(let b=-4*level;b<=4*level;b++){
    if(a===0||b===0||(a>0&&b>0)||(level===1&&b<0))continue;
    out.push({a,b});
   }
  }
  return out;
 }
 function question(s,spec,level){
  if(s.type==='algebra')return algebra.question(s,spec,level);
  if(['conversion','equation','geometry'].includes(s.type)){
   const result=applied.question({...s,code:s.sourceCode||s.code},spec,level);
   return {...result,code:s.code,key:`${s.code}:${JSON.stringify(spec)}`};
  }
  const {a,b,c,d,left,right,upper,amount,percent}=spec;
  let prompt,answer,detail,model,context,labels=['Réponse'],answers;
  if(s.type==='cascade'){
   const op=s.subtract?'−':'+';
   prompt=`${fmt(left)} ${op} ${fmt(right)}`;answer=s.subtract?left-right:left+right;
   const rounded=Math.ceil(right/10)*10,adjust=rounded-right;
   model='Plusieurs rangs changent : garde la valeur de chaque chiffre.';
   detail=`Passe par un nombre rond : ${fmt(left)} ${op} ${rounded} ${s.subtract?'+':'−'} ${adjust} = ${answer}. Vérifie avec l’opération inverse.`;
   context=s.subtract?`La bibliothèque possède ${left} livres.\n${right} livres sont empruntés.\nCombien de livres restent disponibles ?`:`Une bibliothèque possède ${left} livres.\nElle reçoit ${right} nouveaux livres.\nCombien de livres possède-t-elle maintenant ?`;
  }else if(s.type==='exchange'){
   const {subtract,noExchange}=s,rank=spec.rank??s.rank??(level===3?100:10),sign=subtract?'−':'+';
   const units=rank===100?'centièmes':rank===10?'dixièmes':rank===1?'unités':'dizaines';
   const upperUnit=rank===100?'dixième':rank===10?'unité':rank===1?'dizaine':'centaine';
   prompt=`${fmt(left)} ${sign} ${fmt(right)}`;
   answer=Number(fmt(subtract?left-right:left+right).replace(',','.'));
   const boundary=(Math.round(left*rank)-a+(subtract?0:10))/rank;
   const first=(subtract?a:10-a)/rank;
   model=`10 ${units} = 1 ${upperUnit}`;
   detail=subtract?`Échange 1 ${upperUnit} contre 10 ${units} : tu peux retirer ${b} de ${a+10}.`:`${a} + ${b} = ${a+b} ${units}. Regroupe-en 10 pour former 1 ${upperUnit}.`;
   detail+=` Sur la droite : ${fmt(left)} ${sign} ${fmt(first)} = ${fmt(boundary)}, puis ${fmt(boundary)} ${sign} ${fmt(right-first)} = ${fmt(answer)}.`;
   if(noExchange){
    model=`${fmt(left)} = ${fmt(left-a/rank)} + ${fmt(a/rank)}`;
    detail=`Calcule ${a} ${sign} ${b} dans le rang des ${units}. Les autres rangs restent identiques.`;
   }
   const measures=[['m','Un ruban','On en coupe'],['cm','Un fil','On en coupe'],['L','Un réservoir','On en utilise'],['kg','Un sac de farine','On en utilise'],['g','Un sachet de graines','On en utilise']];
   const [unit,object,action]=measures[(a+b+Math.round(left*rank))%measures.length];
   context=subtract?`${object} ${['L'].includes(unit)?'contient':'mesure'} ${fmt(left)} ${unit}.\n${action} ${fmt(right)} ${unit}.\nQuelle quantité reste-t-il en ${unit} ?`:`On utilise une première quantité de ${fmt(left)} ${unit}, puis une deuxième de ${fmt(right)} ${unit}.\nQuelle est la quantité totale en ${unit} ?`;
   if(['kg','g'].includes(unit)&&subtract)context=`${object} contient ${fmt(left)} ${unit}.\n${action} ${fmt(right)} ${unit}.\nQuelle masse reste-t-il en ${unit} ?`;
  }else if(s.type==='fraction'){
   const {op}=s, common=b*d/gcd(b,d), x=a*(common/b), y=c*(common/d);
   prompt=`${a}/${b} ${op} ${c}/${d}`;
   labels=['Réponse'];
   if(op==='+'||op==='−'){
    model=`Même taille de part · ${a}/${b} = ${x}/${common} et ${c}/${d} = ${y}/${common}`;
    detail=`Calcule ${x} ${op} ${y}, puis garde ${common} au dénominateur. Simplifie si possible.`;
    answer=fraction(op==='+'?x+y:x-y,common);
    context=op==='+'?`On verse ${a}/${b} L d’eau puis ${c}/${d} L. Quelle quantité a-t-on versée en tout ?`:`Un pichet contient ${a}/${b} L. On verse ${c}/${d} L dans un verre. Combien de litres restent dans le pichet ?`;
   }else{
    const divide=op==='÷', top=divide?d:c, bottom=divide?c:d;
    model=divide?`L’inverse de ${c}/${d} est ${d}/${c}.`:'Numérateur × numérateur · dénominateur × dénominateur';
    detail=`Calcule (${a} × ${top}) / (${b} × ${bottom}), puis simplifie si possible.`;
    answer=fraction(a*top,b*bottom);
    context=divide?`Un récipient contient ${c}/${d} L quand il est plein. Combien de fois faut-il cette contenance pour obtenir ${a}/${b} L ?`:`Une bouteille contient ${a}/${b} L. On utilise ${c}/${d} de son contenu. Combien de litres utilise-t-on ?`;
   }
  }else if(['percent','discount'].includes(s.type)){
   const part=amount*percent/100;
   model=`100 % ↔ ${amount} · ${percent} % ↔ ?`;
   detail=`Prends ${percent} parts sur 100 : ${amount} × ${percent}/100 = ${part}.`;
   if(s.type==='discount'){
    prompt=`${amount} CHF avec ${percent} % de réduction`;
    labels=['Réduction (CHF)','Prix final (CHF)'];answers=[part,amount-part];
    detail+=` Retire ${part} CHF du prix de départ : ${amount} − ${part}.`;
    context=`Une veste à ${amount} CHF est soldée à −${percent} %. Calcule la réduction et le prix à payer.`;
   }else{
    prompt=`${percent} % de ${amount}`;answer=part;
    context=`Un livre compte ${amount} pages. Tu en as lu ${percent} %. Combien de pages as-tu lues ?`;
   }
  }else if(s.type==='parentheses'){
   const inner=spec.op==='+'?b+c:b-c;
   prompt=`${a} × (${b} ${spec.op} ${c})`;answer=a*inner;
   model=`Dans chaque groupe : ${b} ${spec.op} ${c}`;
   detail=`Calcule d’abord ${b} ${spec.op} ${c} = ${inner}, puis multiplie ${inner} par ${a}.`;
   context=`Il y a ${a} boîtes de ${b} jetons. On ${spec.op==='+'?'ajoute':'retire'} ${c} jetons dans chaque boîte. Combien de jetons y a-t-il en tout maintenant ?`;
  }else if(['signed-multiply','signed-divide'].includes(s.type)){
   const divide=s.type==='signed-divide';
   prompt=`${signed(a)} ${divide?'÷':'×'} ${signed(b)}`;answer=divide?a/b:a*b;
   model=`${(a<0)===(b<0)?'Même signe : résultat positif.':'Signes différents : résultat négatif.'}`;
   detail=`Calcule d’abord ${Math.abs(a)} ${divide?'÷':'×'} ${Math.abs(b)} = ${Math.abs(answer)}, puis applique le signe. ${divide?`Vérifie : ${signed(answer)} × ${signed(b)} = ${signed(a)}.`:''}`;
   if(divide)context=b>0?`Après ${b} opérations identiques, le solde d’un compte a varié de ${fmt(a)} CHF.\nQuelle variation signée produit une seule opération, en CHF ?`:`On annule ${-b} opérations identiques.\nLe solde varie alors de ${fmt(a)} CHF.\nQuelle variation signée produisait une opération avant son annulation, en CHF ?`;
   else context=b>0?`Chaque opération fait varier le solde d’un compte de ${fmt(a)} CHF.\nOn effectue ${b} opérations identiques.\nQuelle est la variation totale signée, en CHF ?`:`Un compte comporte ${-b} ${a<0?'débits':'crédits'} de ${Math.abs(a)} CHF chacun.\nOn annule ces ${a<0?'débits':'crédits'}.\nQuelle est la variation signée du solde, en CHF ?`;
  }else{
   const subtract=s.type==='signed-sub',delta=subtract?-b:b;
   prompt=`${a<0?'−'+(-a):a} ${subtract?'−':'+'} ${signed(b)}`;answer=a+delta;
   model=`Départ : ${a} · Repère : zéro`;
   detail=`Sur la droite, pars de ${a}. ${delta>0?'Avance':'Recule'} de ${Math.abs(delta)}. ${subtract?'Soustraire revient à ajouter l’opposé.':''}`.trim();
   context=subtract?`La température passe de ${b} °C à ${a} °C. Calcule sa variation : température finale moins température de départ.`:`Il fait ${a} °C. La température ${b>0?'monte':'baisse'} de ${Math.abs(b)} °C. Quelle température fait-il maintenant ?`;
   if(a%2===0)context=subtract?`Un ascenseur part du niveau ${b} et arrive au niveau ${a}. Calcule le déplacement signé : niveau d’arrivée moins niveau de départ.`:`Un ascenseur part du niveau ${a} et ${b>0?'monte':'descend'} de ${Math.abs(b)} niveaux. À quel niveau arrive-t-il ?`;
  }
  answers??=[answer];
  const expected=s.type==='fraction'?fractionText(answer):answers.map((n,i)=>answers.length===1?fmt(n):`${labels[i]} : ${fmt(n)}`).join(' · ');
  return {code:s.code,family:s.family,level,kind:s.type,extension:true,answers,labels,prompt,expected,detail,model,context,spec,key:`${s.code}:${prompt}`};
 }
 function gradeFraction(p,raw){
  const match=raw.length===1&&/^\s*([−-]?\d{1,8})(?:\s*\/\s*(\d{1,8}))?\s*$/.exec(String(raw[0]));
  if(!match||Number(match[2])===0)return {valid:false,message:'Écris une fraction comme 3/4 ou un entier. Le dénominateur doit être positif.'};
  const [n,d]=p.answers[0], correct=Number(match[1].replace('−','-'))*d===n*Number(match[2]||1);
  return {valid:true,correct,fields:[correct]};
 }
 const api={extend,pool,question,gradeFraction};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.MentalExtensions=api;
})(globalThis);
