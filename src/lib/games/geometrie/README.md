# geometrie

**Rôle du dossier :** Figures et questions de géométrie.

## Fichiers

- **[`ConstructionLab.svelte`](./ConstructionLab.svelte)** — Galerie tactile des 19 figures, avec modèles, croquis, vues de solides, défis et badges.
- **[`construction.ts`](./construction.ts)** — Modèles et correcteurs exacts des sommets et arêtes.
- **[`construction-progress.ts`](./construction-progress.ts)** — Progression personnelle, XP et badges conservés par élève.

- **[`FigureDrawing.svelte](./FigureDrawing.svelte)** — Dessine les figures en SVG.  
  Dépend de : `src/lib/games/geometrie/types.ts`.
- **[`figures.ts](./figures.ts)** — Catalogue des figures géométriques.  
  Dépend de : `src/lib/games/geometrie/types.ts`.
- **[`question-engine.ts](./question-engine.ts)** — Génère et vérifie les questions.  
  Dépend de : `src/lib/games/geometrie/figures.ts`, `src/lib/games/geometrie/types.ts`.
- **[`types.ts](./types.ts)** — Types des figures et questions.  
  Dépend de : aucun import direct détecté.

## Prolongements Espace

Dix missions : les six précédentes sont conservées, les quatre compléments de raisonnement sont définis par generateExtensionQuestion dans question-engine.ts. Les liens ?mission=... présélectionnent la mission si aucune partie sauvegardée ne doit être reprise. Le retour ciblé conduit aux dossiers Espace. Cinq types de questions supplémentaires proposent maintenant un schéma original (coordonnées, symétrie, développement, diamètre et angle). Les schémas ont une description textuelle et ne remplacent pas les questions existantes. Les gestes instrumentés et le pliage physique ne sont pas évalués par ces questions. Tests : node --import tsx tests/nexus-extension.test.ts.

## Laboratoire de transformations

ManipulationLab.svelte et manipulation.ts proposent douze situations fixes (6H, 7–8H, 9H). Sélection souris/tactile ou coordonnées au clavier ; contrôle exact des trois sommets correspondants ; aucune XP, aucun résultat envoyé ni changement de sauvegarde. Les missions historiques et leur choix 6H–8H restent inchangés. Test : node --import tsx tests/nexus-manipulation.test.ts.

## Atelier des patrons de cube
NetLab.svelte permet de composer un hexomino puis de contrôler sa fermeture avec cube-net.ts (orientation des six faces, connexité et chevauchements). Le test nexus-net.test.ts vérifie les 216 hexominos orientés. Cet atelier est libre et hors score, sans changement de sauvegarde ni de Supabase.
