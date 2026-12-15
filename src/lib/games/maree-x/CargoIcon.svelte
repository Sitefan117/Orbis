<script lang="ts">
  import {base}from '$app/paths';
  export let kind = 'crate';
  export let size = 38;
  export let label = '';
  export let mark='x';
  $: asset=({crate:'unknown-crate',fish:'unit-fish',coin:'unit-coin',meal:'unit-biscuit'} as Record<string,string>)[kind];
</script>
{#if asset}
<span class="clay-object" style={`width:${size}px;height:${size}px`} role="img" aria-label={label||({crate:mark==='x'?'Quantité inconnue x':'Quantité inconnue',fish:'Poisson',coin:'Pièce',meal:'Biscuit'}[kind]||'Objet')}>
 <img src={`${base}/jeux/maree-x/objects/${asset}.png`} alt="" width={size} height={size} draggable="false"/>
 {#if kind==='crate'}<b style={`font-size:${size*.4}px`} aria-hidden="true">{mark}</b>{/if}
</span>
{:else}
<svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={label || ({crate:'Caisse inconnue',fish:'Poisson',meal:'Biscuit',coin:'Pièce',rope:'Corde',signed:'Degré'}[kind] || 'Objet')}>
  <defs><filter id={'clay-'+kind}><feTurbulence baseFrequency=".16" numOctaves="2" result="noise" seed="5"/><feComposite in="noise" in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="soft-light"/></filter></defs>
  <g stroke="#493e35" stroke-width="2.5" stroke-linejoin="round" filter={'url(#clay-'+kind+')'}>
  {#if kind === 'fish'}<path d="M8 32 Q27 6 50 30 L61 19 L59 45 L49 35 Q26 57 8 32Z" fill="#55aca0"/><circle cx="19" cy="28" r="3" fill="#182e40"/><path d="M31 20 Q24 31 32 43" fill="none"/>
  {:else if kind === 'meal'}<path d="M13 16 Q32 3 49 15 Q64 35 46 53 Q23 65 9 44 Q3 30 13 16Z" fill="#e6b56c"/>{#each [[23,20],[40,24],[26,39],[43,42],[15,32]] as p}<circle cx={p[0]} cy={p[1]} r="3" fill="#925a36"/>{/each}
  {:else if kind === 'coin'}<ellipse cx="32" cy="34" rx="25" ry="24" fill="#cc842e"/><ellipse cx="30" cy="29" rx="23" ry="23" fill="#f4c365"/><circle cx="30" cy="29" r="16" fill="none"/><path d="M24 25 Q32 17 36 26 Q35 33 25 34 L34 39" fill="none"/>
  {:else if kind === 'rope'}<path d="M15 49 C-9 13 54 -3 53 24 C50 43 12 23 14 42 C19 60 53 52 51 35" fill="none" stroke="#d8b57b" stroke-width="10"/><path d="M15 49 C-9 13 54 -3 53 24 C50 43 12 23 14 42 C19 60 53 52 51 35" fill="none" stroke="#86623d" stroke-width="2" stroke-dasharray="3 4"/>
  {:else if kind === 'signed'}<rect x="24" y="7" width="16" height="42" rx="8" fill="#e6eceb"/><circle cx="32" cy="47" r="13" fill="#68b0ca"/><path d="M32 43 V22" stroke="#326b94" stroke-width="6"/><path d="M43 16 H51 M43 27 H48 M43 38 H51"/>
  {:else}<path d="M8 16 L46 10 L57 19 L55 53 L17 57 L7 47Z" fill="#c5844f"/><path d="M8 16 L18 24 L57 19 M18 24 L17 57" fill="none"/><path d="M14 15 L23 23 L23 54 M40 12 L49 20 L48 54" stroke="#e9bb78" stroke-width="6"/><text x="33" y="44" text-anchor="middle" stroke="none" fill="#292d39" font-size="25" font-weight="800">x</text>{/if}
  </g>
</svg>

{/if}
<style>
.clay-object{display:inline-block;position:relative;vertical-align:middle;flex-shrink:0}.clay-object img{display:block;object-fit:contain;width:100%;height:100%;user-select:none}.clay-object b{position:absolute;left:39%;top:59%;transform:translate(-50%,-50%);color:#263c3c;font-family:'Andika',Verdana,sans-serif;font-weight:700;line-height:1}
</style>
