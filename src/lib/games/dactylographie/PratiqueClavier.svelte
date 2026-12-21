<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  export let number: number;
  const dispatch = createEventDispatcher();
  type Step = { instruction:string; key:string; ctrl?:boolean; expected?:string; keypad?:boolean };
  const lessons: Record<number, {title:string; theory:string; steps:Step[]}> = {
    61:{title:'Découvrir le pavé numérique',theory:'Active Verr Num. Pose le majeur sur le 5, l’index sur le 4 et l’annulaire sur le 6.',steps:[
      {instruction:'Appuie sur le 5 du pavé numérique.',key:'5',keypad:true},{instruction:'Appuie sur 4.',key:'4',keypad:true},{instruction:'Appuie sur 6.',key:'6',keypad:true},{instruction:'Reviens sur 5.',key:'5',keypad:true}]},
    62:{title:'La rangée supérieure du pavé',theory:'Depuis 4, 5 et 6, monte vers 7, 8 et 9.',steps:[
      {instruction:'Appuie sur 7 avec l’index.',key:'7',keypad:true},{instruction:'Appuie sur 8 avec le majeur.',key:'8',keypad:true},{instruction:'Appuie sur 9 avec l’annulaire.',key:'9',keypad:true},{instruction:'Reviens sur 5.',key:'5',keypad:true}]},
    63:{title:'La rangée inférieure du pavé',theory:'Depuis 4, 5 et 6, descends vers 1, 2 et 3. Le pouce utilise 0.',steps:[
      {instruction:'Appuie sur 1 avec l’index.',key:'1',keypad:true},{instruction:'Appuie sur 2 avec le majeur.',key:'2',keypad:true},{instruction:'Appuie sur 3 avec l’annulaire.',key:'3',keypad:true},{instruction:'Appuie sur 0 avec le pouce.',key:'0',keypad:true}]},
    64:{title:'Calculer avec le pavé numérique',theory:'Les touches +, −, × et ÷ se trouvent autour des chiffres.',steps:[
      {instruction:'Appuie sur le + du pavé.',key:'+',keypad:true},{instruction:'Appuie sur le − du pavé.',key:'-',keypad:true},{instruction:'Appuie sur le × du pavé.',key:'*',keypad:true},{instruction:'Valide avec Entrée du pavé.',key:'Enter',keypad:true}]},
    65:{title:'Se déplacer dans un texte',theory:'Les flèches déplacent le curseur sans supprimer le texte.',steps:[
      {instruction:'Appuie sur la flèche gauche.',key:'ArrowLeft'},{instruction:'Appuie sur la flèche droite.',key:'ArrowRight'},{instruction:'Appuie sur la flèche haut.',key:'ArrowUp'},{instruction:'Appuie sur la flèche bas.',key:'ArrowDown'}]},
    66:{title:'Début et fin de ligne',theory:'Début place le curseur au début de la ligne. Fin le place à la fin.',steps:[
      {instruction:'Appuie sur Début (Home).',key:'Home'},{instruction:'Appuie sur Fin (End).',key:'End'},{instruction:'Reviens avec Début.',key:'Home'}]},
    67:{title:'Effacer et corriger',theory:'Retour arrière efface avant le curseur. Suppr efface après le curseur.',steps:[
      {instruction:'Appuie sur Retour arrière.',key:'Backspace'},{instruction:'Appuie sur Suppr (Delete).',key:'Delete'},{instruction:'Appuie encore sur Retour arrière.',key:'Backspace'}]},
    68:{title:'Sélectionner avec le clavier',theory:'Maintiens Maj et utilise une flèche pour sélectionner du texte.',steps:[
      {instruction:'Sélectionne une lettre vers la gauche avec Maj + flèche gauche.',key:'ArrowLeft',expected:'shift'},{instruction:'Sélectionne vers la droite avec Maj + flèche droite.',key:'ArrowRight',expected:'shift'}]},
    69:{title:'Tout sélectionner',theory:'Ctrl + A sélectionne tout le contenu de la zone active.',steps:[
      {instruction:'Appuie sur Ctrl + A.',key:'a',ctrl:true},{instruction:'Recommence Ctrl + A.',key:'a',ctrl:true}]},
    70:{title:'Copier et coller',theory:'Ctrl + C copie la sélection. Ctrl + V la colle à la position du curseur.',steps:[
      {instruction:'Appuie sur Ctrl + C.',key:'c',ctrl:true},{instruction:'Appuie sur Ctrl + V.',key:'v',ctrl:true},{instruction:'Appuie encore sur Ctrl + V.',key:'v',ctrl:true}]},
    71:{title:'Couper et coller',theory:'Ctrl + X coupe la sélection. Ctrl + V la dépose ailleurs.',steps:[
      {instruction:'Appuie sur Ctrl + X.',key:'x',ctrl:true},{instruction:'Appuie sur Ctrl + V.',key:'v',ctrl:true}]},
    72:{title:'Annuler et enregistrer',theory:'Ctrl + Z annule la dernière action. Ctrl + S enregistre dans de nombreuses applications.',steps:[
      {instruction:'Appuie sur Ctrl + Z.',key:'z',ctrl:true},{instruction:'Appuie sur Ctrl + S.',key:'s',ctrl:true},{instruction:'Appuie encore sur Ctrl + Z.',key:'z',ctrl:true}]}
  };
  let step = 0, errors = 0, started = false, feedback = '';
  $: lesson = lessons[number];
  $: total = lesson.steps.length * 3;
  function handle(event: KeyboardEvent) {
    if (!started || step >= total) return;
    if (event.target instanceof HTMLTextAreaElement) return;
    const target = lesson.steps[step % lesson.steps.length];
    if (['Control','Shift','Alt','AltGraph'].includes(event.key)) return;
    event.preventDefault();
    const ok = event.key.toLowerCase() === target.key.toLowerCase() &&
      (!!target.ctrl === event.ctrlKey) && (target.expected !== 'shift' || event.shiftKey) &&
      (!target.keypad || event.location === KeyboardEvent.DOM_KEY_LOCATION_NUMPAD);
    if (!ok) { errors++; feedback = target.keypad && event.location !== 3 ? 'Utilise la touche du pavé numérique. Vérifie Verr Num.' : 'Essaie encore, en suivant la consigne.'; return; }
    feedback = 'Bien joué !';
    step++;
    if (step === total) dispatch('complete', {number,errors,attempts:errors+step});
  }
