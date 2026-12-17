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
})(globalThis);
