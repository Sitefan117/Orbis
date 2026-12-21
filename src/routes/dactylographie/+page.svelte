<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { base } from '$app/paths';
  import { getStudentName } from '$lib/orbis/identity/local-student';
  import { catalogHref, restoreCatalogReturn } from '$lib/orbis/navigation';
  import { createGameProgressService } from '$lib/orbis/persistence/game-services';
  import { getRemoteSession } from '$lib/orbis/persistence/remote-session';
  import { recordCourseActivity } from '$lib/orbis/tracking/client';
  import { lessons } from '$lib/games/dactylographie/lessons';
  import PratiqueClavier from '$lib/games/dactylographie/PratiqueClavier.svelte';
  import { finger, fresh, series, target, priority, speedGoal, lessonStatus, recordMilestone, type Mode, type Stats,
    type Progress, type Result } from '$lib/games/dactylographie/engine';

  let progress = fresh(), student = '', account = '', status = '';
  import { keys, digits, point, pose, fingerColor, keyColor, baseKey } from '$lib/games/dactylographie/board';
  import { tweened } from 'svelte/motion';
  const tips = tweened(pose(''));
  let full = true, reduced = false, delay = 1000;
  let release: ReturnType<typeof setTimeout>;
  function demonstrate(key:string, frame:number, playing:boolean, theory:boolean, slowMotion:boolean, pace:number) {
    clearTimeout(release);
    void tips.set(pose(key), {duration: slowMotion ? 0 : theory ? 260 : 55});
    if (playing && theory && !slowMotion) {
      const hold = pace + (frame===0 || frame===gesture.length ? 600 : 0);
      release = setTimeout(() => void tips.set(pose(''), {duration:290}), hold-320);
    }
  }
  $: demonstrate(active, demo, running, intro, reduced, delay);
  let demo = 0, running = false;
  let intro = false;
  let begin: HTMLButtonElement;
  const paths = ['fj','f j','ff jj','jff fjj','df jk','ds kl','as lé','fg jh','ded kik','frf juj','ftf jzj','lol','épé','aqa sws','éèé éàé','éèà','jnj jmj','fvf fbf','dcd','sxs','aya','aya jzj','cvbn','le train'];
  $: example = lines[1] ?? '';
  $: gesture = paths[id-1] ?? lesson?.focus ?? '';
  $: sequence = gesture + example;
  $: active = intro ? sequence[demo] : next;
  function moveDemo() {
    demo = (demo+1) % sequence.length;
    if (demo===0) { demo=sequence.length-1; running=false; }
  }
  function beginLesson() {
    intro = running = false;
    void focus();
  }
  let screen: 'loading'|'map'|'play'|'done'|'special'|'final' = 'loading';
  let id = 1, mode: Mode = 'cours', lines: string[] = [], step = 0, typed = '';
  let attempts = 0, errors = 0, retained = 0, elapsed = 0, start = 0, previous = 0;
  let aid = true, showBoard = true, assisted = false, paused = false, message = '', goal = 0, large = false;
  let stats: Stats = {}, result: Result, area: HTMLDivElement, canSave = false;
  let correct = 0;
  let wrongLetters: Record<number,string> = {};
  let composed = false;
  let input: HTMLInputElement;
  let recommended = 1, prior: Result | undefined;
  const zones = ['Les repères', 'La rangée centrale', 'Vers le haut', 'Vers le bas', 'Les enchaînements', 'Les accents', 'Les majuscules', 'La ponctuation', 'Les chiffres et symboles', 'La vitesse', 'L’endurance', 'Les situations réelles'];
  const specialCards = [
    ['Découvrir le pavé numérique','Repérer 4, 5 et 6','456','4 5 6 5'],
    ['La rangée supérieure du pavé','Monter vers 7, 8 et 9','789','7 8 9 5'],
    ['La rangée inférieure du pavé','Descendre vers 1, 2, 3 et 0','123','1 2 3 0'],
    ['Calculer avec le pavé','Utiliser les touches des opérations','+−','4 + 5'],
    ['Se déplacer dans un texte','Déplacer le curseur avec les flèches','←→','← → ↑ ↓'],
    ['Début et fin de ligne','Rejoindre le début ou la fin','↤↦','Début  Fin'],
    ['Effacer et corriger','Utiliser Retour arrière et Suppr','⌫⌦','Retour  Suppr'],
    ['Sélectionner au clavier','Associer Maj et les flèches','⇧←','Maj + ←'],
    ['Tout sélectionner','Sélectionner le contenu avec Ctrl + A','A','Ctrl + A'],
    ['Copier et coller','Copier puis coller une sélection','CV','Ctrl + C  Ctrl + V'],
    ['Couper et coller','Déplacer une sélection','XV','Ctrl + X  Ctrl + V'],
    ['Annuler et enregistrer','Utiliser Ctrl + Z et Ctrl + S','ZS','Ctrl + Z  Ctrl + S']
  ].map(([title,hint,focus,sample], index) => ({id:61+index,zone:13+Math.floor(index/4),title,hint,focus,samples:[sample]}));
  const allLessons = [...lessons, ...specialCards];
  const allZones = [...zones, 'Le pavé numérique', 'Navigation et correction', 'Raccourcis Windows'];
  function openLesson(number:number) {
    if (number > 60) { id = number; screen = 'special'; }
    else launch(number);
  }
  const stages = ['Réactivation','Découverte','Entraînement guidé 1 / 4','Entraînement guidé 2 / 4','Entraînement guidé 3 / 4','Entraînement guidé 4 / 4','Entraînement autonome 1 / 4','Entraînement autonome 2 / 4','Entraînement autonome 3 / 4','Entraînement autonome 4 / 4'];
  function today() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }
  $: lesson = lessons[id-1];
  $: line = lines[step] ?? '';
  $: next = line[typed.length] ?? '';
  $: correct = [...typed].filter((ch,i) => ch === line[i]).length;
  $: speed = elapsed > 0 ? Math.round((retained+correct)*60000/elapsed) : 0;
  $: accuracy = attempts ? Math.max(0,(attempts-errors)*100/attempts) : 100;
  $: weak = priority(progress.stats, lessons.slice(0,id).flatMap(l => l.samples));
  $: open = allLessons.find(l => !progress.completed.includes(l.id))?.id ?? 72;

  onMount(() => {
    student = getStudentName('');
    account = getRemoteSession()?.userId ?? '';
    const timer = window.setInterval(updateTime,100);
    async function restore() {
      if (student) {
        const loaded = await createGameProgressService<Progress>(student,'dactylographie').loadProgress();
        if (loaded.ok) {
          canSave = true;
          if (loaded.value?.formatVersion === 1) progress = loaded.value.state;
        } else status = 'Deux sauvegardes sont en conflit. Entraînement sans enregistrement.';
      } else status = 'Essai sans sauvegarde. Ouvre ton compte depuis Orbis pour garder tes progrès.';
      screen = 'map';
    }
    void restore();
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return () => { window.clearInterval(timer); };
  });
  let animation: ReturnType<typeof setTimeout>;
  $: {
    clearTimeout(animation);
    if (intro && running && screen==='play') {
      animation = setTimeout(moveDemo, demo===0 || demo===gesture.length ? delay+600 : delay);
    }
  }
  import { onDestroy } from 'svelte';
  onDestroy(() => {clearTimeout(animation);clearTimeout(release);});
    function updateTime() {
    if (!start || screen !== 'play' || paused) return;
    elapsed = previous + performance.now() - start;
    if (mode === 'défi' && elapsed >= 30000) {
      elapsed = 30000;
      finish();
    }
  }
  function stopClock() {
    start = 0;
    previous = elapsed;
  }
  function pause() {
    if (intro) { running=false; return; }
    if (screen !== 'play' || paused) return;
    updateTime();
    stopClock();
    paused = true;
  }
  async function focus() {
    await tick();
    input?.focus();
  }
  function launch(n: number, kind: Mode = 'cours') {
    id = n;
    mode = kind;
    lines = series(n,kind,progress);
    prior = progress.history.slice().reverse().find(r => r.mode === kind && r.lesson === n);
    goal = target(progress,n,kind);
    start = previous = elapsed = retained = attempts = errors = step = 0;
    message = typed = '';
    stats = {};
    wrongLetters = {};
    assisted = paused = false;
    aid = kind === 'cours';
    showBoard = true;
    screen = 'play';
    intro = kind === 'cours';
    demo = 0;
    running = intro && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (intro) void tick().then(() => begin?.focus());
    else void focus();
  }
  function advance() {
    retained += correct;
    typed = message = '';
    wrongLetters = {};
    if (mode === 'défi') {
      step = (step + 1) % lines.length;
      return;
    }
    stopClock();
    step++;
    if (step === lines.length) { finish(); return; }
    if (mode === 'cours' && step === 6) {
      // Seules les quatre séries autonomes servent au bilan.
      attempts = errors = retained = elapsed = previous = 0;
      stats = {};
      aid = false;
    }
  }
  function type(event: KeyboardEvent) {
    if (intro || screen !== 'play' || paused) return;
    if (event.key === 'Escape') { pause(); return; }
    if (event.key === 'Enter' && next === '\n') {
      event.preventDefault(); accept('\n'); return;
    }
    if (event.key === 'Enter' && !next) { event.preventDefault(); advance(); return; }
    if (event.key === 'Backspace' && !event.isComposing) {
      event.preventDefault();
      if (wrongLetters[typed.length]) { delete wrongLetters[typed.length]; wrongLetters = {...wrongLetters}; }
      else { typed = typed.slice(0,-1); delete wrongLetters[typed.length]; wrongLetters = {...wrongLetters}; }
      message = '';
    }
  }
  function receive(event: Event) {
    if ((event as InputEvent).isComposing || composed) return;
    const field = event.currentTarget as HTMLInputElement;
    const value = field.value.normalize('NFC');
    field.value = '';
    for (const ch of value) accept(ch);
  }
  function compositionEnd(event: CompositionEvent) {
    composed = true;
    for (const ch of event.data.normalize('NFC')) accept(ch);
    window.setTimeout(() => { if (input) input.value=''; composed=false; },0);
  }
  function accept(ch:string) {
    if (intro || screen !== 'play' || paused || !next) return;
    if (!start) start = performance.now();
    updateTime();
    if (elapsed >= 30000 && mode === 'défi') return;
    const counter = (stats[next] ??= { attempts:0, errors:0, sessions:1 });
    attempts++; counter.attempts++;
    if (next !== ch) {
      errors++; counter.errors++;
      wrongLetters = {...wrongLetters, [typed.length]: ch};
      message = 'Erreur : tu as tapé ' + (ch === ' ' ? 'Espace' : ch.toUpperCase()) + ' · la suite continue.';
    } else {
      delete wrongLetters[typed.length];
      wrongLetters = {...wrongLetters};
      message = '';
    }
    typed += ch;
    if (typed.length === line.length && (mode === 'cours' || mode === 'défi')) {
      correct = [...typed].filter((c,i) => c === line[i]).length;
      advance();
    }
  }
  function finish() {
    if (screen !== 'play') return;
    screen = 'done';
    start = 0;
    const score = attempts ? Math.max(0,(attempts-errors)*100/attempts) : 0;
    const seconds = Math.max(1,elapsed/1000);
    result = { mode,lesson:id,attempts,errors,accuracy:score,assisted,
      seconds:Math.round(seconds), speed:Math.round((retained+([...typed].filter((ch,i)=>ch===line[i]).length))*60/seconds) };
    const pass = mode === 'cours' && score >= 90 && attempts >= 30 && !assisted && result.speed >= speedGoal(id);
    if (pass && !progress.completed.includes(id)) progress.completed.push(id);
    if (mode === 'cours') {
      for (const [key,s] of Object.entries(stats)) {
        const old = progress.stats[key] ?? { attempts:0,errors:0,sessions:0 };
        progress.stats[key] = { attempts:old.attempts+s.attempts,errors:old.errors+s.errors,sessions:old.sessions+1 };
      }
    }
    recommended = (stats.f?.errors || stats.j?.errors || score < 85) ? 1 : score >= 95 ? 9 : 5;
    progress = {...progress,visits:progress.visits+1,history:[...progress.history,result].slice(-100)};
    if (mode === 'cours') {
      progress = {...progress, practiced:[...new Set([...(progress.practiced ?? []),id])]};
      progress = recordMilestone(progress,result,today());
    }
    if (canSave) void persist(result);
  }
  let finalText = '', finalMessage = '';
  function finishSpecial(event: CustomEvent<{number:number; errors:number; attempts:number}>) {
    const {number, errors, attempts} = event.detail;
    if (attempts && (attempts-errors)/attempts >= .9 && !progress.completed.includes(number)) progress.completed.push(number);
    progress = {...progress, completed:[...progress.completed]};
    const outcome:Result = {lesson:number,mode:'cours',accuracy:attempts ? (attempts-errors)*100/attempts : 0,
      speed:0,seconds:0,attempts,errors,assisted:false};
    progress.history = [...progress.history,outcome].slice(-100);
    progress.practiced = [...new Set([...(progress.practiced ?? []),number])];
    progress = recordMilestone(progress,outcome,today());
    if (canSave) void persist(outcome);
  }
  function saveFinal() {
    const value = finalText.trim();
    const conditions = [value.length >= 60, /[?？]/.test(value), value.split(/\n/).length >= 3];
    if (!conditions.every(Boolean)) {
      finalMessage = 'Vérifie ton message : trois lignes, une question et au moins 60 caractères.';
      return;
    }
    finalMessage = '✓ Message préparé. Relis les informations avant de le transmettre.';
  }
  async function persist(r: Result) {
    if ((getRemoteSession()?.userId ?? '') !== account) {
      status = 'Compte modifié. Rouvre le cours depuis Orbis.';
      return;
    }
    const saved = await createGameProgressService<Progress>(student,'dactylographie')
      .saveProgress(progress,1,{ label:'Dactylographie',completed:progress.completed.length,total:72 });
    status = saved.ok ? 'Progression enregistrée sur cet appareil.' : 'Sauvegarde indisponible.';
    if (account !== (getRemoteSession()?.userId ?? '')) return;
    const report = await recordCourseActivity({studentName:student,gameId:'dactylographie',
      activityId:r.mode+'-'+r.lesson,skillId:'clavier-'+r.lesson,questionCount:r.attempts,
      correctCount:r.attempts-r.errors,errorCount:r.errors,durationSeconds:r.seconds,
      hintsUsed:r.assisted ? 1 : 0,metadata:{...r}});
    if (report.ok && report.synced) status = 'Bilan transmis à Orbis.';
  }
