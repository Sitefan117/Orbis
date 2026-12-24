# Géométrie

**Rôle du dossier :** supports HTML complémentaires aux jeux de géométrie.

| Fichier | Rôle et dépendances |
|---|---|
| `carnet.html` | Carnet complet de géométrie, modules 1 à 5 ; document autonome. Le catalogue l’associe à `coursePaths.geometry.notebook`. |
| `croquis.html` | Module autonome pour construire un croquis ; le catalogue l’associe à `coursePaths.geometry.sketch`. |
| `aide-memoire.html` | Fiche historique imprimable 6H–8H avec lien vers la version thématique complète avec vocabulaire, figures, solides et méthode de justification ; `coursePaths.geometry.aideMemoire`. |
| `aide-memoire-6H.pdf`, `aide-memoire-7H-8H.pdf` | Versions A4 prêtes à distribuer, générées avec `scripts/build-nexus-memory-pdf.py`. |
| `atelier-espace/` | Bibliothèque de huit dossiers (505 activités, 6H–9H), aide-mémoire par thèmes, croquis, filtre de niveau, export groupé élève, impressions élève / corrigé et couverture des 56 compétences ; direction Atlas dysfriendly documentée mais non encore implémentée. Voir son [README](atelier-espace/README.md). |

Les deux chemins de catalogue sont définis dans `src/lib/orbis/catalog/course-paths.ts` et les fiches visibles dans `src/lib/orbis/catalog/courses.ts`.
