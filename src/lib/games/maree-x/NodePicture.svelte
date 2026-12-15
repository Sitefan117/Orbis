<script lang="ts">
 import CargoIcon from './CargoIcon.svelte';
 import{numberText}from './curriculum';
 import type{PictureNode}from './expression-picture';
 export let node:PictureNode;
 export let visual='fish';
</script>
<span class="node" data-node={node.kind}>
 {#if node.kind==='unknown'}
  <CargoIcon size={48} mark={node.letter}/>
 {:else if node.kind==='units'}
  <span class="unit-tray">
   {#if Number.isInteger(node.count)&&node.count>=0&&node.count<=20}
    {#if node.count===0}<span>0</span>{/if}
    {#each Array(node.count) as _}<CargoIcon kind={visual} size={29}/>{/each}
   {:else}<strong>{numberText(node.count)}</strong><CargoIcon kind={visual} size={32}/>{/if}
  </span>
 {:else if node.kind==='sum'}
  {#each node.parts as part,i}<span class="term">{#if i||part.negative}<strong class="symbol">{part.negative?'−':'+'}</strong>{/if}<svelte:self node={part.node} {visual}/></span>{/each}
 {:else if Number.isInteger(node.count)&&node.count>0&&node.count<=6}
  {#each Array(node.count) as _}<span class="group"><svelte:self node={node.child} {visual}/></span>{/each}
 {:else}<span class="group marked"><strong>{numberText(node.count)}</strong><span class="of">fois</span><svelte:self node={node.child} {visual}/></span>{/if}
</span>
<style>
.node{display:inline-flex;align-items:center;justify-content:flex-start;flex-wrap:wrap;gap:8px;max-width:100%;vertical-align:middle}.term{display:inline-flex;align-items:center;gap:8px;max-width:100%}.unit-tray{display:inline-flex;align-items:center;flex-wrap:wrap;gap:3px;max-width:250px;padding:5px 7px;background:#fff5da80;border:1px solid #b29870;border-radius:12px 16px 11px 14px}.group{display:inline-flex;align-items:center;gap:5px;flex-wrap:wrap;padding:6px;border:2px solid #ad8b5b;border-radius:15px 11px 16px 13px;background:#e6d1a94d;max-width:100%}.marked{font-size:18px}.of{font-size:12px}.symbol{font-size:24px}@media(max-width:600px){.node{gap:5px}.group{padding:4px}.unit-tray{max-width:160px}}
</style>
