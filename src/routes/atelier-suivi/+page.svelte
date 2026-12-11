<script lang="ts">
  import { onMount } from 'svelte';
  import { getRemoteSession } from '$lib/orbis/persistence/remote-session';
  import { installOrbisOnlineSync, syncPendingOrbisData } from '$lib/orbis/persistence/sync';
  import { getStudentName } from '$lib/orbis/identity/local-student';
  import { recordCourseActivity } from '$lib/orbis/tracking/client';
  import { mentalMathResults } from '$lib/orbis/tracking/mental-math';
  import { startSessionRefresh } from '$lib/orbis/auth/client';

  onMount(() => {
    if (window.parent === window) return;
    const origin = window.location.origin;
    const owner = getRemoteSession()?.userId;
    let outcome: Promise<string> | undefined;
    const send = (kind: string, message = '') => window.parent.postMessage({ type: 'orbis-mental-math', kind, message }, origin);
    if (owner) {
      startSessionRefresh();
      installOrbisOnlineSync();
      void syncPendingOrbisData();
    }
    function receive(event: MessageEvent) {
      if (event.origin !== origin || event.source !== window.parent || event.data?.type !== 'orbis-mental-math-submit') return;
      const results = mentalMathResults(event.data.report, getStudentName());
      if (!results) { send('done', 'Le format du bilan n’a pas été reconnu.'); return; }
      if (!owner) { send('done', 'Pour transmettre tes prochains bilans, connecte-toi à ton compte élève avant de commencer.'); return; }
      if (getRemoteSession()?.userId !== owner) { send('done', 'Le compte a changé ou la connexion a expiré. Ce bilan n’a pas été transmis.'); return; }
      outcome ??= (async () => {
        for (const result of results) {
          if (getRemoteSession()?.userId !== owner) return 'Le compte a changé ou la connexion a expiré pendant la transmission.';
          const report = await recordCourseActivity(result);
          if (!report.ok) return 'Le navigateur n’a pas pu conserver tout le bilan.';
        }
        const report = await syncPendingOrbisData();
        return getRemoteSession()?.userId === owner && report.available && report.pending === 0
          ? 'Bilan synchronisé avec l’espace enseignant.'
          : 'Bilan conservé sur cet appareil. Il sera transmis lors de la synchronisation du même compte élève.';
      })()
        .catch(() => 'La transmission du bilan n’a pas pu être confirmée.');
      void outcome.then(message => send('done', message));
    }
    window.addEventListener('message', receive);
    send('ready');
    return () => window.removeEventListener('message', receive);
  });
</script>

<svelte:head><title>Synchronisation de l’atelier de calcul mental</title></svelte:head>
