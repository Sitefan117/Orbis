# Routes élève

Le dossier héberge les pages de l’espace élève. `+page.svelte` est le point d’entrée ; `sync/` contient le parcours de synchronisation correspondant. Consulter les imports de chaque page pour connaître les services réellement sollicités et les données affichées.

Les vues élève peuvent contenir des résultats individuels : conserver les contrôles d’accès et ne pas exposer de données d’un autre compte. Vérifier les états sans session, en attente et en erreur. Contrôles : `npm run check`, `npm test` et essai manuel avec les scénarios de session disponibles.
