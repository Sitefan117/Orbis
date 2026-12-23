# Données du Musée du vocabulaire

Les fichiers CSV fournissent les banques lexicales consommées par les modules de vocabulaire. Les noms de colonnes et l’encodage sont des contrats de données : consulter `lexique.ts` et les scripts de génération/curation du dépôt avant édition.

Vérifier les doublons, catégories, traductions, exemples et caractères accentués. Les banques ne sont pas une référence exhaustive de langue et les équivalences peuvent dépendre du contexte. Après modification, lancer `npm run check`, `npm test` et vérifier les activités qui chargent le CSV.
