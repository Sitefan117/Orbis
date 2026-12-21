# dactylographie

**Rôle du dossier :** Page du parcours de dactylographie sur le clavier suisse romand QWERTZ.

## Fichiers

- **[`+page.svelte`](./+page.svelte)** — Parcours par étapes dépliables, cartes des leçons, démonstration des doigts, exercices, clavier virtuel, bilans et sauvegarde.  
  Dépend de : `src/lib/games/dactylographie/` — autre dossier, `src/lib/orbis/identity/local-student.ts` — autre dossier, `src/lib/orbis/persistence/game-services.ts` — autre dossier, `src/lib/orbis/tracking/client.ts` — autre dossier, `svelte` et `@sveltejs/kit` (dépendances npm).
- **[`README du moteur`](../../lib/games/dactylographie/README.md)** — Contenu des leçons, clavier, attribution des doigts et logique de progression.

## Fonctionnement

Au chargement, la route récupère le nom d’affichage élève et tente de charger la progression `dactylographie`. Les 72 leçons sont présentées dans des cartes regroupées en 15 étapes dépliables. Les leçons 61 à 72 couvrent le pavé numérique, la navigation et les raccourcis ; elles utilisent le composant de pratique spécialisé.

À la fin d’une leçon, la page met à jour la progression et enregistre un résumé de résultat. Les modes bilan et défi utilisent le même service de sauvegarde. La mission finale de rédaction ne transmet pas le texte libre.

Les leçons 1 à 60 proposent dix lignes : deux de découverte ou de réactivation, quatre guidées et quatre autonomes servant au bilan. Les leçons 61 à 72 proposent trois passages sur leurs gestes. Toutes les leçons sont accessibles librement.

Les cartes affichent ○ **À découvrir**, ◐ **En entraînement**, ✓ **Objectif atteint** ou 🔥 **Maîtrisé**. Ce dernier état requiert deux réussites à des dates locales différentes. Une réussite antérieure à ces critères reste signalée **Réussi auparavant**. Les seuils et leur calcul sont documentés dans le README du moteur.

## Sauvegardes et résultats

- La progression contient les leçons réussies, les statistiques par touche et l’historique récent. `createGameProgressService` l’écrit d’abord dans le stockage local du navigateur et, avec une session Supabase élève active, la synchronisation l’envoie dans `game_saves`.
- Un bilan de fin d’activité est ajouté localement puis synchronisé dans `activity_events`. Le tableau enseignant Orbis lit ces événements et les sauvegardes Supabase ; les règles d’accès limitent la vue d’un enseignant aux élèves de ses classes.
- Avec un nom d’élève mais sans session Supabase, la sauvegarde peut rester locale à l’appareil. Sans nom d’élève, la page indique un essai sans sauvegarde : la progression de la session ne sera pas conservée. Un nom affiché ou un paramètre d’URL ne remplace pas une authentification.
- **La reprise concerne la progression enregistrée en fin d’activité.** La saisie en cours n’est pas sauvegardée frappe par frappe ; fermer la page au milieu d’une série fait perdre cette série inachevée.
- Le bilan envoyé contient les compteurs et mesures de séance (essais, erreurs, précision, vitesse, durée et aide utilisée). Le texte recopié par l’élève n’est pas transmis comme détail de réponse.
- Les ateliers 61 à 72 enregistrent actuellement une vitesse et une durée à zéro : ces valeurs ne correspondent pas à des mesures chronométrées.

## Dépendances, vérification et précautions

La page est une route SvelteKit statique dans Orbis. Elle utilise les services client de persistance et de suivi ; elle ne dépend pas de la route serveur SQLite `src/routes/api/activity-results/` pour transmettre ses résultats.

Depuis la racine du dépôt, exécuter `npm run check`, `npm test` et `npm run build`. Vérifier les étapes et les cartes de leçons, le lancement automatique de la démonstration, les exercices avec clavier visible, les caractères suisses, les résultats et les états sans compte ou hors ligne.

Ne pas modifier les identifiants de leçons ou le `gameId` `dactylographie` sans préserver les sauvegardes existantes. Ne pas confondre sauvegarde locale, envoi en attente et synchronisation confirmée.
