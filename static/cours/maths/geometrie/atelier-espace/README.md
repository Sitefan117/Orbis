# Atelier Espace — géométrie par thèmes

## But et public

Prototype de huit dossiers thématiques pour le cycle 2 et quelques approfondissements du cycle 3. Chaque dossier associe une théorie courte, deux exemples, dix questions à choix (dont deux à réponses multiples) et douze activités de manipulation, construction ou justification. Les thèmes sont des portes d'entrée ; une activité peut mobiliser plusieurs codes du suivi manuel Espace. Les années ne sont pas des prérequis bloquants. La couverture du PER et la pertinence pour chaque élève restent à vérifier par l'enseignant.

## Accès et fonctionnement

`index.html` charge `themes.js`, puis `app.js`. La sélection ouvre un thème ; `?theme=figures` ouvre directement le thème correspondant. Le bouton « Imprimer le dossier élève » cache corrigés et indices ; « Imprimer le corrigé » affiche uniquement le corrigé et les pistes des activités. La fiche comprend des espaces de réponse et des zones de croquis lorsqu'elles sont utiles. Les tracés aux instruments doivent être réalisés et observés avec le matériel réel.

Les questions à choix donnent un retour simple et un nouvel essai. Les activités ouvertes ne sont pas corrigées automatiquement : une piste et le corrigé servent à la discussion avec l'enseignant. Les zones de croquis sont facultatives et peuvent être remplacées par une feuille.

## Fichiers et contrats

- `themes.js` : banque éditoriale, identifiants, explications, exemples et activités. `codes` et `skills` sont des repères internes, pas une validation automatique du suivi enseignant.
- `app.js` : affichage, choix de réponse, croquis, navigation et impression. Pas de génération aléatoire : la fiche et le corrigé gardent le même ordre.
- `diagrams.js` : schémas de référence réalisés pour chaque thème et décrits en texte ; ne pas révéler une réponse particulière dans une activité à résoudre.
- `style.css` : mise en page écran, mobile et A4 ; les couleurs sont doublées par des titres.
- `tests/espace-themes.test.cjs` : contrôle des codes, de la structure et de plusieurs corrigés indépendants.
- `tests/espace-interface.test.cjs` : contrôle du choix des thèmes, des bonnes et mauvaises réponses et des commandes d’impression sur un DOM simulé ; il ne remplace pas un essai dans un navigateur.

## Sauvegardes et limites

Les choix, réponses ouvertes et croquis ne sont pas conservés après changement de thème ou rechargement et ne sont pas envoyés à Supabase. Aucune réussite n'est inscrite dans le tableau enseignant. Le prénom transmis par l'URL n'est pas utilisé pour authentifier un élève. Ne pas saisir de données personnelles dans les champs de travail.

La théorie et les exemples sont une première base et ne remplacent pas les manipulations, les constructions aux instruments ni la lecture de l'ensemble des documents enseignants. Sept fichiers OCR enseignants ont été reçus ; des extraits sont lisibles mais leur lecture complète et leur intégration restent à faire. Certains noms de fichiers ne correspondent pas au début de leur contenu. L'accessibilité au clavier concerne les questions ; le croquis numérique à la souris ou au doigt possède une alternative sur papier. Vérifier les attentes et les aménagements de chaque élève.

## Vérifier avant modification

Depuis la racine : `node tests/espace-themes.test.cjs`, `npm run check`, `npm test`, `npm run build`. Contrôler aussi dans un navigateur le choix, les erreurs, les corrections, les liens et les deux impressions A4, dont la place pour écrire et l'absence de réponses dans le dossier élève. Toute modification de `themes.js` doit préserver les identifiants des thèmes et les liens existants.
