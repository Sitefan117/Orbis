# Atelier Espace — guide de reprise et projet Atlas

Atelier Espace est la bibliothèque de géométrie d'Orbis. Elle s'adresse aux élèves travaillant des apprentissages de 6H à 9H, notamment en enseignement spécialisé (11–16 ans), avec des supports adaptés à l'âge et aux besoins. Elle est organisée par thèmes, et non par compétences isolées ou par progression automatique. Elle réunit théorie illustrée, entraînement, constructions, validation et aide-mémoire. Les activités sont fixes : il n'y a pas de générateur infini.

- Entrée : [index.html](index.html), accessible depuis le catalogue Cours → Mathématiques → Géométrie → Atelier Espace.
- Adresse après publication : https://sitefan117.github.io/Orbis/cours/maths/geometrie/atelier-espace/index.html
- [Aide-mémoire](aide-memoire.html), [tableau des niveaux et compétences](bilan.html), [carnet de géométrie](../carnet.html) et [outil de croquis](../croquis.html).
- Périmètre actuel : huit thèmes, **547 activités** (200 questions fermées, 291 activités ouvertes, 56 validations), 24 exemples illustrés supplémentaires et 56 codes du référentiel manuel Orbis.
- État : prototype pédagogique. **Atlas : refonte du sommaire et des dossiers, à vérifier visuellement avant publication.**

## Utilisation : premier essai

1. Ouvrir l'accueil, choisir un thème (par exemple Transformations) et un niveau conseillé : 6H (bases), 7–8H (consolidation) ou 9H (approfondissement). Le filtre correspond à la tranche sélectionnée, sans cumul. Tous les niveaux restent accessibles.
2. Consulter la théorie et les exemples illustrés. Le vert identifie la théorie ; le bleu l'entraînement et la manipulation ; le rouge la validation. Les libellés distinguent toujours les étapes indépendamment de la couleur.
3. Répondre aux questions fermées et cliquer sur « Vérifier ». Les questions à réponses multiples exigent l'ensemble exact des bonnes réponses ; une réponse vide ou incorrecte reçoit un retour. Les activités ouvertes proposent un champ de réponse et, si nécessaire, un espace de croquis. Un geste instrumenté ou une manipulation physique doit être vérifié par un adulte avec le matériel.
4. Effectuer les validations sans aide. Puis utiliser les prolongements en fin de dossier : référence dans l'aide-mémoire, carnet, ou mission ciblée du jeu Nexus.
5. Pour imprimer : ouvrir l’[espace enseignant](enseignant.html), choisir un niveau et préparer le dossier ; sélectionner les activités visibles, choisir d'inclure ou non la théorie, puis imprimer le dossier élève ou le corrigé avec les mêmes identifiants Q/A/V. Garder la page ouverte pour conserver la sélection. Le navigateur permet aussi d'enregistrer en PDF.
6. Le bouton temporaire « Télécharger tous les dossiers élèves (.zip) », dans l’espace enseignant (accessible depuis le sommaire), crée une archive de dix HTML autonomes : huit dossiers, un document groupé et un sommaire. Les corrigés et pistes de vérification ne sont pas intégrés à cet export élève. Décompresser, ouvrir le sommaire dans un navigateur puis imprimer les fiches au besoin. Il ne s'agit pas d'une archive de PDF.

Les onglets Théorie / Exercices / Validation ne détruisent pas le travail en cours. L'impression élève couvre les trois onglets (selon le filtre et la sélection). Le paramètre `&mode=enseignant` affiche les outils de sélection et d'impression du corrigé ; ce n'est pas une authentification. Les paramètres `?theme=transformations&level=78` ouvrent le thème et filtrent 7–8H. Les valeurs de niveau sont `6`, `78`, `9` et `all`. Les ancres stables `#activity-transformations-1`, `#question-transformations-1` et `#validation-transformations-1` permettent de pointer une tâche précise. Le retour au catalogue conserve le comportement partagé Orbis.

## Architecture et fichiers

Application statique HTML/CSS/JavaScript natif, sans compilation propre. Le site Orbis utilise SvelteKit/Vite et est publié sous le préfixe de déploiement `/Orbis`. Préserver les URLs relatives, notamment le script de navigation `../../../../orbis/catalog-return.js` et son attribut `data-orbis-navigation-only`.

