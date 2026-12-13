# MathRacer — cours de calcul

**Rôle du dossier :** parcours pédagogique associé au jeu `/race`, centré sur les opérations avec des nombres entiers jusqu’à la 8H.

## Fichiers

- `mathracer.html` : livret élève unifié en 18 chapitres, utilisable en ligne ou imprimable, avec théorie, exercices, validation et cinq évaluations de synthèse.
- `cahier-mathracer.html` : cahier d’exercices imprimable en 18 fiches.
- `corrige-mathracer.html` : réponses, démarches possibles et critères de réussite.
- `mathracer.css` : styles partagés à l’écran et à l’impression.
- `mathracer-course.js` : correction en ligne, sauvegarde locale des réponses, progression et impression.

Le cours est déclaré dans `src/lib/orbis/catalog/course-paths.ts`, puis dans `src/lib/orbis/catalog/courses.ts`. Les liens vers le jeu utilisent un chemin relatif afin de respecter le sous-dossier de déploiement GitHub Pages.

## Couverture PER de l’atelier

Périmètre vérifié le 11 décembre 2026, sur les attentes liées aux exercices de calcul, de mesure et d’équations.

| Attente ou progression | Couverture dans l’atelier |
| --- | --- |
| [MSN 23, cycle 2 — calculs et problèmes](https://portail.ciip.ch/per/learning-objectives/42) | Calcul réfléchi, opérations, ordre donné par des parenthèses et traduction de problèmes courts sont exercés. Le répertoire ne couvre pas tous les algorithmes écrits, les critères de divisibilité, le choix d’un outil ni la justification d’une stratégie. |
| [MSN 24, cycle 2 — conversions](https://per.ciip.ch/api/files/275#page=30) | Les couples km↔m, m↔cm et kg↔g des attentes fondamentales sont travaillés dans les deux sens. Les durées, les capacités et des unités d’aire sont aussi proposées. Le choix d’une unité dans une situation ouverte et le mesurage avec de vrais instruments restent à observer séparément. |
| [MSN 24, cycle 2 — périmètres et aires](https://per.ciip.ch/api/files/275#page=31) | Les périmètres de polygones et les aires du carré, du rectangle et du triangle sont exercés. GE07 ajoute la ligne brisée ouverte, GE08 le parallélogramme par recomposition d’un rectangle et GE09 le losange par découpage. Les figures composées entraînent la recherche de cotes. Le calcul numérique est corrigé automatiquement. La manipulation réelle, la justification du découpage et le mesurage avec des instruments restent à observer par l’enseignant. |
| [MSN 33, cycle 3 — équations](https://portail.ciip.ch/per/learning-objectives/51/) | Une ou deux étapes, inconnue dans les deux membres et situations à solution entière. Les équations à coefficients fractionnaires, les formes plus complexes, les cas sans solution ou à solutions multiples et la rédaction de la mise en équation ne sont pas couverts. |
| [MSN 34, cycle 3 — grandeurs et mesures](https://portail.ciip.ch/per/learning-objectives/54/) | Conversions usuelles, notamment d’aires, et décomposition de surfaces simples. Les volumes, le cercle, les grandeurs composées telles que la vitesse et les théorèmes de calcul de longueurs sont hors du champ de ces séries. |

Le mode **Contrôle** reprend la sélection de compétences, le niveau et le nombre de questions. Le corrigé et le bilan arrivent à la fin. Pour un élève connecté, le bilan passe par le suivi Orbis. Il contient le code, la question, la correction attendue, le résultat et le temps visible, sans conserver le texte saisi. Une fermeture avant le bilan peut laisser la séance non transmise.
