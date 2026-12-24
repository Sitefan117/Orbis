<script lang="ts">
 import {classifyNet} from './cube-net';
 export let href:string;
 let cells:number[]=[10,11,12,13],message='';
 const feedback={incomplete:'Choisis six carrés.',disconnected:'Relie les carrés par leurs côtés.',cycle:'Certains plis sont incompatibles ; déplace une face.',overlap:'Deux carrés couvriraient la même face. Déplace un carré.',cube:'Ce patron se ferme. Découpe-le sur papier et cherche une autre disposition.'};
 function toggle(i:number){if(cells.includes(i))cells=cells.filter(n=>n!==i);else if(cells.length<6)cells=[...cells,i];else {message='Retire un carré avant d’en ajouter un.';return;}message='';}
</script>
<section class="net-lab"><h3>Construire un patron de cube</h3><p>Place six carrés. Imagine les plis avant de vérifier. Cet atelier libre ne modifie pas tes points.</p>
<div class="net-grid" role="group" aria-label="Grille de cinq lignes et cinq colonnes">{#each Array.from({length:25},(_,i)=>i) as i}<button type="button" aria-label={'Ligne '+(Math.floor(i/5)+1)+', colonne '+(i%5+1)} aria-pressed={cells.includes(i)} class:chosen={cells.includes(i)} on:click={()=>toggle(i)}>{cells.includes(i)?'✓':''}</button>{/each}</div>
<p>{cells.length}/6 carrés</p><button type="button" on:click={()=>message=feedback[classifyNet(cells)]}>Vérifier le pliage</button> <button type="button" on:click={()=>{cells=[10,11,12,13];message='';}}>Recommencer</button><p role="status">{message}</p><p><a {href}>Voir le pliage animé dans Atlas</a></p></section>
<style>.net-grid{display:grid;grid-template-columns:repeat(5,minmax(40px,55px));gap:3px;margin:1rem 0}.net-grid button{aspect-ratio:1;background:#f2f5f5;color:#193e53;border:1px solid #708a98;border-radius:3px}.net-grid button.chosen{background:#a3dbc0;border:2px solid #246945}.net-lab{padding:1rem}.net-lab a{color:inherit;text-decoration:underline}</style>
