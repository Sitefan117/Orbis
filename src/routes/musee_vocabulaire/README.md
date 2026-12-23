# Route `/musee_vocabulaire`

## But et public

Page du Musée du vocabulaire, qui propose des activités de lexique et de contextualisation. Les composants, données et règles sont décrits dans [`src/lib/games/musee-vocabulaire/`](../../lib/games/musee-vocabulaire/README.md).

## Architecture

`+page.svelte` héberge l’expérience principale ; `atelier/+page.svelte` fournit le sous-parcours atelier. Les composants `Museum.svelte` et `ContextLab.svelte`, les banques CSV et la logique de progression se trouvent dans `src/lib/games/musee-vocabulaire/`.

## Résultats et limites

Consulter l’implémentation pour identifier les données locales ou bilans effectivement conservés. Une réussite à une activité de vocabulaire ne démontre pas à elle seule un transfert vers la compréhension ou la production en contexte.

## Vérification et précautions

`npm run check`, `npm test` et essai des deux parcours. Préserver les formats des CSV et vérifier les exemples en contexte après une édition.
