(function (g) {
  'use strict';
  const key = 'orbis:activity-events:v1';
  const sessionKey = 'orbis:supabase-session:v1';
  const base = 'https://tnoyoleonpnwjujktpdc.supabase.co';
  const publicKey = 'sb_publishable_ZbvCrE0wm-FLqUCww-VvRg_gSMTTakX';
  function session(allowExpired=false) {
    try {
      const value = JSON.parse(localStorage.getItem(sessionKey) || sessionStorage.getItem(sessionKey) || 'null');
      return value?.accessToken && value?.userId && (allowExpired || !value.expiresAt || value.expiresAt > Date.now() / 1000) ? value : null;
    } catch { return null; }
  }
  function read() {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(value)) throw Error('Données locales indisponibles');
    return value;
  }
  function save(records, mode, seconds, sessionId, ownerId) {
    if (!records.length) return { ok: false, message: 'Aucune réponse enregistrée.' };
    const skillIds=[...new Set(records.map(r=>r.code))];
    const newEvents=skillIds.map((skillId, groupIndex) => {
      const group=records.filter(r=>r.code===skillId);
      return {
      eventId: crypto.randomUUID(), ...(ownerId ? { remoteStudentId: ownerId } : {}),
      studentName: (new URLSearchParams(location.search).get('eleve') || 'Élève').slice(0, 80),
      gameId: 'grammatelier', activityId: 'Gramm’Atelier · ' + mode,
      skillId,
      correctCount: group.filter(r => r.correct).length, questionCount: group.length,
      errorCount: group.filter(r => !r.correct).length, errorFamilies: [],
      hintsUsed: group.reduce((n,r) => n + r.hints, 0),
      durationSeconds: Math.round(group.reduce((n,r)=>n+r.seconds,0)),
      responseDetails: group.map(r => ({questionIndex:records.indexOf(r), questionId:r.id, skillId:r.code,
        category:'Grammaire', prompt:r.prompt.slice(0,500), response:r.response.slice(0,200),
        expected:r.expected.slice(0,200), correct:r.correct, attempts:1, hintsUsed:r.hints,
        durationSeconds:Math.round(r.seconds),attemptDurationSeconds:r.seconds})),
      occurredAt:new Date().toISOString(), metadata:{skills:skillIds,...(groupIndex===0?{activeDurationMilliseconds:Math.round(seconds*1000)}:{})},
      activityKind:'course', sessionId, syncState:'pending'
      };
    });
    try {
      const events=read();
      events.push(...newEvents);
      localStorage.setItem(key,JSON.stringify(events));
      return {ok:true,eventIds:newEvents.map(event=>event.eventId),owner:ownerId};
    } catch { return {ok:false,message:'Le navigateur n’a pas pu enregistrer le bilan.'}; }
  }
  let inFlight;
  async function sync() {
    if (inFlight) return inFlight;
    inFlight = (async () => {
      const user=session();
      if (!user) return;
      let pending;
      try { pending=read().filter(e=>e.gameId==='grammatelier' && e.syncState==='pending' && e.remoteStudentId===user.userId); }
      catch { return; }
      for (const event of pending) {
        if (session()?.userId !== event.remoteStudentId) break;
        try {
          const response=await fetch(base+'/rest/v1/activity_events?on_conflict=event_id',{
            method:'POST',headers:{apikey:publicKey,authorization:'Bearer '+user.accessToken,'content-type':'application/json',prefer:'resolution=ignore-duplicates,return=minimal'},
            body:JSON.stringify({event_id:event.eventId,student_id:user.userId,game_id:event.gameId,
              activity_id:event.activityId,skill_id:event.skillId,correct_count:event.correctCount,
              question_count:event.questionCount,error_count:event.errorCount,error_families:event.errorFamilies,
              hints_used:event.hintsUsed,duration_seconds:event.durationSeconds,response_details:event.responseDetails,
              metadata:event.metadata,activity_kind:event.activityKind,session_id:event.sessionId,occurred_at:event.occurredAt})
          });
          if (!response.ok) break;
          const events=read(), current=events.find(e=>e.eventId===event.eventId);
          if (current) { current.syncState='synced';current.syncedAt=new Date().toISOString();localStorage.setItem(key,JSON.stringify(events)); }
        } catch { break; }
      }
    })().finally(()=>{ inFlight=null; });
    return inFlight;
  }
  async function report(records,mode,seconds,sessionId,ownerId=session(true)?.userId) {
    const result=save(records,mode,seconds,sessionId,ownerId);
    if (!result.ok) return result.message;
    if (!result.owner) return 'Bilan enregistré sur cet appareil. Connecte-toi avant la séance pour le transmettre à l’enseignant.';
    await sync();
    // L'ouverture de la page peut avoir démarré un envoi avant la création du bilan.
    // Reprendre la file après cet envoi si notre nouvel événement est encore en attente.
    try { if (read().some(e=>result.eventIds.includes(e.eventId)&&e.syncState==='pending')) await sync(); } catch { /* indiqué en attente */ }
    try { const events=read();if (result.eventIds.every(id=>events.find(e=>e.eventId===id)?.syncState==='synced')) return 'Bilan envoyé dans l’espace enseignant.'; } catch { /* indiqué en attente */ }
    return 'Bilan enregistré sur cet appareil, en attente de synchronisation avec ce compte.';
  }
  g.GrammarResults={report,sync,owner:()=>session(true)?.userId || null};
  g.addEventListener('online',sync);
  void sync();
})(globalThis);
