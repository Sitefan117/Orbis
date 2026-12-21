---
name: orbis-progression
description: Concevoir ou ajuster les statuts de maîtrise, seuils, bilans et révisions espacées d’un parcours Orbis. Utiliser pour la progression pédagogique, y compris en dactylographie.
---

# Définir une progression vérifiable

Lire le moteur, les données et les anciennes sauvegardes fictives du domaine. Dans `src/lib/games/dactylographie/engine.ts`, étudier speedGoal, recordMilestone et lessonStatus, puis leurs appels dans `src/routes/dactylographie/+page.svelte`. Vérifier les modes qui peuvent valider une leçon. Les seuils du clavier dépendent des leçons et ne constituent pas une norme pour les autres disciplines.

Écrire une table reliant état, condition mesurable, message élève et prochaine activité. Distinguer l’accès à une leçon de sa maîtrise. Comme point de départ, utiliser ○ À découvrir, ◐ En entraînement, ✓ Objectif atteint et 🔥 Maîtrisé. Ajouter un libellé lisible à chaque symbole. Afficher les critères avant la tentative et expliquer ensuite le critère à travailler.

Définir le dénominateur de la précision, le volume minimum, les aides admises et les occasions indépendantes nécessaires. Réserver la vitesse aux objectifs de fluidité et préciser son unité. Pour un exercice conceptuel, privilégier une situation de transfert. Distinguer meilleur acquis et résultat récent. Une ancienne réussite sans données suffisantes peut rester « Réussi auparavant ».

Implémenter le calcul d’état séparément de l’affichage. Conserver les identifiants et relire les anciens formats sans inventer de dates. Si plusieurs jours sont requis, utiliser la date scolaire locale, dédupliquer les tentatives du même jour et conserver les acquis après rechargement. Séparer bilan envoyé et progression sauvegardée.

Tester sous le seuil, au seuil et au-dessus, avec aide, séance incomplète, deux réussites le même jour puis un autre jour, ancien profil et changement d’élève. Vérifier qu’une répétition de synchronisation ne fait pas changer le statut. Documenter les seuils choisis et leur justification pédagogique.
