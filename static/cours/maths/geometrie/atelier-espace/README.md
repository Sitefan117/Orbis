# Atelier Espace

Bibliothèque fixe pour les élèves de 6H–8H et les attentes ciblées de 9H (progression 9–10H distinguée), pensée pour le soutien spécialisé. Consultation en ligne ou impression A4 par thème, avec 200 questions, 250 activités ouvertes et 28 validations. Elle n'utilise pas de générateur infini.

- `index.html`, `app.js`, `style.css` : huit dossiers, navigation, corrigés, sélection des exercices imprimables et prolongements.
- `themes.js` : banque originale fixe ; chaque tâche ouverte comporte un corrigé indicatif et des codes de compétence.
- `diagrams.js` : schémas originaux par thème.
- `enrichment.js` : 22 exemples illustrés, 50 compléments et 28 validations indépendantes, contenus fixes.
- [SOURCES-ESPACE.md](SOURCES-ESPACE.md) : lecture ciblée des ouvrages OCR et limites 9H.
- `aide-memoire.html`, `memo.js` : aide-mémoire autonome, huit fiches de référence sans exercices.
- `bilan.html` : correspondances entre les 56 codes du suivi Espace et les activités ouvertes (voir aussi le [plan](PLAN-ESPACE.md)).

Accès : catalogue Orbis ou Nexus ; `?theme=transformations` sélectionne un thème. Un dossier permet de sélectionner les exercices à imprimer et d'inclure ou non la théorie. Les mêmes identifiants Q/A/V et la même sélection sont utilisés pour le corrigé. Les réponses saisies et les croquis peuvent être imprimés. Ils disparaissent au rechargement ou au changement de thème ; aucun compte ni stockage distant. Nexus conserve son mécanisme de progression indépendant.

Les exercices ouverts nécessitent une vérification humaine et parfois du matériel. Les questions fermées ne prouvent pas la maîtrise d'un geste instrumenté. L'ensemble est une bibliothèque de travail, pas une certification du PER.

Tests : `node tests/espace-themes.test.cjs`, `node tests/espace-interface.test.cjs`, `node --import tsx tests/nexus-extension.test.ts`, `npm run check`, `npm run build`. Les essais d'impression, d'usage tactile et de navigation réels restent à réaliser.
