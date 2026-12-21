/* Codes actifs de la refonte. Les anciens codes restent réservés à l'historique. */
(function (g) {
 'use strict';
 const rows = [
  ['PC10','Compléter jusqu’à 10','PC05','to10',[]],
  ['PC11','Compléter jusqu’à 20','PC05','to20',['PC10']],
  ['DC17','Additionner jusqu’à 100 sans retenue','DC04','noCarry',['PC06']],
  ['DC18','Soustraire jusqu’à 100 sans emprunt','DC05','noBorrow',['PC07']],
  ['DC19','Additionner des centaines et dizaines sans retenue','DC08','noHundredCarry',['DC17']],
  ['DC20','Soustraire des centaines et dizaines sans emprunt','DC09','noHundredBorrow',['DC18']],
  ['DC21','Estimer un résultat','DC10','estimate',['DC17','DC18']],
  ['DC22','Contrôler un résultat exact','DC10','check',['DC21']],
  ['FR07','Additionner des fractions avec dénominateurs multiples','FR03','related',['FR01']],
  ['FR08','Additionner des fractions avec un dénominateur commun à trouver','FR03','unrelated',['FR07']],
  ['FR09','Soustraire des fractions avec dénominateurs multiples','FR04','related',['FR02']],
  ['FR10','Soustraire des fractions avec un dénominateur commun à trouver','FR04','unrelated',['FR09']],
  ['PO03','Calculer 10 %, 25 % ou 50 %','PO01','benchmark',['PC04','DM06']],
  ['PO04','Calculer un pourcentage par décomposition','PO01','composed',['PO03']],
  ['NE05','Additionner deux nombres de signes différents','NE01','oppositeAdd',['PC06','PC07']],
  ['NE06','Additionner deux nombres négatifs','NE01','negativeAdd',['NE05']],
  ['NE07','Soustraire un nombre positif','NE02','positiveSub',['NE05']],
  ['NE08','Soustraire un nombre négatif','NE02','negativeSub',['NE07']],
  ['PA02','Calculer a × (b + c)','PA01','parenAdd',['LM01']],
  ['PA03','Calculer a × (b − c)','PA01','parenSub',['PA02']],
  ['CV07','Convertir des longueurs avec les unités usuelles','CV01','usual',['LM07','DM06']],
  ['CV08','Convertir des longueurs avec toutes les unités','CV01','extended',['CV07']],
  ['CV09','Convertir des contenances avec les unités usuelles','CV02','usual',['CV07']],
  ['CV10','Convertir des contenances avec toutes les unités','CV02','extended',['CV09']],
  ['CV11','Convertir des masses avec les unités usuelles','CV03','usual',['LM07','DM06']],
  ['CV12','Convertir des masses avec toutes les unités','CV03','extended',['CV11']],
  ['CV13','Convertir heures, minutes et secondes','CV04','singleDuration',['LM01','DM01']],
  ['CV14','Convertir une durée en heures et minutes','CV04','mixedDuration',['CV13']],
  ['CV15','Convertir des aires entre unités voisines','CV05','adjacentArea',['CV07','GE12']],
  ['CV16','Convertir des aires entre unités éloignées','CV05','distantArea',['CV15']],
  ['EQ04','Résoudre x + a = b ou x − a = b','EQ01','simpleEq',['DC17','DC18']],
  ['EQ05','Résoudre ax = b ou x : a = b','EQ01','multiplicativeEq',['EQ04','DM01']],
  ['EQ06','Résoudre ax + b = c ou ax − b = c','EQ02','linearEq',['EQ05']],
  ['EQ07','Résoudre (x + b) : a = c ou (x − b) : a = c','EQ02','splitEq',['EQ06']],
  ['EQ08','Compléter une égalité avec un nombre manquant','EQ01','missingBox',['EQ04','EQ05']],
  ['EQ09','Résoudre une équation avec une soustraction','EQ01','reverseSub',['EQ04','DC18']],
  ['EQ10','Résoudre une équation avec une division','EQ01','reverseDiv',['EQ05','DM01']],
  ['EQ11','Résoudre une équation avec des opérations variées','EQ02','varied',['EQ06','EQ09','EQ10']],
  ['EQ12','Résoudre un problème en écrivant une équation','EQ03','modelSituation',['EQ06','EQ11']],
  ['GE10','Calculer le périmètre d’un rectangle ou carré','GE01','direct',['DC17']],
  ['GE11','Retrouver un côté à partir du périmètre','GE01','inverse',['GE10','EQ04']],
  ['GE12','Calculer l’aire d’un rectangle ou carré','GE02','direct',['LM01']],
  ['GE13','Retrouver un côté à partir de l’aire','GE02','inverse',['GE12','DM01']],
  ['GE14','Calculer la longueur d’une ligne brisée','GE07','direct',['DC17']],
  ['GE15','Retrouver un segment d’une ligne brisée','GE07','inverse',['GE14','DC18']],
  ['GE16','Calculer le périmètre d’une figure en L','GE05','L',['GE10']],
  ['GE17','Calculer le périmètre d’une figure composée','GE05','otherCompound',['GE16']],
  ['GE18','Calculer l’aire d’une figure en L','GE06','L',['GE12']],
  ['GE19','Calculer l’aire d’une figure composée','GE06','otherCompound',['GE18']]
 ];
 const retired = new Set([...rows.map(row=>row[2]),'CD01','CD02']);
 const examples={
  PC10:'7 + 3 = 10. Il manque 3 pour compléter 7 à 10.',
  PC11:'13 + 7 = 20. Il manque 7 pour compléter 13 à 20.',
  DC17:'46 + 23 = 69. Les unités 6 + 3 restent inférieures à 10.',
  DC18:'63 − 21 = 42. On peut retirer 1 unité de 3 sans emprunt.',
  DC19:'430 + 250 = 680. Les dizaines 3 + 5 ne forment pas une centaine.',
  DC20:'680 − 230 = 450. On peut retirer 3 dizaines de 8 dizaines.',
  DC21:'48 + 31 est proche de 50 + 30 = 80.',
  DC22:'48 + 31 = 79. Vérifie : 79 − 31 = 48.',
  FR07:'1/2 + 1/4 = 2/4 + 1/4 = 3/4.',
  FR08:'1/2 + 1/3 = 3/6 + 2/6 = 5/6.',
  FR09:'3/4 − 1/2 = 3/4 − 2/4 = 1/4.',
  FR10:'2/3 − 1/4 = 8/12 − 3/12 = 5/12.',
  PO03:'25 % de 80, c’est un quart de 80 : 20.',
  PO04:'30 % de 80 : 10 % vaut 8, donc 30 % vaut 24.',
  NE05:'−3 + 5 = 2 : cinq pas vers la droite depuis −3.',
  NE06:'−3 + (−5) = −8 : on recule encore de 5.',
  NE07:'2 − 5 = −3 : on recule de 5 depuis 2.',
  NE08:'2 − (−3) = 2 + 3 = 5.',
  PA02:'4 × (6 + 2) = 4 × 8 = 32.',
  PA03:'4 × (6 − 2) = 4 × 4 = 16.',
  CV07:'2,3 m = 230 cm : multiplie par 100.',
  CV08:'3 hm = 300 m : multiplie par 100.',
  CV09:'2,4 L = 240 cL : multiplie par 100.',
  CV10:'3 hL = 300 L : multiplie par 100.',
  CV11:'2,3 kg = 2 300 g : multiplie par 1 000.',
  CV12:'3 hg = 300 g : multiplie par 100.',
  CV13:'3 h = 180 min ; 2 min = 120 s.',
  CV14:'2 h 15 min = 135 min : 120 + 15.',
  CV15:'1 dm² = 100 cm² : dix rangées de dix carrés.',
  CV16:'1 m² = 10 000 cm² : deux changements de rang de 100.',
  EQ04:'x − 7 = 5 : ajoute 7 aux deux membres ; x = 12.',
  EQ05:'3x = 18 : divise les deux membres par 3 ; x = 6.',
  EQ06:'3x + 5 = 20 : retire 5, puis divise par 3 ; x = 5.',
  EQ07:'(x + 5) : 3 = 7 : multiplie par 3, puis retire 5 ; x = 16.',
  EQ08:'□ − 7 = 5 : cherche le nombre qui, diminué de 7, donne 5. Le nombre manquant est 12.',
  EQ09:'12 − x = 5 : cherche ce qu’il faut retirer de 12 pour obtenir 5. 12 − 5 = 7, donc x = 7.',
  EQ10:'24 : x = 6 : cherche le nombre de parts égales. Comme 6 × 4 = 24, x = 4.',
  EQ11:'2(x + 3) = 14 : partage par 2, puis retire 3. x = 4.',
  EQ12:'Trois lots de x objets et deux objets supplémentaires donnent 14 objets. Écris 3x + 2 = 14, puis résous : x = 4.',
  GE14:'3 m + 4 m + 2 m = 9 m : suis chaque segment de la ligne ouverte.',
  GE15:'Une ligne mesure 9 m. Deux segments mesurent 3 m et 4 m. Le troisième mesure 9 − 3 − 4 = 2 m.',
  GE17:'Pour un contour composé, trouve d’abord les côtés cachés, puis additionne les côtés du bord extérieur.',
  GE19:'Un rectangle de 8 m sur 3 m est surmonté d’un triangle de base 8 m et de hauteur 3 m. L’aire totale vaut 24 + 12 = 36 m².'
 };
 const lessons={
  PC11:{method1:'Utiliser deux boîtes de dix',example2:'De 13 à 20 : 14, 15, 16, 17, 18, 19, 20. Il manque 7.',manipulation:'Dessine deux boîtes de 10 cases. Place 13 jetons et compte les cases vides.'},
  DC18:{method2:'Soustraire les dizaines et les unités',example2:'63 − 21 : 60 − 20 = 40 et 3 − 1 = 2. Il reste 42.',manipulation:'Avec 63 jetons regroupés par dizaines, retire 2 paquets puis 1 jeton.'},
  DC20:{method2:'Calculer séparément par rang',example2:'680 − 230 : 600 − 200 = 400 et 80 − 30 = 50. Il reste 450.',manipulation:'Représente 680 avec des centaines et des dizaines. Retire 2 centaines puis 3 dizaines.'},
  DC22:{method1:'Vérifier par l’opération inverse',method2:'Recalculer en décomposant',example2:'48 + 31 : 40 + 30 = 70 et 8 + 1 = 9. Le résultat exact est 79.',manipulation:'Représente 48 puis 31. Réunis-les et vérifie en retirant 31 du total.'},
  PO03:{method2:'Trouver 10 % ou 50 %',example2:'10 % de 80 = 8. 50 % de 80 = 40.',manipulation:'Sur une grille de 100 cases, colorie successivement 10, 25 puis 50 cases.'},
  PO04:{method1:'Décomposer le pourcentage',example2:'35 % de 80 : 25 % vaut 20 et 10 % vaut 8. Le total est 28.',method2:'Réunir des pourcentages connus',manipulation:'Colorie 25 cases puis 10 autres sur une grille de 100 cases. Tu obtiens 35 %.'},
  NE06:{method2:'Réunir deux quantités négatives',example2:'Une dette de 3 francs et une dette de 5 francs donnent une dette de 8 francs : −3 + (−5) = −8.'},
  NE07:{example2:'Si 2 − 5 = −3, alors −3 + 5 = 2.',manipulation:'Pars de 2 sur la droite graduée et recule de 5 pas.'},
  PA03:{example2:'Dessine 3 groupes de 6 objets. Retire 2 objets de chaque groupe : 3 × (6 − 2) = 12.',manipulation:'Forme 3 groupes de 6 jetons. Retire 2 jetons dans chaque groupe, puis compte le total.'},
  EQ08:{example2:'Remplace le carré par 12 : 12 − 7 = 5.',manipulation:'Dessine un carré pour le nombre manquant. Cherche sa valeur puis vérifie l’égalité.'},
  EQ07:{manipulation:'Aligne trois parts de 7 sous une barre de longueur x + 5.'},
  EQ09:{example2:'12 − 7 = 5. La solution est bien 7.'},
  EQ10:{example2:'24 : 4 = 6. La solution est bien 4.'},
  EQ12:{method1:'Écrire une équation à partir du texte',method2:'Vérifier dans la situation',example2:'Avec x = 4, trois lots contiennent 12 objets. En ajoutant 2 objets, on obtient bien 14.',manipulation:'Dessine trois sachets identiques et deux jetons à côté. Répartis 12 jetons entre les sachets.'},
  GE10:{example1:'Un rectangle de 8 m sur 3 m a un périmètre de 8 + 3 + 8 + 3 = 22 m.',example2:'Deux fois la longueur et la largeur réunies donnent 2 × (8 + 3) = 22 m.',manipulation:'Suis le bord d’une feuille avec ton doigt et additionne les quatre côtés.'},
  GE11:{example1:'Le périmètre est de 22 m et la longueur est de 8 m. Retire les deux longueurs puis partage le reste : (22 − 16) : 2 = 3 m.',example2:'Vérifie avec la largeur trouvée : 2 × (8 + 3) = 22 m.'},
  GE12:{example1:'Un rectangle de 6 cm sur 4 cm contient 6 rangées de 4 carrés de 1 cm². Son aire est de 24 cm².',example2:'Quatre rangées de six carrés donnent 6 + 6 + 6 + 6 = 24 cm².',manipulation:'Quadrille un rectangle de 6 cm sur 4 cm et compte ses carrés.'},
  GE13:{example1:'L’aire est de 24 cm² et la longueur est de 6 cm. La largeur vaut 24 : 6 = 4 cm.',example2:'Vérifie : 6 × 4 = 24 cm².'},
  GE17:{manipulation:'Suis le bord extérieur d’un rectangle surmonté d’un triangle. Le côté commun se trouve à l’intérieur.'},
  GE19:{manipulation:'Trace la séparation entre le rectangle et le triangle. Calcule leurs aires séparément puis additionne-les.'}
 };
 function register(catalog){
  const original=new Map(catalog.skills.map(skill=>[skill.code,skill]));
  catalog.archivedSkills=catalog.skills.filter(skill=>retired.has(skill.code)).map(skill=>({...skill,archived:true}));
  catalog.skills=catalog.skills.filter(skill=>!retired.has(skill.code));
  for(const [code,title,sourceCode,variant,prerequisites] of rows){
   const source=original.get(sourceCode);
   if(!source)throw Error('Code source introuvable : '+sourceCode);
   catalog.skills.push({...source,code,title,objective:title+'.',prerequisites,sourceCode,variant,dynamicPage:true,example1:examples[code]||source.example1,...lessons[code],
    per:source.per||'7H–8H · Cycle 2 · MSN 23'});
  }
  const replacements={PC05:'PC10',DC04:'DC17',DC05:'DC18',DC08:'DC19',DC09:'DC20',DC10:'DC21',CD01:'CD09',CD02:'CD10',FR03:'FR07',FR04:'FR09',PO01:'PO03',NE01:'NE05',NE02:'NE07',PA01:'PA02',CV01:'CV07',CV02:'CV09',CV03:'CV11',CV04:'CV13',CV05:'CV15',EQ01:'EQ04',EQ02:'EQ06',GE01:'GE10',GE02:'GE12',GE05:'GE16',GE06:'GE18',GE07:'GE14'};
  for(const skill of catalog.skills){
   skill.prerequisites=skill.prerequisites.map(code=>replacements[code]||code);
   if(skill.code==='CD09')skill.prerequisites=['PC01'];
   if(skill.code==='CD10')skill.prerequisites=['PC02'];
  }
 }
 function filter(s,pool){
  const kind=s.variant;
  if(!kind)return pool;
  const keep=spec=>{
   if(kind==='to10'||kind==='to20')return spec.a===(kind==='to10'?10:20);
   if(kind==='noCarry')return spec.a%10+spec.b%10<10;
   if(kind==='noBorrow')return spec.a%10>=spec.b%10;
   if(kind==='noHundredCarry')return Math.floor(spec.a/10)%10+Math.floor(spec.b/10)%10<10;
   if(kind==='noHundredBorrow')return Math.floor(spec.a/10)%10>=Math.floor(spec.b/10)%10;
   if(kind==='estimate'||kind==='check')return true;
   if(kind==='noDecimalCarry')return (Math.round(spec.a*10)+Math.round(spec.b*10))%10>=Math.round(spec.a*10)%10 && Math.round(spec.a*10)%10+Math.round(spec.b*10)%10<10;
   if(kind==='noDecimalBorrow')return Math.round(spec.a*10)%10>=Math.round(spec.b*10)%10;
   if(kind==='related'||kind==='unrelated')return (spec.b%spec.d===0||spec.d%spec.b===0)===(kind==='related');
   if(kind==='benchmark'||kind==='composed')return [10,25,50].includes(spec.percent)===(kind==='benchmark');
   if(kind==='oppositeAdd')return spec.a*spec.b<0;
   if(kind==='negativeAdd')return spec.a<0&&spec.b<0;
   if(kind==='positiveSub')return spec.b>0;
   if(kind==='negativeSub')return spec.b<0;
   if(kind==='parenAdd'||kind==='parenSub')return spec.op===(kind==='parenAdd'?'+':'−');
   if(kind==='usual'||kind==='extended')return spec.usual===(kind==='usual');
   if(kind==='singleDuration'||kind==='mixedDuration')return (spec.h===undefined)===(kind==='singleDuration');
   if(kind==='adjacentArea'||kind==='distantArea')return (spec.factor===100)===(kind==='adjacentArea');
   if(kind==='simpleEq')return spec.a===1&&!spec.form;
   if(kind==='multiplicativeEq')return (spec.a>1&&spec.b===0&&!spec.form)||spec.form==='divide';
   if(kind==='linearEq')return !spec.form;
   if(kind==='splitEq')return spec.form?.startsWith('split-');
   if(kind==='missingBox')return spec.form==='missing';
   if(kind==='reverseSub')return spec.form==='reverse-sub';
   if(kind==='reverseDiv')return spec.form==='reverse-div';
   if(kind==='varied')return ['reverse-sub','reverse-div','varied-product','varied-split'].includes(spec.form);
   if(kind==='modelSituation')return spec.form==='model-situation';
   if(kind==='direct')return spec.missing===undefined;
   if(kind==='inverse')return spec.missing!==undefined;
   if(kind==='L'||kind==='otherCompound')return (spec.shape==='L')===(kind==='L');
   return true;
  };
  return pool.filter(keep);
 }
 const api={register,filter,rows,retired};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.MentalRefonte=api;
})(globalThis);
