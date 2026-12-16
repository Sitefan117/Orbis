/* Restore the course catalogue when returning from a standalone HTML document. */
(() => {
  const script = document.currentScript;
  if (!script?.src) return;

  // Tous les cours HTML partagent ce correctif d'impression. Une page sans
  // marge navigateur ne réserve plus d'espace aux en-têtes automatiques
  // (date, titre, URL). Le padding cloné redonne une marge propre au contenu
  // sur chaque feuille imprimée.
  const printStyle = document.createElement('style');
  printStyle.dataset.orbisPrintClean = 'true';
  printStyle.textContent = `
    @page { size: auto; margin: 0 !important; }
    @media print {
      html { margin: 0 !important; padding: 0 !important; }
      body {
        margin: 0 !important;
        padding: 10mm !important;
        -webkit-box-decoration-break: clone;
        box-decoration-break: clone;
      }
    }
  `;
  document.head.append(printStyle);

  const root = new URL('../', script.src);
  const fallback = new URL('?vue=cours', root);
  let destination = fallback;
  try {
    const saved = JSON.parse(sessionStorage.getItem('orbis-catalog-cours') || 'null');
    if (typeof saved?.href === 'string') {
      const candidate = new URL(saved.href, location.origin);
      if (candidate.origin === root.origin && candidate.pathname === root.pathname && candidate.searchParams.get('vue') === 'cours') destination = candidate;
    }
  } catch { /* The explicit fallback also works without browser storage. */ }
  const student = new URLSearchParams(location.search).get('eleve');
  if (student) destination.searchParams.set('eleve', student);
  document.querySelectorAll('a[data-orbis-catalog-return]').forEach((link) => {
    link.href = `${destination.pathname}${destination.search}`;
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
      event.preventDefault();
      location.replace(link.href);
    });
  });
  if (student) {
    document.querySelectorAll('a[data-orbis-course-link]').forEach((link) => {
      const course = new URL(link.href);
      course.searchParams.set('eleve', student);
      link.href = course.href;
    });
  }

  if (script.dataset.orbisNavigationOnly !== undefined) return;

  // Suivi commun des cours HTML : les cours historiques partagent ce script.
  // Le contenu libre reste dans la sauvegarde de l'élève ; Supabase ne reçoit
  // que la progression, les champs remplis et des métadonnées pédagogiques.
  const SUPABASE_URL = 'https://tnoyoleonpnwjujktpdc.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_ZbvCrE0wm-FLqUCww-VvRg_gSMTTakX';
  const SESSION_KEY = 'orbis:supabase-session:v1';
  const slug = script.dataset.orbisCourseId ||
    location.pathname.replace(/\/$/, '').split('/').filter(Boolean).slice(-1)[0] || 'course';
  const courseGameId = `course-${slug}`.slice(0, 80);
  const courseActivityId = `static-${slug}`.slice(0, 120);
  const session = (() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      const value = raw ? JSON.parse(raw) : null;
      return value?.accessToken && value?.userId ? value : null;
    } catch { return null; }
  })();
  const syncButton = script.dataset.orbisConfirmedSync !== undefined
    ? document.querySelector('[data-orbis-course-sync]') : null;
  const syncNote = syncButton ? document.querySelector('#save-note') : null;
  let remoteRevision = 0;
  let saveTimer;
  // Keep the historical guest key. Authenticated written drafts belong to one account.
  const writtenOnly = script.dataset.writtenOnly !== undefined;
  const storageKey = syncButton || (writtenOnly && session)
    ? `orbis:course-progress:${courseGameId}:${session?.userId ?? 'guest'}`
    : `orbis:course-progress:${courseGameId}`;
  const questions = () => Array.from(document.querySelectorAll('[data-digital-exercise], .task, .checkrow'));
  const responseFields = () => {
    // The original algebra course saved fields by position. Its new textareas
    // follow the original fields in storage, even when interleaved on screen.
    return [
      ...document.querySelectorAll('input, textarea:not([data-orbis-added-response]), select'),
      ...document.querySelectorAll('textarea[data-orbis-added-response]')
    ];
  };
  const collectState = () => {
    const values = responseFields().map((element, index) => ({
      index, value: element.value, checked: 'checked' in element ? Boolean(element.checked) : undefined
    }));
    const completed = questions().map((element, index) => ({
      index, completed: element.dataset.completed === 'true',
      ...(syncButton ? { verified: element.dataset.completed !== undefined } : {})
    }));
    return { version: 1, path: location.pathname, scrollY: Math.round(window.scrollY), values, completed, updatedAt: new Date().toISOString() };
  };
  const applyState = (state) => {
    if (!state || typeof state !== 'object') return;
    const fields = responseFields();
    for (const item of state.values || []) {
      const element = fields[item.index];
      if (!element) continue;
      element.value = item.value || '';
      if ('checked' in element && typeof item.checked === 'boolean') element.checked = item.checked;
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    }
    for (const item of state.completed || []) {
      const element = questions()[item.index];
      if (element && item.completed) element.dataset.completed = 'true';
      else if (element && syncButton && item.verified) element.dataset.completed = 'false';
    }
    if (!location.hash && Number.isFinite(state.scrollY)) window.scrollTo({ top: state.scrollY, behavior: 'instant' });
  };
  const localRestore = () => {
    try { applyState(JSON.parse(localStorage.getItem(storageKey) || 'null')); } catch { /* progression locale indisponible */ }
  };
  const headers = () => ({ apikey: SUPABASE_KEY, authorization: `Bearer ${session.accessToken}`, 'content-type': 'application/json' });
  const remoteRestore = async () => {
    if (!session) return;
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/game_saves?student_id=eq.${encodeURIComponent(session.userId)}&game_id=eq.${encodeURIComponent(courseGameId)}&select=state,revision&limit=1`, { headers: headers() });
      if (!response.ok) return;
      const row = (await response.json())[0];
      if (row) { remoteRevision = Number(row.revision) || 0; applyState(row.state); }
    } catch { /* le cours reste utilisable hors ligne */ }
  };
  const saveProgress = async () => {
    const state = collectState();
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* stockage local plein ou bloqué */ }
    if (!session) return;
    try {
      const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/orbis_save_game_state`, {
        method: 'POST', headers: headers(), keepalive: true,
        body: JSON.stringify({ p_game_id: courseGameId, p_format_version: 1, p_state: state, p_expected_revision: remoteRevision, p_updated_at: state.updatedAt })
      });
      if (response.ok) remoteRevision = Number(await response.json()) || remoteRevision + 1;
    } catch { /* la prochaine ouverture resynchronisera la progression locale */ }
  };
  const sendCourseEvent = async (state = collectState(), reportId = null) => {
    if (!session || writtenOnly) return false;
    const items = questions();
    if (syncButton) {
      const verified = state.completed.filter(item => item.verified);
      if (!verified.length) return true;
      const details = verified.map(item => {
        const exercise = items[item.index];
        return {
          questionIndex: item.index,
          questionId: `${courseActivityId}-${item.index + 1}`,
          category: exercise.closest('[data-section]')?.getAttribute('data-section') || 'Grandeurs et mesures',
          prompt: (exercise.querySelector('h4, label')?.textContent || 'Exercice').trim().slice(0, 500),
          correct: item.completed
        };
      });
      const correct = verified.filter(item => item.completed).length;
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/activity_events`, {
          method: 'POST',
          headers: { ...headers(), prefer: 'resolution=ignore-duplicates,return=minimal' },
          body: JSON.stringify({
            event_id: reportId, student_id: session.userId, game_id: courseGameId,
            activity_id: courseActivityId, skill_id: 'grandeurs-et-mesures',
            correct_count: correct, question_count: verified.length,
            error_count: verified.length - correct, response_details: details,
            activity_kind: 'course', metadata: { staticCourse: true, exerciseCount: items.length },
            session_id: reportId, occurred_at: new Date().toISOString()
          })
        });
        return response.ok;
      } catch { return false; }
    }
    const completed = items.filter((item) => item.dataset.completed === 'true').length;
    const details = items.slice(0, 200).map((item, index) => ({ questionIndex: index, questionId: `${courseActivityId}-${index + 1}`, category: item.closest('[data-section]')?.getAttribute('data-section') || 'Cours', prompt: (item.querySelector('h3,h4,.question,.prompt')?.textContent || `Activité ${index + 1}`).trim().slice(0, 500), response: '', expected: '', correct: item.dataset.completed === 'true', attempts: 1 }));
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/activity_events`, { method: 'POST', keepalive: true, headers: { ...headers(), prefer: 'resolution=ignore-duplicates,return=minimal' }, body: JSON.stringify({ event_id: crypto.randomUUID(), student_id: session.userId, game_id: courseGameId, activity_id: courseActivityId, skill_id: `course.${slug}`, correct_count: Math.max(0, completed), question_count: Math.max(1, items.length), error_count: 0, error_families: [], hints_used: null, duration_seconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)), response_details: details, metadata: { staticCourse: true, path: location.pathname, completionRate: items.length ? Math.round(completed / items.length * 100) : 0, valuesSaved: state.values.length }, activity_kind: 'course', session_id: crypto.randomUUID(), occurred_at: new Date().toISOString() }) });
    } catch { /* un bilan manqué ne doit pas bloquer la sortie du cours */ }
  };
  const initializeConfirmedSync = () => {
    let records = {};
    try { records = JSON.parse(localStorage.getItem(storageKey) || '{}'); } catch {}
    const localState = records.state;
    let conflict = false;
    const recordLocal = (state, pending) => {
      records = { ...records, state, pending, revision: conflict ? records.revision : remoteRevision };
      try {
        localStorage.setItem(storageKey, JSON.stringify(records));
        return true;
      } catch { return false; }
    };
    const note = (message) => { if (syncNote) syncNote.textContent = message; };
    const sessionValid = session && (!session.expiresAt || session.expiresAt > Date.now() / 1000);
    if (!sessionValid) {
      applyState(localState);
      const saveLocally = () => {
        recordLocal(collectState(), true)
          ? note('Enregistré sur cet appareil. Connecte-toi à Orbis pour reprendre sur un autre iPad.')
          : note('Le stockage de cet appareil est indisponible.');
      };
      document.addEventListener('input', saveLocally);
      document.addEventListener('change', saveLocally);
      note('Connecte-toi à ton compte élève Orbis pour synchroniser et envoyer tes résultats.');
      return;
    }

    syncButton.hidden = false;
    syncButton.disabled = true;
    const fields = responseFields();
    const enabledFields = fields.filter(field => !field.disabled);
    enabledFields.forEach(field => { field.disabled = true; });
    note('Recherche de ta progression Orbis…');
    let serverReady = false;
    let restoring = true;
    let pending = false;
    let queue = Promise.resolve();
    let report = records.report;
    const restore = (async () => {
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/game_saves?student_id=eq.${encodeURIComponent(session.userId)}&game_id=eq.${encodeURIComponent(courseGameId)}&select=state,revision&limit=1`, {
          headers: headers(), signal: AbortSignal.timeout?.(8000)
        });
        if (!response.ok) throw new Error('restore');
        const row = (await response.json())[0];
        remoteRevision = Number(row?.revision) || 0;
        conflict = !!records.pending && Number(records.revision) !== remoteRevision;
        pending = !!records.pending;
        applyState(pending ? localState : row?.state ?? localState);
        serverReady = true;
        note(conflict
          ? 'Le cahier a été modifié sur un autre appareil. La version locale est conservée ici.'
          : row && !pending ? 'Ta progression Orbis est chargée.' : 'Tu peux commencer. Utilise le bouton avant de changer d’appareil.');
      } catch {
        remoteRevision = Number(records.revision) || 0;
        applyState(localState);
        note('Reprise en ligne indisponible. Tu peux travailler ici. Recharge la page lorsque la connexion revient.');
      } finally {
        restoring = false;
        enabledFields.forEach(field => { field.disabled = false; });
        syncButton.disabled = false;
      }
    })();

    const persist = async (state) => {
      if (!pending) return serverReady && !conflict;
      const localSaved = recordLocal(state, true);
      if (!serverReady || conflict) {
        note(conflict
          ? 'Une version plus récente existe sur un autre appareil. Synchronisation interrompue.'
          : localSaved ? 'Progression enregistrée sur cet appareil. Recharge la page une fois reconnecté.'
          : 'La progression n’a pas pu être enregistrée.');
        return false;
      }
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/orbis_save_game_state`, {
          method: 'POST', headers: headers(), keepalive: true,
          body: JSON.stringify({ p_game_id: courseGameId, p_format_version: 1,
            p_state: state, p_expected_revision: remoteRevision, p_updated_at: state.updatedAt })
        });
        if (response.status === 409) conflict = true;
        if (!response.ok) throw new Error('save');
        remoteRevision = Number(await response.json()) || remoteRevision + 1;
        const latest = collectState();
        pending = JSON.stringify([latest.values, latest.completed]) !== JSON.stringify([state.values, state.completed]);
        recordLocal(pending ? latest : state, pending);
        return true;
      } catch {
        note(conflict ? 'Une version plus récente existe sur un autre appareil. Synchronisation interrompue.'
          : localSaved ? 'Progression enregistrée sur cet appareil. Réessaie quand la connexion revient.'
          : 'La progression n’a pas pu être enregistrée.');
        return false;
      }
    };
    const enqueue = (job) => { queue = queue.then(job, job); return queue; };
    const changed = () => {
      if (restoring) return;
      pending = true;
      recordLocal(collectState(), true);
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => { void enqueue(() => persist(collectState())); }, 1200);
    };
    document.addEventListener('input', changed);
    document.addEventListener('change', changed);
    window.addEventListener('pagehide', () => {
      if (restoring || !pending) return;
      clearTimeout(saveTimer);
      void enqueue(() => persist(collectState()));
    });
    syncButton.addEventListener('click', () => {
      if (!serverReady || conflict) {
        note(conflict
          ? 'Une autre version a été enregistrée sur un autre appareil. Le bilan n’a pas été envoyé.'
          : 'La connexion Orbis est indisponible. Recharge la page pour réessayer.');
        return;
      }
      clearTimeout(saveTimer);
      syncButton.disabled = true;
      note('Enregistrement et envoi en cours…');
      void enqueue(async () => {
        try {
          await restore;
          const state = collectState();
          if (!pending && remoteRevision === 0) {
            note('Fais un exercice avant d’enregistrer ta progression.');
            return;
          }
          if (!await persist(state)) return;
          const verified = state.completed.filter(item => item.verified);
          if (!verified.length) {
            note('Progression enregistrée sur Orbis. Vérifie au moins une réponse pour envoyer un bilan.');
            return;
          }
          const signature = JSON.stringify(verified);
          if (report?.signature !== signature) report = { signature, id: crypto.randomUUID() };
          records.report = report;
          recordLocal(pending ? collectState() : state, pending);
          const sent = await sendCourseEvent(state, report.id);
          note(sent ? 'Progression enregistrée sur Orbis. Bilan envoyé à ton enseignant·e.'
            : 'Progression enregistrée. Le bilan n’a pas été envoyé. Réessaie avec le bouton.');
        } finally { syncButton.disabled = false; }
      });
    });
  };
  const startedAt = Date.now();
  const initializeCourseTracking = () => {
    if (syncButton) { initializeConfirmedSync(); return; }
    localRestore();
    void remoteRestore();
    document.addEventListener('input', () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => void saveProgress(), 1200); });
    document.addEventListener('change', () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => void saveProgress(), 1200); });
    window.addEventListener('pagehide', () => { void saveProgress(); void sendCourseEvent(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeCourseTracking, { once: true });
  else initializeCourseTracking();
})();
