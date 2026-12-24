/* Données éditoriales originales : un thème, plusieurs compétences, plusieurs types de tâches. */
(function (root) {
  const q = (prompt, answer, distractors, explanation) => ({ kind:'choice', prompt, answer, choices:[answer,...distractors], explanation });
  const t = (prompt, guidance, skills, sketch=false) => ({kind:'practice',prompt,guidance,skills,sketch});
  const themes = [
    {
      id:'figures', title:'Figures planes et propriétés', codes:['FP01','FP02','FP05','FP06','FP07','FP08','FP18','FP19'],
      intro:'Observe la figure, puis vérifie ses propriétés. Une figure tournée reste la même figure.',
      theory:[['Côtés, sommets et angles','Un côté est un segment du contour. Un sommet est le point où deux côtés se rencontrent. Un angle est formé par deux demi-droites de même origine.'],['Triangles','Un triangle possède trois côtés. Un triangle rectangle possède un angle droit ; un triangle isocèle possède au moins deux côtés égaux ; un triangle équilatéral en possède trois. Une figure peut appartenir à plusieurs familles.'],['Quadrilatères','Un quadrilatère a quatre côtés. Un rectangle a quatre angles droits ; un losange a quatre côtés égaux. Un carré est à la fois un rectangle et un losange.'],['Cercle et disque','Le cercle est la ligne des points à une même distance du centre. Le disque comprend aussi les points situés à l’intérieur.']],
      examples:[['Comparer','Un carré a quatre angles droits et quatre côtés égaux. Il est donc à la fois rectangle et losange.'],['Reconnaître','Un triangle avec un angle droit et deux côtés égaux est à la fois rectangle et isocèle.']],
      questions:[
        q('Combien de côtés possède un triangle ?', '3', ['2','4'], 'Un triangle a trois côtés et trois sommets.'),
        q('Quel mot désigne le point où deux côtés d’un polygone se rejoignent ?', 'Sommet', ['Face','Arête'], 'Un sommet est un point de rencontre de deux côtés.'),
        q('Quel quadrilatère possède toujours quatre angles droits ?', 'Rectangle', ['Losange quelconque','Trapèze quelconque'], 'Un rectangle est défini par ses quatre angles droits.'),
        q('Un carré est-il aussi un rectangle ?', 'Oui', ['Non','Seulement quand il est tourné'], 'Un carré possède quatre angles droits : il est donc aussi un rectangle.'),
        q('Quelle propriété suffit à reconnaître un losange parmi les quadrilatères ?', 'Quatre côtés de même longueur', ['Quatre angles droits','Exactement deux côtés égaux'], 'Un losange est un quadrilatère dont les quatre côtés sont égaux.'),
        q('Un triangle équilatéral est-il aussi isocèle si on définit isocèle par « au moins deux côtés égaux » ?', 'Oui', ['Non','Seulement s’il est rectangle'], 'Trois côtés égaux comprennent au moins deux côtés égaux.'),
        q('Que devient un carré quand on le tourne ?', 'Il reste un carré', ['Il devient forcément un losange non carré','Il perd ses angles droits'], 'Une rotation conserve les longueurs et les angles.'),
        q('Quel objet est constitué uniquement du contour ?', 'Le cercle', ['Le disque','Le pavé droit'], 'Le disque comprend le cercle et son intérieur.')
      ],
      tasks:[t('Dessine deux rectangles différents. Entoure leurs sommets et compte leurs côtés.','Chaque rectangle possède quatre côtés et quatre sommets ; leurs dimensions peuvent varier.',['FP01','FP02'],true),t('Dessine un carré puis écris deux propriétés qui permettent de le reconnaître.','Quatre côtés égaux et quatre angles droits.',['FP08','PG06'],true),t('Classe ces mots : carré, rectangle, triangle. Lesquels nomment des quadrilatères ?','Carré et rectangle : chacun possède quatre côtés.',['FP01','FP19']),t('Construis ou découpe un triangle rectangle. Explique comment tu reconnais son angle droit.','Vérifie avec l’angle droit de l’équerre ; plusieurs triangles conviennent.',['FP06','PG03','PG06'],true)]
    },
    {
      id:'droites-angles',title:'Droites et angles',codes:['FP02','FP05','FP09','FP13','FP14','FP15','FP16'],
      intro:'Repère les points et les lignes. Vérifie les relations avec les instruments.',
      theory:[['Point, segment et droite','Un point indique une position. Un segment a deux extrémités. Une droite se prolonge sans fin dans les deux sens.'],['Parallèles et perpendiculaires','Dans un même plan, deux droites distinctes parallèles ne se coupent pas. Deux droites perpendiculaires forment un angle droit.'],['Angles','Un angle aigu est plus petit qu’un angle droit. Un angle obtus est plus grand qu’un angle droit et plus petit qu’un angle plat. Un angle plat mesure 180°.'],['Approfondir','Une médiatrice est perpendiculaire à un segment et passe par son milieu. Une bissectrice partage un angle en deux angles de même mesure. Une hauteur d’un triangle passe par un sommet et est perpendiculaire à la droite du côté opposé.']],
      examples:[['Vérifier','Pour vérifier un angle droit, place l’angle droit de l’équerre sur les deux lignes.'],['Construire','Pour tracer une perpendiculaire passant par un point, aligne un côté de l’équerre sur la droite et trace par le point avec l’autre côté.']],
      questions:[q('Combien d’extrémités possède un segment ?', '2', ['0','1'], 'Un segment est limité par deux extrémités.'),q('Deux droites perpendiculaires forment…', 'Un angle droit', ['Toujours un angle aigu','Deux droites qui ne se rencontrent jamais'], 'Perpendiculaires signifie qu’elles se coupent à angle droit.'),q('Quelle mesure correspond à un angle droit ?', '90°', ['45°','180°'], 'Un angle droit mesure 90 degrés.'),q('Un angle de 40° est…', 'Aigu', ['Droit','Obtus'], '40° est inférieur à 90°.'),q('Un angle de 120° est…', 'Obtus', ['Aigu','Plat'], '120° est compris entre 90° et 180°.'),q('Un angle plat mesure…', '180°', ['90°','45°'], 'Un angle plat mesure 180 degrés.'),q('Quel outil sert à vérifier un angle droit ?', 'Une équerre', ['Une balance','Un thermomètre'], 'On compare l’angle avec l’angle droit de l’équerre.'),q('La médiatrice d’un segment passe par…', 'Son milieu et lui est perpendiculaire', ['Une extrémité et lui est parallèle','Son milieu sans autre condition'], 'Elle passe par le milieu et forme un angle droit avec le segment.')],
      tasks:[t('Trace un segment [AB] de 5 cm puis marque son milieu M.','M est à 2,5 cm de A et de B.',['PG03'],true),t('Trace une droite et une droite perpendiculaire. Code l’angle droit.','L’équerre permet de vérifier l’angle.',['FP09','PG03'],true),t('Trace deux droites parallèles avec une règle et une équerre.','Contrôle que les deux droites gardent la même direction.',['FP09','PG03'],true),t('Dessine un angle aigu et un angle obtus. Explique comment les distinguer.','Un aigu est plus petit que 90° ; un obtus est entre 90° et 180°.',['FP13','PG06'],true)]
    },
    {
      id:'constructions',title:'Construire et composer des figures',codes:['FP03','FP04','FP09','FP10','FP11','FP12','FP17'],
      intro:'Fais un croquis si cela t’aide, puis construis et vérifie avec les instruments.',
      theory:[['Préparer','Lis toute la consigne. Un croquis à main levée aide à placer les points et les mesures sans exiger une précision exacte.'],['Construire','Utilise la règle pour les segments, l’équerre pour les angles droits et le compas pour les cercles ou les longueurs reportées.'],['Cercle','Tous les points d’un cercle sont à la même distance de son centre : cette distance est le rayon. Le diamètre mesure deux rayons.'],['Composer et décomposer','Une figure composée peut être vue comme un assemblage de figures plus simples. Certaines arêtes sont communes et ne font pas partie du contour extérieur.']],
      examples:[['Cercle','Pour un diamètre de 6 cm, règle le compas à 3 cm : le rayon vaut la moitié du diamètre.'],['Construction','Pour construire un rectangle de 5 cm sur 3 cm, trace un côté de 5 cm, deux perpendiculaires, reporte 3 cm puis relie les points obtenus.']],
      questions:[q('Quel outil permet de tracer un cercle ?', 'Le compas', ['La gomme','Le rapporteur seul'], 'Le compas garde une distance constante au centre.'),q('Un cercle de diamètre 8 cm a pour rayon…', '4 cm', ['8 cm','16 cm'], 'Le rayon mesure la moitié du diamètre.'),q('Un croquis préparatoire doit-il être parfaitement à l’échelle ?', 'Non', ['Oui, toujours','Uniquement en couleur'], 'Un croquis organise les informations ; il peut être à main levée.'),q('Pour construire un carré de côté 4 cm, que faut-il vérifier ?', 'Quatre côtés de 4 cm et quatre angles droits', ['Quatre côtés quelconques','Deux angles droits seulement'], 'Un carré a quatre côtés égaux et quatre angles droits.'),q('Un triangle équilatéral possède…', 'Trois côtés égaux', ['Exactement deux côtés égaux','Un angle droit obligatoire'], 'Ses trois côtés ont la même longueur.'),q('Quel outil aide à tracer une perpendiculaire ?', 'L’équerre', ['Le compas seul','Le dictionnaire'], 'On utilise l’angle droit de l’équerre.'),q('Décomposer une figure consiste à…', 'La voir comme un assemblage de figures plus simples', ['Effacer tous ses côtés','Changer nécessairement sa taille'], 'On cherche des parties simples qui composent la figure.'),q('Deux figures collées par un côté : ce côté commun appartient-il forcément au contour extérieur ?', 'Non', ['Oui, toujours','Seulement si les figures sont carrées'], 'Le côté commun est à l’intérieur de l’assemblage.')],
      tasks:[t('Trace un cercle de centre O et de rayon 3 cm.','Vérifie que le compas reste ouvert à 3 cm.',['FP12','PG03'],true),t('Construis un carré de 4 cm de côté et code ses angles droits.','Vérifie quatre côtés de 4 cm et les quatre angles droits.',['FP10','PG05'],true),t('Assemble deux triangles pour former une figure. Dessine le résultat et nomme-la si possible.','Plusieurs assemblages sont possibles : décris les propriétés de ta figure.',['FP03','FP08'],true),t('Fais un croquis puis construis un rectangle de 6 cm sur 3 cm.','Les côtés opposés ont la même longueur et les quatre angles sont droits.',['FP17','FP10','PG03'],true)]
    },
    {
      id:'solides',title:'Solides et propriétés',codes:['SO01','SO02','SO03','SO09'],intro:'Observe un objet réel et distingue ses faces, ses arêtes et ses sommets.',
      theory:[['Trois dimensions','Un solide occupe de l’espace. Un dessin peut représenter un solide, mais le dessin lui-même reste sur une surface plane.'],['Face, arête, sommet','Une face plane est une surface plane du solide. Une arête d’un polyèdre est un segment commun à deux faces. Un sommet est un point où plusieurs arêtes se rencontrent.'],['Cube et pavé droit','Un cube et un pavé droit possèdent chacun 6 faces, 12 arêtes et 8 sommets. Les faces d’un cube sont carrées ; celles d’un pavé droit sont rectangulaires.'],['Prisme et pyramide','Un prisme droit à base triangulaire a 2 faces triangulaires et 3 faces latérales rectangulaires. Une pyramide à base carrée a 1 base carrée et 4 faces latérales triangulaires.']],
      examples:[['Compter','Cube : 6 faces, 12 arêtes et 8 sommets, y compris les éléments cachés.'],['Comparer','Le cube est un pavé droit particulier : ses faces sont toutes des carrés.']],
      questions:[q('Combien de faces possède un cube ?', '6', ['4','8'], 'Le cube possède six faces carrées.'),q('Combien de sommets possède un pavé droit ?', '8', ['6','12'], 'Un pavé droit possède huit sommets.'),q('Combien d’arêtes possède un cube ?', '12', ['6','8'], 'On compte douze arêtes, y compris celles cachées sur un dessin.'),q('Quelle est la forme des faces d’un cube ?', 'Des carrés', ['Toutes des triangles','Toutes des cercles'], 'Les six faces d’un cube sont carrées.'),q('Un solide est…', 'Un objet géométrique à trois dimensions', ['Uniquement une ligne','Une figure ayant toujours trois côtés'], 'Un solide occupe un espace à trois dimensions.'),q('Une pyramide à base carrée possède combien de faces ?', '5', ['4','6'], 'Elle possède une base carrée et quatre faces triangulaires.'),q('Combien de faces triangulaires possède un prisme droit à base triangulaire ?', '2', ['1','3'], 'Ses deux bases sont des triangles.'),q('Quel élément est un segment commun à deux faces d’un polyèdre ?', 'Une arête', ['Une face','Un angle plat'], 'Une arête relie deux sommets et est commune à deux faces.')],
      tasks:[t('Prends une boîte en forme de pavé droit. Montre une face, une arête et un sommet.','Une face est une surface ; une arête sépare deux faces ; un sommet relie plusieurs arêtes.',['SO01','SO02']),t('Compte les faces, arêtes et sommets d’un cube en le manipulant.','6 faces, 12 arêtes, 8 sommets.',['SO02','PG05']),t('Dessine deux solides différents et nomme-les.','Plusieurs réponses conviennent ; vérifie les propriétés de chaque solide.',['SO01','SO08'],true),t('Construis un squelette de cube avec des bâtonnets et de la pâte.','Prévois 12 arêtes et 8 sommets.',['SO03','SO02'])]
    },
    {
      id:'representations',title:'Vues, croquis et développements',codes:['FP17','SO04','SO05','SO06','SO07','SO08','SO10'],intro:'Passe de l’objet réel au dessin, puis du dessin à l’objet.',
      theory:[['Observer','Un même solide présente différentes silhouettes selon la position de l’observateur. Une vue ne révèle pas toujours toutes les faces.'],['Croquis','Un croquis est un dessin rapide, souvent à main levée, qui aide à représenter les éléments importants et à communiquer une idée.'],['Arêtes cachées','Dans certaines représentations, des traits pointillés indiquent les arêtes cachées ; il faut distinguer ces conventions des arêtes visibles.'],['Développement','Un développement est une disposition de faces planes qui peut se replier pour former le solide sans chevauchement. Pour le vérifier, découpe et replie.']],
      examples:[['Vue','Selon sa position, une face carrée d’un cube peut apparaître déformée dans son dessin en perspective.'],['Développement','Un développement du cube comporte six carrés disposés de façon à pouvoir fermer les six faces. Toutes les dispositions de six carrés ne conviennent pas.']],
      questions:[q('Un même solide peut-il avoir plusieurs vues ?', 'Oui', ['Non','Seulement s’il est un cube'], 'La vue dépend de la position de l’observateur.'),q('Un croquis est…', 'Un dessin simple pour représenter une idée', ['Obligatoirement une photo','Toujours une mesure exacte'], 'Le croquis peut être réalisé à main levée.'),q('Dans un dessin utilisant cette convention, que signifient des arêtes pointillées ?', 'Elles sont cachées', ['Elles sont toujours plus courtes','Ce sont des sommets'], 'Les pointillés indiquent les arêtes cachées dans cette convention.'),q('Combien de carrés comporte un développement de cube ?', '6', ['4','8'], 'Un cube possède six faces carrées.'),q('Six carrés assemblés au hasard forment-ils toujours un développement de cube ?', 'Non', ['Oui','Seulement s’ils sont colorés'], 'Il faut que les faces se replient sans chevauchement.'),q('Quel geste permet de vérifier un développement en papier ?', 'Le découper et le replier', ['Le peser','Le lire à voix basse'], 'Le pliage permet de vérifier si les faces ferment le solide.'),q('Une face cachée sur un dessin existe-t-elle quand même ?', 'Oui', ['Non','Seulement si elle est carrée'], 'Une face peut exister sans être visible depuis le point de vue choisi.'),q('Le dessin d’un solide sur une feuille est-il le solide réel ?', 'Non, c’est une représentation', ['Oui, toujours','Uniquement s’il est en couleur'], 'Le dessin représente le solide sur une surface plane.')],
      tasks:[t('Observe une boîte puis dessine-la à main levée.','Vérifie que ton dessin permet de reconnaître la boîte.',['SO05','SO08','FP17'],true),t('Dessine ou fabrique un développement de cube et vérifie-le par pliage.','Il faut six carrés disposés pour fermer le cube sans chevauchement.',['SO04','SO06'],true),t('Observe un cube et compte les faces cachées depuis ta position.','Cela dépend de la vue ; le cube possède six faces en tout.',['SO02','SO05']),t('Dessine deux vues différentes d’une même boîte.','Indique la direction de chaque vue ; vérifie avec la boîte réelle.',['SO05','SO08'],true)]
    },
    {
      id:'transformations',title:'Transformations géométriques',codes:['TR01','TR02','TR03','TR04','TR05','TR06','TR07','TR08','TR09','TR10','TR11','TR12','TR13'],intro:'Déplace, retourne ou tourne une figure puis observe ce qui change.',
      theory:[['Translation','Une translation fait glisser une figure : tous ses points se déplacent selon la même direction, le même sens et la même distance.'],['Symétrie axiale','Une symétrie axiale associe deux figures qui se superposent par pliage sur l’axe. Les points correspondants sont à la même distance de l’axe.'],['Rotation','Une rotation tourne une figure autour d’un centre selon un angle et un sens donnés.'],['Agrandir ou réduire','Pour un agrandissement ou une réduction proportionnelle, toutes les longueurs sont multipliées par un même nombre positif. Les angles sont conservés.']],
      examples:[['Translation','Glisser une pièce de deux cases vers la droite ne la tourne pas.'],['Symétrie','Un point à trois cases à gauche d’un axe vertical a pour image un point à trois cases à droite, sur la même ligne perpendiculaire à l’axe.']],
      questions:[q('Une translation fait principalement…', 'Glisser une figure', ['Tourner autour d’un centre','Changer toutes les longueurs'], 'Une translation déplace tous les points dans la même direction et sur la même distance.'),q('Que conserve une translation ?', 'Les longueurs et les angles', ['Uniquement la couleur','Aucune longueur'], 'La translation conserve la forme et la taille.'),q('Dans une symétrie axiale, un point et son image sont…', 'À la même distance de l’axe', ['Toujours sur l’axe','Nécessairement à des distances différentes'], 'L’axe est la médiatrice du segment reliant un point à son image, sauf si le point est sur l’axe.'),q('Un point placé sur l’axe de symétrie a pour image…', 'Lui-même', ['Un point toujours à droite','Un point forcément différent'], 'Les points de l’axe restent fixes.'),q('Une rotation s’effectue autour…', 'D’un centre', ['D’une couleur','D’une longueur de papier'], 'La rotation est définie par un centre, un angle et un sens.'),q('Multiplier toutes les longueurs par 2 donne…', 'Un agrandissement', ['Une translation','Une réduction'], 'Les longueurs sont doublées et les angles conservés.'),q('Dans une réduction de facteur 0,5, une longueur de 6 cm devient…', '3 cm', ['12 cm','5 cm'], '6 × 0,5 = 3 cm.'),q('Pour poursuivre une frise, il est utile de repérer…', 'Le motif et sa transformation', ['Seulement la couleur du papier','Le nom de l’imprimante'], 'On cherche le motif et la façon dont il se répète.')],
      tasks:[t('Trace une figure sur quadrillage et reproduis-la trois cases plus à droite.','Chaque point se déplace de trois cases vers la droite.',['TR03','TR08'],true),t('Dessine une figure et son image de l’autre côté d’un axe.','Contrôle les distances à l’axe en traçant des perpendiculaires.',['TR04','TR09'],true),t('Crée une frise avec un motif répété.','Explique comment tu passes d’un motif au suivant.',['TR05','TR11'],true),t('Dessine un rectangle de 2 cases sur 3 puis agrandis-le deux fois.','Le nouveau rectangle mesure 4 cases sur 6.',['TR10','PG05'],true)]
    },
    {
      id:'reperage',title:'Se repérer et se déplacer',codes:['RP01','RP02','RP03','RP04','RP05','RP06','RP07'],intro:'Choisis des repères communs pour décrire une position ou un trajet.',
      theory:[['Situer','Pour décrire une position, précise le repère : à gauche de quoi ? devant quoi ?'],['Quadrillage','Une case peut être repérée par une ligne et une colonne. Il faut indiquer l’ordre choisi.'],['Coordonnées','Dans un repère du plan, on écrit généralement (x ; y) : d’abord la position horizontale puis la position verticale. Vérifie les axes et leur graduation.'],['Plan et parcours','Oriente le plan à partir d’un repère reconnaissable, puis décris les déplacements dans l’ordre.']],
      examples:[['Coordonnées','Pour placer (3 ; 2), avance jusqu’à 3 sur l’axe horizontal puis monte jusqu’à 2 sur l’axe vertical, selon l’orientation des axes.'],['Trajet','Sur un quadrillage orienté, « deux cases à droite puis une en haut » décrit deux déplacements successifs.']],
      questions:[q('Pour placer (3 ; 2) dans le repère usuel, on lit d’abord…', '3 sur l’axe horizontal', ['2 sur l’axe horizontal','3 sur l’axe vertical'], 'Le premier nombre est l’abscisse, placée sur l’axe horizontal.'),q('Quel est le deuxième nombre du point (4 ; 1) ?', '1', ['4','5'], 'Le deuxième nombre est 1.'),q('Un plan est plus facile à utiliser quand…', 'On l’oriente avec des repères connus', ['On le cache','On supprime la légende'], 'Les repères permettent de relier le plan à l’espace réel.'),q('Pour communiquer une position, il faut…', 'Des repères partagés', ['Un dessin sans repère','Une couleur uniquement'], 'Les personnes doivent comprendre le même système de repérage.'),q('En partant de 2, avancer de trois cases vers la droite donne…', '5', ['1','6'], '2 + 3 = 5.'),q('Dans un tableau, une colonne est généralement…', 'Verticale', ['Horizontale','Un cercle'], 'Les colonnes vont généralement de haut en bas.'),q('Un itinéraire sert à…', 'Décrire un trajet', ['Nommer un angle','Compter les faces d’un cube'], 'Un itinéraire indique les étapes d’un déplacement.'),q('Pour lire une carte, la légende aide à comprendre…', 'Les symboles', ['Uniquement la date de naissance','Le volume du papier'], 'La légende explique les signes utilisés.')],
      tasks:[t('Dessine un quadrillage et indique une case par sa ligne et sa colonne.','Précise l’ordre utilisé pour que quelqu’un puisse retrouver ta case.',['RP03','RP07'],true),t('Dessine un plan simple de la classe avec trois points de repère.','Les éléments doivent être reconnaissables et situés les uns par rapport aux autres.',['RP01','RP04'],true),t('Décris un trajet sur ton plan à un camarade, puis vérifie s’il arrive au bon endroit.','Les étapes doivent être ordonnées et les repères partagés.',['RP02','RP04','PG06']),t('Sur un repère, place les points A(1 ; 2) et B(3 ; 2).','A et B sont sur la même horizontale ; B est deux unités à droite de A.',['RP05','RP06'],true)]
    },
    {
      id:'defis',title:'Problèmes et défis géométriques',codes:['PG01','PG02','PG03','PG04','PG05','PG06','PG07'],intro:'Lis la situation, cherche une démarche et vérifie les contraintes.',
      theory:[['Comprendre','Repère ce qui est demandé et les informations utiles. Reformule la situation avec tes mots.'],['Chercher','Fais un croquis, manipule ou essaie une première idée. Plusieurs démarches peuvent convenir.'],['Construire','Choisis les instruments nécessaires et réalise les étapes en vérifiant les propriétés.'],['Contrôler et expliquer','Compare ta réponse à chaque contrainte. Explique ce que tu as fait et pourquoi cela convient.']],
      examples:[['Chercher','Si une figure doit avoir quatre côtés égaux et quatre angles droits, un carré convient. Un losange non carré ne convient pas.'],['Contrôler','Si un trajet doit finir en (3 ; 2), vérifie séparément la position horizontale puis la position verticale.']],
      questions:[q('Avant de résoudre un problème, il est utile de…', 'Comprendre ce qui est demandé', ['Répondre au hasard','Ignorer les données'], 'Lire et reformuler aide à identifier la tâche.'),q('Un croquis préparatoire peut servir à…', 'Organiser les informations', ['Remplacer toutes les vérifications','Prouver automatiquement une mesure'], 'Le croquis aide à comprendre les relations.'),q('Une figure qui a quatre côtés égaux et quatre angles droits peut être…', 'Un carré', ['Un triangle','Un cercle'], 'Le carré respecte les deux contraintes.'),q('Un carré est-il un rectangle ?', 'Oui', ['Non','Seulement sur quadrillage'], 'Il possède les quatre angles droits requis.'),q('Deux distances de 2 cm et 3 cm peuvent-elles relier deux points séparés de 8 cm ?', 'Non', ['Oui','Toujours si on utilise un compas'], '2 + 3 = 5, inférieur à 8 : les arcs ne peuvent pas se rencontrer.'),q('Pour vérifier un angle droit sur papier, on utilise…', 'Une équerre', ['Une gomme','Une balance'], 'L’angle droit de l’équerre sert de référence.'),q('Une réponse respectant une seule contrainte sur deux est-elle suffisante ?', 'Non', ['Oui, toujours','Oui si elle est colorée'], 'Il faut vérifier toutes les contraintes.'),q('Une bonne explication indique…', 'La démarche et les propriétés utilisées', ['Seulement le prénom','Une réponse sans lien avec la question'], 'Une démarche explique comment et pourquoi on a obtenu la réponse.')],
      tasks:[t('Dessine une figure qui est à la fois un rectangle et un losange. Explique.','Un carré convient : quatre angles droits et quatre côtés égaux.',['FP19','PG06','PG07'],true),t('Construis un rectangle de 6 cm sur 4 cm et trace une diagonale.','Vérifie les dimensions, les angles et les sommets reliés.',['FP10','PG03','PG05'],true),t('Imagine un parcours de trois déplacements sur quadrillage et demande à un camarade de le suivre.','Vérifie ensemble l’arrivée et clarifie les directions.',['RP02','RP07','PG06'],true),t('Assemble deux figures planes et décris au moins deux propriétés de la figure obtenue.','Plusieurs réponses sont possibles ; les propriétés dépendent de la figure.',['FP03','FP08','PG06'],true)]
    }
  ];
  const multiple = (prompt, answers, distractors, explanation) => ({ kind:'multiple', prompt, answers, choices:[...answers,...distractors], explanation });
  const additional = {
    figures: [
      multiple('Sélectionne tous les quadrilatères proposés.', ['Carré','Rectangle','Losange'], ['Triangle','Cercle'], 'Un quadrilatère possède quatre côtés.'),
      multiple('Sélectionne les figures qui possèdent toujours quatre angles droits.', ['Carré','Rectangle'], ['Triangle','Losange quelconque'], 'Un rectangle et un carré possèdent quatre angles droits.')
    ],
    'droites-angles': [
      multiple('Sélectionne tous les angles aigus.', ['30°','60°'], ['90°','120°'], 'Un angle aigu est strictement inférieur à 90°.'),
      multiple('Sélectionne tous les angles obtus.', ['100°','150°'], ['45°','180°'], 'Un angle obtus est strictement compris entre 90° et 180°.')
    ],
    constructions: [
      multiple('Quels outils sont utiles pour construire un carré aux instruments ?', ['Règle','Équerre'], ['Balance','Thermomètre'], 'La règle permet de reporter les longueurs ; l’équerre sert à tracer et vérifier les angles droits.'),
      multiple('Quelles longueurs peuvent être les rayons d’un cercle de 10 cm de diamètre ?', ['5 cm','50 mm'], ['10 cm','20 mm'], 'Le rayon vaut la moitié du diamètre : 5 cm, soit 50 mm.')
    ],
    solides: [
      multiple('Sélectionne tous les solides qui possèdent six faces.', ['Cube','Pavé droit'], ['Pyramide à base carrée','Tétraèdre'], 'Le cube et le pavé droit possèdent six faces ; la pyramide à base carrée en a cinq et le tétraèdre quatre.'),
      multiple('Quels mots désignent des éléments d’un polyèdre ?', ['Face','Arête','Sommet'], ['Phrase','Voyelle'], 'Faces, arêtes et sommets sont des éléments d’un polyèdre.')
    ],
    representations: [
      multiple('Quelles actions peuvent aider à vérifier le développement d’un cube ?', ['Découper et plier le développement','Vérifier qu’il y a six carrés'], ['Compter uniquement les couleurs','Mesurer la masse de la feuille'], 'Il faut six carrés et leur disposition doit permettre de fermer le cube sans chevauchement.'),
      multiple('Quelles représentations peuvent aider à décrire un solide ?', ['Une vue de face','Un croquis'], ['Une phrase sans rapport','Une liste de sons'], 'Une vue et un croquis donnent des informations différentes sur le solide.')
    ],
    transformations: [
      multiple('Quelles transformations conservent les longueurs ?', ['Translation','Rotation','Symétrie axiale'], ['Agrandissement de facteur 2','Réduction de facteur 0,5'], 'La translation, la rotation et la symétrie axiale conservent les longueurs.'),
      multiple('Que conserve une symétrie axiale ?', ['Les longueurs','Les angles'], ['La position de chaque point hors de l’axe','Une taille doublée'], 'La symétrie axiale conserve les longueurs et les angles ; un point hors de l’axe change de position.')
    ],
    reperage: [
      multiple('Quels points ont pour deuxième coordonnée 2 ?', ['A (1 ; 2)','B (3 ; 2)'], ['C (2 ; 1)','D (2 ; 3)'], 'Dans les coordonnées indiquées, le deuxième nombre vaut 2 pour A et B.'),
      multiple('Quels éléments peuvent aider à lire un plan ?', ['Une légende','Un point de repère'], ['Une feuille cachant tout le plan','Un bruit sans rapport'], 'La légende et les repères permettent d’interpréter et d’orienter le plan.')
    ],
    defis: [
      multiple('Quels outils peuvent aider à contrôler une construction de carré ?', ['Règle','Équerre'], ['Balance','Thermomètre'], 'La règle contrôle les longueurs et l’équerre les angles droits.'),
      multiple('Quelles figures possèdent toujours au moins une paire de côtés parallèles ?', ['Carré','Rectangle','Parallélogramme'], ['Triangle','Cercle'], 'Ces trois quadrilatères ont deux paires de côtés opposés parallèles.')
    ]
  };
  const extraTasks = {
    figures: [
      t('Classe ces figures par nombre de côtés : triangle, pentagone, quadrilatère.','Triangle : 3 ; quadrilatère : 4 ; pentagone : 5.',['FP01','FP08']),
      t('Dessine un quadrilatère qui ne soit pas un rectangle. Justifie ton choix.','Par exemple un losange sans angle droit ; vérifie les quatre côtés et l’absence de quatre angles droits.',['FP08','FP19','PG06'],true),
      t('Un élève dit : « Tous les losanges sont des carrés. » Donne un contre-exemple.','Un losange dont les angles ne sont pas droits est un contre-exemple.',['FP19','PG06'],true),
      t('Dessine un triangle possédant à la fois un angle droit et deux côtés égaux. Nomme ses deux propriétés.','Un triangle rectangle isocèle respecte ces deux conditions.',['FP06','FP08'],true),
      t('Observe un cercle et un disque. Explique ce qui appartient au disque mais pas au cercle.','Les points à l’intérieur appartiennent au disque mais pas au cercle.',['FP01','PG06']),
      t('Un triangle a deux angles de 40° et 60°. Trouve son troisième angle et explique.','La somme vaut 180° : le troisième angle mesure 80°.',['FP18','PG06']),
      t('Trace deux triangles de formes différentes puis mesure ou vérifie leurs angles. Compare leurs propriétés.','Plusieurs réponses conviennent ; on peut comparer les angles et les côtés sans se fier à l’orientation.',['FP06','FP08','PG05'],true),
      t('Écris deux indices pour faire deviner un carré sans utiliser son nom. Vérifie que les deux sont nécessaires.','Par exemple : quatre côtés de même longueur et quatre angles droits.',['FP08','FP19','PG06'])
    ],
    'droites-angles': [
      t('Trace un segment [CD] de 6 cm et indique ses deux extrémités.','Les extrémités sont C et D ; la distance entre elles est 6 cm.',['FP02','PG03'],true),
      t('Explique une différence entre une droite et un segment.','Le segment a deux extrémités ; la droite se prolonge indéfiniment dans les deux sens.',['FP02','PG06']),
      t('Construis un angle de 45° puis un angle de 120° au rapporteur. Classe-les.','45° est aigu et 120° est obtus ; contrôle au rapporteur.',['FP13','PG03','PG05'],true),
      t('Sur un segment de 6 cm, marque son milieu puis trace sa médiatrice.','Le milieu est à 3 cm de chaque extrémité ; la médiatrice est perpendiculaire au segment en son milieu.',['FP15','PG03'],true),
      t('Trace un angle de 60° et sa bissectrice. Quelle est la mesure de chaque partie ?','La bissectrice partage l’angle en deux angles de 30°.',['FP16','PG03'],true),
      t('Dessine un triangle et trace une hauteur depuis un sommet. Vérifie l’angle formé avec le côté opposé ou son prolongement.','La hauteur passe par le sommet et est perpendiculaire à la droite du côté opposé.',['FP14','PG05'],true),
      t('Deux droites qui se coupent sont-elles toujours perpendiculaires ? Explique avec un exemple.','Non : elles peuvent se couper sans former un angle droit.',['FP09','PG06'],true),
      t('Sur une feuille, repère deux objets ou traits parallèles et explique comment tu peux les contrôler.','Utilise une règle et une équerre ; deux droites parallèles distinctes ne se coupent pas.',['FP09','PG05'])
    ],
    constructions: [
      t('Fais un croquis puis construis un rectangle de 7 cm sur 2 cm. Code les angles droits.','Vérifie les quatre angles et les côtés opposés de 7 cm et 2 cm.',['FP10','FP17','PG05'],true),
      t('Trace un cercle de diamètre 6 cm et indique son centre ainsi qu’un rayon.','Le compas est ouvert à 3 cm ; chaque rayon mesure 3 cm.',['FP12','PG03'],true),
      t('Construis un triangle équilatéral de côté 4 cm au compas. Vérifie ses côtés.','Les trois côtés mesurent 4 cm ; deux arcs de rayon 4 cm depuis les extrémités du premier côté donnent le troisième sommet.',['FP11','PG05'],true),
      t('Découpe deux triangles rectangles identiques puis assemble-les pour former un rectangle. Dessine le résultat.','Les deux triangles forment un rectangle si leurs hypoténuses coïncident et que les autres côtés délimitent le rectangle.',['FP03','PG03'],true),
      t('Dessine un carré et partage-le en deux triangles par une diagonale. Compare-les.','Les deux triangles obtenus sont superposables ; chacun est rectangle isocèle.',['FP03','FP06'],true),
      t('Écris les étapes pour construire un carré de côté 3 cm. Fais ensuite vérifier ta construction.','Tracer un côté, élever des perpendiculaires, reporter 3 cm puis relier et contrôler.',['FP10','PG03','PG06']),
      t('Sur quadrillage, construis une figure composée de deux rectangles accolés. Trace son contour extérieur.','Le côté ou la partie de côté partagé appartient à l’intérieur et non au contour extérieur.',['FP03','PG03'],true),
      t('Peut-on construire un triangle dont les côtés mesurent 2 cm, 3 cm et 6 cm ? Explique.','Non : 2 + 3 est inférieur à 6 ; les deux petits côtés ne peuvent pas rejoindre leurs extrémités.',['FP11','PG07'])
    ],
    solides: [
      t('Cherche dans la classe un objet proche d’un pavé droit et décris deux de ses faces.','Plusieurs objets conviennent ; les faces planes du modèle sont rectangulaires.',['SO01','PG06']),
      t('Compare un cube et un pavé droit non cubique : cite un point commun et une différence.','Tous deux ont 6 faces, 12 arêtes et 8 sommets ; les faces du cube sont toutes des carrés.',['SO01','SO02']),
      t('Compte les faces d’une pyramide à base carrée et indique leur forme.','Une base carrée et quatre faces triangulaires : cinq faces en tout.',['SO02','PG05']),
      t('Construis un squelette de pyramide à base carrée avec des bâtonnets. Combien en faut-il pour les arêtes ?','Huit : quatre pour la base et quatre reliant la base au sommet.',['SO03','SO02']),
      t('Observe un cylindre de révolution. Quelles sont les formes de ses deux bases planes ?','Ses deux bases planes sont des disques de même taille ; sa surface latérale est courbe.',['SO09','PG06']),
      t('Un cube a-t-il plus de sommets que de faces ? Vérifie par un comptage.','Oui : 8 sommets et 6 faces.',['SO02','PG05']),
      t('Décris un solide à un camarade sans le nommer pour qu’il le reconnaisse. Vérifie avec un objet.','Par exemple : six faces carrées identiques, douze arêtes et huit sommets pour un cube.',['SO01','PG06']),
      t('Un prisme droit à base triangulaire possède combien de faces triangulaires et rectangulaires ?','Deux faces triangulaires et trois faces rectangulaires, soit cinq faces.',['SO02','SO01'])
    ],
    representations: [
      t('Place une boîte devant toi. Dessine sa vue de face puis sa vue de dessus et nomme chaque vue.','Les vues dépendent de l’orientation choisie ; compare chaque dessin avec la boîte.',['SO05','SO08'],true),
      t('Avec six carrés de papier, cherche un développement de cube puis plie-le.','Six carrés sont nécessaires ; ils doivent se refermer sans chevauchement. Plusieurs développements conviennent.',['SO04','SO06']),
      t('Dessine six carrés alignés par leurs côtés. Est-ce un développement de cube ? Vérifie par pliage.','Non : après quatre faces latérales, les deux autres se superposent au lieu de fermer les deux faces restantes.',['SO04','PG07'],true),
      t('Dessine un cube à main levée et indique en pointillés les arêtes cachées selon ton point de vue.','La convention distingue les arêtes cachées des arêtes visibles ; vérifie avec un cube réel.',['SO05','SO08'],true),
      t('Empile deux cubes identiques l’un sur l’autre. Dessine la silhouette vue de face puis celle vue du dessus.','Vue de face : deux carrés superposés ; vue de dessus : un carré, si les cubes sont exactement alignés.',['SO05','PG03'],true),
      t('Réalise un développement de prisme droit à base triangulaire, puis découpe et plie-le.','Deux triangles identiques pour les bases et trois rectangles pour les faces latérales ; le pliage permet de vérifier.',['SO10','SO03']),
      t('Dessine deux assemblages différents de trois cubes puis compare leurs vues de dessus.','Plusieurs réponses possibles ; précise le placement des cubes avant de comparer les vues.',['SO05','SO08'],true),
      t('Réalise un développement de pavé droit puis découpe et plie-le.','Il comporte six rectangles ; les faces opposées ont les mêmes dimensions et le pliage ferme le solide.',['SO07','SO03'],true)
    ],
    transformations: [
      t('Sur quadrillage, place A puis son image A′ deux cases à droite et une case vers le haut.','La translation déplace chaque point de deux cases à droite et une vers le haut.',['TR03','TR08'],true),
      t('Trace un axe vertical. Place A deux cases à gauche puis construis son symétrique.','A′ est deux cases à droite de l’axe sur la même horizontale.',['TR04','TR09'],true),
      t('Place un point sur un axe de symétrie. Où se trouve son image ?','Elle se trouve au même point : un point de l’axe est invariant.',['TR04','PG06'],true),
      t('Sur quadrillage, place A deux cases à droite de O. Construis son image par un demi-tour autour de O.','L’image est deux cases à gauche de O, sur la même ligne.',['TR12','PG03'],true),
      t('Sur quadrillage, place A deux cases à droite de O. Tourne-le d’un quart de tour autour de O dans le sens inverse des aiguilles d’une montre.','L’image est deux cases au-dessus de O.',['TR13','PG03'],true),
      t('Un rectangle mesure 2 cm sur 5 cm. Donne les dimensions de son agrandissement de facteur 3.','Chaque longueur est multipliée par 3 : 6 cm sur 15 cm.',['TR10','PG05']),
      t('Découpe un motif asymétrique. Réalise une translation puis une symétrie avec un pliage ou un calque. Compare.','La translation fait glisser ; le pliage autour de l’axe donne l’image symétrique. Les longueurs restent identiques.',['TR01','TR06']),
      t('Crée une frise par translations et décris exactement le déplacement du motif.','Plusieurs frises conviennent ; direction, sens et distance du déplacement doivent être précisés.',['TR05','TR11','PG06'],true)
    ],
    reperage: [
      t('Sur un quadrillage, pars d’une case et avance de deux cases à droite puis trois en haut. Décris le trajet inverse.','Trois cases en bas puis deux à gauche ramènent au point de départ.',['RP02','RP07'],true),
      t('Dessine un tableau de 4 lignes et 4 colonnes. Numérote-les puis place une croix ligne 2, colonne 3.','La croix est à l’intersection de la deuxième ligne et de la troisième colonne.',['RP03','RP07'],true),
      t('Dans un repère usuel, place A(2 ; 1), B(2 ; 4) et C(5 ; 1). Quels points sont sur une même verticale ?','A et B ont la même abscisse 2 ; A et C ont la même ordonnée 1.',['RP05','RP06'],true),
      t('Dans un repère usuel, place P(−2 ; 1) et Q(1 ; −2). Explique le placement de P.','P est deux unités à gauche et une unité au-dessus de l’origine.',['RP05','RP06','PG06'],true),
      t('Dessine le plan simplifié d’une pièce et crée une légende pour trois objets.','La légende permet de reconnaître chaque symbole et leur position reste cohérente.',['RP01','RP04'],true),
      t('Un camarade décrit « à gauche de la table ». Pourquoi faut-il parfois préciser son point de vue ?','La gauche peut changer selon l’orientation de la personne ; un repère partagé évite l’ambiguïté.',['RP01','PG06']),
      t('Sur un repère usuel, pars de (1 ; 2), avance de 3 unités à droite puis de 2 vers le haut. Où arrives-tu ?','On arrive au point (4 ; 4).',['RP02','RP05','RP06'],true),
      t('Trace un petit parcours avec départ et arrivée. Écris les instructions puis demande à quelqu’un de les suivre.','La suite des instructions doit conduire à l’arrivée ; plusieurs parcours conviennent.',['RP02','RP04','RP07'],true)
    ],
    defis: [
      t('Une figure a quatre côtés égaux mais aucun angle droit. Peut-elle être un carré ? Explique.','Non : un carré doit aussi posséder quatre angles droits ; un losange non carré convient à la description.',['FP19','PG06','PG07']),
      t('Construis un rectangle de 6 cm sur 2 cm puis partage-le en deux carrés identiques. Est-ce possible ? Explique.','Non : deux carrés identiques juxtaposés formeraient un rectangle dont un côté est le double de l’autre, pas le triple.',['FP03','PG03','PG07'],true),
      t('Construis un rectangle de 6 cm sur 3 cm puis partage-le en deux carrés identiques.','Chaque carré mesure 3 cm de côté ; une ligne à 3 cm partage le côté de 6 cm.',['FP03','FP10','PG05'],true),
      t('Sur un quadrillage, pars de (0 ; 0). Va de 3 unités à droite puis de 2 vers le haut. Donne l’arrivée et le trajet retour.','Arrivée (3 ; 2) ; retour possible : 2 unités en bas puis 3 à gauche.',['RP02','RP05','PG05'],true),
      t('Imagine une boîte cubique. Combien de carrés faut-il pour couvrir exactement ses faces ? Justifie.','Six carrés de même taille : le cube a six faces carrées.',['SO02','SO04','PG06']),
      t('Un point est à 3 cases à gauche d’un axe vertical. Où est son image par symétrie ? Explique.','À 3 cases à droite, sur la même perpendiculaire à l’axe.',['TR09','PG06'],true),
      t('Un triangle a trois côtés de 4 cm. Un élève affirme qu’elle peut avoir un angle droit. Analyse son affirmation.','Non : elle est équilatérale et ses trois angles mesurent 60°.',['FP06','FP18','PG07']),
      t('Invente un défi qui impose deux propriétés géométriques. Échange-le puis vérifie une solution.','Plusieurs défis et réponses conviennent : contrôle séparément chacune des deux propriétés.',['PG01','PG02','PG04','PG06'])
    ]
  };
  const reinforcement = {
    figures: [
      t('Dessine un losange non carré et un parallélogramme qui ne soit pas un losange. Code leurs propriétés.','Le losange a quatre côtés égaux ; les deux figures ont deux paires de côtés opposés parallèles.',['FP07','FP08'],true),
      t('Découpe deux triangles de côtés 3, 4 et 5 cm, puis superpose-les en les tournant si nécessaire.','Ils sont superposables ; l’orientation ne change ni leurs longueurs ni leurs angles.',['FP06','TR01']),
      t('Dessine un triangle à trois angles de 60° puis indique sa famille.','Il est équilatéral.',['FP06','FP18'],true)
    ],
    'droites-angles': [
      t('Observe les lignes d’un quadrillage. Repère une paire de droites parallèles et une paire perpendiculaire ; vérifie à l’équerre.','Deux lignes horizontales distinctes sont parallèles ; une horizontale et une verticale sont perpendiculaires.',['FP05','PG05'],true),
      t('Trace deux demi-droites de même origine puis nomme l’angle et indique son sommet.','L’angle a pour sommet l’origine commune.',['FP02','FP13'],true),
      t('Trace un triangle obtus et construis une hauteur qui passe à l’extérieur.','Pour une hauteur issue d’un sommet aigu, prolonge le côté opposé et trace une perpendiculaire.',['FP14','PG03'],true)
    ],
    constructions: [
      t('Prépare un modèle : trace trois côtés d’un rectangle de 5 cm sur 3 cm. Sur une autre feuille, reproduis ces trois côtés puis complète le côté manquant à la règle.','Les extrémités libres doivent être reliées ; vérifie les longueurs et les angles droits.',['FP04','FP10','PG05'],true),
      t('Découpe un rectangle de 6 cm sur 4 cm en deux triangles identiques, puis reforme-le.','Une diagonale donne deux triangles rectangles superposables.',['FP03','FP04'],true),
      t('Dessine deux cercles de rayon 3 cm dont les centres sont distants de 4 cm. Marque les intersections.','Il existe deux intersections, chacune à 3 cm des deux centres.',['FP12','PG03'],true)
    ],
    solides: [
      t('Avec des pailles, construis deux solides différents : un cube et un prisme droit à base triangulaire. Compare les arêtes.','Cube : 12 ; prisme triangulaire : 9.',['SO03','SO09','SO02']),
      t('Observe un cylindre et un prisme droit. Quelles surfaces sont planes et lesquelles sont courbes ?','Le prisme a uniquement des faces planes ; le cylindre a deux bases planes et une surface latérale courbe.',['SO09']),
      t('Trouve un objet qui ressemble à une pyramide et explique comment distinguer sa base des faces latérales.','La base est un polygone ; les faces latérales triangulaires se rejoignent au sommet principal.',['SO01','SO02'])
    ],
    representations: [
      t('Sur papier isométrique, dessine trois cubes alignés puis compare ta représentation à un assemblage réel.','Les directions parallèles restent parallèles ; les cubes sont représentés de même taille.',['SO08','SO05'],true),
      t('Fabrique un pavé droit en papier de dimensions 2, 3 et 4 cm. Liste les dimensions des six faces avant de dessiner le développement.','Deux faces 2 × 3, deux 2 × 4, deux 3 × 4 ; les bords doivent coïncider au pliage.',['SO07','SO04'],true),
      t('Dessine une vue de dessus d’un cylindre droit posé sur sa base et une vue latérale orthogonale.','Vue de dessus : cercle ; vue latérale : rectangle.',['SO05','SO08'],true)
    ],
    transformations: [
      t('Découpe un carré et un rectangle non carré. Plie-les pour retrouver tous leurs axes de symétrie.','Carré : quatre axes ; rectangle non carré : deux axes.',['TR02','PG05']),
      t('Découpe un triangle quelconque. Marque un sommet O et fais tourner le triangle d’un quart de tour autour de O ; trace sa nouvelle position.','O reste fixe ; les autres sommets tournent de 90° dans le même sens et gardent leur distance à O.',['TR07','TR01'],true),
      t('Sur quadrillage, dessine un motif asymétrique et son image par symétrie autour d’un axe oblique à 45°. Vérifie au miroir ou au pliage.','Chaque point et son image sont à égale distance de l’axe sur une perpendiculaire.',['TR09','TR04'],true)
    ],
    reperage: [
      t('Dessine un repère orthonormé. Place A(−3 ; 2), B(0 ; −2) et C(2 ; 0), puis donne les coordonnées de trois autres points.','A est à gauche et en haut ; B est sur l’axe vertical ; C sur l’axe horizontal.',['RP05','RP06','RP07'],true),
      t('Oriente un plan de ta classe en utilisant la porte et le tableau. Donne deux indications à un camarade.','Le plan doit correspondre à la disposition réelle ; les repères doivent être partagés.',['RP04','RP01']),
      t('Trace un parcours de (−1 ; 1) à (2 ; −2) en deux déplacements horizontaux/verticaux.','Par exemple 3 unités à droite puis 3 unités vers le bas.',['RP02','RP05'],true)
    ],
    defis: [
      t('Une élève a construit un losange de quatre côtés égaux. Quelles informations supplémentaires faut-il vérifier pour dire que c’est un carré ?','Les angles doivent être droits.',['FP19','PG01','PG06']),
      t('Un triangle a un angle de 30° et un angle de 90°. Trouve le troisième et nomme sa famille.','60° : triangle rectangle.',['FP18','FP06','PG07']),
      t('Propose deux programmes différents pour construire un rectangle de 4 cm sur 2 cm. Vérifie les deux constructions.','Commencer par la longueur ou la largeur, construire les perpendiculaires et reporter les dimensions.',['FP10','PG04','PG05'],true)
    ]
  };
  // Série fixe complémentaire : réponses et pistes écrites à l'avance.
  const bank = {
    figures: [
      ['Un pentagone possède combien de sommets ?','5','4','6','Un pentagone a cinq côtés et cinq sommets.'],
      ['Quel quadrilatère a deux paires de côtés opposés parallèles ?','Parallélogramme','Triangle','Cercle','Le parallélogramme est un quadrilatère avec deux paires de côtés opposés parallèles.'],
      ['Un rectangle non carré est-il toujours un losange ?','Non','Oui','Seulement s’il a deux côtés longs','Un losange a quatre côtés égaux.'],
      ['Un triangle isocèle non équilatéral a combien de côtés égaux ?','2','1','3','Il a exactement deux côtés égaux dans ce cas.'],
      ['Un triangle a deux angles de 35° et 65°. Le troisième vaut…','80°','90°','100°','180 − 35 − 65 = 80.'],
      ['Tous les angles d’un triangle équilatéral mesurent…','60°','90°','45°','180 ÷ 3 = 60.'],
      ['Un polygone régulier a…','Tous ses côtés et angles égaux','Seulement ses côtés égaux','Seulement ses angles égaux','Les deux conditions sont nécessaires.'],
      ['Lequel n’est pas un polygone ?','Cercle','Pentagone','Losange','Le cercle a un contour courbe.'],
      ['Un carré vu sur la pointe devient-il un autre type de figure ?','Non','Oui, un triangle','Oui, un trapèze non parallélogramme','Tourner une figure conserve ses propriétés.'],
      ['Un hexagone a…','6 côtés','5 côtés','8 côtés','Hexa désigne six.'],
      ['Un triangle de côtés 4, 4 et 6 cm possède…','Au moins deux côtés égaux','Trois côtés égaux','Trois côtés différents','Les côtés de 4 cm sont égaux.'],
      ['Un triangle avec deux angles de 45° est…','Rectangle isocèle','Équilatéral','Obtusangle','Le troisième angle est de 90° ; les deux angles égaux ont des côtés opposés égaux.'],
      ['Deux figures superposables ont…','Même forme et même taille','Même taille mais toujours des formes différentes','Toujours la même orientation','Elles peuvent être tournées ou retournées.'],
      ['Un carré non tourné a combien d’axes de symétrie ?','4','2','1','Deux diagonales et deux droites joignant les milieux opposés.'],
      ['Un point au centre du disque appartient-il au cercle de rayon 3 cm ?','Non','Oui','Seulement si le diamètre vaut 6 cm','Le centre est à distance nulle du centre, pas à 3 cm.']
    ],
    'droites-angles': [
      ['Un angle de 89° est…','Aigu','Droit','Obtus','89 est inférieur à 90.'],
      ['Un angle de 91° est…','Obtus','Aigu','Plat','91 est entre 90 et 180.'],
      ['Combien d’extrémités possède une demi-droite ?','1','0','2','Elle part d’une origine et se prolonge sans fin.'],
      ['(AB) représente…','Une droite','Un segment','Un angle','Les parenthèses désignent une droite.'],
      ['[AB) représente…','Une demi-droite','Un segment','Une droite','Elle part de A et passe par B.'],
      ['Deux droites distinctes du plan se coupent en un point. Elles sont…','Sécantes','Parallèles','Forcément perpendiculaires','Des droites sécantes ne sont pas forcément perpendiculaires.'],
      ['Quel outil mesure un angle de 65° ?','Rapporteur','Règle seule','Compas seul','Le rapporteur mesure les angles.'],
      ['La bissectrice partage un angle de 80° en…','Deux angles de 40°','Deux angles de 80°','Un angle de 20° et un de 60°','Les deux mesures sont égales.'],
      ['Le milieu d’un segment de 9 cm est à quelle distance d’une extrémité ?','4,5 cm','9 cm','3 cm','9 ÷ 2 = 4,5.'],
      ['Un point de la médiatrice de [AB] est…','À même distance de A et B','Toujours confondu avec A','Toujours sur [AB]','La médiatrice est l’ensemble des points équidistants.'],
      ['Une hauteur passe par un sommet et…','Est perpendiculaire à la droite du côté opposé','Est toujours parallèle à la base','Passe toujours par le milieu du côté opposé','La hauteur dépend de la perpendicularité.'],
      ['Deux angles adjacents forment un angle plat. L’un mesure 65°. L’autre vaut…','115°','125°','25°','180 − 65 = 115.'],
      ['Deux droites perpendiculaires à une même droite sont distinctes. Elles sont…','Parallèles','Sécantes','Perpendiculaires entre elles','Elles ont la même direction.'],
      ['Un angle droit représente quelle fraction d’un tour ?','Un quart','Un demi','Trois quarts','90° sur 360° = un quart.'],
      ['Deux droites distinctes parallèles ont combien de points communs ?','0','1','2','Elles ne se coupent pas.']
    ],
    constructions: [
      ['Quelle ouverture du compas pour un diamètre de 14 cm ?','7 cm','14 cm','28 cm','Le rayon vaut la moitié du diamètre.'],
      ['Un rayon de 2,5 cm donne un diamètre de…','5 cm','2,5 cm','1,25 cm','2 × 2,5 = 5.'],
      ['Pour reporter une longueur inchangée, on peut utiliser…','Un compas','Un rapporteur seul','Une équerre seule','Le compas garde l’écartement.'],
      ['Pour construire un carré de 6 cm, les perpendiculaires aux extrémités du premier côté doivent être tracées…','Du même côté du segment','De côtés opposés','N’importe où','Les deux nouveaux sommets sont du même côté.'],
      ['Peut-on construire un triangle avec 3, 4 et 5 cm ?','Oui, ces trois longueurs sont possibles','Non, 3 + 4 est trop petit','Seulement si les trois longueurs sont égales','3 + 4 > 5.'],
      ['Un triangle de côtés 2, 3 et 5 cm est-il non aplati ?','Non','Oui','Seulement avec un compas','2 + 3 = 5 : les points sont alignés.'],
      ['Pour reproduire un modèle, que faut-il relever ?','Les mesures et les relations entre les éléments','Seulement sa couleur','Seulement son orientation','Il faut préserver les contraintes.'],
      ['Une diagonale partage un rectangle en…','Deux triangles rectangles','Deux cercles','Deux quadrilatères','Chaque triangle contient un angle droit.'],
      ['Deux carrés de côté 3 cm accolés par un côté entier forment…','Un rectangle de 6 cm sur 3 cm','Un carré de 6 cm','Un triangle','Les deux carrés sont juxtaposés.'],
      ['Le compas est ouvert à 4 cm. Tous les points tracés sont à…','4 cm du centre','8 cm du centre','2 cm du centre','L’ouverture représente le rayon.'],
      ['Un carré de 4 cm a combien de côtés de 4 cm ?','4','2','3','Tous les côtés sont égaux.'],
      ['Les diagonales d’un carré relient…','Des sommets opposés','Des sommets consécutifs','Des milieux de côtés','Une diagonale joint deux sommets non consécutifs.'],
      ['Une figure composée de deux triangles peut-elle former un rectangle ?','Oui','Jamais','Seulement si les triangles sont équilatéraux','Deux triangles rectangles adaptés peuvent être assemblés.'],
      ['Quel codage indique deux longueurs égales ?','Même marque sur les deux segments','Petit carré dans un angle','Point au milieu d’une droite sans autre marque','Des marques identiques indiquent l’égalité.'],
      ['Deux cercles de rayon 2 cm ont leurs centres distants de 6 cm. Combien d’intersections ?','0','1','2','Le total des rayons est inférieur à la distance des centres.']
    ],
    solides: [
      ['Quel solide a deux bases circulaires planes ?','Cylindre droit','Cube','Pyramide à base carrée','Les bases du cylindre sont des disques.'],
      ['Combien d’arêtes a une pyramide à base carrée ?','8','5','12','Quatre arêtes de base et quatre latérales.'],
      ['Combien de sommets a cette pyramide à base carrée ?','5','4','8','Quatre sommets de base et un sommet principal.'],
      ['Un prisme droit à base triangulaire a combien d’arêtes ?','9','8','12','Trois sur chaque base et trois latérales.'],
      ['Combien de sommets a un prisme à base triangulaire ?','6','5','9','Chaque base possède trois sommets.'],
      ['Les faces opposées d’un pavé droit sont…','Parallèles et superposables','Toujours perpendiculaires','Toujours triangulaires','Les faces opposées ont les mêmes dimensions.'],
      ['Sur un cube, deux faces voisines se rencontrent le long…','D’une arête','D’un disque','D’une diagonale de face','Une arête sépare deux faces voisines.'],
      ['Un cube est-il un polyèdre ?','Oui','Non','Seulement s’il est transparent','Ses faces sont des polygones.'],
      ['Quel solide possède une surface latérale courbe ?','Cylindre','Prisme droit triangulaire','Cube','Le cylindre n’est pas un polyèdre.'],
      ['Combien de bâtonnets faut-il pour le squelette d’un cube ?','12','6','8','Un bâtonnet par arête.'],
      ['Combien de jonctions faut-il pour le squelette d’un cube ?','8','12','6','Une jonction par sommet.'],
      ['Un cube posé sur une table possède toujours combien de faces ?','6','5','3','Une face cachée existe toujours.'],
      ['La base d’une pyramide à base triangulaire est…','Un triangle','Un carré','Un disque','Son nom précise la forme de la base.'],
      ['Un prisme droit à base carrée possède combien de faces ?','6','5','8','Deux bases et quatre rectangles.'],
      ['Un pavé droit de dimensions toutes différentes a…','Trois paires de faces identiques','Six faces carrées','Deux faces triangulaires','Les faces opposées sont superposables.']
    ],
    representations: [
      ['Une vue de dessus d’un cube placé sur une face donne…','Un carré','Un triangle','Un hexagone','On regarde perpendiculairement à la face supérieure.'],
      ['Deux cubes alignés verticalement ont quelle silhouette de face ?','Deux carrés superposés','Deux carrés côte à côte','Un triangle','La hauteur est doublée.'],
      ['Une vue de dessus de ces deux cubes alignés verticalement donne…','Un carré','Deux carrés','Un rectangle deux fois plus large','Le cube supérieur masque l’autre.'],
      ['Combien de faces doit contenir un développement de pavé droit ?','6','4','8','Il a six faces.'],
      ['Les faces d’un développement de cube doivent avoir…','La même taille','Des tailles toutes différentes','Des formes triangulaires','Le cube a six carrés identiques.'],
      ['Une bande de six carrés alignés ferme-t-elle un cube ?','Non','Oui','Oui si le papier est épais','Les faces se chevauchent au pliage.'],
      ['Combien de rectangles latéraux dans le développement d’un prisme triangulaire droit ?','3','2','4','La base a trois côtés.'],
      ['Un dessin isométrique conserve visuellement le parallélisme des arêtes ?','Oui','Non','Uniquement les arêtes verticales','Les directions parallèles restent parallèles.'],
      ['Quelle représentation aide à connaître la disposition vue du haut ?','Vue de dessus','Vue de face seule','Développement seul','La vue de dessus montre la silhouette selon cette direction.'],
      ['Une vue de face détermine-t-elle toujours un solide unique ?','Non','Oui','Uniquement si le dessin est coloré','Des assemblages différents peuvent avoir la même vue.'],
      ['Un développement valide doit se fermer…','Sans chevauchement des faces','Avec deux faces superposées','Avec un trou obligatoire','Toutes les faces prennent leur place.'],
      ['Deux bords à réunir lors d’un pliage doivent avoir…','La même longueur','Des longueurs différentes','Une longueur nulle','Leurs longueurs correspondent.'],
      ['Un pavé 2 × 3 × 4 cm possède combien de faces de 3 × 4 cm ?','2','1','4','Les deux faces opposées ont ces dimensions.'],
      ['Un cylindre droit a quelle silhouette latérale orthogonale ?','Rectangle','Disque','Triangle','L’axe et les génératrices délimitent une silhouette rectangulaire.'],
      ['Que peut représenter un trait pointillé dans une perspective ?','Une arête cachée','Une arête absente','Un angle plus grand','Cette convention signale une arête masquée.']
    ],
    transformations: [
      ['Une symétrie centrale correspond à…','Un demi-tour','Un quart de tour','Une translation','Le centre est le milieu entre point et image.'],
      ['Une rotation de 90° vaut…','Un quart de tour','Un demi-tour','Un tour complet','90° est un quart de 360°.'],
      ['Une rotation de 270° vaut…','Trois quarts de tour','Un quart de tour','Deux tours','270 ÷ 360 = 3/4.'],
      ['Une figure de longueur 8 cm réduite de facteur 0,5 donne…','4 cm','16 cm','7,5 cm','8 × 0,5 = 4.'],
      ['Un agrandissement de facteur 3 transforme un côté de 4 cm en…','12 cm','7 cm','1 cm','4 × 3 = 12.'],
      ['Un angle de 60° devient quel angle après un agrandissement proportionnel ?','60°','120°','30°','Les angles sont conservés.'],
      ['Un rectangle non carré a combien d’axes de symétrie ?','2','4','0','Ce sont les axes passant par les milieux des côtés opposés.'],
      ['Un triangle équilatéral a combien d’axes ?','3','1','2','Chaque sommet et le milieu du côté opposé définissent un axe.'],
      ['Un point de l’axe miroir…','Reste à sa place','Se déplace toujours à gauche','Se déplace toujours à droite','Sa distance à l’axe est nulle.'],
      ['Le centre d’une rotation non nulle…','Reste fixe','Se déplace toujours','Devient l’origine d’une translation','La rotation tourne autour de ce point.'],
      ['Pour décrire une rotation, quelles informations faut-il ?','Centre, angle et sens','Seulement la couleur','Seulement la taille','Ces données définissent la rotation.'],
      ['Une translation conserve…','La direction des côtés correspondants','Toujours la position de chaque sommet','Seulement le nombre de sommets','Tous les points se déplacent de la même façon.'],
      ['Un demi-tour de centre O envoie A au point A′. O est…','Le milieu de [AA′] si A est différent de O','Toujours A','Toujours à l’extérieur de [AA′]','La symétrie centrale place les points à égale distance de O.'],
      ['Une frise est obtenue en…','Répétant un motif selon une direction','Agrandissant au hasard chaque motif','Effaçant le motif','La répétition est organisée.'],
      ['Un pavage couvre une surface…','Sans trou ni chevauchement','Avec des trous réguliers obligatoires','Avec recouvrement obligatoire','Les pièces s’ajustent.']
    ],
    reperage: [
      ['L’abscisse de (−2 ; 5) vaut…','−2','5','2','Le premier nombre est l’abscisse.'],
      ['L’ordonnée de (3 ; −4) vaut…','−4','3','4','Le second nombre est l’ordonnée.'],
      ['Le point (0 ; 4) est placé sur…','L’axe vertical','L’axe horizontal','Aucun axe','Son abscisse est nulle.'],
      ['Le point (5 ; 0) est placé sur…','L’axe horizontal','L’axe vertical','Aucun axe','Son ordonnée est nulle.'],
      ['L’origine d’un repère usuel est…','(0 ; 0)','(1 ; 1)','(0 ; 1)','C’est l’intersection des axes.'],
      ['En partant de (2 ; 2), avance de 2 vers le haut. Où arrives-tu ?','(2 ; 4)','(4 ; 2)','(2 ; 0)','On augmente l’ordonnée.'],
      ['En partant de (4 ; 3), avance de 3 vers la gauche. Où arrives-tu ?','(1 ; 3)','(7 ; 3)','(4 ; 0)','On diminue l’abscisse.'],
      ['Les points (2 ; 1) et (2 ; 5) sont sur…','Une même verticale','Une même horizontale','Deux diagonales obligatoires','Ils ont la même abscisse.'],
      ['Les points (1 ; 3) et (5 ; 3) sont sur…','Une même horizontale','Une même verticale','L’axe vertical','Ils ont la même ordonnée.'],
      ['Un repère orthonormé possède…','Des axes perpendiculaires et la même unité sur les deux axes','Des axes parallèles','Deux axes sans graduation','Ce sont les deux conditions.'],
      ['Pour retrouver une case, il faut connaître…','La ligne et la colonne selon une convention','Seulement la couleur du tableau','Uniquement le nombre de lignes','Deux indications localisent une case.'],
      ['Pour revenir après 4 cases vers la droite, on peut avancer…','4 cases vers la gauche','4 cases vers le haut','2 cases vers la droite','Il faut inverser le déplacement.'],
      ['Un plan et l’espace réel se correspondent grâce…','Aux repères et à l’orientation','Uniquement au format du papier','Seulement à la couleur du plan','Des repères communs permettent de se situer.'],
      ['Que signifie généralement (−3 ; −2) ?','3 unités à gauche et 2 en bas','3 unités à droite et 2 en haut','2 unités à gauche et 3 en bas','Les coordonnées négatives indiquent gauche et bas.'],
      ['De (1 ; 1) à (4 ; 3), le déplacement est…','3 à droite et 2 en haut','4 à droite et 3 en haut','3 à gauche et 2 en bas','4 − 1 = 3 et 3 − 1 = 2.']
    ],
    defis: [
      ['Deux longueurs de 4 et 5 cm peuvent-elles former un triangle avec 10 cm ?','Non','Oui','Seulement un triangle équilatéral','4 + 5 < 10.'],
      ['Deux carrés identiques de 4 cm accolés par un côté forment…','Un rectangle de 8 cm sur 4 cm','Un carré de 8 cm','Un rectangle de 4 cm sur 2 cm','Les longueurs s’ajoutent dans une direction.'],
      ['Un rectangle de 8 cm sur 4 cm peut-il être décomposé en deux carrés identiques ?','Oui','Non','Seulement en quatre carrés','Deux carrés de 4 cm juxtaposés conviennent.'],
      ['Un triangle a un angle de 90° et un de 35°. Le troisième vaut…','55°','65°','45°','180 − 90 − 35 = 55.'],
      ['Un rectangle est agrandi de facteur 2 : ses côtés correspondants mesurent…','Deux fois leur longueur initiale','Quatre fois leur longueur initiale','La même longueur','Le facteur multiplie chaque longueur.'],
      ['Un solide a six faces carrées identiques : lequel convient ?','Cube','Pyramide à base carrée','Prisme triangulaire','Le cube correspond à cette description.'],
      ['Un élève mesure un segment à partir du bord de la règle au lieu du zéro. Que vérifier ?','La distance entre le zéro et le bord','La couleur du trait','L’orientation de la feuille','Le point initial doit correspondre à la graduation de référence.'],
      ['Pour déterminer si un carré est un losange, quelle propriété vérifier ?','Quatre côtés égaux','Uniquement deux angles droits','Trois sommets','Le losange est défini par ses côtés égaux.'],
      ['Un point est à 2 cm de A et 2 cm de B, distants de 6 cm. Existe-t-il ?','Non','Oui, deux points','Oui, un seul point','2 + 2 < 6.'],
      ['Un triangle équilatéral de côté 5 cm est agrandi de facteur 2. Ses angles deviennent…','60° chacun','120° chacun','30° chacun','L’agrandissement conserve les angles.'],
      ['Quelle information manque pour définir une rotation de 90° autour de O ?','Le sens','Le nombre de côtés de la figure','La couleur de la figure','Horaire et antihoraire donnent des résultats généralement différents.'],
      ['Un quadrillage possède des directions perpendiculaires. Quel outil permet de le contrôler sur papier ?','Équerre','Compas seul','Rapporteur sans graduation','L’équerre vérifie les angles droits.'],
      ['Un point est à égale distance de deux extrémités d’un segment. Sur quelle droite se trouve-t-il ?','La médiatrice','Toujours la droite du segment','Toujours une parallèle au segment','C’est la propriété de la médiatrice.'],
      ['Pour prouver qu’un développement convient, quel contrôle est pertinent ?','Le plier et contrôler la fermeture','Compter seulement les couleurs','Le tourner sans le plier','Les faces doivent se refermer sans chevauchement.'],
      ['Une figure semble avoir quatre côtés égaux. Quelle vérification est pertinente ?','Mesurer ou utiliser le codage fourni','Se fier seulement à l’apparence','La tourner jusqu’à ce qu’elle paraisse carrée','Une propriété doit être vérifiée.']
    ]
  };
  const practiceBank = {
    figures: [
      ['Dessine trois quadrilatères : un rectangle non carré, un losange non carré et un carré.','Vérifie les angles droits et l’égalité des côtés de chacun.','FP07 FP08 FP19',true],
      ['Trace un hexagone quelconque. Numérote ses sommets et vérifie le nombre de côtés.','Six sommets et six côtés.','FP01 FP02',true],
      ['Dessine un triangle avec trois côtés différents. Compare-le à un triangle isocèle.','Le premier a trois longueurs différentes ; l’autre en a au moins deux égales.','FP06 FP08',true],
      ['Sur une feuille, dessine un triangle de 4 cm, 4 cm et 5 cm. Code les côtés égaux.','C’est un triangle isocèle ; les deux côtés de 4 cm reçoivent le même code.','FP06 FP08',true],
      ['Dessine un carré incliné par rapport au bord de la feuille. Contrôle ses propriétés.','Quatre côtés égaux, quatre angles droits quelle que soit son orientation.','FP08 FP19',true],
      ['Trouve dans la classe un exemple de disque et un objet dont le contour est un cercle. Explique.','Le disque inclut la surface intérieure, le cercle seulement son bord.','FP01 PG06',false],
      ['Un triangle possède un angle de 110° et un de 30°. Calcule le troisième.','40°, car 180 − 110 − 30 = 40.','FP18',false],
      ['Dessine un parallélogramme qui n’a ni quatre côtés égaux ni quatre angles droits.','Deux paires de côtés opposés parallèles, mais pas un losange ni un rectangle.','FP07 FP19',true],
      ['Découpe une figure et retourne-la. Écris ce qui est conservé.','Les longueurs, angles, nombre de sommets et forme restent identiques.','FP08 TR01',false],
      ['Classe carré, rectangle et parallélogramme dans des familles emboîtées.','Carrés inclus dans rectangles, rectangles inclus dans parallélogrammes.','FP19 PG02',true]
    ],
    'droites-angles': [
      ['Trace une droite (AB), puis une demi-droite [CD) et un segment [EF].','Indique les extrémités et distingue les prolongements.','FP02 PG03',true],
      ['Trace trois droites parallèles espacées de 2 cm.','Vérifie l’écart perpendiculaire entre les droites voisines.','FP09 PG05',true],
      ['Trace une droite oblique et place un point en dehors. Construis la perpendiculaire passant par ce point.','Elle coupe la droite à 90° et contient le point.','FP09 PG03',true],
      ['Construis au rapporteur des angles de 25°, 90° et 145°. Classe-les.','Aigu, droit, obtus.','FP13 PG03',true],
      ['Dessine un angle plat et partage-le par une demi-droite en un angle aigu et un angle obtus.','Par exemple 50° et 130° ; leur somme est 180°.','FP13',true],
      ['Trace un segment de 8 cm puis sa médiatrice. Marque un point dessus et mesure ses distances aux extrémités.','Milieu à 4 cm ; les deux distances mesurées sont égales.','FP15 PG05',true],
      ['Construis au rapporteur un angle de 100°, puis sa bissectrice.','Les angles obtenus mesurent 50° chacun.','FP16 PG03',true],
      ['Trace un triangle rectangle et les trois hauteurs. Observe.','Deux hauteurs se confondent avec les côtés de l’angle droit ; la troisième part du sommet droit vers l’hypoténuse.','FP14 PG05',true],
      ['Repère dans un rectangle deux paires de côtés parallèles et deux côtés perpendiculaires. Code-les.','Les côtés opposés sont parallèles et les côtés adjacents perpendiculaires.','FP05 FP08',true],
      ['Explique pourquoi deux droites qui ne se croisent pas sur le dessin peuvent être sécantes.','Leurs prolongements peuvent se couper en dehors de la feuille.','FP05 PG06',false]
    ],
    constructions: [
      ['Trace trois segments de 2,7 cm, 5,4 cm et 7,1 cm puis échange ta feuille pour vérifier.','Utilise le zéro de la règle et contrôle chaque longueur.','PG03 PG05',true],
      ['Trace deux cercles concentriques de rayons 2 cm et 4 cm.','Les deux cercles ont le même centre ; diamètres 4 et 8 cm.','FP12 PG03',true],
      ['Construis un carré de 5 cm puis trace ses deux diagonales.','Les diagonales joignent les sommets opposés et se coupent en leur milieu.','FP10 PG05',true],
      ['Construis un triangle équilatéral de côté 6 cm puis contrôle ses trois côtés.','Les trois distances sont 6 cm.','FP11 PG05',true],
      ['Fais un croquis coté puis construis un rectangle de 8 cm sur 4 cm.','Contrôle les quatre angles droits et les longueurs opposées.','FP17 FP10',true],
      ['Crée un modèle composé de quatre carrés identiques accolés, puis copie-le en laissant un côté manquant. Demande à un camarade de le compléter.','Le côté manquant est un segment à replacer conformément au modèle.','FP04 FP03',true],
      ['Dessine un rectangle de 6 cm sur 4 cm, partage-le en trois rectangles identiques verticaux.','Chaque petit rectangle mesure 2 cm sur 4 cm.','FP03 FP10',true],
      ['Construis un triangle de côtés 4, 5 et 6 cm avec le compas.','Les arcs issus des deux extrémités du côté de 6 cm ont des rayons 4 et 5 cm.','PG03 PG05',true],
      ['Trace un cercle de rayon 2 cm puis reporte ce rayon six fois sur le contour. Relie les points successifs.','Les points forment un hexagone régulier.','FP12 FP08 PG03',true],
      ['Invente une figure composée d’un carré et d’un triangle qui partagent un côté entier. Écris un programme.','Indique les longueurs et de quel côté construire le triangle.','FP03 FP17 PG06',true]
    ],
    solides: [
      ['Compare une pyramide à base triangulaire à une pyramide à base carrée. Compte les faces.','Quatre faces pour la première, cinq pour la seconde.','SO01 SO02',false],
      ['Observe un cube et marque chacune de ses douze arêtes une seule fois avec un fil ou un repère.','Douze arêtes ; organiser le comptage par quatre en haut, quatre en bas et quatre verticales.','SO02 PG05',false],
      ['Avec des pailles, construis un prisme droit à base triangulaire.','Neuf arêtes et six jonctions ; deux triangles parallèles.','SO03 SO09',false],
      ['Dessine un cube posé sur une face et indique une paire de faces opposées.','Par exemple haut et bas ; elles sont parallèles.','SO02 SO08',true],
      ['Observe une boîte de conserve. Repère ses deux bases et sa surface latérale.','Deux disques plans et une surface courbe.','SO09',false],
      ['Compare une pyramide et un prisme triangulaire en expliquant la forme de leurs faces.','La pyramide a un sommet principal ; le prisme a deux bases identiques.','SO01 SO09 PG06',false],
      ['Avec des cubes identiques, fabrique un pavé de 2 × 2 × 3 cubes. Combien de cubes ?','12 cubes, car 2 × 2 × 3 = 12.','SO03 PG05',false],
      ['Construis deux pavés différents avec exactement huit petits cubes.','Par exemple 2 × 2 × 2 et 1 × 2 × 4.','SO03 PG04',false],
      ['Classe cinq objets de la classe selon leur forme géométrique approchée.','Justifie par les faces, arêtes, bases ou surfaces courbes.','SO01 SO09 PG06',false],
      ['Un élève compte seulement les trois faces visibles d’un cube. Explique son erreur.','Trois autres faces sont cachées dans cette vue ; le nombre total est six.','SO02 SO05 PG06',false]
    ],
    representations: [
      ['Dessine un développement composé de quatre carrés en ligne, d’un carré au-dessus du deuxième et d’un au-dessous du deuxième. Plie.','Les six carrés forment un cube.','SO06 SO04',true],
      ['Dessine deux développements distincts de cube et vérifie-les par pliage.','Plusieurs configurations possibles, chacune ferme six faces sans chevauchement.','SO06 PG05',true],
      ['Construis une boîte rectangulaire 2 × 2 × 4 cm à partir d’un patron.','Deux carrés 2 × 2 et quatre rectangles 2 × 4.','SO07 SO04',true],
      ['Dessine un prisme droit à base triangulaire en perspective, puis dessine sa vue selon l’axe des bases.','La vue selon l’axe des bases donne un triangle.','SO08 SO05',true],
      ['Empile trois cubes verticalement. Dessine leurs vues de face et de dessus.','Trois carrés superposés de face, un carré du dessus.','SO05 SO08',true],
      ['Dispose trois cubes en L sur une seule couche. Dessine la vue de dessus.','Trois carrés formant un L.','SO05 SO08',true],
      ['Compare un assemblage de deux cubes vertical et le même assemblage couché.','Les silhouettes de face et de dessus peuvent changer selon l’orientation.','SO05 PG06',false],
      ['Réalise un dessin isométrique d’un pavé composé de deux cubes côte à côte.','Les directions parallèles restent parallèles et le dessin montre les deux cubes.','SO08',true],
      ['Dessine les faces du patron d’un prisme droit dont la base est un triangle de côtés 3, 4, 5 cm et la hauteur 4 cm.','Deux triangles 3-4-5 ; rectangles 3×4, 4×4, 5×4. Assemble puis plie.','SO10 SO04',true],
      ['Donne un exemple de deux assemblages différents ayant la même vue de dessus.','Un cube et deux cubes empilés ont une vue de dessus identique.','SO05 PG07',true]
    ],
    transformations: [
      ['Trace un triangle quelconque puis translate-le de 2 cases à gauche et 3 vers le haut.','Chaque sommet subit les deux composantes du même déplacement.','TR08 TR03',true],
      ['Trace une figure asymétrique et sa symétrique autour d’un axe horizontal.','Chaque paire de points est alignée verticalement et à égale distance de l’axe.','TR09 TR04',true],
      ['Trace un triangle puis tourne-le de 90° dans le sens horaire autour d’un de ses sommets.','Le sommet choisi reste fixe et les distances au centre sont conservées.','TR13 TR07',true],
      ['Trace un segment de 4 cm puis sa symétrie centrale autour d’un point extérieur.','Le centre est le milieu entre chacune des extrémités et son image.','TR12 TR11',true],
      ['Sur quadrillage, dessine une figure de 6 cases de largeur et 4 de hauteur puis réduis-la de moitié.','Largeur 3 et hauteur 2 ; toutes les autres longueurs sont aussi divisées par deux.','TR10 PG05',true],
      ['Utilise un calque pour comparer une translation et une rotation d’un même motif.','Même forme et taille ; la rotation change les directions par rapport au centre, la translation conserve les directions.','TR01 TR06 TR07',false],
      ['Dessine un triangle équilatéral et retrouve ses axes de symétrie.','Trois axes passant chacun par un sommet et le milieu du côté opposé.','TR02 PG05',true],
      ['Dessine un rectangle non carré et indique son centre de symétrie.','Intersection des diagonales ; un demi-tour ramène la figure sur elle-même.','TR12 TR02',true],
      ['Crée un pavage de carrés de deux couleurs avec un motif répété.','La surface doit être couverte sans trous ni chevauchements.','TR05 TR11',true],
      ['Dessine un triangle rectangle quelconque avec un côté horizontal. Construis son image après un quart de tour puis explique le sens choisi.','L’image dépend du centre et du sens annoncés ; les longueurs sont conservées.','TR07 TR13 PG06',true]
    ],
    reperage: [
      ['Trace un repère orthonormé et place quatre points ayant pour abscisse 2.','Ils sont sur la même verticale x = 2.','RP05 RP06',true],
      ['Place quatre points ayant pour ordonnée −1. Relie-les dans l’ordre des abscisses.','Ils se trouvent sur une même horizontale.','RP05 RP06',true],
      ['Place A(0 ; 3), B(−3 ; 0), C(0 ; −3), D(3 ; 0) puis relie-les dans cet ordre.','Les quatre points forment un carré incliné de 45° dans le repère orthonormé.','RP06 FP08',true],
      ['Trace un parcours de (0 ; 0) à (4 ; 3) avec deux déplacements différents.','Par exemple 4 unités à droite puis 3 en haut.','RP02 RP05',true],
      ['Dessine une grille de six lignes et six colonnes ; invente deux coordonnées de cases et échange-les.','Les deux personnes doivent utiliser la même convention de repérage.','RP03 RP07',true],
      ['Dessine le plan de deux espaces voisins (par exemple classe et couloir) et indique une direction de passage.','Le plan indique les entrées et les repères reconnaissables.','RP01 RP04 RP02',true],
      ['Place A(−2 ; −3). Quel trajet permet de rejoindre l’origine ?','Deux unités à droite puis trois vers le haut, ou l’inverse.','RP05 RP06',true],
      ['Déplace un objet sur un quadrillage et dicte trois étapes à un camarade.','Le camarade doit reproduire l’arrivée à partir du même départ.','RP01 RP02 RP07',false],
      ['Dessine un repère gradué de deux en deux. Place A(4 ; 6) et B(−2 ; 2).','Respecte l’unité : deux unités par graduation sur les deux axes.','RP05 RP06',true],
      ['Deux amis regardent une table depuis des côtés opposés. Explique pourquoi leur gauche peut différer.','Le repérage relatif dépend du point de vue ; convenir d’un repère fixe.','RP01 PG06',false]
    ],
    defis: [
      ['Construis un carré de 4 cm puis un triangle équilatéral extérieur sur un de ses côtés. Combien de côtés extérieurs de 4 cm ?','Cinq : trois du carré et deux du triangle.','FP03 FP11 PG07',true],
      ['Deux points sont distants de 5 cm. Cherche un point à 3 cm du premier et 4 cm du second.','Deux intersections possibles ; la construction forme un triangle rectangle de côtés 3, 4, 5 cm.','PG03 PG05',true],
      ['Un robot part de (−2 ; 1), se déplace de 5 à droite puis 2 en bas. Écris les coordonnées finales.','(3 ; −1).','RP02 RP05 PG05',true],
      ['Imagine une boîte 2 × 3 × 5 cm. Prépare la liste des faces nécessaires à son développement.','Deux 2×3, deux 2×5 et deux 3×5.','SO07 PG01 PG02',false],
      ['Un triangle a un angle de 90° et deux côtés égaux. Calcule les deux autres angles.','45° et 45°.','FP06 FP18 PG07',false],
      ['Un camarade dessine une figure miroir en déplaçant tous les points de 3 cases à droite. Quelle erreur possible ?','Ce déplacement est une translation ; une symétrie axiale dépend des distances et perpendiculaires à l’axe.','TR06 PG06 PG07',false],
      ['Construis un rectangle de 9 cm sur 3 cm. Peut-on le partager en trois carrés identiques ?','Oui : trois carrés de côté 3 cm.','FP03 FP10 PG05',true],
      ['Invente deux indices suffisants pour faire reconnaître un triangle équilatéral. Vérifie avec un autre exemple.','Par exemple trois côtés et trois longueurs égales.','FP06 PG01 PG06',false],
      ['Propose un modèle en cubes et demande à un camarade de le reconstruire à partir de deux vues. Discute si une troisième vue est nécessaire.','Deux vues peuvent être insuffisantes ; vérifier les assemblages possibles.','SO05 SO03 PG07',true],
      ['Écris un programme combinant un cercle, une perpendiculaire et un carré. Échange-le puis vérifie les constructions.','Plusieurs programmes possibles ; mesures, position et ordre des étapes doivent être explicites.','PG01 PG02 PG03 PG04 PG05 PG06',true]
    ]
  };
  for (const theme of themes) { theme.questions.push(...additional[theme.id], ...bank[theme.id].map(([prompt,answer,a,b,explanation])=>q(prompt,answer,[a,b],explanation))); theme.tasks.push(...extraTasks[theme.id],...reinforcement[theme.id], ...practiceBank[theme.id].map(([prompt,guidance,codes,sketch])=>t(prompt,guidance,codes.split(" "),sketch))); }
  if (typeof module !== 'undefined' && module.exports) module.exports = themes;
  else root.EspaceThemes = themes;
})(typeof globalThis === 'undefined' ? this : globalThis);
