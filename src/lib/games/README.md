# games

**Rôle du dossier :** Moteurs et composants propres aux jeux ; chaque jeu garde ses règles.

## Sous-dossiers

| Dossier | Rôle |
|---|---|
| [`calculs/`](./calculs/README.md) | Génération des exercices de calcul décimal. |
| [`conju-lab/`](./conju-lab/README.md) | Contenu et moteur de conjugaison. |
| [`fractionstower2/`](./fractionstower2/README.md) | Moteur, sauvegardes, contenus et composants de Fraction Tower. |
| [`geometrie/`](./geometrie/README.md) | Figures et questions de géométrie. |
| [`livrets/`](./livrets/README.md) | Questions de multiplication. |
| [`mathhunt/`](./mathhunt/README.md) | Logique du jeu MathHunt. |
| [`mesurovia/`](./mesurovia/README.md) | Moteurs et adaptateur de Mesurovia. |
| [`numeria/`](./numeria/README.md) | Progression, sauvegarde et questions de Numéria. |
| [`pcp/`](./pcp/README.md) | Types des données PCP (CV, lettre, conversation). |
| [`race/`](./race/README.md) | Questions et progression de Racer. |
| [`shift/`](./shift/README.md) | Calculs de numération de Shift. |
| [`bazar/`](./bazar/README.md) | Défis de français. |
| [`dactylographie/`](./dactylographie/README.md) | Apprentissage du clavier suisse. |
| [`grammaire-lab/`](./grammaire-lab/README.md) | Entraînement grammatical. |
| [`musee-vocabulaire/`](./musee-vocabulaire/README.md) | Lexiques et activités contextualisées. |

## Contrats et précautions

Les pages peuvent déposer un bilan local-first via les services Orbis, mais chaque activité a son propre contrat de sauvegarde. Vérifier l’appel réel et le schéma du jeu. Préserver clés, formats, identifiants et variantes de réponse. Utiliser `npm run check`, `npm test` et les essais ciblés de la page. Les tests existants ne couvrent pas nécessairement toutes les interfaces et interactions tactiles.
