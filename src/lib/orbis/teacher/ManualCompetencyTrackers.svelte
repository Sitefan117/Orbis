<script lang="ts">
  import { onMount } from 'svelte';
  import CompetencyTracker from './CompetencyTracker.svelte';
  import { currentSession, refreshRemoteSession } from '$lib/orbis/auth/client';
  import {
    acknowledgeManual, cellEntry, claimLegacy, effectiveEntries, emptyManualCache, legacyAvailable, legacyEntries,
    manualCacheKey, manualView, readManualCache, rosterEntry, rosterValue, writeManualCache,
    type ManualCache, type ManualCell, type ManualEntries, type ManualPending, type ManualScope, type ManualStudent
  } from './manual-competency-storage';
  import { fetchManualEntries, uploadManualEntries } from './manual-competency-remote';

  let owner = '';
  let cache = $state<ManualCache>(emptyManualCache());
  let ready = $state(false);
  let canImport = $state(false);
  let status = $state('Chargement du suivi…');
  let busy = $state(false);
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let view = $derived(manualView(effectiveEntries(cache)));
  let pendingCount = $derived(Object.keys(cache.pending).length + Object.keys(cache.importing).length);

  function read() { return readManualCache(localStorage, owner); }
  function save(next: ManualCache) {
    writeManualCache(localStorage, owner, next);
    cache = next;
  }
  function schedule(delay = 500) {
    clearTimeout(timer);
    timer = setTimeout(() => void sync(), delay);
  }
  function update(entries: ManualEntries) {
    if (!owner || currentSession()?.userId !== owner) return;
    try {
      const next = read();
      for (const [key, value] of Object.entries(entries)) {
        next.pending[key] = { value, operation: crypto.randomUUID() };
      }
      save(next);
      status = 'Enregistré sur cet appareil · synchronisation en attente';
      schedule();
    } catch {
      status = 'Échec de la sauvegarde locale : modification non enregistrée.';
      cache = { ...cache };
    }
  }
  function updateStudents(next: ManualStudent[]) {
    const changes: ManualEntries = {};
    for (const student of view.students) {
      if (!next.some(s => s.id === student.id)) changes[rosterEntry(student.id)] = '';
    }
    for (const student of next) {
      if (!view.students.some(s => s.id === student.id && s.name === student.name)) changes[rosterEntry(student.id)] = rosterValue(student.name, Date.now());
    }
    update(changes);
  }
  function updateCell(scope: ManualScope, key: string, field: keyof ManualCell, value: string) {
    update({ [cellEntry(scope, key, field)]: value });
  }
  function importLocal() {
    if (!owner || currentSession()?.userId !== owner || !canImport) return;
    if (!confirm('Importer les deux anciens tableaux de ce navigateur dans ton compte enseignant ? Confirme uniquement si ces données t’appartiennent. Les valeurs déjà enregistrées en ligne restent prioritaires.')) return;
    try {
      const next = read();
      claimLegacy(localStorage, owner);
      next.importStarted = true;
      for (const [key, value] of Object.entries(legacyEntries(localStorage))) {
        next.importing[key] = { value, operation: crypto.randomUUID() };
      }
      save(next);
      canImport = false;
      status = 'Import local préparé · synchronisation en attente';
      schedule(0);
    } catch { status = 'Import non enregistré. Les anciennes données restent présentes dans le navigateur.'; }
  }

  async function syncLocked() {
    if (stopped || !owner) return;
    const session = await refreshRemoteSession();
    if (stopped || (session ?? currentSession())?.userId !== owner) throw new Error('manual-session-unavailable');
    for (const kind of ['importing', 'pending'] as const) {
      const queued = Object.entries(read()[kind]);
      for (let i = 0; i < queued.length; i += 200) {
        if (stopped) return;
        const sent: ManualPending = Object.fromEntries(queued.slice(i, i + 200));
        await uploadManualEntries(owner, sent, kind === 'importing');
        const latest = read();
        // A newer edit made during the request must remain in the queue.
        latest[kind] = acknowledgeManual(latest[kind], sent);
        if (kind === 'pending') {
          for (const [key, item] of Object.entries(sent)) latest.entries[key] = item.value;
        }
        // Retain imported data in the local view until the authoritative read.
        else {
          for (const [key, item] of Object.entries(sent)) if (!(key in latest.entries)) latest.entries[key] = item.value;
        }
        if (stopped) { writeManualCache(localStorage, owner, latest); return; }
        save(latest);
      }
    }
    if (stopped) return;
    const entries = await fetchManualEntries(owner);
    if (stopped) return;
    const latest = read();
    latest.entries = entries;
    if (latest.importStarted && !Object.keys(latest.importing).length) latest.imported = true;
    save(latest);
    canImport = !latest.importStarted && legacyAvailable(localStorage, owner);
    status = Object.keys(latest.pending).length || Object.keys(latest.importing).length
      ? 'Synchronisation en attente…'
      : '✓ Sauvegardé en ligne · ' + new Date().toLocaleTimeString('fr-CH', { hour: '2-digit', minute: '2-digit' });
  }

  async function sync() {
    if (busy || stopped || !owner) return;
    busy = true;
    try {
      // Serialize requests from tabs on the same browser, if Web Locks is available.
      if (navigator.locks) await navigator.locks.request(manualCacheKey(owner), syncLocked);
      else await syncLocked();
    } catch {
      if (!stopped) status = 'Synchronisation indisponible · les données locales sont conservées.';
    } finally {
      busy = false;
      if (!stopped) ready = true;
      if (!stopped && (Object.keys(cache.pending).length || Object.keys(cache.importing).length)) schedule(5000);
    }
  }

  onMount(() => {
    owner = currentSession()?.userId ?? '';
    if (!owner) { status = 'Connecte-toi avec ton compte enseignant.'; return; }
    try {
      cache = read();
      canImport = !cache.importStarted && legacyAvailable(localStorage, owner);
      ready = localStorage.getItem(manualCacheKey(owner)) !== null;
    } catch {
      status = 'Sauvegarde locale inaccessible. Recharge la page avant de modifier le suivi.';
      return;
    }
    const online = () => void sync();
    const refreshVisible = () => { if (document.visibilityState === 'visible') void sync(); };
    const storageChanged = (event: StorageEvent) => {
      if (event.key === manualCacheKey(owner)) {
        try { cache = read(); } catch { /* Keep the last good view. */ }
      }
    };
    window.addEventListener('online', online);
    window.addEventListener('storage', storageChanged);
    document.addEventListener('visibilitychange', refreshVisible);
    const interval = setInterval(() => void sync(), 30_000);
    void sync();
    return () => {
      stopped = true;
      clearTimeout(timer);
      clearInterval(interval);
      window.removeEventListener('online', online);
      window.removeEventListener('storage', storageChanged);
      document.removeEventListener('visibilitychange', refreshVisible);
    };
  });
