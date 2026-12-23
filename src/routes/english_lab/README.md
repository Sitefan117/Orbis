# Route `/english_lab`

## But et public

Page d’accès à l’atelier de lexique anglais. Le code de l’interface et des données est décrit dans [`src/lib/games/musee-vocabulaire/`](../../lib/games/musee-vocabulaire/README.md).

## Fonctionnement

`+page.svelte` compose l’atelier à partir des composants de vocabulaire et des données dédiées. Le lexique anglais est alimenté par `data/english-lab.csv` ; les scripts de génération et de curation sont déclarés dans `package.json`.

## Sauvegarde, limites et précautions

Vérifier le code effectif pour connaître la persistance et les résultats enregistrés. Les propositions de traduction ou d’association lexicale dépendent du contexte ; relire les entrées et accepter les variantes pertinentes lorsque l’activité le permet.

## Vérification

Exécuter `npm run check`, `npm test` et vérifier l’affichage, les accents/encodages, les réponses et les données après toute régénération du lexique.
