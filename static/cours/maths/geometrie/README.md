# Géométrie

**Rôle du dossier :** supports HTML complémentaires aux jeux de géométrie.

| Fichier | Rôle et dépendances |
|---|---|
| `carnet.html` | Carnet complet de géométrie, modules 1 à 5 ; document autonome, habillage Atlas partagé à l’écran. Le catalogue l’associe à `coursePaths.geometry.notebook`. |
| `croquis.html` | Module autonome Atlas pour construire un croquis ; le catalogue l’associe à `coursePaths.geometry.sketch`. |
| `aide-memoire.html` | Fiche historique imprimable 6H–8H avec lien vers la version thématique complète avec vocabulaire, figures, solides et méthode de justification ; `coursePaths.geometry.aideMemoire`. |
| `aide-memoire-6H.pdf`, `aide-memoire-7H-8H.pdf` | Versions A4 prêtes à distribuer, générées avec `scripts/build-nexus-memory-pdf.py`. |
| `atelier-espace/` | Bibliothèque de huit dossiers (547 activités, 6H–9H), aide-mémoire par thèmes, croquis, filtre de niveau, export groupé élève, impressions élève / corrigé et couverture des 56 compétences ; identité Atlas dysfriendly appliquée à toutes les pages HTML du dossier. Voir son [README](atelier-espace/README.md). |

Les deux chemins de catalogue sont définis dans `src/lib/orbis/catalog/course-paths.ts` et les fiches visibles dans `src/lib/orbis/catalog/courses.ts`.

## Identité Atlas

Toutes les pages HTML du dossier utilisent les mêmes réglages de confort (Verdana, taille du texte et contraste mémorisés), le même bandeau de navigation, et les couleurs vert/théorie, bleu/exercices, rouge/validation là où elles ont un sens. Les supports historiques conservent leur contenu et leur CSS d’impression ; les PDF historiques restent inchangés. Les feuilles [atlas.css](atelier-espace/atlas.css) et [atlas-pages.css](atelier-espace/atlas-pages.css) centralisent les styles écran. Les démonstrations sont accessibles dans le sommaire Atlas et dans l’onglet Théorie de chaque thème. Nexus conserve son identité de jeu et son moteur.
