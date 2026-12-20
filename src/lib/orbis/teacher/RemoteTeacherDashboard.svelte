<script lang="ts">
  import {status as algebraStatus,type Book} from '$lib/games/maree-x/journal';
  import {stages as stops} from '$lib/games/maree-x/curriculum';
    import { copyStudentSave, listRemoteActivityEvents, listRemoteGameSaves, type OrbisClass, type OrbisStudent, type RemoteActivityEvent, type RemoteGameSave } from './remote';
  import { resultRowsToCsv, resultRowsToPdf, safeExportPart, type ResultExportRow } from './result-export';
  import { skillLabel, taxonomyFor } from './learning-taxonomy';
  import { summarizeNexusConstruction } from './nexus-construction-summary';
  import { bureauActivityLabel, summarizeBureauProgress } from './bureau-progress';
  import ActivityQuestionHistory from './ActivityQuestionHistory.svelte';
  import { activityQuestionHistory, coalesceActivitySessions } from './activity-question-history';
  import { activityDurationSeconds, formatActivityDuration } from './activity-duration';
  import { worlds } from '$lib/orbis/catalog/games';

  let { classes, students, documents = [] }: { classes: OrbisClass[]; students: OrbisStudent[]; documents?: Array<{ student_id: string; document_kind: 'cv' | 'letter'; content: Record<string, string>; updated_at: string }> } = $props();
  let activities = $state<RemoteActivityEvent[]>([]);
  let saves = $state<RemoteGameSave[]>([]);
  let loading = $state(false);
  let initialized = $state(false);
  let message = $state('');
  let selectedClass = $state('all');
  let selectedGame = $state('all');
  let selectedSkill = $state('');
  let selectedPeriod = $state('30');
  let selectedKind = $state('all');
  let selectedDate = $state('');
  let selectedBureauPhase = $state('all');
  const bureauPhases = [
    { id: 'theorie', label: 'Théorie' },
    { id: 'exercice', label: 'Exercice' },
    { id: 'test', label: 'Test' }
  ];
  const dateKeyFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' });
  const dateLabelFormatter = new Intl.DateTimeFormat('fr-CH', { timeZone: 'Europe/Zurich', dateStyle: 'long' });
  function dateKey(timestamp: string) {
    const date = new Date(timestamp);
    return Number.isFinite(date.getTime()) ? dateKeyFormatter.format(date) : '';
  }
  function dateLabel(key: string) { return dateLabelFormatter.format(new Date(key + 'T12:00:00Z')); }
  let selectedStudentId = $state('all');
  let transferTargetId = $state('');
  let transferBusy = $state(false);
  let transferMessage = $state('');
  let pendingTransferGameId = $state('');
  let exportingPdf = $state(false);
  let expandedEventId = $state<string | null>(null);
  let dashboardView = $state<'activities' | 'today' | 'overview'>('overview');

  const visibleStudents = $derived(selectedClass === 'all' ? students : students.filter((item) => item.class_id === selectedClass));
  const visibleStudentIds = $derived(new Set(visibleStudents.map((item) => item.user_id)));
  const studentScope = $derived(activities.filter(item => visibleStudentIds.has(item.student_id)
    && (selectedStudentId === 'all' || item.student_id === selectedStudentId)));
  const availableGames = $derived([...new Set(studentScope.filter(item => selectedKind === 'all' || item.activity_kind === selectedKind).map(item => item.game_id))].sort());
  const kindScope = $derived(studentScope.filter(item => selectedKind === 'all' || item.activity_kind === selectedKind));
  const gameScope = $derived(kindScope.filter(item => selectedGame === 'all' || item.game_id === selectedGame));
  const phaseScope = $derived(gameScope.filter(item => selectedGame !== 'bureau_algebre' || selectedBureauPhase === 'all'
    || item.metadata?.phase === selectedBureauPhase));
  const availableDates = $derived([...new Set(phaseScope.map(item => dateKey(item.occurred_at)).filter(Boolean))].sort().reverse());
  const filteredActivities = $derived(phaseScope.filter(item => {
    if (selectedSkill && (item.skill_id || item.activity_id) !== selectedSkill) return false;
    if (selectedDate) return dateKey(item.occurred_at) === selectedDate;
    if (selectedPeriod === 'all') return true;
    return new Date(item.occurred_at).getTime() >= Date.now() - Number(selectedPeriod) * 86_400_000;
  }));
  const activityGroups = $derived.by(() => {
    const groups = new Map<string, { key: string; studentId: string; gameId: string; activityId: string; kind: string; date: string; events: RemoteActivityEvent[]; correct: number; questions: number; errors: number; duration: number; timed: number }>();
    for (const item of filteredActivities) {
      const date = dateKey(item.occurred_at);
      const activityGroupId = item.game_id === 'bureau_algebre' ? bureauActivityLabel(item) : item.activity_id;
      const key = [item.student_id, item.game_id, activityGroupId, date].join('|');
      let group = groups.get(key);
      if (!group) {
        group = { key, studentId: item.student_id, gameId: item.game_id, activityId: item.activity_id, kind: item.activity_kind, date, events: [], correct: 0, questions: 0, errors: 0, duration: 0, timed: 0 };
        groups.set(key, group);
      }
      group.events.push(item);
      group.correct += item.correct_count;
      group.questions += item.question_count;
      group.errors += item.error_count;
      const seconds = activityDurationSeconds(item);
      if (seconds !== null) { group.duration += seconds; group.timed += 1; }
    }
    return [...groups.values()];
  });
  let groupLimit = $state(15);
  function resetFilters() {
    selectedClass = 'all'; selectedStudentId = 'all'; selectedGame = 'all'; selectedKind = 'all';
    selectedPeriod = '30'; selectedDate = ''; selectedBureauPhase = 'all'; selectedSkill = ''; expandedEventId = null;
  }
  const visibleSaves = $derived(saves.filter((item) => visibleStudentIds.has(item.student_id)
    && (selectedStudentId === 'all' || item.student_id === selectedStudentId)
    && (selectedGame === 'all' || item.game_id === selectedGame)));
  let recentLimit = $state(20);
  const expandedEvent = $derived(filteredActivities.find(item => item.event_id === expandedEventId));
  const expandedQuestions = $derived(expandedEvent && expandedEvent.game_id !== 'bureau_algebre' ? activityQuestionHistory(expandedEvent) : []);
  const expandedRoom = $derived.by(() => {
    if (expandedEvent?.game_id !== 'bureau_algebre') return null;
    const { student_id, activity_id, metadata } = expandedEvent;
    const ownEvents = activities.filter(item => item.student_id === student_id && item.game_id === 'bureau_algebre');
    const ownSaves = saves.filter(item => item.student_id === student_id);
    const roomIndex = metadata?.roomIndex;
    const room = summarizeBureauProgress(ownSaves, ownEvents).find(item => item.index === roomIndex);
    if (!room) return null;
    const related = ownEvents.filter(item => item.activity_id === activity_id);
    const detail = summarizeBureauProgress([], related)[room.index];
    return { ...room, questions: detail.questions };
  });
  const totalQuestions = $derived(filteredActivities.reduce((sum, item) => sum + item.question_count, 0));
  const totalCorrect = $derived(filteredActivities.reduce((sum, item) => sum + item.correct_count, 0));
  const successRate = $derived(totalQuestions ? Math.round(totalCorrect / totalQuestions * 100) : 0);
  const activitiesWithDuration = $derived(filteredActivities.filter((item) => item.duration_seconds !== null));
  const activitiesWithHints = $derived(filteredActivities.filter((item) => item.hints_used !== null));
  const totalDuration = $derived(activitiesWithDuration.reduce((sum, item) => sum + (activityDurationSeconds(item) ?? 0), 0));
  const totalErrors = $derived(filteredActivities.reduce((sum, item) => sum + item.error_count, 0));
  const totalHints = $derived(activitiesWithHints.reduce((sum, item) => sum + (item.hints_used ?? 0), 0));
  const successRing = $derived(`conic-gradient(#2b795b ${successRate}%, #dfe9df 0)`);
  const byStudent = $derived(visibleStudents.filter((student) => selectedStudentId === 'all' || student.user_id === selectedStudentId).map((student) => {
    const own = filteredActivities.filter((item) => item.student_id === student.user_id);
    const questions = own.reduce((sum, item) => sum + item.question_count, 0);
    const correct = own.reduce((sum, item) => sum + item.correct_count, 0);
    const errors = own.reduce((sum, item) => sum + item.error_count, 0);
    const hints = own.reduce((sum, item) => sum + (item.hints_used ?? 0), 0);
    const latestAt = own.reduce((latest, item) => Math.max(latest, new Date(item.occurred_at).getTime()), 0);
    const inactiveDays = latestAt ? Math.floor((Date.now() - latestAt) / 86_400_000) : null;
    return { student, activities: own.length, questions, rate: questions ? Math.round(correct / questions * 100) : 0, errors, hints, latestAt, inactiveDays };
  }));
  const attentionRows = $derived([...byStudent].filter((row) => row.questions >= 10 && row.rate < 60).sort((a, b) => a.rate - b.rate).slice(0, 6));
  const inactiveRows = $derived([...byStudent].filter((row) => row.inactiveDays === null || row.inactiveDays >= 7).sort((a, b) => (b.inactiveDays ?? 999) - (a.inactiveDays ?? 999)).slice(0, 6));
  const encouragementRows = $derived([...byStudent].filter((row) => row.questions >= 10 && row.rate >= 80).sort((a, b) => b.rate - a.rate).slice(0, 4));
  const medianRate = $derived((() => {
    const rates = byStudent.filter((row) => row.questions > 0).map((row) => row.rate).sort((a, b) => a - b);
    if (!rates.length) return null;
    const middle = Math.floor(rates.length / 2);
    return rates.length % 2 ? rates[middle] : Math.round((rates[middle - 1] + rates[middle]) / 2);
  })());
  const byGame = $derived(Object.entries(filteredActivities.reduce<Record<string, { correct: number; total: number; count: number }>>((groups, item) => {
    const group = groups[item.game_id] ?? { correct: 0, total: 0, count: 0 };
    group.correct += item.correct_count; group.total += item.question_count; group.count += 1; groups[item.game_id] = group;
    return groups;
  }, {})).map(([game, values]) => ({ game, ...values, rate: values.total ? Math.round(values.correct / values.total * 100) : 0 })).sort((a, b) => b.count - a.count));
  const selectedStudent = $derived(students.find((item) => item.user_id === selectedStudentId) ?? null);
  const selectedStudentActivities = $derived(selectedStudent ? filteredActivities.filter((item) => item.student_id === selectedStudent.user_id) : []);
  const nexusConstructionRows = $derived(summarizeNexusConstruction(filteredActivities));
  const studentConstructionRows = $derived(summarizeNexusConstruction(selectedStudentActivities));
  const selectedStudentSaves = $derived(selectedStudent ? visibleSaves.filter((item) => item.student_id === selectedStudent.user_id) : []);
  const bureauProgress = $derived(selectedStudent && (selectedGame === 'all' || selectedGame === 'bureau_algebre')
    ? summarizeBureauProgress(
      saves.filter(item => item.student_id === selectedStudent.user_id),
      activities.filter(item => item.student_id === selectedStudent.user_id)
    ) : []);
  const algebraGame=$derived(saves.find(row=>row.student_id===selectedStudentId&&row.game_id==='maree_x')?.state);
  const algebraBook=$derived(saves.find(row=>row.student_id===selectedStudentId&&row.game_id==='maree_x_carnet')?.state as Book|undefined);
  const passedStops=$derived(Array.isArray(algebraGame?.done)?algebraGame.done:[]);
  const bureauValidated = $derived(bureauProgress.filter(room => room.validated).length);
  const selectedVocabularySave = $derived(selectedStudentSaves.find((save) => save.game_id === 'english_lab')
    ?? selectedStudentSaves.find((save) => save.game_id === 'musee_vocabulaire')
    ?? selectedStudentSaves.find((save) => save.game_id === 'deutsch_werkstatt'));
  const selectedVocabulary = $derived((selectedVocabularySave?.state?.vocabularyProgress
    ?? selectedVocabularySave?.state?.progress) as Record<string, { status?: string } | unknown[]> | undefined);
  const vocabularyCounts = $derived(Object.values(selectedVocabulary ?? {}).reduce<Record<string, number>>((counts, item) => {
    const raw = Array.isArray(item)
      ? (['nouveau', 'pas-encore', 'fragile', 'a-consolider', 'solide'][Number(item[0])] ?? 'nouveau')
      : item.status ?? 'nouveau';
    const status = raw === 'solide' ? 'acquis' : raw === 'a-consolider' ? 'a-revoir' : raw === 'pas-encore' ? 'fragile' : raw;
    counts[status] = (counts[status] ?? 0) + 1;
    return counts;
  }, {}));
  const transferTargets = $derived(selectedStudent ? students.filter((item) => item.user_id !== selectedStudent.user_id && item.class_id === selectedStudent.class_id) : []);
  const skillRows = $derived(Object.entries(selectedStudentActivities.reduce<Record<string, { correct: number; total: number; errors: number; hints: number }>>((groups, item) => {
    const key = item.skill_id || item.activity_id;
    const group = groups[key] ?? { correct: 0, total: 0, errors: 0, hints: 0 };
    group.correct += item.correct_count; group.total += item.question_count; group.errors += item.error_count; group.hints += item.hints_used ?? 0; groups[key] = group;
    return groups;
  }, {})).map(([skill, values]) => ({ skill, ...values, rate: values.total ? Math.round(values.correct / values.total * 100) : 0 })).sort((a, b) => a.rate - b.rate));
  const frequentErrors = $derived(Object.entries(selectedStudentActivities.flatMap((item) => item.error_families ?? []).reduce<Record<string, number>>((groups, encodedFamily) => {
    const match = encodedFamily.match(/^(.*):(\d+)$/);
    const family = match?.[1] ?? encodedFamily;
    const count = match ? Number(match[2]) : 1;
    groups[family] = (groups[family] ?? 0) + count; return groups;
  }, {})).map(([family, count]) => ({ family, count })).sort((a, b) => b.count - a.count).slice(0, 6));
  const selectedDocuments = $derived(selectedStudent ? documents.filter((item) => item.student_id === selectedStudent.user_id) : []);
  const selectedResponses = $derived(selectedStudentActivities.filter(activity => activity.game_id !== 'bureau_algebre').flatMap((activity) => (activity.response_details ?? []).map((response) => ({
    ...response,
    game: activity.game_id,
    activity: activity.activity_id,
    skill: response.skillId ?? activity.skill_id,
    category: response.category ?? taxonomyFor(response.skillId ?? activity.skill_id)?.category
  }))).slice(0, 120));
  const selectedSettings = $derived(selectedStudentActivities.filter((activity) => Object.keys(activity.metadata ?? {}).length > 0).slice(0, 12));
  const trendRows = $derived(Object.entries(filteredActivities.reduce<Record<string, { correct: number; total: number }>>((groups, item) => {
    const day = item.occurred_at.slice(0, 10);
    const group = groups[day] ?? { correct: 0, total: 0 };
    group.correct += item.correct_count; group.total += item.question_count; groups[day] = group;
    return groups;
  }, {})).sort(([a], [b]) => a.localeCompare(b)).slice(-14).map(([day, values]) => ({ day, ...values, rate: values.total ? Math.round(values.correct / values.total * 100) : 0 })));
  const activityDays = $derived(Object.entries(filteredActivities.reduce<Record<string, number>>((days, item) => {
    const key = dateKey(item.occurred_at);
    if (key) days[key] = (days[key] ?? 0) + 1;
    return days;
  }, {})).sort(([a], [b]) => a.localeCompare(b)).slice(-14));
  const activityDayMaximum = $derived(Math.max(1, ...activityDays.map(([, count]) => count)));
  function openGame(gameId: string) { selectedGame = gameId; selectedSkill = ''; selectedBureauPhase = 'all'; dashboardView = 'activities'; }
  function openSkill(skill: string) { selectedSkill = skill; dashboardView = 'activities'; }
  function openDay(day: string) { selectedDate = day; selectedPeriod = 'all'; dashboardView = 'activities'; }
  const studentSummary = $derived(selectedStudent ? (() => {
    const own = selectedStudentActivities;
    const weakest = [...skillRows].filter((row) => row.total >= 5).sort((a, b) => a.rate - b.rate)[0];
    if (own.length < 2 || own.reduce((sum, item) => sum + item.question_count, 0) < 10) return 'Pas encore assez de données : attendre au moins 2 activités et 10 réponses avant de formuler une piste.';
    if (weakest && weakest.rate < 70) return `Point de départ conseillé : reprendre ${gameName(weakest.skill)} avec un feedback court et une nouvelle tentative.`;
    if (frequentErrors.length) return `À observer : ${gameName(frequentErrors[0].family)} revient le plus souvent.`;
    return 'Progression régulière sur les activités observées ; proposer un défi légèrement plus complexe.';
  })() : 'Sélectionne un élève pour obtenir une synthèse prudente.');

  $effect(() => {
    if (selectedStudentId !== 'all' && !visibleStudentIds.has(selectedStudentId)) selectedStudentId = 'all';
    if (selectedGame !== 'all' && !availableGames.includes(selectedGame)) selectedGame = 'all';
    if (selectedGame !== 'bureau_algebre') selectedBureauPhase = 'all';
    if (selectedDate && !availableDates.includes(selectedDate)) selectedDate = '';
    if (expandedEventId && !filteredActivities.some(item => item.event_id === expandedEventId)) expandedEventId = null;
  });

  function studentName(id: string) { return students.find((item) => item.user_id === id)?.display_name ?? 'Élève'; }
  function classNameForStudent(id: string) { const student = students.find((item) => item.user_id === id); return classes.find((item) => item.id === student?.class_id)?.name ?? 'Classe'; }
  function gameName(id: string) {
    if(id==='maree_x_carnet')return 'Cahier de Marée X';
    if(id.includes(' · '))return id;
    if (id === 'atelier_calcul_mental') return 'Atelier de calcul mental';
    const title = worlds.find(world => world.id === id)?.title;
    if (title) return title;
    if (id === 'course-mesures-premiers-pas' || id === 'static-mesures-premiers-pas') return 'Mesures et conversions avec Nox';
    return id.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()); }
  const duration = formatActivityDuration;
  function chooseStudent(studentId: string) { selectedStudentId = studentId; }
  function exportRows(): ResultExportRow[] {
    return filteredActivities.map((item) => ({
      student: studentName(item.student_id), classroom: classNameForStudent(item.student_id), game: gameName(item.game_id),
      activity: gameName(item.activity_id), skill: item.skill_id ? gameName(item.skill_id) : '', correct: item.correct_count,
      questions: item.question_count, errors: item.error_count, hints: item.hints_used, durationSeconds: activityDurationSeconds(item), occurredAt: item.occurred_at
    }));
  }
  function exportScope() {
    if (selectedStudent) return safeExportPart(selectedStudent.display_name);
    if (selectedClass !== 'all') return safeExportPart(classes.find((item) => item.id === selectedClass)?.name ?? 'classe');
    return 'toutes-les-classes';
  }
  function filterDescription() {
    const classroom = selectedClass === 'all' ? 'Toutes les classes' : classes.find((item) => item.id === selectedClass)?.name ?? 'Classe';
    const pupil = selectedStudent?.display_name ?? 'Tous les élèves';
    const period = selectedDate ? dateLabel(selectedDate) : selectedPeriod === 'all' ? 'Toute la période' : `${selectedPeriod} derniers jours`;
    const game = selectedGame === 'all' ? 'Toutes les activités' : gameName(selectedGame);
    const kind = selectedKind === 'all' ? 'Jeux et cours' : selectedKind === 'course' ? 'Cours' : 'Jeux';
    const phase = selectedGame === 'bureau_algebre' ? bureauPhases.find(item => item.id === selectedBureauPhase)?.label : undefined;
    return [classroom, pupil, period, kind, game, phase].filter(Boolean).join(' · ');
  }
  function downloadCsv() {
    const rows = exportRows();
    if (!rows.length) { message = 'Aucun résultat à exporter avec les filtres actuels.'; return; }
    const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([`\ufeff${resultRowsToCsv(rows)}`], { type: 'text/csv;charset=utf-8' })); link.download = `orbis-resultats-${exportScope()}-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); URL.revokeObjectURL(link.href);
  }
  async function downloadPdf() {
    const rows = exportRows();
    if (!rows.length) { message = 'Aucun résultat à exporter avec les filtres actuels.'; return; }
    exportingPdf = true; message = '';
    try {
      const generatedAt = new Date();
      const content = await resultRowsToPdf(rows, { filters: filterDescription(), generatedAt, totalCorrect, totalQuestions });
      const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([content], { type: 'application/pdf' })); link.download = `orbis-resultats-${exportScope()}-${generatedAt.toISOString().slice(0, 10)}.pdf`; link.click(); URL.revokeObjectURL(link.href);
    } catch { message = 'Le PDF n’a pas pu être créé. Le CSV reste disponible.'; }
    finally { exportingPdf = false; }
  }
  async function transferSave(save: RemoteGameSave) {
    if (!selectedStudent || !transferTargetId || transferBusy) return;
    const target = students.find((item) => item.user_id === transferTargetId);
    if (!target) return;
    if (pendingTransferGameId !== save.game_id) {
      pendingTransferGameId = save.game_id;
      transferMessage = `Clique encore sur « Confirmer » pour remplacer la sauvegarde ${gameName(save.game_id)} de ${target.display_name}.`;
      return;
    }
    transferBusy = true; transferMessage = '';
    try { await copyStudentSave(selectedStudent.user_id, target.user_id, save.game_id); pendingTransferGameId = ''; transferMessage = `Sauvegarde copiée vers ${target.display_name}.`; await refresh(); }
    catch (error) { transferMessage = `Copie impossible : ${error instanceof Error ? error.message : 'erreur inconnue'}`; }
    finally { transferBusy = false; }
  }

  async function refresh() {
    loading = true; message = '';
    try { const [incoming, newSaves] = await Promise.all([listRemoteActivityEvents(), listRemoteGameSaves()]); activities = coalesceActivitySessions(incoming); saves = newSaves; }
    catch { message = 'Les résultats distants ne sont pas accessibles pour le moment.'; }
    finally { loading = false; initialized = true; }
  }

  $effect(() => { if (!initialized && !loading) void refresh(); });
</script>

<section class="remote-dashboard" id="details" aria-labelledby="remote-title">
  <header>
    <div><p class="eyebrow">ORBIS · SUIVI DES APPRENTISSAGES</p><h2 id="remote-title">{dashboardView === 'activities' ? 'Parcours des activités' : dashboardView === 'today' ? 'À voir aujourd’hui' : 'Vue générale'}</h2><p>{dashboardView === 'activities' ? 'Choisis une activité, puis ouvre les questions pour voir les réponses dans l’ordre.' : dashboardView === 'today' ? 'Les signaux utiles pour préparer les prochaines interventions.' : 'Les tendances de la classe et des activités.'}</p></div>
    <div class="header-actions"><button class="secondary" onclick={refresh} disabled={loading}>{loading ? 'Actualisation…' : 'Actualiser'}</button></div>
  </header>
  <div class="filters" aria-label="Filtres du tableau">
    <div class="filter-title"><strong>Rechercher un parcours</strong><button type="button" class="reset-button" onclick={resetFilters}>Effacer les filtres</button></div>
    {#if selectedSkill}<p class="skill-filter">Compétence : {skillLabel(selectedSkill)} <button type="button" onclick={() => selectedSkill = ''}>Retirer ce filtre</button></p>{/if}
    <label>Classe<select bind:value={selectedClass}><option value="all">Toutes les classes</option>{#each classes as classroom}<option value={classroom.id}>{classroom.name}</option>{/each}</select></label>
    <label>Élève<select bind:value={selectedStudentId}><option value="all">Tous les élèves</option>{#each visibleStudents as student}<option value={student.user_id}>{student.display_name}</option>{/each}</select></label>
    <label>Type<select bind:value={selectedKind}><option value="all">Jeux et cours</option><option value="game">Jeux</option><option value="course">Cours</option></select></label>
    <label>Jeu ou cours<select bind:value={selectedGame}><option value="all">Toutes les activités</option>{#each availableGames as game}<option value={game}>{gameName(game)}</option>{/each}</select></label>
    <label>Période<select bind:value={selectedPeriod} onchange={() => selectedDate = ''}><option value="7">7 derniers jours</option><option value="30">30 derniers jours</option><option value="90">90 derniers jours</option><option value="all">Toute la période</option></select></label>
    <label>Date<select bind:value={selectedDate} onchange={(event) => { if (event.currentTarget.value) selectedPeriod = 'all'; }}><option value="">Toutes les dates</option>{#each availableDates as key (key)}<option value={key}>{dateLabel(key)}</option>{/each}</select></label>
    {#if selectedGame === 'bureau_algebre'}<label>Étape<select bind:value={selectedBureauPhase}><option value="all">Toutes les étapes</option>{#each bureauPhases as phase (phase.id)}<option value={phase.id}>{phase.label}</option>{/each}</select></label>{/if}
  </div>
  <nav class="dashboard-nav" aria-label="Navigation du tableau enseignant">
    <button class:active={dashboardView === 'activities'} aria-pressed={dashboardView === 'activities'} onclick={() => dashboardView = 'activities'}>Parcours</button>
    <button class:active={dashboardView === 'today'} aria-pressed={dashboardView === 'today'} onclick={() => dashboardView = 'today'}>À voir</button>
    <button class:active={dashboardView === 'overview'} aria-pressed={dashboardView === 'overview'} onclick={() => dashboardView = 'overview'}>Vue générale</button>
    <details class="export-menu"><summary>Exporter</summary><div><button type="button" onclick={downloadCsv}>CSV</button><button type="button" onclick={() => void downloadPdf()} disabled={exportingPdf}>{exportingPdf ? 'PDF…' : 'PDF'}</button></div></details>
  </nav>
  {#if message}<p class="notice" role="alert">{message}</p>{/if}
  {#if dashboardView === 'activities'}
    {#if selectedStudent && ((selectedGame === 'all' || selectedGame === 'maree_x') && (algebraGame || algebraBook) || (selectedGame === 'all' || selectedGame === 'bureau_algebre') && bureauProgress.length)}
      <details class="progress-summary"><summary>Progression de {selectedStudent.display_name} · Voir les salles et escales</summary>
        {#if (selectedGame === 'all' || selectedGame === 'maree_x') && (algebraGame || algebraBook)}<p><strong>Marée X</strong> · {passedStops.length}/16 escales validées</p>{/if}
        {#if (selectedGame === 'all' || selectedGame === 'bureau_algebre') && bureauProgress.length}<p><strong>Bureau des objets introuvables</strong> · {bureauValidated}/{bureauProgress.length} salles validées</p>{/if}
        <p>La vue générale donne le détail des étapes, y compris les révisions du cahier.</p>
      </details>
    {/if}
    <section class="activity-path" aria-label="Parcours filtrés">
      <div class="path-heading"><div><h3>{activityGroups.length} parcours</h3><p>{filteredActivities.length} traces · {totalCorrect}/{totalQuestions} réponses justes{activitiesWithDuration.length ? ` · ${duration(totalDuration)} mesurées` : ''}</p></div><span>Ouvre un parcours pour lire les questions.</span></div>
      {#if activityGroups.length === 0}<p class="empty">Aucune activité pour ces filtres. Essaie une autre date ou une autre période.</p>{:else}
        <div class="path-list">{#each activityGroups.slice(0, groupLimit) as group (group.key)}
          <details class="path-group">
            <summary><span class="path-main"><strong>{studentName(group.studentId)} · {gameName(group.gameId)}</strong><span>{group.gameId === 'bureau_algebre' ? bureauActivityLabel(group.events[0]) : gameName(group.activityId)}</span></span><span class="path-stats"><span>{group.kind === 'course' ? 'Cours' : 'Jeu'}</span><span>{group.correct}/{group.questions} justes</span><span>{group.errors} {group.errors === 1 ? 'erreur' : 'erreurs'}</span><span>{group.timed ? duration(Math.round(group.duration)) : 'Temps inconnu'}</span><time>{dateLabel(group.date)}</time></span></summary>
            <div class="path-events"><p>{group.events.length} {group.events.length === 1 ? 'question ou séance' : 'questions ou séances'} · Clique pour voir les essais et le temps de chacune.</p>
              {#each group.events as item (item.event_id)}
                <div class="path-event"><button type="button" class="event-toggle" aria-expanded={expandedEventId === item.event_id} onclick={() => expandedEventId = expandedEventId === item.event_id ? null : item.event_id}><span>{item.game_id === 'bureau_algebre' ? bureauActivityLabel(item) : gameName(item.activity_id)}</span><span>{item.correct_count}/{item.question_count} · {item.error_count} erreur(s) · {activityDurationSeconds(item) === null ? 'Temps inconnu' : duration(Math.round(activityDurationSeconds(item)!))}</span><span>{expandedEventId === item.event_id ? 'Masquer' : 'Voir les réponses'}</span></button>
                {#if expandedEventId === item.event_id}
                  {#if item.game_id === 'bureau_algebre' && expandedRoom}<h4>{expandedRoom.name} · {expandedRoom.validated ? 'Validée' : 'En cours'}</h4><ActivityQuestionHistory questions={expandedRoom.questions} selectedEventId={item.event_id} />{:else}<ActivityQuestionHistory questions={activityQuestionHistory(item)} />{/if}
                {/if}</div>
              {/each}
            </div>
          </details>
        {/each}</div>
        {#if activityGroups.length > groupLimit}<button type="button" class="more-groups" onclick={() => groupLimit += 15}>Afficher 15 parcours de plus</button>{/if}
      {/if}
    </section>
  {/if}
  {#if dashboardView !== 'activities'}
  {#if selectedStudent&&(selectedGame==='all'||selectedGame==='maree_x')&&(algebraBook||algebraGame)}
    <details class="algebra-review">
      <summary>Algèbre · Cahier et Marée X · {passedStops.length}/16 escales validées</summary>
      <p>Dernier état sauvegardé, toutes dates. Les réponses libres du cahier restent à relire.</p>
      <div style="overflow:auto"><table>
        <thead><tr><th>Escale</th><th>Test du jeu</th><th>Défi écrit</th><th>Progression</th><th>Révision</th></tr></thead>
        <tbody>{#each stops as stop,n}
          {@const mark=algebraBook?.marks?.[n]}
          {@const passed=passedStops.includes(n)}
          {@const state=algebraGame?.stage===n?algebraGame:(algebraGame?.bookmarks as Record<number,Record<string,unknown>>)?.[n]}
          <tr><td>{stop[0]}</td><td>{passed?'Validé':state?.phase==='solo'?'Test en cours ou à reprendre':'—'}</td>
          <td>{mark?.written?dateLabel(dateKey(new Date(mark.written).toISOString())):'—'}</td>
          <td>{!passed&&!mark?.written&&!mark?.retry&&state?(state.phase==='guide'?'En découverte':state.phase==='practice'?'En entraînement':'Prêt pour le test'):algebraStatus(mark,passed)}</td>
          <td>{mark?.due?mark.due<=Date.now()?'À revoir':dateLabel(dateKey(new Date(mark.due).toISOString())):'—'}</td></tr>
        {/each}</tbody>
      </table></div>
      {#each [4,9,15] as n}{#if algebraBook?.scores?.['trip'+n]}<p>Bilan après la séquence {n} · {algebraBook.scores['trip'+n]} sans aide</p>{/if}{/each}
    </details>
  {/if}
  {#if dashboardView === 'today'}
    <div class="today-metrics" aria-label="Résumé du jour">
      <article><span>Élèves observés</span><strong>{byStudent.filter((row) => row.questions > 0).length}<small> / {visibleStudents.length}</small></strong><p>avec des réponses sur la période</p></article>
      <article class="attention"><span>À examiner</span><strong>{attentionRows.length}</strong><p>résultats sous 60 %, avec au moins 10 réponses</p></article>
      <article><span>Sans activité récente</span><strong>{inactiveRows.length}</strong><p>aucune trace ou dernière activité il y a 7 jours</p></article>
      <article><span>Réussite médiane</span><strong>{medianRate === null ? '—' : `${medianRate}%`}</strong><p>moins sensible aux valeurs extrêmes</p></article>
    </div>
    <div class="mission-grid">
      <article class="mission-card priority">
        <div class="mission-heading"><div><p class="eyebrow">PRIORITÉ PÉDAGOGIQUE</p><h3>Résultats à examiner</h3></div><span>{attentionRows.length}</span></div>
        {#if attentionRows.length}
          <div class="signal-list">{#each attentionRows as row}<button onclick={() => chooseStudent(row.student.user_id)}><span class="signal-orb warning" aria-hidden="true"></span><span><strong>{row.student.display_name}</strong><small>{row.rate}% · {row.errors} erreurs sur {row.questions} réponses</small></span><b>Voir →</b></button>{/each}</div>
        {:else}<p class="calm-state">Aucun signal prioritaire avec les filtres actuels.</p>{/if}
      </article>
      <article class="mission-card">
        <div class="mission-heading"><div><p class="eyebrow">RYTHME</p><h3>Sans activité récente enregistrée</h3></div><span>{inactiveRows.length}</span></div>
        {#if inactiveRows.length}
          <div class="signal-list">{#each inactiveRows as row}<button onclick={() => chooseStudent(row.student.user_id)}><span class="signal-orb quiet" aria-hidden="true"></span><span><strong>{row.student.display_name}</strong><small>{row.inactiveDays === null ? 'Aucune activité sur cette période' : `Dernière trace il y a ${row.inactiveDays} jour(s)`}</small></span><b>Voir →</b></button>{/each}</div>
        {:else}<p class="calm-state">Tous les élèves ont une activité récente.</p>{/if}
      </article>
      <article class="mission-card encouragements">
        <div class="mission-heading"><div><p class="eyebrow">À VALORISER</p><h3>Réussites solides</h3></div><span>{encouragementRows.length}</span></div>
        {#if encouragementRows.length}
          <div class="signal-list">{#each encouragementRows as row}<button onclick={() => chooseStudent(row.student.user_id)}><span class="signal-orb success" aria-hidden="true"></span><span><strong>{row.student.display_name}</strong><small>{row.rate}% sur {row.questions} réponses</small></span><b>Voir →</b></button>{/each}</div>
        {:else}<p class="calm-state">Pas encore assez de données pour dégager une réussite stable.</p>{/if}
      </article>
      <article class="mission-card data-card">
        <p class="eyebrow">QUALITÉ DES DONNÉES</p><h3>Ce que mesure Orbis</h3>
        <div class="data-gauges"><div><span style={`width:${filteredActivities.length ? Math.round(activitiesWithDuration.length / filteredActivities.length * 100) : 0}%`}></span></div><p><strong>{activitiesWithDuration.length}/{filteredActivities.length}</strong> activités avec durée</p><div><span style={`width:${filteredActivities.length ? Math.round(activitiesWithHints.length / filteredActivities.length * 100) : 0}%`}></span></div><p><strong>{activitiesWithHints.length}/{filteredActivities.length}</strong> activités avec indices mesurés</p></div>
        <small>Une absence de mesure reste affichée comme inconnue, jamais comme zéro.</small>
      </article>
    </div>
  {:else}
    <div class="metric-grid">
      <article><span>Élèves</span><strong>{selectedStudent ? 1 : visibleStudents.length}</strong><small>{selectedStudent?.display_name ?? (selectedClass === 'all' ? `${classes.length} classe(s)` : 'classe filtrée')}</small></article>
      <article><span>Activités</span><strong>{filteredActivities.length}</strong><small>{visibleSaves.length} sauvegarde(s)</small></article>
      <article><span>Réussite médiane</span><strong>{medianRate === null ? '—' : `${medianRate}%`}</strong><small>moyenne pondérée : {totalQuestions ? `${successRate}%` : "—"}</small></article>
      <article><span>Temps observé</span><strong>{activitiesWithDuration.length ? duration(totalDuration) : '—'}</strong><small>{activitiesWithDuration.length}/{filteredActivities.length} activité(s) chronométrée(s)</small></article>
    </div>
    <article class="panel trend-panel"><div class="panel-heading"><div><h3>Activités dans le temps</h3><p>Traces enregistrées par jour · clique sur une barre pour voir les parcours.</p></div><small>14 derniers jours avec des traces</small></div>{#if activityDays.length}<div class="activity-chart" aria-label="Nombre de traces par jour">{#each activityDays as [day, count]}<button type="button" class="activity-day" onclick={() => openDay(day)} aria-label={`${count} traces le ${dateLabel(day)} : voir les parcours`}><span class="activity-count">{count}</span><span class="activity-day-track"><span style={`height:${Math.max(5, count / activityDayMaximum * 100)}%`}></span></span><small>{day.slice(5)}</small></button>{/each}</div>{:else}<p class="empty">Aucune trace pour ces filtres.</p>{/if}</article>
    <div class="visual-summary">
      <article class="panel ring-panel"><div class="success-ring" style={`background:${successRing}`} role="img" aria-label={totalQuestions ? `${successRate}% de réussite` : "Aucune réponse enregistrée"}><span>{totalQuestions ? `${successRate}%` : "—"}</span></div><div><p class="eyebrow">VUE D’ENSEMBLE</p><h3>Réussite pondérée</h3><p>{totalCorrect} réponses justes sur {totalQuestions}.</p><small>À interpréter avec le nombre de réponses et la distribution des élèves.</small></div></article>
      <article class="panel quick-reading"><h3>Lecture rapide</h3><div class="reading-grid"><div><strong>{byGame.length}</strong><span>jeu(x) pratiqué(s)</span></div><div><strong>{visibleSaves.length}</strong><span>sauvegarde(s)</span></div><div><strong>{totalErrors}</strong><span>erreur(s) à observer</span></div><div><strong>{activitiesWithHints.length ? totalHints : '—'}</strong><span>indice(s) · {activitiesWithHints.length}/{filteredActivities.length} mesuré(s)</span></div></div></article>
    </div>
    <div class="dashboard-columns">
      <article class="panel"><h3>Résultats par élève</h3>{#if byStudent.length === 0}<p class="empty">Aucun élève.</p>{:else}<div class="bars">{#each byStudent as row}<button class="student-row" class:active={selectedStudentId === row.student.user_id} onclick={() => chooseStudent(row.student.user_id)}><span><strong>{row.student.display_name}</strong><small>{row.activities} activité(s) · {row.questions} questions</small></span><span class="track" aria-label={`${row.rate}% de réussite`}><i style={`width:${row.rate}%`}></i></span><b>{row.rate}%</b></button>{/each}</div>{/if}</article>
      <article class="panel"><h3>Résultats par jeu</h3>{#if byGame.length === 0}<p class="empty">Aucune activité synchronisée.</p>{:else}<div class="bars">{#each byGame as row}<button type="button" class="bar-row game-link" onclick={() => openGame(row.game)} aria-label={`Voir les parcours : ${gameName(row.game)}`}><span><strong>{gameName(row.game)}</strong><small>{row.count} activité(s) · {row.correct}/{row.total} réponses justes</small></span><span class="track games"><span style={`width:${row.rate}%`}></span></span><b>{row.total ? `${row.rate}%` : "—"}</b></button>{/each}</div>{/if}</article>
    </div>
    <article class="panel trend-panel"><div class="panel-heading"><div><h3>Évolution récente</h3><p>Réussite quotidienne sur les activités visibles.</p></div><small>Lecture descriptive, pas une note.</small></div>{#if trendRows.length}<div class="trend-chart" aria-label="Graphique d’évolution de la réussite">{#each trendRows as row}<div class="trend-column" title={`${row.day} : ${row.rate}%`}><span style={`height:${Math.max(4, row.rate)}%`}></span><small>{row.day.slice(5)}</small></div>{/each}</div>{:else}<p class="empty">Pas encore assez de résultats.</p>{/if}</article>
  {/if}
  {#if selectedGame === 'all' || selectedGame === 'geometrie'}
    <article class="panel nexus-construction-followup">
      <div class="panel-heading"><div><p class="eyebrow">NEXUS · CONSTRUCTIONS</p><h3>Croquis et vues de solides</h3><p>Figures terminées, nombre d’élèves concernés, essais et indices. Ces données décrivent la pratique ; elles ne constituent pas une note.</p></div><small>{nexusConstructionRows.length} figure(s) observée(s)</small></div>
      {#if nexusConstructionRows.length}
        <div class="table-wrap"><table><thead><tr><th>Figure</th><th>Élèves</th><th>Croquis terminés</th><th>Vérifications</th><th>Indices</th></tr></thead><tbody>
          {#each nexusConstructionRows as row}<tr><td><strong>{row.figureName}</strong></td><td>{row.students}</td><td>{row.sessions}</td><td>{row.attempts}</td><td>{row.hints}</td></tr>{/each}
        </tbody></table></div>
      {:else}<p class="empty">Aucun croquis Nexus synchronisé pour ces filtres.</p>{/if}
    </article>
  {/if}
  {#if selectedStudent}
    <article class="panel student-detail">
      <div class="detail-heading"><div><p class="eyebrow">FICHE ÉLÈVE</p><h3>{selectedStudent.display_name}</h3><p>Code : {selectedStudent.login_id}</p></div><button class="secondary" onclick={() => chooseStudent('all')}>Fermer la fiche</button></div>
      <div class="detail-grid">
        <section><h4>Compétences et activités</h4><p class="teacher-summary">{studentSummary}</p>{#if skillRows.length}<div class="bars">{#each skillRows as row}<button type="button" class="skill-row game-link" onclick={() => openSkill(row.skill)} aria-label={`Voir les parcours : ${skillLabel(row.skill)}`}><span><strong>{skillLabel(row.skill)}</strong><small>{taxonomyFor(row.skill)?.category ?? 'Catégorie à préciser'} · {row.correct}/{row.total} · {row.errors} erreur(s)</small></span><span class="track"><i style={`width:${row.rate}%`}></i></span><b>{row.total ? `${row.rate}%` : "—"}</b></button>{/each}</div>{:else}<p class="empty">Pas encore de résultat synchronisé.</p>{/if}</section>
        <section><h4>Points à observer</h4>{#if frequentErrors.length}<ul class="error-list">{#each frequentErrors as error}<li><span>{gameName(error.family)}</span><b>{error.count}</b></li>{/each}</ul>{:else}<p class="empty">Aucune famille d’erreur disponible.</p>{/if}{#if selectedVocabulary}<h4>{selectedVocabularySave?.game_id === 'english_lab' ? 'English Lab' : 'Musée des mots'}</h4><div class="vocabulary-status"><span><b>{vocabularyCounts.acquis ?? 0}</b> solides</span><span><b>{vocabularyCounts['a-revoir'] ?? 0}</b> à consolider</span><span><b>{vocabularyCounts.fragile ?? 0}</b> fragiles</span><span><b>{vocabularyCounts.nouveau ?? 0}</b> nouveaux</span></div>{/if}<h4>Sauvegardes reprenables</h4>{#if selectedStudentSaves.length}<div class="transfer-choice"><label>Copier vers<select bind:value={transferTargetId} onchange={() => { pendingTransferGameId = ''; transferMessage = ''; }}><option value="">Choisir un élève</option>{#each transferTargets as target}<option value={target.user_id}>{target.display_name}</option>{/each}</select></label></div><ul class="save-list">{#each selectedStudentSaves as save}<li><span><strong>{gameName(save.game_id)}</strong><small>Révision {save.revision} · {new Date(save.updated_at).toLocaleDateString('fr-CH')}</small></span>{#if save.game_id !== 'bureau_algebre'}<button class="copy-button" class:confirm={pendingTransferGameId === save.game_id} disabled={!transferTargetId || transferBusy} onclick={() => transferSave(save)}>{pendingTransferGameId === save.game_id ? 'Confirmer' : 'Copier'}</button>{/if}</li>{/each}</ul>{#if transferMessage}<p class="transfer-message" role="status">{transferMessage}</p>{/if}{:else}<p class="empty">Aucune sauvegarde distante.</p>{/if}<h4>Documents PCP</h4>{#if selectedDocuments.length}<ul class="document-list">{#each selectedDocuments as document}<li><strong>{document.document_kind === 'cv' ? 'CV' : 'Lettre de motivation'}</strong><small>Mis à jour le {new Date(document.updated_at).toLocaleDateString('fr-CH')}</small><details><summary>Afficher le contenu</summary><pre>{Object.entries(document.content).map(([key, value]) => `${key} : ${value}`).join('\\n\\n')}</pre></details></li>{/each}</ul>{:else}<p class="empty">Aucun document PCP synchronisé.</p>{/if}</section>
      </div>
      {#if studentConstructionRows.length}
        <section class="student-construction"><h4>Constructions Nexus de cet élève</h4><div class="table-wrap"><table><thead><tr><th>Figure</th><th>Terminé</th><th>Vérifications</th><th>Indices</th></tr></thead><tbody>{#each studentConstructionRows as row}<tr><td>{row.figureName}</td><td>{row.sessions} fois</td><td>{row.attempts}</td><td>{row.hints}</td></tr>{/each}</tbody></table></div></section>
      {/if}
    </article>
  {/if}
  <article class="panel recent">
    <h3>Activités récentes</h3>
    {#if filteredActivities.length === 0}<p class="empty">Aucun bilan pour ces filtres.</p>{:else}
      <div class="table-wrap"><table>
        <thead><tr><th>Élève</th><th>Activité</th><th>Type</th><th>Résultat</th><th>Erreurs</th><th>Durée</th><th>Date</th></tr></thead>
        <tbody>
          {#each filteredActivities.slice(0, recentLimit) as item (item.event_id)}
            <tr>
              <td>{studentName(item.student_id)}</td>
              <td>
                <button type="button" class="activity-detail-button" aria-expanded={expandedEvent?.event_id === item.event_id}
                  onclick={() => expandedEventId = expandedEventId === item.event_id ? null : item.event_id}>
                  {gameName(item.game_id)}
                  <small>{item.game_id === 'bureau_algebre' ? bureauActivityLabel(item) : gameName(item.activity_id)}</small>
                  <small>{expandedEvent?.event_id === item.event_id ? 'Masquer le détail' : 'Voir les questions'}</small>
                </button>
              </td>
              <td>{item.activity_kind === 'course' ? 'Cours' : 'Jeu'}</td>
              <td><strong>{item.correct_count}/{item.question_count}</strong></td>
              <td>{item.error_count}</td>
              <td>{activityDurationSeconds(item) === null ? '—' : duration(Math.round(activityDurationSeconds(item)!))}</td>
              <td>{new Date(item.occurred_at).toLocaleDateString('fr-CH', { timeZone: 'Europe/Zurich' })}</td>
            </tr>
            {#if expandedEvent?.event_id === item.event_id}
              <tr class="activity-detail-row"><td colspan="7">
                {#if expandedRoom}
                  <h4>{expandedRoom.name} · {expandedRoom.validated ? 'Validée' : 'En cours'}</h4>
                  <ActivityQuestionHistory questions={expandedRoom.questions} selectedEventId={item.event_id} />
                {:else}
                  <ActivityQuestionHistory questions={expandedQuestions} />
                {/if}
              </td></tr>
            {/if}
          {/each}
        </tbody>
      </table></div>
      {#if filteredActivities.length > recentLimit}<button type="button" onclick={() => recentLimit += 20}>Afficher 20 activités de plus</button>{/if}
    {/if}
  </article>
  {#if bureauProgress.some(room => room.validated || room.questions.length)}
    <section class="panel recent bureau-progress">
      <h3>Le Bureau des objets introuvables</h3>
      <p><strong>{bureauValidated} {bureauValidated === 1 ? "salle validée" : "salles validées"} sur {bureauProgress.length}</strong> · Depuis le début</p>
      {#each bureauProgress as room (room.index)}
        <details>
          <summary><strong>{room.name}</strong> · {room.validated ? 'Validée' : room.questions.length ? 'En cours' : 'Aucun essai reçu'}</summary>
          <ActivityQuestionHistory questions={room.questions} />
        </details>
      {/each}
    </section>
  {/if}

  {#if selectedStudent && selectedResponses.length}
    <article class="panel response-detail-panel">
      <h3>Détail des réponses</h3>
      <p class="empty">Les traces servent à préparer un feedback ciblé ; elles ne remplacent pas l’observation de l’élève.</p>
      <div class="table-wrap"><table><thead><tr><th>Jeu</th><th>Catégorie</th><th>Compétence</th><th>#</th><th>Question</th><th>Réponse</th><th>Attendu</th><th>Résultat</th><th>Essais</th><th>Indices</th><th>Temps</th></tr></thead><tbody>{#each selectedResponses as response}<tr><td>{gameName(response.game)}</td><td>{response.category ?? '—'}</td><td>{skillLabel(response.skill)}</td><td>{response.questionIndex + 1}</td><td>{response.prompt ?? '—'}</td><td>{response.response ?? '—'}</td><td>{response.expected ?? '—'}</td><td><span class:correct-response={response.correct} class:error-response={!response.correct}>{response.correct ? 'Juste' : 'À reprendre'}</span></td><td>{response.attempts ?? '—'}</td><td>{response.hintsUsed ?? '—'}</td><td>{(response.attemptDurationSeconds ?? response.durationSeconds) != null ? duration((response.attemptDurationSeconds ?? response.durationSeconds)!) : '—'}</td></tr>{/each}</tbody></table></div>
    </article>
  {/if}
  {/if}
</section>

<style>
  .activity-detail-button { text-align:left; background:none!important; color:inherit!important; border:1px solid currentColor!important; }
  .activity-detail-button small { display:block; margin-top:.2rem; }
  .activity-detail-row td { background:#637a9d13; }

  .bureau-progress details { padding:.5rem .15rem; border-top:1px solid #64758b55; }
  .bureau-progress summary { min-height:44px; padding:.5rem 0; cursor:pointer; }

  .remote-dashboard{color:#21332f;background:linear-gradient(145deg,#f9fbf5,#edf4ed);border:1px solid #ceddce;border-radius:24px;padding:clamp(1rem,3vw,2rem);margin:1.5rem 0;box-shadow:0 18px 45px #0d2b2012}.remote-dashboard>header{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;border:0;margin:0 0 1.4rem;padding:0}.remote-dashboard h2{margin:.25rem 0;font-size:clamp(1.6rem,3vw,2.35rem);color:#173c31}.remote-dashboard h3{margin-top:0}.remote-dashboard h4{margin:0 0 .8rem;color:#274b40}.remote-dashboard p{margin:.35rem 0;color:#506760}.eyebrow{font-size:.72rem;font-weight:800;letter-spacing:.15em;color:#2c7158!important}.remote-dashboard button{border:1px solid #2b6b55;border-radius:10px;background:#265f4c;color:white;padding:.7rem 1rem;font-weight:700}.filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:.8rem;margin-bottom:1rem;padding:1rem;background:#e5eee5;border-radius:14px}.filters label{font-weight:700;font-size:.82rem;color:#38564c}.filters select,.transfer-choice select{display:block;width:100%;margin-top:.35rem;padding:.65rem;border:1px solid #9fb5a7;border-radius:9px;background:white;color:#21332f}.metric-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.8rem}.metric-grid article,.panel{background:white;border:1px solid #d9e4d8;border-radius:16px;padding:1rem}.metric-grid span,.metric-grid small{display:block;color:#60736c}.metric-grid strong{display:block;font-size:clamp(1.7rem,4vw,2.5rem);color:#173c31;margin:.25rem 0}.dashboard-columns{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:1rem}.bars{display:grid;gap:1rem}.bar-row,.student-row,.skill-row{display:grid;grid-template-columns:minmax(120px,1.4fr) minmax(90px,2fr) 3rem;align-items:center;gap:.75rem}.bar-row small,.student-row small,.skill-row small{display:block;color:#6a7c75;margin-top:.2rem}.student-row{width:100%;text-align:left;background:#f7faf7!important;color:#21332f!important;border-color:#dbe7dc!important;padding:.75rem!important}.student-row.active{outline:3px solid #87b99e}.student-row strong,.skill-row strong{font-size:1rem!important;margin:0!important}.track{display:block;height:12px;border-radius:99px;background:#e5ece6;overflow:hidden}.track span,.track i{display:block;height:100%;background:linear-gradient(90deg,#2b795b,#63b878);border-radius:inherit}.track.games span{background:linear-gradient(90deg,#2d6f91,#65b5bb)}.bar-row b,.student-row b,.skill-row b{text-align:right;color:#214b3e}.student-detail{margin-top:1rem;border-color:#9dc3ac}.detail-heading{display:flex;justify-content:space-between;gap:1rem;align-items:flex-start}.detail-heading h3{font-size:1.65rem;margin:.2rem 0}.secondary{background:white!important;color:#285f4d!important}.detail-grid{display:grid;grid-template-columns:1.35fr 1fr;gap:1.5rem;margin-top:1.2rem}.error-list,.save-list{list-style:none;margin:0 0 1.4rem;padding:0;display:grid;gap:.5rem}.error-list li,.save-list li{display:flex;justify-content:space-between;align-items:center;gap:1rem;background:#f3f7f3;border-radius:10px;padding:.7rem}.error-list b{background:#f4d9c5;color:#783a1b;border-radius:99px;padding:.15rem .55rem}.save-list small{display:block}.transfer-choice{margin:.5rem 0 1rem}.transfer-choice label{font-weight:700;font-size:.82rem}.copy-button{padding:.4rem .65rem!important;font-size:.78rem}.copy-button.confirm{background:#9b4b24!important;border-color:#7d3718!important}.transfer-message{padding:.65rem;background:#e5f4e8;border-radius:9px}.recent{margin-top:1rem}.table-wrap{overflow-x:auto}table{width:100%;border-collapse:collapse;text-align:left;font-size:.9rem}th,td{padding:.8rem;border-bottom:1px solid #e1e9e1}th{color:#52665f;font-size:.75rem;text-transform:uppercase;letter-spacing:.05em}.notice{background:#fff3d8;padding:.8rem;border-left:4px solid #b77720}.empty{padding:1rem 0}@media(max-width:800px){.filters{grid-template-columns:1fr}.metric-grid{grid-template-columns:repeat(2,1fr)}.dashboard-columns,.detail-grid{grid-template-columns:1fr}.remote-dashboard>header,.detail-heading{flex-direction:column}.bar-row,.student-row,.skill-row{grid-template-columns:1fr 3rem}.track{grid-column:1/3}}
  .visual-summary{display:grid;grid-template-columns:1.2fr 1fr;gap:1rem;margin-top:1rem}.ring-panel{display:flex;align-items:center;gap:1.2rem}.success-ring{width:116px;height:116px;flex:0 0 116px;border-radius:50%;display:grid;place-items:center;position:relative}.success-ring::before{content:"";position:absolute;inset:10px;border-radius:50%;background:white}.success-ring span{position:relative;font-weight:800;font-size:1.35rem;color:#173c31}.ring-panel h3{margin:.25rem 0}.ring-panel small{display:block;color:#718078;margin-top:.65rem;line-height:1.4}.quick-reading h3{margin-bottom:1rem}.reading-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:.8rem}.reading-grid div{background:#f3f8f3;border-radius:12px;padding:.7rem}.reading-grid strong,.reading-grid span{display:block}.reading-grid strong{font-size:1.4rem;color:#285f4d}.reading-grid span{font-size:.78rem;color:#60736c;margin-top:.2rem}@media(max-width:800px){.visual-summary{grid-template-columns:1fr}}
  .header-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.5rem}.header-actions .secondary{background:white!important;color:#285f4d!important}.trend-panel{margin-top:1rem}.panel-heading{display:flex;justify-content:space-between;gap:1rem;align-items:flex-start}.panel-heading p{font-size:.9rem}.panel-heading small{color:#718078}.trend-chart{height:150px;display:flex;align-items:end;gap:clamp(.3rem,1vw,.8rem);padding:1rem .4rem .2rem;border-bottom:1px solid #dbe7dc}.trend-column{height:100%;flex:1;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:.35rem;min-width:18px}.trend-column span{width:100%;max-width:34px;min-height:5px;border-radius:7px 7px 0 0;background:linear-gradient(180deg,#63b878,#2b795b)}.trend-column small{font-size:.65rem;color:#718078;writing-mode:vertical-rl;transform:rotate(180deg)}.teacher-summary{background:#eef6ef;border-left:4px solid #5eaa75;padding:.75rem;border-radius:8px;line-height:1.45}.document-list{list-style:none;padding:0;display:grid;gap:.6rem}.document-list li{padding:.7rem;background:#f3f7f3;border-radius:10px}.document-list small{display:block;color:#718078;margin:.2rem 0 .45rem}.document-list pre{white-space:pre-wrap;overflow:auto;max-height:240px;font:inherit;font-size:.84rem;background:white;padding:.6rem;border-radius:7px}.response-detail-panel{margin-top:1rem}.response-detail-panel td{vertical-align:top;max-width:240px;word-break:break-word}@media print{.remote-dashboard>header button,.filters,.transfer-choice,.copy-button,:global(.secondary-zone),:global(.classes-card),.student-detail .document-list{display:none!important}.remote-dashboard{box-shadow:none;border:0}.trend-panel{break-inside:avoid}}

  .correct-response{color:#216443;font-weight:800}.error-response{color:#a34b2b;font-weight:800}
  .vocabulary-status{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem;margin:0 0 1rem}.vocabulary-status span{padding:.55rem;background:#eef6ef;border-radius:8px;color:#52665f}.vocabulary-status b{color:#285f4d;margin-right:.25rem}
  .nexus-construction-followup{margin-top:1rem}.student-construction{margin-top:1.2rem}
  .response-detail-panel{animation:panel-in .35s ease-out both}@keyframes panel-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  /* Cockpit sombre : le mouvement sert à signaler les changements, jamais à distraire. */
  .remote-dashboard{color:#e9f2ff;background:radial-gradient(circle at 8% 0%,#28336f88 0,transparent 28%),radial-gradient(circle at 92% 10%,#134e6680 0,transparent 26%),linear-gradient(155deg,#10152d,#080b1b 72%);border-color:#5365a766;box-shadow:0 24px 70px #040612aa,inset 0 1px #ffffff12;overflow:hidden;position:relative}
  .remote-dashboard::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.18;background-image:radial-gradient(circle,#d9e7ff 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(to bottom,black,transparent 45%)}
  .remote-dashboard>*{position:relative}.remote-dashboard h2,.remote-dashboard h3,.remote-dashboard h4{color:#f3f7ff}.remote-dashboard p{color:#aebbd4}.eyebrow{color:#73d9ff!important}
  .dashboard-nav{display:flex;gap:.55rem;align-items:center;margin:0 0 1rem;padding:.45rem;border:1px solid #6071ab55;border-radius:15px;background:#090d20aa;backdrop-filter:blur(16px)}
  .dashboard-nav button{display:flex;align-items:center;justify-content:center;gap:.45rem;min-height:42px;padding:.65rem .9rem;border:0;border-radius:10px;background:transparent!important;color:#aebbd4!important;text-decoration:none;font-weight:800;cursor:pointer}
  .dashboard-nav .active{color:white!important;background:linear-gradient(135deg,#6657e8,#258bb5)!important;box-shadow:0 8px 22px #3b4ab755}
  .filters{position:sticky;top:.6rem;z-index:4;background:#111831e8;border:1px solid #5d6da855;box-shadow:0 14px 35px #03061570;backdrop-filter:blur(18px)}.filters label{color:#aebbd4}.filters select,.transfer-choice select{background:#090d1f;color:#edf4ff;border-color:#5d70a3}
  .remote-dashboard button{background:linear-gradient(135deg,#5d50d6,#237fa8);border-color:#7f8bea;color:white;cursor:pointer}.remote-dashboard button:focus-visible{outline:3px solid #ffd66b;outline-offset:3px}.secondary,.header-actions .secondary{background:#151c38!important;color:#dfe9ff!important;border-color:#596a9d!important}
  .metric-grid article,.panel,.mission-card,.today-metrics article{background:linear-gradient(150deg,#171e3cdd,#0e142cdd);border:1px solid #52639755;box-shadow:inset 0 1px #ffffff0a,0 16px 32px #03061555}.metric-grid span,.metric-grid small,.bar-row small,.student-row small,.skill-row small{color:#94a2be}.metric-grid strong{color:#f7fbff}
  .today-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.8rem}.today-metrics article{padding:1rem;border-radius:16px;animation:rise-in .4s ease-out both}.today-metrics article:nth-child(2){animation-delay:.05s}.today-metrics article:nth-child(3){animation-delay:.1s}.today-metrics article:nth-child(4){animation-delay:.15s}.today-metrics span{color:#8fa0c3;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.08em}.today-metrics strong{display:block;margin:.35rem 0;color:#f5f8ff;font-size:clamp(1.75rem,4vw,2.55rem)}.today-metrics strong small{font-size:1rem;color:#7d8ca9}.today-metrics p{font-size:.78rem;line-height:1.4}.today-metrics .attention{border-color:#ff9f6b66;background:linear-gradient(150deg,#39203bdd,#12152ddd)}
  .mission-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;margin-top:1rem}.mission-card{padding:1.1rem;border-radius:18px;min-height:230px;animation:rise-in .42s .08s ease-out both}.mission-card.priority{border-color:#f68f6c66}.mission-card.encouragements{border-color:#5be2b455}.mission-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem}.mission-heading h3{margin:.2rem 0}.mission-heading>span{display:grid;place-items:center;min-width:40px;height:40px;border-radius:12px;background:#ffffff0c;color:white;font-weight:900}.signal-list{display:grid;gap:.45rem;margin-top:.8rem}.signal-list button{width:100%;display:grid;grid-template-columns:12px 1fr auto;align-items:center;gap:.7rem;padding:.7rem;background:#ffffff08!important;border-color:#ffffff0b!important;text-align:left}.signal-list button:hover{transform:translateX(3px);background:#ffffff10!important}.signal-list strong,.signal-list small{display:block}.signal-list small{margin-top:.15rem;color:#92a1bf}.signal-list b{color:#8edaff;font-size:.78rem}.signal-orb{width:10px;height:10px;border-radius:50%;box-shadow:0 0 14px currentColor}.signal-orb.warning{color:#ff936a;background:currentColor}.signal-orb.quiet{color:#8d9bbb;background:currentColor}.signal-orb.success{color:#58dfac;background:currentColor}.calm-state{padding:1.4rem;border:1px dashed #5b6c9d66;border-radius:12px;text-align:center}.data-gauges{margin-top:1rem}.data-gauges>div{height:7px;border-radius:999px;background:#070b1b;overflow:hidden}.data-gauges>div span{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#6f5cff,#42c7dc)}.data-gauges p{font-size:.82rem;margin:.35rem 0 .8rem}.data-card>small{display:block;color:#8796b5;line-height:1.45}
  .student-row{background:#111831!important;color:#edf4ff!important;border-color:#4f608f55!important}.student-row.active{outline-color:#68d5e8}.track{background:#080d1f}.track span,.track i{background:linear-gradient(90deg,#735eff,#48d2bd)}.track.games span{background:linear-gradient(90deg,#337fbd,#55d4e2)}.bar-row b,.student-row b,.skill-row b{color:#dfe9ff}.success-ring::before{background:#111831}.success-ring span{color:white}.reading-grid div,.error-list li,.save-list li,.document-list li,.vocabulary-status span{background:#0b1128;color:#dce7fb}.reading-grid strong,.vocabulary-status b{color:#7de0f4}.reading-grid span,.ring-panel small,.panel-heading small,.document-list small{color:#8d9bb7}.teacher-summary{background:#172946;border-left-color:#55d1bc}.transfer-message{background:#193b39}.table-wrap{border:1px solid #42517a55;border-radius:12px}table{color:#dfe8f8}th,td{border-color:#354363}th{color:#8fa0c1}tbody tr:hover{background:#ffffff05}.notice{background:#3e321d;color:#ffe2a4}.correct-response{color:#60e0ad}.error-response{color:#ff9c7c}.document-list pre{background:#070b1b;color:#dce8ff}.trend-chart{border-color:#344263}.trend-column span{background:linear-gradient(180deg,#55d8e0,#6657e8)}
  @keyframes rise-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
  @media(max-width:900px){.today-metrics{grid-template-columns:repeat(2,1fr)}.mission-grid{grid-template-columns:1fr}.dashboard-nav{overflow-x:auto}.dashboard-nav button{white-space:nowrap}}
  @media(max-width:560px){.today-metrics{grid-template-columns:1fr}.dashboard-nav{align-items:stretch}.header-actions{justify-content:flex-start}.signal-list button{grid-template-columns:12px 1fr}.signal-list b{grid-column:2}}
  @media(prefers-reduced-motion:reduce){.response-detail-panel,.today-metrics article,.mission-card{animation:none}.signal-list button:hover{transform:none}}
  .recent :global(.question-card h5),.recent :global(.question-card p),.recent :global(.question-card li strong){white-space:pre-line;line-height:1.6}
  .algebra-review{margin:16px 0;padding:16px;border:1px solid #8395a8;border-radius:14px}.algebra-review summary{font-weight:700;cursor:pointer}

  .filter-title{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:.8rem;color:#f0f5ff}.filter-title strong{font-size:1rem}.filters .reset-button{padding:.45rem .7rem;background:#243657;color:#e3eeff;border-color:#5c7097;font-size:.82rem}.export-menu{margin-left:auto;position:relative;color:#dce7fa}.export-menu summary{list-style:none;cursor:pointer;padding:.7rem .9rem;min-height:42px;border-radius:10px;font-weight:800}.export-menu summary::-webkit-details-marker{display:none}.export-menu[open] div{position:absolute;right:0;top:100%;z-index:6;display:flex;gap:.4rem;padding:.5rem;background:#121b35;border:1px solid #526397;border-radius:10px}.export-menu button{white-space:nowrap}.progress-summary{margin:0 0 1rem;padding:.7rem 1rem;border:1px solid #596a9d;border-radius:10px;background:#1a2442}.progress-summary summary{cursor:pointer;font-weight:700}.progress-summary p{margin:.6rem 0}.activity-path{margin-top:1rem}.path-heading{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:.85rem}.path-heading h3{margin:0}.path-heading>span{color:#aebbd4;font-size:.84rem}.path-list{display:grid;gap:.65rem}.path-group{background:#121a33;border:1px solid #51618c;border-radius:13px;overflow:hidden}.path-group>summary{display:flex;justify-content:space-between;align-items:center;gap:1rem;cursor:pointer;padding:.9rem 1rem;min-height:68px}.path-group>summary:hover,.path-group[open]>summary{background:#26365c}.path-main{display:grid;gap:.15rem}.path-main strong{font-size:1rem}.path-main>span{font-size:.85rem;color:#bdc9e1}.path-stats{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.4rem;color:#dae8fb;font-size:.78rem}.path-stats>*{padding:.25rem .45rem;background:#34446b;border-radius:6px;white-space:nowrap}.path-stats time{background:transparent;color:#acbde0}.path-events{padding:.5rem 1rem 1rem;border-top:1px solid #46577e}.path-events>p{font-size:.83rem;margin:.25rem 0 .7rem}.path-event{margin:.5rem 0;padding:.5rem;border:1px solid #46577e;border-radius:9px}.path-event :global(.question-card h5),.path-event :global(.question-card p),.path-event :global(.question-card li){white-space:pre-line;line-height:1.6}.path-event .event-toggle{display:flex;align-items:center;justify-content:space-between;gap:.7rem;width:100%;text-align:left;background:#26365c;color:#f4f8ff}.event-toggle span:last-child{white-space:nowrap;text-decoration:underline}.more-groups{margin-top:1rem}@media(max-width:760px){.path-group>summary,.path-event .event-toggle,.path-heading{display:grid}.path-stats{justify-content:flex-start}.dashboard-nav{overflow:visible;flex-wrap:wrap}.export-menu{margin-left:0}}
  .skill-filter{grid-column:1 / -1}.skill-filter button{padding:.35rem .6rem;margin-left:.5rem;font-size:.8rem}.game-link{width:100%;text-align:left;background:#111831!important;border-color:#4f608f55!important;color:#edf4ff!important}.game-link:hover,.activity-day:hover{outline:2px solid #a99aff}.game-link:focus-visible,.activity-day:focus-visible{outline:3px solid #c7bbff;outline-offset:3px}.activity-chart{display:flex;align-items:stretch;gap:.45rem;height:190px;margin-top:1rem;overflow-x:auto}.activity-day{min-width:38px;flex:1;display:flex;flex-direction:column;align-items:center;gap:.25rem;padding:.3rem!important;background:transparent!important;border:0!important}.activity-count{font-size:.75rem;color:#d9d5ff}.activity-day-track{height:135px;width:100%;display:flex;align-items:end;justify-content:center}.activity-day-track span{display:block;width:min(32px,90%);background:linear-gradient(#b5a4ff,#6b58e7);border-radius:6px 6px 0 0}.activity-day small{color:#a3adc8;font-size:.65rem}
</style>

