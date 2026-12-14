<script lang="ts">
  import {base} from '$app/paths';
  import type {CoachPose} from './coach';
  export let pose:CoachPose='explain';
  export let size=112;
  const positions={explain:'0% 0%',praise:'100% 0%',think:'0% 100%',clap:'100% 100%'};
</script>
<span class="noireau" role="img" aria-label={`Noireau ${pose==='praise'||pose==='clap'?'te félicite':pose==='think'?'t’encourage':'explique'}`} style={`width:${size}px;height:${size*1.5}px;background-image:url('${base}/jeux/maree-x/noireau-clay.png');background-position:${positions[pose]}`}></span>
<style>.noireau{display:block;flex-shrink:0;background-size:200% 200%;background-repeat:no-repeat;filter:drop-shadow(2px 4px 2px #18353c33);pointer-events:none}</style>
