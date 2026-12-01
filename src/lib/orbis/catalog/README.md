# catalog

**Rôle du dossier :** Catalogue des jeux et cours, chemins des documents.

## Fichiers

- **[`course-paths.ts](./course-paths.ts)** — Chemins courts vers les cours HTML publiés.  
  Dépend de : aucun import direct détecté.
- **[`courses.ts](./courses.ts)** — Catalogue affiché dans la section Cours.  
  Dépend de : `src/lib/orbis/catalog/course-paths.ts`.
- **[`games.ts](./games.ts)** — Catalogue des jeux affichés dans l’arcade.  
  Dépend de : aucun import direct détecté.

## Classer un cours

Choisir `subject` et `domain` dans [`course-subjects.ts`](./course-subjects.ts).
Les notions du catalogue sont formulées pour les élèves et restent visibles même sans cours associé.
Chaque cours reçoit un `status` explicite (`available`, `development` ou `prototype`) d’après son propre état.
Pour illustrer la carte, placer l’image dans `static/images/courses/` et renseigner son nom dans `image`.
Renseigner `grades` lorsqu’un degré ou une plage HarmoS est attesté par le cours, avec des bornes inclusives.
Renseigner `startingGrade` (7, 8 ou 9) pour le niveau de départ conseillé sur la carte.

## Dater un cours ou un jeu

Les champs `releaseDate` et `updatedDate` acceptent des dates `AAAA-MM-JJ`. La date de sortie indique la première apparition documentée au catalogue. La mise à jour concerne le contenu de la ressource, ses interactions ou son affichage. Une retouche de la fiche du catalogue ne change pas cette date. Laisser le champ absent si la date est inconnue. Les ressources sans date apparaissent après les ressources datées.

## Repères du PER

- En maths, « Calcul mental » relève des opérations, « Fractions » des nombres et « Géométrie » de l’espace. « Algèbre et fonctions » se rattache au cycle 3 (dès la 9H, MSN 33). « Données et hasard » s’appuie notamment sur les objectifs transversaux MSN 25 et 35. [PER Mathématiques, cycle 2](https://per.ciip.ch/api/files/275#page=10) · [MSN 33](https://portail.ciip.ch/per/learning-objectives/51)
- En langues, les notions couvrent le travail de l’oral, de l’écrit et le fonctionnement de la langue. [Aperçu du PER](https://per.ciip.ch/api/files/329) · [PER Allemand et Anglais](https://per.ciip.ch/api/files/271#page=12)
- En sciences, la démarche scientifique se travaille à travers les phénomènes naturels et techniques, le corps humain et la diversité du vivant. [PER Sciences de la nature](https://per.ciip.ch/api/files/275#page=11)
- En éducation numérique, les trois notions reprennent les axes Médias, Science informatique et Usages. [PER Éducation numérique](https://portail.ciip.ch/per/domains/8)
