---
name: orbis-creer-cours
description: Construire un cours HTML Orbis, un aide-mémoire ou un cahier fixe, avec navigation et impression. Pour des fiches recomposées à la demande, utiliser orbis-creer-generateur.
---

# Créer un cours Orbis

Lire l’état Git et le README de la discipline sous `static/cours/`. Pour un cahier et son corrigé, comparer `francais/grammaire/`. Pour un parcours en étapes, comparer `maths/fractions/`. Identifier public, prérequis et résultat observable. Vérifier les références PER ou MER avant d’en annoncer la couverture.

Construire un exemple commenté puis une tâche guidée et une situation nouvelle sans aide lorsque le format s’y prête. Présenter les données comparables ensemble et isoler la définition de l’inconnue. Limiter chaque étape à une action claire. Prévoir titres hiérarchisés, contraste, focus, consignes relisibles et alternative à tout geste de glisser-déposer.

Déclarer les chemins publics dans `src/lib/orbis/catalog/course-paths.ts` et les entrées visibles dans `src/lib/orbis/catalog/courses.ts`. Distinguer page principale, annexes et corrigés. Reprendre le balisage de retour d’un cours actuel et `static/orbis/catalog-return.js`. Résoudre scripts et médias depuis le dossier réel du document. Une page statique ne dispose pas du serveur SQLite sur GitHub Pages.

Vérifier sur le build le trajet portail filtré → cours → annexe → retour et l’ouverture directe sans profil. Contrôler les liens de chaque page avec le préfixe de production. Lire `tests/orbis-catalog-navigation.test.ts` et examiner les pages ajoutées avant d’adapter une attente numérique. Tester le clavier et la tablette. Pour l’impression A4, vérifier espace de réponse, coupures, correspondance des numéros et absence de corrigé sur la fiche élève.

Une ouverture seule ne prouve aucune réussite. Si des réponses sont évaluées, documenter les mesures réellement enregistrées et vérifier le bilan avec un profil fictif. Mettre à jour le README et indiquer les contrôles effectués.
