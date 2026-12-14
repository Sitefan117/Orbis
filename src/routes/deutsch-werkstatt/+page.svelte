<script lang="ts">
  import { base } from '$app/paths';
  import { onDestroy, onMount } from 'svelte';
  import { getStudentName } from '$lib/orbis/identity/local-student';
  import { recordGameActivity, recordGameProgress } from '$lib/orbis/tracking/client';
  import { createGameProgressService } from '$lib/orbis/persistence/game-services';
  import { museumEntries, museumThemes, wortschatz6H, wortschatz6HThemes, type WordListEntry } from '$lib/deutsch-werkstatt/wordlists';
  import type { ResponseDetail } from '$lib/orbis/results/contract';

  type Mode = 'hangman' | 'image-word' | 'word-image' | 'quiz' | 'rebuild' | 'hidden' | 'match' | 'syllables' | 'sentences';
  type Stage = 'menu' | 'play' | 'result';
  type Mastery = 'nouveau' | 'a_decouvrir' | 'fragile' | 'consolider' | 'solide';
  type WordProgress = { status: Mastery; attempts: number; correct: number; errors: number; streak: number; nextReview?: string };
  type Word = WordListEntry & { plural?: string; sentence: string; hint: string; image: string; parts?: string[] };

  const allWords: Word[] = [...wortschatz6H, ...museumEntries].map((entry) => ({
    ...entry,
    sentence: entry.de,
    hint: entry.source === 'Musée des mots' ? entry.definition ?? 'Vocabulaire thématique.' : `${entry.section} · Wortschatz ${entry.level}`,
    image: 'typography-workbench.png',
    parts: entry.de.replace(/^(der|die|das)\s+/i, '').split(/\s+/)
  }));
  const allThemes = [...wortschatz6HThemes, ...museumThemes];

  const modes: Array<{ id: Mode; number: string; title: string; detail: string; icon: string }> = [
    { id: 'hangman', number: '01', title: 'Le pendu de l’atelier', detail: 'Déduis le mot, lettre après lettre.', icon: '⌁' },
    { id: 'image-word', number: '02', title: 'Image → mot', detail: 'Lis la scène et choisis le mot allemand.', icon: '▧' },
    { id: 'word-image', number: '03', title: 'Mot → image', detail: 'Associe le mot à la bonne situation.', icon: '▤' },
    { id: 'quiz', number: '04', title: 'Contrôle qualité', detail: 'Un quiz rapide sur le vocabulaire.', icon: '✓' },
    { id: 'rebuild', number: '05', title: 'Remonte le mot', detail: 'Replace les lettres dans le bon ordre.', icon: '↗' },
    { id: 'hidden', number: '06', title: 'Mots cachés', detail: 'Repère la bonne pièce dans la grille.', icon: '⌕' },
    { id: 'match', number: '07', title: 'Poste d’association', detail: 'Relie français et allemand.', icon: '⇄' },
    { id: 'syllables', number: '08', title: 'Ligne des syllabes', detail: 'Assemble les modules sonores.', icon: '▦' },
    { id: 'sentences', number: '09', title: 'Atelier de phrases', detail: 'Complète une phrase naturelle.', icon: 'Aa' }
  ];
  const modeImages: Record<Mode, string> = { hangman: 'rail-signal.png', 'image-word': 'factory-hero.png', 'word-image': 'typography-workbench.png', quiz: 'rail-signal.png', rebuild: 'typography-workbench.png', hidden: 'factory-hero.png', match: 'rail-signal.png', syllables: 'typography-workbench.png', sentences: 'factory-hero.png' };
  const masteryLabels: Record<Mastery, string> = { nouveau: 'Nouveau', a_decouvrir: 'À découvrir', fragile: 'Fragile', consolider: 'À consolider', solide: 'Solide' };
  const letters = [...'abcdefghijklmnopqrstuvwxyzäöüß'];

  let stage: Stage = 'menu';
  let themesOpen = false;
  let activeMode: Mode = 'quiz';
  let selectedThemes = [...wortschatz6HThemes, ...museumThemes];
  let currentIndex = 0;
  let score = 0;
  let errors = 0;
  let attempts = 0;
  let student = 'Explorateur';
  let voiceEnabled = false;
  let answer = '';
  let selected = '';
  let selectedFrench = '';
  let feedback = '';
  let shuffledLetters: string[] = [];
  let progress: Record<string, WordProgress> = {};
  let reviewMode = false;
  let responseDetails: ResponseDetail[] = [];
  let submitted = false;
  let audioAvailable = false;
  let activeAudio: HTMLAudioElement | null = null;

  $: selectedWords = allWords.filter((word) => selectedThemes.includes(word.theme));
  $: reviewWords = selectedWords.filter((word) => {
    const state = progress[word.id];
    return Boolean(state && state.status !== 'solide' && (state.errors > 0 || (state.nextReview && new Date(state.nextReview) <= new Date())));
  }).sort((a, b) => (progress[b.id]?.errors ?? 0) - (progress[a.id]?.errors ?? 0));
  $: words = reviewMode && reviewWords.length ? reviewWords : selectedWords;
  $: currentWord = words.length ? words[currentIndex % words.length] : allWords[0];
  $: currentMode = modes.find((mode) => mode.id === activeMode) ?? modes[0];
  $: options = makeOptions(currentWord, activeMode);
  $: progressCount = Object.values(progress).filter((value) => value.status === 'solide').length;
  $: prompt = promptFor(activeMode, currentWord);

  onMount(async () => {
    student = getStudentName('Explorateur');
    audioAvailable = true;
    const loaded = await createGameProgressService(student, 'deutsch_werkstatt').loadProgress();
    if (loaded.ok && loaded.value?.state) {
      const state = loaded.value.state as { progress?: Record<string, WordProgress>; selectedThemes?: string[]; responseDetails?: ResponseDetail[] };
      if (state.progress) progress = state.progress;
      if (state.selectedThemes?.length) selectedThemes = state.selectedThemes.filter((theme) => allThemes.includes(theme));
      if (state.responseDetails) responseDetails = state.responseDetails;
    }
  });
  onDestroy(() => { activeAudio?.pause(); });

  function normalize(value: string) { return value.trim().toLocaleLowerCase('de-DE').replace(/ß/g, 'ss'); }
  function pickWord() { return words[Math.floor(Math.random() * words.length)]; }
  function makeOptions(word: Word, mode: Mode) {
    const others = words.filter((item) => item.id !== word.id).sort(() => Math.random() - 0.5).slice(0, 3);
    if (mode === 'word-image') return [word.fr, ...others.map((item) => item.fr)].sort(() => Math.random() - 0.5);
    return [word.de, ...others.map((item) => item.de)].sort(() => Math.random() - 0.5);
  }
  function promptFor(mode: Mode, word: Word) {
    if (mode === 'image-word') return `Quelle étiquette allemande correspond à « ${word.fr} » ?`;
    if (mode === 'word-image') return `Quelle image correspond à « ${word.de} » ?`;
    if (mode === 'sentences') return `Complète la phrase avec le mot allemand pour « ${word.fr} ».`;
    if (mode === 'rebuild' || mode === 'syllables') return `Reconstruis : ${word.fr}`;
    return `Trouve le mot allemand pour « ${word.fr} ».`;
  }
  function sentenceFor(word: Word) {
    if (word.article) return `Ich lerne heute ${word.article} _____.`;
    return 'Heute übe ich: _____. ';
  }
  function start(mode: Mode) {
    reviewMode = false; activeMode = mode; stage = 'play'; currentIndex = 0; score = 0; errors = 0; attempts = 0; submitted = false; feedback = ''; answer = ''; selected = ''; selectedFrench = '';
    shuffledLetters = activeMode === 'rebuild' ? currentWord.de.replace(/^der |^die |^das /i, '').split('').sort(() => Math.random() - 0.5) : (currentWord.parts ?? []);
    if (voiceEnabled) playWord();
  }
  function audioPathFor(word: Word) {
    const folder = word.source === 'Musée des mots' ? 'museum-thorsten-130' : 'thorsten-130';
    return `${base}/audio/deutsch-werkstatt/${folder}/${word.id}.wav`;
  }
  function playWord(force = true) {
    if (!force && !voiceEnabled) return;
    activeAudio?.pause();
    activeAudio = new Audio(audioPathFor(currentWord));
    activeAudio.play().catch(() => {
      // Secours uniquement si le fichier local ne peut pas être lu.
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(currentWord.de);
        utterance.lang = 'de-DE';
        utterance.rate = 0.78;
        window.speechSynthesis.speak(utterance);
      }
    });
  }
  function guessValue() {
    if (activeMode === 'hangman' || activeMode === 'quiz' || activeMode === 'image-word' || activeMode === 'word-image' || activeMode === 'hidden') return selected;
    if (activeMode === 'match') return selected;
    if (activeMode === 'rebuild') return `${currentWord.article ? `${currentWord.article} ` : ''}${answer}`.trim();
    if (activeMode === 'syllables') return `${currentWord.article ? `${currentWord.article} ` : ''}${answer}`.trim();
    return answer;
  }
  function isCorrect(value: string) {
    const expected = [currentWord.de, currentWord.article ? `${currentWord.article} ${currentWord.de.replace(`${currentWord.article} `, '')}` : currentWord.de];
    return expected.some((item) => normalize(item) === normalize(value)) || (activeMode === 'sentences' && normalize(value) === normalize(currentWord.de));
  }
  function submitAnswer() {
    const value = guessValue(); if (!value) return; attempts += 1;
    if (isCorrect(value)) { score += attempts === 1 ? 1 : 0; feedback = '✓ Richtig ! Bonne réponse.'; updateMastery(true); playWord(); }
    else { errors += 1; feedback = attempts >= 2 ? 'Pas encore. Écoute le mot et vérifie les lettres.' : 'Pas encore. Essaie encore.'; updateMastery(false); }
  }
  function updateMastery(success: boolean) {
    const old = progress[currentWord.id] ?? { status: 'nouveau' as Mastery, attempts: 0, correct: 0, errors: 0, streak: 0 };
    const order: Mastery[] = ['nouveau', 'a_decouvrir', 'fragile', 'consolider', 'solide'];
    const at = order.indexOf(old.status);
    const nextStatus = success ? order[Math.min(order.length - 1, at + 1)] : order[Math.max(1, at - 1)];
    const nextReview = new Date(Date.now() + (success ? 2 * 86_400_000 : 10 * 60_000)).toISOString();
    progress = { ...progress, [currentWord.id]: { status: nextStatus, attempts: old.attempts + 1, correct: old.correct + (success ? 1 : 0), errors: old.errors + (success ? Math.max(0, attempts - 1) : 1), streak: success ? old.streak + 1 : 0, nextReview } };
    const detail: ResponseDetail = { questionIndex: responseDetails.length, questionId: currentWord.id, skillId: currentWord.id, category: currentWord.theme, prompt, response: success ? guessValue() : '', expected: currentWord.de, correct: success, attempts, hintsUsed: 0, ...(success ? {} : { errorFamily: 'mot-a-revoir' }) };
    responseDetails = [...responseDetails, detail].slice(-100);
    void recordGameActivity({ studentName: student, gameId: 'deutsch_werkstatt', activityId: activeMode, correctCount: success ? 1 : 0, questionCount: 1, errorCount: success ? Math.max(0, attempts - 1) : 1, errorFamilies: success ? [] : ['mot-a-revoir'], responseDetails: [detail], metadata: { wordId: currentWord.id, theme: currentWord.theme, source: currentWord.source, status: nextStatus, nextReview } });
    recordGameProgress({ studentName: student, gameId: 'deutsch_werkstatt', state: { progress, selectedThemes, responseDetails }, formatVersion: 1, summary: { label: `Deutsch Werkstatt · ${progressCount} mots solides`, completed: progressCount, total: allWords.length } });
  }
  function next() {
    if (!feedback) return; if (currentIndex >= 9) { stage = 'result'; sendResult(); return; }
    currentIndex += 1; answer = ''; selected = ''; selectedFrench = ''; feedback = ''; attempts = 0;
    shuffledLetters = activeMode === 'rebuild' ? currentWord.de.replace(/^der |^die |^das /i, '').split('').sort(() => Math.random() - 0.5) : (currentWord.parts ?? []);
    if (voiceEnabled) playWord();
  }
  async function sendResult() {
    if (submitted) return; submitted = true;
    recordGameProgress({ studentName: student, gameId: 'deutsch_werkstatt', state: { progress, selectedThemes, responseDetails }, formatVersion: 1, summary: { label: `Deutsch Werkstatt · ${progressCount} mots solides`, completed: progressCount, total: allWords.length } });
  }
  function chooseLetter(letter: string) { answer += letter; shuffledLetters = shuffledLetters.filter((item, index) => index !== shuffledLetters.indexOf(letter)); }
  function chooseFrench(fr: string) { selectedFrench = fr; selected = words.find((item) => item.fr === fr)?.de ?? ''; }
  function toggleTheme(theme: string) {
    selectedThemes = selectedThemes.includes(theme) ? selectedThemes.filter((item) => item !== theme) : [...selectedThemes, theme];
    currentIndex = 0;
    feedback = '';
  }
  function selectAllThemes() { selectedThemes = [...allThemes]; currentIndex = 0; }
  function clearThemes() { selectedThemes = [wortschatz6HThemes[0]]; currentIndex = 0; }
  function startReview() { reviewMode = true; activeMode = 'quiz'; stage = 'play'; currentIndex = 0; score = 0; errors = 0; attempts = 0; feedback = ''; answer = ''; selected = ''; selectedFrench = ''; }
