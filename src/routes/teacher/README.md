# Espace enseignant Orbis

Ce document aide à utiliser et à maintenir les routes `/teacher` et `/teacher/admin` ; la version exécutée du code prime si ce texte devient ancien. Le préfixe de déploiement vient de `$app/paths` (`base`). Sur GitHub Pages, le site est statique : les API serveur SvelteKit et SQLite locales ne sont pas exécutées par Pages.

## Utilisation et embranchements

1. Sur `/teacher`, une session enseignante valide est nécessaire. `auth/client.ts` restaure/renouvelle la session, puis vérifie le rôle. Sans session : formulaire de connexion ; rôle non enseignant : refus. Les classes et élèves accessibles sont chargés après connexion. L’absence de résultats peut signifier absence de traces ou données inaccessibles : vérifier les messages et les filtres avant de conclure.
2. Le tableau `RemoteTeacherDashboard` dispose des vues **Vue générale**, **À voir** et **Parcours**. Les filtres classe, élève, type, jeu ou cours, période et date se combinent. La date précise supplante la période ; pour le Bureau des objets introuvables, le filtre d’étape s’ajoute. « Effacer les filtres » rétablit les valeurs par défaut.
3. Vue générale : des cartes et graphiques résument les traces filtrées. Le graphique « Activités dans le temps » compte les traces par jour ; cliquer sur un jour sélectionne cette date et ouvre les parcours. Cliquer sur une activité de la liste des résultats par jeu sélectionne ce jeu et les parcours correspondants. Une trace n’est pas forcément une séance complète : certains jeux enregistrent une trace par question.
4. Dans **Parcours**, ouvrir un groupe élève / activité / date puis « Voir les réponses ». Les activités récentes dans les autres vues proposent également « Voir les questions ». `ActivityQuestionHistory.svelte` affiche les questions et tentatives enregistrées : question, réponse, attendu, réussite et temps disponibles. Si un jeu ne transmet pas ces détails, ils ne peuvent pas être reconstruits. Le Bureau des objets introuvables utilise un regroupement spécifique (`bureau-progress.ts`).
5. Sélectionner un élève pour sa fiche ; cliquer sur une compétence pour filtrer ses parcours, puis retirer ce filtre depuis la zone de recherche. Consulter aussi ses sauvegardes et, lorsqu’ils sont autorisés et disponibles, ses documents PCP. Les résultats par élève sont des indicateurs descriptifs : ne pas interpréter une moyenne transversale comme une note ou un diagnostic. Les durées et indices non enregistrés sont inconnus ; les graphiques reposent sur les traces effectivement remontées.
6. Les exports CSV/PDF appliquent les filtres courants. Le suivi local (`LocalTrackingPanel.svelte`) concerne uniquement le navigateur courant et n’équivaut pas au suivi distant. La grille manuelle (`CompetencyTracker.svelte`) a sa propre persistance ; ne pas la confondre avec les réponses synchronisées. L’outil historique Fraction Tower importe et exporte les sauvegardes séparément.
7. `/teacher/admin` réutilise la page avec `mode="admin"` : classes, comptes élèves, mots de passe, tâches et opérations administratives. Une suppression ou une copie agit sur des données réelles : vérifier les confirmations et les messages de retour. Les profils de démonstration de cette page sont de vrais comptes créés à distance, distincts de la maquette HTML fictive.

## Architecture et dépendances

- `+page.svelte` : session, navigation, listes de classes et élèves, gestion des comptes et des tâches, affichage du tableau local et des composants de suivi. `admin/+page.svelte` réutilise cette page.
- `$lib/orbis/teacher/RemoteTeacherDashboard.svelte` : chargement des activités et sauvegardes, filtres, regroupements, graphiques, parcours, détails et exports. Les états réactifs Svelte 5 (`$state`, `$derived`, `$effect`) actualisent les vues.
- `$lib/orbis/teacher/remote.ts` : accès REST Supabase avec session courante ; classes, inscriptions, profils, événements, sauvegardes et documents. Les opérations administratives concernées passent par la fonction distante `orbis-admin` ; la sécurité dépend des règles RLS et de cette fonction, pas du filtrage visuel.
- `$lib/orbis/teacher/activity-question-history.ts` et `ActivityQuestionHistory.svelte` : normalisation et rendu des détails et essais ; `activity-duration.ts` gère les durées. `bureau-progress.ts` traite le Bureau ; `nexus-construction-summary.ts` résume les constructions Nexus. Marée X utilise son curriculum et son journal.
- `$lib/orbis/results/contract.ts` définit notamment `ResponseDetail` ; la collecte et la synchronisation passent par les modules `tracking`, `results` et `persistence`. Une sauvegarde reprenable, une trace d’activité et un document PCP sont des objets distincts.
- `learning-taxonomy.ts` nomme les compétences ; `result-export.ts` et `csv.ts` construisent les exports et protègent les cellules CSV interprétables comme formules. `tasks/remote.ts` gère les consignes.
- Dépendances principales : Svelte 5, SvelteKit, TypeScript, client REST Supabase et `jspdf` pour le PDF. Les graphiques du tableau utilisent HTML/CSS et les données déjà chargées ; aucune bibliothèque de graphiques supplémentaire.

## Reprise et contrôles

Lire d’abord `AGENTS.md` s’il existe, puis les fichiers ci-dessus, `package.json`, `tests/README-TESTS.md`, `docs/ORBiS_SUIVI_PEDAGOGIQUE.md` et les tests applicables. Ne pas modifier les clés de stockage, règles métier, authentification ou schéma distant sans analyse et migration adaptées. Ne jamais fabriquer des réponses ou traiter une mesure absente comme une mesure réelle.

```bash
npm run check
npm test
npm run build
```

Compléter avec les tests ciblés du suivi et une vérification navigateur : connexion, états vide et erreur, filtres combinés, sélection graphique, parcours, détail et retour, exports, clavier et tablette. Tester les politiques RLS sur un projet de test isolé avec deux enseignants et deux classes ; les tests locaux ne prouvent ni les droits effectifs ni le bon fonctionnement du service distant. Vérifier le déploiement GitHub Pages et le préfixe réel après publication.