| Fichier | Rôle |
| --- | --- |
| [index.html](index.html) | Accueil, huit dossiers, filtres, préparation et impression. |
| [themes.js](themes.js) | `EspaceThemes` : banque de base, objets questions/activités, propriétés et exemples. |
| [diagrams.js](diagrams.js) | `EspaceDiagrams` : schémas SVG originaux, avec description. |
| [enrichment.js](enrichment.js) | `EspaceEnrichment` : méthodes illustrées, compléments, validations et rappels. |
| [levels.js](levels.js) | `EspaceLevels` : répartition 6H/7–8H/9H, compléments supplémentaires, IDs et installation idempotente. |
| [skill-index.js](skill-index.js) | `EspaceSkillIndex` : association des activités aux codes Orbis ; conserve les compétences déjà portées par l'activité. |
| [app.js](app.js) | Contrôleur des dossiers, navigation, filtre, correction, croquis et impression. |
| [export.js](export.js) | `EspaceExport` : génération des HTML autonomes élève et de l'archive ZIP côté client, sans dépendance ni envoi distant. |
| [atlas.css](atlas.css), [atlas-illustrations.jpg](atlas-illustrations.jpg) | Identité Atlas, planche originale semi-réaliste (repères visuels, pas des schémas de mesure). |
| [atlas-comfort.js](atlas-comfort.js) | Taille et contraste, mémorisés localement sans données scolaires. |
| [atlas-demonstrations.js](atlas-demonstrations.js) | Huit démonstrations SVG continues à trois étapes, avec curseur et pliage rigide du cube, déclenchement manuel, pause, précédent/suivant et rejeu ; mode mouvement réduit et texte imprimable. |
| [enseignant.html](enseignant.html), [enseignant.js](enseignant.js) | Préparation séparée, effectifs par niveau, liens vers sélections et ZIP. |
| [style.css](style.css) | Présentation et mise en page écran, impression A4, code pédagogique, filtre de niveau. |
| [aide-memoire.html](aide-memoire.html), [memo.js](memo.js) | Rappels par thème, schémas et impression autonome ; ni leçons complètes ni exercices. |
| [bilan.html](bilan.html), [bilan.js](bilan.js) | Répartition par niveau et tableau des 56 compétences, avec liens vers les activités ; ce n'est pas un bilan de résultats d'élèves. |
| [PLAN-ESPACE.md](PLAN-ESPACE.md), [SOURCES-ESPACE.md](SOURCES-ESPACE.md) | Décisions pédagogiques, sources exploitées et limites du périmètre. |

`index.html` charge les scripts classiques dans l'ordre thèmes → diagrammes → enrichissement → niveaux → index des compétences → export → contrôleur. Le tableau et l'export réutilisent la même banque. `EspaceLevels.install(themes, extras)` complète les validations et quelques activités : appeler cette fonction avant de compter ou d'exporter et ne pas réinstaller manuellement ses compléments.

Intégration au catalogue : [course-paths.ts](../../../../../src/lib/orbis/catalog/course-paths.ts), [courses.ts](../../../../../src/lib/orbis/catalog/courses.ts). Nexus : [route géométrie](../../../../../src/routes/geometrie/+page.svelte) et [guide moteur/jeu](../../../../../src/lib/games/geometrie/README.md). La mission choisie via `?mission=...` n'écrase pas une partie sauvegardée en cours.

## Ajouter ou modifier une activité

1. Choisir le thème en fonction du contenu, puis les compétences effectivement mobilisées. Conserver les IDs des thèmes, les codes FP/SO/TR/RP/PG et l'ordre des activités historiques : les ancres, le bilan, l'impression et le corrigé en dépendent.
2. Pour une question fermée, ajouter une entrée dans la banque appropriée avec `prompt`, `choices`, `answer` (ou `answers` pour un choix multiple), `kind` et explication. Vérifier que chaque bonne réponse est présente une seule fois et qu'aucun distracteur n'est également valable.
3. Pour une activité ouverte, préciser `prompt`, `guidance`, `skills` si directement définis, `sketch` lorsque le croquis apporte une aide et éventuellement `diagram` avec `svg` et `label`. Par exemple, `FP09` concerne les parallèles/perpendiculaires ; un exercice peut également mobiliser `PG03` (choix et utilisation des instruments) et `PG05` (vérifier son résultat). Prévoir plusieurs réponses acceptables si la construction est ouverte.
4. Ajouter les repères de niveau dans `levels.js` : les positions des activités historiques sont indexées dans `bands`, les compléments explicitement `foundation` (6H) ou `extension` (9H) sont traités séparément. Compléter `skill-index.js` si les codes ne sont pas déjà dans `item.skills`. Une validation doit être une situation distincte, sans piste accessible dans son bloc.
5. Contrôler la justesse de la figure, l'adéquation de sa description accessible (ne pas révéler la solution avant vérification), les unités, la consigne, le corrigé et les espaces de réponse sur papier. Tester le même ID dans la page, le tableau et le ZIP.
6. Actualiser les effectifs, tests, documentation et liens sans supprimer une activité historique sans décision explicite. Revoir les nouveaux objectifs et leur difficulté à la lumière du PER et des sources pédagogiques.