</script>

<div class="sync-panel">
  <p role="status">{status}{#if pendingCount} ({pendingCount} modification{pendingCount === 1 ? '' : 's'}){/if}</p>
  <div class="actions">
    {#if canImport}<button onclick={importLocal} disabled={busy}>Importer mes anciens tableaux locaux</button>{/if}
    <button onclick={() => void sync()} disabled={busy}>{busy ? 'Synchronisation…' : 'Synchroniser maintenant'}</button>
  </div>
  {#if canImport}<small>À faire une seule fois sur le navigateur où tu as saisi tes anciens suivis. Les données d’origine ne sont pas supprimées.</small>{/if}
</div>
{#if ready}
  <CompetencyTracker students={view.students} cells={view.cells.calcul} onStudentsChange={updateStudents} onCellChange={(key, field, value) => updateCell('calcul', key, field, value)} />
  <CompetencyTracker scope="espace" students={view.students} cells={view.cells.espace} onStudentsChange={updateStudents} onCellChange={(key, field, value) => updateCell('espace', key, field, value)} />
{/if}

<style>
  .sync-panel{border:1px solid #dbe3ec;border-radius:10px;padding:.8rem 1rem;margin:1rem 0;color:#334155;background:#f8fafc;display:flex;gap:.7rem;align-items:center;flex-wrap:wrap}
  p{margin:0;font-size:.85rem;flex:1;min-width:210px}.actions{display:flex;gap:.5rem;flex-wrap:wrap}button{border:1px solid #cbd5e1;border-radius:8px;padding:.5rem .7rem;background:white;color:#334155;font:inherit;font-size:.8rem;font-weight:700;cursor:pointer}button:disabled{opacity:.6;cursor:wait}small{flex-basis:100%;color:#64748b}
</style>
