---
name: orbis-creer-jeu
description: Créer ou intégrer un jeu pédagogique SvelteKit dans Orbis, de la mécanique au catalogue. Pour une modification des seuls seuils de réussite, privilégier orbis-progression.
---

# Créer un jeu Orbis

Lire l’état Git, le README du jeu le plus proche et les consignes du dépôt. Décrire l’action observable qui prouve l’apprentissage. Choisir une mécanique qui permet de distinguer erreur de connaissance et erreur de manipulation. Si la vitesse ne fait pas partie de l’objectif, proposer un entraînement sans pression temporelle.

1. Réaliser une première manche jouable avec consigne, réponse, correction expliquée, nouvelle tentative et sortie. Séparer la route `src/routes/<route>/+page.svelte` du moteur et des contenus dans `src/lib/games/<jeu>/`. Pour un parcours, comparer `dactylographie/lessons.ts`, `engine.ts` et `board.ts`. Garder les règles propres à la discipline.
2. Déclarer WorldId, worlds et worldLabels dans `src/lib/orbis/catalog/games.ts`. Vérifier la vignette et le filtre matière sur le portail. Utiliser catalogReturnHref et le comportement de restauration de `src/lib/orbis/navigation.ts`. Tester le retour après défilement avec le préfixe de production de `svelte.config.js`.
3. Pour la reprise, suivre `src/lib/orbis/persistence/game-services.ts`. Pour le bilan, suivre `src/lib/orbis/tracking/client.ts`. Conserver clés et propriétaires, tester hors ligne puis avec deux profils fictifs. Le paramètre eleve sert à l’affichage. Ne pas envoyer de texte libre par défaut.
4. Contrôler chaque variante avant validation, y compris les légendes et descriptions accessibles. Prévoir focus visible, consignes courtes et retour par texte ou symbole. Tester clavier et tactile selon le matériel visé, la pause, le redémarrage et la sortie sans minuteur résiduel.

Ajouter des tests du moteur avec une réponse fausse plausible et les bornes. Vérifier leur inclusion dans `tests/run-smoke.sh`, lancer les tests ciblés, npm run check et npm run build. Documenter le jeu, ses limites et les vérifications réellement effectuées.
