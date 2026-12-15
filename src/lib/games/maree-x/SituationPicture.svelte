<script lang="ts">
 import CargoIcon from './CargoIcon.svelte';
 import ExpressionPicture from './ExpressionPicture.svelte';
 import type{Mission}from './curriculum';
 export let mission:Mission;
</script>
{#if mission.table}
 <div class="known-data" aria-label="Les deux premières livraisons">
 {#each mission.table.slice(0,2) as row}<div><strong>{row[0]} lot{row[0]>1?'s':''}</strong><span>=</span><ExpressionPicture expression={String(row[1])} visual="fish" legend={false}/></div>{/each}
 </div>
{:else if mission.per!==undefined&&mission.target!==undefined&&mission.kind==='build'}
 <div class="known-data" aria-label="Quantités données">
  <div><strong>Pour 1</strong><ExpressionPicture expression={String(mission.per)} visual={mission.visual} legend={false}/></div>
  <div><strong>En plus</strong><ExpressionPicture expression={String(mission.extra??0)} visual={mission.visual} legend={false}/></div>
  <div><strong>Total donné : {mission.target}</strong><CargoIcon kind={mission.visual} size={32}/></div>
 </div>
{:else if mission.picture||mission.display}<ExpressionPicture expression={mission.picture||mission.display||''} visual={mission.visual==='crate'?'fish':mission.visual}/>{/if}
<style>
.known-data{display:grid;gap:12px;margin-top:12px;width:100%}.known-data>div{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding-top:9px;border-top:1px solid #c9b28b}.known-data strong{font-size:14px;min-width:75px}
</style>