</script>

<svelte:head><title>Deutsch Werkstatt — die Wörterfabrik</title><meta name="description" content="Jeu d’allemand pour apprendre le vocabulaire en jouant." /></svelte:head>

<div class="werkstatt-page">
  <header class="werkstatt-header"><a class="back-link" href={`${base}/`}>← QG Orbis</a><div><span class="eyebrow">ORBiS · ALLEMAND · 12–16 ANS</span><h1>Deutsch Werkstatt</h1><p>die Wörterfabrik · apprendre, assembler, réutiliser</p></div><div class="header-stamp">WERK<br /><strong>08</strong></div></header>
  {#if stage === 'menu'}
    <main class="werkstatt-main">
      <section class="theme-picker" aria-label="Listes de vocabulaire">
        <div class="theme-toolbar"><button class="secondary" aria-expanded={themesOpen} aria-controls="workshop-themes" onclick={() => themesOpen = !themesOpen}>Choisir les thèmes <span aria-hidden="true">{themesOpen ? '▴' : '▾'}</span></button><span>{selectedThemes.length} thèmes · {selectedWords.length} entrées</span></div>
        {#if themesOpen}
          <div id="workshop-themes">
            <p>Coche les thèmes que tu souhaites travailler. Tu peux en choisir plusieurs.</p>
            <div class="list-actions"><button class="secondary" onclick={selectAllThemes}>Tout sélectionner</button><button class="secondary" onclick={clearThemes}>Garder un seul thème</button></div>
            <div class="theme-columns">
              <fieldset><legend>Wortschatz · 6H</legend>{#each wortschatz6HThemes as theme}<label><input type="checkbox" checked={selectedThemes.includes(theme)} onchange={() => toggleTheme(theme)} /><span>{theme}</span></label>{/each}</fieldset>
              <fieldset><legend>Musée des mots · Les essentiels</legend>{#each museumThemes.slice(0, Math.ceil(museumThemes.length / 2)) as theme}<label><input type="checkbox" checked={selectedThemes.includes(theme)} onchange={() => toggleTheme(theme)} /><span>{theme}</span></label>{/each}</fieldset>
              <fieldset><legend>Musée des mots · Pour aller plus loin</legend>{#each museumThemes.slice(Math.ceil(museumThemes.length / 2)) as theme}<label><input type="checkbox" checked={selectedThemes.includes(theme)} onchange={() => toggleTheme(theme)} /><span>{theme}</span></label>{/each}</fieldset>
            </div>
          </div>
        {/if}
      </section>
      <details class="dynamic-lists"><summary>Mes listes dynamiques <span>{reviewWords.length} mots à revoir</span></summary><p>Retrouve les mots difficiles des thèmes sélectionnés et entraîne-toi à nouveau.</p><button class="secondary" onclick={startReview} disabled={!reviewWords.length}>Réviser mes mots difficiles</button></details>
      <section class="workshop-welcome"><div><span class="eyebrow">WILLKOMMEN IN DER WERKSTATT</span><h2>Choisis ton poste de travail.</h2><p>Huit machines pour apprendre les mots, à ton rythme.</p></div><button class="voice-button" onclick={() => voiceEnabled = !voiceEnabled} aria-pressed={voiceEnabled}>🔊 Lecture : {voiceEnabled ? 'activée' : 'désactivée'}</button></section>
      <nav class="machine-gallery" aria-label="Choisir un jeu">
        {#each modes.slice(0, 8) as mode, index}
          <button class="workshop-machine" onclick={() => start(mode.id)} disabled={!selectedWords.length}>
            <span class="machine-picture" aria-hidden="true" style:background-image={`url('${base}/images/deutsch-werkstatt/workshop-machines.png')`} style:background-position={`${(index % 4) * 100 / 3}% ${Math.floor(index / 4) * 100}%`}></span>
            <span class="machine-caption"><span class="machine-number">{mode.number}</span><strong>{mode.title}</strong></span>
          </button>
        {/each}
      </nav>
    </main>
  {:else if stage === 'play'}
    <main class="werkstatt-main play-main"><div class="play-top"><button class="secondary" onclick={() => stage = 'menu'}>← Postes</button><div><span class="eyebrow">POSTE {currentMode.number} · QUESTION {currentIndex + 1}/10</span><h2>{currentMode.title}</h2></div><button class="voice-button" onclick={() => playWord()} disabled={!audioAvailable}>◖)) Écouter le mot</button></div><div class="play-layout"><section class="exercise-card"><div class="exercise-heading"><span class="mode-icon">{currentMode.icon}</span><div><span class="eyebrow">{currentWord.article ? `${currentWord.article} · ${currentWord.plural}` : 'VERBE À L’INFINITIF'}</span><h3>{prompt}</h3><button class="inline-audio" onclick={() => playWord()}>🔊 Écouter</button></div></div>{#if activeMode === 'hangman'}<div class="hangman-word">{currentWord.de.split('').map((letter) => answer.toLocaleLowerCase().includes(letter.toLocaleLowerCase()) ? letter : '＿').join(' ')}</div><div class="letter-grid">{#each letters as letter}<button class="letter" onclick={() => answer += letter} disabled={answer.includes(letter)}>{letter}</button>{/each}</div>{:else if activeMode === 'rebuild'}<div class="answer-line">{answer || '…'}</div><div class="letter-grid">{#each shuffledLetters as letter}<button class="letter" onclick={() => chooseLetter(letter)}>{letter}</button>{/each}</div><button class="secondary" onclick={() => { answer = ''; shuffledLetters = currentWord.de.replace(/^der |^die |^das /i, '').split('').sort(() => Math.random() - 0.5); }}>Réinitialiser</button>{:else if activeMode === 'syllables'}<div class="answer-line">{answer || '…'}</div><div class="syllable-grid">{#each shuffledLetters as part}<button class="syllable" onclick={() => { answer += part; shuffledLetters = shuffledLetters.filter((item) => item !== part); }}>{part}</button>{/each}</div>{:else if activeMode === 'sentences'}<p class="sentence-prompt">{sentenceFor(currentWord)}</p><input class="answer-input" bind:value={answer} placeholder="Écris la réponse allemande" onkeydown={(event) => event.key === 'Enter' && submitAnswer()} />{:else if activeMode === 'match'}<div class="match-grid"><div>{#each words.slice(0, 4) as item}<button class:chosen={selectedFrench === item.fr} onclick={() => chooseFrench(item.fr)}>{item.fr}</button>{/each}</div><div>{#each options as option}<button class:chosen={selected === option} onclick={() => selected = option}>{option}</button>{/each}</div></div>{:else if activeMode === 'word-image'}<img class="exercise-image" src={`${base}/images/deutsch-werkstatt/${currentWord.image}`} alt="Illustration de vocabulaire" /><div class="option-grid">{#each options as option}<button class:chosen={selected === option} onclick={() => selected = option}>{option}</button>{/each}</div>{:else}<div class="visual-prompt"><img src={`${base}/images/deutsch-werkstatt/${modeImages[activeMode]}`} alt="Décor de l’atelier linguistique" /><div><strong>{currentWord.fr}</strong><span>{currentWord.hint}</span></div></div><div class="option-grid">{#each options as option}<button class:chosen={selected === option} onclick={() => selected = option}>{option}</button>{/each}</div>{/if}<div class="exercise-actions"><button class="primary" onclick={submitAnswer} disabled={!!feedback}>Vérifier la pièce</button>{#if feedback}<div class:good={feedback.startsWith('✓')} class="feedback">{feedback}</div><button class="secondary" onclick={next}>Pièce suivante →</button>{/if}</div></section><aside class="workshop-aside"><img src={`${base}/images/deutsch-werkstatt/rail-signal.png`} alt="Signal de l’atelier" /><span class="eyebrow">CONSIGNE</span><p>{currentWord.hint}</p><div class="mastery-box"><strong>{masteryLabels[progress[currentWord.id]?.status ?? 'nouveau']}</strong><span>niveau de maîtrise</span></div><button class="voice-button" onclick={() => voiceEnabled = !voiceEnabled} aria-pressed={voiceEnabled}>◖)) {voiceEnabled ? 'Couper' : 'Activer'} la lecture</button></aside></div></main>
  {:else}
    <main class="werkstatt-main result-page"><span class="eyebrow">RAPPORT DE PRODUCTION</span><h2>Série terminée.</h2><p class="result-score">{score}<small>/ 10 pièces réussies</small></p><p>Les mots rencontrés continuent leur parcours dans ton atelier personnel.</p><div class="actions"><button class="primary" onclick={() => start(activeMode)}>Rejouer le poste</button><button class="secondary" onclick={() => stage = 'menu'}>Voir les huit postes</button></div></main>
  {/if}
</div>

<style>
  :global(body) { background: #eee9df; }
  .werkstatt-page { min-height: 100vh; color: #202226; background: #eee9df; font-family: 'Arial Narrow', 'Avenir Next', system-ui, sans-serif; }
  .werkstatt-header { background: #25272b; color: #f6f0e5; min-height: 8.5rem; display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1.2rem max(1.2rem, calc((100vw - 74rem) / 2)); border-bottom: 0.5rem solid #d94b36; }
  .werkstatt-header h1 { margin: .25rem 0 0; font-size: clamp(2rem, 5vw, 4rem); letter-spacing: -.04em; line-height: .95; }
  .werkstatt-header p { margin: .4rem 0 0; color: #a9c9d6; letter-spacing: .08em; }
  .back-link { color: #f6f0e5; text-decoration: none; font-weight: 800; align-self: flex-start; }
  .header-stamp { border: 2px solid #4e9ab0; padding: .5rem .7rem; text-align: center; font-size: .7rem; letter-spacing: .12em; } .header-stamp strong { font-size: 1.8rem; color: #e85b41; }
  .eyebrow { font-size: .72rem; letter-spacing: .14em; font-weight: 900; color: #3e7180; } .werkstatt-header .eyebrow { color: #e8b65c; }
  .werkstatt-main { width: min(74rem, 100%); margin: auto; padding: 2rem 1rem 4rem; display: grid; gap: 2rem; } h2 { font-size: clamp(1.8rem, 4vw, 3rem); line-height: 1; margin: 0; letter-spacing: -.04em; } h3 { font-size: clamp(1.3rem, 3vw, 2rem); margin: .2rem 0 0; } p { line-height: 1.55; }
  .actions { display: flex; gap: .7rem; flex-wrap: wrap; align-items: center; } button { border: 0; cursor: pointer; font: inherit; } .primary, .secondary, .voice-button { padding: .85rem 1rem; font-weight: 900; border: 2px solid #25272b; } .primary { background: #d94b36; color: #fff9ef; } .secondary { background: #a9c9d6; color: #202226; } .voice-button { background: #f6f0e5; color: #25272b; padding: .6rem .8rem; } .list-actions { display:flex; flex-wrap:wrap; gap:.6rem; margin:1rem 0; } .mode-icon { font-size: 2rem; color:#3e7180; font-weight:900; }
  .play-main { min-height: calc(100vh - 8.5rem); } .play-top { display:flex; align-items:center; justify-content:space-between; gap:1rem; } .play-layout { display:grid; grid-template-columns:minmax(0, 1fr) 17rem; gap:1rem; align-items:start; } .exercise-card, .workshop-aside { background:#f7f1e7; border:2px solid #25272b; padding:clamp(1rem, 3vw, 2rem); } .exercise-heading { display:flex; gap:1rem; align-items:start; margin-bottom:1.5rem; } .exercise-heading .mode-icon { flex:0 0 auto; } .inline-audio { display:inline-flex; margin-top:.7rem; padding:.45rem .7rem; background:#e9b65d; border:2px solid #25272b; font-weight:900; } .hangman-word, .answer-line { min-height:4rem; display:grid; place-items:center; font-size:clamp(1.8rem, 6vw, 3.5rem); letter-spacing:.15em; background:#25272b; color:#f7f1e7; padding:1rem; margin-bottom:1rem; } .letter-grid, .option-grid, .syllable-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(3.3rem,1fr)); gap:.6rem; } .letter, .option-grid button, .syllable, .match-grid button { background:#e3ded3; border:2px solid #25272b; padding:.8rem; min-height:3rem; font-weight:800; } .letter:hover, .option-grid button.chosen, .match-grid button.chosen, .syllable:hover { background:#e9b65d; } .exercise-actions { display:flex; flex-wrap:wrap; gap:.7rem; align-items:center; margin-top:1.5rem; } .feedback { flex:1 1 100%; padding:.8rem; background:#d8eadc; border-left:5px solid #2f7d58; font-weight:900; } .feedback:not(.good) { background:#f4d8d0; border-color:#d94b36; } .visual-prompt { display:flex; gap:1rem; align-items:center; background:#25272b; color:#f7f1e7; padding:1rem; margin-bottom:1rem; } .visual-prompt img, .exercise-image { width:7rem; height:7rem; object-fit:cover; } .visual-prompt div { display:grid; gap:.4rem; } .visual-prompt span { color:#c8d9df; } .answer-input { width:100%; border:2px solid #25272b; background:#fffaf0; padding:1rem; font-size:1.2rem; } .sentence-prompt { font-size:1.6rem; background:#25272b; color:#f7f1e7; padding:1.2rem; } .match-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; } .match-grid > div { display:grid; gap:.6rem; } .workshop-aside { display:grid; gap:1rem; } .workshop-aside img { width:100%; aspect-ratio:1; object-fit:cover; } .mastery-box { border-top:2px solid #25272b; padding-top:1rem; display:grid; gap:.2rem; } .mastery-box strong { color:#d94b36; } .mastery-box span { color:#53606a; font-size:.8rem; } .result-page { align-content:center; justify-items:start; min-height:60vh; } .result-score { font-size:clamp(4rem,12vw,8rem); font-weight:900; color:#d94b36; line-height:.9; margin:.5rem 0; } .result-score small { display:block; color:#25272b; font-size:1rem; letter-spacing:.04em; }
  @media (max-width: 900px) { }
  @media (max-width: 760px) { .werkstatt-header { align-items:flex-start; } .werkstatt-header .back-link { font-size:.8rem; } .play-layout { grid-template-columns:1fr; } .play-top { align-items:flex-start; flex-wrap:wrap; } }
  @media (prefers-reduced-motion: reduce) { }

  .theme-picker,.dynamic-lists { background:#f7f1e7; border:2px solid #25272b; padding:1.2rem; }
  .theme-toolbar { display:flex; align-items:center; flex-wrap:wrap; gap:1.2rem; font-weight:700; }
  .theme-columns { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1rem; margin-top:1rem; }
  .theme-columns fieldset { min-width:0; border:1px solid #8b8d84; padding:1rem; }
  .theme-columns legend { font-weight:800; padding:0 .35rem; }
  .theme-columns label { display:flex; gap:.6rem; align-items:flex-start; padding:.45rem 0; line-height:1.5; cursor:pointer; }
  .theme-columns input { flex:none; width:1.1rem; height:1.1rem; margin-top:.2rem; accent-color:#3e7180; }
  .dynamic-lists summary { cursor:pointer; font-weight:800; min-height:2rem; align-content:center; }
  .dynamic-lists summary span { margin-left:1rem; color:#53606a; font-weight:500; }
  .workshop-welcome { display:flex; justify-content:space-between; align-items:center; gap:1rem; border-left:6px solid #3e7180; padding:1rem 1.4rem; background:#e0e6e2; }
  .workshop-welcome h2 { font-size:1.6rem; letter-spacing:0; line-height:1.3; margin-top:.35rem; }
  .workshop-welcome p { margin:.4rem 0 0; }
  .machine-gallery { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:1.5rem 1rem; padding:1.5rem; background:#f7f1e7; border:6px solid #c2a780; }
  .workshop-machine { min-width:0; padding:0; background:#fff9ef; text-align:left; border:1px solid #8a9a96; color:#202226; }
  .machine-picture { display:block; width:100%; aspect-ratio:1; background-size:400% 200%; background-repeat:no-repeat; background-color:#eee5d7; }
  .machine-caption { display:flex; align-items:center; gap:.5rem; min-height:4.5rem; padding:.65rem; border-top:2px solid #739193; box-shadow:0 4px #c2a780; line-height:1.4; }
  .machine-number { color:#53606a; font-size:1.3rem; }
  .workshop-machine:hover .machine-caption { background:#e0e6e2; }
  button:focus-visible,summary:focus-visible,input:focus-visible { outline:3px solid #3e7180; outline-offset:4px; }
  button:disabled { opacity:.55; cursor:not-allowed; }
  @media(max-width:900px) { .machine-gallery { grid-template-columns:repeat(2,minmax(0,1fr)); } .theme-columns { grid-template-columns:1fr; } }
  @media(max-width:600px) { .workshop-welcome { align-items:flex-start; flex-direction:column; } .machine-gallery { padding:.6rem; gap:1rem .6rem; border-width:4px; } .machine-caption { font-size:.9rem; } }

</style>
