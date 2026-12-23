# Synchronisation élève

Sous-route de synchronisation de l’espace élève. `+page.svelte` orchestre l’interface ; les contrats et services sont à suivre dans ses imports, notamment les modules de `src/lib/orbis/` et `supabase/` lorsqu’ils sont utilisés.

Ne pas modifier le format des données ou le traitement des erreurs sans vérifier les migrations, les politiques Supabase et les mécanismes de reprise. Une synchronisation échouée doit rester distinguable d’une donnée enregistrée localement. Vérifier `npm run check`, `npm test` et les scénarios réseau applicables.