</script>
<svelte:head>
  <title>Académie de dactylographie · Orbis</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Ubuntu:wght@400;500;700&display=swap" rel="stylesheet" />
</svelte:head>
<svelte:window on:blur={pause} />
<main class:large>
  <header>
    <a href={catalogHref(base,'jeux')} use:restoreCatalogReturn={base}>← Orbis</a>
    <span>QWERTZ · Suisse romande</span>
    <button aria-pressed={large} on:click={() => large = !large}>Texte {large ? 'standard' : 'agrandi'}</button>
  </header>
  {#if screen === 'loading'}
    <p>Chargement du parcours…</p>
    {:else if screen === 'map'}
    <section class="intro">
      <small>ÉDUCATION NUMÉRIQUE · {progress.completed.length} / 72</small>
      <h1>Académie de dactylographie</h1>
      <p>Pose tes index sur les reliefs de F et J. Garde les épaules détendues.</p>
      <div class="actions">
        <button class="primary" on:click={() => openLesson(open)}>Leçon {open} · {allLessons[open-1].title} →</button>
        <button on:click={() => launch(1,'repères')}>Me situer</button>
      </div>
    </section>
    <section class="course-browser">
      <div class="course-heading"><div><small>TON PARCOURS · 72 LEÇONS</small><h2>Choisis une étape</h2><p>Ouvre une étape pour découvrir ses leçons. Tu peux les commencer dans l’ordre que tu veux.</p></div></div>
      <div class="course-groups">
        {#each allZones as zone, zoneIndex}
          {@const group = allLessons.filter(l => l.zone === zoneIndex + 1)}
          <details class="course-group" open={zoneIndex === 0}>
            <summary><span class="group-number">{String(zoneIndex+1).padStart(2,'0')}</span><span class="group-title"><strong>{zone}</strong><small>{group.length} leçons · {group.filter(l => progress.completed.includes(l.id)).length} réussies</small></span><span class="group-toggle" aria-hidden="true">+</span></summary>
            <div class="lesson-grid">
              {#each group as card}
                <article class="lesson-feature">
                  <div class="lesson-art" aria-hidden="true"><div class="art-grid"></div><div class="art-label">CLAVIER<br/><b>QWERTZ CH</b></div>
                    <div class="art-keys">{#each [...card.focus.replace('\n','↵')].slice(0,5) as key,i}<span style={'--i:'+i}>{key.toUpperCase()}</span>{/each}</div>
                    <div class="art-sample"><span class="sample-label">APERÇU</span><span class="sample-window"><span class="sample-text" style={'--chars:'+Math.max(1,[...card.samples[0]].slice(0,24).length)}>{[...card.samples[0].replaceAll('\n',' ')].slice(0,24).join('')}</span></span></div>
                    <div class="art-caption">LEÇON {card.id}</div>
                  </div>
                  <div class="lesson-copy"><div class="lesson-meta"><span>LEÇON {String(card.id).padStart(2,'0')}</span><span class={'status status-'+lessonStatus(progress,card.id).level}>{lessonStatus(progress,card.id).symbol} {lessonStatus(progress,card.id).label}</span></div>
                    <h3>{card.title}</h3><p>{card.hint}</p>
                    <p class="card-goal">Objectif : 90 % de précision{card.id <= 60 ? ' · '+speedGoal(card.id)+' car./min' : ' · gestes justes'}</p>
                    <button class="primary" on:click={() => openLesson(card.id)}>{progress.completed.includes(card.id) ? 'Recommencer' : 'Commencer'} <span aria-hidden="true">→</span></button>
                    {#if card.id <= 60 && card.id % 4 === 0}<div class="card-extras"><button on:click={() => launch(card.id,'défi')}>Défi chrono</button>{#if lessons[card.id]?.zone !== card.zone}<button on:click={() => launch(card.id,'bilan')}>Bilan</button>{/if}</div>{/if}
                  </div>
                </article>
              {/each}
            </div>
          </details>
        {/each}
      </div>
    </section>
    <section class="final-card">
      <small>MISSION FINALE</small>
      <h2>Préparer un message pour un stage</h2>
      <p>Écris un message clair avec une salutation, une information, une question et une formule de politesse.</p>
      <button class="primary" on:click={() => {finalMessage='';screen='final';}}>Préparer mon message →</button>
    </section>
    {#if progress.history.length}
      <h2>Mes dernières séances</h2>
      {#each progress.history.slice(-5).reverse() as r}
        <p>{r.mode} {r.lesson} · {r.speed} car./min · {r.accuracy.toFixed(1)} % {r.assisted ? '· avec aide' : ''}</p>
      {/each}
    {/if}
  {:else if screen === 'special'}
    {#key id}
      <PratiqueClavier number={id} on:complete={finishSpecial} on:back={() => screen='map'}/>
    {/key}
  {:else if screen === 'final'}
    <section class="final-card">
      <small>MISSION FINALE · STAGE</small>
      <h1>Rédiger un message</h1>
      <p>Tu contactes une entreprise pour confirmer ton arrivée. Utilise un prénom fictif et indique un horaire.</p>
      <ul><li>Commence par une salutation.</li><li>Confirme le jour et l’heure de ton arrivée.</li><li>Pose une question sur le matériel à prendre.</li><li>Termine par une formule de politesse et ton prénom.</li></ul>
      <label for="final-message">Ton message</label>
      <textarea id="final-message" bind:value={finalText} rows="9" placeholder="Bonjour,"></textarea>
      <p aria-live="polite">{finalMessage}</p>
      <div class="actions"><button class="primary" on:click={saveFinal}>Vérifier mon message</button><button on:click={() => screen='map'}>Retour au parcours</button></div>
    </section>
  {:else if screen === 'play'}
    {#if !intro}<div class="metrics">
      <span>Temps <b>{Math.floor(elapsed/1000)} s{mode==='défi' ? ' / 30' : ''}</b></span>
      <span>Vitesse <b>{elapsed<1500 ? '…' : speed} car./min</b></span>
      <span>Précision <b>{accuracy.toFixed(0)} %</b></span>
      <span>Repère personnel <b>{goal ? goal+' car./min' : '—'}</b></span>
    </div>{/if}
    <section>
      {#if intro}<small>LEÇON {id} · AVANT DE TAPER</small>{:else}<small>{mode.toUpperCase()} · {step+1} / {lines.length} {mode === 'cours' ? '· '+stages[step] : ''}</small>{/if}
      <h1>{mode==='cours' ? lesson.title : mode==='repères' ? 'Prends tes repères' : mode==='défi' ? 'Garde le rythme' : 'Bilan de la zone '+lesson.zone}</h1>
      {#if mode === 'cours'}<p class="lesson-goal">Objectif des séries autonomes : 90 % de précision et {speedGoal(id)} caractères corrects/minute. Deux réussites à des dates différentes permettent de maîtriser cette leçon.</p>{/if}
      {#if paused}
        <p>Pause. Replace tes mains sur le clavier.</p>
        <button class="primary" on:click={() => { paused=false; void focus(); }}>Reprendre</button>
      {:else}
        {#if intro}
          <p>Pose tes index sur F et J. {lesson.hint}.</p>
          <label>Vitesse du geste <select bind:value={delay}>
            <option value={2800}>Très lente</option><option value={1800}>Lente</option><option value={1000}>Normale</option>
          </select></label>
          <div class="demo">
            {#each [gesture,example] as sample,n}
              <div><small>{n ? 'Exemple de la leçon' : 'Geste à observer'}</small>
                <div class="sample">{#each [...sample] as ch,k}<span class:cursor={demo===k+(n ? gesture.length : 0)}>{ch}</span>{/each}</div>
              </div>
            {/each}
          </div>
          <div class="feedback">{active===' ' ? 'Espace' : active.toUpperCase()} · {finger(baseKey(active)) || 'combinaison de touches'}</div>
        {:else}
        <p>{mode==='cours' ? lesson.hint+'.' : mode==='défi' ? 'Recopie les lignes pendant 30 secondes.' : 'Recopie la ligne. Corrige avec Retour arrière et valide avec Entrée.'}</p>
        <div class="copy" on:click={focus} role="presentation">
          <input class="typing-input" bind:this={input} aria-label="Tape le texte indiqué" autocapitalize="off" autocomplete="off" spellcheck="false" on:keydown={type} on:input={receive} on:compositionend={compositionEnd} />
          {#each [...line] as ch,i}<span class="letter" class:hit={typed[i]===ch} class:miss={(typed[i] && typed[i]!==ch) || !!wrongLetters[i]} class:cursor={i===typed.length}><span class="wrong" aria-label={wrongLetters[i] ? 'Tu as tapé '+wrongLetters[i] : undefined}>{wrongLetters[i] ?? ''}</span>{ch==='\n' ? '↵' : ch}</span>{/each}
        </div>
        <div class="feedback" aria-live="polite">
          {#if message}{message}
          {:else if !next}Entrée pour valider cette ligne.
          {:else if aid}{next===' ' ? 'Espace' : next.toUpperCase()} · {finger(next)}
          {:else}Les espaces sont affichés comme des blancs.{/if}
        </div>
        {/if}
        {#if showBoard}
          <div class="board">
            <p class="finger-legend"><span>● Auriculaire</span><span>● Annulaire</span><span>● Majeur</span><span>● Index</span><span>● Pouce</span></p>
            <svg viewBox={full ? '-6 -6 1142 376' : '-6 -6 762 376'} role="img" aria-label="Clavier suisse romand, touche {active} avec le doigt {finger(baseKey(active)) || 'combinaison de touches'}">
              <defs>
                <linearGradient id="palm" x2="0" y2="1">
                  <stop stop-color="#68b5be"/><stop offset="1" stop-color="#136488"/>
                </linearGradient>
              </defs>
              <rect x="-4" y="-4" width={full?1138:758} height="318" rx="11" fill="#afc3d0"/>
              {#each keys as key}
                {@const pressed = key.x < 750 && key.label===baseKey(active)}
                <g transform={'translate('+key.x+' '+key.y+')'}>
                  <rect x="2" y="3" width={key.w-4} height={key.h-4} rx="6" fill="#7894aa"/>
                  <rect class:active-key={pressed} x="2" y="1" width={key.w-4} height={key.h-6} rx="6" fill={pressed?fingerColor(finger(baseKey(active))):keyColor(key) || (key.w>50 || key.y===0?'#e2ecf3':'#fff')}/>
                  <text x={key.w/2} y={key.h/2+5} font-size={key.label.length>3?13:key.label.length>1?15:21}>{key.label.toUpperCase()}</text>
                  {#if key.shift}<text x="10" y="14" font-size="13">{key.shift}</text>{/if}
                  {#if key.alt}<text x={key.w-10} y="41" font-size="12">{key.alt}</text>{/if}
                  {#if 'fj'.includes(key.label)}<path d="M18 39h14" stroke="#123858" stroke-width="3"/>{/if}
                  {#if key.label==='⌫'}<text x="50" y="41" font-size="11">Backspace</text>{/if}
                </g>
              {/each}
              <g opacity="0.48" stroke="#0c526d" stroke-width="2.4" fill="url(#palm)">
                {#each $tips as tip,i}
                  {@const root = digits[i]?.root ?? {x:i===8?235:428,y:330}}
                  {@const dx = tip.x-root.x}
                  {@const dy = tip.y-root.y}
                  {@const length = Math.hypot(dx,dy)}
                  <g fill={fingerColor(digits[i]?.name ?? 'pouce')} transform={'translate('+root.x+' '+root.y+') rotate('+Math.atan2(dx,-dy)*180/Math.PI+')'}>
                    {#if i >= 8}
                      <path d={'M-19 6 Q-24 -9 -17 -23 Q-10 -37 -5 -49 Q0 '+(-length+9)+' 7 '+(-length-5)+' Q19 '+(-length-7)+' 20 '+(-length+5)+' Q17 -20 12 -8 Q20 -1 17 7Z'}/>
                      <path d={'M-15 -18 Q-4 -12 8 -18 M-7 '+(-length*.55)+' Q1 '+(-length*.49)+' 12 '+(-length*.57)} fill="none" stroke="#315a68" stroke-opacity=".55" stroke-width="2.2"/>
                    {:else}
                      <path d={'M-15 6 Q-18 -24 -12 '+(-length+9)+' Q-11 '+(-length-13)+' 0 '+(-length-13)+' Q11 '+(-length-13)+' 12 '+(-length+9)+' Q18 -24 15 6Z'}/>
                      <path d={'M-11 '+(-length*.34)+' Q0 '+(-length*.29)+' 11 '+(-length*.34)+' M-10 '+(-length*.66)+' Q0 '+(-length*.61)+' 10 '+(-length*.66)} fill="none" stroke="#315a68" stroke-opacity=".48" stroke-width="2"/>
                    {/if}
                    <ellipse cx="0" cy={-length-5} rx={i>=8?9:7} ry="9" fill="#f7fcfc" stroke-width="1.2"/>
                  </g>
                {/each}
                {#each [0,1] as side}
                  <g transform={side?'translate(680 0) scale(-1 1)':''}>
                    <path d="M116 289 Q114 270 135 268 Q185 247 250 265 Q266 268 264 288 L256 322 Q251 343 228 356 L225 369 H151 L148 350 Q120 333 116 289Z"/>
                  </g>
                {/each}
              </g>
              {#if active}
                {@const goalPoint = point(active)}
                <g transform={'translate('+goalPoint.x+' '+goalPoint.y+')'}>
                  {#key intro ? demo : typed.length}
                    <circle class="press" r="21" stroke="#0c465d" stroke-width="3" fill="#ffcf74"/>
                    <text y="7" font-size="21">{active===' '?'␣':active.toUpperCase()}</text>
                  {/key}
                </g>
              {/if}
            </svg>
            <button class="toggle" on:click={() => {full=!full;if(!intro) void focus();}}>{full?'Agrandir les lettres':'Afficher tout le clavier'}</button>
          </div>
        {/if}
        <div class="actions">
          {#if intro}
            <button class="primary" bind:this={begin} on:click={beginLesson}>Commencer l’exercice →</button>
            <button on:click={() => {if(!running && demo===sequence.length-1) demo=0; running=!running;}}>{running ? 'Pause' : 'Lecture'}</button>
            <button on:click={() => {running=false; demo=(demo+1)%sequence.length;}}>Pas à pas</button>
            <button on:click={() => {demo=0;running=true;}}>Revoir</button>
          {:else}
          <button on:click={pause}>Pause</button>
          {#if mode==='cours'}
            <button on:click={() => {showBoard=!showBoard;void focus();}}>{showBoard?'Masquer le clavier':'Voir le clavier'}</button>
            <button on:click={() => {aid=!aid;if(aid&&step>=6)assisted=true;void focus();}}>{aid?'Masquer les indications':'Afficher les indications'}</button>
          {/if}
          {#if !next}<button class="primary" on:click={advance}>Valider la ligne</button>{/if}
          {/if}
        </div>
      {/if}
    </section>
    <button on:click={() => screen='map'}>Quitter cette série</button>
  {:else}
    <section>
      <small>MON BILAN · {mode.toUpperCase()}</small>
      <h1>{result.speed} car./min · {result.accuracy.toFixed(1)} %</h1>
      <p>{result.errors} erreur(s) sur {result.attempts} essais en {result.seconds} secondes.</p>
      {#if prior && prior.assisted===result.assisted}
        <p>Au passage précédent, tu avais atteint {prior.speed} car./min avec {prior.accuracy.toFixed(1)} % de précision.</p>
      {/if}
      {#if mode==='repères'}
        <p>Point de départ conseillé · leçon {recommended}. Tu peux choisir librement ta leçon.</p>
      {:else if mode==='cours'}
        <p>{lessonStatus(progress,id).symbol} {lessonStatus(progress,id).label} · Objectif : 90 % de précision et {speedGoal(id)} car./min, sans indications pendant les quatre séries autonomes.</p>
        <p>{assisted ? 'Reprends les séries autonomes sans indications quand tu te sens prêt·e.' : result.accuracy < 90 ? 'Continue à ton rythme en visant 90 % de précision.' : result.speed < speedGoal(id) ? 'La précision est au rendez-vous. Continue à ton rythme pour gagner en vitesse.' : 'Objectif atteint pour cette séance. Reviens un autre jour pour consolider.'}</p>
        {#if weak}<p>À revoir · {weak===' ' ? 'espace' : weak.toUpperCase()} avec le {finger(weak)}.</p>{/if}
      {/if}
      <div class="actions">
        {#if id%4===0}
          {#if lessons[id]?.zone !== lesson.zone}<button on:click={() => launch(id,'bilan')}>Bilan de zone</button>{/if}
          <button on:click={() => launch(id,'défi')}>Défi · 30 s</button>
        {/if}
        {#if id<60 && mode!=='repères'}
          <button class="primary" on:click={() => launch(id+1)}>Leçon suivante →</button>
        {/if}
        <button on:click={() => launch(id,mode)}>Recommencer</button>
        <button on:click={() => screen='map'}>Mon parcours</button>
      </div>
    </section>
  {/if}
  <footer>{student} {status}</footer>
</main>
<style>
  :global(body){background:#f3f6f7}
  main{--ink:#192b3b;--muted:#657888;--line:#dce4e9;--accent:#146b65;--soft:#eaf3f1;color:var(--ink);font-family:Ubuntu,system-ui,sans-serif;max-width:1240px}
  header{padding:.55rem .85rem;border:1px solid var(--line);border-radius:14px;background:#fff}
  .course-browser{background:#fff!important;border-color:#cbdedc!important}
  .course-heading h2{margin:.25rem 0;font-size:clamp(1.4rem,2vw,1.8rem)}
  .course-heading p{margin:.25rem 0 1.5rem;color:var(--muted)}
  .course-groups{display:grid;gap:.7rem}
  .course-group{border:1px solid #cce1df;border-radius:14px;background:#fff;overflow:hidden}
  .course-group summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:1rem;padding:1rem 1.2rem;color:#123f43}
  .course-group summary::-webkit-details-marker{display:none}
  .course-group summary:hover{background:#edf8f7}
  .group-number{display:grid;place-items:center;min-width:42px;height:42px;background:#def1ef;border-radius:10px;color:#076b69;font-weight:750}
  .group-title{display:grid;gap:.1rem;flex:1}.group-title strong{font-size:1.05rem}.group-title small{font-size:.78rem;color:#526f70;font-weight:500}
  .group-toggle{font-size:1.5rem;color:#16716d}.course-group[open] .group-toggle{transform:rotate(45deg)}
  .lesson-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;padding:0 1rem 1rem}
  .lesson-feature{display:grid;grid-template-columns:43% 57%;min-height:225px;border:1px solid #d4e4e2;border-radius:14px;overflow:hidden;background:#fff;box-shadow:0 4px 14px #123b3a0a}
  .lesson-art{position:relative;min-height:225px;overflow:hidden;background:#e2f2f0}
  .art-grid{position:absolute;inset:0;background-image:linear-gradient(#ffffff80 1px,transparent 1px),linear-gradient(90deg,#ffffff80 1px,transparent 1px);background-size:32px 32px;mask-image:linear-gradient(135deg,#0009,transparent 78%)}
  .art-label{position:absolute;top:16px;left:16px;color:#507376;font-size:.62rem;line-height:1.2;letter-spacing:.1em}.art-label b{font-size:.76rem;color:#164d4e}
  .art-keys{position:absolute;left:50%;top:42%;display:flex;gap:.35rem;transform:translate(-50%,-50%) rotate(-8deg)}
  .art-keys span{display:grid;place-items:center;width:clamp(27px,3vw,40px);aspect-ratio:1;border:1px solid #c5dfdc;border-radius:8px;background:#fff;color:#174d50;font-weight:750;font-size:1rem;box-shadow:0 4px 0 #b5d6d2;animation:key-float 3.6s ease-in-out infinite;animation-delay:calc(var(--i)*90ms)}
  @keyframes key-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
  .art-sample{position:absolute;left:16px;right:12px;bottom:42px;min-width:0}.sample-label{display:block;color:#527676;font-size:.55rem;font-weight:750;letter-spacing:.1em}.sample-window{display:block;overflow:hidden;white-space:nowrap;color:#186762;font:600 .76rem/1.6 ui-monospace,monospace}.sample-text{display:inline-block;overflow:hidden;vertical-align:bottom;white-space:nowrap;border-right:2px solid #18847c;max-width:100%;animation:sample-type 6s steps(var(--chars),end) infinite}
  @keyframes sample-type{0%,8%{width:0}65%,85%{width:calc(var(--chars) * 1ch)}100%{width:0}}
  .art-caption{position:absolute;bottom:12px;left:16px;font-size:.6rem;font-weight:750;letter-spacing:.1em;color:#527676}
  .lesson-copy{display:flex;flex-direction:column;align-items:flex-start;padding:1.1rem}
  .lesson-meta{display:flex;justify-content:space-between;gap:.5rem;width:100%;font-size:.62rem;letter-spacing:.05em;color:#527676;font-weight:750}
  .status{border-radius:999px;padding:.18rem .45rem;white-space:nowrap;letter-spacing:0;font-size:.7rem}
  .status-new{background:#edf1f2;color:#3f575b}.status-learning{background:#fff2d7;color:#79500a}.status-achieved{background:#dff3eb;color:#155b43}.status-solid{background:#dbf0f3;color:#145468}.status-legacy{background:#e8edf9;color:#344e82}
  .lesson-copy p.card-goal{color:#285e5c;font-size:.76rem;margin:.1rem 0 .75rem;font-weight:650}.lesson-goal{padding:.7rem 1rem;border-left:3px solid #188079;background:#edf8f6;border-radius:4px;font-size:.9em}
  .lesson-copy h3{font-size:1.1rem;line-height:1.25;margin:.8rem 0 .45rem;color:#143d40}
  .lesson-copy p{color:var(--muted);line-height:1.4;font-size:.87rem;margin:0 0 1rem}.lesson-copy>.primary{margin-top:auto;min-height:40px;font-size:.86rem}
  .card-extras{display:flex;gap:.4rem;flex-wrap:wrap;margin-top:.5rem}.card-extras button{font-size:.72rem;min-height:34px;padding:.3rem .5rem}
  .final-card{margin-top:2rem;background:#e9f7f5}
  .final-card textarea{display:block;width:100%;box-sizing:border-box;padding:1rem;border:2px solid #8ba8b5;border-radius:12px;font:inherit;line-height:1.6}
  .final-card label{display:block;font-weight:700}

  .demo{display:flex;flex-wrap:wrap;gap:1rem;background:#edf6f6;padding:1rem;border-radius:14px}
  .demo>div{flex:1 1 190px}
  .sample{font:600 1.3em/1.7 monospace;letter-spacing:.06em;overflow-wrap:anywhere;white-space:pre-wrap}
  .demo span{padding:.08em}

  main{max-width:1190px;margin:auto;padding:1rem clamp(12px,3vw,36px) 4rem;color:#18324c;font:1.05rem/1.6 Ubuntu,system-ui,sans-serif}
  main.large{font-size:1.3rem;letter-spacing:.035em}
  header,.actions,.metrics{display:flex;align-items:center;gap:.65rem;flex-wrap:wrap}
  header,.metrics{justify-content:space-between;margin-bottom:1.25rem}
  header span,footer{color:#45607a;font-size:.9em}
  section,.metrics{border:1px solid var(--line);background:white;border-radius:20px;overflow:hidden}
  section{padding:clamp(16px,3vw,32px);margin-bottom:1rem}
  .intro{background:#e9f6f4;border-color:#bfdfda}
  small,a{font-weight:750;color:#086663}
  h1,h2{line-height:1.25;margin:.55em 0;font-weight:750;letter-spacing:-.025em}
  h1{font-size:clamp(1.45em,3vw,2em)}
  h2{font-size:1.25em;margin-top:1.6em}
  button,a{font:inherit;font-weight:650;cursor:pointer}
  button{padding:.6em 1em;background:white;border:1px solid #a8bfce;color:inherit;border-radius:12px;min-height:46px}
  button:disabled{cursor:default;background:#f3f6f8;color:#5c6d7e}
  .primary{background:#096862;color:white;border-color:#096862}
  button:hover:enabled{background:#17456b;color:white}
  :focus-visible,.copy:focus{outline:3px solid #2466c7;outline-offset:3px}
  .actions,footer{margin-top:1rem}
  .metrics{padding:.8em 1.3em;font-variant-numeric:tabular-nums}
  .metrics b{display:block;font-size:1.15em}
  .typing-input{position:absolute;width:1px;height:1px;padding:0;margin:0;border:0;clip-path:inset(50%);overflow:hidden;white-space:nowrap}.copy:focus-within{outline:3px solid #2466c7;outline-offset:3px}
  .copy{font:600 1.8em/1.8 ui-monospace,monospace;letter-spacing:.09em;overflow-wrap:anywhere;white-space:pre-wrap;background:#f3f7fa;border-radius:12px;padding:.55em;margin-top:.6em}
  .letter{display:inline-block;position:relative;min-width:.7em;text-align:center}
  .wrong{position:absolute;bottom:100%;left:50%;width:max-content;max-width:1.5em;transform:translateX(-50%);font-size:.82em;font-weight:800;color:#b4232d;line-height:1.05;white-space:nowrap}
  .hit{color:#137062;background:#dbf3ed}
  .miss{color:#972b25;text-decoration:underline wavy}
  .cursor{background:#1e4780;color:white;border-bottom:4px solid #e2a63e}
  .feedback{min-height:2em;margin-top:1em;font-weight:650}
  .board{text-align:right}
  .finger-legend{display:flex;justify-content:center;gap:1em;flex-wrap:wrap;text-align:left;font-size:.85em}
  .finger-legend span:nth-child(1){color:#88405e}.finger-legend span:nth-child(2){color:#614989}
  .finger-legend span:nth-child(3){color:#275b85}.finger-legend span:nth-child(4){color:#226a50}
  .finger-legend span:nth-child(5){color:#855b1e}
  svg{display:block;width:100%;overflow:hidden}
  svg text{text-anchor:middle;font-family:system-ui,sans-serif;fill:#112f49;font-weight:650}
  .toggle,select{font:inherit;font-size:.91em;padding:.35em .75em;border:1px solid #94b3c4;background:white;border-radius:9px;color:inherit}
  select{margin-bottom:.7em}
  .press{transform-box:fill-box;transform-origin:center;animation:tap .2s both}
  .active-key{stroke:#173d55;stroke-width:3;animation:key-down .2s ease-out both}
  @keyframes key-down{0%{filter:brightness(1);transform:translateY(0)}45%{filter:brightness(1.1);transform:translateY(2px)}100%{filter:brightness(1);transform:translateY(0)}}
  @keyframes tap{0%{scale:.88;opacity:.5}45%{scale:1.13}100%{scale:1;opacity:.95}}
  @media(prefers-reduced-motion:reduce){.press,.active-key,.art-keys span,.sample-text{animation:none}.sample-text{width:auto}button{transition:none}}
  @media(max-width:760px){.lesson-grid{grid-template-columns:1fr}.lesson-feature{grid-template-columns:40% 60%}}
  @media(max-width:420px){.lesson-feature{grid-template-columns:1fr}.lesson-art{min-height:190px}}
  @media(max-width:600px){header span{display:none}.metrics span{width:45%}}
</style>
