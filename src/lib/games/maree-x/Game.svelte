<script lang="ts">
  import { onMount } from 'svelte';
  import { base } from '$app/paths';
  import { catalogReturnHref } from '$lib/orbis/navigation';
  import { getStudentName } from '$lib/orbis/identity/local-student';
  import { createGameProgressService } from '$lib/orbis/persistence/game-services';
  import { recordGameActivity } from '$lib/orbis/tracking/client';
  import type { ResponseDetail } from '$lib/orbis/results/contract';
  import ObjectIcon from './CargoIcon.svelte';
  import { stages, mission, transform, equationText, term, numberText, isCorrect, ActiveClock, type Equation, type Phase } from './curriculum';

  type Save = { stage:number; phase:Phase; round:number; done:number[]; phaseWins:number; pieces:string[]; amount:number; equation:Equation|null; steps:string[]; attempts:ResponseDetail[]; hints:number; resource:number; session:string; position:number; success:boolean; published:number; totalSeconds:number };
  let stage=0, phase:Phase='guide', round=0, done:number[]=[], phaseWins=0;
  let pieces:string[]=[], amount=0, equation:Equation|null=null, steps:string[]=[], attempts:ResponseDetail[]=[], hints=0, resource=3;
  let session='', student='', position=20, jump=0, velocity=0, direction=1, moving=false, success=false, published=0, totalSeconds=0;
  let ready=false, map=false, showHint=false, showDemo=false, notice='', saveStatus='', carrying='', delivery=false, showLog=false;
  let winching=false;
  let demonstration=0, foam=false, optionalTimer=false, elapsed=0, reduced=false;
  let operation:'add'|'x'|'divide'|'multiply'='add', operand=-1;
  let clock:ActiveClock, raf=0, walkTarget:number|null=null, clockInterval:ReturnType<typeof setInterval>;
  let service:ReturnType<typeof createGameProgressService<Save>>;
  let scene:HTMLDivElement;
  const keys=new Set<string>();
  $: current=mission(stage,phase,round);
  $: floatingTokens=(current.options||current.tokens||[]).slice(0,3);
  $: phaseLabel=phase==='guide'?'Avec le guide':phase==='practice'?'À toi de manœuvrer':'En autonomie';
  $: response=current.kind==='balance' && equation ? equationText(equation) : current.kind==='number' ? String(amount) : pieces.join(' ');
  $: required=phase==='guide'?1:stage===15?6:3;
  $: hintText=current.kind==='balance' && equation ? Math.abs(equation.c)>1e-8 ? 'Retire d’abord les x du côté droit, avec le même geste à gauche.' : Math.abs(equation.b)>1e-8 ? 'Quel nombre ajouté aux deux côtés annulerait l’ajout près de x ?' : 'Le coefficient multiplie x. Quelle opération permet de retrouver un seul x ?' : current.hint;

  function state():Save { return {stage,phase,round,done,phaseWins,pieces,amount,equation,steps,attempts,hints,resource,session,position,success,published,totalSeconds}; }
  function save() {
    if(!ready)return;
    void service.saveProgress(state(),1,{label:`${stages[stage][0]} · ${phaseLabel}`,completed:done.length,total:16}).then(result=>{
      saveStatus=result.ok?'Sauvegardé sur cet appareil':'Sauvegarde impossible sur cet appareil';
    });
  }
  function flush() {
    if(!ready || attempts.length<=published)return;
    const details=attempts.slice(published);
    // Queue synchronously before the first network await. Includes failed, abandoned questions.
    const pending=recordGameActivity({studentName:student,gameId:'maree_x',activityId:`${stages[stage][0]} · ${phaseLabel}`,skillId:`algebra-stage-${stage}`,correctCount:success?1:0,questionCount:1,errorCount:details.filter(d=>!d.correct).length,hintsUsed:hints,durationSeconds:Math.round(details.reduce((s,d)=>s+(d.attemptDurationSeconds??0),0)),responseDetails:details,sessionId:session,metadata:{stage,phase,questionId:current.id,roomValidated:done.includes(stage)||(phase==='solo'&&success&&hints===0&&phaseWins+1>=required),operations:steps}});
    published=attempts.length; save();
    void pending.then(result=>{ if(result.ok && result.synced)saveStatus='Bilan synchronisé avec Orbis'; else if(!result.ok)saveStatus='Bilan à conserver sur cet appareil'; });
  }
  function fresh() {
    pieces=[];amount=0;const nextMission=mission(stage,phase,round);equation=nextMission.equation?{...nextMission.equation}:null;steps=[];attempts=[];hints=0;showHint=false;showDemo=false;success=false;published=0;totalSeconds=0;notice='';carrying='';delivery=false;walkTarget=null;
    clock=new ActiveClock(performance.now());session=crypto.randomUUID();elapsed=0;save();
  }
  function goStage(value:number) { flush();stage=value;phase=stage===15?'solo':'guide';round=0;phaseWins=0;map=false; fresh();requestAnimationFrame(()=>window.scrollTo({top:0,behavior:reduced?'auto':'smooth'})); }
  function next() {
    if(!success)return;flush();
    if(phase!=='solo'||hints===0)phaseWins++;
    if(phaseWins>=required) {
      phaseWins=0;
      if(phase==='guide')phase='practice';
      else if(phase==='practice')phase='solo';
      else { if(!done.includes(stage))done=[...done,stage];resource=3;map=true;save();return; }
    }
    round++;fresh();
  }
  function pick(piece:string) { if(success||delivery)return;carrying=piece;notice='Cargaison prête. Rejoins le treuil à droite ou touche « Livrer ».';save(); }
  function drop() {
    if(!carrying)return;
    if(current.kind==='compare')pieces=[carrying];else pieces=[...pieces,carrying];
    carrying='';save();
  }
  function deliver() {
    if(success||delivery)return;
    if(current.kind!=='balance'&&current.kind!=='number'&&!carrying&&pieces.length===0){notice='Prends une pièce dans la réserve.';return;}
    delivery=true;walkTarget=77;
  }
  function validate() {
    if(success)return;
    drop();
    const answer=current.kind==='balance'&&equation ? equationText(equation) : current.kind==='number'?String(amount):pieces.join(' ');
    const correct=isCorrect(current,answer,equation??undefined);
    const seconds=clock.take(performance.now());totalSeconds+=seconds;
    attempts=[...attempts,{questionIndex:0,questionId:current.id,skillId:`algebra-stage-${stage}`,category:phaseLabel,prompt:[...current.lines,current.meaning,current.display??'',current.instruction].filter(Boolean).join('\n'),response:answer||'(aucune cargaison)',expected:current.expected,correct,attempts:attempts.length+1,hintsUsed:hints,attemptDurationSeconds:Number(seconds.toFixed(3)),durationSeconds:Number(seconds.toFixed(3))}];
    if(correct){success=true;notice=phase==='solo'&&hints>0?'Bien résolu avec aide. Une nouvelle mission sans aide sera nécessaire.':'Cargaison validée !';flush();}
    else{resource=Math.max(0,resource-1);foam=true;setTimeout(()=>foam=false,1800);notice='Plouf ! La bouée récupère la cargaison. Compare les données puis réessaie.';if(resource===0){resource=3;notice='Le crabe a mangé les biscuits de réserve… il t’en rapporte trois. Tu peux continuer !';}}
    delivery=false;flush();save();
  }
  function apply() {
    if(!equation||success)return;
    if(!Number.isFinite(operand)||operand===0){notice='Utilise un nombre non nul pour une multiplication ou un partage.';return;}
    const old=equationText(equation);const e=transform(equation,operation,operand);
    if(Object.values(e).some(v=>!Number.isFinite(v)||Math.abs(v)>9999)){notice='Ce réglage est trop grand. Reviens à une opération simple.';return;}
    equation=e;winching=true;setTimeout(()=>winching=false,900);const symbol=operation==='add'?(operand<0?'−':'+'):operation==='x'?(operand<0?'−':'+'):operation==='divide'?'÷':'·';
    steps=[...steps,`${old} → ${equationText(equation)} (${symbol} ${numberText(Math.abs(operand))}${operation==='x'?'x':''} des deux côtés)`];
    if(steps.length>40)steps=steps.slice(-40);notice='Même geste des deux côtés. L’égalité est conservée.';save();
  }
  function hint() { if(success)return;showHint=!showHint;if(showHint){hints++;save();} }
  function demo() {showDemo=!showDemo;if(showDemo){hints++;demonstration=0;save();}}
  function interact() { if(map||showDemo)return;if(Math.abs(position-77)<13){if(carrying)drop();else validate();}else if(Math.abs(position-12)<13){demo();}else{notice='Va au treuil, à droite, avec ta cargaison.';} }
  function keydown(event:KeyboardEvent) {
    if((event.target as HTMLElement)?.closest('input,select,textarea,[contenteditable]'))return;
    if(event.key===' '&&(event.target as HTMLElement)?.closest('button,a'))return;
    if(['ArrowLeft','ArrowRight','ArrowUp',' ','e','E'].includes(event.key))event.preventDefault();
    keys.add(event.key);
    if((event.key===' '||event.key==='ArrowUp')&&jump===0&&!map){velocity=290;}
    if((event.key==='e'||event.key==='E')&&!event.repeat)interact();
  }
  function moveTo(event:MouseEvent) { if((event.target as HTMLElement).closest('button,a,input,select,.manifest'))return;const r=scene.getBoundingClientRect();walkTarget=Math.max(8,Math.min(89,(event.clientX-r.left)/r.width*100)); }
  function pause() {if(!clock)return;clock.visible(!document.hidden&&!map&&!showDemo&&!showLog&&!success,performance.now());if(document.hidden){keys.clear();save();}}
  function leave() {flush();save();}
  function resetBoard() {if(success)return;equation=current.equation?{...current.equation}:null;pieces=[];steps=[];carrying='';amount=0;save();}
  onMount(()=>{
    student=getStudentName();service=createGameProgressService<Save>(student,'maree_x');reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled=false;
    void service.loadProgress().then(result=>{
      if(cancelled)return;
      if(result.ok&&result.value?.state){const s=result.value.state;
        if(Number.isInteger(s.stage)&&s.stage>=0&&s.stage<16&&['guide','practice','solo'].includes(s.phase)&&Number.isInteger(s.round)&&s.round>=0){
          stage=s.stage;phase=s.phase;round=s.round;done=(s.done||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<16);phaseWins=s.phaseWins||0;pieces=s.pieces||[];amount=s.amount||0;equation=s.equation;steps=s.steps||[];attempts=s.attempts||[];hints=s.hints||0;resource=s.resource??3;session=s.session;position=s.position||20;success=Boolean(s.success);published=s.published||0;totalSeconds=s.totalSeconds||0;if(success)notice='Cargaison validée !';
        }
      } else if(!result.ok)saveStatus=result.message||'La sauvegarde distante est indisponible.';
      ready=true;clock=new ActiveClock(performance.now());if(!session)fresh();
    });
    let last=performance.now(),saveMovement=0;
    const frame=(now:number)=>{
      const dt=Math.min(.04,(now-last)/1000);last=now;
      if(ready&&!map&&!showDemo&&!document.hidden){
        let step=keys.has('ArrowRight')?1:keys.has('ArrowLeft')?-1:0;
        if(walkTarget!==null){if(Math.abs(walkTarget-position)<.65){walkTarget=null;if(delivery)validate();}else step=Math.sign(walkTarget-position);}
        moving=step!==0;if(step){position=Math.max(7,Math.min(90,position+step*23*dt));direction=step;saveMovement+=dt;if(saveMovement>1){saveMovement=0;save();}}
        if(jump>0||velocity>0){jump=Math.max(0,jump+velocity*dt);velocity-=700*dt;if(jump===0)velocity=0;}
        if(jump>35&&!carrying&&!success){const tokenIndex=[38,52,66].findIndex(x=>Math.abs(position-x)<5);if(tokenIndex>=0&&floatingTokens[tokenIndex])pick(floatingTokens[tokenIndex]);}
      }else moving=false;
      raf=requestAnimationFrame(frame);
    };
    raf=requestAnimationFrame(frame);clockInterval=setInterval(()=>{if(ready&&!document.hidden&&!success)elapsed=Math.round(totalSeconds+clock.elapsed/1000+(performance.now()-clock.last)/1000);},1000);
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',pause);window.addEventListener('pagehide',leave);
    return ()=>{cancelled=true;leave();cancelAnimationFrame(raf);clearInterval(clockInterval);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',pause);window.removeEventListener('pagehide',leave);};
  });
  $: if(ready&&clock)clock.visible(!document.hidden&&!map&&!showDemo&&!showLog&&!success,performance.now());
  function keyup(e:KeyboardEvent){keys.delete(e.key);}
  function blur(){keys.clear();}
</script>

<svelte:head><title>Marée X — Le remorqueur des inconnues</title><meta name="description" content="Une aventure d’algèbre en pâte à modeler. Manipule les cargaisons, équilibre les pontons et apprends à résoudre des équations." /></svelte:head>

<main class="ocean" class:reduced>
  <header>
    <a href={catalogReturnHref(base,'jeux',student)}>← Orbis</a>
    <div><h1>Marée <span>X</span></h1><p>Le remorqueur des inconnues</p></div>
    <button onclick={()=>{map=!map;save();}}>Carte · {done.length}/16</button>
    <button onclick={()=>showLog=!showLog}>Mon carnet</button>
  </header>
  {#if !ready}<p class="loading">Préparation du bateau…</p>{:else}
  <section class="heading"><div><p class="eyebrow">{phaseLabel} · {phaseWins+1}/{required}</p><h2>{stages[stage][0]}</h2></div><div class="reserves" aria-label={`${resource} biscuits de réserve`}>{#each Array(resource) as _}<ObjectIcon kind="meal" size={27}/>{/each}<label><input type="checkbox" bind:checked={optionalTimer}/> Chrono facultatif</label>{#if optionalTimer}<output>{elapsed} s</output>{/if}</div></section>
  {#if map}
    <section class="chart" aria-label="Carte de l’expédition"><h2>Choisis ton escale</h2><p>Toutes les escales sont accessibles pour tester. Une escale est validée après les défis en autonomie.</p><div class="islands">{#each stages as item,i}<button class:complete={done.includes(i)} onclick={()=>goStage(i)}><span class="island-icon">{done.includes(i)?'⚑':'⚓'}</span><strong>{item[0]}</strong><small>{item[1]}</small><span>{done.includes(i)?'Validée':'Explorer'}</span></button>{/each}</div><button onclick={()=>map=false}>Retour au bateau</button></section>
  {/if}
  {#if showLog}
    <section class="log"><h2>Mon carnet de bord</h2><p>{done.length} escales validées sur 16.</p><p>Cette mission · {attempts.filter(a=>a.correct).length? 'Réussie':'En cours'} · {attempts.length} essai{attempts.length>1?'s':''} · {Math.round(totalSeconds)} s de travail.</p><ul>{#each done as n}<li>⚑ {stages[n][0]}</li>{/each}</ul>{#if attempts.length}<details><summary>Mes essais de cette mission</summary>{#each attempts as attempt}<p>{attempt.correct?'✓':'↻'} {attempt.response} · {attempt.attemptDurationSeconds} s</p>{/each}</details>{/if}<button onclick={()=>showLog=false}>Refermer</button></section>
  {/if}
  <div class="play-layout">
    <aside class="briefing">
      <p class="eyebrow">Ta mission</p>
      {#each current.lines as line}<p>{line}</p>{/each}
      {#if current.meaning}<p class="meaning">{current.meaning}</p>{/if}
      <h3>{current.instruction}</h3>
      {#if phase==='guide'}<div class="lesson"><strong>Le geste à comprendre</strong><p>{stages[stage][2]}</p></div>{/if}
      <div class="help-row"><button onclick={hint} disabled={success}>{showHint?'Masquer l’aide':'Un coup de main'}</button><button onclick={demo} disabled={success}>Voir une démonstration</button></div>
      {#if showHint}<p class="hint">{hintText}</p>{/if}
      <p class="keys">← → Marcher · Espace Sauter · E Déposer<br/>Saute sous une pièce pour la prendre.<br/>Sur iPad, touche le pont pour marcher.</p>
    </aside>
    <section class="vessel" aria-label="Le pont du remorqueur">
      <!-- The scene is a pointer shortcut. Equivalent actions are native buttons below. -->
      <!-- svelte-ignore a11y_no_static_element_interactions a11y_click_events_have_key_events -->
      <div class="scene" bind:this={scene} onclick={moveTo} style={`--deck:url('${base}/jeux/maree-x/deck.jpg');--crew:url('${base}/jeux/maree-x/crew.png')`}>
        <div class="sea-glimmer"></div>
        <div class="manifest" class:balanced={current.kind==='balance'} class:bump={steps.length%2===1}>
          {#if current.table}<div class="table"><table><caption>Le bordereau de la conserverie</caption><thead><tr><th>Lots</th><th>Poissons</th></tr></thead><tbody>{#each current.table as row}<tr><td>{row[0]}</td><td>{row[1]}</td></tr>{/each}</tbody></table></div>
          {:else if current.kind==='balance' && equation}
            <div class="balance-side"><strong>{term(equation.a,equation.b)}</strong><div class="tile-row">{#each Array(Math.min(7,Math.floor(Math.abs(equation.a)))) as _}<span class:negative={equation.a<0}><ObjectIcon size={34}/></span>{/each}{#if Math.abs(equation.a)%1>1e-8}<span class="fraction">{numberText(equation.a)}<ObjectIcon size={30}/></span>{/if}{#if equation.b!==0}<span class:negative={equation.b<0}>{equation.b<0?'−':'+'}{numberText(Math.abs(equation.b))}<ObjectIcon kind={current.visual==='signed'?'signed':'coin'} size={25}/></span>{/if}</div></div>
            <span class="equals">=</span>
            <div class="balance-side"><strong>{term(equation.c,equation.d)}</strong><div class="tile-row">{#each Array(Math.min(7,Math.floor(Math.abs(equation.c)))) as _}<span><ObjectIcon size={34}/></span>{/each}<div class="units" class:negative={equation.d<0}>{#each Array(Math.min(24,Math.floor(Math.abs(equation.d)))) as _}<ObjectIcon kind={current.visual==='signed'?'signed':'coin'} size={19}/>{/each}{#if Math.abs(equation.d)%1>1e-8}<span>{numberText(equation.d)}<ObjectIcon kind="rope" size={25}/></span>{/if}</div></div></div>
          {:else if current.kind==='compare'}
            {#if current.per}<div class="groups">{#each Array(current.groups||0) as _}<div class="fishbox">{#each Array(current.per) as _}<ObjectIcon kind="fish" size={20}/>{/each}</div>{/each}<strong>+</strong>{#each Array(current.extra||0) as _}<ObjectIcon kind="fish" size={20}/>{/each}</div><strong class="equals">{pieces[0]||'?'}</strong><div class="pontoon">{#each Array(current.target||0) as _}<ObjectIcon kind="fish" size={16}/>{/each}</div>{:else}<div class="pontoon">{#each Array(current.groups||0) as _}<ObjectIcon size={32}/>{/each}</div><strong class="equals">{pieces[0]||'?'}</strong><div class="pontoon">{#each Array(current.target||0) as _}<ObjectIcon size={32}/>{/each}</div>{/if}
          {:else if current.kind==='number'}
            <div class="groups">{#each Array(current.groups||0) as _}<div class="fishbox">{#each Array(current.per||0) as _}<ObjectIcon kind={current.visual} size={24}/>{/each}</div>{/each}<span>+</span>{#each Array(current.extra||0) as _}<ObjectIcon kind={current.visual} size={24}/>{/each}</div><span class="equals">=</span><strong class="unknown">?</strong>
          {:else}<div class="story-objects"><ObjectIcon kind={current.visual} size={52}/><strong>{current.display}</strong></div>{/if}
        </div>
        {#if steps.length}<div class="last-step" aria-live="polite">{steps[steps.length-1]}</div>{/if}
        {#if !success}{#each floatingTokens as token,i}<button class="floating-token" style={`left:${38+i*14}%`} onclick={()=>pick(token)} aria-label={`Prendre la pièce ${token}`}>{token}</button>{/each}{/if}
        <button class="station cabin" onclick={demo} disabled={success}>Guide</button>
        <button class="station winch" onclick={deliver} disabled={success||delivery}>{delivery?'En route…':'Livrer au treuil'}</button>
        <div class="character" class:winching={winching} class:walk={moving&&!reduced} class:jump={jump>0} class:celebrate={success} style={`left:${position}%;bottom:calc(38% + ${jump}px);transform:translateX(-50%) scaleX(${direction});`}><div class="sprite"></div>{#if carrying}<span class="carried" style={`transform:scaleX(${direction})`}>{carrying}</span>{/if}</div>
        {#if foam}<div class="foam" aria-hidden="true">🫧 🦀 🫧</div>{/if}
        <div class="deck-answer" aria-label="Cargaison construite">{#if current.kind==='balance'}<span>Deux côtés · un même geste</span>{:else if current.kind==='number'}<strong>{amount}</strong><ObjectIcon kind={current.visual} size={31}/>{:else}{#each pieces as piece}<span class="piece">{piece}</span>{/each}{#if !pieces.length}<span>Ton étiquette arrivera ici</span>{/if}{/if}</div>
      </div>
      <div class="touch-controls"><button onpointerdown={()=>keys.add('ArrowLeft')} onpointerup={()=>{keys.clear();save();}} onpointerleave={()=>keys.clear()} aria-label="Marcher à gauche">←</button><button onpointerdown={()=>keys.add('ArrowRight')} onpointerup={()=>{keys.clear();save();}} onpointerleave={()=>keys.clear()} aria-label="Marcher à droite">→</button><button onclick={()=>{if(jump===0)velocity=290;}}>Sauter ↑</button><button onclick={()=>{drop();save();}} disabled={!carrying}>Déposer</button></div>
      <div class="controls">
        {#if current.kind==='balance'}
          <label>Geste<select aria-label="Geste" bind:value={operation} disabled={success}><option value="add">Ajouter un nombre</option><option value="x">Ajouter des x</option><option value="divide">Diviser</option><option value="multiply">Multiplier</option></select></label>
          <label>Quantité<input aria-label="Quantité de l’opération" type="number" min="-30" max="30" bind:value={operand} disabled={success}/></label>
          <button onclick={apply} disabled={success}>Agir des deux côtés</button>
        {:else if current.kind==='number'}
          <button onclick={()=>{amount=Math.max(0,amount-1);save();}} disabled={success} aria-label="Retirer une unité">−</button><label>Quantité à livrer<input aria-label="Quantité à livrer" type="number" min="0" max="100" bind:value={amount} onchange={save} disabled={success}/></label><button onclick={()=>{amount=Math.min(100,amount+1);save();}} disabled={success} aria-label="Ajouter une unité">+</button>
        {:else}<div class="rack" aria-label="Réserve de pièces">{#each current.options||current.tokens||[] as token}<button class:selected={carrying===token} onclick={()=>pick(token)} disabled={success}>{token}</button>{/each}</div><button onclick={drop} disabled={!carrying||success}>Ajouter la pièce ↓</button><button onclick={()=>{pieces=pieces.slice(0,-1);save();}} disabled={!pieces.length||success}>Retirer la dernière</button>{/if}
        <button class="primary" onclick={deliver} disabled={success||delivery}>{delivery?'Livraison…':'Manœuvrer et vérifier'}</button><button class="reset" onclick={resetBoard} disabled={success}>Reprendre le montage</button>
      </div>
      <div class="feedback" class:won={success} role="status">{notice||'Observe les données. Prépare ta manœuvre.'}{#if success}<p><strong>{current.expected}</strong></p><button class="primary" onclick={next}>{phase==='solo'&&phaseWins+1>=required?'Terminer l’escale':'Mission suivante →'}</button>{/if}</div>
      {#if steps.length}<details class="history"><summary>Voir mes gestes ({steps.length})</summary>{#each steps as step}<p>{step}</p>{/each}</details>{/if}
    </section>
  </div>
  <footer><span>{saveStatus}</span><span>Connexion élève Orbis nécessaire pour reprendre sur un autre appareil.</span></footer>
  {/if}
  {#if showDemo}<div class="modal-backdrop"><div class="demo" role="dialog" aria-modal="true" aria-label="Démonstration avec un autre exemple" tabindex="-1"><p class="eyebrow">Exemple différent · regarde le geste</p><h2>Un chargement de démonstration</h2>{#if current.kind==='balance'}<div class="demo-equation">{demonstration===0?'2x + 3 = 11':demonstration===1?'2x + 3 − 3 = 11 − 3':'x = 4'}</div><p>{demonstration===0?'Deux caisses identiques et 3 unités donnent 11 unités.':demonstration===1?'On enlève 3 unités des DEUX côtés. Il reste 2x = 8.':'On divise les DEUX côtés par 2. Une caisse vaut 4 unités. Vérification : 2 · 4 + 3 = 11.'}</p><div class="demo-pair">{#each [0,1] as side}<div class:lifted={demonstration>0}><ObjectIcon size={55}/><span>{demonstration===0?' + 3':demonstration===1?' − 3':' ÷ 2'}</span></div>{#if side===0}<strong>=</strong>{/if}{/each}</div>
      {:else if stage===0}<div class="demo-equation">2 + 3 = 5</div><p>Les deux pontons ont la même valeur. On choisit le signe =.</p>
      {:else if stage===2}<div class="demo-equation">1 → 6 · 2 → 10 · 3 → 14</div><p>Chaque lot ajoute 4. Il reste 2 unités fixes. La règle est 4 · x + 2.</p>
      {:else if stage===7}<div class="demo-equation">2(x + 3) = 2x + 6</div><p>Deux casiers contiennent chacun x et 3 poissons. On multiplie CHAQUE terme par 2.</p>
      {:else if stage===11}<div class="demo-equation">2x + 1 + 4x + 2 = 6x + 3</div><p>Les caisses x se regroupent entre elles. Les unités se regroupent entre elles.</p>
      {:else if stage===10}<div class="demo-equation">6x = 6 · x</div><p>Le coefficient 6 multiplie x. La valeur de x n’est pas donnée.</p>
      {:else if current.kind==='build'}<div class="demo-equation">3 · x + 2 = 17</div><p>Trois portions au même prix et un sac à 2 francs coûtent 17 francs.</p><p class="meaning">x représente le prix d’une portion, en francs.</p><p>On assemble « 3 », « · », « x », « + », « 2 », « = », « 17 ».</p>
      {:else}<div class="demo-equation">4 · 2 + 3 = 11</div><p>Quatre caisses de 2 poissons et 3 poissons à côté. On calcule d’abord 4 · 2 = 8, puis 8 + 3 = 11.</p>{/if}
      <div class="help-row">{#if current.kind==='balance'&&demonstration<2}<button class="primary" onclick={()=>demonstration++}>Montrer le geste suivant</button>{/if}<button onclick={()=>showDemo=false}>À moi d’essayer</button></div></div></div>{/if}
</main>

<style>
  :global(body){margin:0;background:#163e4b} .ocean{--ink:#243c40;--cream:#fff8df;--orange:#be5b31;min-height:100vh;background:linear-gradient(#173e4b,#286b73);color:var(--ink);font-family:Verdana,Arial,sans-serif;font-size:17px;line-height:1.7;letter-spacing:.025em;padding:18px 3vw 28px}button,a,input,select{font:inherit}button,a{touch-action:manipulation}button{border:2px solid #6c583e;border-radius:12px 9px 13px 10px;padding:9px 16px;min-height:48px;background:#fff2cf;color:#263c3c;box-shadow:0 3px 0 #755d41;font-weight:700;cursor:pointer}button:hover:enabled{background:#ffdf91}button:disabled{opacity:.52;cursor:default}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:4px solid #f47e45;outline-offset:3px}input,select{max-width:100%;border:2px solid #6d7768;border-radius:8px;padding:8px;background:#fffef0;color:var(--ink)}input[type=number]{width:90px}input[type=checkbox]{width:20px;height:20px;vertical-align:middle}header{display:flex;align-items:center;gap:14px;color:var(--cream);max-width:1520px;margin:auto}header a{color:var(--cream);text-decoration:none;padding:9px}header>div{flex:1}h1{font-size:clamp(28px,4vw,47px);letter-spacing:.06em;margin:0;line-height:1.15}h1 span{color:#f4b65c}header p{font-size:13px;margin:6px 0}.heading{max-width:1520px;margin:22px auto 16px;color:var(--cream);display:flex;align-items:center;justify-content:space-between;gap:15px}h2{font-size:clamp(23px,3vw,32px);line-height:1.35;margin:5px 0 14px}h3{font-size:19px;line-height:1.6}.eyebrow{text-transform:uppercase;letter-spacing:.09em;font-size:12px;font-weight:bold;margin:0}.reserves{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:12px}.reserves label{margin-left:10px}.play-layout{display:grid;grid-template-columns: minmax(255px, .7fr) minmax(0,2fr);gap:20px;max-width:1520px;margin:auto}.briefing{background:var(--cream);border:4px solid #e3c88e;border-radius:19px 13px 25px 12px;padding:22px;align-self:start;box-shadow:0 7px 0 #0f2d3b}.briefing p{margin:0 0 17px}.meaning{background:#e2ecda;border-left:5px solid #487d74;padding:10px;font-weight:bold}.lesson{font-size:14px;border-top:2px dashed #c9ab7f;padding-top:14px}.help-row{display:flex;flex-wrap:wrap;gap:12px}.help-row button{font-size:14px}.hint{background:#fae3aa;padding:12px;border-radius:10px;margin-top:16px!important}.briefing .keys{font-size:11px;color:#527176;margin:20px 0 0}.vessel{min-width:0}.scene{position:relative;height:clamp(440px,40vw,560px);background-image:var(--deck);background-size:100% 100%;border:3px solid #d2a679;border-radius:28px 18px 15px 20px;overflow:hidden;isolation:isolate}.manifest{position:absolute;left:8%;top:5%;width:84%;box-sizing:border-box;min-height:125px;max-height:42%;overflow:auto;display:flex;justify-content:space-around;align-items:center;gap:7px;padding:16px;background:#fffae7ee;box-shadow:0 5px 0 #675b4166;border:3px solid #987440;border-radius:13px 19px 9px 16px;z-index:2}.balance-side{flex:1;text-align:center}.balance-side>strong{font-size:clamp(20px,3vw,34px);white-space:nowrap}.tile-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:3px;min-height:40px}.tile-row>span{display:inline-flex;align-items:center}.units{display:flex;flex-wrap:wrap;justify-content:center;max-width:180px;padding:4px}.negative{background:#bee6f2;border:2px dashed #4f789b;border-radius:8px}.fraction{font-size:13px}.equals{font-size:32px;font-weight:bold}.pontoon{display:flex;flex-wrap:wrap;max-width:40%;background:#dfbd82;border-bottom:5px solid #8e6949;border-radius:8px;padding:7px}.groups{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.fishbox{display:flex;flex-wrap:wrap;max-width:70px;border:2px solid #9a6f41;border-radius:7px;background:#e4bb77;padding:4px}.unknown{font-size:42px;padding:12px}.story-objects{display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:center;font-size:clamp(19px,2.4vw,30px)}.table{width:100%;font-size:14px}.table table{width:100%;border-collapse:collapse;text-align:center}.table caption{font-size:11px}.table td,.table th{padding:2px 9px;border-bottom:1px solid #bdab86}.last-step{position:absolute;top:44%;left:10%;width:80%;background:#fff7d9e8;border-radius:8px;text-align:center;font-size:12px;z-index:3;max-height:50px;overflow:auto}.station{position:absolute;top:57%;font-size:11px;z-index:4;padding:5px 12px;min-height:42px;background:#ffeac4}.cabin{left:3%}.winch{right:3%}.character{position:absolute;width:110px;height:132px;z-index:3;pointer-events:none;transform-origin:50% 100%}.sprite{width:100%;height:100%;background-image:var(--crew);background-size:300% 200%;background-position:0 0;filter:drop-shadow(3px 5px 1px #23434c44)}.winching .sprite{background-position:50% 100%}.floating-token{position:absolute;top:44%;z-index:4;font-size:19px;min-height:44px;min-width:44px;padding:1px 5px;border-radius:50%;background:#ffdf91;box-shadow:0 6px 0 #9c7437;animation:floaty 2s ease-in-out infinite}.floating-token:nth-of-type(2){animation-delay:.4s}.floating-token:nth-of-type(3){animation-delay:.8s}@keyframes floaty{50%{transform:translateY(-7px)}}.walk .sprite{animation:walk .5s steps(1) infinite}.jump .sprite{background-position:0 100%;animation:none}.celebrate .sprite{background-position:100% 100%;animation:none}.carried{position:absolute;top:-21px;left:26px;min-width:60px;background:#f8cc7f;border:3px solid #8d5b39;border-radius:8px;padding:2px;text-align:center;font-size:17px;font-weight:bold}.deck-answer{position:absolute;left:25%;right:19%;bottom:15%;background:#fce5b5ed;border:3px solid #9d6c3e;border-radius:12px;min-height:44px;padding:8px;display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:5px;font-size:14px;z-index:2}.piece{font-size:20px;font-weight:bold;border:2px solid #9d784f;border-radius:5px;background:#fff7df;padding:0 7px}.controls{padding:18px 0 8px;display:flex;align-items:end;gap:12px;flex-wrap:wrap;color:var(--cream)}.controls button{font-size:14px}.controls label{font-size:12px;display:flex;flex-direction:column;gap:3px}.rack{display:flex;gap:8px;flex-wrap:wrap;flex:1 1 100%;background:#173c48;border:1px solid #83a394;border-radius:14px;padding:14px}.rack button{min-width:52px;font-size:21px;padding:7px 12px;background:#eac18a}.rack .selected{outline:4px solid #fbcd59;transform:translateY(-4px)}.primary{background:#d75e31;color:white;border-color:#873f2a;box-shadow:0 4px 0 #803f2c}.primary:hover:enabled{background:#b84b26}.reset{background:#d8e6d9!important}.feedback{background:#e3f0e2;border-radius:12px;padding:15px;margin-top:10px;min-height:40px}.feedback.won{background:#f9e6a3;border:3px solid #e5ba47}.feedback p{margin:10px 0}.history{color:var(--cream);font-size:13px;margin-top:18px}.history p{border-bottom:1px solid #769a94;padding-bottom:8px}.touch-controls{display:flex;gap:9px;justify-content:center;margin-top:12px}.touch-controls button{min-width:55px;user-select:none;touch-action:none;font-size:13px;padding:7px 11px}footer{max-width:1520px;margin:24px auto 0;display:flex;justify-content:space-between;gap:16px;color:#d9e4dc;font-size:11px;flex-wrap:wrap}.chart,.log{max-width:1450px;margin:0 auto 25px;background:#f5e8c8;padding:25px;border:4px solid #b68b5a;border-radius:22px}.chart>p{max-width:800px}.islands{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px;margin:20px 0}.islands button{display:flex;flex-direction:column;align-items:start;text-align:left;background:#e0e9ce;gap:8px}.islands button.complete{background:#a7d6bb}.islands small{font-weight:normal;font-size:12px}.island-icon{font-size:25px}.islands button>span:last-child{font-size:11px;letter-spacing:.08em;text-transform:uppercase}.log p{margin:10px 0}.modal-backdrop{position:fixed;inset:0;background:#071e2bdd;z-index:50;display:grid;place-items:center;padding:20px;overflow:auto}.demo{max-width:660px;background:var(--cream);border:5px solid #c19259;border-radius:22px;padding:30px;max-height:85vh;overflow:auto}.demo-equation{font-size:clamp(24px,4vw,38px);font-weight:bold;background:#e5eecf;border-radius:14px;padding:20px;margin-top:20px}.demo-pair{display:flex;justify-content:center;align-items:center;gap:20px;margin:25px 0}.demo-pair>div{border-bottom:5px solid #9e7139;padding:12px;transition:transform .6s}.lifted{transform:translateY(-15px)}.foam{position:absolute;bottom:15%;left:25%;font-size:60px;z-index:5;animation:splash 1.8s ease-out}.sea-glimmer{position:absolute;bottom:0;left:-10%;width:120%;height:16%;background:repeating-linear-gradient(175deg,transparent 0 10px,#e6fff515 13px 14px);animation:water 7s linear infinite;pointer-events:none}.loading{color:white;text-align:center;padding:100px}@keyframes walk{0%{background-position:50% 0}50%{background-position:100% 0}}@keyframes splash{from{transform:translateY(50px);opacity:0}40%{opacity:1}to{transform:translateY(-90px);opacity:0}}@keyframes water{to{transform:translateX(8%)}}.reduced *{animation:none!important;transition:none!important}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}@media(max-width:1050px){.play-layout{grid-template-columns:1fr}.briefing{display:grid;grid-template-columns:1fr 1fr;gap:0 24px}.briefing .eyebrow,.briefing h3,.briefing .meaning,.briefing .lesson,.briefing .hint,.briefing .keys{grid-column:1/-1}.briefing .lesson{display:none}.scene{aspect-ratio:1.65;height:480px}.keys{display:none}}@media(max-width:600px){.ocean{padding:12px 12px 24px;font-size:15px}header{gap:7px;flex-wrap:wrap}header a{font-size:12px}header button{font-size:12px;padding:7px 10px}header>div{min-width:140px}header p{font-size:10px}h1{font-size:29px}.heading{align-items:start}.reserves{max-width:140px}.reserves label{font-size:10px}.briefing{padding:16px;display:block}.briefing p{margin-bottom:13px}.briefing h3{font-size:17px}.scene{height:390px}.manifest{left:4%;width:92%;padding:10px;top:4%;max-height:39%;min-height:110px}.balance-side>strong{font-size:23px}.units{max-width:125px}.character{width:83px;height:109px}.deck-answer{left:8%;right:8%;bottom:8%;min-height:37px}.station{top:59%}.last-step{font-size:10px;top:44%}.controls{gap:10px}.controls .primary{flex:1 1 100%}.rack{padding:10px;gap:10px}.rack button{min-width:45px;padding:5px 10px}.table{font-size:12px}.briefing .help-row button{font-size:12px}.chart,.log{padding:15px}.islands{grid-template-columns:1fr 1fr;gap:12px}.islands button{font-size:12px;padding:11px}.demo{padding:20px}.feedback{font-size:14px}}
</style>
