---
name: orbis-design-system
description: Harmoniser les menus, cartes, thèmes ou composants visuels Orbis et concevoir de nouveaux écrans cohérents avec la famille concernée.
---

# Concevoir une interface Orbis

Identifier la famille de l’écran avant de reprendre des styles.

- Portail et catalogue. Examiner `src/routes/+page.svelte` et `src/lib/orbis/components/CatalogCard.svelte`. Réutiliser les variables de .orbis-shell pour le papier, les surfaces, le texte et les actions. Fournir une URL d’image avec le préfixe de déploiement. Préserver l’ouverture dans un autre onglet et le comportement en cas d’image absente.
- Ateliers HTML. Comparer `static/cours/francais/grammatelier/style.css` et `static/cours/maths/calcul-mental/atelier/assets/style.css`. Les pages autonomes ne reçoivent pas les styles du portail. Vérifier les chemins relatifs des illustrations et les styles d’impression avant de partager une feuille CSS.
- Jeu. Conserver son univers et les indices pédagogiques tels que les couleurs des doigts. Harmoniser d’abord retour, aide, validation et bilan. Une animation de réussite ne doit pas retarder la prochaine action si les animations sont réduites.

Dessiner la hiérarchie autour de la consigne, de la tâche et de l’action principale. Comparer avant et après sur ordinateur et tablette avec un titre long, une erreur et un contenu vide. Sur le portail, combiner texte agrandi, contraste élevé et thème sombre. Vérifier les autres consommateurs de chaque composant partagé. Signaler les états non observés.
