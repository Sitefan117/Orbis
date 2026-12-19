(function (g) {
 'use strict';

 const tables={
  CV04:[['h','min',60],['min','s',60],['h','s',3600]],
  CV05:[['m²','dm²',100],['dm²','cm²',100],['m²','cm²',10000],['cm²','mm²',100],['km²','m²',1000000]]
 };
 const metricUnits={
  CV01:['km','hm','dam','m','dm','cm','mm'],
  CV02:['kL','hL','daL','L','dL','cL','mL'],
  CV03:['kg','hg','dag','g','dg','cg','mg']
 };
 const usual=new Set(['kg','g','mg','L','dL','cL','mL','km','m','dm','cm','mm']);
 const definitions=[
  ['CV01','Convertir des longueurs',['LM07','DM06'],'conversion','1 m = 100 cm. Pour convertir 2,3 m en centimètres, multiplie 2,3 par 100. Tu obtiens 230 cm.','Sur un mètre ruban, trouve le repère 100 cm et compare-le à 1 m.'],
  ['CV02','Convertir des contenances',['CV01'],'conversion','1 L = 100 cL. Pour convertir 2,4 L en centilitres, multiplie 2,4 par 100. Tu obtiens 240 cL.','Repère 500 mL et 1 L sur un verre doseur. Deux fois 500 mL font 1 L.'],
  ['CV03','Convertir des masses',['LM07','DM06'],'conversion','1 kg = 1 000 g. Pour convertir 750 g en kilogrammes, divise 750 par 1 000. Tu obtiens 0,75 kg.','Sur une balance de cuisine, compare le même paquet affiché en g puis en kg.'],
  ['CV04','Convertir des durées',['LM01','DM01'],'conversion','Pour 2 h 15 min, transforme 2 h en 120 min, puis ajoute 15 min. Tu obtiens 135 min.','Dessine un saut de 60 minutes par heure entière sur une ligne du temps.'],
  ['CV05','Convertir des aires',['CV01','GE02'],'conversion','Un carré de 1 dm de côté mesure 10 cm sur chaque côté. Il contient 10 × 10 = 100 carrés de 1 cm², donc 1 dm² = 100 cm².','Quadrille un carré de 1 dm de côté en carrés de 1 cm².'],
  ['CV06','Conversions mélangées : longueurs, masses et contenances',['CV01','CV02','CV03'],'conversion','Repère d’abord la grandeur et les unités. 3,2 kg = 3 200 g ; 0,75 L = 750 mL ; 45 cm = 0,45 m. On change d’unité dans une même grandeur.','Prépare trois tableaux : longueurs, masses et contenances. Place chaque mesure dans le bon tableau avant de convertir.'],
  ['EQ01','Résoudre une équation en une étape',['DC04','DC05','DM01'],'equation','x + 7 = 19 : retire 7. x − 7 = 5 : ajoute 7. 3x = 18 : partage par 3. x : 3 = 6 : multiplie par 3. Effectue la même opération des deux côtés, puis vérifie.','Sur une balance dessinée, représente x par un sachet fermé. Fais la même opération sur les deux plateaux.'],
  ['EQ02','Résoudre une équation en deux étapes',['EQ01'],'equation','3x + 5 = 20 : retire 5 puis divise par 3. (x + 5) : 3 = 7 : multiplie par 3 puis retire 5. Dans les deux cas, vérifie en remplaçant x.','Dessine trois sachets identiques et cinq jetons, ou partage un total en trois parts égales.'],
  ['EQ03','Résoudre une équation avec x des deux côtés',['EQ02'],'equation','5x + 2 = 3x + 14. Retire 3x des deux côtés : 2x + 2 = 14. Retire 2 puis divise par 2 : x = 6. Les deux côtés valent 32.','Dessine les sachets des deux côtés et barre autant de sachets à gauche qu’à droite.'],
  ['GE01','Calculer un périmètre ou retrouver un côté',['DC04'],'geometry','Un rectangle de 8 m sur 3 m a un périmètre de 22 m. Si la largeur est cachée, retire deux fois 8 m du périmètre, puis partage le reste en deux : (22 − 16) : 2 = 3 m.','Suis le bord d’une feuille avec ton doigt. Repère les deux côtés égaux avant de chercher la longueur manquante.'],
  ['GE02','Calculer une aire ou retrouver un côté',['LM01'],'geometry','Un rectangle de 6 cm sur 4 cm a une aire de 24 cm². Si la largeur est cachée, partage 24 cm² par 6 cm : la largeur est de 4 cm.','Quadrille l’intérieur d’un rectangle, puis compte les rangées et les colonnes. Cache une mesure et retrouve-la avec l’aire.'],
  ['GE03','Calculer le périmètre d’un triangle',['GE01'],'geometry','Un triangle a trois côtés de 3 m, 4 m et 5 m. En suivant le tour, additionne 3 + 4 + 5. Son périmètre vaut 12 m.','Montre chacun des trois côtés du triangle avant d’écrire les longueurs.'],
  ['GE04','Calculer l’aire d’un triangle',['GE02','PC04'],'geometry','Pour une base de 8 cm et une hauteur perpendiculaire de 3 cm, calcule 8 × 3 = 24. Le triangle représente la moitié de cette aire : 12 cm².','Assemble deux triangles rectangles identiques pour former un rectangle, ou deux triangles obliques pour former un parallélogramme.'],
  ['GE05','Calculer le périmètre d’une figure composée',['GE01','GE03'],'geometry','Pour un contour en L inscrit dans un rectangle de 8 m sur 6 m, retire un coin de 3 m sur 2 m. Les longueurs restantes sur ces côtés valent 8 − 3 = 5 m et 6 − 2 = 4 m. Le tour mesure 8 + 6 + 5 + 2 + 3 + 4 = 28 m.','Suis le contour en L au doigt. Repère les côtés non inscrits et cherche-les par différence.'],
  ['GE06','Calculer l’aire d’une figure composée',['GE02','GE04'],'geometry','Pour un sol en L, complète d’abord le rectangle de 8 m sur 6 m. Retire le coin vide de 3 m sur 2 m : 48 − 6 = 42 m².','Trace une ligne pour découper un L en deux rectangles. Vérifie qu’aucune partie n’est comptée deux fois.']
 ];
 definitions.push(
  ['GE07','Calculer une ligne brisée ou retrouver un segment',['DC04'],'geometry','Une promenade suit trois chemins de 3 m, 4 m et 2 m : sa longueur totale est de 9 m. Si un segment est caché, retire les autres longueurs du total.','Suis le trajet ouvert du départ à l’arrivée avec ton doigt. Sur papier, repasse chaque segment déjà compté.'],
  ['GE08','Calculer l’aire d’un parallélogramme',['GE02'],'geometry','Un parallélogramme a une base de 8 m et une hauteur de 3 m. Découpe le triangle à gauche et déplace-le à droite. Tu obtiens un rectangle de 8 m sur 3 m, de même aire : 24 m².','Sur papier, découpe le triangle situé à gauche de la hauteur et déplace-le à droite. À l’écran, repère la hauteur en pointillés et imagine ce déplacement.'],
  ['GE09','Calculer l’aire d’un losange',['GE04','PC04'],'geometry','Un losange a des diagonales de 8 m et de 6 m. Ses quatre triangles occupent la moitié du rectangle de 8 m sur 6 m. Calcule 8 × 6 = 48, puis 48 ÷ 2 = 24 m².','Trace les deux diagonales. Sur papier, découpe les quatre triangles pour les comparer au rectangle qui entoure le losange.']
 );
 function register(chapters,lesson){
  chapters.push({prefix:'CV',title:'Conversions de mesures'},{prefix:'EQ',title:'Équations à une inconnue'},{prefix:'GE',title:'Aires et périmètres'});
  for(const [code,title,pre,type,example,manipulation] of definitions){
   const cycle3=type==='equation'||code==='CV05';
   const method=type==='conversion'?'Utiliser un repère entre les unités':type==='equation'?'Garder les deux membres égaux':'Repérer les mesures utiles';
   const check=type==='conversion'?'Convertis le résultat dans l’unité de départ.':type==='equation'?'Remplace x par ta valeur et compare les deux membres.':'Vérifie la grandeur demandée et l’unité de ta réponse.';
   lesson(code,title,pre,{type,per:cycle3?`9H · Cycle 3 · ${type==='equation'?'MSN 33':'MSN 34'}`:'7H–8H · Cycle 2 · MSN 24'},method,example,'Contrôler la réponse',check,manipulation);
  }
 }
 const fmt=n=>String(Number(n.toFixed(6))).replace('.',',').replace('-','−');
 function conversionPool(s,level){
  const out=[];
  if(metricUnits[s.code]||s.code==='CV06'){
   const codes=s.code==='CV06'?Object.keys(metricUnits):[s.code];
   for(const measureCode of codes){
    const units=metricUnits[measureCode],pairs=[];
    for(let i=0;i<units.length;i++)for(let j=i+1;j<units.length;j++)pairs.push([units[i],units[j],10**(j-i)]);
    if(measureCode==='CV03')pairs.push(['t','kg',1000]);
    for(const [big,small,factor] of pairs){
     const common=usual.has(big)&&usual.has(small);
     for(let n=2;n<=(common?199:19);n++){
      const value=level===1?n:level===2?n+0.5:n+(n%3+1)/4;
      const reverse=level===1?n*factor:level===2?n*factor/2:factor<=1000?n+(n%4)/4:n;
      const shared={factor,big,small,measureCode,usual:common};
      out.push({...shared,from:big,to:small,n:value},{...shared,from:small,to:big,n:reverse});
     }
    }
   }
   return out;
  }
  const pairs=tables[s.code].filter((_,i)=>level>1||i<(s.code==='CV05'?2:1));
  for(const [big,small,factor] of pairs){
   for(let n=2;n<=19;n++){
    const value=level===3?n/2:level===2?n+0.5:n;
    if(Number.isInteger(value*factor))out.push({from:big,to:small,n:value,factor,big,small});
    if(level!==1||n%2===0)out.push({from:small,to:big,n:level===1?n*factor:level===2?n*factor/2:n*factor*0.75,factor,big,small});
   }
  }
  if(s.code==='CV04'&&level>=2)for(let h=1;h<=4;h++)for(const min of [5,10,15,25,35,45,50]){
   out.push({h,min,reverse:false});
   if(level===3)out.push({h,min,reverse:true});
  }
  return out;
 }
 function pool(s,level){
  if(s.type==='conversion')return conversionPool(s,level);
  const out=[];
  if(s.type==='equation'){
   for(let x=2;x<=9+3*level;x++)for(let k=2;k<=4+level;k++){
    if(s.code==='EQ01'){
     out.push({x,a:1,b:k,c:0,d:x+k},{x,a:k,b:0,c:0,d:k*x});
     if(x>k)out.push({x,a:1,b:-k,c:0,d:x-k});
     if(x%k===0||level===3&&(2*x)%k===0)out.push({x,a:1,b:0,c:0,d:x/k,form:'divide',divisor:k});
    }else if(s.code==='EQ08'){
     out.push({x,a:1,b:k,c:0,d:x+k,form:'missing',missingSide:'left'});
     if(x>k)out.push({x,a:1,b:-k,c:0,d:x-k,form:'missing',missingSide:'left'});
     if(x>k)out.push({x:k,a:0,b:x,c:1,d:x-k,form:'missing',missingSide:'right',operation:'−',display:`${x} − □ = ${x-k}`});
     if(x%k===0)out.push({x,a:k,b:0,c:0,d:k*x,form:'missing',missingSide:'left',operation:'×'});
     if(x%k===0)out.push({x,a:0,b:x,c:1,d:k,form:'missing',missingSide:'right',operation:'÷',display:`${x*k} : □ = ${k}`});
    }else if(s.code==='EQ09'){
     out.push({x,a:1,b:-k,c:0,d:x-k,form:'reverse-sub'});
     if(x>k)out.push({x,a:0,b:x+k,c:1,d:k,form:'reverse-sub',reverse:true,display:`${x+k} − x = ${k}`});
     if(x%k===0)out.push({x,a:0,b:x,c:1,d:k,form:'reverse-div',reverse:true,display:`${x*k} : x = ${k}`});
    }else if(s.code==='EQ10'){
     if(x%k===0)out.push({x,a:1,b:0,c:0,d:x/k,form:'reverse-div',divisor:k,display:`x : ${k} = ${x/k}`});
     if(x%k===0)out.push({x,a:k,b:0,c:0,d:k,form:'reverse-div',reverse:true,divisor:k,display:`${x*k} : x = ${k}`});
     out.push({x,a:1,b:k,c:0,d:x+k,form:'reverse-sub'});
    }else if(s.code==='EQ11'){
     out.push({x,a:k,b:k+1,c:0,d:k*x+k+1,form:'varied-product'});
     out.push({x,a:1,b:-k,c:0,d:x-k,form:'reverse-sub'});
     if(x%k===0)out.push({x,a:0,b:x,c:1,d:k,form:'reverse-div',reverse:true,divisor:k,display:`${x*k} : x = ${k}`});
     out.push({x,a:k,b:0,c:0,d:k*x,form:'varied-split'});
    }else if(s.code==='EQ12'){
     const fixed=k+1, lots=Math.max(2,Math.min(6,level+2));
     out.push({x,a:lots,b:fixed,c:0,d:lots*x+fixed,form:'model-situation',lots,fixed});
     out.push({x,a:lots,b:0,c:0,d:lots*x,form:'model-situation',lots,fixed:0});
     out.push({x,a:lots,b:-fixed,c:0,d:lots*x-fixed,form:'model-situation',lots,fixed:-fixed});
    }else{
     const b=level===3?s.code==='EQ03'?2*x+k:-k:k+1;
     const c=s.code==='EQ03'?(level===1?1:level===2?2:k+2):0;
     const a=s.code==='EQ03'&&level<3?k+c:k;
     out.push({x,a,b,c,d:(a-c)*x+b});
     if(s.code==='EQ02'){
      out.push({x,a:k,b:k+1,c:0,d:k*x+k+1},{x,a:k,b:-(k+1),c:0,d:k*x-(k+1)});
      const extra=k-(x%k);
      out.push({x,a:1,b:extra,c:0,d:(x+extra)/k,form:'split-add',divisor:k});
      if(x>k)out.push({x,a:1,b:-(x%k||k),c:0,d:Math.floor(x/k)-(x%k===0?1:0),form:'split-sub',divisor:k});
     }
    }
   }
   return out;
  }
  for(let i=2;i<=9;i++)for(let j=2;j<=7;j++){
   if(s.code==='GE07'){
    const lengths=level===1?[i,j,2]:level===2?[i,j,i+1,3]:[i,j,i+1,3,j+2].map(n=>n+0.5);
    out.push({shape:'line',w:i,h:j,lengths});
    const missing=level===2?1:4;
    if(level>=2&&lengths.filter(n=>n===lengths[missing]).length===1)out.push({shape:'line',w:i,h:j,lengths,missing});
   }
   if(s.code==='GE08')out.push({shape:'parallelogram',w:i+2,h:j,offset:level===1?1:level===2?2:3});
   if(s.code==='GE09')out.push({shape:'rhombus',w:2*i,h:2*j});
   const delta=level===3?0.5:0;
   if(['GE01','GE02'].includes(s.code)){
    const w=i+level+delta,h=j+delta;
    out.push({shape:'rect',w,h});
    if(level>=2&&w!==h)out.push({shape:'rect',w,h,missing:'h'});
   }
   if(s.code==='GE03'){
    const triple=level===1?[3,4,5]:level===2?[5,12,13]:[8,15,17];
    out.push({shape:'right',w:triple[0]*i/2,h:triple[1]*i/2,side:triple[2]*i/2});
    const w=i+j+delta,side=w+1;
    out.push({shape:'iso',w,h:Math.sqrt(side**2-(w/2)**2),side});
   }
   if(s.code==='GE04')out.push({shape:level===1?'right':'oblique',w:i+level+delta,h:j+delta,offset:i/2});
   if(['GE05','GE06'].includes(s.code)){
    const w=i+j+level+delta,h=i+level+delta;
    out.push({shape:'L',w,h,cutW:j,cutH:level});
    if(level>=2)out.push({shape:'house',w:8*i/2,h:j+delta,roof:3*i/2,side:5*i/2});
    if(level===3)out.push({shape:'U',w,h,cutW:j,cutH:2,offset:2});
   }
  }
  const units=level===1?['m','cm']:level===2?['m','cm','dm']:['m','cm','dm','mm'];
  const unique=[...new Map(out.map(spec=>[JSON.stringify(spec),spec])).values()];
  return unique.flatMap(spec=>units.map(unit=>({...spec,unit})));
 }
 const contextByCode={
  CV01:['Une notice de montage indique','pour la découpe'],
  CV02:['Une recette demande','pour préparer les ingrédients'],
  CV03:['La balance de cuisine indique','pour noter la masse'],
  CV04:['Le temps de trajet affiché est de','pour comparer les trajets'],
  CV05:['L’étiquette d’un lot de carreaux indique une surface de','pour comparer les surfaces']
 };
 function convert(s,v){
  if(v.h!==undefined){
   const total=v.h*60+v.min;
   return v.reverse?{
    prompt:`${total} min = … h … min`,answers:[v.h,v.min],labels:['Heures entières','Minutes restantes'],expected:`${v.h} h ${v.min} min`,
    model:'Fais des groupes de 60 minutes.',detail:`${total} = ${v.h} × 60 + ${v.min}. Il y a ${v.h} heures entières et ${v.min} minutes restantes.`,
    context:`Le trajet prévu dure ${total} min. Combien d’heures entières et de minutes restantes cela représente-t-il ?`
   }:{
    prompt:`${v.h} h ${v.min} min = … min`,answers:[total],labels:['Durée en min'],expected:`${total} min`,
    model:'Une heure vaut 60 minutes.',detail:`${v.h} × 60 = ${v.h*60} min. Ajoute ${v.min} min : ${total} min en tout.`,
    context:`Un lave-linge annonce un cycle de ${v.h} h ${v.min} min. Combien de minutes dure le cycle ?`
   };
  }
  const {from,to,n,factor,big,small}=v, multiply=from===big;
  const answer=Number((multiply?n*factor:n/factor).toFixed(6));
  const measureCode=v.measureCode??s.code;
  let [scenario,reason]=contextByCode[measureCode];
  if(measureCode==='CV01'&&['km','hm','dam'].includes(big))[scenario,reason]=['Sur la carte, le parcours jusqu’au refuge mesure','pour noter la distance'];
  if(measureCode==='CV02'&&['kL','hL','daL'].includes(big))[scenario,reason]=['Une cuve de récupération d’eau contient','pour noter le volume disponible'];
  if(measureCode==='CV05'&&big==='km²')[scenario,reason]=['Le plan d’une réserve naturelle indique une superficie de','pour préparer une carte'];
  if(measureCode==='CV03'&&big==='t')[scenario,reason]=['La masse du véhicule indiquée sur sa fiche est de','pour comparer avec la limite du pont'];
  if(measureCode==='CV03'&&small==='mg')[scenario,reason]=['La fiche d’un échantillon indique une masse de','pour reporter la mesure'];
  return {
   prompt:`${fmt(n)} ${from} = … ${to}`,answers:[answer],labels:[`Réponse en ${to}`],expected:`${fmt(answer)} ${to}`,
   model:`1 ${big} = ${factor} ${small}.`,
   detail:`${multiply?'Tu comptes plus de petites unités. Multiplie':'Tu regroupes les petites unités. Divise'} : ${fmt(n)} ${multiply?'×':'÷'} ${factor} = ${fmt(answer)} ${to}.`,
   context:`${scenario} ${fmt(n)} ${from}. Exprime cette mesure en ${to} ${reason}.`
  };
 }
 const term=(a,b)=>`${a===0?'':a===1?'x':a+'x'}${a&&b?' '+(b<0?'−':'+')+' ':''}${a?(b?Math.abs(b):''):fmt(b)}`;
 function equation(v){
  const {x,a,b,c,d}=v;
  let left=v.form==='divide'?`x : ${v.divisor}`:v.form?.startsWith('split-')?`(x ${b<0?'−':'+'} ${Math.abs(b)}) : ${v.divisor}`:term(a,b),right=term(c,d);
  if(v.display){left=v.display;right='';}
  if(v.form==='missing'&&!v.display){
   const op=v.operation|| (b<0?'−':b>0?'+':'×');
   left=v.missingSide==='right'?`${fmt(b)} ${op} □`:op==='×'?`${a} × □`:op==='÷'?`□ : ${d}`:`□ ${op} ${Math.abs(b)}`;
   right=v.missingSide==='right'?`${d}`:`${d}`;
  }
  if(v.form==='reverse-div'&&!v.display)left=`x : ${v.divisor} = ${d}`;
  const factor=a-c,target=d-b;
  const steps=[];
  if(v.form==='missing'){
   steps.push(`Le carré représente le nombre inconnu : il vaut ${x}.`);
   steps.push(`Vérifie en remplaçant le carré par ${x} : les deux membres sont égaux.`);
  }else if(v.form==='reverse-sub'){
   if(v.reverse)steps.push(`Cherche combien retirer : ${fmt(b)} − ${fmt(d)} = ${x}.`);
   else steps.push(`Ajoute ${fmt(-b)} aux deux membres : x = ${x}.`);
  }else if(v.form==='reverse-div'){
   if(v.reverse)steps.push(`Divise ${fmt(x*d)} par ${fmt(d)} pour retrouver le diviseur : x = ${x}.`);
   else steps.push(`Multiplie ${fmt(d)} par ${v.divisor} pour retrouver le total : x = ${x}.`);
  }else if(v.form==='varied-product'){
   steps.push(`Retire l’ajout fixe de ${b} aux deux membres.`);
   steps.push(`Partage ensuite par ${a} : x = ${x}.`);
  }else if(v.form==='varied-split'){
   steps.push(`Partage les deux membres par ${a}.`);
   steps.push(`Vérifie en remplaçant x par ${x}.`);
  }else if(v.form==='model-situation'){
   steps.push(`Écris l’équation : ${term(a,b)} = ${fmt(d)}.`);
   if(v.fixed)steps.push(`${v.fixed>0?'Retire':'Ajoute'} ${Math.abs(v.fixed)} aux deux membres.`);
   steps.push(`Partage ensuite le résultat par ${v.lots} pour trouver x = ${x}.`);
  }else if(v.form){
   steps.push(`Multiplie les deux côtés par ${v.divisor} : ${term(1,b)} = ${fmt(d*v.divisor)}.`);
   if(b)steps.push(`${b>0?'Retire':'Ajoute'} ${Math.abs(b)} des deux côtés : x = ${x}.`);
  }else{
   if(c)steps.push(`Retire ${term(c,0)} des deux côtés : ${term(factor,b)} = ${fmt(d)}.`);
   if(b)steps.push(`${b>0?'Retire':'Ajoute'} ${Math.abs(b)} des deux côtés : ${term(factor,0)} = ${fmt(target)}.`);
   if(factor!==1)steps.push(`${factor<0?'Divise les deux côtés par '+fmt(factor):'Partage les deux côtés par '+factor} : x = ${x}.`);
  }
  steps.push(`Vérifie avec x = ${x} : chaque membre vaut ${fmt(v.form?d:a*x+b)}.`);
  let context;
  if(v.form==='model-situation'){
   const lots=v.lots,fixed=v.fixed;
   context=`Une boutique prépare ${lots} lots identiques.\n\nChaque lot contient x objets.${fixed>0?`\nOn ajoute ${fixed} objets au total.`:fixed<0?`\nOn retire ${-fixed} objets du total.`:''}\n\nLe résultat final est de ${d} objets.\n\nx représente le nombre d’objets dans un lot.\nQuelle est la valeur de x ?`;
  }else if(c){
   context=`Une salle propose deux tarifs.\n\nTarif A\n${a} CHF par partie.\n${b} CHF de frais fixes.\n\nTarif B\n${c} CHF par partie.\n${d} CHF de frais fixes.\n\nPour combien de parties paie-t-on le même prix ?`;
  }else if(v.form==='divide'){
   context=`Une dépense totale est partagée entre ${v.divisor} personnes.\nChacune paie ${fmt(d)} CHF.\n\nx représente la dépense totale, en CHF.\nQuelle était cette dépense ?`;
  }else if(v.form==='reverse-div'){
   context=`Une somme totale de ${fmt(a||d)} CHF est répartie en ${v.divisor||b} parts égales.\nChaque part vaut ${fmt(d)} CHF.\n\nx représente la quantité totale, en CHF.\nQuelle est la valeur de x ?`;
  }else if(v.form==='varied-product'){
   context=`${a} billets identiques et ${b} CHF de frais fixes coûtent ${d} CHF en tout.\n\nx représente le prix d’un billet, en CHF.\nQuel est ce prix ?`;
  }else if(v.form?.startsWith('split-')){
   context=v.form==='split-add'?`Une sortie coûte x CHF, plus ${fmt(b)} CHF de frais de réservation.\nLa somme est partagée entre ${v.divisor} personnes.\nChacune paie ${fmt(d)} CHF.\n\nx représente le prix de la sortie avant les frais.\nQuel est ce prix, en CHF ?`:`Une collecte rapporte x CHF.\nOn paie ${fmt(-b)} CHF de matériel.\nLe reste est partagé entre ${v.divisor} personnes.\nChacune reçoit ${fmt(d)} CHF.\n\nx représente la somme collectée.\nCombien a-t-on collecté, en CHF ?`;
  }else if(b<0){
   context=`Tu achètes ${a===1?'un article':a+' articles identiques'}. Un bon retire ${-b} CHF du total. Tu paies ${fmt(d)} CHF. Quel est le prix d’un article avant la réduction ?`;
  }else{
   context=`Tu achètes ${a===1?'un article':a+' articles identiques'}${b?' et paies '+b+' CHF de livraison':''}. Tu paies ${fmt(d)} CHF en tout. Quel est le prix d’un article ?`;
  }
  const formula=v.display||`${left} = ${right}`;
  const prompt=v.form==='model-situation'?context.replace('Quelle est la valeur de x ?', 'Écris l’équation, puis trouve la valeur de x.'):formula;
  const unknown=v.form==='missing'?'□':'x';
  return {prompt,answers:[x],labels:[v.form==='missing'?'Valeur du carré':'Valeur de x'],expected:`${unknown} = ${x}`,
   model:v.form==='missing'?'Le carré cache le nombre inconnu.':v.form==='model-situation'?'Repère ce qui augmente à chaque lot et ce qui est fixe.':'Effectue la même opération des deux côtés.',detail:steps.join(' '),context,
   figure:v.form==='model-situation'?'':equationFigure(v,formula),
   contextualLabels:[c?'Nombre de parties':v.form==='missing'?'Valeur du carré':v.form==='model-situation'?'Valeur de x':v.form?'Réponse':'Prix d’un article en CHF']};
 }
 function equationFigure(v,label){
  const prompt=String(label).replaceAll('□','▢');
  const safe=prompt.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const box=v.form==='missing'?`<rect x="220" y="52" width="120" height="72" rx="12" fill="#fffaf0" stroke="#9a5d20" stroke-width="3" stroke-dasharray="8 5"/><text x="280" y="98" text-anchor="middle" font-size="42" font-family="Arial,sans-serif" fill="#9a5d20">□</text>`:'';
  const balance=`<path d="M55 130 H505 M280 45 V130 M180 130 L120 75 H240 Z M340 130 L280 75 H400 Z" fill="none" stroke="#326c58" stroke-width="3"/><path d="M90 75 H250 M310 75 H470" stroke="#9a4638" stroke-width="4"/>`;
  return `<figure class="hint-figure equation-figure"><svg viewBox="0 0 560 180" role="img" aria-label="Représentation de l’équation ${safe}">${balance}${box}<rect x="95" y="18" width="370" height="38" rx="10" fill="#e4eee7"/><text x="280" y="45" text-anchor="middle" font-size="22" font-family="Arial,sans-serif" fill="#20332e">${safe}</text></svg><figcaption>Les deux plateaux restent en équilibre. Le carré représente le nombre inconnu.</figcaption></figure>`;
 }
 function geometry(s,v){
  const {shape,w,h,cutW,cutH,roof,side}=v;
  const area=['GE02','GE04','GE06','GE08','GE09'].includes(s.code),compound=['L','U','house'].includes(shape);
  const lengthUnit=v.unit||'m',unit=area?lengthUnit+'²':lengthUnit,what=area?'aire':'périmètre';
  const n=fmt;
  let prompt,calc,answer,detail,context, shapeLabel;
  if(shape==='line'){
   shapeLabel='ligne brisée ouverte';
   const total=v.lengths.reduce((sum,n)=>sum+n,0),missing=v.missing;
   prompt=missing===undefined?'Calcule la longueur totale de la ligne brisée.':`La ligne brisée mesure ${n(total)} ${lengthUnit} en tout. Retrouve la longueur du segment marqué « ? ».`;
   answer=missing===undefined?total:v.lengths[missing];
   calc=missing===undefined?v.lengths.map(n).join(' + '):`${n(total)} − (${v.lengths.filter((_,i)=>i!==missing).map(n).join(' + ')})`;
   detail=missing===undefined?'Pars du départ et additionne chaque segment une fois, jusqu’à l’arrivée.':'Retire du total les longueurs de tous les segments connus.';
   context='Le plan montre le trajet d’une guirlande le long de plusieurs murs. Quelle longueur de guirlande faut-il pour suivre ce trajet ?';
  }else if(shape==='parallelogram'||shape==='rhombus'){
   const parallelogram=shape==='parallelogram';
   shapeLabel=parallelogram?'parallélogramme':'losange';
   prompt=`Calcule l’aire du ${shapeLabel}.`;
   answer=parallelogram?w*h:w*h/2;
   calc=parallelogram?`${n(w)} × ${n(h)}`:`(${n(w)} × ${n(h)}) ÷ 2`;
   detail=parallelogram?'Découpe le triangle le long de la hauteur et déplace-le à droite pour former un rectangle de même aire. Multiplie la base par la hauteur perpendiculaire.':'Les diagonales partagent le losange en quatre triangles. Ils occupent la moitié du rectangle qui l’entoure. Multiplie les deux diagonales, puis divise par deux.';
   context=parallelogram?'Voici le plan d’un massif en parallélogramme. Quelle surface faut-il recouvrir de paillis ?':'Le plan montre un décor en losange. Quelle surface de papier faut-il pour couvrir ce décor ?';
  }else if(shape==='rect'){
   shapeLabel=w===h?'carré':'rectangle';
   const missing=v.missing==='h',total=area?w*h:2*(w+h);
   prompt=missing?`Un rectangle mesure ${n(w)} ${lengthUnit} de long. Son ${area?'aire':'périmètre'} vaut ${n(total)} ${unit}. Retrouve sa largeur.`:`Calcule ${area?'l’aire':'le périmètre'} du ${shapeLabel} de ${n(w)} ${lengthUnit} sur ${n(h)} ${lengthUnit}.`;
   calc=missing?area?`${n(total)} : ${n(w)}`:`(${n(total)} − 2 × ${n(w)}) : 2`:area?`${n(w)} × ${n(h)}`:`2 × (${n(w)} + ${n(h)})`;
   answer=missing?h:total;
   detail=missing?area?'Partage l’aire par la longueur connue.':'Retire les deux longueurs connues du périmètre, puis partage le reste en deux.':area?'Compte la surface par rangées.':'Additionne les quatre longueurs du contour.';
   context=`Un jardin mesure ${n(w)} ${lengthUnit} sur ${n(h)} ${lengthUnit}. ${area?'Quelle surface de jardin faut-il couvrir de gazon ?':'Quelle longueur de bordure faut-il pour en faire le tour ?'}`;
  }else if(compound){
   shapeLabel=shape==='L'?'figure en L':shape==='U'?'figure avec une encoche':'rectangle surmonté d’un triangle';
   if(shape==='L'){
    prompt=`Calcule ${area?'l’aire':'le périmètre'} de la figure en L.`;
    const x=w-cutW,y=h-cutH;
    answer=area?w*h-cutW*cutH:2*(w+h);
    calc=area?`${n(w)} × ${n(h)} − ${n(cutW)} × ${n(cutH)}`:`${n(w)} + ${n(y)} + ${n(cutW)} + ${n(cutH)} + ${n(x)} + ${n(h)}`;
    detail=area?'Complète le grand rectangle et retire l’aire du coin absent.':`Retrouve les deux segments non cotés par différence : ${n(w)} − ${n(cutW)} = ${n(x)} ${lengthUnit} et ${n(h)} − ${n(cutH)} = ${n(y)} ${lengthUnit}. Suis ensuite le bord.`;
    context=`Une terrasse a la forme du plan en L. ${area?'Quelle surface faut-il recouvrir de dalles ?':'Quelle longueur de bordure faut-il pour en faire le tour ?'}`;
   }else if(shape==='U'){
    prompt=`Calcule ${area?'l’aire':'le périmètre'} de la figure avec une encoche.`;
    answer=area?w*h-cutW*cutH:2*(w+h+cutH);
    calc=area?`${n(w)} × ${n(h)} − ${n(cutW)} × ${n(cutH)}`:`2 × (${n(w)} + ${n(h)}) + 2 × ${n(cutH)}`;
    detail=area?'Complète le grand rectangle et retire l’aire de l’encoche.':'Le fond de l’encoche remplace une longueur égale en haut du rectangle. Le contour gagne les deux côtés de l’encoche.';
    context=`Voici le plan d’une cour avec un renfoncement. ${area?'Quelle surface faut-il paver ?':'Quelle longueur de bordure faut-il pour suivre le contour ?'}`;
   }else{
    prompt=`Calcule ${area?'l’aire':'le périmètre'} de la figure formée d’un rectangle et d’un triangle.`;
    answer=area?w*h+w*roof/2:w+2*h+2*side;
    calc=area?`${n(w)} × ${n(h)} + (${n(w)} × ${n(roof)}) ÷ 2`:`${n(w)} + 2 × ${n(h)} + 2 × ${n(side)}`;
    detail=area?'Découpe suivant la base du triangle, puis additionne les deux aires.':'Suis les cinq côtés extérieurs. Le segment entre le triangle et le rectangle est à l’intérieur.';
    context=`Voici le plan d’une façade sans ouverture. ${area?'Quelle surface faut-il peindre ?':'Quelle longueur de guirlande faut-il pour suivre tout le contour de la façade ?'}`;
   }
  }else{
   shapeLabel='triangle';
   prompt=area?`Calcule l’aire du triangle. Sa base mesure ${n(w)} ${lengthUnit} et sa hauteur ${n(h)} ${lengthUnit}.`:`Calcule le périmètre du triangle dont les côtés mesurent ${n(w)} ${lengthUnit}, ${n(shape==='iso'?side:h)} ${lengthUnit} et ${n(side)} ${lengthUnit}.`;
   answer=area?w*h/2:w+(shape==='iso'?side:h)+side;
   calc=area?`(${n(w)} × ${n(h)}) ÷ 2`:`${n(w)} + ${n(shape==='iso'?side:h)} + ${n(side)}`;
   detail=area?'Utilise la hauteur perpendiculaire à la base. Deux triangles identiques forment un parallélogramme, donc divise l’aire par deux.':'Suis les trois côtés du triangle.';
   context=area?'Voici le plan d’un massif triangulaire. Quelle surface faut-il recouvrir de paillis ?':'Voici le plan d’un jardin triangulaire. Quelle longueur de bordure faut-il pour en faire le tour ?';
  }
  if(v.missing!==undefined)context=`Le dessin montre ${shape==='line'?'un trajet ouvert':'une pièce rectangulaire'}.\n${shape==='line'?`Longueur totale : ${n(v.lengths.reduce((sum,value)=>sum+value,0))} ${lengthUnit}.`:`${area?'Aire':'Périmètre'} : ${n(area?w*h:2*(w+h))} ${unit}.`}\nRetrouve la longueur marquée « ? », en ${lengthUnit}.`;
  else if(lengthUnit!=='m')context=`Un atelier prépare une pièce d’après ce dessin.\nLes longueurs sont données en ${lengthUnit}.\n${shape==='line'?'Quelle longueur de fil faut-il pour suivre le trajet ?':area?'Quelle est la surface de matière nécessaire ?':'Quelle longueur de fil faut-il pour suivre le contour extérieur ?'}`;
  const model=area?(compound?'Repère les surfaces simples que tu peux réunir ou retirer.':'Repère les mesures perpendiculaires.'):'Repère le contour extérieur.';
  const answerUnit=v.missing!==undefined?lengthUnit:unit;
  return {prompt,answers:[answer],labels:[`${v.missing!==undefined?'Longueur':area?'Aire':shape==='line'?'Longueur':'Périmètre'} en ${answerUnit}`],expected:`${n(answer)} ${answerUnit}`,model,
   detail:`${detail} ${calc} = ${n(answer)} ${answerUnit}.`,context,figure:draw(v,area,shapeLabel)};
 }
 function draw(v,area,label){
  if(['line','parallelogram','rhombus'].includes(v.shape))return drawAdded(v);
  const {shape,w,h,cutW,cutH,roof,side,offset}=v;
  const unit=v.unit||'m';
  const pts=shape==='rect'?[[0,0],[w,0],[w,h],[0,h]]:
   shape==='L'?[[0,0],[w,0],[w,h-cutH],[w-cutW,h-cutH],[w-cutW,h],[0,h]]:
   shape==='U'?[[0,0],[w,0],[w,h],[offset+cutW,h],[offset+cutW,h-cutH],[offset,h-cutH],[offset,h],[0,h]]:
   shape==='house'?[[0,0],[w,0],[w,h],[w/2,h+roof],[0,h]]:
   [[0,0],[w,0],[shape==='right'?0:shape==='iso'?w/2:offset,h]];
  const ly=Math.max(...pts.map(p=>p[1])),scale=Math.min(230/w,105/ly),X=x=>165+(x-w/2)*scale,Y=y=>138-y*scale;
  const measure=(x,y,dx,dy,n)=>`<text x="${X(x)+dx}" y="${Y(y)+dy}" text-anchor="middle">${fmt(n)} ${unit}</text>`;
  const edge=(x1,y1,x2,y2)=>`<path class="math-guide" d="M${X(x1)},${Y(y1)} L${X(x2)},${Y(y2)}"/>`;
  let labels=measure(w/2,0,0,22,w),extra='',spoken=[`base ${fmt(w)} ${unit}`];
  if(shape==='L'){
   labels+=measure(0,h/2,-28,4,h)+measure(w-cutW/2,h-cutH,0,17,cutW)+measure(w-cutW,h-cutH/2,28,0,cutH);
   spoken.push(`hauteur totale ${fmt(h)} ${unit}`,`coin retiré en haut à droite de ${fmt(cutW)} ${unit} de large et ${fmt(cutH)} ${unit} de haut`);
  }else if(shape==='U'){
   labels+=measure(0,h/2,-28,4,h)+measure(offset+cutW/2,h-cutH,0,17,cutW)+measure(offset+cutW,h-cutH/2,29,2,cutH);
   spoken.push(`hauteur totale ${fmt(h)} ${unit}`,`encoche rectangulaire de ${fmt(cutW)} ${unit} de large et ${fmt(cutH)} ${unit} de profondeur`);
  }else if(shape==='house'){
   labels+=measure(0,h/2,-26,4,h);
   if(area)extra+=edge(0,h,w,h);
   const r=area?roof:side;
   if(area)extra+=edge(w/2,h,w/2,h+roof);
   labels+=measure(area?w/2:w*0.75,h+roof/2,area?29:36,area?4:-2,r);
   spoken.push(`rectangle de hauteur ${fmt(h)} ${unit}`,area?`triangle de hauteur ${fmt(r)} ${unit}`:`toit avec deux côtés égaux de ${fmt(r)} ${unit}`);
  }else if(shape==='rect'){
   labels+=v.missing==='h'?`<text x="${X(0)-25}" y="${Y(h/2)+4}" text-anchor="middle">? ${unit}</text>`:measure(0,h/2,-25,4,h);
   spoken.push(v.missing==='h'?'hauteur inconnue':`hauteur ${fmt(h)} ${unit}`);
  }else if(area){
   const ox=shape==='right'?0:offset;
   if(ox)extra+=edge(ox,0,ox,h);
   const corner=Math.min(9,h*scale/3,(w-ox)*scale/3);
   extra+=`<path class="math-guide" d="M${X(ox)},${Y(0)-corner} h${corner} v${corner}"/>`;
   labels+=measure(ox,h/2,-23,3,h);spoken.push(`hauteur perpendiculaire ${fmt(h)} ${unit}`);
  }else{
   const iso=shape==='iso';
   labels+=measure(iso?w/4:0,h/2,-23,-3,iso?side:h)+measure(iso?w*0.75:w/2,h/2,25,-3,side);
   spoken.push(`autres côtés ${fmt(iso?side:h)} ${unit} et ${fmt(side)} ${unit}`);
  }
  return `<svg class="math-figure" viewBox="0 0 330 175" role="img" aria-label="${label} : ${spoken.join(', ')}"><polygon points="${pts.map(([x,y])=>X(x)+','+Y(y)).join(' ')}"/>${extra}${labels}</svg>`;
 }
 function drawAdded(v){
  const {shape,w,h,offset=0,lengths=[]}=v;
  const unit=v.unit||'m';
  const text=(x,y,value)=>`<text x="${x}" y="${y}" text-anchor="middle">${value}</text>`;
  if(shape==='line'){
   const points=[[0,0]];
   const directions=[[1,0],[0,1],[1,0],[0,-1],[1,0]];
   lengths.forEach((length,i)=>{
    const [x,y]=points.at(-1),[dx,dy]=directions[i];
    points.push([x+dx*length,y+dy*length]);
   });
   const minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
   const scale=Math.min(240/points.at(-1)[0],85/Math.max(1,maxY-minY));
   const X=x=>40+x*scale,Y=y=>115-(y-minY)*scale;
   const labels=lengths.map((n,i)=>{
    const [x,y]=points[i],[u,z]=points[i+1];
    return text(X((x+u)/2)+(x===u?24:0),Y((y+z)/2)-(x===u?0:12),(v.missing===i?'?':fmt(n))+' '+unit);
   }).join('');
   return `<svg class="math-figure" viewBox="0 0 330 175" role="img" aria-label="Trajet ouvert, segments successifs de ${lengths.map((n,i)=>v.missing===i?'longueur inconnue':fmt(n)+' '+unit).join(', ')}"><polyline fill="none" stroke="currentColor" stroke-width="2" points="${points.map(([x,y])=>X(x)+','+Y(y)).join(' ')}"/>${labels}${text(40,150,'Départ')}${text(X(points.at(-1)[0]),150,'Arrivée')}</svg>`;
  }
  const para=shape==='parallelogram',span=w+offset,scale=Math.min(215/span,95/h);
  const X=x=>55+x*scale,Y=y=>135-y*scale;
  const points=para?[[0,0],[w,0],[w+offset,h],[offset,h]]:[[w/2,0],[w,h/2],[w/2,h],[0,h/2]];
  const path=(a,b,c,d)=>`<path class="math-guide" d="M${X(a)},${Y(b)} L${X(c)},${Y(d)}"/>`;
  let guides,labels;
  if(para){
   guides=path(offset,0,offset,h)+`<path class="math-guide" d="M${X(offset)},${Y(0)-8} h8 v8"/>`;
   labels=text(X(w/2),157,fmt(w)+' '+unit)+text(X(offset)+26,Y(h/2),fmt(h)+' '+unit);
  }else{
   guides=path(0,h/2,w,h/2)+path(w/2,0,w/2,h);
   labels=text(X(w/2)-30,Y(h/2)-9,fmt(w)+' '+unit)+text(X(w/2)+26,Y(h*0.75),fmt(h)+' '+unit);
  }
  return `<svg class="math-figure" viewBox="0 0 330 175" role="img" aria-label="${para?'Parallélogramme, base et hauteur perpendiculaire':'Losange, diagonales perpendiculaires'} de ${fmt(w)} ${unit} et ${fmt(h)} ${unit}"><polygon points="${points.map(([x,y])=>X(x)+','+Y(y)).join(' ')}"/>${guides}${labels}</svg>`;
 }
 function question(s,spec,level){
  const data=s.type==='conversion'?convert(s,spec):s.type==='equation'?equation(spec):geometry(s,spec);
  return {...data,prompt:data.prompt.replace(/([.!?])[ \t]+(?=[A-ZÀ-ÖØ-Þ])/g,'$1\n'),code:s.code,family:s.family,kind:s.type,level,extension:true,spec,
   key:`${s.code}:${JSON.stringify(spec)}`};
 }
 const api={register,pool,question};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.MentalApplied=api;
})(globalThis);
