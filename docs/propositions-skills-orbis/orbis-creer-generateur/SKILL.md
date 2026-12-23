---
name: orbis-creer-generateur
description: Créer un atelier Orbis qui génère cours, fiches, corrigés ou exercices interactifs par compétence sur le modèle de GrammatAtelier et du calcul mental.
---

# Créer un atelier par compétences

Lire les README et les scripts chargés depuis `static/cours/francais/grammatelier/` et `static/cours/maths/calcul-mental/atelier/`. Dans le second, les scripts résident sous assets. Vérifier les contrats actuels avant de réutiliser un composant.

## Définir une compétence de bout en bout

- Dans catalogue.js, prévoir code stable, chapitre, objectif observable, prérequis, méthode, exemple et aide. Pour un dossier de cours, générer sommaire, ancres et théorie depuis cette même sélection. Détecter tout code inconnu ou dépourvu d’exercices avant le lancement.
- Pour les maths, isoler les contraintes numériques et injecter le hasard comme dans engine.js du calcul mental. Pour la langue, comparer questions.js et engine.js de GrammatAtelier. Contrôler le sens, les variantes acceptables et les ambiguïtés. Ne pas imposer les niveaux visibles du calcul à la grammaire.
- Séparer generate, grade et summary de la présentation app.js. Donner un identifiant à chaque occurrence. Figer la série au lancement pour que fiche, corrigé et bilan restent alignés. Seule une demande de nouvelle série relance le tirage. Annoncer si le nombre est global ou par compétence. Quand le total est trop petit, l’ajuster explicitement ou expliquer le minimum.
- Distinguer entraînement aidé, validation autonome et impression. Ne compter ni les blancs ni les questions non vues comme des réussites. Séparer aide demandée, réponse initiale et correction. Garder les réponses hors de la fiche élève et des indices de validation.

## Vérifier avant extension

Tester une compétence puis toutes, sélection vide, mélange de chapitres, banque épuisée et fin anticipée. Borner les tentatives de tirage. Vérifier les corrigés avec des exemples calculés indépendamment, une erreur plausible et les variantes de saisie. Tester une série reproductible par famille. Comparer l’impression A4 élève et enseignant après changement de sélection.

Étudier `tests/mental-math-workshop.test.cjs`, `tests/grammatelier.test.cjs` et `tests/grammatelier-results.test.cjs`. Exécuter directement les tests absents de `tests/run-smoke.sh`. Vérifier catalogue, retour et ressources sous le préfixe de production. Pour le suivi, examiner results.js et le contrat enseignant actuel. Fixer le propriétaire au départ, conserver l’identifiant lors des reprises et vérifier hors ligne puis après changement de compte. Ne pas déduire un envoi du seul affichage du bilan. Documenter les modes disponibles.
