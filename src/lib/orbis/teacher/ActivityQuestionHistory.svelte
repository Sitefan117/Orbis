<script lang="ts">
  import type { ActivityQuestion } from './activity-question-history';
  import { formatActivityDuration as time } from './activity-duration';
  const displayTime = (seconds: number) => time(Math.round(seconds * 10) / 10);

  let { questions, selectedEventId }: { questions: ActivityQuestion[]; selectedEventId?: string } = $props();

</script>

{#if questions.length}
  <div class="question-history">
    {#each questions as question (question.id)}
      {@const durations = question.history.flatMap(attempt => attempt.durationSeconds === null ? [] : [attempt.durationSeconds])}
      <article class="question-card">
        {#if question.label}<span class="question-meta">{question.label}</span>{/if}
        <h5>{question.prompt}</h5>
        <p><strong>Attendu</strong> {question.expected} · <strong>{question.correctAttempts} / {question.attempts}</strong> juste(s)</p>
        {#if durations.length}
          <p><strong>Temps mesuré sur la question</strong> {displayTime(durations.reduce((sum, value) => sum + value, 0))}
            {#if durations.length < question.history.length} · {durations.length} essai(s) mesuré(s){/if}
          </p>
        {/if}
        {#if question.incomplete}<p>Les premiers essais n’ont pas tous été enregistrés.</p>{/if}
        <ol aria-label="Essais dans l’ordre">
          {#each question.history as attempt (attempt.id)}
            <li value={attempt.recordedNumber} class:chosen={!!selectedEventId && attempt.eventId === selectedEventId}>
              <span><strong>{attempt.response}</strong> · {attempt.correct ? 'Juste' : 'Incorrect'}</span>
              {#if attempt.stage}<span> · {attempt.stage === 'first' ? 'Premier rendu' : 'Reprise'}</span>{/if}
              {#if attempt.durationSeconds !== null}
                <span> · {displayTime(attempt.durationSeconds)}</span>
              {:else if attempt.blockDurationSeconds !== null}
                <span> · Temps du bloc {displayTime(attempt.blockDurationSeconds)}</span>
              {:else}
                <span> · Temps non mesuré</span>
              {/if}
              {#if selectedEventId && attempt.eventId === selectedEventId}<span class="selection-label"> · Envoi sélectionné</span>{/if}
            </li>
          {/each}
        </ol>
      </article>
    {/each}
  </div>
{:else}
  <p>Aucun détail de réponse synchronisé pour cette activité.</p>
{/if}

<style>
  .question-history { display:grid; gap:.65rem; margin:.7rem 0; }
  .question-card { border:1px solid #788caa66; border-radius:.65rem; padding:.65rem .8rem; }
  .question-card h5 { font-size:1rem; line-height:1.5; margin:.25rem 0 .45rem; }
  .question-card p { margin:.25rem 0; }
  .question-meta { font-size:.85rem; }
  ol { margin:.45rem 0 0; padding-left:1.5rem; }
  li { padding:.2rem .3rem; }
  .chosen { background:#48a99322; border-left:.18rem solid #57bbaa; }
  .selection-label { font-size:.82rem; }
</style>
