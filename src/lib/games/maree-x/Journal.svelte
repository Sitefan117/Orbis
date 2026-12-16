<script lang="ts">
 import {onMount} from 'svelte';
 import {base} from '$app/paths';
 import {createGameProgressService} from '$lib/orbis/persistence/game-services';
 import {getStudentName} from '$lib/orbis/identity/local-student';
 import {recordCourseActivity,recordGameActivity} from '$lib/orbis/tracking/client';
 import {sheet,trips,accepts,status,markResult,type Book,type Run} from './journal';
 import {stages} from './curriculum';
 import Noireau from './Noireau.svelte';
 import ExpressionPicture from './ExpressionPicture.svelte';
 import CargoIcon from './CargoIcon.svelte';
 export let zone:number;
 export let mode:string;
 let student='', book:Book={marks:{},scores:{},runs:{}},done:number[]=[],ready=false,notice='',chosen:number[]=[];
 let service:ReturnType<typeof createGameProgressService<Book>>;
 let run:Run|undefined,started=0,open=false,embedded=false;
 const guided=mode==='guide';
 const trip=mode==='bilan'?trips[zone]:null;
 const key=guided?'guide'+zone:trip?'trip'+zone:mode==='revision'?'review':'sheet'+zone;
 const title=guided?'Avec Noireau':trip?.name??(mode==='revision'?'Révision de bord':'Défi du cahier');
 $: skill=run?.skills[run.i]??zone;
 $: task=sheet(skill,(run?.seed??0)+skill);
 $: finished=run&&run.i>=run.skills.length;
 $: locked=run&&(run.solved||run.attempts>=2);
 $: automatic=guided&&run&&run.streak<3;
 $: drawing=automatic||open||locked;

 $: course=base+'/cours/maths/algebre/cours-algebre-sequences-0-a-4.html?eleve='+encodeURIComponent(student)+'#sequence'+skill;
 $: game=base+'/maree-x?eleve='+encodeURIComponent(student)+'&zone='+skill;
 function persist(){
   if(!ready)return;
   if(run)book.runs[key]=run;else delete book.runs[key];
   const total=Object.values(book.marks).filter(m=>m.written).length;
   void service.saveProgress(book,1,{label:'Cahier d’algèbre',completed:total,total:16}).then(r=>{if(!r.ok)notice='Enregistrement indisponible.'});
 }
 function timer(){
   if(started&&run&&!run.solved&&run.attempts<2&&run.i<run.skills.length)run.seconds+=(performance.now()-started)/1000;
   started=ready&&!document.hidden?performance.now():0;
 }
 function start(skills:number[]){
   if(!skills.length)return;
   let seed=crypto.getRandomValues(new Uint32Array(1))[0]%112;
   if(run&&seed===run.seed)seed=(seed+37)%112;
   run={skills,seed,i:0,wins:0,values:[],attempts:0,help:false,feedback:'',session:crypto.randomUUID(),streak:0,seconds:0,solved:false};
   started=performance.now();open=false;persist();
 }
 function leave(){timer()}
 onMount(()=>{
   embedded=window.self!==window.top;
   const article=document.querySelector('article');
   const observer=new ResizeObserver(()=>{if(embedded&&article)window.parent.postMessage({type:'orbis-cahier',height:article.offsetHeight},location.origin)});
   if(article)observer.observe(article);
   student=getStudentName();
   service=createGameProgressService<Book>(student,'maree_x_carnet');
   let gone=false;
   Promise.all([service.loadProgress(),createGameProgressService<{done:number[]}>(student,'maree_x').loadProgress()]).then(([saved,game])=>{
     if(gone)return;
     if(!saved.ok){notice='Deux versions existent. Reviens sur l’appareil utilisé en dernier.';return}
     book=saved.value?.state??book;done=game.ok?(game.value?.state.done??[]):[];
     run=book.runs[key];ready=true;
     if(mode==='revision'&&run&&run.i===run.skills.length)run=undefined;
     chosen=stages.map((_,i)=>i).filter(i=>book.marks[i]?.retry||(book.marks[i]?.due??Infinity)<=Date.now());
     if(!run&&mode!=='revision')start(guided?[zone,zone,zone,zone]:trip?.skills??[zone]);
     else timer();
   });
   document.addEventListener('visibilitychange',leave);window.addEventListener('pagehide',leave);
   return ()=>{gone=true;observer.disconnect();document.removeEventListener('visibilitychange',leave);window.removeEventListener('pagehide',leave)};
 });
 function change(index:number,value:string){
   if(!run)return;
   timer();run.values[index]=value;
   persist();
 }
 function submit(){
   if(!run||locked||finished)return;
   if(task.fields.some((_,i)=>!run?.values[i]?.trim())){notice='Complète chaque ligne avant de vérifier.';return}
   timer();
   const correct=task.fields.every((f,i)=>accepts(f,run!.values[i]));
   const seconds=run.seconds;run.seconds=0;run.attempts++;run.solved=correct;
   const independent=correct&&!run.help;
   let mark={...book.marks[skill],seen:true};
   if(correct||run.attempts===2){
     run.wins+=Number(independent);
     run.streak=independent&&run.attempts===1?run.streak+1:0;
     mark={...markResult(mark,mode,independent,done.includes(skill),Date.now()),seen:true};

   }
   book.marks[skill]=mark;book={...book};
   run.feedback=correct?(independent?'Bravo, ta démarche est juste !':'Réussi avec aide. Réessaie seul pour valider.'):run.attempts===1?'Reprends tes calculs. Il reste un essai.':'Compare tes lignes avec le corrigé.';
   const detail={questionIndex:0,questionId:key+'-'+skill+'-'+run.seed,skillId:'algebra-stage-'+skill,category:title,
     prompt:[...task.lines,task.picture,...task.fields.map(f=>f.label)].filter(Boolean).join('\n'),
     response:task.fields.map((f,i)=>f.label+' : '+run!.values[i]).join('\n'),expected:task.fields.map(f=>f.label+' : '+f.value).join('\n'),
     correct,attempts:run.attempts,hintsUsed:Number(run.help),attemptDurationSeconds:seconds,durationSeconds:seconds};
   const record=mode==='cahier'||guided?recordCourseActivity:recordGameActivity;
   const current=run.session;
   notice='';persist();
   void record({gameId:'maree_x',studentName:student,activityId:title+' · '+stages[skill][0],skillId:detail.skillId,sessionId:current,
     questionCount:1,correctCount:Number(correct),errorCount:Number(!correct),durationSeconds:Math.round(seconds),responseDetails:[detail],
     hintsUsed:detail.hintsUsed,metadata:{phase:mode,stage:skill,independent}}).then(r=>{
       if(run?.session===current)notice=r.ok?(r.synced?'Bilan synchronisé avec Orbis.':'Bilan conservé sur cet appareil.'):'Bilan non enregistré.';
     });
 }
 function advance(){
   if(!run||!locked)return;
   run={...run,i:run.i+1,feedback:'',values:[],help:false,attempts:0,solved:false,session:crypto.randomUUID(),seconds:0};
   if(run.i===run.skills.length)book.scores[key]=run.wins+'/'+run.skills.length;
   if(guided)run.seed=(run.seed+37)%140;
   started=performance.now();notice='';open=false;persist();window.scrollTo(0,0);
 }
