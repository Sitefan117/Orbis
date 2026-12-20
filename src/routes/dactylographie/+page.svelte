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
  import { finger, fresh, series, target, priority, type Mode, type Stats,
    type Progress, type Result } from '$lib/games/dactylographie/engine';

  let progress = fresh(), student = '', account = '', status = '';
  import { keys, digits, point, pose, fingerColor, keyColor, baseKey } from '$lib/games/dactylographie/board';
  import { tweened } from 'svelte/motion';
  const tips = tweened(pose(''));
  let full = true, reduced = false, delay = 1800;
  let release: ReturnType<typeof setTimeout>;
  function demonstrate(key:string, frame:number, playing:boolean, theory:boolean, slowMotion:boolean, pace:number) {
    clearTimeout(release);
    void tips.set(pose(key), {duration: slowMotion ? 0 : theory ? 500 : 95});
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
  $: gesture = paths[id-1] ?? lesson.focus;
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
  let aid = true, assisted = false, paused = false, message = '', goal = 0, large = false;
  let stats: Stats = {}, result: Result, area: HTMLDivElement, canSave = false;
  let correct = 0;
  let wrongLetters: Record<number,string> = {};
  let composed = false;
  let input: HTMLInputElement;
  let recommended = 1, prior: Result | undefined;
  const zones = ['Les repères', 'La rangée centrale', 'Vers le haut', 'Vers le bas', 'Les enchaînements', 'Les accents', 'Les majuscules', 'La ponctuation', 'Les chiffres et symboles', 'La vitesse', 'L’endurance', 'Les situations réelles'];
  const stages = ['Réactivation','Démonstration','Première série','Deuxième série'];
  $: lesson = lessons[id-1];
  $: line = lines[step] ?? '';
  $: next = line[typed.length] ?? '';
  $: correct = [...typed].filter((ch,i) => ch === line[i]).length;
  $: speed = elapsed > 0 ? Math.round((retained+correct)*60000/elapsed) : 0;
  $: accuracy = attempts ? (attempts-errors)*100/attempts : 100;
  $: weak = priority(progress.stats, lessons.slice(0,id).flatMap(l => l.samples));
  $: open = lessons.slice(0,60).find(l => !progress.completed.includes(l.id))?.id ?? 60;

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
    return () => window.clearInterval(timer);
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
    if (mode === 'cours' && step === 2) {
      // Seules les deux séries autonomes servent au bilan.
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
      if (mode === 'cours') {
        message = 'Réessaie avec ' + (next === ' ' ? 'la barre d’espace' : 'la touche ' + next.toUpperCase()) + '.';
        return;
      }
    }
    message = '';
    if (next === ch) { delete wrongLetters[typed.length]; wrongLetters = {...wrongLetters}; }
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
    const score = attempts ? (attempts-errors)*100/attempts : 0;
    const seconds = Math.max(1,elapsed/1000);
    result = { mode,lesson:id,attempts,errors,accuracy:score,assisted,
      seconds:Math.round(seconds), speed:Math.round((retained+([...typed].filter((ch,i)=>ch===line[i]).length))*60/seconds) };
    const pass = mode === 'cours' && score >= 90 && attempts >= 30 && !assisted;
    if (pass && !progress.completed.includes(id)) progress.completed.push(id);
    if (mode === 'cours') {
      for (const [key,s] of Object.entries(stats)) {
        const old = progress.stats[key] ?? { attempts:0,errors:0,sessions:0 };
        progress.stats[key] = { attempts:old.attempts+s.attempts,errors:old.errors+s.errors,sessions:old.sessions+1 };
      }
    }
    recommended = (stats.f?.errors || stats.j?.errors || score < 85) ? 1 : score >= 95 ? 9 : 5;
    progress = {...progress,visits:progress.visits+1,history:[...progress.history,result].slice(-100)};
    if (canSave) void persist(result);
  }
  let finalText = '', finalMessage = '';
  function finishSpecial(event: CustomEvent<{number:number; errors:number; attempts:number}>) {
    const {number, errors, attempts} = event.detail;
    if (!progress.completed.includes(number)) progress.completed.push(number);
    progress = {...progress, completed:[...progress.completed]};
    const outcome:Result = {lesson:number,mode:'cours',accuracy:attempts ? (attempts-errors)*100/attempts : 0,
      speed:0,seconds:0,attempts,errors,assisted:false};
    progress.history = [...progress.history,outcome].slice(-100);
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
<svelte:head><title>Académie de dactylographie · Orbis</title></svelte:head>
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
        <button class="primary" on:click={() => launch(open)}>Leçon {open} · {lessons[open-1].title} →</button>
        <button on:click={() => launch(1,'repères')}>Me situer</button>
      </div>
    </section>
    {#each zones as zone, index}
      <h2>{index+1} · {zone}</h2>
      <div class="list">
        {#each lessons.slice(0,60).filter(l=>l.zone===index+1) as l}
          <button class="row" on:click={() => launch(l.id)}>
            <b>{String(l.id).padStart(2,'0')}</b><span>{l.title}</span>
            <strong>{progress.completed.includes(l.id) ? '✓ Réussi' : 'Commencer →'}</strong>
          </button>
        {/each}
      </div>
      {#each lessons.filter(l => l.zone === index+1 && l.id % 4 === 0).map(l=>l.id) as end}
        <div class="actions">
          <button on:click={() => launch(end,'défi')}>Défi {end} · 30 s</button>
          {#if lessons[end]?.zone !== index+1}<button on:click={() => launch(end,'bilan')}>Bilan de zone</button>{/if}
        </div>
      {/each}
    {/each}
    <section class="extension">
      <small>LA SUITE DU PARCOURS</small>
      <h2>Utiliser tout son clavier</h2>
      <p>Explore le pavé numérique, navigue dans un texte et découvre les raccourcis utiles.</p>
      {#each [[61,'Pavé numérique'],[65,'Navigation et correction'],[69,'Raccourcis Windows']] as group}
        <h3>{group[1]}</h3>
        <div class="list">
          {#each Array.from({length:4},(_,i)=>Number(group[0])+i) as n}
            <button class="row" on:click={() => {id=n;screen='special';}}>
              <b>{n}</b><span>{['Découvrir le pavé','Rangée supérieure','Rangée inférieure','Opérations','Se déplacer','Début et fin','Effacer et corriger','Sélectionner','Tout sélectionner','Copier et coller','Couper et coller','Annuler et enregistrer'][n-61]}</span>
              <strong>{progress.completed.includes(n) ? '✓ Réussi' : 'Commencer →'}</strong>
            </button>
          {/each}
        </div>
      {/each}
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
      <span>Objectif <b>{goal ? goal+' car./min' : '90 %'}</b></span>
    </div>{/if}
    <section>
      {#if intro}<small>LEÇON {id} · AVANT DE TAPER</small>{:else}<small>{mode.toUpperCase()} · {step+1} / {lines.length} {mode === 'cours' ? '· '+stages[step] : ''}</small>{/if}
      <h1>{mode==='cours' ? lesson.title : mode==='repères' ? 'Prends tes repères' : mode==='défi' ? 'Garde le rythme' : 'Bilan de la zone '+lesson.zone}</h1>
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
                <div class="sample">{#each [...sample] as ch,k}<span class:cursor={demo===k+(n ? gesture.length : 0)}>{ch===' ' ? '␣' : ch}</span>{/each}</div>
              </div>
            {/each}
          </div>
          <div class="feedback">{active===' ' ? 'Espace' : active.toUpperCase()} · {finger(baseKey(active)) || 'combinaison de touches'}</div>
        {:else}
        <p>{mode==='cours' ? lesson.hint+'.' : mode==='défi' ? 'Recopie les lignes pendant 30 secondes.' : 'Recopie la ligne. Corrige avec Retour arrière et valide avec Entrée.'}</p>
        <div class="copy" on:click={focus} role="presentation">
          <input class="typing-input" bind:this={input} aria-label="Tape le texte indiqué" autocapitalize="off" autocomplete="off" spellcheck="false" on:keydown={type} on:input={receive} on:compositionend={compositionEnd} />
          {#each [...line] as ch,i}<span class="letter" class:hit={typed[i]===ch} class:miss={(typed[i] && typed[i]!==ch) || !!wrongLetters[i]} class:cursor={i===typed.length}><span class="wrong" aria-label={wrongLetters[i] ? 'Tu as tapé '+wrongLetters[i] : undefined}>{wrongLetters[i] === ' ' ? '␣' : (wrongLetters[i] ?? '')}</span>{ch===' ' ? '␣' : ch==='\n' ? '↵' : ch}</span>{/each}
        </div>
        <div class="feedback" aria-live="polite">
          {#if message}{message}
          {:else if !next}Entrée pour valider cette ligne.
          {:else if aid}{next===' ' ? 'Espace' : next.toUpperCase()} · {finger(next)}
          {:else}␣ indique un espace.{/if}
        </div>
        {/if}
        {#if aid}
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
                  <rect x="2" y="1" width={key.w-4} height={key.h-6} rx="6" fill={pressed?'#ffca62':keyColor(key) || (key.w>50 || key.y===0?'#e2ecf3':'#fff')}/>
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
                    <path d={'M-17 6 Q-19 -24 -14 '+(-length+9)+' Q-13 '+(-length-13)+' 0 '+(-length-13)+' Q13 '+(-length-13)+' 14 '+(-length+9)+' Q19 -24 17 6Z'}/>
                    <rect x="-8" y={-length-6} width="16" height="18" rx="6" fill="#ecfbff" stroke-width="1"/>
                    <path d={'M-8 '+(-length*.52)+' q8 4 16 0'} fill="none"/>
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
            <button on:click={() => {aid=!aid; if (aid && step>=2) assisted=true; void focus();}}>{aid?'Masquer le clavier':'Voir le clavier'}</button>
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
        <p>{assisted ? 'Reprends les deux dernières séries sans aide.' : result.accuracy < 90 ? 'Reprends la leçon en visant 90 % de précision.' : 'Leçon réussie. Tu peux continuer.'}</p>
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
  .extension,.final-card{margin-top:2rem;background:#f2faf8}
  .final-card textarea{display:block;width:100%;box-sizing:border-box;padding:1rem;border:2px solid #8ba8b5;border-radius:12px;font:inherit;line-height:1.6}
  .final-card label{display:block;font-weight:700}

  .demo{display:flex;flex-wrap:wrap;gap:1rem;background:#edf6f6;padding:1rem;border-radius:14px}
  .demo>div{flex:1 1 190px}
  .sample{font:600 1.3em/1.7 monospace;letter-spacing:.06em;overflow-wrap:anywhere}
  .demo span{padding:.08em}

  main{max-width:1190px;margin:auto;padding:1rem clamp(12px,3vw,36px) 4rem;color:#18324c;font:1.05rem/1.6 system-ui,sans-serif}
  main.large{font-size:1.3rem;letter-spacing:.035em}
  header,.actions,.metrics,.row{display:flex;align-items:center;gap:.65rem;flex-wrap:wrap}
  header,.metrics{justify-content:space-between;margin-bottom:1.25rem}
  header span,footer{color:#45607a;font-size:.9em}
  section,.list,.metrics{border:1px solid #cad9e3;background:white;border-radius:20px;overflow:hidden}
  section{padding:clamp(16px,3vw,32px);margin-bottom:1rem}
  .intro{background:#e9f6f4;border-color:#bfdfda}
  small,.row b,.row strong,a{font-weight:750;color:#086663}
  h1,h2{line-height:1.25;margin:.55em 0;font-weight:750;letter-spacing:-.025em}
  h1{font-size:clamp(1.45em,3vw,2em)}
  h2{font-size:1.25em;margin-top:1.6em}
  button,a{font:inherit;font-weight:650;cursor:pointer}
  button{padding:.6em 1em;background:white;border:1px solid #a8bfce;color:inherit;border-radius:12px;min-height:46px}
  button:disabled{cursor:default;background:#f3f6f8;color:#5c6d7e}
  button:disabled strong,button:disabled b{color:inherit}
  .primary{background:#096862;color:white;border-color:#096862}
  button:hover:enabled{background:#17456b;color:white}
  button:hover:enabled :is(b,strong){color:white}
  :focus-visible,.copy:focus{outline:3px solid #2466c7;outline-offset:3px}
  .row{width:100%;text-align:left;border:0;border-bottom:1px solid #dde6ed;border-radius:0;gap:1em}
  .row span{flex:1}
  .row strong{font-size:.85em}
  .actions,footer{margin-top:1rem}
  .metrics{padding:.8em 1.3em;font-variant-numeric:tabular-nums}
  .metrics b{display:block;font-size:1.15em}
  .typing-input{position:absolute;width:1px;height:1px;padding:0;margin:0;border:0;clip-path:inset(50%);overflow:hidden;white-space:nowrap}.copy:focus-within{outline:3px solid #2466c7;outline-offset:3px}
  .copy{font:600 1.8em/1.8 ui-monospace,monospace;letter-spacing:.09em;overflow-wrap:anywhere;background:#f3f7fa;border-radius:12px;padding:.55em;margin-top:.6em}
  .letter{display:inline-block;position:relative;min-width:.7em;text-align:center}
  .wrong{position:absolute;bottom:75%;left:0;width:100%;font-size:.48em;color:#9b2930;line-height:1.1}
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
  .press{transform-box:fill-box;transform-origin:center;animation:tap .4s .45s both}
  @keyframes tap{0%{scale:.75;opacity:0}65%{scale:1.05}100%{scale:1;opacity:.95}}
  @media(prefers-reduced-motion:reduce){.press{animation:none}}
  @media(max-width:600px){header span{display:none}.row strong{flex-basis:100%;padding-left:2.7em}.metrics span{width:45%}}
</style>
