/* Repères pédagogiques proposés (niveau d'entrée conseillé, non équivalence officielle PER).
 * IDs stables : Q = question, A = activité ouverte, V = validation. */
(function(root){
 const bands={
  figures:{Q:[[1,2,3,5,7,8,9,10,11,18,19,20],[4,6,12,13,14,16,21,23,24,25]],A:[[1,2,3,4,5,9,17,20,21],[6,7,8,11,12,13,14,15,16,18,19,23,24,27]],V:[[],[1,2]]},
  'droites-angles':{Q:[[1,2,3,7,13,14,15,16,19,24,25],[4,5,6,8,9,10,11,12,17,18,20,21,23]],A:[[1,2,3,5,6,11,12,13,14,16,24,25],[4,7,8,9,10,15,17,18,19,20,21,22,23,27,29]],V:[[],[1,2]]},
  constructions:{Q:[[1,2,3,4,5,6,7,8,9,11,13,17,19,20,21,24],[10,12,14,18,22,23,25]],A:[[1,2,3,4,5,6,8,9,10,11,13,14,16,17,20,21,22,28],[7,15,18,19,24,25,26,27,29]],V:[[3],[1,2]]},
  solides:{Q:[[1,2,3,4,5,6,8,9,10,11,13,16,17,19,20,21,22,23],[7,12,14,15,18,24,25]],A:[[1,2,3,4,5,6,7,9,10,11,15,17,19,20,22,23,24,25],[8,12,13,14,16,18,21,26,27,28,29]],V:[[],[2,3]]},
  representations:{Q:[[1,2,3,4,6,7,8,10,11,12,13,19,25],[5,9,14,15,16,18,20,21,22,23,24]],A:[[1,3,4,5,8,9,11,20,21,22],[2,6,7,12,13,14,15,16,17,18,23,25,26,27,28,29]],V:[[],[1,3]]},
  transformations:{Q:[[1,5,8,12,17,18,24],[2,3,4,6,7,9,10,13,14,15,16,19,22,25]],A:[[1,2,3,5,6,7,13,22,24],[4,9,10,11,12,14,15,16,17,18,20,21,25,26,29]],V:[[],[1,3]]},
  reperage:{Q:[[3,4,5,6,7,8,10,21,22,23],[1,2,9,11,12,13,14,15,16,17,18,19,20,24,25]],A:[[1,2,3,5,6,9,10,12,14,20,21,23,25,29],[4,7,8,11,13,15,16,17,18,19,22,24,26,27]],V:[[],[1,2]]},
  defis:{Q:[[1,2,3,6,7,8,9,12,13,16,17,22,24,25],[4,10,15,18,19,20,21,23]],A:[[3,4,5,7,8,9,10,12,13,15,16,22,25,29],[1,2,6,11,17,18,19,21,23,24,26]],V:[[],[3]]}
 };
 // Sixième : validation de gestes et repères fondamentaux, ajoutée sans déplacer les IDs précédents.
 const foundation={
 figures:[['Dessine un triangle, un rectangle et un cercle. Marque les sommets des deux polygones.','Reconnaissance correcte ; 3 et 4 sommets ; aucun sommet du cercle.',['FP01','FP02'],true],['Dessine un carré tourné et un carré non tourné. Contrôle leurs angles droits à l’équerre.','Deux carrés, quatre côtés égaux et quatre angles droits chacun.',['FP01','FP05','PG03'],true]],
 'droites-angles':[['Trace deux segments distincts de 4 et 6 cm. Indique leurs extrémités.','Longueurs exactes à la tolérance fixée, deux extrémités par segment.',['FP02','PG03'],true],['Trace une droite, une parallèle et une perpendiculaire à cette droite. Code l’angle droit.','Deux directions bien distinguées ; vérification à l’équerre.',['FP05','FP09','PG03'],true]],
 constructions:[['Construis un rectangle de 5 cm sur 2 cm et code les angles droits.','Mesures et quatre angles droits vérifiés.',['FP10','PG03'],true],['Trace un cercle de centre O et de rayon 4 cm. Indique un rayon.','Ouverture 4 cm ; segment du centre au cercle.',['FP12','PG03'],true]],
 solides:[['Observe un cube. Nomme et compte ses faces, ses arêtes et ses sommets.','6 faces, 12 arêtes, 8 sommets, éléments cachés compris.',['SO01','SO02']],['Avec des objets réels, montre un cube et un pavé droit qui n’est pas un cube. Donne une différence.','Cube : six carrés ; pavé non cubique : au moins une face non carrée.',['SO01','SO02','PG06']]],
 representations:[['Place deux cubes côte à côte. Dessine la vue de dessus et la vue de face en précisant ton orientation.','Dessus : deux carrés côte à côte ; face : deux carrés si regard perpendiculaire à leur ligne, un carré depuis une extrémité.',['SO05','SO08'],true],['Observe une boîte. Fais un croquis qui montre sa profondeur et indique une arête visible.','Volume identifiable, une arête correctement indiquée.',['FP17','SO08'],true]],
 transformations:[['Sur quadrillage, dessine un motif en L. Translate-le de trois carreaux vers la droite.','Même taille et orientation, tous les sommets décalés de trois carreaux.',['TR03','TR08'],true],['Plie une feuille en deux. Dessine une moitié de figure et réalise l’autre moitié par symétrie.','Les deux moitiés se superposent au pliage ; axe identifié.',['TR02','TR04'],true]],
 reperage:[['Trace une grille de 4 colonnes et 4 lignes. Numérote-les. Marque ligne 3, colonne 2.','Croix exactement à la case ligne 3 et colonne 2.',['RP03','RP07'],true],['Décris le trajet entre deux objets de la classe avec trois indications vérifiables.','Départ, arrivée, orientation et indications compréhensibles.',['RP01','RP02','PG06']]],
 defis:[['Réunis deux carrés identiques par un côté entier. Dessine le résultat, nomme-le et explique.','Rectangle de longueur double de sa largeur ; côté commun intérieur.',['FP03','FP08','PG06'],true],['Un camarade affirme qu’un carré incliné n’est plus un carré. Vérifie et explique.','Même quatre côtés égaux et quatre angles droits, même figure quelle que soit l’orientation.',['FP01','FP08','PG05','PG06'],true]]
 };
 function install(themes,extras){
  for(const t of themes){
   const e=extras[t.id], v=e.validation;
   if(v.some(x=>x.foundation))continue;
   for(const [prompt,guidance,skills,sketch] of foundation[t.id])v.push({prompt,guidance,skills,sketch:!!sketch,foundation:true});
   if(t.id==='constructions') v.push({prompt:'Construis un triangle de côtés 3, 5 et 6 cm. Explique pourquoi ce triangle est constructible.',guidance:'Les trois longueurs sont correctes ; 3+5>6 ; traces de construction au compas.',skills:['PG03','PG05','PG07'],sketch:true,extension:true});
   if(t.id==='solides') e.practice.push(
    {prompt:'Compare un prisme droit à base hexagonale et un prisme droit à base triangulaire. Calcule le nombre de faces, d’arêtes et de sommets de chacun.',guidance:'Hexagonal : 8 faces, 18 arêtes, 12 sommets ; triangulaire : 5 faces, 9 arêtes, 6 sommets.',skills:['SO09','SO02','PG06'],extension:true},
    {prompt:'Une pyramide à base pentagonale et un prisme droit à base pentagonale : fais un croquis puis compare les éléments.',guidance:'Pyramide : 6 faces, 10 arêtes, 6 sommets ; prisme : 7 faces, 15 arêtes, 10 sommets.',skills:['SO01','SO09','SO02','FP17'],sketch:true,extension:true},
    {prompt:'Un solide possède 10 sommets et exactement deux faces pentagonales parallèles. Propose une construction et justifie.',guidance:'Prisme à base pentagonale ; deux bases de 5 sommets reliées par 5 arêtes ; exemple droit accepté.',skills:['SO03','SO09','PG06'],sketch:true,extension:true});
   if(t.id==='reperage')e.practice.push(
    {prompt:'Dans un repère spatial, A(1;2;3) et B(4;2;3). Que change-t-il entre A et B ? Donne le déplacement selon les trois axes.',guidance:'(+3;0;0), uniquement l’abscisse.',skills:['RP07','PG06'],extension:true},
    {prompt:'Le cube-unité a un sommet O(0;0;0). Donne les sept autres sommets, en supposant que ses arêtes suivent les axes positifs.',guidance:'(1;0;0), (0;1;0), (0;0;1), (1;1;0), (1;0;1), (0;1;1), (1;1;1).',skills:['RP07','SO02'],sketch:true,extension:true},
    {prompt:'Dessine trois axes x, y et z issus de O. Place P(2;1;2) en indiquant chacune des projections parallèles aux axes.',guidance:'Deux unités sur x, une sur y, deux sur z ; projections parallèles et repères cohérents.',skills:['RP07','PG02'],sketch:true,extension:true},
    {prompt:'Deux points P(2;−1;4) et Q(2;−1;0) représentent deux étages au-dessus du même point du plan. Compare leurs positions.',guidance:'Même abscisse/ordonnée, hauteurs séparées de quatre unités ; Q dans le plan z=0.',skills:['RP07','PG06'],extension:true});
   if(t.id==='representations')e.practice.push(
    {prompt:'Dessine un développement de prisme droit de hauteur 5 cm, dont les bases sont des rectangles de 2 × 3 cm. Vérifie par pliage.',guidance:'Deux bases 2×3 ; deux rectangles 2×5 et deux 3×5 ; fermeture sans recouvrement.',skills:['SO07','SO10','PG05'],sketch:true,extension:true},
    {prompt:'Dessine deux assemblages non identiques de cubes présentant une vue de face carrée de deux cubes sur deux. Explique pourquoi la face seule ne suffit pas.',guidance:'Exemple : quatre cubes en face avant ; ajouter un cube derrière sans modifier la silhouette avant. Comparer les autres vues.',skills:['SO05','SO08','PG06'],sketch:true,extension:true});
   if(t.id==='solides') v.push({prompt:'Construis un prisme droit à base quadrangulaire avec des bâtonnets. Explique le nombre de sommets et d’arêtes.',guidance:'8 sommets et 12 arêtes ; deux quadrilatères superposables reliés par quatre arêtes.',skills:['SO02','SO03','SO09','PG06'],sketch:true,extension:true});
   for(const item of e.supplements||[])(item.validation?v:e.practice).push(item);
  }
 }
 const labels={'6':'6H','78':'7–8H','9':'9H'};
 function get(id,type,index,item){
  if(item?.band)return item.band;
  if(item?.foundation)return '6';
  if(item?.extension)return '9';
  const [first,middle]=bands[id][type];
  return first.includes(index+1)?'6':middle.includes(index+1)?'78':'9';
 }
 function rows(t,e){
  const result=[];
  for(const [kind,items] of [['Q',t.questions],['A',t.tasks.concat(e.practice)],['V',e.validation]])items.forEach((item,index)=>result.push({kind,index,id:kind+String(index+1).padStart(2,'0'),item,band:get(t.id,kind,index,item)}));
  return result;
 }
 const api={bands,labels,get,install,rows};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.EspaceLevels=api;
})(typeof window!=='undefined'?window:globalThis);