</script>
<svelte:head><link rel="stylesheet" href={base+'/jeux/maree-x/fonts/fonts.css'}/></svelte:head>
<main class:embedded style={`--texture:url('${base}/jeux/maree-x/ui-clay.jpg');--port:url('${base}/jeux/maree-x/coast.jpg')`}>
 <article>
 {#if !embedded}<header><a href={course} data-sveltekit-reload>← Cahier</a><a href={game} data-sveltekit-reload>Marée X →</a></header>{/if}
 <h1>{title}</h1>
 {#if !ready}<p>{notice||'Préparation du voyage…'}</p>
 {:else if !run}
  <p>Après un défi écrit réussi, reviens dans trois jours. Une révision réussie programme le rappel suivant sept jours plus tard.</p>
  <p>Les escales à reprendre sont déjà cochées. Choisis celles que tu veux revoir.</p>
  <div class="list">{#each stages as row,i}
   {@const mark=book.marks[i]}
   <label><input type="checkbox" bind:group={chosen} value={i}/><span>{row[0]}<small>{status(mark,done.includes(i))}{mark?.due?' · '+(mark.due<=Date.now()?'À revoir maintenant':'Rappel le '+new Date(mark.due).toLocaleDateString('fr-CH')):''}</small></span></label>
  {/each}</div>
  <button disabled={!chosen.length} onclick={()=>start(chosen)}>Réviser · {chosen.length}</button>
 {:else if finished}
  <Noireau pose={run.wins/run.skills.length>.8?'clap':'think'} size={80}/>
  <h2>{run.wins}/{run.skills.length} sans aide</h2>
  <p>{run.wins/run.skills.length>.8?'Traversée réussie !':'Reprends les points difficiles avec Noireau.'}</p>
  {#each [...new Set(run.skills)] as n}<p>{stages[n][0]} · {status(book.marks[n],done.includes(n))}</p>{/each}
  <button onclick={()=>{if(mode==='revision'){run=undefined;persist()}else start(run!.skills)}}>{mode==='revision'?'Choisir mes escales':'Nouvel essai'}</button>
  {#if mode==='cahier'&&book.marks[zone]?.due}<p>Prochaine révision · {new Date(book.marks[zone].due!).toLocaleDateString('fr-CH')}</p>{/if}
  <a href={game} target="_top" data-sveltekit-reload>Retour au pont</a>
 {:else}
  <div class="brief"><Noireau pose={run.solved?'clap':run.attempts?'think':'explain'} size={65}/>
  <div><small>{run.i+1} / {run.skills.length} · {stages[skill][0]}</small>
  {#each task.lines as line}<p>{line}</p>{/each}
  {#if task.picture}<strong>{task.picture}</strong>{/if}</div></div>
  {#if !locked&&!automatic}<button class="aid" onclick={()=>{open=!open;if(run){run.help=true;persist()}}}>{open?'Masquer':'Voir le dessin et un indice'}</button>{/if}
  {#if drawing}
   <aside>{task.tip}
    {#if task.picture}{#each task.picture.split(' ; ') as part}<ExpressionPicture expression={part} legend={false}/>{/each}
    {:else}<div class="cargo">{#each task.lines.slice(0,skill===8?3:2) as line}
     <p><CargoIcon kind={skill===8?'meal':'coin'}/> {line}</p>
     {#if skill===15}
       <ExpressionPicture expression={line.match(/\d+/g)?.join(' + ')+'x'} visual="coin" legend={false}/>
     {:else}
       <ExpressionPicture expression={line.match(/\d+/)?.[0]??''} visual={skill===8?'meal':'coin'} legend={false}/>
     {/if}
    {/each}</div>{/if}
   </aside>
  {/if}
  {#if guided&&!locked}<p>{automatic?'Appuie-toi sur le dessin.':'Essaie sans le dessin. Tu peux le revoir.'}</p>{/if}
  <form onsubmit={e=>{e.preventDefault();submit()}}>
   {#each task.fields as field,i}
   <label>{field.label}{#if field.rule==='check'}<small>Écris le calcul puis son total. Utilise * ou · pour multiplier.</small>{/if}
    {#if field.choices}
     <select disabled={locked} value={run.values[i]??''} onchange={e=>change(i,e.currentTarget.value)}><option value="">>Choisir…</option>{#each field.choices as c}<option value={c}>{c}</option>{/each}</select>
    {:else}<input autocomplete="off" autocapitalize="off" maxlength="80" disabled={locked} value={run.values[i]??''} oninput={e=>change(i,e.currentTarget.value)}/>{/if}
   </label>
   {#if locked}<p class="answer">{field.value}</p>{/if}
   {/each}
   {#if !locked}<button>Vérifier · {run.attempts+1}/2</button>{/if}
  </form>
  <p role="status">{run.feedback}</p>
  {#if locked&&!run.solved}<p>À reprendre dans le cahier · <a href={course} data-sveltekit-reload target="_top">{stages[skill][1]}</a></p>{/if}
  {#if locked}<button onclick={advance}>{run.i+1===run.skills.length?'Voir mon bilan':'Continuer'}</button>{/if}
 {/if}
 {#if ready}<small>{notice}</small>{/if}
 </article>
</main>
<style>
 :global(body){margin:0}main{background:#184852 var(--port) center/cover fixed;min-height:100vh;padding:4vh 3vw;color:#203e40;font:18px/1.55 Andika,sans-serif}article{max-width:780px;margin:auto;background:#fff6dc;border-radius:26px 30px 22px 18px;box-shadow:0 6px #865632;padding:clamp(14px,4vw,32px)}header{display:flex;justify-content:space-between}h1{font:700 clamp(26px,5vw,40px)/1.1 'Baloo 2',sans-serif;margin:12px 0}strong{font-size:24px}a{color:#164d59;font-weight:bold;padding:8px}p{margin:.45rem 0}.brief,aside{border-radius:17px;background:#fae0b8 var(--texture) center/cover;padding:12px;margin-bottom:12px}.brief,.cargo p,.list label{display:flex;gap:14px;align-items:center}.brief :global(.noireau){animation:hello 1s steps(7) both}aside{background:#d9ece3;margin-top:12px}label,small{display:block}label{margin:14px 0;font-weight:bold}input,select,button{display:block;color:inherit;padding:9px 13px;border:2px solid #735235;background:#fffefa;border-radius:12px;font:inherit;min-height:48px;box-sizing:border-box;width:100%}button{display:inline-block;background:#1e5755;color:white;cursor:pointer;box-shadow:0 4px #133537;width:auto;font-weight:bold;margin:6px 0}.aid{background:#f7d497;color:#243f3d}.answer{font-weight:bold;color:#145645}.list{display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:8px}.list label{border-bottom:1px solid #ac997a;margin:0;padding:8px 0}.list input{width:24px;flex-shrink:0}small{font-size:14px;font-weight:400}.embedded{padding:0;background:#fff6dc}.embedded article{box-shadow:none;padding:12px}@keyframes hello{50%{transform:translateY(-6px) rotate(4deg)}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
