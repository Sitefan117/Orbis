<script lang="ts">
 import {browser} from '$app/environment';
 import {page} from '$app/stores';
 import Game from '$lib/games/maree-x/Game.svelte';
 import Journal from '$lib/games/maree-x/Journal.svelte';
 $: mode=browser?$page.url.searchParams.get('atelier')??'':'';
 $: n=browser?Number($page.url.searchParams.get('zone')):0;
 $: zone=Number.isInteger(n)&&n>=0&&n<16?n:0;
</script>
{#if ['guide','cahier','bilan','revision'].includes(mode)}
 {#key mode+zone}<Journal {mode} {zone}/>{/key}
{:else}<Game />{/if}
