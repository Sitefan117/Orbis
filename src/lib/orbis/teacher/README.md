# teacher

**Rôle du dossier :** composants du suivi enseignant commun à Orbis.

- `LocalTrackingPanel.svelte` lit uniquement les bilans conservés dans le navigateur courant, calcule un résumé et permet un export CSV.
- Il dépend de `persistence/local-store.ts` pour les données et de `catalog/games.ts` pour les noms lisibles des jeux.
- `RemoteTeacherDashboard.svelte` lit les classes, résultats, sauvegardes et documents autorisés par les politiques RLS Supabase.
- Les opérations sensibles d’export, suppression, réinitialisation et copie passent par `orbis-admin`.
- `result-export.ts` et `LocalTrackingPanel.svelte` utilisent `csv.ts` pour
  encoder les cellules CSV destinées aux tableurs. Modifier ce format dans
  `csv.ts`, puis lancer `node --import tsx tests/orbis-result-export.test.ts`.

## Suivi manuel : calcul et espace

Dans `/teacher`, ouvrir **Suivi manuel des compétences**. Les deux tableaux
utilisent les mêmes élèves et gardent leurs propres états et commentaires.
Le premier clic dans une case change son état ; une note est enregistrée
indépendamment de cet état.

- `ManualCompetencyTrackers.svelte` possède la liste, le cache par compte et la
  file de modifications. `CompetencyTracker.svelte` affiche chaque tableau.
- `manual-competency-storage.ts` conserve les modifications dans localStorage
  sous une clé contenant l'UUID Supabase de l'enseignant. Les suppressions de
  la liste sont des entrées vides ; les anciens résultats restent conservés.
- `manual-competency-remote.ts` envoie les champs modifiés à Supabase
  (`teacher_manual_competencies`), avec la session enseignant courante.
  La RLS limite les lectures et écritures au propriétaire. Chaque champ est
  synchronisé séparément ; deux modifications concurrentes du même champ
  suivent le dernier enregistrement accepté par le serveur.
- Après une coupure réseau, la file locale est conservée et retentée ; le statut
  « Sauvegardé en ligne » n'apparaît qu'après une lecture serveur réussie.
  Le bouton de synchronisation permet également une tentative immédiate.
- Pour un ancien navigateur, cliquer **Importer mes anciens tableaux locaux**
  depuis le compte propriétaire. L'import ne remplace jamais une valeur déjà
  distante, conserve les sauvegardes historiques originales et ne peut être
  rattaché à un autre compte depuis ce navigateur. Les anciens codes archivés
  sont aussi importés. Aucun transfert automatique de données sans confirmation.

La migration [202612230001](../../../../supabase/migrations/202612230001_orbis_manual_competencies.sql)
doit être appliquée sur Supabase avant déploiement. GitHub Pages ne l'applique pas.
Test local : `node --import tsx tests/manual-competency-storage.test.ts`.
Les droits RLS doivent en plus être vérifiés avec deux enseignants fictifs et
un élève fictif sur un projet de test.
