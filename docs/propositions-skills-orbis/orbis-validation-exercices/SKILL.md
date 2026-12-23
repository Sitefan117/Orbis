---
name: orbis-validation-exercices
description: Contrôler la justesse pédagogique et technique des exercices Orbis, des réponses acceptées, des aides et des corrigés générés ou imprimés.
---

# Valider les exercices

Inventorier les compétences à partir du catalogue actuel. Croiser chaque code avec ses variantes applicables, niveaux, modes et formats de réponse. Lister les combinaisons non couvertes. Pour un tirage aléatoire, conserver une graine si possible ou les données exactes du cas en échec.

- Calcul mental. Suivre `tests/mental-math-workshop.test.cjs`. Recalculer indépendamment chaque attendu à partir des opérandes. Pour la division euclidienne, vérifier dividende = diviseur × quotient + reste et 0 ≤ reste < diviseur. Tester virgule, zéro, arrondi à mi-chemin, champ vide et erreur proche. Appliquer les contraintes décimales aux familles qui les exigent.
- Grammaire. Suivre `tests/grammatelier.test.cjs`. Relire des phrases par compétence, chercher les analyses multiples et vérifier les accents, apostrophes et accords visés. Accepter une variante légitime ou lever l’ambiguïté de l’énoncé. Une banque techniquement valide nécessite encore une revue linguistique.
- Jeu. Comparer le modèle du moteur à l’énoncé et au visuel réellement montrés. Vérifier les distracteurs équivalents, les indices avant validation, les bornes et le cas sans solution.

Tester une bonne réponse, une réponse plausible mais fausse et une saisie invalide. Vérifier qu’un double clic ne compte pas deux essais. Pour le papier, comparer les mêmes identifiants et le même ordre sur fiche et corrigé. Pour un bilan, distinguer réussite autonome, aide et abandon.

Exécuter les tests ciblés présents même si absents de `tests/run-smoke.sh`. Donner les commandes, effectifs et cas non testés. Pour chaque défaut, fournir code, entrée, résultat obtenu, attendu justifié et reproduction minimale.
