(function () {
  'use strict';
  // Load both dependencies in order, including when this page is opened directly.
  function load(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src + '?v=cours6';
      script.onload = resolve;
      script.onerror = () => reject(Error('Impossible de charger le dossier. Recharge la page.'));
      document.head.append(script);
    });
  }
  async function init() {
    if (!window.GrammarCatalogue) await load('catalogue.js');
    if (!window.GrammarQuestions) await load('questions.js');
    if (!window.GrammarEngine) await load('engine.js');
    const E = window.GrammarEngine, C = E.catalog, esc = E.esc;
    const root = document.querySelector('#pages');
    const builder = document.querySelector('#course-builder');
    document.querySelector('.memo-intro p:last-child').textContent =
      'Une théorie courte, des exercices du plus facile au plus difficile et une validation pour chaque compétence.';
    // Rebuild the selection from the same catalogue as the workshop (no obsolete codes).
    builder.innerHTML = '<summary>Créer mon dossier complet</summary><p>Choisis les compétences à imprimer.</p><div id="course-skills"></div><p id="course-error" class="error" role="alert"></p><div class="course-actions"><button id="print-course" class="primary">Imprimer le dossier élève</button><button id="print-answers" class="secondary">Imprimer le corrigé</button></div>';
    document.querySelector('#course-skills').innerHTML = C.skills.map(s =>
      '<label style="display:block"><input type="checkbox" data-course-skill="' + s.code + '" value="' + s.code + '"> ' + s.code + ' · ' + esc(s.title) + '</label>').join('');
    // Labelled boxes make the transformation visible in colour and on paper.
    const diagram = text => {
      const parts = text.split(' → ');
      return parts.length === 2
        ? '<figure class="grammar-diagram" aria-label="Exemple résolu"><div><strong>Départ</strong><br>' + esc(parts[0]) + '</div><span aria-hidden="true">→</span><div><strong>Résultat</strong><br>' + esc(parts[1]) + '</div></figure>'
        : '';
    };
    const exercise = (q, i) => '<li><p>' + esc(q.prompt).replace(/\n/g, '<br>') + '</p><p class="response-line">Réponse : __________________________________________________</p></li>';
    const tips={
      G101:'Cherche d’abord de qui on parle, puis ce qu’il fait. Relis toute la phrase pour voir si elle est compréhensible.',
      G102:'Lis le groupe à voix haute. Le message est-il complet dans la situation donnée ?',
      G103:'Une question appelle souvent un point d’interrogation. N’oublie pas la majuscule au début.',
      G201:'Essaie « C’est… qui » pour délimiter le sujet. Le groupe verbal contient le verbe et ses compléments.',
      G202:'Change le temps de la phrase pour repérer le verbe. Pour le sujet, essaie « C’est… qui ».',
      G203:'Remplace tout le groupe sujet par il, elle, ils ou elles en gardant le sens.',
      G301:'Cherche le nom principal : le déterminant l’accompagne, même si d’autres mots peuvent les séparer.',
      G302:'Change le temps ou encadre le verbe par « ne… pas ». Pour l’infinitif, essaie « il faut… ».',
      G305:'Quel mot apporte une précision au nom ? Observe si sa forme varie avec le nom.',
      G306:'Quel petit mot reprend une personne ou une chose déjà connue ?',
      G307:'Quel mot invariable apporte une précision au verbe ?',
      G308:'Cherche le nom principal et les mots qui l’accompagnent.',
      G309:'Trouve le verbe puis les mots qui le complètent.',
      G310:'Cherche le mot principal qui apporte une qualité : c’est l’adjectif.',
      G311:'Cherche l’adverbe principal et le mot qui le précise.',
      G501:'Essaie de déplacer puis d’effacer le groupe. Vérifie que le sens reste cohérent : ces tests ont des limites.',
      G502:'Observe le verbe et le groupe qui le suit. L’attribut donne une information sur le sujet.',
      G503:'Quel groupe ajoute une précision au nom ? Un complément du nom peut être introduit par une préposition.',
      G504:'Remplace le groupe entier par un pronom et relis la phrase.',
      G602:'Une virgule peut juxtaposer, une conjonction peut coordonner et un mot subordonnant introduit une subordonnée.',
      G607:'Essaie de remplacer le groupe à l’infinitif par « cela ».'
    };
    function puzzle(s) {
      if (!['G101','G201','G202'].includes(s.code)) return '';
      return '<figure class="grammar-puzzle" aria-label="Exemple de construction de phrase"><div><strong>De qui parle-t-on ?</strong><br>Le bus</div><span aria-hidden="true">+</span><div><strong>Que dit-on ?</strong><br>arrive à la gare.</div><figcaption>Les groupes s’assemblent pour former une phrase.</figcaption></figure>';
    }
    root.innerHTML = C.skills.map(s => {
      const extended = Boolean(window.GrammarExtensions?.[s.code]);
      const practice = E.generate([s.code], null, extended ? 6 : 12, 'print');
      const validation = E.generate([s.code], 3, extended ? 2 : 3, 'validation');
      return '<article class="memo-page" id="' + s.code + '" data-chapter="' + s.chapter + '"><span class="code">' + s.code + '</span><h2>' + esc(s.title) + '</h2><p>' + esc(s.grades) + ' · Prérequis : ' + esc(s.prerequisite) + '</p><section class="learn"><h3>Je retiens</h3><p>' + esc(s.objective) + '</p><p>' + esc(s.method1) + '</p><p>' + (s.example1.includes(' → ') ? '' : esc(s.example1)) + '</p><p>' + esc(s.method2) + '</p><p>' + esc(s.example2) + '</p>' + (tips[s.code] ? '<p><strong>Mon astuce :</strong> ' + esc(tips[s.code]) + '</p>' : '') + puzzle(s) + diagram(s.example1.includes(' → ') ? s.example1 : s.visual) + '</section><section class="course-exercises"><h3>Je m’entraîne · du plus facile au plus difficile</h3><ol>' + practice.map(exercise).join('') + '</ol><h3>Je vérifie ce que je sais · sans aide</h3><ol>' + validation.map(exercise).join('') + '</ol></section><section class="answer-key"><h3>Corrigé · entraînement</h3><ol>' + practice.map(q => '<li>' + esc(E.answerText(q)) + '</li>').join('') + '</ol><h3>Corrigé · validation</h3><ol>' + validation.map(q => '<li>' + esc(E.answerText(q)) + '</li>').join('') + '</ol></section></article>';
    }).join('');
    // Open writing is reviewed with criteria instead of a single model answer.
    const transfer = document.createElement('section');
    transfer.className = 'memo-page transfer';
    transfer.innerHTML = '<h2>J’écris pour être compris</h2><ol class="course-exercises"><li>Tu as raté le bus. Écris un message qui explique ton retard et donne ton heure d’arrivée. Relie deux idées par « parce que ».<p class="response-line">__________________________________________________</p></li><li>Un camarade hésite à demander de l’aide. Écris deux phrases pour l’encourager. Relie-les ensuite de deux manières et compare le sens.<p class="response-line">__________________________________________________</p></li><li>Lis ce proverbe : « Petit à petit, l’oiseau fait son nid. » Explique-le avec une situation de la vie quotidienne.<p class="response-line">__________________________________________________</p></li></ol><section class="answer-key"><h3>Critères de relecture</h3><p>Le destinataire comprend la situation. Le lien entre les idées a du sens. Les phrases commencent par une majuscule et les accords travaillés sont vérifiés.</p></section>';
    root.append(transfer);
    const chapter = document.querySelector('#memo-chapter'), skill = document.querySelector('#memo-skill');
    chapter.innerHTML = '<option value="all">Tous les chapitres</option>' + C.chapters.map(c => '<option value="' + c.prefix + '">' + esc(c.title) + '</option>').join('');
    skill.innerHTML = '<option value="all">Toutes les fiches</option>' + C.skills.map(s => '<option value="' + s.code + '">' + s.code + ' · ' + esc(s.title) + '</option>').join('');
    function filter() { document.querySelectorAll('.memo-page').forEach(p => {
      p.hidden = (chapter.value !== 'all' && p.dataset.chapter !== chapter.value) || (skill.value !== 'all' && p.id !== skill.value);
    }); }
    chapter.onchange = () => { skill.value = 'all'; filter(); };
    skill.onchange = filter;
    const checks = [...document.querySelectorAll('[data-course-skill]')];
    const requested = new Set((new URLSearchParams(location.search).get('skills') || '').split(','));
    checks.forEach(c => c.checked = requested.has('all') || requested.has(c.dataset.courseSkill));
    function print(kind) {
      const chosen = new Set(checks.filter(c => c.checked).map(c => c.dataset.courseSkill));
      if (!chosen.size) { document.querySelector('#course-error').textContent = 'Choisis au moins une compétence.'; return; }
      // Clear screen filters before printing, so all selected pages are included.
      document.querySelectorAll('.memo-page').forEach(p => { p.hidden = false; p.classList.toggle('chosen', chosen.has(p.id)); });
      transfer.classList.toggle('chosen', chosen.size === C.skills.length);
      document.body.dataset.printKind = kind;
      window.print();
    }
    document.querySelector('#print-course').onclick = () => print('course');
    document.querySelector('#print-answers').onclick = () => print('course-answers');
    window.addEventListener('afterprint', () => { document.body.removeAttribute('data-print-kind'); filter(); });
    const target = location.hash.slice(1);
    if (target === 'course-builder') builder.open = true;
    else if (E.byCode.has(target)) { skill.value = target; filter(); document.getElementById(target).scrollIntoView(); }
    const style = document.createElement('style');
    style.textContent = '.grammar-puzzle{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:1em 0}.grammar-puzzle div{padding:10px;border:2px solid #47745b;border-radius:12px;background:#edf5ee}.grammar-puzzle figcaption{width:100%;font-size:.9em} .grammar-diagram{display:flex;align-items:center;gap:.7em;margin:.7em 0;break-inside:avoid}.grammar-diagram div{border:1px solid #53796a;border-radius:8px;padding:.5em;background:#fff}.learn span{display:inline-block;color:#285f4c;font-weight:bold;margin:0 .3em}.course-exercises li{break-inside:avoid;margin-bottom:1.3rem}.response-line{margin:1rem 0 1.6rem}.answer-key{border-left:4px solid #954134;padding:1rem} @media print{.memo-intro,.memo-tools,.course-builder,.site-footer{display:none!important}.memo-page{break-before:page;break-inside:auto;border:0;padding:0}body[data-print-kind=course] .memo-page:not(.chosen),body[data-print-kind=course-answers] .memo-page:not(.chosen){display:none!important}.memo-page:first-child{break-before:auto}body[data-print-kind=course] .answer-key{display:none!important}body[data-print-kind=course-answers] .learn,body[data-print-kind=course-answers] .course-exercises{display:none!important}.response-line{font-size:12pt}h3{break-after:avoid}}';
    document.head.append(style);
  }
  init().catch(error => { document.querySelector('#pages').textContent = error.message; });
})();
