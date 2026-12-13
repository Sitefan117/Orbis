(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const room = $('#room');
  const chooser = $('#chooser');
  const panel = $('#panel');
  const content = $('#panel-content');
  const pawn = $('#pawn');
  const assistant = $('#assistant');
  const sceneStatus = $('#scene-status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const orbisPage = /^https?:$/.test(location.protocol) && /\/jeux\/bureau-algebre\/(?:index\.html)?$/.test(location.pathname);
  const studentName = orbisPage ? new URLSearchParams(location.search).get('eleve') : '';
  const account = orbisPage ? window.bureauSync.session()?.userId : '';
  const profile = account ? ':account:' + encodeURIComponent(account) : studentName ? ':name:' + encodeURIComponent(studentName) : '';
  const storageKey = 'orbis-prototype-bureau-salle-pesee-v1' + profile;
  const campaignKey = 'orbis-prototype-bureau-parcours-v1' + profile;
  const metaKey = 'orbis:bureau-algebre:meta' + profile;
  const syncStatus = $('#sync-status');
  const syncLogin = $('#sync-login');
  const sync = account ? window.bureauSync.create(account, (message, reconnect) => {
    syncStatus.textContent = message;
    syncLogin.hidden = !reconnect;
  }) : null;
  const characters = [...document.querySelectorAll('[data-character]')];
  const roomSelect = $('#room-select');
  const stops = [...document.querySelectorAll('[data-stop]')];
  const ids = ['desk', 'scale', 'report'];
  const spots = [[27, 76], [49, 72], [79, 78]];
  const laterRooms = window.bureauSuites;
  const roomNames = ['Salle de pesée', 'Dépôt des colis', 'Atelier de tri', ...laterRooms.map(entry => entry.name)];
  const generators = [weighing, window.bureauDossiers.depot, window.bureauDossiers.tri, ...laterRooms.map(entry => entry.build)];
  const phases = ['Je comprends', 'Je m’entraîne', 'Je montre ce que je sais'];
  const signs = [['lt', '&lt; · plus petit'], ['eq', '= · même valeur'], ['gt', '&gt; · plus grand']];
  const { question, choice, numeric, guided, linkedCases } = window.bureauDossiers;
  const previewAllRooms = true;
  const { theoryMask, theoryPrefix } = window.bureauSync;
  const canVisitRoom = (index, unlocked) => Number.isInteger(index) && index >= 0 &&
    index < roomNames.length && (previewAllRooms || index <= unlocked);
  const escapeText = value => String(value ?? '').replace(/[&<>"]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[char]));
  const readCounter = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const freshRecord = () => ({ theory: [0, 0, 0], theoryBits: [0, 0, 0], autonomySubmitted: false, practised: false, passed: false });
  const readRecord = saved => ({
    theory: [0, 1, 2].map(index => theoryPrefix(theoryMask(saved, index))),
    theoryBits: [0, 1, 2].map(index => theoryMask(saved, index)),
    autonomySubmitted: saved?.autonomySubmitted === true,
    practised: saved?.practised === true || (saved?.practised === undefined && saved?.passed === true),
    passed: saved?.passed === true
  });
  const readSave = key => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  };
  const characterIds = [...characters.map(button => button.dataset.character), 'sherlock', 'watson'];
  let state;
  let campaign;
  let meta;
  function restore(saved, journey, metadata) {
    state = {
      character: characterIds.includes(saved?.character) ? saved.character : '',
      dossier: readCounter(saved?.dossier),
      ...readRecord(saved)
    };
    const unlocked = Math.max(state.passed ? 1 : 0, Math.min(roomNames.length - 1, readCounter(journey?.unlocked)));
    const entered = state.character && canVisitRoom(journey?.room, unlocked);
    campaign = {
      room: entered ? journey.room : 0, unlocked,
      rooms: [null, ...roomNames.slice(1).map((_, i) => ({
        round: readCounter(journey?.rooms?.[i + 1]?.round),
        ...readRecord(journey?.rooms?.[i + 1])
      }))]
    };
    const visited = Array.isArray(metadata?.validatedRooms) ? metadata.validatedRooms : [];
    meta = {
      updatedAt: typeof metadata?.updatedAt === 'string' ? metadata.updatedAt : new Date(0).toISOString(),
      lastScreen: metadata?.lastScreen ?? null,
      revision: Array.isArray(metadata?.revision) ? metadata.revision.filter(i => Number.isInteger(i) && i >= 0 && i < 16) : [],
      history: Array.isArray(metadata?.history) ? metadata.history.slice(-200) : [],
      validatedRooms: [...new Set([
        ...visited.filter(i => Number.isInteger(i) && i >= 0 && i < roomNames.length),
        ...[state, ...campaign.rooms.slice(1)].flatMap((item, i) => item.passed ? [i] : [])
      ])].sort((a, b) => a - b)
    };
  }
  restore(readSave(storageKey), readSave(campaignKey), readSave(metaKey));

  let dossier;
  let position = [50, 92];
  let movementTimer;
  let guideTimer;
  let lastGuideTarget = '';
  let returnFocus;
  const record = () => campaign.room === 0 ? state : campaign.rooms[campaign.room];
  const theoryDone = () => record().theory.every(count => count === 3);
  const currentPhase = () => record().passed ? -1 : record().practised ? 2 : theoryDone() ? 1 : 0;
  const exampleToResume = () => Math.max(0, record().theory.findIndex(count => count < 3));
  const sum = numbers => numbers.reduce((total, number) => total + number, 0);
  const roomGroups = [
    ['Découvrir les écritures', 0, 3], ['Résoudre et modéliser', 3, 10], ['Aller plus loin', 10, 16]
  ];
  roomSelect.innerHTML = roomGroups.map(([label, start, end]) => `<optgroup label="${label}">${roomNames.slice(start, end).map((name, offset) =>
    `<option value="${start + offset}">${name}</option>`).join('')}</optgroup>`).join('');

  const snapshot = () => JSON.parse(JSON.stringify({ state, campaign, ...meta }));
  function persistLocal() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      localStorage.setItem(campaignKey, JSON.stringify(campaign));
      localStorage.setItem(metaKey, JSON.stringify(meta));
    } catch { /* La partie peut continuer en mémoire. */ }
  }

  function save(event) {
    if (event) meta.history = [...meta.history.filter(item => item.event_id !== event.event_id), event].slice(-200);
    if (state.passed) campaign.unlocked = Math.max(1, campaign.unlocked);
    while (campaign.unlocked < roomNames.length - 1 &&
      (campaign.unlocked === 0 ? state : campaign.rooms[campaign.unlocked]).passed) campaign.unlocked++;
    meta.updatedAt = new Date().toISOString();
    if (record().passed && !meta.validatedRooms.includes(campaign.room)) {
      meta.validatedRooms.push(campaign.room);
      meta.validatedRooms.sort((a, b) => a - b);
    }
    persistLocal();
    sync?.enqueue(snapshot(), event);
    drawGuide();
  }

  let measuring = false;
  let clockStarted = null;
  let visibleTime = 0;

  function pauseClock() {
    if (clockStarted === null) return;
    visibleTime += performance.now() - clockStarted;
    clockStarted = null;
  }

  function startClock(active) {
    measuring = active;
    visibleTime = 0;
    clockStarted = active && !document.hidden ? performance.now() : null;
  }

  function elapsedAttempt() {
    pauseClock();
    const seconds = Math.ceil(visibleTime / 1000);
    startClock(measuring);
    return seconds;
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseClock();
    else if (measuring && clockStarted === null && panel.open) clockStarted = performance.now();
  });

  function activity(phase, variant, items, isBlock = false, submissionStage) {
    if (!items.length) return undefined;
    const duration = elapsedAttempt();
    const index = campaign.room;
    const round = index === 0 ? state.dossier : record().round;
    const prefix = 'r' + index + '-d' + round + '-' + phase + '-' + variant;
    const text = value => {
      const node = document.createElement('textarea');
      node.innerHTML = value;
      return node.value;
    };
    const detail = items.map(({ field, value, correct, position, context }) => {
      const option = field.options?.find(([id]) => id === value);
      const response = option ? text(option[1]) : field.format
        ? window.bureauEcritures.writtenResponse(value) :
        typeof value === 'string' && /^[-−+0-9/\s]{1,24}$/.test(value.trim()) ? value.trim() : 'Format non reconnu';
      return {
        questionId: prefix + '-' + field.name + (field.revised ? '-rev2' : ''), questionIndex: position,
        prompt: context ? field.prompt + ' · ' + context.slice(0, 280) : field.prompt,
        response, expected: text(field.options?.find(([id]) => id === field.answer)?.[1] ?? field.answer), correct, attempts: 1,
        ...(!isBlock ? { durationSeconds: duration } : {})
      };
    });
    const correct = detail.filter(item => item.correct).length;
    return {
      event_id: crypto.randomUUID(), activity_id: prefix, skill_id: 'algebre.salle-' + index,
      correct_count: correct, question_count: detail.length, error_count: detail.length - correct,
      response_details: detail, activity_kind: 'game', occurred_at: new Date().toISOString(), duration_seconds: duration,
      metadata: { roomIndex: index, round, phase, ...(submissionStage ? { submissionStage } : {}), timingScope: isBlock ? 'block' : 'question', roomValidated: phase === 'test' && record().passed }
    };
  }

  function drawGuide() {
    const phase = currentPhase();
    const done = [theoryDone(), record().practised, record().passed];
    [...roomSelect.options].forEach((option, index) => { option.disabled = !canVisitRoom(index, campaign.unlocked); });
    roomSelect.value = String(campaign.room);
    ['Comprendre', 'S’entraîner', 'Faire le test'].forEach((label, index) => {
      const item = $('#phase-' + index);
      item.disabled = !state.character;
      item.textContent = label + (done[index] ? ' ✓' : '');
      if (index === phase) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
      stops[index].dataset.target = String(index === phase && Boolean(state.character));
      stops[index].dataset.visited = String(done[index]);
    });
    const guideTarget = campaign.room + ':' + phase;
    if (guideTarget !== lastGuideTarget) {
      clearTimeout(guideTimer);
      lastGuideTarget = guideTarget;
      assistant.dataset.pose = phase < 0 ? 'read' : 'idle';
      if (phase >= 0) {
        if (reducedMotion.matches) assistant.dataset.pose = 'point';
        else guideTimer = setTimeout(() => { assistant.dataset.pose = 'point'; }, 260);
      }
    }
    assistant.style.setProperty('--guide-x', ['33%', '60%', '71%'][phase] ?? '69%');
    assistant.dataset.direction = phase === 2 ? 'right' : 'left';
    const next = $('#follow-guide');
    next.hidden = phase < 0 || !state.character;
    if (phase >= 0) next.textContent = 'Aller · ' + dossier.stops[phase];
    const guidance = !state.character ? 'Choisis ton détective.' : phase < 0 ? dossier.proof : [
      'On commence avec « ' + dossier.stops[0] + ' ». Je te montre les gestes.',
      'Va vers « ' + dossier.stops[1] + ' » pour t’entraîner.',
      'Le test t’attend ici : « ' + dossier.stops[2] + ' ».'
    ][phase];
    if (sceneStatus.textContent !== guidance) sceneStatus.textContent = guidance;
    $('#finish').hidden = !record().passed;
    $('#finish-text').textContent = record().passed ? 'Test réussi · ' + dossier.competence : '';
    $('#next-room').hidden = campaign.room === roomNames.length - 1;
    if (campaign.room < roomNames.length - 1) {
      $('#next-room').textContent = 'Entrer · ' + roomNames[campaign.room + 1];
    }
  }

  function showRoom() {
    dossier = generators[campaign.room](campaign.room ? record().round : state.dossier);
    if (![6, 8, 15].includes(campaign.room)) {
      const round = campaign.room ? record().round : state.dossier;
      dossier.practices = [...dossier.practices, ...[0, 1, 2].map(i => window.bureauQuotidien.extra(campaign.room, i, round))];
    }
    $('#room-title').textContent = roomNames[campaign.room];
    room.setAttribute('aria-label', 'Maquette · ' + roomNames[campaign.room]);
    const backdrop = $('#room-art');
    backdrop.style.backgroundImage = 'url("art/' + dossier.art + '")';
    backdrop.style.backgroundSize = dossier.atlas ? '200% 200%' : '100% 100%';
    backdrop.style.backgroundPosition = dossier.atlas ?? '0% 0%';
    stops.forEach((stop, index) => { stop.textContent = dossier.stops[index]; });
    drawGuide();
  }

  function walk(x, y, arrived) {
    clearTimeout(movementTimer);
    const target = [Math.max(10, Math.min(90, x)), Math.max(66, Math.min(95, y))];
    const moved = target[0] !== position[0] || target[1] !== position[1];
    if (target[0] !== position[0]) pawn.dataset.direction = target[0] < position[0] ? 'left' : 'right';
    position = target;
    room.style.setProperty('--x', target[0] + '%');
    room.style.setProperty('--y', target[1] + '%');
    const animated = moved && !reducedMotion.matches;
    pawn.classList.toggle('walking', animated);
    movementTimer = setTimeout(() => {
      pawn.classList.remove('walking');
      arrived?.();
    }, animated ? 520 : 0);
  }

  function goToRoom(index) {
    if (!state.character || !canVisitRoom(index, campaign.unlocked) || index === campaign.room) return;
    if (panel.open) panel.close();
    campaign.room = index;
    meta.lastScreen = null;
    showRoom();
    walk(50, 92);
    save();
    $('#follow-guide').hidden ? stops[0].focus() : $('#follow-guide').focus();
  }

  function separateInformation() {
    const nodes = [];
    for (const block of content.querySelectorAll('p:not(.equation), figcaption')) {
      if (block.closest('.equation, fieldset, .feedback')) continue;
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) nodes.push(walker.currentNode);
    }
    for (const node of new Set(nodes)) {
      // Les deux reçus « Pour 1… Pour 2… » restent regroupés pour la comparaison.
      const parts = node.textContent.split(/(?<=\.)\s+(?!(?:Pour 2)\b)(?=[\p{Lu}\d]|x\b)/u);
      if (parts.length < 2) continue;
      const fragment = document.createDocumentFragment();
      parts.forEach((part, index) => {
        if (index) fragment.append(document.createElement('br'));
        fragment.append(document.createTextNode(part));
      });
      node.replaceWith(fragment);
    }
  }

  function openPanel(phase, title, html) {
    $('#panel-kicker').textContent = typeof phase === 'number' ? phases[phase] : phase;
    panel.dataset.phase = typeof phase === 'number' ? String(phase) : '';
    const heading = $('#panel-title');
    heading.textContent = title;
    content.innerHTML = html;
    separateInformation();
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    heading.focus();
    startClock(Boolean(sync && content.querySelector('#lesson-form, #exercise-form')));
  }

  function navigateTo(index) {
    const wasOpen = panel.open;
    if (wasOpen) {
      panel.addEventListener('close', () => visit(index, stops[index]), { once: true });
      panel.close();
    } else visit(index, stops[index]);
  }

  function visit(index, source) {
    if (!state.character || index < 0) return;
    returnFocus = source;
    walk(...spots[index], () => {
      if (!previewAllRooms && index === 1 && !theoryDone()) {
        missingStep(0, 'On commence ensemble', 'Réponds aux petites questions avec moi avant l’exercice.');
      } else if (!previewAllRooms && index === 2 && !record().practised) {
        const next = theoryDone() ? 1 : 0;
        missingStep(next, 'Encore un peu de pratique', next ? 'Fais un exercice avant le test.' : 'Je te montre les gestes avant ton premier exercice.');
      } else if (index === 0) {
        openTheory();
      } else openExercise(index === 2);
    });
  }

  function missingStep(index, title, message) {
    openPanel('Noireau', title, `<p>${message}</p><button id="go-stage" type="button">Aller · ${dossier.stops[index]}</button>`);
    $('#go-stage').addEventListener('click', () => navigateTo(index));
  }

  function pile(numbers, motion) {
    return numbers.map((count, index) => `<span class="token-group">${Array.from({ length: count }, (_, token) =>
      `<span class="counter${motion === 'add' && index === numbers.length - 1 && token === count - 1 ? ' arriving' : ''}"></span>`).join('')}${motion === 'remove' && index === numbers.length - 1 ? '<span class="counter leaving"></span>' : ''}</span>`).join('');
  }

  function balance(left, right, action = 'none', reveal = true) {
    const a = sum(left);
    const b = sum(right);
    const relation = a === b ? '=' : a < b ? '&lt;' : '&gt;';
    return `<figure class="measure">
      <div class="balance-illustration" aria-hidden="true"></div>
      <div class="beam" data-lean="${!reveal || a === b ? 'level' : a < b ? 'right' : 'left'}" data-action="${action}" aria-hidden="true">
        <div class="pan">${pile(left, action.startsWith('remove') ? 'remove' : '')}</div><span class="pivot">${reveal ? relation : '?'}</span><div class="pan">${pile(right, action === 'remove-both' ? 'remove' : action)}</div>
      </div>
      <figcaption>Gauche · ${left.join(' + ')}${reveal && left.length > 1 ? ' = ' + a : ''}<br>Droite · ${right.join(' + ')}${reveal && right.length > 1 ? ' = ' + b : ''}</figcaption>
    </figure>`;
  }

  function weighing(round) {
    const { left, right } = [
      { left: [2, 3], right: [4, 1] }, { left: [1, 3], right: [2, 2] },
      { left: [3, 3], right: [2, 4] }, { left: [3, 4], right: [5, 2] }
    ][round % 4];
    const total = sum(left);
    const after = total - 1;
    const model = (verb, text, visual, formula, check) => ({ verb, text, visual, formula, question: check });
    const examples = [
      { title: 'Même valeur', steps: [
        model('Compte de chaque côté.', 'Chaque jeton a le même poids. Je calcule le total de chaque plateau.', balance(left, right), left.join(' + ') + ' = ' + right.join(' + '),
          question('Quel est le total à gauche ?', String(total), String(left[1]), 'Additionne les deux groupes du plateau gauche.')),
        model('Compare les deux totaux.', 'Les groupes ont des formes différentes. Les deux totaux sont égaux.', balance(left, right), total + ' = ' + total,
          question('Que dit le signe égal ici ?', 'Les deux côtés ont la même valeur', 'Les deux côtés ont les mêmes groupes', 'Le signe égal compare les valeurs des deux côtés.', 1)),
        model('Retire un jeton de chaque côté.', 'J’enlève la même quantité aux deux côtés. L’égalité reste vraie.', linkedCases('Avant', balance([total], [total]), 'Après le retrait', balance([after], [after], 'remove-both')), total + ' − 1 = ' + total + ' − 1',
          question('Pourquoi la balance reste-t-elle à niveau ?', 'J’ai retiré la même quantité des deux côtés', 'J’ai retiré un jeton d’un seul côté', 'Chaque plateau a perdu un jeton. Les nouveaux totaux sont égaux.'))
      ] },
      { title: 'Plus petit', steps: [
        model('Observe le départ.', 'Les plateaux sont à niveau. Chacun a le même nombre de jetons.', balance([total], [total]), total + ' = ' + total,
          question('Quel signe convient avant le geste ?', '=', '&lt;', 'Avec le même nombre de jetons sur chaque plateau, j’écris le signe égal.', 1)),
        model('Ajoute un jeton à droite.', 'Le total de droite augmente. À gauche, le total reste le même.', linkedCases('Avant', balance([total], [total]), 'Après l’ajout', balance([total], [total, 1], 'add')), total + ' &lt; ' + (total + 1),
          question('Quel plateau a changé ?', 'Le plateau de droite', 'Le plateau de gauche', 'Le jeton qui arrive s’ajoute à droite.')),
        model('Lis de gauche à droite.', 'La pointe du signe regarde la plus petite valeur. Ici, elle est à gauche.', balance([total], [total + 1]), total + ' &lt; ' + (total + 1),
          question('Quel signe place la plus petite valeur à gauche ?', '&lt;', '&gt;', '« Plus petit que » s’écrit avec la pointe du côté gauche.', 1))
      ] },
      { title: 'Plus grand', steps: [
        model('Retire un jeton à gauche.', 'Si je ne touche qu’à un plateau, les deux valeurs deviennent différentes.', balance([after], [total], 'remove-left'), after + ' &lt; ' + total,
          question('Quel plateau a le plus de jetons ?', 'Celui de droite', 'Celui de gauche', 'À droite, aucun jeton n’a été retiré.')),
        model('Échange les deux groupes.', 'Le groupe le plus lourd passe à gauche. L’ordre de lecture compte.', linkedCases('Avant l’échange', balance([after], [total]), 'Après l’échange', balance([total], [after], 'swap')), total + ' &gt; ' + after,
          question('Où est le plus grand total maintenant ?', 'À gauche', 'À droite', 'Le groupe le plus lourd a changé de côté.', 1)),
        model('Choisis le signe dans le bon sens.', '« Plus grand que » se lit de gauche à droite. L’ouverture du signe est du côté de la plus grande valeur.', balance([total], [after]), total + ' &gt; ' + after,
          question('Quel signe convient quand la gauche est plus grande ?', '&gt;', '&lt;', 'L’ouverture du signe est à gauche, du côté de la plus grande valeur.'))
      ] }
    ];
    const before = balance([total], [total], 'none', false);
    const lighter = balance([after], [total], 'remove-left', false);
    const heavier = balance([total], [after], 'none', false);
    const clues = [
      [[balance(left, right, 'none', false)], [balance(left, right), 'Observe ce que compare le signe égal.'],
        [linkedCases('Avant', before, 'Après le retrait', balance([after], [after], 'remove-both', false))]],
      [[before], [linkedCases('Avant', before, 'Après l’ajout', balance([total], [total, 1], 'add', false))],
        [balance([total], [total + 1], 'none', false), 'Lis de gauche à droite. Compare les jetons des deux plateaux.']],
      [[lighter], [linkedCases('Avant l’échange', lighter, 'Après l’échange', heavier)],
        [heavier, 'Lis de gauche à droite.']]
    ];
    examples.forEach((example, index) => { example.steps = guided(example.steps, clues[index]); });
    const practices = [0, 1, 2].map(index => {
      const a = total + 1 + index;
      const b = a + [0, 1, -1][(index + round % 3) % 3];
      const lhs = [2 + index, a - 2 - index];
      const rhs = [1, b - 1];
      const sign = a === b ? 'eq' : a < b ? 'lt' : 'gt';
      const fields = [choice('sign', 'Quel signe relie les deux totaux ?', signs, sign)];
      if (!index) fields.unshift(numeric('left', 'Quel est le total à gauche ?', a));
      return { title: 'Deux nouvelles pesées', text: 'Compare les deux plateaux.', visual: balance(lhs, rhs, 'none', false),
        fields, hint: 'Calcule chaque côté. La pointe du signe se tourne vers la plus petite valeur.',
        good: `À gauche, ${a}. À droite, ${b}.`, correction: balance(lhs, rhs) };
    });
    const n = round % 7;
    const pairs = [[n + 3, 3, n + 4, 2, 'eq'], [n + 4, 4, n + 5, 1, 'gt'], [n + 2, 2, n + 3, 3, 'lt']];
    if (n % 2) pairs.reverse();
    const report = {
      title: 'Le registre des comparaisons', text: 'Choisis le signe de chaque pesée.',
      fields: pairs.map(([a, b, c, d, sign], index) =>
        choice('comparison' + index, 'Quel signe convient ?', signs, sign, balance([a, b], [c, d], 'none', false)))
    };
    return { art: 'pesee.jpg', stops: ['Étiquettes', 'Balance', 'Registre'], competence: 'Comparer deux valeurs',
      proof: 'Affaire classée. Tu as comparé les deux poids.', examples, practices, report };
  }

  function options(question, shuffle = false) {
    const choices = question.options?.slice();
    if (shuffle && choices) {
      for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
      }
    }
    const answers = choices?.map(([value, label]) => `
      <label class="answer"><input type="radio" name="${question.name}" value="${value}" required><span>${label}</span></label>`).join('');
    const plainInteger = /^\d+$/.test(question.answer);
    return `<fieldset class="check-field" data-field="${question.name}">
      <legend>${question.prompt}</legend>${question.visual ?? ''}
      ${answers ?? `<input type="text" name="${question.name}" inputmode="${plainInteger ? 'numeric' : 'text'}"
        ${plainInteger ? 'pattern="[0-9]+"' : 'autocomplete="off"'} aria-label="${question.prompt}" required>`}
    </fieldset>`;
  }

  function matchesAnswer(value, question) {
    const expected = question.answer;
    if (question.format) return window.bureauEcritures.matches(value, expected, question.format);
    const actual = value?.trim();
    if (!/^-?\d+(?:\/\d+)?$/.test(expected) || !actual) return actual === expected;
    const normalized = actual.replace(/−/g, '-').replace(/\s*\/\s*/g, '/');
    if (!/^-?\d+(?:\/\d+)?$/.test(normalized)) return false;
    const [a, b = '1'] = normalized.split('/');
    const [c, d = '1'] = expected.split('/');
    return BigInt(b) !== 0n && BigInt(a) * BigInt(d) === BigInt(c) * BigInt(b);
  }

  function picker(labels, current, callback) {
    const target = content.querySelector('.example-picker');
    target.classList.toggle('two-rows', labels.length > 3);
    target.innerHTML = labels.map((label, index) =>
      `<button class="quiet" type="button" data-example="${index}" aria-pressed="${index === current}">${label}</button>`).join('');
    content.querySelectorAll('[data-example]').forEach(button => {
      button.addEventListener('click', () => callback(Number(button.dataset.example)));
    });
  }

  function rememberScreen(screen) {
    meta.lastScreen = screen;
    save();
  }

  function openTheory(example = exampleToResume(), index = Math.min(2, record().theory[example])) {
    rememberScreen({ kind: 'theory', example, index });
    const { title, steps } = dossier.examples[example];
    const step = steps[index];
    const nextLabel = index < 2 ? 'Geste suivant' : example < 2 ? 'Exemple suivant' : 'Continuer';
    const clue = step.clue;
    openPanel(0, title, `
      <p class="lesson-step">Geste ${index + 1} sur ${steps.length}</p>
      ${clue.text ? `<p>${clue.text}</p>` : ''}
      <div class="lesson-visual">${clue.visual}</div>
      <form id="lesson-form">
        ${options(step.question)}
        <button type="submit">Valider</button>
        <p id="feedback" class="feedback" role="status"></p>
        <section class="lesson-correction" id="lesson-correction" aria-label="Correction du geste" hidden></section>
        <button type="button" id="theory-next" hidden>${nextLabel}</button>
      </form>
      <div class="lesson-nav">
        ${previewAllRooms ? `<div class="gesture-nav" role="group" aria-label="Gestes de cet exemple">${steps.map((_, i) =>
          `<button type="button" class="quiet" data-gesture="${i}" aria-pressed="${i === index}">Geste ${i + 1}</button>`).join('')}</div>`
          : index ? '<button type="button" class="quiet" data-gesture="' + (index - 1) + '">Geste précédent</button>' : ''}
        <div class="example-picker" role="group" aria-label="Exemples"></div>
      </div>`);
    picker(dossier.examples.map((item, i) => item.title + (record().theory[i] === 3 ? ' ✓' : '')), example, openTheory);
    content.querySelectorAll('[data-gesture]').forEach(button => {
      button.addEventListener('click', () => openTheory(example, Number(button.dataset.gesture)));
    });
    $('#lesson-form').addEventListener('submit', event => {
      event.preventDefault();
      const form = event.currentTarget;
      const value = new FormData(form).get('answer');
      const correct = value === step.question.answer;
      $('#feedback').textContent = correct ? 'Oui. ' + step.question.feedback
        : 'Essaie encore. Reprends les données une à une.';
      const eventData = activity('theorie', example + '-' + index, [{
        field: step.question, value, correct, position: index, context: clue.context ?? $('.lesson-visual figcaption')?.innerText ?? clue.text
      }]);
      if (!correct) { save(eventData); return; }
      const correction = $('#lesson-correction');
      const animated = /arriving|incoming|removed-group|data-action="(?:add|swap|remove)/.test(step.visual);
      correction.innerHTML = `<div class="lesson-lead">
        <span class="noireau-sprite demo-guide" data-pose="read" aria-hidden="true"></span>
        <div><h3 tabindex="-1">${step.verb}</h3><p>${step.text}</p></div>
      </div>
      <div class="solution-drawing">${step.visual}</div><p class="equation">${step.formula}</p>
      ${animated ? '<button type="button" class="quiet" id="replay-visual">Revoir le geste</button>' : ''}`;
      correction.hidden = false;
      $('#replay-visual')?.addEventListener('click', () => {
        correction.querySelector('.solution-drawing').innerHTML = step.visual;
      });
      form.querySelector('fieldset').disabled = true;
      form.querySelector('button[type="submit"]').hidden = true;
      const next = $('#theory-next');
      next.hidden = false;
      correction.querySelector('h3').focus();
      record().theoryBits[example] |= 1 << index;
      record().theory[example] = theoryPrefix(record().theoryBits[example]);
      save(eventData);
      if ((theoryDone() || (previewAllRooms && example === dossier.examples.length - 1)) && index === 2) next.textContent = 'Aller à l’exercice';
    });
    $('#theory-next').addEventListener('click', () => {
      if (index < 2) openTheory(example, index + 1);
      else if (theoryDone() || (previewAllRooms && example === dossier.examples.length - 1)) navigateTo(1);
      else if (previewAllRooms) openTheory(example + 1, 0);
      else openTheory();
    });
  }

  function showTestResult() {
    openPanel(2, 'Test réussi', `<p>${dossier.proof}</p>
      <button type="button" id="retry-test">Refaire le test</button>`);
    $('#retry-test').addEventListener('click', () => openExercise(true));
  }

  function openExercise(test = false, variant = 0) {
    if (test && record().passed && !previewAllRooms) { showTestResult(); return; }
    const screen = {kind: 'exercise', test, variant, answers: meta.lastScreen?.kind === 'exercise' && meta.lastScreen.test === test && meta.lastScreen.variant === variant ? meta.lastScreen.answers ?? {} : {}};
    rememberScreen(screen);
    const exercise = test ? dossier.report : dossier.practices[variant];
    const autonomous = test && exercise.autonomous;
    const activityVariant = autonomous ? 'autonomie' : exercise.variant ?? variant;
    openPanel(test ? 2 : 1, exercise.title, `
      <p>${exercise.text}</p>
      <div id="exercise-visual">${exercise.visual ?? ''}</div>
      <div id="equation-model" hidden></div>
      <form id="exercise-form">
        ${exercise.fields.map(field => options(field, true)).join('')}
        <div class="actions"><button type="submit">${test ? 'Vérifier le test' : 'Valider'}</button>
        ${test ? '' : '<button type="button" class="quiet" id="exercise-hint">Un indice</button>'}
        ${!test && exercise.help ? '<button type="button" class="quiet" id="equation-help" aria-expanded="false">Voir le schéma</button>' : ''}</div>
        <p id="feedback" class="feedback" role="status"></p>
        ${test ? '' : '<button type="button" id="go-test" hidden>Aller au test</button>'}
      </form>
      ${test ? '' : '<div class="example-picker" role="group" aria-label="Autres exercices"></div>'}`);
    if (!test) {
      picker(dossier.practices.map((task, i) => i < 3 ? ['Situation A','Situation B','Situation C'][i] : task.title), variant, selected => openExercise(false, selected));
      $('#exercise-hint').addEventListener('click', () => { $('#feedback').textContent = exercise.hint; });
      $('#go-test').addEventListener('click', () => navigateTo(2));
    }
    $('#equation-help')?.addEventListener('click', event => {
      const model = $('#equation-model');
      model.hidden = !model.hidden;
      model.innerHTML = model.hidden ? '' : exercise.help;
      event.currentTarget.setAttribute('aria-expanded', String(!model.hidden));
    });
    const formElement = $('#exercise-form');
    for (const input of formElement.querySelectorAll('input')) {
      const value = screen.answers[input.name];
      if (value === undefined) continue;
      if (input.type === 'radio') input.checked = input.value === value;
      else input.value = value;
    }
    formElement.addEventListener('input', () => {
      screen.answers = Object.fromEntries(new FormData(formElement));
      rememberScreen(screen);
    });
    const accepted = new Map();
    $('#exercise-form').addEventListener('submit', event => {
      event.preventDefault();
      const form = event.currentTarget;
      const answers = new FormData(form);
      const submissions = [];
      const submissionStage = autonomous ? record().autonomySubmitted ? 'retry' : 'first' : undefined;
      if (autonomous) record().autonomySubmitted = true;
      const results = exercise.fields.map((question, position) => {
        const { name } = question;
        const value = answers.get(name);
        const correct = matchesAnswer(value, question);
        const field = form.querySelector('[data-field="' + name + '"]');
        if (!accepted.has(name) || accepted.get(name) !== value) {
          const context = field.querySelector('figcaption')?.innerText ??
            $('#exercise-visual figcaption')?.innerText ?? exercise.text;
          submissions.push({ field: question, value, correct, position, context });
        }
        if (correct) accepted.set(name, value);
        else accepted.delete(name);
        field.dataset.correct = String(correct);
        field.querySelector('.result-note')?.remove();
        const note = document.createElement('p');
        note.className = 'result-note';
        note.textContent = correct ? 'Juste.' : 'À revoir.';
        field.append(note);
        return correct;
      });
      if (!results.every(Boolean)) {
        $('#feedback').textContent = 'Reprends les réponses marquées « À revoir ».';
        save(activity(test ? 'test' : 'exercice', activityVariant, submissions, exercise.fields.length > 1, submissionStage));
        return;
      }
      if (test) record().passed = true;
      else record().practised = true;
      save(activity(test ? 'test' : 'exercice', activityVariant, submissions, exercise.fields.length > 1, submissionStage));
      if (test) {
        showTestResult();
        return;
      }
      form.querySelectorAll('fieldset').forEach(field => { field.disabled = true; });
      form.querySelector('button[type="submit"]').hidden = true;
      $('#exercise-hint').hidden = true;
      if (exercise.correction) $('#exercise-visual').innerHTML = exercise.correction;
      $('#feedback').textContent = exercise.good;
      $('#go-test').hidden = false;
      $('#go-test').focus();
    });
  }

  function chooseCharacter() {
    characters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.character === state.character)));
    $('#keep-character').hidden = !state.character;
    chooser.showModal();
  }

  function showPawn() {
    pawn.dataset.avatar = state.character;
    pawn.hidden = !state.character;
  }

  stops.forEach((button, index) => button.addEventListener('click', () => visit(index, button)));
  roomSelect.addEventListener('change', () => {
    goToRoom(Number(roomSelect.value));
    roomSelect.value = String(campaign.room);
  });
  [0, 1, 2].forEach(index => {
    const button = $('#phase-' + index);
    button.addEventListener('click', () => visit(index, button));
  });
  $('#follow-guide').addEventListener('click', event => visit(currentPhase(), event.currentTarget));
  $('#next-room').addEventListener('click', () => goToRoom(campaign.room + 1));
  characters.forEach(button => button.addEventListener('click', () => {
    state.character = button.dataset.character;
    showPawn();
    save();
    chooser.close();
    if ($('#follow-guide').hidden) $('#change-character').focus();
    else $('#follow-guide').focus();
  }));
  $('#change-character').addEventListener('click', chooseCharacter);
  $('#keep-character').addEventListener('click', () => chooser.close());
  chooser.addEventListener('cancel', event => { if (!state.character) event.preventDefault(); });
  panel.addEventListener('close', () => {
    startClock(false);
    if (!panel.open) { meta.lastScreen = null; save(); }
    if (returnFocus?.isConnected && !returnFocus.hidden) returnFocus.focus();
    else if (!$('#follow-guide').hidden) $('#follow-guide').focus();
    else stops[2].focus();
  });

  room.addEventListener('click', event => {
    if (!state.character || event.target.closest('button')) return;
    const rect = room.getBoundingClientRect();
    walk(100 * (event.clientX - rect.left) / rect.width, 100 * (event.clientY - rect.top) / rect.height);
  });
  room.addEventListener('keydown', event => {
    const delta = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[event.key];
    if (!state.character || !delta || event.target !== room) return;
    event.preventDefault();
    walk(position[0] + delta[0], position[1] + delta[1]);
  });

  $('#speak-guide').hidden = !('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window);
  $('#speak-guide').addEventListener('click', () => {
    window.speechSynthesis.cancel();
    const message = new window.SpeechSynthesisUtterance(sceneStatus.textContent);
    message.lang = 'fr-CH';
    message.rate = 0.9;
    const voices = window.speechSynthesis.getVoices();
    message.voice = voices.find(voice => voice.lang === 'fr-CH') ?? voices.find(voice => voice.lang.startsWith('fr')) ?? null;
    window.speechSynthesis.speak(message);
  });
  $('#open-notes').addEventListener('click', event => {
    returnFocus = event.currentTarget;
    const entries = [state, ...campaign.rooms.slice(1)].map((item, index) => {
      const status = item.passed ? 'Test réussi' : item.practised ? 'Exercice réussi'
        : item.theory.every(count => count === 3) ? 'Théorie terminée' : 'À explorer';
      const events = meta.history.filter(event => event.metadata?.roomIndex === index);
      const responses = events.flatMap(event => event.response_details ?? []);
      return `<li><strong>${roomNames[index]}</strong><br>${status}<br>${responses.filter(r => r.correct).length} réponses justes · ${responses.length} essais enregistrés<details><summary>Mes réponses</summary><ul>${responses.map(response => `<li>${escapeText(response.prompt)}<br>Ma réponse : ${escapeText(response.response)} · ${response.correct ? 'Juste' : 'À reprendre'}</li>`).join('')}</ul></details></li>`;
    });
    openPanel('Carnet d’enquête', 'Ton enquête', `<ul class="case-list">${entries.join('')}</ul><button id="choose-review" type="button">Choisir mes révisions</button>`);
    $('#choose-review').addEventListener('click', openReview);
  });
  function openReview() {
    openPanel('Révision', 'Choisis les salles à réviser', `<form id="review-form"><div class="review-choices">${roomNames.map((name,i) => `<label><input type="checkbox" name="rooms" value="${i}" ${meta.revision.includes(i) ? 'checked' : ''}> ${name}</label>`).join('')}</div><p id="review-message" role="status"></p><button>Commencer la révision</button></form>`);
    $('#review-form').addEventListener('submit', event => {
      event.preventDefault();
      const selected = new FormData(event.currentTarget).getAll('rooms').map(Number);
      if (!selected.length) { $('#review-message').textContent = 'Choisis au moins une salle.'; return; }
      meta.revision = selected;
      startReview(selected[0]);
    });
  }
  function startReview(index) {
    campaign.room = index;
    showRoom();
    openExercise(false, dossier.practices.length - 1);
  }
  $('#review-rooms').addEventListener('click', openReview);
  $('#next-review').addEventListener('click', () => {
    if (!meta.revision.length) return openReview();
    const position = meta.revision.indexOf(campaign.room);
    startReview(meta.revision[(position + 1) % meta.revision.length]);
  });
  $('#replay').addEventListener('click', () => {
    if (campaign.room === 0) state = { character: state.character, dossier: state.dossier + 1, ...freshRecord() };
    else campaign.rooms[campaign.room] = { round: record().round + 1, ...freshRecord() };
    showRoom();
    save();
    walk(50, 92);
    $('#follow-guide').focus();
  });

  async function start() {
    if (sync) {
      syncStatus.hidden = false;
      $('.bureau').inert = true;
      const remote = await sync.flush();
      if (remote?.state && remote.campaign) {
        const resumed = window.bureauSync.merge(snapshot(), remote);
        restore(resumed.state, resumed.campaign, resumed);
        persistLocal();
        if (JSON.stringify(resumed) !== JSON.stringify(remote)) sync.enqueue(snapshot());
      } else if (state.character) sync.enqueue(snapshot());
      $('.bureau').inert = false;
    } else if (orbisPage) {
      syncStatus.hidden = false;
      syncStatus.textContent = 'Connecte-toi à ton compte élève Orbis pour reprendre la partie sur un autre appareil.';
      syncLogin.hidden = false;
    }
    showPawn();
    showRoom();
    if (!characters.some(button => button.dataset.character === state.character)) chooseCharacter();
    else if (meta.lastScreen?.kind === 'theory') openTheory(Math.min(2, readCounter(meta.lastScreen.example)), Math.min(2, readCounter(meta.lastScreen.index)));
    else if (meta.lastScreen?.kind === 'exercise') openExercise(Boolean(meta.lastScreen.test), Math.min(dossier.practices.length - 1, readCounter(meta.lastScreen.variant)));
  }
  void start();

  if (orbisPage) {
    const returnLink = $('#return-to-games');
    const root = new URL('../../', location.href);
    let target = new URL('?vue=jeux', root);
    try {
      const saved = JSON.parse(sessionStorage.getItem('orbis-catalog-jeux'));
      if (typeof saved?.href === 'string') {
        const candidate = new URL(saved.href, root);
        if (candidate.origin === root.origin && candidate.pathname === root.pathname &&
          candidate.searchParams.get('vue') === 'jeux') target = candidate;
      }
    } catch { /* Le lien de retour reste utilisable. */ }
    if (studentName) target.searchParams.set('eleve', studentName);
    returnLink.href = target.href;
    returnLink.hidden = false;
    returnLink.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      location.replace(returnLink.href);
    });
  }
})();
