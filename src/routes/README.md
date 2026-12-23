# routes

**Rôle du dossier :** Pages et routes HTTP du site.

## Sous-dossiers

| Dossier | Rôle |
|---|---|
| [`api/`](./api/README.md) | Points d’entrée HTTP pour les services serveur. |
| [`calculs/`](./calculs/README.md) | Page du jeu de calcul décimal. |
| [`conju_lab/`](./conju_lab/README.md) | Page de ConjuLab. |
| [`fractionstower2/`](./fractionstower2/README.md) | Accueil de Fraction Tower. |
| [`geometrie/`](./geometrie/README.md) | Page du jeu de géométrie. |
| [`livrets/`](./livrets/README.md) | Page des défis de multiplication. |
| [`mathhunt/`](./mathhunt/README.md) | Page de MathHunt. |
| [`mesurovia/`](./mesurovia/README.md) | Page de Mesurovia. |
| [`numeria/`](./numeria/README.md) | Page de Numéria. |
| [`pcp/`](./pcp/README.md) | Page du parcours professionnel PCP. |
| [`race/`](./race/README.md) | Page de Racer. |
| [`shift/`](./shift/README.md) | Page de Shift. |
| [`teacher/`](./teacher/README.md) | Espace enseignant et suivi pédagogique. |
| [`bazar/`](./bazar/README.md) | Défis de français. |
| [`confidentialite/`](./confidentialite/README.md) | Notice de confidentialité. |
| [`dactylographie/`](./dactylographie/README.md) | Apprentissage du clavier. |
| [`english_lab/`](./english_lab/README.md) | Atelier de lexique anglais. |
| [`grammaire_lab/`](./grammaire_lab/README.md) | Entraînement grammatical. |
| [`musee_vocabulaire/`](./musee_vocabulaire/README.md) | Musée du vocabulaire. |
| [`musee_vocabulaire/atelier/`](./musee_vocabulaire/atelier/README.md) | Sous-parcours de vocabulaire. |
| [`student/`](./student/README.md) | Espace élève. |
| [`student/sync/`](./student/sync/README.md) | Synchronisation élève. |
| [`teacher/admin/`](./teacher/admin/README.md) | Administration enseignant. |

Autres routes présentes : `/atelier-suivi`, `/deutsch-werkstatt`, `/maree-x`. Consulter le code et les catalogues pour leur fonctionnement actuel.

## Fichiers

- **[`+layout.svelte](./+layout.svelte)** — Charge les styles globaux pour toutes les pages.  
  Dépend de : `src/app.css` — autre dossier.
- **[`+layout.ts](./+layout.ts)** — Active le pré-rendu adapté à un hébergement statique.  
  Dépend de : aucun import direct détecté.
- **[`+page.svelte](./+page.svelte)** — Accueil Orbis, arcade et accès aux cours.  
  Dépend de : `src/lib/orbis/identity/local-student.ts` — autre dossier, `src/lib/orbis/catalog/games.ts` — autre dossier, `src/lib/orbis/catalog/courses.ts` — autre dossier, `svelte` (dépendance npm).


## Avant de modifier une route

Conserver l’URL publique et les redirections nécessaires. Vérifier les imports, états de chargement/erreur, navigation clavier et mobile. Un écran peut appeler un service local ou distant : documenter le comportement effectivement implémenté.
