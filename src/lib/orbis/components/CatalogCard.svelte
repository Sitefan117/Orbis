<script lang="ts">
  import { statusLabels, type CatalogStatus } from '../catalog/status';

  export let title: string;
  export let description = '';
  export let subject: string;
  export let startingGrade: number | undefined = undefined;
  export let meta = '';
  export let details = '';
  export let status: CatalogStatus | undefined = undefined;
  /** Complete URL, including the deployment base when applicable. */
  export let image: string | undefined = undefined;
  export let href: string;
  export let actionLabel = 'Jouer';
  export let index = 0;
  export let reducedMotion = false;

  let imageFailed = false;
  let launching = false;
  function openCard(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    launching = true;
    window.setTimeout(() => window.location.assign(href), reducedMotion ? 0 : 190);
  }
  $: if (image) imageFailed = false;
  $: statusLabel = status ? statusLabels[status] : undefined;
  $: unfinished = status === 'prototype' || status === 'development';
  $: linkLabel = `${actionLabel} : ${title}${startingGrade ? `, niveau de départ conseillé ${startingGrade}H` : ''}`;
</script>

<article class="catalog-card" class:with-details={details} class:reduced-motion={reducedMotion} class:launching>
  <svg class="diagonals" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path d="M0 0 50 50 M100 0 50 50 M0 100 50 50 M100 100 50 50" />
  </svg>

  <div class="card-stage">
    <a class="card-core card-link" {href} aria-label={linkLabel} onclick={openCard}>
      <div class="card-tabs">
        {#if startingGrade}<span class="card-tab grade-tab">{startingGrade}H</span>{/if}
        <span class="card-tab subject-tab">{subject}</span>
      </div>
      <div class="illustration">
        {#if image && !imageFailed}
          <img src={image} alt="" loading="lazy" decoding="async" onerror={() => imageFailed = true} />
        {:else}
          <div class="placeholder" aria-hidden="true">
            <svg viewBox="0 0 120 120" focusable="false">
              <rect x="31" y="31" width="58" height="58" />
              <circle cx="60" cy="60" r="16" />
              <path d="M17 60H103 M60 17V103" />
              <circle class="placeholder-dot" cx="89" cy="31" r="5" />
            </svg>
            <span>{String(index + 1).padStart(2, '0')}</span>
          </div>
        {/if}
        <i class="screw top-left"></i>
        <i class="screw top-right"></i>
        <i class="screw bottom-left"></i>
        <i class="screw bottom-right"></i>
        {#if meta}<span class="notion image-notion">{meta}</span>{/if}
      </div>
      <div class="title-band">
        <h3 title={title}>{title}</h3>
        {#if description}<p title={description}>{description}</p>{/if}
        {#if details}<p class="details">{details}</p>{/if}
      </div>
      <div class="card-footer">
        <div class="card-meta">
          {#if statusLabel}<span class="status" class:unfinished>{statusLabel}</span>{/if}
        </div>
      </div>
    </a>
  </div>
</article>

<style>
  .catalog-card {
    --card-paper: var(--orbis-paper, #edefec);
    --card-ink: var(--orbis-ink, #20211f);
    --card-line: var(--orbis-line, #c5c9c2);
    --card-accent: var(--orbis-orange, #ee743c);
    --card-surface: var(--orbis-card-surface, #fff);
    --card-muted: var(--orbis-muted, #555a51);
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: max-content;
    width: 100%;
    height: 100%;
    aspect-ratio: .8;
    box-sizing: border-box;
    overflow: hidden;
    background: var(--card-paper);
    color: var(--card-ink);
  }

  .diagonals { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; pointer-events: none; }
  .diagonals path { fill: none; stroke: var(--card-line); stroke-width: 1; vector-effect: non-scaling-stroke; }
  .card-stage { display: grid; place-items: center; flex: 1; min-width: 0; padding: 2.1rem .75rem 2rem; }
  .card-core { position: relative; width: 82%; min-width: min(150px, 100%); max-width: 250px; background: transparent; transition: transform 180ms ease, box-shadow 180ms ease; }
  .card-link { display:block; color:inherit; text-decoration:none; cursor:pointer; }
  .with-details { height: auto; aspect-ratio: auto; }
  .with-details .card-stage { align-items: stretch; }
  .with-details .card-core { display: flex; flex-direction: column; }
  .with-details .title-band { flex: 1; }
  .card-link:focus-visible { outline:3px solid var(--card-accent); outline-offset:4px; }
  .launching .card-core { animation: card-launch 190ms ease-out both; }
  @keyframes card-launch { 50% { transform: translateY(-8px) scale(1.045); } 100% { transform: scale(.985); } }
  .card-tabs { position: absolute; inset-inline: 0; bottom: 100%; z-index: 2; display: flex; justify-content: flex-end; gap: .25rem; }
  .card-tab {
    max-width: 100%; box-sizing: border-box; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    padding: .32rem .55rem .28rem; border: 1px solid var(--card-line); border-bottom: 0;
    background: var(--card-paper); color: var(--card-ink); font-family: var(--orbis-label-font, ui-monospace, monospace); font-size: var(--orbis-card-meta-size, .75rem); line-height: 1.2; font-weight: 700;
  }
  .grade-tab { flex: none; margin-inline-end: auto; }
  .illustration { position: relative; aspect-ratio: 1; overflow: hidden; border: 1px solid var(--card-line); background: var(--card-surface); }
  .illustration img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .screw { position: absolute; display: block; width: 6px; height: 6px; border: 1px solid #6a6d66; border-radius: 50%; background: #f4f5f1; }
  .screw::after { position: absolute; content: ''; top: 2px; left: 1px; width: 4px; height: 1px; background: #73776e; transform: rotate(-35deg); }
  .top-left { top: 5px; left: 5px; }.top-right { top: 5px; right: 5px; }
  .bottom-left { bottom: 5px; left: 5px; }.bottom-right { bottom: 5px; right: 5px; }
  .placeholder { display: grid; position: absolute; inset: 0; place-items: center; background: var(--card-surface); }
  .placeholder svg { width: 65%; height: 65%; fill: none; stroke: var(--card-ink); stroke-width: 1; }
  .placeholder svg rect { fill: var(--card-paper); }
  .placeholder svg .placeholder-dot { fill: var(--card-accent); stroke: var(--card-ink); }
  .placeholder > span { position: absolute; bottom: 1rem; left: 1rem; font: 500 .8rem/1 ui-monospace, monospace; }
  .title-band { padding: .7rem .65rem .65rem; border: 1px solid var(--card-line); border-top: 0; background: var(--card-surface); }
  h3 { min-height: 2.7em; margin: 0; overflow-wrap: anywhere; font-family: var(--orbis-label-font, ui-monospace, monospace); font-size: var(--orbis-card-title-size, 1rem); font-weight: 700; line-height: 1.35; letter-spacing: -.015em; }
  .title-band p { margin: .35rem 0 0; overflow-wrap: anywhere; color: var(--card-muted); font-family: Arial, Helvetica, sans-serif; font-size: var(--orbis-card-body-size, .875rem); line-height: 1.5; }
  .title-band .details { margin-top: .6rem; font-weight: 700; font-size: var(--orbis-card-meta-size, .75rem); }
  .card-footer { position: relative; display: flex; align-items: flex-end; justify-content: space-between; gap: .6rem; min-width: 0; padding: .85rem 0 0; background: transparent; }
  .card-meta { display: flex; flex-direction: column; align-items: flex-start; gap: .35rem; min-width: 0; padding-bottom: .15rem; }
  .notion, .status { max-width: 100%; box-sizing: border-box; overflow-wrap: anywhere; padding: .23rem .4rem; border: 1px solid var(--card-line); background: var(--card-paper); font-family: var(--orbis-label-font, ui-monospace, monospace); font-size: var(--orbis-card-meta-size, .75rem); font-weight: 600; line-height: 1.35; }
  .image-notion { position:absolute; z-index:3; left:0; bottom:0; max-width:100%; border-left:0; border-bottom:0; background:var(--card-paper); }
  .status { color: var(--card-muted); }
  .status.unfinished { border-color: #976243; color: #6f4229; background: #f4e7dc; }
  @media (hover: hover) {
    .catalog-card:hover .card-core { transform: translateY(-3px); box-shadow: 3px 4px 0 rgb(32 33 31 / 10%); }
  }
  .catalog-card:focus-within .card-core { box-shadow: 0 0 0 2px var(--card-accent); }
  .reduced-motion .card-core { transition: none; }
  .reduced-motion:hover .card-core { transform: none; }
  @media (prefers-reduced-motion: reduce) {
    .card-core { transition: none; }
    .launching .card-core { animation:none; }
    .catalog-card:hover .card-core { transform: none; }
  }
  @media (max-width: 380px) {
    .card-stage { padding-inline: .55rem; }
  }
</style>
