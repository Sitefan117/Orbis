/* Contextes de problèmes : cinq situations par compétence, sans modifier le calcul. */
(function(g){
 'use strict';
 const count=5;
 const fmt=n=>String(Number(n.toFixed(8))).replace('.',',').replace('-','−');
 const named=(n,one,many=one+'s')=>`${fmt(n)} ${n===1?one:many}`;
 const amount=(n,unit)=>`${fmt(n)} ${Math.abs(n)===1?({points:'point',articles:'article',buts:'but',niveaux:'niveau'}[unit]||unit):unit}`;
 const lines=(...parts)=>parts.filter(Boolean).join('\n');
 function variantIndex(p){let n=0;for(const c of p.key)n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n%count;}
 function result(p,i,statement,labels=p.contextualLabels??p.labels,unit){
  return {...p,context:statement,statement,labels,problemVariant:i,problemType:`${p.code}:${i+1}`,...(unit?{problemUnit:unit}:{})};
 }
 const collections=[
  ['À la bibliothèque','livre','livres'],
  ['Pour le matériel de sport','ballon','ballons'],
  ['Dans une réserve de bricolage','bouton','boutons'],
  ['Au stand de fruits','pomme','pommes'],
  ['Dans une collection','carte','cartes']
 ];
 function collection(p,i,a,b,subtract){
  if(i===0)return lines(`La bibliothèque possède ${named(a,'livre')}.`,b===0?'Aucun livre n’est '+(subtract?'emprunté.':'ajouté.'):`On ${subtract?'emprunte':'apporte'} ${named(b,'livre')}.`,'Combien de livres sont disponibles maintenant ?');
  if(i===1){
   const large=a>=100,group=large?'zone de stockage':'armoire';
   return lines(`${a>=1000?'Un entrepôt d’articles de sport':'Une réserve de matériel de sport'} possède deux ${large?'zones de stockage':'armoires'}.`,`La première ${group} contient ${named(a,'ballon')}.`,b===0?`La seconde ${group} est vide.`:`La seconde ${group} contient ${named(b,'ballon')}.`,subtract?`Combien de ballons la première ${group} contient-elle de plus que la seconde ?`:'Combien de ballons y a-t-il au total ?');
  }
  if(i===2)return subtract?lines(`Pour un projet de bricolage, il faut ${named(a,'bouton')}.`,b===0?'Aucun bouton n’est encore prêt.':`On en a déjà préparé ${fmt(b)}.`,'Combien de boutons faut-il encore préparer ?'):
   lines(`Pour un projet, il faut ${named(a,'bouton rouge','boutons rouges')}.`,b===0?'Aucun bouton bleu n’est nécessaire.':`Il faut aussi ${named(b,'bouton bleu','boutons bleus')}.`,'Combien de boutons faut-il au total ?');
  if(i===3)return lines(`Un marchand de fruits dispose de ${named(a,'pomme')}.`,b===0?(subtract?'Aucune pomme n’est vendue.':'Aucune livraison supplémentaire n’arrive.'):`Il ${subtract?'vend':'reçoit'} ${named(b,'pomme')}.`,'Combien de pommes a-t-il maintenant ?');
  return lines(`Tu possèdes ${named(a,'carte')}.`,b===0?'Un ami en possède autant que toi.':subtract?`Tu possèdes ${named(b,'carte')} de plus qu’un ami.`:`Un ami possède ${named(b,'carte')} de plus que toi.`,'Combien de cartes possède cet ami ?');
 }
 const packs=[
  ['sachet','sachets','graine','graines','Pour préparer des semis'],
  ['boîte','boîtes','agrafe','agrafes','Pour ranger le matériel de bureau'],
  ['pochette','pochettes','autocollant','autocollants','Pour un atelier de décoration'],
  ['tube','tubes','perle','perles','Pour fabriquer des bracelets'],
  ['lot','lots','vis','vis','Pour préparer du matériel de montage']
 ];
 function multiply(p,i,a,b){
  const [one,many,item,items,place]=packs[i];
  if(b===0)return lines(`${place}, on prépare ${named(a,one,many)}.`,`Chaque ${one} reste vide.`,`Combien ${item==='agrafe'||item==='autocollant'?'d’':'de '}${items} y a-t-il en tout ?`);
  if(i===1)return lines(`Sur une étagère, on prépare ${named(a,'rangée')}.`,`Chaque rangée contient ${named(b,'petite boîte','petites boîtes')}.`,'Combien de boîtes sont rangées au total ?');
  if(i===2)return lines(`Une association passe ${named(a,'commande')} de matériel.`,`Chaque commande coûte ${fmt(b)} CHF.`,'Quel est le coût total, en CHF ?');
  if(i===3)return lines(`Un atelier de bracelets dure ${named(a,'jour')}.`,`On utilise ${named(b,'perle')} chaque jour.`,'Combien de perles utilise-t-on au total ?');
  if(i===4)return lines(`Un montage utilise ${named(b,'vis','vis')}.`,`On réalise ${named(a,'montage')}${a===1?'':' identiques'}.`,'Combien de vis faut-il prévoir ?');
  return lines(`${place}, on prépare ${named(a,one,many)}.`,`Chaque ${one} contient ${named(b,item,items)}.`,`Combien de ${items} y a-t-il en tout ?`);
 }
 function divide(p,i,a,b,remainder){
  const [one,many,item,items,place]=packs[i];
  if(!remainder&&i===3)return lines(`On paie ${fmt(a)} CHF pour ${named(b,'tube')} de perles au même prix.`,"Quel est le prix d’un tube, en CHF ?");
  if(!remainder&&i===4)return lines(`Un atelier utilise ${named(a,'vis','vis')} pour ${named(b,'montage')} identiques.`,'Chaque montage utilise autant de vis.','Combien de vis utilise-t-on par montage ?');
  if(remainder||i>=2)return lines(`${place}, on dispose de ${named(a,item,items)}.`,`On met ${named(b,item,items)} dans chaque ${one}.`,
   remainder?`Combien de ${many} ${['boîte','pochette'].includes(one)?'complètes':'complets'} peut-on préparer ?\nCombien ${item==='agrafe'||item==='autocollant'?'d’':'de '}${items} restent à ranger ?`:`Combien de ${many} peut-on préparer ?`);
  return lines(`${place}, on dispose de ${named(a,item,items)}.`,`On répartit cette quantité à parts égales entre ${named(b,one,many)}.`,
   `Combien ${item==='agrafe'||item==='autocollant'?'d’':'de '}${items} y a-t-il dans chaque ${one} ?`);
 }
 const measures=[
  {unit:'L',first:'Une réserve d’eau contient',add:'On y verse',sub:'On en utilise',ask:'Quel volume'},
  {unit:'kg',first:'Un stock de farine contient',add:'On y ajoute',sub:'On en prélève',ask:'Quelle masse'},
  {unit:'m',first:'Un rouleau de ruban mesure',add:'On y raccorde',sub:'On en coupe',ask:'Quelle longueur'},
  {unit:'g',first:'Un lot de graines pèse',add:'On y ajoute',sub:'On en prélève',ask:'Quelle masse'},
  {unit:'CHF',first:'Une cagnotte contient',add:'On y ajoute',sub:'On en dépense',ask:'Quelle somme'}
 ];
 function measure(p,i,a,b,subtract){
  const m=measures[i];
  return {statement:lines(`${m.first} ${fmt(a)} ${m.unit}.`,`${subtract?m.sub:m.add} ${fmt(b)} ${m.unit}.`,`${m.ask} ${subtract?'reste disponible':'obtient-on'}, en ${m.unit} ?`),unit:m.unit};
 }
 const fractionScenes=[
  ['L','Une réserve de jus contient','de ce jus','volume'],
  ['kg','Une réserve de farine contient','de cette farine','masse'],
  ['m','Un ruban mesure','de ce ruban','longueur'],
  ['kg','Un lot de fruits pèse','de ces fruits','masse'],
  ['L','Un récipient de peinture contient','de cette peinture','volume']
 ];
 function fractional(p,i){
  const {a,b,c,d}=p.spec,[unit,first,material,quantity]=fractionScenes[i],left=`${a}/${b}`,right=`${c}/${d}`,op=p.prompt.match(/[+−×÷]/)[0];
  if(op==='÷'){
   const topics=[['jus','L'],['farine','kg'],['peinture','L'],['nourriture pour animaux','kg'],['pâte à pain','kg']];
   const [topic,doseUnit]=topics[i];
   return result(p,i,lines(`Une dose de référence de ${topic} correspond à ${right} ${doseUnit}.`,`On dispose de ${left} ${doseUnit}.`,'À combien de doses de référence cette quantité correspond-elle ?'),['Réponse']);
  }
  const action=op==='+'?(unit==='m'?`On ajoute un autre morceau de ${right} m.`:`On ajoute ${right} ${unit} ${material}.`):op==='−'?`On prélève ${right} ${unit} ${material}.`:`On utilise ${right} ${material}.`;
  const article=quantity==='volume'?'Quel':'Quelle';
  return result(p,i,lines(`${first} ${left} ${unit}.`,action,op==='×'?`${article} ${quantity} utilise-t-on, en ${unit} ?`:`${article} ${quantity} obtient-on, en ${unit} ?`),['Réponse'],unit);
 }
 const signedScenes=[
  {intro:'Le solde d’un compte',unit:'CHF',event:'opération',events:'opérations'},
  {intro:'Le score dans un jeu',unit:'points',event:'manche',events:'manches'},
  {intro:'Le stock d’un magasin',unit:'articles',event:'mouvement de stock',events:'mouvements de stock'},
  {intro:'Le compte de fidélité',unit:'points',event:'ajustement',events:'ajustements'},
  {intro:'L’altitude pendant un trajet',unit:'m',event:'étape',events:'étapes'}
 ];
 function signed(p,i){
  const {a,b}=p.spec;
  if(p.family==='signed-multiply'||p.family==='signed-divide'){
   const s=signedScenes[i],division=p.family==='signed-divide';
   const identical=Math.abs(b)===1?'':' identiques';
   const statement=division?lines(`${s.intro} varie au total de ${amount(a,s.unit)}.`,
    b>0?`Cela correspond à ${named(b,s.event,s.events)}${identical}.`:`Cette variation vient de l’annulation de ${named(-b,s.event,s.events)}${identical}.`,
    `Quelle variation signée produisait chaque ${s.event}${b<0?' avant son annulation':''}, en ${s.unit} ?`):
    lines(`Chaque ${s.event} fait varier ${s.intro.toLowerCase()} de ${amount(a,s.unit)}.`,
     b>0?`On effectue ${named(b,s.event,s.events)}${identical}.`:`On annule ${named(-b,s.event,s.events)}${identical}.`,
     `Quelle est la variation totale signée, en ${s.unit} ?`);
   return result(p,i,statement,['Variation signée en '+s.unit],s.unit);
  }
  const subtract=p.family==='signed-sub',start=subtract?b:a,finish=subtract?a:a+b;
  const settings=[
   ['La température','°C'],['La position d’un ascenseur','niveaux'],['Le solde d’un compte','CHF'],['La différence de buts d’une équipe','buts'],['Le score d’un jeu','points']
  ];
  const [subject,unit]=settings[i];
  const first=i===1?`Un ascenseur part du niveau ${fmt(start)}.`:`${subject} est de ${amount(start,unit)}.`;
  const statement=subtract?lines(first,i===1?`Il arrive au niveau ${fmt(finish)}.`:`À la fin, cette valeur est de ${amount(finish,unit)}.`,`Calcule la variation signée : valeur finale moins valeur de départ, en ${unit}.`):
   lines(first,i===1?`Il ${b>0?'monte':'descend'} de ${named(Math.abs(b),'niveau','niveaux')}.`:`Cette valeur ${b>0?'augmente':'diminue'} de ${amount(Math.abs(b),unit)}.`,i===1?'À quel niveau arrive-t-il ?':`Quelle est la valeur finale, en ${unit} ?`);
  return result(p,i,statement,['Réponse'],unit);
 }
 function equation(p,i){
  const {a,b,c,d,form,divisor}=p.spec;
  const {x,reverse,missingSide,operation}=p.spec;
  const settings=['À la bibliothèque','Dans un atelier de bricolage','Dans un club de sport','Dans une réserve','Dans une boutique'];
  const setting=settings[i],objects='objets';
  if(form==='model-situation'){
   const {lots,fixed}=p.spec;
   return result(p,i,lines(`${setting}, on prépare ${lots} lots identiques.`, 'Chaque lot contient x objets.',
    fixed>0?`On ajoute ${fixed} objets au total.`:fixed<0?`On retire ${-fixed} objets du total.`:'Tous les objets sont dans les lots.',
    `Il y a ${d} objets à la fin.`,'Écris l’équation, puis trouve la valeur de x.'),['Objets par lot']);
  }
  if(form==='missing'){
   if(missingSide==='right'&&operation==='−')return result(p,i,lines(`${setting}, il y avait ${b} ${objects}.`,`Il reste ${d} ${objects} après un retrait.`,'Combien d’objets a-t-on retirés ?'),['Objets retirés']);
   if(missingSide==='right'&&operation==='÷')return result(p,i,lines(`${setting}, on partage ${x*d} ${objects} en groupes égaux.`,`Chaque groupe contient ${d} ${objects}.`,'Combien de groupes a-t-on formés ?'),['Nombre de groupes']);
   if(operation==='×')return result(p,i,lines(`${setting}, on prépare ${a} lots identiques.`,`Il y a ${d} ${objects} en tout.`,'Combien d’objets contient un lot ?'),['Objets par lot']);
   return result(p,i,lines(`${setting}, le nombre d’objets au départ est inconnu.`,b<0?`On retire ${-b} ${objects}.`:`On ajoute ${b} ${objects}.`,`Il y a ${d} ${objects} à la fin.`,'Combien d’objets y avait-il au départ ?'),['Objets au départ']);
  }
  if(form==='reverse-sub'){
   if(reverse)return result(p,i,lines(`${setting}, il y avait ${b} ${objects}.`,`Il en reste ${d} après un retrait.`,'x représente le nombre d’objets retirés.','Combien d’objets a-t-on retirés ?'),['Objets retirés']);
   return result(p,i,lines(`${setting}, le nombre d’objets au départ est inconnu.`,b<0?`On retire ${-b} ${objects}.`:`On ajoute ${b} ${objects}.`,`Il en reste ${d}.`,'x représente le nombre au départ.','Combien d’objets y avait-il au départ ?'),['Objets au départ']);
  }
  if(form==='reverse-div'){
   if(reverse)return result(p,i,lines(`${setting}, on partage ${x*d} ${objects}.`,`Chaque groupe contient ${d} ${objects}.`,'x représente le nombre de groupes.','Combien de groupes a-t-on formés ?'),['Nombre de groupes']);
   return result(p,i,lines(`${setting}, on forme ${divisor} groupes identiques.`,`Chaque groupe contient ${fmt(d)} ${objects}.`,'x représente le total.','Combien d’objets a-t-on répartis ?'),['Total d’objets']);
  }
  if(c){
   const topics=[
    ['Une salle propose deux tarifs.','partie','parties'],
    ['Deux parkings proposent des tarifs différents.','heure','heures'],
    ['Deux services louent le même outil.','jour','jours'],
    ['Deux abonnements de transport sont proposés.','trajet','trajets'],
    ['Deux ateliers impriment des photos grand format.','tirage','tirages']
   ];
   const [intro,one,many]=topics[i],of=many==='heures'?'d’heures':'de '+many;
   return result(p,i,`${intro}\n\nTarif A\n${a} CHF par ${one}.\n${b} CHF de frais fixes.\n\nTarif B\n${c} CHF par ${one}.\n${d} CHF de frais fixes.\n\nx représente le nombre ${of}.\nPour combien ${of} paie-t-on le même prix ?`,['Nombre '+of]);
  }
  const topics=[['entrée au musée','entrées au musée','Pour une visite au musée'],['heure de location','heures de location','Pour louer du matériel de sport'],['sac de fruits','sacs de fruits','Au marché'],['carnet imprimé','carnets imprimés','Chez un imprimeur'],['billet de spectacle','billets de spectacle','Pour une sortie au spectacle']];
  const [one,many,intro]=topics[i];
  if(form==='divide'){
   const shared=['d’un repas','d’une sortie','d’un achat de matériel','d’un voyage en train','d’une activité sportive'][i];
   return result(p,i,lines(`Des amis partagent le prix ${shared}.`,`Ils sont ${divisor} à payer la même somme.`,`Chacun paie ${fmt(d)} CHF.`,'',`x représente le prix total, en CHF.`,'Quel est le prix total ?'),['Prix total en CHF']);
  }
  if(form?.startsWith('split-')){
   const topics=['une sortie au musée','un repas de groupe','une activité sportive','une réservation de salle','une sortie au cinéma'];
   const add=form==='split-add';
   return result(p,i,lines(`Un groupe organise ${topics[i]}.`,add?`On ajoute ${fmt(b)} CHF de frais fixes au prix de base.`:`On retire ${fmt(-b)} CHF pour les frais de matériel.`,`Le montant obtenu est partagé entre ${divisor} personnes.`,`Chacune ${add?'paie':'reçoit'} ${fmt(d)} CHF.`,'',`x représente ${add?'le prix de base':'la somme réunie avant les frais'}, en CHF.`,`Quelle est la valeur de x ?`),['Réponse en CHF']);
  }
  return result(p,i,lines(`${intro}, on achète ${named(a,one,many)} au même prix unitaire.`,b>0?`On ajoute ${b} CHF de frais fixes.`:b<0?`Un bon de réduction retire ${-b} CHF du total.`:'Aucun frais supplémentaire n’est ajouté.',
   `On paie ${fmt(d)} CHF en tout.`, '',`x représente le prix d’une seule unité, en CHF.`,'Quel est ce prix avant une éventuelle réduction ?'),['Prix unitaire en CHF']);
 }
 const unitRank={km:3,hm:2,dam:1,m:0,dm:-1,cm:-2,mm:-3,kL:3,hL:2,daL:1,L:0,dL:-1,cL:-2,mL:-3,t:6,kg:3,hg:2,dag:1,g:0,dg:-1,cg:-2,mg:-3,'km²':6,'m²':0,'dm²':-2,'cm²':-4,'mm²':-6};
 function conversion(p,i){
  const v=p.spec,code=v.measureCode??p.code;
  if(v.h!==undefined){
   const topics=['un trajet en train','une soirée de projection','un cycle de lavage','un événement sportif','une préparation en cuisine'];
   return result(p,i,lines(`On relève la durée de ${topics[i]}.`,v.reverse?`Durée : ${v.h*60+v.min} min.`:`Durée : ${v.h} h ${v.min} min.`,v.reverse?'Exprime cette durée en heures entières et minutes restantes.':'Exprime cette durée en minutes.'),p.labels);
  }
  const value=v.n*10**(unitRank[v.from]??0);
  let topics,quantity;
  if(code==='CV01'){
   quantity='Longueur';
   topics=value<1?['une pièce de bricolage','un morceau de fil','une étiquette','une bande adhésive','une pièce de maquette']:
    value<20?['un ruban de décoration','un câble à installer','une longueur de tissu','une corde de sport','une bande de papier en rouleau']:
    value<500?['un parcours dans une cour','un rouleau de câble','une distance parcourue à la piscine','une clôture','un parcours autour d’un terrain']:
    ['un trajet de livraison','une distance parcourue en bus','un itinéraire en voiture','un trajet en train','une distance entre deux villages'];
  }else if(code==='CV02'){
   quantity='Volume';
   topics=value<1?['un prélèvement d’eau','une quantité de peinture','un échantillon de jus','un peu de lait pour une recette','une réserve d’eau pour des semis']:
    value<20?['un bidon d’eau','une préparation de soupe','un récipient de jus','le contenu de plusieurs arrosoirs','un mélange de peinture']:
    value<2000?['une cuve d’eau de pluie','un aquarium public','une réserve d’arrosage','une préparation en cuisine collective','un réservoir de camping']:
    ['le remplissage d’une piscine','un stock d’eau d’un bâtiment','une réserve d’arrosage d’un parc','des livraisons par camions-citernes','un bassin de stockage'];
  }else if(code==='CV03'){
   quantity='Masse';
   topics=value<1?['un prélèvement de graines','une dose de colorant alimentaire','un échantillon de matière','une petite quantité d’épice','un prélèvement pour une balance précise']:
    value<2000?['de la farine pour une recette','des fruits pour un goûter','du riz pour un repas','un objet à expédier','un lot de vis']:
    value<100000?['une commande de produits','une récolte de fruits','un stock de sacs de farine','les bagages d’un groupe','un lot de colis']:
    ['un stock de céréales','une récolte agricole','un chargement de marchandises','des matériaux pour un chantier','un ensemble de palettes'];
  }else if(code==='CV04'||code==='CV13'){
   quantity='Durée';topics=['un enregistrement vidéo','le cumul de plusieurs trajets','une activité chronométrée','une préparation en cuisine','le fonctionnement d’un appareil'];
  }else{
   quantity='Aire';topics=value<0.01?['une pièce de papier','une étiquette','une petite plaque','un autocollant','une pièce de maquette']:
    value<50?['une pièce de tissu','un panneau à peindre','un revêtement à découper','une zone à recouvrir','une pièce de matériau']:
    value<10000?['un jardin','un terrain de sport','une cour','une parcelle','une zone à paver']:
    ['une réserve naturelle','une exploitation agricole','un parc','un quartier','un bois communal'];
  }
  return result(p,i,lines(`La mesure concerne ${topics[i]}.`,`${quantity} à convertir : ${fmt(v.n)} ${v.from}.`,`Exprime cette mesure en ${v.to}.`),p.labels,v.to);
 }
 function geometry(p,i){
  const unit=p.spec.unit||'m',line=p.spec.shape==='line',area=['GE02','GE04','GE06','GE08','GE09','GE12','GE13','GE18','GE19'].includes(p.code);
  const topics=line?(unit==='m'?['une guirlande le long de plusieurs murs','un câble suivant un trajet','un ruban pour baliser un passage','un tuyau suivant un tracé','un cordon de décoration']:['un fil de broderie','un ruban de couture','un fil électrique pour une maquette','un cordon pour une petite installation','un tracé à suivre au feutre']):
   area?(unit==='m'?['une terrasse à recouvrir de dalles','une parcelle où semer du gazon','un mur à peindre','un sol à recouvrir','une surface à protéger avec une bâche']:['une découpe de papier','une pièce de tissu à découper','un panneau à peindre','une étiquette adhésive','une pièce de carton pour une maquette']):
   unit==='m'?['la bordure d’un jardin','la clôture d’un enclos','un ruban pour baliser un terrain','une guirlande sur un contour','un câble le long d’un espace']:
   ['un ruban au bord d’une pièce de carton','un fil autour d’une pièce de tissu','un adhésif au bord d’une boîte','un joint autour d’une plaque','une ficelle suivant un patron'];
  if(p.spec.missing!==undefined){
   const total=line?p.spec.lengths.reduce((sum,n)=>sum+n,0):area?p.spec.w*p.spec.h:2*(p.spec.w+p.spec.h);
   return result(p,i,lines(`Le dessin représente ${topics[i]}.`,line?`Longueur du trajet ouvert : ${fmt(total)} ${unit}.`:`${area?'Aire':'Périmètre'} : ${fmt(total)} ${area?unit+'²':unit}.`,`Retrouve la longueur marquée « ? », en ${unit}.`),p.labels,unit);
  }
  return result(p,i,lines(`Le dessin représente ${topics[i]}.`,`Les longueurs sont indiquées en ${unit}.`,line?`Quelle longueur faut-il pour suivre le trajet ouvert, en ${unit} ?`:area?`Quelle aire faut-il prévoir, en ${unit}² ?`:`Quelle longueur faut-il pour faire le tour complet, en ${unit} ?`),p.labels,area?unit+'²':unit);
 }
 function contextualize(p,index=variantIndex(p)){
  const i=((index%count)+count)%count,f=p.family,{a,b}=p;
  if(p.kind==='algebra')return result(p,i,p.contexts[i]);
  if(p.kind==='conversion')return conversion(p,i);
  if(p.kind==='geometry')return geometry(p,i);
  if(p.kind==='equation')return equation(p,i);
  if(p.kind==='fraction')return fractional(p,i);
  if(f.startsWith('signed-'))return signed(p,i);
  if(p.kind==='percent'){
   const {amount,percent}=p.spec;
   const texts=[lines(`Un livre compte ${amount} pages.`,`Tu en as lu ${percent} %.`,'Combien de pages as-tu lues ?'),lines(`Un club compte ${amount} membres.`,`${percent} % participent à une sortie.`,'Combien de membres participent à cette sortie ?'),lines(`Une cuve contient ${amount} L d’eau.`,`On en utilise ${percent} %.`,'Combien de litres utilise-t-on ?'),lines(`Un trajet mesure ${amount} km.`,`On en a parcouru ${percent} %.`,'Combien de kilomètres a-t-on parcourus ?'),lines(`Une récolte pèse ${amount} kg.`,`On en vend ${percent} %.`,'Quelle masse a-t-on vendue, en kg ?')];
   return result(p,i,texts[i]);
  }
  if(p.kind==='discount'){
   const {amount,percent}=p.spec,items=['une veste','un sac à dos','un casque de vélo','une paire de chaussures','un jeu de société'];
   return result(p,i,lines(`On veut acheter ${items[i]} à ${amount} CHF.`,`Une réduction de ${percent} % est proposée.`,'Calcule la réduction en CHF et le prix final.'),p.labels);
  }
  if(p.kind==='parentheses'){
   const {a,b,c,op}=p.spec,[one,many,item,items,place]=packs[i];
   return result(p,i,lines(`${place}, on prépare ${named(a,one,many)}.`,`Au départ, chaque ${one} contient ${named(b,item,items)}.`,`On ${op==='+'?'ajoute':'retire'} ${named(c,item,items)} ${op==='+'?'dans':'de'} chaque ${one}.`,`Combien ${item==='agrafe'||item==='autocollant'?'d’':'de '}${items} y a-t-il en tout à la fin ?`));
  }
  if(p.kind==='exchange'){
   const q=measure(p,i,p.spec.left,p.spec.right,Esubtract(p));
   return result(p,i,q.statement,[`Réponse en ${q.unit}`],q.unit);
  }
  if(p.kind==='cascade')return result(p,i,collection(p,i,p.spec.left,p.spec.right,p.code==='DC16'));
  if(p.kind==='estimate'){
   const add=p.op==='+';
   const situations=[
    [add?`Un trajet passe par deux chemins de ${fmt(a)} m et ${fmt(b)} m.`:`Deux chemins vers le même lieu mesurent ${fmt(a)} m et ${fmt(b)} m.`,'distance','m'],
    [add?`Pour une sortie, le transport coûte ${fmt(a)} CHF et les entrées ${fmt(b)} CHF.`:`Deux sorties coûtent respectivement ${fmt(a)} CHF et ${fmt(b)} CHF.`,'somme','CHF'],
    [`Deux caisses de fruits pèsent ${fmt(a)} g et ${fmt(b)} g.`,'masse','g'],
    [`Deux livres comptent ${fmt(a)} pages et ${fmt(b)} pages.`,'quantité de pages','pages'],
    [`Deux équipes ont obtenu ${fmt(a)} points et ${fmt(b)} points.`,'quantité de points','points']
   ];
   const [intro,quantity,unit]=situations[i];
   return result(p,i,lines(intro,add?`Cherche la ${quantity} totale.`:'Cherche l’écart entre les deux valeurs.','Donne une estimation, puis calcule le résultat exact.'),p.labels,unit);
  }
  if(p.kind==='complement'){
   const texts=[lines(`Dans un jeu, il faut atteindre ${fmt(a)} points.`,`Tu as ${named(b,'point')}.`,'Combien de points te manquent ?'),lines(`Une boîte peut contenir ${named(a,'crayon')}.`,`On y a déjà rangé ${fmt(b)}.`,'Combien faut-il encore en ranger pour remplir la boîte ?'),lines(`Un album possède ${named(a,'emplacement')}.`,`${named(b,'emplacement')} ${b===1?'est déjà rempli':'sont déjà remplis'}.`,'Combien restent à remplir ?'),lines(`Pour une sortie, il faut ${named(a,'billet')}.`,`On en a déjà préparé ${fmt(b)}.`,'Combien faut-il encore en préparer ?'),lines(`Un défi consiste à réunir ${named(a,'carte')}.`,`Tu en possèdes ${fmt(b)}.`,'Combien de cartes te manquent ?')];
   return result(p,i,texts[i]);
  }
  if(f.startsWith('double-')){
   const [place,one,many]=collections[i];
   return result(p,i,lines(`${place}, on prépare ${named(a,one,many)} le matin.`,'On en prépare autant l’après-midi.','Combien en prépare-t-on en tout ?'));
  }
  if(f.startsWith('half-'))return result(p,i,divide(p,i,a,2,false));
  if(f==='decimal-times10'){
   const items=[['Un récipient contient','L','récipients'],['Un sac contient','kg','sacs'],['Une bande mesure','m','bandes'],['Un billet de tombola coûte','CHF','billets'],['Un trajet mesure','km','trajets']], [intro,unit,many]=items[i];
   return result(p,i,lines(`${intro} ${fmt(a)} ${unit}.`,`On compte ${fmt(b)} ${many} identiques.`,`Quelle est la quantité totale, en ${unit} ?`),[`Réponse en ${unit}`],unit);
  }
  if(['decimal-divide10','divide-power'].includes(f)){
   const texts=[['transmettre un fichier','Mo','partie','parties'],['découper un rouleau','m','morceau','morceaux'],['remplir des flacons','L','flacon','flacons'],['préparer des sachets de graines','kg','sachet','sachets'],['répartir une réserve de farine','kg','lot','lots']], [intro,unit,one,many]=texts[i];
   return result(p,i,lines(`Pour ${intro}, on dispose de ${fmt(a)} ${unit}.`,`On répartit ce total à parts égales entre ${named(b,one,many)}.`,`Quelle est la quantité de chaque partie, en ${unit} ?`),[`Réponse en ${unit}`],unit);
  }
  if(f.startsWith('decimal-')){
   const q=measure(p,i,a,b,p.op==='-');return result(p,i,q.statement,[`Réponse en ${q.unit}`],q.unit);
  }
  if(p.kind==='remainder')return result(p,i,divide(p,i,a,b,true),p.labels);
  if(p.op==='*')return result(p,i,multiply(p,i,a,b));
  if(p.op==='/')return result(p,i,divide(p,i,a,b,false));
  if(p.op==='+'||p.op==='-')return result(p,i,collection(p,i,a,b,p.op==='-'));
  throw Error('Aucun contexte prévu pour '+p.code);
 }
 function Esubtract(p){return ['DC12','DC14','CD06','CD08','CD10'].includes(p.code);}
 const api={contextualize,variantIndex,count};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else g.MentalProblems=api;
})(globalThis);
