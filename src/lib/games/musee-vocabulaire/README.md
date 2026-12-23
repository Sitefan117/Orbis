# Musée du vocabulaire — contenu et progression

## But et public

Modules de vocabulaire et d’apprentissage contextualisé utilisés par les routes `/musee_vocabulaire` et `/english_lab`. Les contenus et catégories doivent être interprétés selon les données réelles, sans présenter un score comme une certification scolaire.

## Architecture et fichiers importants

- `Museum.svelte` et `ContextLab.svelte` : interfaces réutilisables.
- `context-content.ts` : activités contextualisées.
- `data/lexique.csv` et `data/english-lab.csv` : banques de mots.
- `lexique.ts` : lecture et préparation du lexique ; `progress.ts` : état de progression.
- Les pages correspondantes sont documentées dans [`src/routes/musee_vocabulaire/`](../../../routes/musee_vocabulaire/README.md) et [`src/routes/english_lab/`](../../../routes/english_lab/README.md).

## Données, dépendances et précautions

Svelte et TypeScript proviennent du projet. Les CSV sont des sources de contenu : conserver leurs en-têtes, encodage et identifiants attendus. Vérifier dans `progress.ts` le stockage réel avant toute promesse sur la persistance ; ne pas y ajouter de renseignements personnels inutiles. Le contexte d’un mot peut influer sur le sens : relire les exemples après toute modification de lexique.

## Vérification

`npm run check`, `npm test` et essai manuel des filtres, réponses et affichages. Les tests automatisés peuvent ne pas couvrir chaque entrée CSV.
