# Route `/bazar`

## But et public

Interface de français Bazar (voir le [README du module](../../lib/games/bazar/README.md)). Les activités ciblent des apprentissages de français ; consulter les données avant de préciser les niveaux ou objectifs d’une échoppe.

## Fonctionnement et architecture

`+page.svelte` gère l’affichage et le déroulement. `src/lib/games/bazar/curriculum.ts` contient la structure des défis et `types.ts` leurs types. La route réutilise les services Orbis pour l’identité locale et les bilans.

## Résultats, limites et précautions

Le module de jeu décrit un bilan par échoppe et des scores de réussites autonomes au premier essai. Ceux-ci sont des indices d’entraînement, pas une certification du PER. Les données de progression sont soumises au comportement du service Orbis ; confirmer le stockage précis avant de l’annoncer aux utilisateurs.

## Vérification

`npm run check`, `npm test` et parcours manuel des échoppes, erreurs, aides et fin de séance. Garder cohérents contenu, correction et bilan transmis.
