<script lang="ts">
  import CargoIcon from './CargoIcon.svelte';
  import {near,numberText,term}from './curriculum';
  export let coefficient=0;
  export let constant=0;
  export let visual='coin';
  export let showObjects=true;
  $: wholeCoefficient=near(coefficient,Math.round(coefficient));
  $: wholeConstant=near(constant,Math.round(constant));
  $: unit=visual==='signed'?'signed':visual==='rope'?'rope':visual==='fish'||visual==='crate'?'fish':'coin';
</script>
<div class="equation-side">
  <strong class="formula">{term(coefficient,constant)}</strong>
  {#if showObjects}<div class="objects" aria-label={term(coefficient,constant)}>
    {#if !near(coefficient,0)}
      <span class="quantity" class:negative={coefficient<0}>
        {#if wholeCoefficient&&Math.abs(coefficient)<=7}
          {#if coefficient<0}<span>−</span>{/if}
          {#each Array(Math.round(Math.abs(coefficient))) as _}<CargoIcon size={34}/>{/each}
        {:else}<span>{numberText(coefficient)} fois</span><CargoIcon size={34}/>{/if}
      </span>
    {/if}
    {#if !near(constant,0)}
      {#if !near(coefficient,0)}<span>{constant<0?'−':'+'}</span>{/if}
      <span class="quantity" class:negative={constant<0}>
        {#if constant<0&&near(coefficient,0)}<span>−</span>{/if}
        {#if wholeConstant&&Math.abs(constant)<=24}
          {#each Array(Math.round(Math.abs(constant))) as _}<CargoIcon kind={unit} size={20}/>{/each}
        {:else}<span>{numberText(Math.abs(constant))} ·</span><CargoIcon kind={unit} size={28}/>{/if}
      </span>
    {/if}
  </div>
{/if}</div>
<style>
.equation-side{flex:1;min-width:0;text-align:center}.formula{font-size:clamp(22px,3vw,34px);line-height:1.5;display:block}.objects{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px;min-height:42px}.quantity{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px;max-width:240px;padding:3px;font-size:17px}.negative{background:#c3e2e8;border:2px dashed #577c87;border-radius:9px}@media(max-width:600px){.formula{font-size:20px}.quantity{max-width:135px}}
</style>
