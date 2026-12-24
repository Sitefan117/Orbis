<script lang="ts">
 import {SCENARIOS,isCorrect,type Point,type Band} from './manipulation';
 const bands:Band[]=['6H','7–8H','9H'];
 const values=Array.from({length:9},(_,i)=>i-4);
 const yValues=[...values].reverse();
 const letters=['A','B','C'];
 let band:Band='6H';
 let index=0;
 let answer:Point[]=[];
 let active=0;
 let keyboardX=0,keyboardY=0;
 let message='';
 let correct=false;
 $: scenarios=SCENARIOS.filter(s=>s.band===band);
 $: scenario=scenarios[index];
 $: points=scenario.source.map(([x,y])=>[x,y] as Point);
 const px=(x:number)=>25+(x+4)*32;
 const py=(y:number)=>25+(4-y)*32;
 const poly=(ps:Point[])=>ps.map(([x,y])=>`${px(x)},${py(y)}`).join(' ');
 function reset(){answer=[];active=0;message='';correct=false;}
 function chooseBand(b:Band){band=b;index=0;reset();}
 function place(x:number,y:number){
  if(correct)return;
  answer=[...answer];answer[active]=[x,y];
  active=Math.min(active+1,2);message='';
 }
 function remove(){answer=[];active=0;message='';correct=false;}
 function verify(){if(answer.filter(Boolean).length!==3){message='Place les trois sommets images avant de vérifier.';return;}correct=isCorrect(scenario,answer);message=correct?'Réussi : les trois sommets correspondent. Vérifie que les longueurs et les angles sont conservés.':'Un ou plusieurs sommets ne correspondent pas. Compare individuellement chaque sommet à sa transformation.';}
 function change(delta:number){index=(index+delta+scenarios.length)%scenarios.length;reset();}
</script>

