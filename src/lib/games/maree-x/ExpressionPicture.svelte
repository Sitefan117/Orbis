<script lang="ts">
 import NodePicture from './NodePicture.svelte';
 import CargoIcon from './CargoIcon.svelte';
 import{pictureExpression,pictureDescription}from './expression-picture';
 export let expression='';
 export let visual='fish';
 export let legend=true;
 $: model=pictureExpression(expression);
</script>
{#if model}
 <div class="expression-picture" role="img" aria-label={pictureDescription(model)}>
  <div class="relation" aria-hidden="true"><NodePicture node={model.left} {visual}/>{#if model.sign&&model.right}<strong class="relation-sign">{model.sign}</strong><NodePicture node={model.right} {visual}/>{/if}</div>
  {#if legend&&expression.includes('x')}<p class="legend"><CargoIcon size={30}/><span>Une caisse vaut x. Toutes les caisses ont la même valeur.</span></p>{/if}
 </div>
{/if}
<style>
.expression-picture{width:100%;min-width:0;margin-top:12px}.relation{display:flex;align-items:center;justify-content:flex-start;flex-wrap:wrap;gap:14px}.relation-sign{font-size:30px}.legend{display:flex;align-items:center;gap:8px;margin:12px 0 0;font-size:12px;line-height:1.55;color:#4e5842}.legend>span{max-width:350px}
</style>
