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
 // Stage 1 uses naturally complete intransitive sentences; later stages add
 // an object before expanding the subject.
 const simple=['Lina chante.','Noé court.','Mila sourit.','Tom marche.','Inès danse.','Adam dort.','Zoé nage.','Sami arrive.'];
 make('G101',(s,l,i)=>{const text=l===1?simple[i]:l===2?s[0]+' '+s[3]+' '+s[4]+'.':s[2]+' '+s[3]+' '+s[4]+'.';return [text,text];});
 make('G201',(s,l,i)=>{if(l===1){const [subject,verb]=simple[i].slice(0,-1).split(' ');return [simple[i],subject+'|'+verb];}const gv=s[3]+' '+s[4];return [s[l-1]+' '+gv+'.',s[l-1]+'|'+gv];});
 make('G202',(s,l,i)=>{if(l===1){const [subject,verb]=simple[i].slice(0,-1).split(' ');return [simple[i],subject+'|'+verb];}const v=l===3?s[5]:s[3];return [s[l-1]+' '+v+' '+s[4]+'.',s[l-1]+'|'+v];});
 const infinitives=['chanter','dessiner','préparer','arroser','regarder','chercher','porter','découper'];
 make('G302',(s,l,i)=>{const v=l===3?s[5]:s[3];return [s[l-1]+' '+v+' '+s[4]+'.',v+'|'+infinitives[i]];});
 make('G102',(s,l,i)=>i%2?[['Sous la table','Dans le petit jardin','Pendant les longues vacances'][l-1]+' '+['de Lina','de Noé','de Mila','de Tom','de Zoé','de Sami','de mon voisin','de notre classe'][i],'incomplète']:[l===1?simple[i]:s[l-1]+' '+s[3]+' '+s[4]+'.','complète']);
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
 // Each entry pairs the pupil prompt with an exact model answer.
 g.GrammarExtensions={
  "G103": {
    "task": "Ajoute la majuscule et le signe final qui convient.",
    "items": [
      [
        "où est le bus",
        "Où est le bus ?"
      ],
      [
        "le train arrive",
        "Le train arrive."
      ],
      [
        "as-tu ton billet",
        "As-tu ton billet ?"
      ],
      [
        "la bibliothèque ferme à six heures",
        "La bibliothèque ferme à six heures."
      ],
      [
        "quand commence le match",
        "Quand commence le match ?"
      ],
      [
        "peux-tu m’aider",
        "Peux-tu m’aider ?"
      ],
      [
        "nous avons retrouvé la clé",
        "Nous avons retrouvé la clé."
      ],
      [
        "est-ce que le magasin est ouvert",
        "Est-ce que le magasin est ouvert ?"
      ]
    ]
  },
  "G203": {
    "task": "Remplace le sujet entre crochets par il, elle, ils ou elles.",
    "items": [
      [
        "[Le bus] démarre.",
        "il"
      ],
      [
        "[La porte] claque.",
        "elle"
      ],
      [
        "[Les filles] jouent.",
        "elles"
      ],
      [
        "[Les chiens] courent.",
        "ils"
      ],
      [
        "[La clé du garage] a disparu.",
        "elle"
      ],
      [
        "[Les vélos de Léa] sont rangés.",
        "ils"
      ],
      [
        "[Les grandes fenêtres du salon] restent ouvertes.",
        "elles"
      ],
      [
        "[Le bruit des voitures] me réveille.",
        "il"
      ]
    ]
  },
  "G303": {
    "task": "Donne la classe du mot entre crochets.",
    "items": [
      [
        "La soupe est [chaude].",
        "adjectif"
      ],
      [
        "[Nous] partons.",
        "pronom"
      ],
      [
        "Il vient [souvent].",
        "adverbe"
      ],
      [
        "Un [petit] détour suffit.",
        "adjectif"
      ],
      [
        "Ces billets, je [les] garde.",
        "pronom"
      ],
      [
        "Cette boîte est [très] lourde.",
        "adverbe"
      ],
      [
        "Les clés [perdues] sont ici.",
        "adjectif"
      ],
      [
        "[Elles] sont prêtes.",
        "pronom"
      ]
    ]
  },
  "G304": {
    "task": "Donne la classe du groupe entre crochets : GN, GV, GAdj ou GAdv.",
    "items": [
      [
        "[Le train] arrive.",
        "GN"
      ],
      [
        "Elle [ferme la porte].",
        "GV"
      ],
      [
        "Ce guide est [très pratique].",
        "GAdj"
      ],
      [
        "Il roule [assez lentement].",
        "GAdv"
      ],
      [
        "[Les petits commerces du quartier] ouvrent tôt.",
        "GN"
      ],
      [
        "Nous [avons rangé la salle].",
        "GV"
      ],
      [
        "Je suis [fier de toi].",
        "GAdj"
      ],
      [
        "Le bus arrive [bien trop tard].",
        "GAdv"
      ]
    ]
  },
  "G403": {
    "task": "Réécris la phrase en mettant le groupe entre crochets en relief avec « c’est… qui » ou « c’est… que ».",
    "items": [
      [
        "[Noé] ouvre la porte.",
        "C’est Noé qui ouvre la porte."
      ],
      [
        "Je prends [ce bus].",
        "C’est ce bus que je prends."
      ],
      [
        "[Lina] a appelé.",
        "C’est Lina qui a appelé."
      ],
      [
        "Nous cherchons [la clé].",
        "C’est la clé que nous cherchons."
      ],
      [
        "Nous partons [demain].",
        "C’est demain que nous partons."
      ],
      [
        "[Mon voisin] a réparé le vélo.",
        "C’est mon voisin qui a réparé le vélo."
      ],
      [
        "Le train s’arrête [ici].",
        "C’est ici que le train s’arrête."
      ],
      [
        "J’ai choisi [cette route].",
        "C’est cette route que j’ai choisie."
      ]
    ]
  },
  "G503": {
    "task": "Recopie le complément du nom indiqué entre crochets.",
    "items": [
      [
        "Le billet [de train] est valable.",
        "de train"
      ],
      [
        "La porte [du garage] est ouverte.",
        "du garage"
      ],
      [
        "Le livre [que tu lis] est passionnant.",
        "que tu lis"
      ],
      [
        "Le bus [qui passe ici] est en retard.",
        "qui passe ici"
      ],
      [
        "Le document [dont tu parles] est prêt.",
        "dont tu parles"
      ],
      [
        "La boîte [à outils] est sous la table.",
        "à outils"
      ],
      [
        "Le chemin [que nous prenons] est plus court.",
        "que nous prenons"
      ],
      [
        "Les voisins [qui ont déménagé] reviennent samedi.",
        "qui ont déménagé"
      ]
    ]
  },
  "G504": {
    "task": "Réécris la phrase en remplaçant le groupe entre crochets par un pronom.",
    "items": [
      [
        "Je prends [le train].",
        "Je le prends."
      ],
      [
        "Tu ranges [les livres].",
        "Tu les ranges."
      ],
      [
        "Elle ouvre [la fenêtre].",
        "Elle l’ouvre."
      ],
      [
        "Il parle [à sa sœur].",
        "Il lui parle."
      ],
      [
        "Nous écrivons [aux voisins].",
        "Nous leur écrivons."
      ],
      [
        "Je téléphone [à mon père].",
        "Je lui téléphone."
      ],
      [
        "Vous écoutez [le message].",
        "Vous l’écoutez."
      ],
      [
        "Elle répond [aux élèves].",
        "Elle leur répond."
      ]
    ]
  },
  "G505": {
    "task": "Indique la fonction de l’élément entre crochets : modificateur du verbe ou complément de phrase.",
    "items": [
      [
        "Il dort [peu].",
        "modificateur du verbe"
      ],
      [
        "[Ce matin], il pleut.",
        "complément de phrase"
      ],
      [
        "Elle travaille [beaucoup].",
        "modificateur du verbe"
      ],
      [
        "[Après le repas], nous sortirons.",
        "complément de phrase"
      ],
      [
        "Il a [presque] fini.",
        "modificateur du verbe"
      ],
      [
        "[Dans la cour], les élèves discutent.",
        "complément de phrase"
      ],
      [
        "Il a [trop] mangé.",
        "modificateur du verbe"
      ],
      [
        "[Avant la fermeture], nous ferons les courses.",
        "complément de phrase"
      ]
    ]
  },
  "G603": {
    "task": "Combine les deux phrases avec le mot ou le signe indiqué.",
    "items": [
      [
        "Il fait froid. Je ferme la fenêtre. [donc]",
        "Il fait froid, donc je ferme la fenêtre."
      ],
      [
        "Je lis. Ma sœur dessine. [et]",
        "Je lis et ma sœur dessine."
      ],
      [
        "Nous partirons. Le bus arrivera. [quand]",
        "Nous partirons quand le bus arrivera."
      ],
      [
        "Le feu passe au vert. Les voitures avancent. [virgule]",
        "Le feu passe au vert, les voitures avancent."
      ],
      [
        "Je pars tôt. Le trajet est long. [parce que]",
        "Je pars tôt parce que le trajet est long."
      ],
      [
        "Il neige. Nous jouerons dedans. [si en tête]",
        "S’il neige, nous jouerons dedans."
      ],
      [
        "Tu peux demander de l’aide. Tu peux réessayer seul. [ou]",
        "Tu peux demander de l’aide ou tu peux réessayer seul."
      ],
      [
        "Elle a réussi. Elle a persévéré. [parce que]",
        "Elle a réussi parce qu’elle a persévéré."
      ]
    ]
  },
  "G604": {
    "task": "Réécris la phrase avec la forme correcte indiquée par le contexte.",
    "items": [
      [
        "Les portes sont [ouvert].",
        "Les portes sont ouvertes."
      ],
      [
        "La salle est [rangé].",
        "La salle est rangée."
      ],
      [
        "Les enfants [joue] dehors.",
        "Les enfants jouent dehors."
      ],
      [
        "Ces [petit] lampes éclairent bien.",
        "Ces petites lampes éclairent bien."
      ],
      [
        "Le bruit des voitures me [réveillent].",
        "Le bruit des voitures me réveille."
      ],
      [
        "Les clés du garage [est] ici.",
        "Les clés du garage sont ici."
      ],
      [
        "Une boîte de vis [traînent] sur la table.",
        "Une boîte de vis traîne sur la table."
      ],
      [
        "Les fenêtres de cette maison restent [fermé].",
        "Les fenêtres de cette maison restent fermées."
      ]
    ]
  }
};
 Object.assign(g.GrammarExtensions,{
  "G506": {
    "task": "Indique la relation exprimée par le groupe entre crochets : cause, but ou conséquence.",
    "items": [
      [
        "Je rentre [parce que je suis fatigué].",
        "cause"
      ],
      [
        "Je prends un sac [pour porter mes courses].",
        "but"
      ],
      [
        "La route est fermée, [donc le bus change de trajet].",
        "conséquence"
      ],
      [
        "[Comme le magasin est fermé], nous reviendrons demain.",
        "cause"
      ],
      [
        "Je parle doucement [afin que le bébé puisse dormir].",
        "but"
      ],
      [
        "Le sol est gelé, [si bien que le chemin est glissant].",
        "conséquence"
      ],
      [
        "[Puisqu’il est tard], nous rentrons.",
        "cause"
      ],
      [
        "Affiche ton itinéraire [pour que chacun puisse le lire].",
        "but"
      ]
    ]
  },
  "G605": {
    "task": "Recopie le nom repris par le pronom relatif entre crochets.",
    "items": [
      [
        "Le bus [qui] arrive est plein.",
        "bus"
      ],
      [
        "Le livre [que] tu cherches est ici.",
        "livre"
      ],
      [
        "La voisine [qui] téléphone s’appelle Léa.",
        "voisine"
      ],
      [
        "Le dossier [dont] tu parles est prêt.",
        "dossier"
      ],
      [
        "La salle [où] nous travaillons est fermée.",
        "salle"
      ],
      [
        "Le coureur [qui] part tôt arrive avant les autres.",
        "coureur"
      ],
      [
        "Le métier [dont] je rêve demande de la patience.",
        "métier"
      ],
      [
        "Les idées [que] tu proposes sont utiles.",
        "idées"
      ]
    ]
  },
  "G606": {
    "task": "Classe le mot entre crochets : préposition, conjonction ou interjection.",
    "items": [
      [
        "Je pars [avec] toi.",
        "préposition"
      ],
      [
        "Il pleut [et] je rentre.",
        "conjonction"
      ],
      [
        "[Aïe], je me suis cogné !",
        "interjection"
      ],
      [
        "Je viens [sans] mon vélo.",
        "préposition"
      ],
      [
        "Nous partirons [quand] tu seras prêt.",
        "conjonction"
      ],
      [
        "[Oh], quelle bonne nouvelle !",
        "interjection"
      ],
      [
        "Regarde [sous] la table.",
        "préposition"
      ],
      [
        "Je reste [car] j’ai promis de t’aider.",
        "conjonction"
      ]
    ]
  },
  "G607": {
    "task": "Recopie le groupe infinitif qui occupe la fonction de sujet.",
    "items": [
      [
        "Lire détend.",
        "Lire"
      ],
      [
        "Courir fatigue.",
        "Courir"
      ],
      [
        "Demander de l’aide est utile.",
        "Demander de l’aide"
      ],
      [
        "Préparer son sac fait gagner du temps.",
        "Préparer son sac"
      ],
      [
        "Prendre le bus réduit les frais.",
        "Prendre le bus"
      ],
      [
        "Apprendre de ses erreurs aide à progresser.",
        "Apprendre de ses erreurs"
      ],
      [
        "Arriver à l’heure facilite le départ.",
        "Arriver à l’heure"
      ],
      [
        "Écouter jusqu’au bout évite les malentendus.",
        "Écouter jusqu’au bout"
      ]
    ]
  }
});
 // Focused banks precede the mixed classification activities.
 const lists={
  G305:['un sac [lourd]|lourd','une route [étroite]|étroite','un vélo [rapide]|rapide','un repas [chaud]|chaud','une porte [ouverte]|ouverte','un exercice [facile]|facile','une veste [bleue]|bleue','un magasin [fermé]|fermé','un message [urgent]|urgent','une grande [affiche]|grande','un trajet [court]|court','une question [importante]|importante','des chaussures [propres]|propres','un voisin [sympathique]|sympathique','un film [intéressant]|intéressant','une réponse [claire]|claire','un chien [calme]|calme','un outil [pratique]|pratique','une table [ronde]|ronde','une rue [sombre]|sombre'],
  G306:['[Elle] prend le train.|Elle','[Ils] attendent le bus.|Ils','[Nous] préparons le repas.|Nous','[Tu] ranges ton sac.|Tu','[Je] ferme la porte.|Je','[Vous] arrivez à midi.|Vous','[Il] écoute la radio.|Il','[Elles] cherchent les clés.|Elles','[On] commence maintenant.|On','[Nous] lisons ce message.|Nous','[Il] répare son vélo.|Il','[Elle] téléphone à sa sœur.|Elle','[Ils] cuisinent ensemble.|Ils','[Vous] traversez la rue.|Vous','[Tu] réponds à ton ami.|Tu','[Je] marche vers la gare.|Je','[Elles] terminent le match.|Elles','[On] revient ce soir.|On','[Nous] visitons le musée.|Nous','[Il] range ses affaires.|Il'],
  G307:['Il parle [doucement].|doucement','Elle marche [lentement].|lentement','Nous arrivons [demain].|demain','Le bus passe [souvent].|souvent','Tu réponds [calmement].|calmement','Elle travaille [beaucoup].|beaucoup','Ils jouent [dehors].|dehors','Je viendrai [bientôt].|bientôt','Le train arrive [tard].|tard','Il cherche [partout].|partout','Nous partons [ensemble].|ensemble','Elle court [vite].|vite','Il comprend [bien].|bien','Le magasin ouvre [tôt].|tôt','Elle répond [poliment].|poliment','Nous restons [ici].|ici','Il voyage [rarement].|rarement','Elle parle [fort].|fort','Ils arrivent [maintenant].|maintenant','Je vérifie [toujours].|toujours']
 };
 // The bracketed word is the target, so the task is identification, not a
 // multiple-choice classification. Remove accidental brackets from distractors.
 lists.G305[9]='une [grande] affiche|grande';
 for(const code of Object.keys(lists)){
   const noun={G305:'adjectif',G306:'pronom',G307:'adverbe'}[code];
   g.GrammarExtensions[code]={task:'Trouve et écris le '+noun+'.',items:lists[code].map(x=>{
     const [text,answer]=x.replace(/[\[\]]/g,'').split('|');
     return [code==='G305'?'Voici '+text+'.':text,answer];
   })};
 }
 const groups={
  G308:['le bus','une affiche','ton vélo','la grande salle','des chaussures','mon sac de sport','la porte du garage','un billet de train','les clés de Lina','une longue route','le dernier message','notre voisin','les fenêtres de la classe','une veste chaude','ce vieux pont','le livre de cuisine','la gare du village','un repas délicieux','des outils utiles','cette belle idée'],
  G309:['arrive à midi','prépare le repas','ferme la porte','lit un message','attend le bus','range son sac','répare le vélo','cherche les clés','écoute la radio','termine son travail','traverse la rue','ouvre la fenêtre','choisit un livre','lance le ballon','cuisine des légumes','appelle son ami','découvre le quartier','dessine un plan','organise une sortie','prend le train'],
  G310:['très utile','vraiment content','assez facile','très calme','particulièrement lourd','bien fermé','trop court','vraiment prêt','assez proche','très intéressant','vraiment simple','assez clair','très patient','bien ouvert','trop sombre','assez fort','très large','vraiment agréable','particulièrement rapide','très prudent'],
  G311:['très lentement','assez vite','trop tard','bien souvent','très doucement','assez tôt','trop loin','bien avant','très rarement','assez près','trop rapidement','bien mieux','très prudemment','assez régulièrement','trop fréquemment','bien volontiers','très calmement','assez discrètement','trop silencieusement','bien longtemps']
 };
 for(const [code,items] of Object.entries(groups)){
   const name={G308:'nominal',G309:'verbal',G310:'adjectival',G311:'adverbial'}[code];
   if(code==='G308')g.GrammarExtensions[code]={task:'Recopie le groupe nominal après le verbe.',items:items.map(x=>['Je regarde '+x+'.',x])};
   else if(code==='G309')g.GrammarExtensions[code]={task:'Recopie le groupe verbal.',items:items.map(x=>['Lina '+x+'.',x])};
   else if(code==='G310')g.GrammarExtensions[code]={task:'Recopie le groupe adjectival qui suit le verbe.',items:items.map(x=>['Il reste '+x+'.',x])};
   else g.GrammarExtensions[code]={task:'Recopie le groupe adverbial qui suit le verbe.',items:items.map(x=>['Il marche '+x+'.',x])};
 }
 // Additional teacher-authored examples keep the words and model answers paired.
 const extra={
 G103:['le concert commence demain|Le concert commence demain.','pourquoi le bus est-il en retard|Pourquoi le bus est-il en retard ?','nous avons fermé la fenêtre|Nous avons fermé la fenêtre.','où se trouve la gare|Où se trouve la gare ?','le magasin ouvre à neuf heures|Le magasin ouvre à neuf heures.','as-tu retrouvé tes clés|As-tu retrouvé tes clés ?','mon stage commence lundi|Mon stage commence lundi.','qui a envoyé ce message|Qui a envoyé ce message ?','le repas est prêt|Le repas est prêt.','quand part le dernier train|Quand part le dernier train ?','je prépare mon sac pour demain|Je prépare mon sac pour demain.','peux-tu répéter la consigne|Peux-tu répéter la consigne ?'],
 G203:['[La voisine] téléphone.|elle','[Les élèves] dessinent.|ils','[Les filles] patientent.|elles','[Le chauffeur] attend.|il','[La lumière] s’éteint.|elle','[Les chiens] aboient.|ils','[Les fenêtres] restent ouvertes.|elles','[Le vélo] roule bien.|il','[La classe] arrive.|elle','[Les garçons] s’entraînent.|ils','[Les affiches] sont prêtes.|elles','[Le train] freine.|il'],
 G303:['Le ciel est [gris].|adjectif','[Ils] rangent la salle.|pronom','Elle arrive [tôt].|adverbe','Un [long] trajet commence.|adjectif','[Vous] écoutez la consigne.|pronom','Il roule [prudemment].|adverbe','La porte reste [fermée].|adjectif','[Elles] préparent le repas.|pronom','Tu réponds [calmement].|adverbe','Un message [urgent] arrive.|adjectif','[Nous] cherchons un chemin.|pronom','Elle travaille [souvent].|adverbe'],
 G304:['[Le repas] est prêt.|GN','Lina [range son sac].|GV','Il est [très calme].|GAdj','Elle marche [assez vite].|GAdv','[La clé du garage] a disparu.|GN','Le bus [arrive à midi].|GV','La route est [trop longue].|GAdj','Il part [bien trop tôt].|GAdv','[Une grande affiche] tombe.|GN','Nous [lisons le message].|GV','La salle est [vraiment claire].|GAdj','Elle avance [très lentement].|GAdv'],
 G403:['[Lina] ferme la porte.|C’est Lina qui ferme la porte.','Je cherche [mon sac].|C’est mon sac que je cherche.','[Noé] prépare le repas.|C’est Noé qui prépare le repas.','Nous choisissons [ce trajet].|C’est ce trajet que nous choisissons.','[Mon frère] arrive demain.|C’est mon frère qui arrive demain.','Elle préfère [le train].|C’est le train qu’elle préfère.','[Les élèves] rangent la classe.|Ce sont les élèves qui rangent la classe.','Tu attends [le bus].|C’est le bus que tu attends.','[La pluie] ferme le sentier.|C’est la pluie qui ferme le sentier.','Nous visitons [le musée].|C’est le musée que nous visitons.','[Ma sœur] ouvre la fenêtre.|C’est ma sœur qui ouvre la fenêtre.','Vous prenez [ce chemin].|C’est ce chemin que vous prenez.'],
 G503:['La clé [du local] est ici.|du local','Le sac [de sport] est lourd.|de sport','Le train [qui arrive] est plein.|qui arrive','La recette [que tu suis] est simple.|que tu suis','Le voisin [dont je parle] arrive.|dont je parle','Le cahier [de maths] est ouvert.|de maths','La porte [du salon] grince.|du salon','La veste [que je porte] est chaude.|que je porte','La fille [qui court] sourit.|qui court','Le sujet [dont nous discutons] est important.|dont nous discutons','Le ticket [de bus] est valable.|de bus','La route [qui monte] est fermée.|qui monte'],
 G504:['Je ferme [la porte].|Je la ferme.','Elle porte [le sac].|Elle le porte.','Il range [les livres].|Il les range.','Nous regardons [le film].|Nous le regardons.','Tu ouvres [la porte].|Tu l’ouvres.','Je parle [à Lina].|Je lui parle.','Il répond [aux enfants].|Il leur répond.','Elle téléphone [à sa mère].|Elle lui téléphone.','Vous prenez [le bus].|Vous le prenez.','Je cherche [les clés].|Je les cherche.','Nous écoutons [la radio].|Nous l’écoutons.','Tu écris [à tes amis].|Tu leur écris.'],
 G505:['Elle dort [peu].|modificateur du verbe','[Ce soir], elle part.|complément de phrase','Il travaille [beaucoup].|modificateur du verbe','[Demain], nous cuisinons.|complément de phrase','Elle a [presque] fini.|modificateur du verbe','[Au jardin], il lit.|complément de phrase','Il a [trop] mangé.|modificateur du verbe','[Après le repas], je pars.|complément de phrase','Elle parle [peu].|modificateur du verbe','[En hiver], la route ferme.|complément de phrase','Il a [déjà] terminé.|modificateur du verbe','[À midi], le bus arrive.|complément de phrase'],
 G506:['Je reste [parce que je suis malade].|cause','Je pars tôt [pour arriver à l’heure].|but','Il pleut, [donc je prends mon parapluie].|conséquence','[Comme le bus tarde], je marche.|cause','Je note l’adresse [pour la retrouver].|but','La route est fermée, [donc nous faisons un détour].|conséquence','[Puisque tu es là], nous commençons.|cause','Je ferme la porte [pour éviter le bruit].|but','Le train est annulé, [donc je prends le bus].|conséquence','Je souris [parce que je suis content].|cause','Je révise [pour mieux comprendre].|but','Il neige, [donc le sentier est fermé].|conséquence'],
 G603:['Il pleut. Je reste ici. [donc]|Il pleut, donc je reste ici.','Je lis. Tu dessines. [et]|Je lis et tu dessines.','Je pars. Le bus arrive. [quand]|Je pars quand le bus arrive.','La porte claque. Le chien aboie. [virgule]|La porte claque, le chien aboie.','Je cours. Je suis en retard. [parce que]|Je cours parce que je suis en retard.','Elle cuisine. Il met la table. [et]|Elle cuisine et il met la table.','Je rentre. La pluie commence. [quand]|Je rentre quand la pluie commence.','Le soleil brille. Nous sortons. [donc]|Le soleil brille, donc nous sortons.','Le jour se lève. Les oiseaux chantent. [virgule]|Le jour se lève, les oiseaux chantent.','Je me repose. Je suis fatigué. [parce que]|Je me repose parce que je suis fatigué.','Tu viens. Je pars. [ou]|Tu viens ou je pars.','Elle sourit. Elle est contente. [parce que]|Elle sourit parce qu’elle est contente.'],
 G604:['Les portes sont [fermé].|Les portes sont fermées.','La fenêtre est [ouvert].|La fenêtre est ouverte.','Les élèves [travaille] ici.|Les élèves travaillent ici.','Les sacs sont [lourd].|Les sacs sont lourds.','La boîte reste [fermé].|La boîte reste fermée.','Les enfants [arrive] demain.|Les enfants arrivent demain.','Les lampes sont [allumé].|Les lampes sont allumées.','Le garçon [écoutent] la radio.|Le garçon écoute la radio.','Les routes restent [glissant].|Les routes restent glissantes.','La clé [sont] sur la table.|La clé est sur la table.','Les chiens [court] au parc.|Les chiens courent au parc.','Les fenêtres sont [propre].|Les fenêtres sont propres.'],
 G605:['Le vélo [qui] roule est bleu.|vélo','La lettre [que] tu lis est courte.|lettre','Le film [dont] tu parles commence.|film','La maison [où] je vis est ancienne.|maison','Le bus [qui] passe est plein.|bus','Les amis [que] je vois arrivent.|amis','Le livre [dont] il parle est ici.|livre','La salle [où] nous entrons est grande.|salle','La personne [qui] attend sourit.|personne','Le sac [que] tu portes est lourd.|sac','Le voyage [dont] elle rêve commence.|voyage','Le parc [où] nous jouons est ouvert.|parc'],
 G606:['Je pars [avec] lui.|préposition','Il entre [et] elle sort.|conjonction','[Ouf], nous sommes arrivés !|interjection','Le sac est [sous] la table.|préposition','Elle rit [car] il plaisante.|conjonction','[Aïe], je me suis cogné !|interjection','Je marche [vers] la gare.|préposition','Tu viens [ou] tu restes ?|conjonction','[Bravo], tu as réussi !|interjection','Il part [sans] son sac.|préposition','Je lirai [quand] je rentrerai.|conjonction','[Oh], quelle surprise !|interjection'],
 G607:['Marcher détend.|Marcher','Dormir repose.|Dormir','Lire aide à apprendre.|Lire','Parler calmement aide à se comprendre.|Parler calmement','Préparer son sac évite les oublis.|Préparer son sac','Demander son chemin est utile.|Demander son chemin','Écouter les autres aide à collaborer.|Écouter les autres','Prendre le bus réduit les frais.|Prendre le bus','Chercher une solution demande du temps.|Chercher une solution','Partager le matériel facilite le travail.|Partager le matériel','Manger ensemble crée des occasions de discuter.|Manger ensemble','Vérifier son trajet évite les surprises.|Vérifier son trajet']
 };
 for(const [code,rows] of Object.entries(extra))g.GrammarExtensions[code].items.push(...rows.map(row=>row.split('|')));
 // Remove accidental duplicate prompts, then provide an additional distinct item.
 const replacements={
   G505:['[Après la séance], nous rentrerons.','complément de phrase'],
   G606:['Le colis est [devant] la porte.','préposition'],
   G607:['Ranger son matériel facilite le travail.','Ranger son matériel']
 };
 for(const [code,replacement] of Object.entries(replacements)){
   const seen=new Set();
   g.GrammarExtensions[code].items=g.GrammarExtensions[code].items.filter(item=>{
     if(seen.has(item[0]))return false;
     seen.add(item[0]);return true;
   });
   g.GrammarExtensions[code].items.push(replacement);
 }
})(globalThis);
