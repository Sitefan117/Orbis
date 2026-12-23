# Route `/grammaire_lab`

## But et public

Interface du Grammaire Lab, un parcours d’entraînement grammatical. La progression, les contenus, règles de correction et limites pédagogiques sont décrits dans [`src/lib/games/grammaire-lab/README.md`](../../lib/games/grammaire-lab/README.md).

## Architecture et résultats

`+page.svelte` orchestre les modes et l’interface ; le module `src/lib/games/grammaire-lab/` fournit les contenus et règles. La page utilise les services Orbis pour transmettre un bilan ; vérifier le code pour les champs précis enregistrés. Les résultats du jeu ne constituent pas une certification du PER.

## Vérification et précautions

Lancer `npm run check`, `npm test` et parcourir les modes construction et blocs, y compris les aides, erreurs et alternatives de réponses. Préserver les identifiants de niveaux et les critères de maîtrise si l’on modifie le contenu.
