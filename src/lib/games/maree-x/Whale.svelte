<script lang="ts">
  export let frame:number;
</script>

<svg viewBox="0 0 180 104" aria-hidden="true">
  <defs>
    <radialGradient id="calf" cx=".35" cy=".2" r=".79">
      <stop stop-color="#98e2ef"/><stop offset=".41" stop-color="#489fc3"/>
      <stop offset=".8" stop-color="#316692"/><stop offset="1" stop-color="#193957"/>
    </radialGradient>
    <linearGradient id="belly" x2="0" y2="1">
      <stop stop-color="#fff5ce"/><stop offset="1" stop-color="#c1aea3"/>
    </linearGradient>
    <filter id="stipples">
      <feTurbulence baseFrequency=".36" numOctaves="3" seed="12"/>
      <feComposite in2="SourceGraphic" operator="in"/>
      <feBlend in2="SourceGraphic" mode="soft-light"/>
    </filter>
  </defs>
  <g fill="url(#calf)" filter="url(#stipples)">
    <path transform={'rotate('+[0,12,22,10,-8,-16][frame%6]+' 129 58)'}
      d="M118 51 Q143 54 134 34 C107 36 103 13 111 13 Q133 11 141 26 C146 7 172 4 171 14 Q170 34 148 36 Q149 67 119 73Z"/>
    <path d="M6 57 C3 16 42 4 72 8 C110 12 105 53 139 49 Q144 71 107 83 C72 104 10 101 6 57Z"/>
    <path fill="url(#belly)" d="M9 65 Q27 79 61 61 Q91 79 119 77 C90 101 23 106 9 65Z"/>
    <path stroke="#b19274" stroke-width="2" fill="none" d="M24 71 Q27 82 35 88 M36 70 Q40 85 51 93 M49 67 Q55 84 70 94"/>
    <path stroke="#233550" stroke-linecap="round" stroke-width="4" fill="none" d="M10 64 Q31 79 61 59"/>
    <path transform={'rotate('+[0,12,23,9,-6,-12][frame%6]+' 85 64)'} d="M78 66 Q88 50 117 78 Q123 94 98 88 Q77 81 78 66"/>
  </g>
  <ellipse cx="70" cy="56" rx="8" ry="4" fill="#ee9c86"/>
  <ellipse cx="58" cy="44" rx="7" ry={frame===23?1:8} fill="#16293a"/>
  {#if frame!==23}<circle cx="56" cy="41" r="2.5" fill="#fff"/>{/if}
  <path d="M24 27 Q34 17 47 17" stroke="#dcfaff" stroke-width="5" opacity=".58" fill="none" stroke-linecap="round"/>
  <g fill="#a2d9e3"><circle cx="90" cy="33" r="4"/><circle cx="99" cy="40" r="3"/><circle cx="89" cy="43" r="2"/></g>
</svg>
