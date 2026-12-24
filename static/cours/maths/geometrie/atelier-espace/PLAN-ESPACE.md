# Plan Espace : état du prototype

Référence du travail : version Orbis `7b4b6eb` et branche d'intégration isolée. Sept nouveaux fichiers OCR sont disponibles : le texte est extractible sur les extraits contrôlés. Certains noms ne correspondent pas au contenu du début du fichier ; leur lecture complète et leur classement restent à faire. Leurs apports ne sont pas encore intégrés.

## Structure commune

Thème → explications et exemples → questions à réponses simples et multiples → activités ouvertes et croquis facultatifs → corrigé. Les huit thèmes et leur banque sont définis dans `themes.js`. Chaque thème comprend dix questions et douze activités. Ce sont des exercices fixes ; ce n'est pas un générateur infini. Les exemples, consignes, réponses et schémas sont originaux ; ne pas y copier des pages issues de ressources protégées sans vérifier les droits.

## Correspondances proposées

| Thème | Codes principaux du suivi manuel | Support numérique | Papier / matériel |
|---|---|---|---|
| Figures planes | FP01, FP02, FP05–FP08, FP18–FP19 | Questions et deux missions Nexus existantes | Tri, description et justification |
| Droites et angles | FP02, FP05, FP09, FP13–FP16 | Questions ; mission Nexus d'observation de l'angle droit | Tracés instrumentés, mesure et codages |
| Constructions | FP03, FP04, FP09–FP12, FP17 | Questions et reproduction de modèles Nexus | Croquis, règle, équerre, compas et assemblages |
| Solides | SO01–SO03, SO09 | Questions et mission Nexus existante | Manipuler, décrire et construire des solides |
| Vues et développements | SO04–SO08, SO10, FP17 | Questions et modèles Nexus | Observer, dessiner, découper et plier |
| Transformations | TR01–TR13 | Questions et mission Nexus de reconnaissance d'un axe | Miroir, calque, pliages et tracés |
| Repérage | RP01–RP07 | Questions et grille de construction Nexus | Plans, quadrillages et déplacements réels |
| Défis | PG01–PG07 | Questions et enquêtes Nexus | Démarches, constructions et justification |

Ces correspondances indiquent les domaines abordés et pistes d'extension, pas une couverture complète ni une validation de toutes les compétences listées. Certaines compétences avancées n'ont qu'une définition, une question ou aucune activité dédiée. Un résultat Nexus ne remplit pas automatiquement le suivi manuel.

## Chaînage actuel et limites

Le catalogue ouvre l'atelier, Nexus possède un lien vers les dossiers et les dossiers contiennent un lien global vers Nexus et le carnet. Les liens ne sélectionnent pas encore automatiquement une mission de Nexus et ne conservent pas encore la position précise dans une séquence. `?theme=<id>` ouvre directement le thème dans l'atelier. Des croquis facultatifs sont disponibles pour les activités qui s'y prêtent. Les réponses et croquis sont temporaires et ne sont pas synchronisés.

## Douze missions : état

1. Comparaison de la réponse sur les chapitres : texte non disponible.
2. Documents enseignants : sept fichiers OCR reçus ; extraits lisibles, lecture intégrale et contrôle des correspondances à faire. Certains noms ne correspondent pas au texte initial.
3. Corrections urgentes : figures et carte mystère corrigées dans la branche, à vérifier visuellement avant publication.
4. Nexus : tests de génération et de cohérence, deux nouvelles missions ; contrôle exhaustif à l'écran non réalisé.
5. Carte thématique : huit thèmes et codes associés dans `themes.js`, classification à compléter après lecture des chapitres.
6. Aide-mémoire : première version intégrée aux thèmes, consultable et imprimable ; impression réelle à contrôler.
7. Structure commune : implémentée dans l'atelier, encore à compléter et enrichir par sous-thème.
8. Carnet : carte mystère corrigée, pas de relecture exhaustive ni de découpage complet.
9. Croquis transversal : intégré aux activités marquées, alternative papier ; pas de sauvegarde.
10. Nexus : nouvelles missions angles droits et axes ; transformations interactives, repérage et développements restent à créer.
11. Liens : catalogue ↔ atelier ↔ Nexus / carnet ; navigation ciblée et reprise de contexte à poursuivre.
12. Tests : structure, réponses, simulation DOM, moteur et build ; navigateur, impression réelle, tablette et comptes fictifs restent à tester.

## Sources et méthode

- CIIP, [MSN 21](https://portail.ciip.ch/per/learning-objectives/40/) et [MSN 31](https://portail.ciip.ch/per/learning-objectives/45/) : objectifs, progressions et attentes à vérifier au niveau individuel.
- Education Endowment Foundation, [Improving Mathematics in Key Stages 2 and 3](https://d2tic4wvo1iusb.cloudfront.net/production/eef-guidance-reports/maths-ks-2-3/EEF-Improving-Mathematics-in-Key-Stages-2-and-3-2022-Update.pdf) : choix intentionnel des représentations, exemples travaillés et problèmes. Recommandations générales, pas une validation spécifique de ce prototype.
