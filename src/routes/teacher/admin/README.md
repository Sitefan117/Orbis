# Administration enseignant

Sous-route `/teacher/admin` de l’espace enseignant. `+page.svelte` fournit l’interface d’administration ; vérifier ses appels avant de décrire une action ou son effet sur les données. La route parente et l’espace enseignant sont documentés dans [`../README.md`](../README.md).

Ces écrans peuvent agir sur des comptes ou des données d’élèves. Préserver l’autorisation côté serveur, les validations et la séparation des rôles. Ne pas traiter un contrôle d’affichage comme une protection d’accès. Exécuter `npm run check`, `npm test` et vérifier les permissions avec les configurations disponibles.