Aucun contenu fourni par un ouvrage OCR n'est publié sous forme de scan ou de page reproduite. Les tâches et figures Orbis sont originales. Les niveaux sont des repères pédagogiques d'entrée ; les 56 codes sont propres à Orbis, sans équivalence officielle individuelle. La présence d'une compétence n'est pas une preuve de sa maîtrise ni de la couverture exhaustive du PER. Les attentes 9H ont été distinguées des approfondissements 9–10H.

## Direction graphique Atlas — refonte

L'identité Atlas doit être commune à l'accueil, aux huit dossiers, à l'aide-mémoire, aux corrigés et aux impressions. Conserver toutes les fonctionnalités actuelles. Les choix ont été validés par Stefan : sommaire de manuel scolaire, onglets, illustrations semi-réalistes, réglages de lecture, page enseignant distincte et démonstrations manuelles. Les contrôles physiques restent nécessaires.

- Style d'atlas géométrique : fond blanc cassé uni, lignes techniques précises, illustrations originales des thèmes (polygones, compas, solide, patron, transformation, repère). Retirer les décors gratuits, textures gênantes, badges redondants, grands blocs promotionnels et accumulations de cartes.
- Typographie : Verdana, sans empattement, avec repli Arial/sans-serif. Taille indicative écran : titre 26–30 px, section 22 px, sous-titre 18 px, texte courant 16–18 px, légende 14–16 px. Texte aligné à gauche, interligne généreux et consignes courtes. Options de confort : agrandissement, contraste suffisant, réduction des animations. Vérifier les longues consignes et le zoom.
- Navigation : grand sommaire en deux colonnes sur grand écran, une colonne sur écran étroit ; trois onglets accessibles au clavier dans chaque thème. Garder visibles le thème, le niveau et les actions essentielles. Le filtre de niveau et les identifiants pédagogiques restent neutres ; vert/bleu/rouge indiquent uniquement théorie/exercices/validation, avec des libellés explicites qui restent lisibles en niveaux de gris.
- Théorie : étapes illustrées, exemples résolus, schémas SVG exacts ; aide-mémoire limité aux définitions, propriétés, méthodes et rappels. Exercices : diversité de formats et de réponses, espace de construction, consigne et action principale. Validation : rouge, indépendante, sans dévoiler de solution.
- Démonstrations actuelles : une séquence de trois étapes par thème, dont compas, symétrie axiale, patron et repère ; progression entre dessins successifs, pas de simulation continue d’un instrument. L'utilisateur peut lancer, mettre en pause, rejouer ou désactiver. Toute information nécessaire doit également exister sous forme statique accessible. Ne pas introduire de minuterie obligatoire ni de progression bloquée par une animation.
- Impression : même identité, marges A4, espace de réponse suffisant, séparation élève/corrigé, contrôles de pagination et gris. Aligner aussi le CSS embarqué de `export.js` sur la identité Atlas ; tester l'archive hors connexion.

Guides à relire avant modification : [création de cours](../../../../../docs/propositions-skills-orbis/orbis-creer-cours/SKILL.md), [design system](../../../../../docs/propositions-skills-orbis/orbis-design-system/SKILL.md), [accessibilité](../../../../../docs/propositions-skills-orbis/orbis-accessibilite/SKILL.md), [validation des exercices](../../../../../docs/propositions-skills-orbis/orbis-validation-exercices/SKILL.md) et [documentation](../../../../../docs/propositions-skills-orbis/orbis-documentation/SKILL.md). Utiliser également les skills pédagogiques installés (fiches maths claires, fiches pédagogiques et séquences Orbis). La maquette Atlas est une référence visuelle, pas un contenu pédagogique à reproduire littéralement.

