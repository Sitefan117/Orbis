/* Le jeu statique utilise les mêmes sauvegardes et événements qu’Orbis. */
window.bureauSync = (() => {
  'use strict';

  const gameId = 'bureau_algebre';
  const endpoint = 'https://tnoyoleonpnwjujktpdc.supabase.co/rest/v1';
  const publicKey = 'sb_publishable_ZbvCrE0wm-FLqUCww-VvRg_gSMTTakX';
  const sessionKey = 'orbis:supabase-session:v1';

  function session() {
    try {
      const saved = JSON.parse(localStorage.getItem(sessionKey) ?? sessionStorage.getItem(sessionKey));
      return typeof saved?.userId === 'string' && typeof saved.accessToken === 'string' && saved.accessToken ? saved : null;
    } catch { return null; }
  }

  function theoryMask(record, example) {
    const count = Math.max(0, Math.min(3, Number(record?.theory?.[example]) || 0));
    return ((1 << count) - 1) | ((record?.theoryBits?.[example] ?? 0) & 7);
  }

  function theoryPrefix(mask) {
    return (mask & 7) === 7 ? 3 : (mask & 3) === 3 ? 2 : mask & 1 ? 1 : 0;
  }

  function mergeRecord(older, newer, roundKey) {
    if (!older) return newer;
    if (!newer) return older;
    if (older[roundKey] !== newer[roundKey]) return (older[roundKey] ?? 0) > (newer[roundKey] ?? 0) ? older : newer;
    const theoryBits = [0, 1, 2].map(i => theoryMask(older, i) | theoryMask(newer, i));
    return {
      ...newer,
      theoryBits, theory: theoryBits.map(theoryPrefix),
      autonomySubmitted: Boolean(older.autonomySubmitted || newer.autonomySubmitted),
      practised: Boolean(older.practised || newer.practised),
      passed: Boolean(older.passed || newer.passed)
    };
  }

  function merge(local, remote) {
    if (!local?.state || !remote?.state) return local?.state ? local : remote;
    const [older, newer] = (local.updatedAt ?? '') > (remote.updatedAt ?? '') ? [remote, local] : [local, remote];
    return {
      ...newer,
      history: [...new Map([...(older.history ?? []), ...(newer.history ?? [])].map(event => [event.event_id, event])).values()].sort((a,b) => a.occurred_at.localeCompare(b.occurred_at)).slice(-200),
      state: {
        ...mergeRecord(older.state, newer.state, 'dossier'),
        character: newer.state.character || older.state.character
      },
      campaign: {
        ...newer.campaign,
        unlocked: Math.max(older.campaign.unlocked ?? 0, newer.campaign.unlocked ?? 0),
        rooms: [null, ...Array.from({ length: 15 }, (_, i) =>
          mergeRecord(older.campaign.rooms[i + 1], newer.campaign.rooms[i + 1], 'round'))]
      },
      validatedRooms: [...new Set([...(older.validatedRooms ?? []), ...(newer.validatedRooms ?? [])])].sort((a, b) => a - b)
    };
  }

  function create(account, showStatus) {
    const key = 'orbis:bureau-algebre:sync:' + encodeURIComponent(account);
    let stored;
    try { stored = JSON.parse(localStorage.getItem(key)) ?? {}; } catch { stored = {}; }
    let latest = stored.latest ?? null;
    let pending = stored.pending === true;
    const outbox = new Map();
    const eventPrefix = key + ':event:';
    let running;
    let timer;
    let retryDelay = 2000;

    function persist() {
      try { localStorage.setItem(key, JSON.stringify({ latest, pending })); return true; }
      catch { return false; }
    }

    function readOutbox() {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const eventKey = localStorage.key(i);
          if (!eventKey?.startsWith(eventPrefix)) continue;
          const data = localStorage.getItem(eventKey);
          const event = data && JSON.parse(data);
          if (event?.student_id === account && typeof event.event_id === 'string') outbox.set(event.event_id, event);
        }
      } catch { /* Les réponses en mémoire restent disponibles. */ }
    }

    function schedule(delay) {
      clearTimeout(timer);
      timer = setTimeout(() => { void flush(); }, delay);
    }

    async function request(path, init = {}) {
      const active = session();
      if (active?.userId !== account || (active.expiresAt && active.expiresAt <= Date.now() / 1000)) {
        throw new Error('session');
      }
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(endpoint + path, {
          ...init, signal: controller.signal,
          headers: {
            apikey: publicKey, authorization: 'Bearer ' + active.accessToken,
            'content-type': 'application/json', ...init.headers
          }
        });
        if (response.status === 401 || response.status === 403) throw new Error('session');
        return response;
      } finally { clearTimeout(timeout); }
    }

    async function download() {
      const query = new URLSearchParams({
        game_id: 'eq.' + gameId, student_id: 'eq.' + account, select: 'format_version,state,revision', limit: '1'
      });
      const response = await request('/game_saves?' + query);
      if (!response.ok) throw new Error('save');
      const [remote] = await response.json();
      if (remote && (remote.format_version !== 1 || !remote.state?.state || !Array.isArray(remote.state?.campaign?.rooms))) {
        throw new Error('format');
      }
      return remote;
    }

    function enqueue(snapshot, event) {
      latest = snapshot;
      pending = true;
      let eventStored = true;
      if (event) {
        const payload = { ...event, student_id: account, game_id: gameId };
        outbox.set(event.event_id, payload);
        try { localStorage.setItem(eventPrefix + event.event_id, JSON.stringify(payload)); }
        catch { eventStored = false; }
      }
      if (persist() && eventStored) showStatus('Synchronisation en attente…');
      else showStatus('Stockage indisponible. Garde cette page ouverte.');
      schedule(event ? 0 : 500);
    }

    async function synchronize() {
      if (!navigator.onLine) { showStatus('Hors ligne · partie gardée sur cet appareil.'); return latest; }
      showStatus('Synchronisation…');
      readOutbox();
      const sent = [...outbox.values()].slice(0, 30);
      let eventError = false;
      if (sent.length) {
        try {
          const response = await request('/activity_events?on_conflict=event_id', {
            method: 'POST', headers: { prefer: 'resolution=ignore-duplicates,return=minimal' },
            body: JSON.stringify(sent.map(event => ({ ...event, duration_seconds: event.duration_seconds ?? null })))
          });
          if (!response.ok) throw new Error('events');
          for (const { event_id: id } of sent) {
            outbox.delete(id);
            try { localStorage.removeItem(eventPrefix + id); }
            catch { /* Un envoi répété garde le même identifiant. */ }
          }
        } catch (error) {
          if (error.message === 'session') throw error;
          eventError = true;
        }
      }

      for (let attempt = 0; attempt < 3; attempt++) {
        const remote = await download();
        const source = latest;
        if (!pending) {
          latest = remote?.state ? merge(latest, remote.state) : latest;
          persist();
          break;
        }
        const payload = merge(source, remote?.state);
        const response = await request('/rpc/orbis_save_game_state', {
          method: 'POST', body: JSON.stringify({ p_game_id: gameId, p_format_version: 1,
            p_state: payload, p_expected_revision: remote?.revision ?? 0, p_updated_at: new Date().toISOString() })
        });
        if (response.status === 409) continue;
        if (!response.ok) throw new Error('save');
        if (latest === source) {
          latest = payload;
          pending = false;
        } else latest = merge(latest, payload);
        persist();
        break;
      }
      if (eventError) throw new Error('events');
      retryDelay = 2000;
      if (pending || outbox.size) {
        showStatus('Synchronisation en attente…');
        schedule(1000);
      } else showStatus(latest ? 'Partie synchronisée avec Orbis.' : 'Compte Orbis connecté.');
      return latest;
    }

    function flush() {
      if (running) return running;
      clearTimeout(timer);
      running = synchronize().catch(error => {
        if (error.message === 'session') showStatus('Reconnecte-toi à Orbis pour synchroniser la partie.', true);
        else if (error.message === 'format') showStatus('La sauvegarde en ligne nécessite une version plus récente du jeu.');
        else {
          showStatus('Synchronisation en attente · données gardées sur cet appareil.');
          schedule(retryDelay);
          retryDelay = Math.min(60000, retryDelay * 2);
        }
        return latest;
      }).finally(() => { running = undefined; });
      return running;
    }

    window.addEventListener('online', () => { void flush(); });
    window.addEventListener('pageshow', event => { if (event.persisted) void flush(); });
    return { enqueue, flush };
  }

  return Object.freeze({ session, create, merge, theoryMask, theoryPrefix });
})();
