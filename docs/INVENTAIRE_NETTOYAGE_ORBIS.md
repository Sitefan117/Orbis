# Inventaire de nettoyage Orbis — état GitHub

Instantané du 23 décembre 2026, commit de référence `b00f81887ff82c4672a2921663351645d3133a1f` (branche main avant l'ajout de cette documentation). Cet inventaire actualise le diagnostic local du 21 décembre 2026. Aucun fichier applicatif n'a été supprimé. Les fichiers locaux non publiés, les données de test non versionnées, les dépendances installées et les sorties de compilation ne font pas partie de cette mesure.

## Résumé

- 4 428 fichiers versionnés, dont 4 058 sous static/.
- 5 groupes de ressources statiques strictement identiques selon leur SHA Git et leur taille ; gain théorique maximal : 13 736 721 octets, sans tenir compte des URL ni des consommateurs.
- Les routes et anciennes URL restent accessibles indépendamment de leur présence dans les menus. Une référence indirecte ou une URL externe peut exister même si aucune référence littérale n’est détectée.

## Constats et précautions du diagnostic initial

- **Audio :** le Musée et English Lab construisent les chemins à partir des identifiants du lexique (fonction audioPath). Une absence de nom littéral n'est pas une preuve d'inutilisation. Exécuter `python3 docs/propositions-skills-orbis/orbis-maintenance/scripts/audio.py` depuis la racine, sur la version à nettoyer. Le test de la copie locale historique a donné 940 concordances Musée et 950 English Lab sans ID vide, répété, voix manquante ni voix hors lexique ; ce résultat ne valide pas la version distante.
- **Images et CSS :** deux fichiers identiques peuvent répondre à deux usages différents (catalogue, cours, impression, interface). Une mutualisation exige une modification des consommateurs et un test du rendu.
- **Nox :** conserver la redirection `static/mascotte-noireau/index.html` publiée sur GitHub pour les liens historiques. Ne pas restaurer les médias Noireau supprimés ni supprimer la redirection par simple comparaison.
- **Archives et maquettes :** conserver les archives documentées, prototypes et travaux locaux tant que leur traitement n'a pas été décidé. Ne pas publier des fichiers de travail ou des données personnelles par défaut.
- **Métadonnées macOS :** les fichiers .DS_Store ignorés ne sont pas comptés dans les gains du dépôt.

## Doublons stricts dans static/

Cet inventaire est une liste de pistes à examiner, non une liste de suppressions. Les égalités sont confirmées par l'identifiant de blob Git de la version distante. La taille affichée est celle d'une copie.

### Groupe 1 — 3 copies de 2 637 373 octets

- `static/images/english-lab/lab-background.png`
- `static/images/english_lab.png`
- `static/images/games/english_lab.png`

### Groupe 2 — 2 copies de 3 807 139 octets

- `static/images/mesurovia/regions/missions-maitrise.png`
- `static/images/mesurovia/villages/missions-maitrise-map.png`

### Groupe 3 — 2 copies de 2 326 676 octets

- `static/cours/maths/calcul-mental/atelier/assets/nox-poses.png`
- `static/mascotte-nox/planches/catalogue-guide-4x2.png`

### Groupe 4 — 2 copies de 1 854 923 octets

- `static/images/games/musee_vocabulaire.png`
- `static/images/musee-vocabulaire/ecole-sprites-v1.png`

### Groupe 5 — 2 copies de 473 237 octets

- `static/images/games/maree-x.jpg`
- `static/jeux/maree-x/deck.jpg`

## Routes Svelte (pages)

- `src/routes/+page.svelte`
- `src/routes/atelier-suivi/+page.svelte`
- `src/routes/bazar/+page.svelte`
- `src/routes/calculs/+page.svelte`
- `src/routes/confidentialite/+page.svelte`
- `src/routes/conju_lab/+page.svelte`
- `src/routes/dactylographie/+page.svelte`
- `src/routes/deutsch-werkstatt/+page.svelte`
- `src/routes/english_lab/+page.svelte`
- `src/routes/fractionstower2/+page.svelte`
- `src/routes/fractionstower2/play/+page.svelte`
- `src/routes/geometrie/+page.svelte`
- `src/routes/grammaire_lab/+page.svelte`
- `src/routes/livrets/+page.svelte`
- `src/routes/maree-x/+page.svelte`
- `src/routes/mathhunt/+page.svelte`
- `src/routes/mesurovia/+page.svelte`
- `src/routes/musee_vocabulaire/+page.svelte`
- `src/routes/musee_vocabulaire/atelier/+page.svelte`
- `src/routes/numeria/+page.svelte`
- `src/routes/pcp/+page.svelte`
- `src/routes/race/+page.svelte`
- `src/routes/shift/+page.svelte`
- `src/routes/student/+page.svelte`
- `src/routes/student/sync/+page.svelte`
- `src/routes/teacher/+page.svelte`
- `src/routes/teacher/admin/+page.svelte`

## Pages HTML statiques de cours

- `static/cours/cahier-canaux-artisans.html`
- `static/cours/cahier-clairieres-compas.html`
- `static/cours/cahier-hautes-terres.html`
- `static/cours/cahier-sentiers-moulin.html`
- `static/cours/corrige-canaux-artisans.html`
- `static/cours/corrige-clairieres-compas.html`
- `static/cours/corrige-hautes-terres.html`
- `static/cours/corrige-sentiers-moulin.html`
- `static/cours/cours-conversions-reference.html`
- `static/cours/francais/grammaire/atelier-des-phrases.html`
- `static/cours/francais/grammaire/cahier-des-phrases.html`
- `static/cours/francais/grammaire/corrige-des-phrases.html`
- `static/cours/francais/grammatelier/aide-memoire.html`
- `static/cours/francais/grammatelier/index.html`
- `static/cours/maths/algebre/cours-algebre-sequences-0-a-4.html`
- `static/cours/maths/algebre/exercices-complementaires.html`
- `static/cours/maths/calcul-mental/atelier/aide-memoire.html`
- `static/cours/maths/calcul-mental/atelier/index.html`
- `static/cours/maths/calcul-mental/cahier-mathracer.html`
- `static/cours/maths/calcul-mental/corrige-mathracer.html`
- `static/cours/maths/calcul-mental/mathracer.html`
- `static/cours/maths/fractions/complet.html`
- `static/cours/maths/fractions/etape-1.html`
- `static/cours/maths/fractions/etape-2.html`
- `static/cours/maths/fractions/etape-3.html`
- `static/cours/maths/fractions/etape-4.html`
- `static/cours/maths/fractions/etape-5.html`
- `static/cours/maths/fractions/etape-6.html`
- `static/cours/maths/fractions/etape-7.html`
- `static/cours/maths/fractions/etape-8.html`
- `static/cours/maths/fractions/etape-9.html`
- `static/cours/maths/fractions/etapes.html`
- `static/cours/maths/geometrie/aide-memoire.html`
- `static/cours/maths/geometrie/carnet.html`
- `static/cours/maths/geometrie/croquis.html`
- `static/cours/maths/mesures/mesurovia/aires-perimetres.html`
- `static/cours/maths/mesures/mesurovia/conversions.html`
- `static/cours/maths/mesures/mesurovia/fondations.html`
- `static/cours/maths/mesures/mesurovia/missions-maitrise.html`
- `static/cours/maths/mesures/mesurovia/volumes-capacites.html`
- `static/cours/maths/mesures/premiers-pas-conversions.html`
- `static/cours/maths/mesures/reference.html`

## Méthode avant tout nettoyage

1. Refaire la mesure sur le commit courant. Pour un doublon, vérifier les chemins exacts et construits (imports, CSS, JSON, scripts, catalogues, liens internes et anciens accès directs).
2. Classer chaque piste : utilisée, mutualisable après adaptation, à vérifier, supprimable avec preuve.
3. Vérifier les liens, le build avec le préfixe de production, l'impression et les parcours concernés. Prévoir une restauration et mesurer le gain réel.
4. Ne pas supprimer ni déplacer de migrations, archives ou sauvegardes sans décision explicite.

Voir le [guide de maintenance](propositions-skills-orbis/orbis-maintenance/SKILL.md). Le balayage Git ne mesure ni les téléchargements réels, ni les références dans des sites externes, ni les usages en classe. Le diagnostic original du 21 décembre reste conservé localement.
