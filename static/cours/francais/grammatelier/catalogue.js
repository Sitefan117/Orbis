// Codes stables pour les liens, les anciens dossiers et les bilans Orbis.
// Les prérequis guident le choix. Ils ne bloquent jamais la sélection.
(function(g) {
  'use strict';
  const chapters = [
    ['G1','De l’oral à l’écrit'], ['G2','La phrase simple'],
    ['G3','Les mots et les groupes'], ['G4','Les types et les formes'],
    ['G5','Les fonctions et le sens'], ['G6','Relier et analyser'],
    ['plus','Pour aller plus loin · hors dossier 1H–8H']
  ].map(([prefix,title])=>({prefix,title}));
  const skills = [];
  function skill(code,grades,prerequisite,title,objective,method1,example1,method2,example2,manipulation,parts,extra=false){
    skills.push({code,chapter:extra?'plus':code.slice(0,2),grades,prerequisite:prerequisite||'—',
      title,objective,method1,example1,method2,example2,manipulation,parts,extra,family:code});
  }
  skill('G101','1H–2H','','Construire une phrase à l’oral',
    'Je dis une phrase qui raconte quelque chose.','Écoute. De qui parle-t-on ?','Mila sourit.',
    'Que fait Mila ? Que prépare-t-elle ?','Mila prépare le goûter.',
    'L’adulte lit les morceaux. Remets-les en ordre à voix haute. L’adulte peut redire la phrase avec toi.',
    'Qui ?|Mila;Que fait-elle ?|prépare;Quoi ?|le goûter.');
  skill('G102','3H–4H','G101','Reconnaître une phrase verbale complète',
    'Je vérifie si la phrase peut se comprendre toute seule.','Cherche le verbe conjugué et son sujet.','Le dernier bus arrive.',
    'Manque-t-il quelque chose pour comprendre ?','Le dernier bus… → Le dernier bus arrive.',
    'Complète « Ma sœur range… ». Dis ce qu’elle range. Puis essaie « Ma sœur rit. ».','Sujet|Le dernier bus;Groupe verbal|arrive.');
  skill('G103','3H–4H','G102','Ponctuer la phrase',
    'Je marque le début et la fin de la phrase.','Je commence par une majuscule.','le bus arrive → Le bus arrive.',
    'Est-ce que je pose une question ?','où vas-tu → Où vas-tu ?',
    'Dis une information, puis pose une question à ton voisin. Pour ces exercices, choisis le point ou le point d’interrogation.','Début|Où;Suite|vas-tu;Fin|?');
  skill('G201','3H–4H','G102','Repérer le sujet et le groupe verbal',
    'Je sépare la phrase en deux groupes.','De qui ou de quoi parle-t-on ?','La sonnette du vélo retentit.',
    'Que dit-on de ce sujet ?','La sonnette du vélo → Elle retentit.',
    'Place une main sous le sujet et l’autre sous le groupe verbal. Remplace le sujet par un pronom.','Sujet|La sonnette du vélo;Groupe verbal|retentit.');
  skill('G202','3H–4H','G201','Identifier le sujet et le verbe',
    'Je trouve le sujet entier et le verbe conjugué.','Change le temps de la phrase.','Le train arrive. → Le train arrivait.',
    'Qui est-ce qui arrive ? Change le nombre du sujet.','Le train arrive. → Les trains arrivent.',
    'Le verbe peut avoir deux mots. Dans « Les trains sont partis », garde « sont partis » ensemble.','Sujet|Les trains;Verbe conjugué|sont partis.');
  skill('G203','3H–4H','G201','Remplacer le sujet par un pronom',
    'Je remplace tout le sujet par il, elle, ils ou elles.','Cherche le nom principal du sujet.','Les roues du vélo tournent.',
    'Ce nom est-il singulier ou pluriel ?','Les roues du vélo tournent. → Elles tournent.',
    'Cache le sujet avec ton doigt. Essaie le pronom puis vérifie le sens.','Sujet|Les roues du vélo;Pronom|Elles;Suite|tournent.');
  skill('G301','3H–6H','G201','Repérer le déterminant et le nom',
    'Je retrouve les deux mots qui forment le noyau du groupe étudié.','Quel mot nomme une chose, un être ou une idée ?','Un petit bateau avance.',
    'Quel mot accompagne ce nom ?','un petit bateau → un bateau',
    'Retire l’adjectif, puis change le déterminant. « Un bateau » devient « mon bateau ».','Déterminant|un;Adjectif|petit;Nom|bateau');
  skill('G302','3H–6H','G202','Trouver le verbe et son infinitif',
    'Je repère le verbe conjugué et je retrouve son infinitif.','Change le temps et observe ce qui varie.','Léa a couru. → Léa court.',
    'Essaie « Elle va… » devant le verbe.','Elle va courir. → courir',
    'Souligne les deux mots du verbe à un temps composé. Écris ensuite son infinitif.','Sujet|Léa;Verbe conjugué|a couru;Infinitif|courir');
  skill('G312','5H–6H','G301','Distinguer nom commun et nom propre',
    'Je distingue une catégorie et un nom particulier.','Peut-on désigner plusieurs êtres ou lieux de ce type ?','Une ville, deux villes.',
    'Quel est le nom de cette ville ?','Cette ville s’appelle Bienne.',
    'Regarde la majuscule mais vérifie aussi le sens. Le premier mot de toute phrase prend une majuscule.','Nom commun|la ville;Nom propre|Bienne');
  skill('G313','5H–8H','G301','Classer les déterminants',
    'Je reconnais les articles et les déterminants possessifs ou démonstratifs.','Un, une, des introduisent souvent un élément nouveau. Le, la, les et l’ sont des articles définis.','Une clé tombe. Je ramasse la clé.',
    'Est-ce que je montre quelque chose ou est-ce que je marque un lien avec quelqu’un ?','ce sac → mon sac',
    'Change le déterminant du même nom. Compare ce que les deux groupes veulent dire.','Article indéfini|une clé;Article défini|la clé;Possessif|ma clé;Démonstratif|cette clé');
  skill('G305','5H–6H','G301','Reconnaître un adjectif',
    'Je trouve le mot qui décrit le nom.','Quel détail apprend-on sur le nom ?','Une écharpe douce.',
    'Essaie un autre adjectif à la même place.','une écharpe douce → une écharpe rouge',
    'Remplace « écharpe » par « bonnet ». Écoute ce qui change dans « un bonnet doux ».','Déterminant|une;Nom|écharpe;Adjectif|douce');
  skill('G306','5H–8H','G203','Reconnaître un pronom personnel',
    'Je retrouve un pronom sujet ou complément.','Qui parle ? De qui parle-t-on ?','Léa lit. → Elle lit.',
    'Quel groupe ce petit mot remplace-t-il ?','Léa lit le message. → Léa le lit.',
    'Compare « le message » et « le lit » dans ces phrases. Le premier le accompagne un nom. Le second remplace le message.','Sujet|Léa;Pronom|le;Verbe|lit.');
  skill('G315','7H–8H','G306, G313','Distinguer les familles de pronoms',
    'Je reconnais les pronoms personnels, possessifs, démonstratifs et indéfinis.','Le pronom remplace un groupe ou désigne quelqu’un.','Mon vélo roule. → Le mien roule.',
    'Est-ce que je montre, indique une appartenance ou reste vague ?','Celui-ci fonctionne. Quelqu’un arrive.',
    'Remplace « cette trousse » par « celle-ci », puis « ma trousse » par « la mienne ».','Personnel|elle;Démonstratif|celle-ci;Possessif|la mienne;Indéfini|quelqu’un');
  skill('G307','5H–8H','G302','Reconnaître un adverbe',
    'Je repère un mot invariable qui apporte une précision.','Comment, où ou quand ? Vérifie que ce mot reste inchangé.','Elle parle doucement. → Ils parlent doucement.',
    'Un adverbe peut aussi préciser un adjectif ou un adverbe.','assez grand → très grand',
    'Essaie de changer seulement l’adverbe. Compare « il lit peu » et « il lit beaucoup ».','Sujet|Il;Verbe|lit;Adverbe|beaucoup.');
  skill('G308','5H–6H','G301, G305','Délimiter un groupe nominal',
    'Je garde le nom et les mots qui vont avec lui.','Repère le nom principal.','Je range ma nouvelle veste.',
    'Quel groupe puis-je remplacer en une fois ?','Je range ma nouvelle veste. → Je la range.',
    'Enlève un détail puis remets-le. Le déterminant et les précisions font partie du groupe.','Déterminant|ma;Adjectif|nouvelle;Nom noyau|veste');
  skill('G314','5H–8H','G308','Repérer un groupe nominal avec préposition',
    'Je garde la préposition et tout le groupe qui la suit.','Cherche un mot comme à, de, avec ou dans.','Je marche avec mon grand frère.',
    'Repère aussi les formes contractées.','à + le parc → au parc',
    'Pars de « la boîte ». Ajoute « dans » puis un adjectif. Garde ensemble « dans la petite boîte ».','Préposition|avec;Groupe nominal|mon grand frère');
  skill('G309','5H–8H','G201, G302','Délimiter le groupe verbal',
    'Je garde le verbe et ce qui dépend de lui.','Quel est le verbe conjugué ?','Lina donne un conseil à son ami.',
    'Que donne Lina ? À qui ?','Lina donne un conseil à son ami. → Lina le lui donne.',
    'Dans ces exemples, retire le sujet. Les mots qui restent forment le groupe verbal.','Verbe|donne;Complément|un conseil;Complément|à son ami.');
  skill('G310','5H–8H','G305, G307','Reconnaître un groupe adjectival',
    'Je retrouve l’adjectif et ce qui le précise.','Quel mot décrit le sujet ?','La salle est très calme.',
    'Retire la précision. Quel adjectif reste ?','très calme → calme',
    'Remplace « très » par « assez ». Souligne les deux mots ensemble.','Adverbe|très;Adjectif noyau|calme');
  skill('G311','7H–8H','G307','Reconnaître un groupe adverbial',
    'Je repère un adverbe et le mot qui le précise.','Quel adverbe précise le verbe ?','Le bus arrive tard.',
    'Quelle précision peut-on ajouter à cet adverbe ?','tard → trop tard',
    'Remplace « trop » par « un peu ». Garde tous les mots du groupe.','Précision|trop;Adverbe noyau|tard');
  skill('G303','5H–8H','G305, G306, G307','Distinguer adjectif, pronom et adverbe',
    'Je compare trois classes de mots en contexte.','Le mot décrit-il un nom ou remplace-t-il un groupe ?','La chatte noire joue. → Elle joue.',
    'Précise-t-il le verbe sans changer de forme ?','Elle joue souvent. → Elles jouent souvent.',
    'Explique ton choix en remplaçant le mot par un autre de la même classe.','Pronom|Elle;Verbe|semble;Adverbe|très;Adjectif|calme.');
  skill('G304','7H–8H','G308, G309, G310, G311, G314','Classer les groupes de mots',
    'Je repère le noyau pour nommer le groupe.','Le noyau est-il un nom, un verbe, un adjectif ou un adverbe ?','mon vélo → groupe nominal (GN)',
    'Le groupe commence-t-il par une préposition devant un GN ?','avec mon vélo → GN avec préposition',
    'Compare « très rapide » (GAdj) et « très vite » (GAdv). Le groupe verbal (GV) contient un verbe.','GN|Le bus;GV|roule très vite.;GAdv dans le GV|très vite');
  skill('G401','3H–8H','G102','Reconnaître le type de phrase',
    'Je distingue les phrases déclaratives, interrogatives, impératives et exclamatives.','Informe-t-on ou pose-t-on une question ?','Tu viens. → Viens-tu ?',
    'Donne-t-on une consigne ou exprime-t-on une émotion ?','Ferme la porte ! → Quelle chaleur !',
    'Observe le verbe et le sens. Un ordre peut se terminer par un point ou un point d’exclamation.','Information|Tu viens.;Question|Viens-tu ?;Ordre|Viens !');
  skill('G402','3H–8H','G302','Reconnaître la forme positive ou négative',
    'Je repère les mots de la négation.','Cherche ne ou n’ avec pas, plus ou jamais.','Il avance. → Il n’avance plus.',
    'Retire la négation. Que devient la phrase ?','Elle ne sort jamais. → Elle sort.',
    'Dis la même phrase avec puis sans négation. La forme positive est aussi appelée affirmative.','Sujet|Il;Négation|n’;Verbe|avance;Négation|plus.');
  skill('G403','7H–8H','G401, G202','Mettre un élément en relief',
    'Je fais ressortir une information.','Pour le sujet, essaie « c’est … qui » ou « ce sont … qui ».','Nina appelle. → C’est Nina qui appelle.',
    'Pour les autres groupes proposés, essaie « c’est … que ».','Je pars ce soir. → C’est ce soir que je pars.',
    'Dis deux fois la même phrase en insistant sur des groupes différents.','Début|C’est;Élément mis en relief|Nina;Suite|qui appelle.');
  skill('G501','3H–8H','G201','Trouver le complément de phrase',
    'Je retrouve le groupe qui précise dans quelles circonstances la scène se déroule.','Essaie de le déplacer en tête de phrase ou à la fin.','Le chat dort ce matin. → Ce matin, le chat dort.',
    'Efface-le. La phrase de base garde-t-elle son sens ?','Ce matin, le chat dort. → Le chat dort.',
    'Vérifie les deux manipulations. « Où ? » ne suffit pas. Dans « Léa va à Berne », le lieu est lié au verbe aller.','Complément de phrase|Ce matin,;Sujet|le chat;Groupe verbal|dort.');
  skill('G511','5H–8H','G501','Préciser le sens d’un complément de phrase',
    'Je distingue le temps, le lieu et le but.','Quand ? Où ? Le groupe précise un moment ou un endroit.','Le matin, on joue. → Dans la cour, on joue.',
    'Dans quel but ? Repère ce que la personne veut obtenir.','Pour se réchauffer, on saute.',
    'Vérifie que le groupe complète la phrase. Remplace ensuite une précision de temps par une précision de lieu.','Temps|Le matin,;Lieu|dans la cour,;Phrase de base|on joue.');
  skill('G502','5H–6H','G309, G308','Trouver le complément direct du verbe',
    'Je retrouve le complément de verbe construit sans préposition (CVD).','Que lit-on ? Lis le verbe avec le groupe qui le complète.','Yanis lit le journal.',
    'Essaie de le remplacer par le, la, l’ ou les.','Yanis lit le journal. → Yanis le lit.',
    'Garde tout le groupe. Compare « Il dort » et « Il ouvre la fenêtre ». Tous les verbes ne demandent pas de complément.','Sujet|Yanis;Verbe|lit;CVD|le journal.');
  skill('G507','5H–8H','G309, G314','Trouver le complément indirect du verbe',
    'Je retrouve le complément de verbe introduit ici par à ou de (CVI).','Quelle construction le verbe demande-t-il ?','parler à quelqu’un → Je parle à Inès.',
    'Essaie un pronom en respectant le verbe.','Je parle à Inès. → Je lui parle.',
    'Garde la préposition dans la réponse. Compare « Je pense à Inès » et « Je pense à elle ». Le choix du pronom dépend du verbe.','Sujet|Je;Verbe|parle;CVI|à Inès.');
  skill('G508','7H–8H','G502, G507','Distinguer deux compléments du verbe',
    'Je retrouve ce qui est transmis et à qui.','Que donne-t-on ? Le premier groupe ici est direct.','Noé donne un livre à Léa.',
    'À qui ? Garde la préposition avec la personne.','Noé donne un livre à Léa. → Noé lui donne un livre.',
    'Recouvre un complément, puis l’autre. Essaie de les remplacer séparément.','Sujet|Noé;Verbe|donne;CVD|un livre;CVI|à Léa.');
  skill('G509','7H–8H','G308, G310, G202','Trouver l’attribut du sujet',
    'Je repère ce qui décrit ou identifie le sujet après un verbe attributif.','Que dit-on du sujet après être, sembler, rester ou devenir ?','Le chemin semble très long.',
    'Est-ce une qualité ou une identité du sujet ?','Mina devient médecin. → Mina est médecin.',
    'Compare « Mina devient médecin » et « Mina consulte un médecin ». Seule la première phrase dit que Mina est médecin.','Sujet|Le chemin;Verbe|semble;Attribut|très long.');
  skill('G513','7H–8H','G502, G507, G509','Distinguer complément du verbe et attribut',
    'Je reconnais le CVD, le CVI ou l’attribut du sujet.','Le groupe décrit-il ou identifie-t-il le sujet ?','Lina est une amie. → attribut du sujet',
    'Sinon, observe comment le verbe introduit le groupe.','Lina aide une amie. → CVD. Lina parle à une amie. → CVI.',
    'Change seulement le verbe. Vérifie si le groupe désigne toujours la même personne que le sujet.','Sujet|Lina;Verbe|aide;CVD|une amie.');
  skill('G504','7H–8H','G306, G502, G507','Remplacer un complément du verbe par un pronom',
    'Je remplace tout le complément sans changer le sens.','Pour un complément direct, essaie le, la, l’ ou les.','Elle ouvre le colis. → Elle l’ouvre.',
    'Avec parler ou écrire à quelqu’un, essaie lui ou leur.','Il écrit aux voisins. → Il leur écrit.',
    'Place le pronom devant le verbe dans ces phrases. Vérifie si le complément désigne une ou plusieurs personnes.','Sujet|Il;Pronom|leur;Verbe|écrit.');
  skill('G503','5H–8H','G308, G314','Repérer le complément du nom',
    'Je trouve ce qui précise un nom dans son groupe.','Quel est le nom noyau ? Quel mot le décrit ?','le vélo rouge → le vélo',
    'Un groupe avec préposition peut aussi compléter le nom.','le vélo de Sara → le vélo',
    'Enlève la précision. Ajoute une autre couleur ou un autre propriétaire. Le nom noyau ne change pas.','Déterminant|le;Nom noyau|vélo;Complément du nom|de Sara');
  skill('G510','7H–8H','G503, G302','Délimiter une relative complément du nom',
    'Je trouve une petite phrase qui précise un nom.','Cherche qui, que ou dont après ce nom.','Le bus qui arrive est plein. → Le bus est plein.',
    'Où se termine la précision ? Retire-la, puis relis la phrase.','Le jeu que tu aimes est prêt. → Le jeu est prêt.',
    'Essaie avec « Le livre dont je parle est ici ». On parle de ce livre. La relative contient son propre verbe.','Début|Le livre;Relative|dont je parle;Suite|est ici.');
  skill('G605','7H–8H','G510','Trouver l’antécédent du pronom relatif',
    'Je repère le nom repris par qui, que ou dont.','Quelle chose ou quelle personne le pronom reprend-il ?','Le vélo qui grince est ici. → Le vélo grince.',
    'Rétablis le nom dans une phrase simple.','Le jeu dont tu parles est prêt. → Tu parles du jeu.',
    'Une flèche peut relier le pronom au nom. Ici on demande seulement le nom noyau du groupe repris.','Nom repris|jeu;Pronom relatif|dont;Suite|tu parles');
  skill('G505','7H–8H','G501, G307','Distinguer modificateur du verbe et complément de phrase',
    'Je distingue une précision sur le verbe et un cadre pour la phrase.','Le mot précise-t-il comment ou à quel point on fait l’action ?','Il mange lentement. → lentement modifie mange.',
    'Le groupe donne-t-il le cadre de la scène ?','Le soir, il mange. → Il mange le soir.',
    'Ne décide pas avec la seule question « comment ? ». Observe ce que le mot précise et teste le déplacement.','Complément de phrase|Le soir,;Sujet et verbe|il mange;Modificateur|lentement.');
  skill('G506','7H–8H','G511','Distinguer cause, but et conséquence',
    'Je distingue la raison, ce que l’on cherche à obtenir et le résultat.','Pourquoi ? La cause explique ce qui arrive.','Je rentre parce qu’il pleut.',
    'Est-ce voulu ou déjà constaté ?','Je cours pour arriver à temps. → but. Je cours, donc je transpire. → conséquence.',
    'Raconte deux faits en inversant leur ordre. La pluie explique le sol mouillé. Le sol mouillé est le résultat.','Cause|Il pleut,;Lien|donc;Conséquence|le sol est mouillé.');
  skill('G512','7H–8H','G501, G307, G314','Reconnaître la construction d’un complément de phrase',
    'Je reconnais différentes façons de construire un même complément de phrase.','Est-ce un adverbe, un GN ou un GN avec préposition ?','demain → ce soir → après le repas',
    'Le groupe contient-il un verbe conjugué et un mot comme quand ?','Quand tu arriveras, nous mangerons.',
    'Remplace « quand tu arriveras » par « demain ». La fonction reste identique, la construction change.','Subordonnée|Quand tu arriveras,;Sujet|nous;Verbe|mangerons.');
  skill('G607','7H–8H','G202, G302','Trouver un sujet à l’infinitif',
    'Je repère un infinitif et les mots qui forment avec lui le sujet.','Qu’est-ce qui est utile ?','Lire la consigne est utile.',
    'Remplace le groupe entier par cela.','Lire la consigne est utile. → Cela est utile.',
    'Encadre tout ce que tu as remplacé. Le verbe conjugué de cette phrase est « est ».','Sujet à l’infinitif|Lire la consigne;Groupe verbal|est utile.');
  skill('G601','7H–8H','G308, G501, G513, G503','Distinguer la classe et la fonction',
    'Je donne deux informations sur le même groupe.','Quelle place occupe-t-il dans cette phrase ? C’est sa fonction.','Le chien suit Inès. → Le chien est sujet.',
    'Comment est-il construit ? C’est sa classe.','Inès suit le chien. → Le chien est un GN, ici complément direct.',
    'Déplace les étiquettes « le chien » et « Inès ». Le groupe nominal garde sa classe même si sa fonction change.','Groupe|le chien;Fonction|CVD;Classe|GN');
  skill('G602','7H–8H','G510, G512','Distinguer deux emplois de la subordonnée',
    'Je distingue une relative complément du nom et une subordonnée complément de phrase.','La précision se rattache-t-elle à un nom ?','Le bus qui arrive est plein. → complément du nom',
    'Donne-t-elle un cadre à toute la phrase ?','Quand le bus arrive, je me lève. → complément de phrase',
    'Retire la subordonnée. Cherche quel nom ou quelle scène elle précise.','Complément de phrase|Quand il neige,;Phrase de base|je marche.');
  skill('G603','7H–8H','G602','Relier deux phrases',
    'Je relie deux idées en évitant une répétition.','Que puis-je remplacer par qui ?','Je vois un chat. Il dort. → Je vois un chat qui dort.',
    'Quand les deux actions ont-elles lieu ?','Je descends. Le bus s’arrête. → Je descends quand le bus s’arrête.',
    'Relis la nouvelle phrase. Les deux idées de départ doivent rester présentes.','Début|Je descends;Lien|quand;Suite|le bus s’arrête.');
  skill('G604','5H–8H','G202, G305','Revoir les accords',
    'Je vérifie les accords dans la phrase.','Repère le nom et ses adjectifs.','une fleur rouge → des fleurs rouges',
    'Cherche le sujet entier du verbe.','Le chat dort. → Les chats dorment.',
    'Fais varier le nombre du sujet et compare les terminaisons.','Sujet|Les chats;Verbe|dorment.',true);
  skill('G606','Extension','G303','Revoir les mots de liaison et les interjections',
    'Je classe un mot selon son emploi.','Introduit-il un groupe ou relie-t-il deux éléments ?','avec Paul → préposition. Paul et Max → conjonction.',
    'Le mot exprime-t-il une réaction ?','Ouf, nous sommes rentrés !',
    'Remplace « et » par « ou ». Observe le changement de sens.','Interjection|Ouf !;Préposition|avec;Conjonction|ou',true);
  g.GrammarCatalogue={chapters,skills};
  if(typeof module!=='undefined')module.exports=g.GrammarCatalogue;
})(globalThis);
