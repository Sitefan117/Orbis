/* Shared, aligned sentence/answer banks. Each stage offers distinct contexts.
   Practice and validation draw without replacement from the same stage. */
(function(g){
 'use strict';
 const subjects=[
  ['Lina','La jeune musicienne','La jeune musicienne du village','chante','une chanson','a chanté'],
  ['Noé','Le petit garçon','Le petit garçon de notre quartier','dessine','un bateau','a dessiné'],
  ['Mila','La nouvelle élève','La nouvelle élève de notre classe','prépare','une affiche','a préparé'],
  ['Tom','Le jeune jardinier','Le jeune jardinier de la commune','arrose','les fleurs','a arrosé'],
  ['Inès','La petite fille','La petite fille de mes voisins','regarde','les étoiles','a regardé'],
  ['Adam','Le jeune lecteur','Le jeune lecteur de la bibliothèque','cherche','un livre','a cherché'],
  ['Zoé','La jeune sportive','La jeune sportive de notre équipe','porte','son sac','a porté'],
  ['Sami','Le nouveau cuisinier','Le nouveau cuisinier de la cantine','découpe','une carotte','a découpé']
 ];
 const data={},make=(code,fn)=>data[code]=[1,2,3].map(l=>subjects.map((s,i)=>fn(s,l,i)));
 make('G101',(s,l)=>{const text=s[l-1]+' '+s[3]+(l>1?' '+s[4]:'')+'.';return [text,text];});
 make('G201',(s,l)=>{const gv=s[3]+(l>1?' '+s[4]:'');return [s[l-1]+' '+gv+'.',s[l-1]+'|'+gv];});
 make('G202',(s,l)=>{const v=l===3?s[5]:s[3];return [s[l-1]+' '+v+(l>1?' '+s[4]:'')+'.',s[l-1]+'|'+v];});
 make('G302',(s,l)=>{const v=l===3?s[5]:s[3];return [s[l-1]+' '+v+' '+s[4]+'.',v];});
 make('G102',(s,l,i)=>i%2?[['Sous la table','Dans le petit jardin','Pendant les longues vacances de printemps'][l-1]+' '+['de Lina','de Noé','de Mila','de Tom','de Zoé','de Sami','de mon voisin','de notre classe'][i],'incomplète']:[s[l-1]+' '+s[3]+(l>1?' '+s[4]:'')+'.','complète']);
 data.G301=[['le vélo|le|vélo','une lampe|une|lampe','des chaussures|des|chaussures','mon cahier|mon|cahier','cette forêt|cette|forêt','ton ballon|ton|ballon','la fenêtre|la|fenêtre','nos voisins|nos|voisins'],['le vieux vélo|le|vélo','une petite lampe|une|lampe','des chaussures rouges|des|chaussures','mon grand cahier|mon|cahier','cette forêt sombre|cette|forêt','ton nouveau ballon|ton|ballon','la fenêtre ouverte|la|fenêtre','nos jeunes voisins|nos|voisins'],['le vieux vélo de mon frère|le|vélo','une petite lampe de poche|une|lampe','des chaussures rouges de randonnée|des|chaussures','mon grand cahier de français|mon|cahier','cette forêt sombre de montagne|cette|forêt','ton nouveau ballon de basket|ton|ballon','la fenêtre ouverte du salon|la|fenêtre','nos jeunes voisins du troisième étage|nos|voisins']].map(rows=>rows.map(r=>{const [text,d,n]=r.split('|');return [text,d+'|'+n];}));
 make('G401',(s,l,i)=>{const text=s[l-1]+' '+s[3]+' '+s[4];const types=[['déclarative','interrogative','impérative','exclamative'],['interrogative','exclamative','déclarative','impérative'],['impérative','déclarative','exclamative','interrogative']];const type=types[l-1][i%4];return [type==='interrogative'?'Est-ce que '+(l>1?text[0].toLowerCase()+text.slice(1):text)+' ?':type==='impérative'?['Ferme la porte.','Range ton cahier.','Écoute cette chanson.','Prépare ton sac.','Regarde le ciel.','Cherche ton livre.','Porte ce panier.','Découpe cette feuille.'][i].replace('.',l>1?' avec soin !':'.'):type==='exclamative'?['Quelle belle chanson !','Quel magnifique bateau !','Comme cette affiche est réussie !','Que ces fleurs sont belles !','Quel beau ciel étoilé !','Quelle histoire passionnante !','Quelle course incroyable !','Quel délicieux repas !'][i]:text+'.',type];});
 make('G402',(s,l,i)=>{const neg=i%2===1,v=s[3];const sentence=neg?s[l-1]+(/^[aeiouyàâéèêëîïôùûü]/i.test(v)?" n’":' ne ')+v+' '+(l===1?'pas':l===2?'jamais':'plus')+' '+s[4]+'.':s[l-1]+' '+v+' '+s[4]+'.';return [sentence,neg?'négative':'affirmative'];});
 const times=['demain','ce matin','lundi','après le repas','avant la récréation','pendant les vacances','chaque mercredi','en hiver'];
 const places=['dans le jardin','près de la rivière','à la bibliothèque','sous le préau','devant la maison','au parc','dans la salle','sur la terrasse'];
 const manners=['calmement','avec soin','en silence','avec attention','tranquillement','sans bruit','avec patience','doucement'];
 make('G501',(s,l,i)=>{const value=['temps','lieu','manière'][(i+l-1)%3],cp=(value==='temps'?times:value==='lieu'?places:manners)[i];return [s[l-1]+' '+s[3]+' '+s[4]+' ['+cp+'].',value];});
 make('G502',(s,l,i)=>l===3&&i%2? [s[2]+' semble '+['heureuse','fatigué','contente','calme','attentive','surpris','prête','satisfait'][i]+'.','attribut']:[s[l-1]+' '+s[3]+' '+s[4]+'.',s[4]]);
 data.G601=[
  [['La pluie tombe.','D,N,V'],['Le chien dort.','D,N,V'],['Un oiseau chante.','D,N,V'],['Les enfants jouent.','D,N,V'],['Une étoile brille.','D,N,V'],['Mon frère arrive.','D,N,V'],['Ce train ralentit.','D,N,V'],['Des feuilles tombent.','D,N,V']],
  [['Nous visitons le musée.','Pro,V,D,N'],['Elle prépare une soupe.','Pro,V,D,N'],['Ils regardent les étoiles.','Pro,V,D,N'],['Tu ranges ton bureau.','Pro,V,D,N'],['Vous écoutez cette chanson.','Pro,V,D,N'],['Il porte un panier.','Pro,V,D,N'],['Je ferme la fenêtre.','Pro,V,D,N'],['Elles dessinent des fleurs.','Pro,V,D,N']],
  [['Le petit renard avance rapidement.','D,Adj,N,V,Adv'],['La jeune fille chante doucement.','D,Adj,N,V,Adv'],['Un vieux monsieur marche lentement.','D,Adj,N,V,Adv'],['Les nouveaux élèves travaillent calmement.','D,Adj,N,V,Adv'],['Une grande voiture roule prudemment.','D,Adj,N,V,Adv'],['Mon jeune cousin parle souvent.','D,Adj,N,V,Adv'],['Ce joli bateau flotte tranquillement.','D,Adj,N,V,Adv'],['Des petites graines poussent vite.','D,Adj,N,V,Adv']]
 ];
 const clauses=[['Le vent souffle','la porte claque'],['La pluie tombe','nous restons dedans'],['Le soleil se couche','les lampes s’allument'],['Le bus arrive','les élèves se lèvent'],['Le repas est prêt','les enfants viennent'],['Le téléphone sonne','mon frère répond'],['La cloche retentit','la cour se vide'],['La nuit tombe','les étoiles brillent']];
 data.G602=[1,2,3].map(l=>clauses.map(([a,b])=>l===1?[a+', '+b+'.','juxtaposition']:l===2?[a+' et '+b+'.','coordination']:[a+' pendant que '+b+'.','subordination']));
 g.GrammarQuestions=data;
})(globalThis);
