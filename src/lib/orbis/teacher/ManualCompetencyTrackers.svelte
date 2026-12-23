<script lang="ts">
  import { onMount } from 'svelte';
  import CompetencyTracker from './CompetencyTracker.svelte';
  import { defaultManualStudents, loadManualStudents, saveManualStudents, type ManualStudent } from './manual-competency-storage';

  let students = $state<ManualStudent[]>(defaultManualStudents());

  onMount(() => {
    students = loadManualStudents(localStorage);
  });

  function updateStudents(next: ManualStudent[]) {
    saveManualStudents(localStorage, next);
    students = next;
  }
</script>

<CompetencyTracker {students} onStudentsChange={updateStudents} />
<CompetencyTracker scope="espace" {students} onStudentsChange={updateStudents} />