</script>

<svelte:window on:keydown={handle}/>
<section class="practice">
  <small>ATELIER CLAVIER · LEÇON {number}</small>
  <h1>{lesson.title}</h1>
  <p>{lesson.theory}</p>
  <p>Objectif : au moins 90 % de réponses justes. Réussis à deux dates différentes pour maîtriser ce geste. La vitesse est sans objectif pour cet atelier.</p>
  {#if !started}
    <button class="primary" on:click={() => started=true}>Commencer l’exercice</button>
  {:else if step < total}
    <p class="step">Geste {step+1} / {total} · passage {Math.floor(step / lesson.steps.length)+1} / 3</p>
    <p class="instruction">{lesson.steps[step % lesson.steps.length].instruction}</p>
    <p aria-live="polite">{feedback}</p>
  {:else}
    <p class="instruction">✓ Exercice terminé</p>
    <p>{errors} erreur(s) · {Math.round(total/(total+errors)*100)} % de réponses justes. Tu peux recommencer pour t’entraîner.</p>
    {#if number >= 65}
      <label for="scratch">Essaie maintenant dans ce texte : déplace le curseur, corrige ou sélectionne des mots.</label>
      <textarea id="scratch" rows="3">Bonjour, je prépare mon matériel pour demain.</textarea>
      <p>Ce texte sert à t’exercer librement et n’est pas évalué.</p>
    {/if}
    <button on:click={() => {step=0;errors=0;started=false;feedback='';}}>Recommencer</button>
  {/if}
  <button on:click={() => dispatch('back')}>Retour au parcours</button>
</section>

<style>
  .practice{padding:2rem;border:1px solid #c9d9df;border-radius:18px;background:white}
  small{color:#116c67;font-weight:700} h1{color:#173c55} p{line-height:1.6}
  .instruction{font-size:1.4rem;font-weight:700;color:#174c69}.step{color:#536a7a}
  label{display:block;font-weight:700} textarea{display:block;box-sizing:border-box;width:100%;max-width:42rem;padding:.75rem;border:1px solid #8da9b8;border-radius:10px;font:inherit}
  button{padding:.8rem 1rem;border-radius:10px;border:1px solid #8da9b8;background:white;font:inherit;margin:.4rem;cursor:pointer}
  .primary{background:#086b65;color:white} button:focus-visible{outline:3px solid #2867b2}
</style>
