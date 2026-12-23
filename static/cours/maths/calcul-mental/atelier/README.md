# Atelier de calcul mental

L’enseignant ou l’élève choisit une ou plusieurs compétences dans [l’atelier](index.html). Pour un premier essai, sélectionner DM02 et consulter la théorie. Repérer les quatre groupes de cinq jetons et le jeton restant. Vérifier que 4 × 5 + 1 = 21. Comparer avec le [dossier imprimable](aide-memoire.html).

## Du choix à la fiche

- [app.js](assets/app.js) gère la sélection et le travail en ligne. Le [moteur](assets/engine.js) fournit les exercices, les réponses et les aides. Les exemples de théorie restent stables quand les exercices changent.
- [theory.js](assets/theory.js) associe à chaque code une explication du sens de la méthode, trois étapes pour l’appliquer, deux exemples résolus illustrés lorsque pertinent, deux vérifications et un essai autonome. [theory.css](assets/theory.css) règle leur présentation. Chaque dessin illustre précisément l’exemple auquel il est associé. Les données structurées de teach complètent les exemples existants. L’essai demande de transférer la méthode à un autre calcul.
- [extension-pages.js](assets/extension-pages.js) complète les 44 fiches fixes actives par 81 fiches générées. Les exercices et leurs corrigés sont distincts du bloc de théorie. La régénération conserve les anciennes pages hors catalogue.
- Le code de compétence relie la sélection aux résultats et au tableau enseignant. Conserver les codes en cas de changement de titre.

## Modifier ou étendre la théorie

Pour modifier DM02, rechercher son code dans theory.js. Mettre à jour ensemble les quantités, le dessin, la légende et le contrôle du reste. Pour ajouter une compétence, prévoir aussi son entrée au catalogue actif, sa génération, son corrigé et son libellé enseignant. Adapter les effectifs attendus dans le script et les tests si nécessaire.

Depuis la racine du dépôt, régénérer les blocs fixes puis lancer les contrôles avec Node.js.

```sh
node scripts/acm-theories.cjs
for test in tests/mental-math*.cjs; do node "$test" || exit 1; done
node --import tsx tests/mental-math-tracking.test.ts
```

Toute modification manuelle d’un bloc de théorie fixe sera écrasée. Avant publication, comparer l’aide en ligne et la fiche, vérifier les sauts de page A4 et la lisibilité en niveaux de gris. Les tests automatiques ne garantissent ni le rendu d’impression ni la compréhension des consignes.

## Contrôle de l’intégration

Ouvrir l’atelier et l’aide-mémoire depuis le portail et directement, contrôler le retour au catalogue, le préfixe de production, la navigation clavier et les résultats réellement enregistrés. Lancer aussi `npm test` et `npm run build` pour détecter une régression transversale. Les résultats de l’entraînement ne remplacent pas une évaluation complète du calcul mental.