## Sauvegarde, résultats et confidentialité

L'Atelier Espace ne sauvegarde pas les réponses ou croquis en base de données. Ils restent dans le DOM de la page et disparaissent lors d'un changement de thème ou d'un rechargement. Le filtre de niveau ne détruit pas les réponses ou les sélections cachées. L'impression peut conserver le travail en cours. Le ZIP élève est fabriqué localement à partir de la banque, sans réponses saisies, sans corrigés enseignants et sans donnée d'élève.

Les missions Nexus conservent leurs mécanismes de progression et de résultats indépendants ; le laboratoire libre de 12 transformations ne modifie pas l'XP ni les résultats. Ne pas introduire de transmission Supabase, de suivi ou de stockage des données scolaires sans décision explicite et vérification du contrat Orbis. Le bouton corrigé est un support enseignant, pas une barrière de sécurité pour une évaluation sommative.

## Vérification et lancement

Depuis la racine du dépôt :

```sh
npm ci
npm run dev
node tests/espace-themes.test.cjs
node tests/espace-interface.test.cjs
node tests/espace-export-levels.test.cjs
node --import tsx tests/nexus-extension.test.ts
node --import tsx tests/nexus-manipulation.test.ts
node --import tsx tests/nexus-visual-consistency.test.ts
npm run check
npm run build
npm test
```

Ouvrir l'adresse Vite avec `/cours/maths/geometrie/atelier-espace/index.html` (vérifier le préfixe effectif). Les tests de banque, les réponses correctes/incorrectes, l'index des 547 activités et les 56 codes, les trois niveaux, le contenu du ZIP, les douze manipulations et les questions Nexus ont été contrôlés automatiquement. Voir également [le plan Espace](PLAN-ESPACE.md) et [le guide des tests](../../../../../tests/README-TESTS.md). La compilation et l'analyse Svelte/TypeScript ont réussi lors du contrôle local de la version avant refonte.

Avant tout déploiement ou changement Atlas, contrôler manuellement : un parcours par thème et niveau, clavier/tablette et zoom, rendu et justesse de tous les schémas, impression A4 réelle avec sauts de page et espace d'écriture, dossier et corrigé identiques en sélection, export hors ligne, et retour entre Nexus, catalogue, carnet et aide-mémoire. Ne pas prétendre qu'un test du DOM simulé remplace ces vérifications. Les validations ouvertes nécessitent une correction humaine. L'atelier ne constitue pas une certification du PER.

## Sources et limites pédagogiques

Voir [SOURCES-ESPACE.md](SOURCES-ESPACE.md) pour l'usage ciblé des cahiers 5H–9H et des grandes idées pour l'enseignement des mathématiques ; [PER MSN 21](https://per.ciip.ch/api/files/275#page=16) et [MSN 31](https://per.ciip.ch/api/files/276#page=18) pour le programme. Les documents originaux ne sont pas inclus dans le dépôt. Vérifier les attentes auprès de l'enseignant et diversifier les situations, sans transformer une reconnaissance numérique en preuve de maîtrise des gestes instrumentés.

## Harmonisation de toutes les pages Espace

Le sommaire illustré de l’aide-mémoire réutilise les mêmes huit planches que l’accueil. Les pages enseignant et bilan, le carnet historique, le croquis et l’aide-mémoire 6H–8H partagent le bandeau et le confort de lecture. [atlas-pages.css](atlas-pages.css) complète les styles écran sans modifier les PDF historiques. Les démonstrations sont accessibles depuis le sommaire « Voir les huit démonstrations pédagogiques », ou via `index.html?theme=constructions#atlas-demonstration` (exemple), ou l’aide-mémoire du thème. Les rappels demeurent des rappels, sans ajout d’exercices. Les contrôles d’impression et les essais physiques sur iPad, clavier et souris sont reportés à la demande de Stefan.

## Prérequis et validation
La page [bilan](bilan.html#progression) donne les 56 parcours (prérequis, diagnostic, critère observable, reprise et prolongement), avec liens niveau et activité. Chaque code apparaît dans au moins une validation. Les nouvelles activités sont ajoutées en fin de banque sans renuméroter les anciennes.
