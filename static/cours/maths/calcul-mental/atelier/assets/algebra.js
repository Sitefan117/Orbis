/* Compétences préparatoires et prolongements de Marée X. EQ01 et EQ02 restent réservés à l’historique. */
(function (g) {
 'use strict';
 const definitions = [
  ['EQ08','Comparer deux valeurs et choisir le bon signe',[], 'Compare la valeur de chaque côté avant de choisir le signe.','5 + 6 < 11 + 1, car 11 < 12.','Dessine deux plateaux et compte les jetons de chaque côté.'],
  ['EQ09','Dire ce que représente x',['EQ08'],'Nomme la quantité cachée avant de calculer.','Une boîte et 4 cartes donnent 13 cartes : x désigne les cartes dans la boîte.','Dessine la boîte fermée et les cartes visibles.'],
  ['EQ10','Lire le coefficient dans 3x',['EQ09'],'Le nombre devant x compte les groupes identiques.','3x signifie trois groupes de x ; 3 ne donne pas la valeur de x.','Place trois boîtes de même contenu côte à côte.'],
  ['EQ11','Construire une expression avec x',['EQ10'],'Compte les groupes de x, puis les unités à côté.','Trois boîtes de x cartes et deux cartes à côté donnent 3x + 2.','Distingue les cartes dans les boîtes de celles posées à côté.'],
  ['EQ12','Trouver la règle d’un tableau',['EQ11'],'Regarde ce qui augmente à chaque ligne, puis ce qui reste fixe.','1 lot → 5 ; 2 lots → 8 ; 3 lots → 11 : la règle est 3x + 2.','Construis les lignes avec des groupes identiques et des jetons isolés.'],
  ['EQ13','Remplacer x et calculer',['EQ11'],'Remplace chaque x par la valeur annoncée, puis calcule.','Si x = 5, alors 3x + 2 = 3 × 5 + 2 = 17.','Dessine trois boîtes de cinq jetons et deux jetons à côté.'],
  ['EQ14','Vérifier une solution proposée',['EQ13'],'Remplace x dans l’égalité de départ et compare les deux membres.','x = 4 vérifie 3x + 2 = 14 : 3 × 4 + 2 = 14.','Pose les quantités calculées sur les deux plateaux.'],
  ['EQ15','Choisir l’opération et le nombre',['EQ14'],'Choisis ce qui annule l’ajout ou le coefficient, sur les deux membres.','Pour 3x = 21, divise les deux membres par 3.','Retire les mêmes jetons des deux plateaux ou partage les deux côtés en autant de groupes.'],
  ['EQ16','Traduire une situation en équation',['EQ11','EQ06'],'Repère ce que x représente, la quantité répétée et les frais fixes.','Trois billets à x francs et 2 francs de réservation coûtent 20 francs : 3x + 2 = 20.','Dessine trois billets identiques, puis un seul supplément.'],
  ['EQ17','Distribuer un nombre devant une parenthèse',['EQ11','PA02'],'Chaque groupe contient la même somme ; multiplie chaque terme.','3(x + 2) = 3x + 6.','Dessine trois casiers, chacun avec une boîte x et deux jetons.'],
  ['EQ18','Regrouper les termes semblables',['EQ17'],'Réunis les x avec les x et les unités avec les unités.','2x + 3x + 4 = 5x + 4.','Trie les boîtes identiques et les jetons seuls en deux tas.'],
  ['EQ19','Résoudre avec une solution négative',['NE05','NE07'],'Une solution peut être sous zéro ; vérifie son signe.','x + 5 = 2 donne x = −3, car −3 + 5 = 2.','Pars de zéro sur une droite et montre les déplacements.'],
  ['EQ20','Résoudre avec une fraction simple',['EQ05','FR05'],'Une moitié ou un tiers peut aussi représenter x.','x/2 = 3/4 donne x = 3/2, car deux fois 3/4 font 3/2.','Partage une bande en parts égales, puis reconstruis le tout.']
 ];
 const ordered=['EQ04','EQ05','EQ06','EQ07','EQ08','EQ09','EQ10','EQ11','EQ12','EQ13','EQ14','EQ15','EQ16','EQ17','EQ18','EQ19','EQ20'];
 function register(catalog){
  const existing=new Set(catalog.skills.map(s=>s.code));
  const newSkills=definitions.filter(([code])=>!existing.has(code)).map(([code,title,prerequisites,method1,example1,manipulation])=>({code,chapter:'EQ',title,objective:title+'.',prerequisites,extension:true,type:'algebra',family:'algebra',per:'9H · Cycle 3 · MSN 33',method1,example1,method2:'Contrôler avec un schéma ou une substitution',example2:'Reviens aux objets ou à l’égalité de départ pour vérifier le sens du résultat.',manipulation}));
  const old=catalog.skills.filter(s=>s.chapter==='EQ');
  const start=catalog.skills.findIndex(s=>s.chapter==='EQ');
  const byCode=new Map([...old,...newSkills].map(s=>[s.code,s]));
  const reordered=ordered.map(code=>byCode.get(code));
  if(reordered.some(s=>!s)||reordered.length!==old.length+newSkills.length)throw Error('Ordre des compétences EQ incomplet.');
  catalog.skills=catalog.skills.filter(s=>s.chapter!=='EQ');
  catalog.skills.splice(start,0,...reordered);
  if(!existing.has('EQ04'))byCode.get('EQ04').prerequisites=['EQ15','DC17','DC18'];
  if(byCode.has('EQ03'))byCode.get('EQ03').prerequisites=['EQ06','EQ18'];
 }
 const fmt=n=>String(n).replace('-','−');
 function pool(s,level){
  const out=[];
  for(let a=2;a<=3+level;a++)for(let b=1;b<=3+level;b++)for(let x=2;x<=4+level;x++)for(let v=0;v<3;v++){
   if(a===b||a===x||b===x)continue;
   out.push({a,b,x,v});
  }
  return out;
 }
 const scenes=['Au port','Dans une cuisine','À la bibliothèque','Dans un club de sport','Dans une boutique'];
 function choose(options,correct,turn){
  const unique=[...new Set(options)];
  if(unique.length!==options.length||!unique.includes(correct))throw Error('Choix algébriques invalides.');
  const shift=turn%options.length,rotated=[...options.slice(shift),...options.slice(0,shift)];
  return {options:rotated,answers:[rotated.indexOf(correct)],expected:correct};
 }
 function question(s,spec,level){
  const {a,b,x,v}=spec,code=s.code,turn=a+b+x+v;
  let prompt='',model='',detail='',data={},answer=null,visual='';
  switch(code){
   case 'EQ08': {const right=a+b+[-2,0,2][v];prompt=`${a} + ${b}  ?  ${right}`;answer=choose(['<','=','>'],a+b<right?'<':a+b>right?'>':'=',turn);model='Calcule le côté gauche, puis compare-le au côté droit.';detail=`${a} + ${b} = ${a+b}. Compare ${a+b} et ${right}.`;visual='balance';break;}
   case 'EQ09': {prompt=`Une boîte fermée et ${b} cartes donnent ${x+b} cartes.\nx représente quoi ?`;answer=choose(['Les cartes dans la boîte','Les cartes à côté','Le total de cartes'],'Les cartes dans la boîte',turn);model='x nomme la quantité cachée dans la boîte.';detail=`La boîte contient ${x} cartes, car ${x} + ${b} = ${x+b}.`;visual='box';break;}
   case 'EQ10': {prompt=`Dans ${a}x + ${b}, que compte le nombre ${a} ?\nx est le contenu d’une boîte ; ${b} objets sont à côté.`;answer=choose(['Le nombre de boîtes','Le contenu d’une boîte','Le total après calcul'],'Le nombre de boîtes',turn);model='Lis le nombre placé devant x.';detail=`${a}x désigne ${a} boîtes qui contiennent chacune x objets.`;visual='boxes';break;}
   case 'EQ11': {prompt=`${a} boîtes contiennent chacune x cartes.\nOn ajoute ${b} cartes à côté.\nQuelle expression donne le total ?`;answer=choose([`${a}x + ${b}`,`${a} + x + ${b}`,`${a}(x + ${b})`],`${a}x + ${b}`,turn);model='Les cartes des boîtes se répètent ; les cartes à côté sont ajoutées une fois.';detail=`${a} boîtes de x cartes donnent ${a}x, puis on ajoute ${b}.`;visual='boxes';break;}
   case 'EQ12': {const c=b;prompt=`1 lot → ${a+c} objets\n2 lots → ${2*a+c} objets\n3 lots → ${3*a+c} objets\nx représente le nombre de lots.\nQuelle règle donne le total ?`;answer=choose([`${a}x + ${c}`,`${c}x + ${a}`,`${a}(x + ${c})`],`${a}x + ${c}`,turn);model='Compare deux lignes : quelle quantité est ajoutée avec un lot de plus ?';detail=`Le total augmente de ${a} par lot. Il reste ${c} objets fixes : ${a}x + ${c}.`;visual='table';break;}
   case 'EQ13': {prompt=`Si x = ${x}, combien vaut ${a}x + ${b} ?`;data={answers:[a*x+b],expected:fmt(a*x+b)};model=`Remplace x par ${x} avant de calculer.`;detail=`${a}x + ${b} = ${a} × ${x} + ${b} = ${a*x+b}.`;visual='boxes';break;}
   case 'EQ14': {const target=a*x+b+(v===0?0:v===1?a:-a);prompt=`x = ${x} vérifie-t-il ${a}x + ${b} = ${target} ?`;answer=choose(['Oui','Non'],a*x+b===target?'Oui':'Non',turn);model=`Calcule ${a} × ${x} + ${b}, puis compare au membre droit.`;detail=`${a} × ${x} + ${b} = ${a*x+b}. ${a*x+b===target?'Les membres sont égaux.':'Les membres sont différents.'}`;visual='balance';break;}
   case 'EQ15': {const product=a*x;const withExtra=v===0;prompt=withExtra?`${a}x = ${product}\nQuelle opération et quel nombre isolent x ?`:`${a}x + ${b} = ${product+b}\nQuel premier geste enlève l’ajout fixe ?`;const correct=withExtra?`Diviser les deux membres par ${a}`:`Soustraire ${b} aux deux membres`;answer=choose(withExtra?[correct,`Diviser les deux membres par ${product}`,`Multiplier les deux membres par ${a}`]:[correct,`Soustraire ${a} aux deux membres`,`Diviser les deux membres par ${b}`],correct,turn);model='Cherche l’opération inverse et la quantité exacte.';detail=withExtra?`${a}x : ${a} = ${product} : ${a}, donc x = ${x}.`:`${a}x + ${b} − ${b} = ${product+b} − ${b}, donc ${a}x = ${product}.`;visual='balance';break;}
   case 'EQ16': {const total=a*x+b;prompt=`${a} billets ont le même prix.\nLa réservation coûte ${b} francs une seule fois.\nOn paie ${total} francs.\nx représente le prix d’un billet.\nQuelle équation raconte la situation ?`;answer=choose([`${a}x + ${b} = ${total}`,`${a}(x + ${b}) = ${total}`,`x + ${a} + ${b} = ${total}`],`${a}x + ${b} = ${total}`,turn);model='Le prix du billet se répète ; la réservation se paie une fois.';detail=`${a} billets à x francs coûtent ${a}x francs. Avec la réservation : ${a}x + ${b} = ${total}.`;visual='tickets';break;}
   case 'EQ17': {prompt=`${a} casiers contiennent chacun une boîte x et ${b} jetons.\nQuelle expression est égale à ${a}(x + ${b}) ?`;answer=choose([`${a}x + ${a*b}`,`${a}x + ${b}`,`(${a}+${b})x`],`${a}x + ${a*b}`,turn);model='Le nombre de casiers multiplie la boîte et les jetons.';detail=`${a} × x + ${a} × ${b} = ${a}x + ${a*b}.`;visual='casiers';break;}
   case 'EQ18': {prompt=`Réduis ${a}x + ${b}x + ${x}.\nLes deux termes en x comptent la même quantité.`;answer=choose([`${a+b}x + ${x}`,`${a+b+x}x`,`${a}x + ${b+x}`],`${a+b}x + ${x}`,turn);model='Regroupe les x entre eux ; garde les unités séparées.';detail=`${a}x + ${b}x = ${a+b}x. Le nombre ${x} reste à côté.`;visual='sorting';break;}
   case 'EQ19': {const target=b-x;prompt=`Une température inconnue augmente de ${b} degrés.\nElle atteint ${target} degrés.\nx représente la température de départ.\nRésous x + ${b} = ${target}.`;answer=choose([`x = −${x}`,`x = ${x}`,`x = −${b+x}`],`x = −${x}`,turn);model=`Retire ${b} des deux membres, puis repère le signe.`;detail=`x = ${target} − ${b} = −${x}. Vérification : −${x} + ${b} = ${target}.`;visual='number-line';break;}
   case 'EQ20': {const d=a, numerator=x,denominator=b+1;const whole=numerator*d,wrong=numerator+denominator;prompt=`La ${d===2?'moitié':d===3?'troisième part':`${d}e part`} de x vaut ${numerator}/${denominator}.\nx représente le tout.\nRésous x/${d} = ${numerator}/${denominator}.`;const gcd=(m,n)=>n?gcd(n,m%n):m,g=gcd(whole,denominator),fraction=(m,n)=>n===1?String(m):`${m}/${n}`;const correct=`x = ${fraction(whole/g,denominator/g)}`;answer=choose([correct,`x = ${fraction(numerator,denominator*d)}`,`x = ${fraction(wrong,denominator)}`],correct,turn);model=`Pour retrouver le tout, réunis ${d} parts égales.`;detail=`x = ${d} × ${numerator}/${denominator} = ${fraction(whole/g,denominator/g)}.`;visual='fraction-strip';break;}
   default:throw Error('Compétence algébrique inconnue : '+code);
  }
  const result=answer||data;
  const contexts=scenes.map((scene,i)=>`${scene}, on travaille sur une situation représentée par les nombres ci-dessous.\n${prompt}`);
  return {...result,prompt,model,detail,context:contexts[v],contexts,labels:[result.options?'Choix':'Réponse'],code,kind:'algebra',family:'algebra',extension:true,level,spec,visual,key:`${code}:${prompt}`};
 }
 const api={register,pool,question,definitions,ordered};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.MentalAlgebra=api;
})(globalThis);
