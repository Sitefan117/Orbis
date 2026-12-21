# dactylographie

**Rôle du dossier :** Contenu, règles et pratique du parcours de dactylographie QWERTZ suisse romand.

## Fichiers

- **[`lessons.ts`](./lessons.ts)** — Contenu des 60 leçons principales : titre, zone, touches et exemples. Les leçons 61 à 72 sont définies dans `PratiqueClavier.svelte` ; leurs cartes sont décrites dans la route.  
  Utilisé par : `engine.ts` et `src/routes/dactylographie/+page.svelte`.
- **[`engine.ts`](./engine.ts)** — Types `Progress`, `Result`, `Stats` et `Mode` ; génération de séries, choix des touches à revoir, attribution des doigts et objectifs de vitesse.  
  Dépend de : `lessons.ts`.
- **[`board.ts`](./board.ts)** — Disposition ISO suisse française, légendes des touches, coordonnées, couleurs de doigts et pose animée des mains.  
  Dépend de : `engine.ts`.
- **[`PratiqueClavier.svelte`](./PratiqueClavier.svelte)** — Activités guidées spéciales (numérique, navigation et raccourcis) intégrées dans la route.  
  Dépend de : Svelte et des types/règles fournis par la page appelante.
- **[`README de la route`](../../../routes/dactylographie/README.md)** — Écrans, intégration Orbis, résultats et persistance.

## Règles de progression

La progression principale utilise les identifiants stables des leçons. `Progress` conserve `completed`, les 100 derniers résultats au maximum, les statistiques par touche et le nombre de visites. `series()` prépare les lignes selon la leçon et le mode ; `priority()` peut reproposer une touche fragile après plusieurs séances ; `target()` calcule un repère personnel à partir des trois derniers résultats admissibles, dont elle prend la valeur médiane.

Une leçon principale comporte dix séries : deux de découverte ou réactivation, quatre guidées et quatre autonomes évaluées. Les statistiques des six premières sont remises à zéro avant le bilan. Un objectif atteint exige au moins 30 frappes, 90 % de précision, aucune indication durant les séries autonomes et la vitesse définie par `speedGoal()` selon la zone (30 à 100 caractères corrects/minute). Ces seuils sont des repères provisoires à ajuster en classe. Deux réussites à des dates locales distinctes donnent le statut « Maîtrisé ». Les ateliers 61 à 72 répètent leurs gestes trois fois, visent 90 % de justesse et ne comportent pas de seuil de vitesse. La zone de texte libre après les ateliers de navigation est une pratique non évaluée. Les défis et bilans ont leurs résultats distincts.

Les états sont calculés par `lessonStatus()` : ○ À découvrir, ◐ En entraînement, ✓ Objectif atteint et 🔥 Maîtrisé. Les leçons réussies avec l’ancien système peuvent aussi afficher « Réussi auparavant ». La maîtrise décrit les résultats obtenus dans l’application : le placement réel des doigts et le regard sur le clavier ne sont pas détectés.

Les champs facultatifs `milestones` et `practiced` complètent le format de progression existant : les anciennes sauvegardes restent lisibles. Les anciennes réussites sont signalées « Réussi auparavant » sans attribuer les nouveaux critères. Les nouvelles dates sont enregistrées dans la progression ; elles sont synchronisées avec celle-ci lorsque la synchronisation est disponible.

## Sauvegardes Supabase et tableau enseignant

La route utilise `createGameProgressService<Progress>(student, 'dactylographie')` :

1. Si un nom d’élève est disponible et que le service a pu charger la progression, celle-ci est écrite dans `localStorage` sous la clé partagée `orbis:game-saves:v1`, indexée par l’élève et le `gameId`. Sans nom, l’essai n’est pas sauvegardé.
2. Si le navigateur dispose d’une session Supabase valide, la sauvegarde en attente est synchronisée dans `game_saves` sous l’identifiant authentifié de l’élève. Au prochain chargement, l’état distant peut être récupéré et réinstallé localement.
3. À la fin d’une activité, `recordCourseActivity()` ajoute un événement local et tente de l’envoyer dans `activity_events`. Le tableau enseignant récupère ces événements et les sauvegardes via les services de `src/lib/orbis/teacher/remote.ts`.

Les bilans dactylographie transmettent le mode, l’identifiant de leçon, le nombre d’essais et d’erreurs, la précision, la vitesse, la durée et l’usage de l’aide. Les ateliers 61 à 72 renseignent actuellement la vitesse et la durée à zéro sans les mesurer. Ils ne contiennent pas le texte libre de la mission finale ni une transcription des frappes individuelles.

La progression est sauvegardée quand une activité se termine, pas après chaque frappe. Une série interrompue en cours n’est donc pas reprenable à la touche exacte. Hors connexion ou sans session, les données écrites restent locales ; leur présence dans le navigateur ne prouve pas qu’elles sont dans Supabase. La synchronisation en attente est liée au compte qui l’a créée pour éviter de l’envoyer sous un autre compte sur un poste partagé.

## Dépendances et limites

Pas de dépendance npm dédiée au dossier au-delà de Svelte/TypeScript et des services Orbis. Le clavier et les correspondances doigt/touche sont définis pour le clavier suisse romand ; ne pas remplacer ces mappings par ceux d’un clavier français AZERTY ou d’un QWERTY générique.

Les statistiques décrivent les séances réalisées dans cette application. Elles ne suffisent pas, seules, à conclure à une maîtrise générale du clavier. La durée enregistrée est celle du bilan de séance, pas un suivi permanent de l’activité de l’élève.

## Vérification et précautions de modification

Depuis la racine du dépôt, lancer `npm run check`, `npm test` et `npm run build`. Tester une leçon de cours, une correction d’erreur, le clavier virtuel et une activité spéciale ; vérifier également les caractères suisses, les espaces, la réduction des animations et la reprise d’une progression déjà enregistrée.

Avant modification, garder alignés les identifiants et zones dans `lessons.ts`, la logique de `engine.ts`, les correspondances de `board.ts` et l’affichage de la route. Préserver le format de progression version 1 et le `gameId` `dactylographie` sans migration explicite.
