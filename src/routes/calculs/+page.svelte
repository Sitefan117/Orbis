<script lang="ts">
  // L’écran gère la séance et le brouillon ; les règles des questions sont dans le moteur dédié.
  import { onMount } from 'svelte';
  import { base } from '$app/paths';
  import { catalogHref, restoreCatalogReturn } from '$lib/orbis/navigation';
  import { getStudentName } from '$lib/orbis/identity/local-student';
  import { createGameProgressService } from '$lib/orbis/persistence/game-services';
  import { recordGameActivity } from '$lib/orbis/tracking/client';
  import NumericKeypad from '$lib/components/NumericKeypad.svelte';
  import { usesTouchKeypad } from '$lib/components/touch-input';
  import type { ResponseDetail } from '$lib/orbis/results/contract';
  import { generateDecimalQuestion, type DecimalQuestion, type Operation } from '$lib/games/calculs/question-engine';
  import { createAttemptClock } from '$lib/orbis/tracking/attempt-clock';

  const attemptClock = createAttemptClock();

  type Phase = 'setup' | 'play' | 'done';
  type CalculsProgress = { phase: Phase; activeLevels: number[]; activeOperations?: Operation[]; question: number; score: number; current: DecimalQuestion; errorFamilies: string[]; responseDetails: ResponseDetail[]; startedAt: number; elapsedSeconds?: number };
  const operationOptions: Array<{ value: Operation; label: string }> = [
    { value: '+', label: 'Addition +' },
    { value: '−', label: 'Soustraction −' },
    { value: '×', label: 'Multiplication ×' },
    { value: '÷', label: 'Division ÷' }
  ];
  let studentName = 'Explorateur';
  let phase: Phase = 'setup';
  let activeLevels: number[] = [1];
  let activeOperations: Operation[] = ['+', '−'];
  let question = 1;
  let score = 0;
  let current: DecimalQuestion = { left: '12', right: '4.5', operation: '+', answer: 16.5, level: 1 };
  let answerInput = '';
  let feedback = '';
  let blocked = false;
  let sentMessage = '';
  let errorFamilies: string[] = [];
  let responseDetails: ResponseDetail[] = [];
  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D | null = null;
  let drawing = false;
  let startedAt = Date.now();
  let elapsedSeconds = 0;
  let touchKeypad = false;

  // Prépare le profil et le canvas quand le navigateur rend la page.
  onMount(() => {
    touchKeypad = usesTouchKeypad();
    studentName = getStudentName();
    void (async () => {
      const loaded = await createGameProgressService<CalculsProgress>(studentName, 'calculs').loadProgress();
      if (loaded.ok && loaded.value?.state.phase === 'play') {
        ({ phase, activeLevels, question, score, current, errorFamilies, responseDetails = [], startedAt, elapsedSeconds = 0 } = loaded.value.state);
        activeOperations = loaded.value.state.activeOperations ?? ['+', '−'];
        // Convertit le signe moins des anciennes sauvegardes vers le signe affiché actuel.
        if ((current.operation as string) === '-') current = { ...current, operation: '−' };
        // Remplace une ancienne question sans décimale sans effacer les réponses déjà enregistrées.
        if (Number.isInteger(Number(current.left)) && Number.isInteger(Number(current.right))) {
          current = generateDecimalQuestion(activeLevels, activeOperations) ?? current;
        }
        startedAt = Date.now();
        attemptClock.reset();
      }
    })();
    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  });

  // Le canvas sert de feuille de brouillon et conserve ses traits au redimensionnement.
  function setupCanvas() {
    if (!canvas) return;
    const previous = document.createElement('canvas');
    previous.width = canvas.width;
    previous.height = canvas.height;
    previous.getContext('2d')?.drawImage(canvas, 0, 0);

    canvas.width = canvas.clientWidth;
    canvas.height = Math.max(300, canvas.clientHeight);
    ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.drawImage(previous, 0, 0);
  }

  function pointerPosition(event: PointerEvent): { x: number; y: number } {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function startDraw(event: PointerEvent) {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    draw(event);
  }

  function stopDraw() {
    drawing = false;
    ctx?.beginPath();
  }

  function draw(event: PointerEvent) {
    if (!drawing || !ctx) return;
    event.preventDefault();
    const pos = pointerPosition(event);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }

  function clearCanvas() {
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  // Le parcours alterne génération de questions, validation et bilan de séance.
  function startMission() {
    if (activeLevels.length === 0 || activeOperations.length === 0) {
      feedback = 'Choisis au moins un niveau et une opération.';
      return;
    }

    phase = 'play';
    question = 1;
    score = 0;
    errorFamilies = [];
    responseDetails = [];
    startedAt = Date.now();
    elapsedSeconds = 0;
    nextQuestion();
  }

  function saveMission() {
    if (phase !== 'play') return;
    checkpointElapsed();
    void createGameProgressService<CalculsProgress>(studentName, 'calculs').saveProgress(
      { phase, activeLevels, activeOperations, question, score, current, errorFamilies, responseDetails, startedAt, elapsedSeconds }, 1,
      { label: `Calculs : ${Math.max(0, question - 1)} réponses`, completed: Math.max(0, question - 1) }
    );
  }

  function checkpointElapsed() {
    const now = Date.now();
    elapsedSeconds += Math.max(0, Math.round((now - startedAt) / 1000));
    startedAt = now;
  }

  // Demande une question au moteur et remet à zéro les champs de la question précédente.
  function nextQuestion() {
    blocked = false;
    feedback = '';
    answerInput = '';
    const next = generateDecimalQuestion(activeLevels, activeOperations);
    if (!next) return;
    attemptClock.reset();
    current = next;
    clearCanvas();
    saveMission();
  }

  // Bloque les doubles clics, compare le résultat et ajoute une erreur au bilan si besoin.
  function validateAnswer() {
    if (blocked || answerInput.trim() === '') return;
    const value = Number(answerInput.replace(',', '.'));
    if (!Number.isFinite(value)) return;

    blocked = true;
    const isCorrect = Math.abs(value - current.answer) < 0.001;
    responseDetails = [...responseDetails, { questionIndex: question - 1, skillId: `calculs-${current.operation}`, category: current.operation, prompt: `${current.left} ${current.operation} ${current.right}`, response: answerInput.trim(), expected: String(current.answer), correct: isCorrect, attemptDurationSeconds: attemptClock.measure(), attempts: 1, ...(isCorrect ? {} : { errorFamily: `niveau ${current.level} · ${current.operation}` }) }];
    if (isCorrect) {
      score += 1;
      feedback = '⚡ Analyse correcte ! +1 alignement.';
    } else {
      errorFamilies = [...errorFamilies, `niveau ${current.level} · ${current.operation}`];
      feedback = `❌ Anomalie détectée. La cible était ${current.answer}.`;
    }

    question += 1;
    window.setTimeout(nextQuestion, 1700);
  }

  // Termine la séance puis tente d’envoyer un bilan sans empêcher le jeu de fonctionner hors ligne.
  async function finishMission() {
    phase = 'done';
    const report = await recordGameActivity({
      studentName,
      gameId: 'calculs',
      activityId: `${activeOperations.join(' ')} · niveaux ${activeLevels.join(', ')}`,
      correctCount: score,
      questionCount: Math.max(1, question - 1),
      errorCount: Math.max(0, question - 1 - score),
      errorFamilies: Array.from(new Set(errorFamilies)),
      responseDetails,
      durationSeconds: Math.max(1, elapsedSeconds + Math.round((Date.now() - startedAt) / 1000))
    });
    sentMessage = report.message;
  }
</script>

<!-- Affiche le choix des niveaux, la question ou le bilan selon la phase de la séance. -->
<svelte:head>
  <title>Calculs — Classe Numérique</title>
</svelte:head>

<div class="dark-page page">
  <header class="dark-header">
    <div class="header-inner">
      <div class="brand"><span class="brand-icon">⚡</span><div><h1 class="brand-title">Atelier de calcul</h1><p class="brand-subtitle">Agent : {studentName}</p></div></div>
      <a class="btn dark" href={catalogHref(base, 'jeux')} use:restoreCatalogReturn={base}>↩ Jeux</a>
    </div>
  </header>

  <main class="main split">
    <section class="stack">
      {#if phase === 'setup'}
        <div class="dark-card stack">
          <h2>🛰️ Configuration de ta séance</h2>
          <p class="muted">Choisis les opérations et les niveaux. Les calculs continueront jusqu’à ce que tu arrêtes.</p>
          <div class="operation-options" aria-label="Opérations à entraîner">
            {#each operationOptions as operation}
              <label class="dark-option operation-option" class:selected={activeOperations.includes(operation.value)}>
                <input type="checkbox" bind:group={activeOperations} value={operation.value} />
                <strong>{operation.label}</strong>
              </label>
            {/each}
          </div>
          <p class="muted">Sélectionne un ou plusieurs niveaux de difficulté.</p>
          {#each [1, 2, 3] as level}
            <label class="dark-option" class:selected={activeLevels.includes(level)}>
              <input type="checkbox" bind:group={activeLevels} value={level} />
              <strong>Niveau {level}</strong>
              <span class="muted small">
                {level === 1 ? 'Calculs avec au moins un nombre décimal.' : level === 2 ? 'Calculs à une décimale.' : 'Calculs à deux décimales.'}
              </span>
            </label>
          {/each}
          {#if feedback}<p class="feedback bad">{feedback}</p>{/if}
          <button class="btn primary" type="button" on:click={startMission}>Enclencher la propulsion 🚀</button>
        </div>
      {:else if phase === 'play'}
        <div class="dark-card stack">
          <div class="mission-top"><span class="badge">Calculs résolus : {question - 1}</span><span class="badge">Score : {score}</span></div>
          <div class="center">
            <p class="kicker">Résous l’opération suivante</p>
            <div style="font-size: 2.7rem; font-weight: 1000; font-family: ui-monospace, monospace; background: #090d16; display: inline-block; padding: 1rem 2rem; border-radius: 1rem; border: 1px solid #25314a;">
              {current.left} {current.operation} {current.right}
            </div>
          </div>
          <label class="label" style="color: #cbd5e1; text-align: center;">
            Saisis ta réponse de précision
            <input class="dark-input" style="text-align: center; font-size: 1.7rem; font-weight: 1000;" bind:value={answerInput} on:keydown={(event) => event.key === 'Enter' && validateAnswer()} inputmode={touchKeypad ? 'none' : 'decimal'} readonly={touchKeypad} placeholder="0.00" />
          </label>
          <NumericKeypad bind:value={answerInput} disabled={blocked} onSubmit={validateAnswer} />
          <button class="btn warn" disabled={blocked} type="button" on:click={validateAnswer}>Valider le calcul ⚔️</button>
          <button class="btn dark" disabled={blocked || question === 1} type="button" on:click={finishMission}>Terminer la séance</button>
          <p class:good={feedback.startsWith('⚡')} class:bad={!feedback.startsWith('⚡')} class="feedback">{feedback}</p>
        </div>
      {:else}
        <div class="dark-card stack center">
          <h2>🏁 Mission Terminée !</h2>
          <p class="muted">Votre rapport d’exactitude a été transmis à la console maître.</p>
          <p style="font-size: 3rem; font-weight: 1000; color: var(--amber);">{score} / {question - 1}</p>
          <p>{score / Math.max(1, question - 1) >= 0.8 ? '🏆 Belle séance ! Continue sur cette lancée.' : '⚔️ Séance terminée. Tu peux reprendre l’entraînement.'}</p>
          <p class="muted small">{sentMessage}</p>
          <div class="actions" style="justify-content: center;"><button class="btn primary" type="button" on:click={startMission}>Rejouer</button><a class="btn dark" href={catalogHref(base, 'jeux')} use:restoreCatalogReturn={base}>Retour aux jeux</a></div>
        </div>
      {/if}
    </section>

    <aside class="stack">
      <div class="mission-top"><h3 class="kicker">📝 Ardoise tactique</h3><button class="btn dark" type="button" on:click={clearCanvas}>Effacer ×</button></div>
      <canvas bind:this={canvas} class="canvas-board" on:pointerdown={startDraw} on:pointerup={stopDraw} on:pointerleave={stopDraw} on:pointermove={draw}></canvas>
    </aside>
  </main>
</div>


<style>
  /* Aligne les quatre choix sur une grille qui reste lisible sur tablette et mobile. */
  .operation-options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 0.65rem;
  }

  .operation-option {
    cursor: pointer;
  }
</style>
