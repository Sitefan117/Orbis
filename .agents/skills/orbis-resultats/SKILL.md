---
name: orbis-resultats
description: Intégrer ou corriger la transmission des résultats d’un jeu ou cours Orbis vers le suivi enseignant, avec réponses par question, temps précis et préservation de l’historique.
---

# Résultats pédagogiques Orbis

Appliquer ces conventions aux jeux nouveaux et aux jeux existants concernés par la demande. Ce skill ne déclenche pas une migration de tous les jeux ni une publication sans demande.

## Données utiles à l’enseignant

Transmettre pour chaque réponse validée le code de compétence, l’énoncé et les dimensions utiles, la réponse effectivement saisie ou choisie, la réponse attendue et le verdict. Préserver la saisie erronée : ne pas la remplacer par la correction ni par une simple mention « incorrect ». Pour plusieurs champs, associer chaque valeur à son libellé et garder leur ordre. Borner ces données avec le contrat existant ; ne pas collecter de documents personnels ou de texte libre sans rapport avec l’exercice.

Enregistrer chaque essai quand le jeu permet une nouvelle réponse, dans son ordre, avec les indices réellement utilisés. Ne pas déduire plusieurs essais d’un simple compteur final. Garder stables questionId et sessionId quand ils servent à regrouper les essais d’une séance.

Mesurer le temps réellement écoulé jusqu’à la validation avec une horloge monotone. Pour les nouvelles intégrations, suspendre le temps actif quand la page est masquée. Utiliser `attemptDurationSeconds` pour la durée de cet essai, en conservant les fractions de seconde jusqu’au stockage et à l’affichage. Ne pas envoyer un temps cumulé comme temps de chaque essai. Les valeurs inconnues restent absentes ; ne pas inventer un minimum ni un zéro. Distinguer durée active de la séance et somme des temps de réponse.

## Intégration dans le dépôt

Lire les contrats et usages actuels de `src/lib/orbis/tracking/client.ts`, `src/lib/orbis/results/contract.ts` et `src/lib/orbis/persistence/local-store.ts`. Réutiliser `recordGameActivity` ou `recordCourseActivity` et le mécanisme de synchronisation existant. Une sauvegarde de progression n’est pas un bilan de réponses.

Le propriétaire vient du compte authentifié, jamais du prénom ou de `?eleve=`. Préserver la séparation des comptes sur un appareil partagé, la file hors ligne et l’idempotence des renvois. Afficher « synchronisé » seulement après confirmation distante.

La colonne distante `duration_seconds` utilise des secondes entières. Conserver la précision des essais dans `responseDetails[].attemptDurationSeconds`. L’atelier conserve sa durée active exacte dans `metadata.activeDurationMilliseconds`, seulement sur le premier fragment d’un bilan découpé. Consulter `src/lib/orbis/teacher/activity-duration.ts` et `activity-question-history.ts` pour l’affichage et les anciens formats. Ne pas additionner deux fois les fragments ni arrondir un temps positif à « 0 s ».

Préserver les résultats, identifiants, propriétaires, clés et formats historiques. Ne jamais effacer, réinitialiser ou réécrire les résultats d’élèves pour ajouter ces champs. Les anciennes réponses non enregistrées restent indisponibles. L’amélioration doit accepter les anciens événements.

## Vérification

Vérifier le trajet complet de données : saisie correcte et incorrecte, plusieurs champs si présents, conversion du bilan, stockage local, synchronisation et lecture enseignant. Inclure un essai inférieur à une seconde et un ancien événement dépourvu des nouveaux champs. Vérifier le nombre de réponses, le verdict et l’absence de double comptage du temps.

Pour un essai en ligne autorisé, utiliser exclusivement le compte test désigné et des événements nouveaux. Vérifier la réponse saisie et le temps dans le suivi enseignant ; ne pas annoncer cette vérification si seul le code ou le build a été testé. Ne pas modifier les résultats des autres élèves. Un contrôle automatique ne prouve pas les droits de la base distante.
