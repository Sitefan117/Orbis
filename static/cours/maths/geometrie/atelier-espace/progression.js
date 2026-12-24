(function(){
const plans=`
FP01|Suivre un contour fermé|Trie des formes découpées tournées.|Nomme carré, rectangle, triangle et cercle dans plusieurs orientations.|Superpose les modèles.|Décrire côtés et sommets, FP02.
FP02|Nommer les figures, FP01|Montre un sommet, un côté et un angle.|Distingue et compte ces éléments sur deux polygones.|Surligner les segments et marquer leurs jonctions.|Décrire les propriétés, FP08.
FP03|Identifier les figures, FP01|Compose un carré avec deux triangles rectangles identiques.|Assemble et décompose en conservant les contours.|Manipuler des pièces découpées.|Résoudre un défi, PG07.
FP04|Repérer les sommets, FP02, et aligner la règle|Termine un modèle quadrillé à deux côtés manquants.|Relie les bons sommets sans dépasser.|Compter les intervalles avant de tracer.|Construire une figure, FP10.
FP05|Repérer deux directions|Trie des couples de droites selon leur disposition.|Reconnaît parallélisme et perpendicularité même après rotation.|Superposer une équerre ou prolonger les traits.|Construire, FP09.
FP06|Compter côtés et repérer l’angle droit|Trie trois triangles tournés selon les angles et longueurs.|Accepte plusieurs propriétés simultanées.|Vérifier avec équerre et compas.|Construire, FP11.
FP07|Reconnaître les parallèles, FP05|Compare rectangle, losange et parallélogramme.|Repère côtés opposés parallèles et longueurs égales.|Coder les propriétés sur calque.|Classer les familles, FP19.
FP08|Nommer les éléments, FP02|Décris une figure cachée à un camarade.|Utilise côtés, angles et symétries de manière vérifiable.|Faire reconstruire à partir de la description.|Justifier une classification, FP19.
FP09|Identifier l’angle droit et tracer à la règle|Trace une perpendiculaire par un point hors d’une droite.|Aligne correctement l’équerre et contrôle la perpendicularité.|Montrer le glissement de l’équerre contre une règle.|Construire un rectangle, FP10.
FP10|Parallèles, angles droits et mesure, FP09|Construis un rectangle de 4 cm sur 3 cm.|Quatre angles droits et longueurs respectées.|Reprendre un côté de référence puis coder.|Préparer un programme, PG04.
FP11|Reporter une longueur au compas, FP12|Cherche un point à 4 cm de deux extrémités distantes de 4 cm.|Trois côtés égaux avec arcs visibles.|Conserver une seule ouverture.|Comparer deux solutions, TR09.
FP12|Distinguer centre et distance|Trace un cercle de rayon 3 cm.|Pointe fixe, ouverture constante, rayon vérifié.|Fixer la pointe sur un centre marqué.|Étudier les intersections, FP11.
FP13|Repérer sommet et demi-droites|Compare 40°, 90°, 125° et 180°.|Classe les quatre angles sans se fier à la longueur des côtés.|Utiliser un gabarit d’angle droit.|Partager un angle, FP16.
FP14|Perpendiculaires, FP09|Trace la hauteur d’un triangle obtus.|Passe par le sommet et est perpendiculaire à la droite opposée.|Prolonger le côté opposé.|Chercher l’orthocentre.
FP15|Milieu et perpendicularité, FP05|Cherche deux points à égale distance de A et B.|Trace la médiatrice et vérifie deux distances.|Tracer deux arcs de même rayon.|Chercher le centre du cercle circonscrit.
FP16|Catégories d’angles et partage en deux|Partage un angle de 70° en deux.|Deux ouvertures égales issues du même sommet.|Contrôler par superposition au calque.|Chercher le centre du cercle inscrit.
FP17|Identifier données utiles, PG01|Croque un rectangle et indique les dimensions demandées.|Place les contraintes et codages avant construction.|Comparer le croquis au texte.|Ordonner les gestes, PG04.
FP18|Mesurer les angles, FP13|Calcule l’angle manquant d’un triangle de 35° et 80°.|Utilise 180° et obtient 65°.|Réunir les trois angles découpés.|Vérifier une construction, PG05.
FP19|Décrire côtés et angles, FP08|Un carré est-il un rectangle ? Justifie.|Mobilise les propriétés définissantes dans deux sens.|Utiliser des exemples et contre-exemples.|Résoudre par déduction, PG07.
SO01|Comparer formes planes, FP01|Trie des objets en cube, pavé et pyramide.|Nomme les solides selon les faces dans diverses positions.|Manipuler des objets familiers.|Compter les éléments, SO02.
SO02|Reconnaître le solide, SO01|Compte faces, arêtes et sommets d’un cube.|Dénombre 6, 12 et 8 en montrant chaque élément.|Marquer chaque élément compté.|Construire un squelette, SO03.
SO03|Identifier arêtes et sommets, SO02|Monte un squelette de cube.|Respecte la connectivité des 12 arêtes et 8 sommets.|Préparer les pièces avant montage.|Dessiner le solide, SO08.
SO04|Identifier les faces, SO02|Compare six carrés alignés à un patron en croix.|Anticipe la fermeture et vérifie par pliage.|Colorer les faces qui se recouvrent.|Réaliser un patron, SO06.
SO05|Reconnaître le solide, SO01|Repère une face cachée sur un dessin.|Associe le dessin au modèle et explique les pointillés.|Tourner un solide réel.|Représenter le solide, SO08.
SO06|Anticiper les plis, SO04|Fabrique un patron de cube.|Six carrés reliés, fermeture sans recouvrement.|Utiliser des carrés articulés.|Varier les dimensions, SO07.
SO07|Construire des rectangles, FP10, et anticiper les plis|Liste les faces d’une boîte de 2 × 3 × 4 cm.|Deux rectangles de chaque dimension, jointures compatibles.|Colorer les arêtes de même longueur.|Généraliser aux prismes, SO10.
SO08|Interpréter une perspective, SO05|Dessine un cube depuis une autre position.|Arêtes cohérentes et parties cachées distinguées.|Observer un modèle sous deux angles.|Comparer les vues.
SO09|Identifier les bases et faces, SO02|Compare un prisme triangulaire et un cylindre.|Reconnaît deux bases parallèles et distingue surfaces planes et courbes.|Poser chaque objet sur ses bases.|Réaliser un patron de prisme, SO10.
SO10|Patrons du pavé, SO07|Prépare un patron de prisme triangulaire droit.|Deux triangles superposables et trois rectangles compatibles.|Reporter les longueurs des côtés de la base.|Vérifier par pliage, PG05.
TR01|Repérer un côté marqué sur une pièce|Fais glisser, tourner et retourne une flèche.|Nomme les trois gestes sans déformer la pièce.|Colorer différemment les deux faces.|Reproduire, TR03 et TR04.
TR02|Comparer par superposition|Plie une forme découpée selon un axe possible.|Les deux parties se superposent exactement.|Tester un axe oblique au calque.|Construire une image, TR04.
TR03|Distinguer les gestes, TR01|Glisse une flèche de trois cases.|Orientation et forme conservées, même déplacement pour chaque point.|Suivre deux sommets témoins.|Construire, TR08.
TR04|Repérer un axe, TR02|Retourne une lettre F autour d’un pli.|Superposition par pliage et inversion de l’orientation.|Marquer le point et son reflet.|Construire à la règle, TR09.
TR05|Identifier la répétition d’un motif|Poursuis la suite ↑ → ↑ →.|Deux périodes complètes à pas constant.|Encadrer le plus petit motif répété.|Décrire la transformation, TR11.
TR06|Glissement et retournement, TR03 et TR04|Compare un F déplacé et son reflet.|Distingue conservation et inversion de l’orientation.|Utiliser une lettre asymétrique au calque.|Identifier les caractéristiques, TR11.
TR07|Repérer un centre et un sens|Fais pivoter une flèche autour d’une attache.|Centre fixe, distances au centre conservées.|Épingler le centre sur le calque.|Construire, TR13.
TR08|Reproduire un glissement, TR03|Translate trois sommets de 3 cases à droite et 2 en haut.|Même vecteur pour les trois sommets.|Tracer les flèches de déplacement.|Composer des transformations.
TR09|Perpendicularité et symétrie, FP09 et TR04|Construis l’image d’un point par rapport à un axe oblique.|Axe médiatrice du segment point-image.|Contrôler distances et angle droit.|Aborder la symétrie centrale, TR12.
TR10|Lire un quadrillage et comparer longueurs|Double les dimensions d’une figure quadrillée.|Toutes les longueurs doublées, angles conservés.|Compter les intervalles et utiliser le même facteur.|Résoudre un problème d’échelle.
TR11|Reconnaître les gestes, TR01|Décris la transformation entre deux flèches.|Indique la direction, l’axe ou le centre pertinent.|Suivre trois points correspondants.|Comparer deux transformations.
TR12|Milieu et demi-tour, TR07|Construis l’image de A par rapport à O.|O est le milieu de AA’.|Tracer la droite AO puis reporter la distance.|Comparer aux rotations, TR13.
TR13|Rotation et angles, TR07 et FP13|Tourne un triangle de 90° autour de O.|Chaque sommet conserve sa distance à O et tourne du même angle.|Construire d’abord l’image d’un seul sommet.|Contrôler la figure, PG05.
RP01|Distinguer gauche, droite, devant et derrière|Décris la place de trois objets.|Utilise un repère de référence explicite.|Changer de point de vue et reformuler.|Tracer un chemin, RP02.
RP02|Comprendre les directions, RP01|Suis un parcours sur le plan de la classe.|Respecte départ, ordre et directions.|Tracer une étape après l’autre.|Orienter un plan, RP04.
RP03|Compter les cases ou intersections|Localise un objet sur une grille lettres-chiffres.|Distingue case et point et donne une adresse unique.|Surligner ligne et colonne.|Lire des coordonnées, RP05.
RP04|Identifier des repères stables, RP01|Oriente le plan de la classe.|Aligne deux repères et confirme avec un troisième.|Faire pivoter la feuille sur place.|Guider un camarade, RP02.
RP05|Origine, axes et unités|Lis le point situé trois unités à gauche et deux en haut de O.|Donne (−3 ; 2) dans le bon ordre.|Se déplacer horizontalement puis verticalement.|Placer un point, RP06.
RP06|Lire des coordonnées, RP05|Place A(−2 ; 3), B(0 ; −1).|Deux positions correctes dans le repère.|Colorer séparément les déplacements sur les axes.|Construire un repère, RP07.
RP07|Placer et lire des coordonnées, RP05 et RP06|Crée un repère et donne trois positions.|Origine, axes et unités explicites, positions reproductibles.|Vérifier les graduations et l’ordre des axes.|Étudier un repère spatial.
PG01|Comprendre le texte de la consigne|Sélectionne les dimensions nécessaires à une construction.|Distingue données utiles et informations secondaires.|Reformuler avec un croquis.|Représenter, PG02.
PG02|Extraire les données, PG01|Représente une fontaine à égale distance de deux portes.|Traduit correctement les distances et contraintes dans un croquis.|Marquer les données sur le dessin.|Préparer une démarche, PG04.
PG03|Connaître règle, équerre, compas et rapporteur|Choisis un outil pour trois gestes différents.|Choix adapté et utilisation observable.|Montrer le geste puis faire reproduire.|Construire en autonomie, PG04.
PG04|Identifier le but et préparer un croquis|Explique comment construire un rectangle donné.|Ordonne les étapes, réalise et contrôle.|Faire exécuter le programme par un pair.|Vérifier, PG05.
PG05|Relire les données, PG01|Un rectangle de 6 cm sur 4 cm a un côté de 5 cm. Que conclure ?|Repère la contradiction et la mesure.|Vérifier chaque contrainte indépendamment.|Justifier, PG06.
PG06|Nommer une propriété et un geste|Explique comment vérifier un angle droit.|Relie instrument, geste et conclusion.|Demander comment le résultat est vérifié.|Comparer deux démarches, PG07.
PG07|Identifier les contraintes et une propriété pertinente|Le triangle de côtés 2, 3 et 6 cm est-il possible ?|Justifie l’impossibilité par 2 + 3 < 6.|Comparer la longueur maximale et la somme des deux autres.|Modifier une donnée pour rendre la construction possible.
`.trim().split('\n');
window.AtlasPlans=new Map(plans.map(line=>{const [code,...fields]=line.split('|');return [code,fields]}));
})();