<section class="lab" aria-labelledby="lab-title">
 <h2 id="lab-title">Laboratoire de transformations</h2>
 <p>Manipule des sommets sur un quadrillage. Choisis la position de chaque image au clavier, à la souris ou au toucher. Activité libre, sans XP ni modification de la progression Nexus.</p>
 <div class="bands" role="group" aria-label="Niveau conseillé">{#each bands as b}<button type="button" class:chosen={band===b} aria-pressed={band===b} on:click={()=>chooseBand(b)}>{b}</button>{/each}</div>
 <div class="scenario-nav"><button type="button" on:click={()=>change(-1)} aria-label="Activité précédente">←</button><span>Activité {index+1} sur {scenarios.length}</span><button type="button" on:click={()=>change(1)} aria-label="Activité suivante">→</button></div>
 <p class="instruction">{scenario.instruction}</p>
 <div class="workspace">
  <div class="board">
   <svg viewBox="0 0 306 306" role="img" aria-label="Quadrillage des sommets de départ et des images placées">
    {#each values as n}<line x1={px(n)} y1={py(-4)} x2={px(n)} y2={py(4)} class:axis={n===0}/><line x1={px(-4)} y1={py(n)} x2={px(4)} y2={py(n)} class:axis={n===0}/>{/each}
    {#if scenario.move.kind==='vertical'}<line class="mirror" x1={px(scenario.move.axis)} y1={py(-4)} x2={px(scenario.move.axis)} y2={py(4)}/>{:else if scenario.move.kind==='horizontal'}<line class="mirror" x1={px(-4)} y1={py(scenario.move.axis)} x2={px(4)} y2={py(scenario.move.axis)}/>{:else if scenario.move.kind==='diagonal'}<line class="mirror" x1={px(-4)} y1={py(-4)} x2={px(4)} y2={py(4)}/>{:else if scenario.move.kind==='central'||scenario.move.kind==='rotation'}<circle class="center" cx={px(scenario.move.center[0])} cy={py(scenario.move.center[1])} r="5"/><text x={px(scenario.move.center[0])+9} y={py(scenario.move.center[1])-8}>O</text>{/if}
    <polygon class="source" points={poly(points)}/>
    {#each points as p,i}<circle class="source-point" cx={px(p[0])} cy={py(p[1])} r="4"/><text x={px(p[0])-9} y={py(p[1])-8}>{letters[i]}</text>{/each}
    {#if answer.filter(Boolean).length===3}<polygon class="image" points={poly(answer)}/>{/if}
    {#each answer as p,i}{#if p}<circle class="image-point" cx={px(p[0])} cy={py(p[1])} r="5"/><text x={px(p[0])+8} y={py(p[1])+13}>{letters[i]}′</text>{/if}{/each}
   </svg>
   <div class="targets" aria-label="Choisir la position du sommet image">
    {#each yValues as y}{#each values as x}<button type="button" disabled={correct} tabindex="-1" aria-label={`Placer ${letters[active]} prime en (${x} ; ${y})`} on:click={()=>place(x,y)}></button>{/each}{/each}
   </div>
  </div>
  <div class="placement">
    <p>Sommets de départ : {points.map((p,i)=>letters[i]+' ('+p.join(' ; ')+')').join(' · ')}</p>
    <div class="bands" role="group" aria-label="Sommet à placer">{#each letters as v,i}<button type="button" class:chosen={active===i} aria-pressed={active===i} disabled={correct} on:click={()=>active=i}>{v}′ {answer[i]?'('+answer[i].join(' ; ')+')':'à placer'}</button>{/each}</div>
    <label for="coord-x">Abscisse</label><select id="coord-x" bind:value={keyboardX}>{#each values as n}<option value={n}>{n}</option>{/each}</select>
    <label for="coord-y">Ordonnée</label><select id="coord-y" bind:value={keyboardY}>{#each values as n}<option value={n}>{n}</option>{/each}</select>
    <button type="button" on:click={()=>place(keyboardX,keyboardY)} disabled={correct}>Placer {letters[active]}′</button>
    <div class="bands"><button type="button" on:click={verify} disabled={correct}>Vérifier</button><button type="button" on:click={remove}>Effacer les images</button></div>
    <p aria-live="polite" class:success={correct}>{message}</p>
    {#if correct}<button type="button" on:click={()=>change(1)}>Activité suivante</button>{/if}
  </div>
 </div>
 <p>Les gestes de construction précis se travaillent ensuite sur papier, avec les instruments.</p>
</section>

<style>
 .lab{margin:1.5rem 0;padding:1rem;border:1px solid #425870;border-radius:10px;background:#101c29;color:#e7eef4}.lab h2{margin:0}.lab p{line-height:1.5}.bands,.scenario-nav{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin:.7rem 0}.lab button,.lab select{font:inherit;color:inherit;background:#203448;border:1px solid #668298;border-radius:5px;padding:.55rem .7rem;cursor:pointer}.lab button:disabled{opacity:.55;cursor:default}.lab button.chosen{border:2px solid #6fe0d5;background:#113c45}.lab button:focus-visible,.lab select:focus-visible{outline:3px solid #ffd275;outline-offset:2px}.instruction{font-weight:bold}.workspace{display:grid;grid-template-columns:minmax(250px,390px) 1fr;gap:1rem}.board{position:relative;aspect-ratio:1;background:#111f30;border:1px solid #5b6c80;width:100%;max-width:390px}.board svg{display:block;width:100%;height:100%;overflow:visible}.board line{stroke:#45596e;stroke-width:1}.board .axis{stroke:#b3c1d1;stroke-width:1.5}.board .mirror{stroke:#ffd275;stroke-width:3;stroke-dasharray:6 4}.board .center{fill:#ffd275}.board .source{fill:#427b9f55;stroke:#85c5e9;stroke-width:2}.board .source-point{fill:#85c5e9}.board .image{fill:#43bba455;stroke:#7de6bf;stroke-width:2}.board .image-point{fill:#7de6bf}.board text{fill:#fff;font:12px Arial}.targets{position:absolute;inset:2.94%;display:grid;grid-template-columns:repeat(9,1fr);grid-template-rows:repeat(9,1fr)}.targets button{padding:0;border:1px solid transparent;border-radius:50%;background:transparent;color:transparent;min-width:0;min-height:0}.targets button:hover{background:#ffffff25;border-color:#f4c55a}.targets button:focus-visible{outline:2px solid #ffd275;outline-offset:-2px}.placement label{display:block;margin-top:.7rem}.placement select{margin:.25rem .5rem .5rem 0}.success{color:#89e7ae}@media(max-width:690px){.workspace{grid-template-columns:1fr}.board{max-width:none}}
</style>
