(function () {
  'use strict';
  // Load both dependencies in order, including when this page is opened directly.
  function load(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src + '?v=cours4';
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
    root.innerHTML = C.skills.map(s => {
      const extended = Boolean(window.GrammarExtensions?.[s.code]);
      const practice = E.generate([s.code], null, extended ? 6 : 12, 'print');
      const validation = E.generate([s.code], 3, extended ? 2 : 3, 'validation');
      return '<article class="memo-page" id="' + s.code + '" data-chapter="' + s.chapter + '"><span class="code">' + s.code + '</span><h2>' + esc(s.title) + '</h2><p>' + esc(s.grades) + ' · Prérequis : ' + esc(s.prerequisite) + '</p><section class="learn"><h3>Je retiens</h3><p>' + esc(s.objective) + '</p><p>' + esc(s.method1) + '</p><p>' + (s.example1.includes(' → ') ? '' : esc(s.example1)) + '</p><p>' + esc(s.method2) + '</p><p>' + esc(s.example2) + '</p>' + diagram(s.example1.includes(' → ') ? s.example1 : s.visual) + '</section><section class="course-exercises"><h3>Je m’entraîne · du plus facile au plus difficile</h3><ol>' + practice.map(exercise).join('') + '</ol><h3>Je vérifie ce que je sais · sans aide</h3><ol>' + validation.map(exercise).join('') + '</ol></section><section class="answer-key"><h3>Corrigé · entraînement</h3><ol>' + practice.map(q => '<li>' + esc(E.answerText(q)) + '</li>').join('') + '</ol><h3>Corrigé · validation</h3><ol>' + validation.map(q => '<li>' + esc(E.answerText(q)) + '</li>').join('') + '</ol></section></article>';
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
    style.textContent = '.grammar-diagram{display:flex;align-items:center;gap:.7em;margin:.7em 0;break-inside:avoid}.grammar-diagram div{border:1px solid #53796a;border-radius:8px;padding:.5em;background:#fff}.learn span{display:inline-block;color:#285f4c;font-weight:bold;margin:0 .3em}.course-exercises li{break-inside:avoid;margin-bottom:1.3rem}.response-line{margin:1rem 0 1.6rem}.answer-key{border-left:4px solid #954134;padding:1rem} @media print{.memo-intro,.memo-tools,.course-builder,.site-footer{display:none!important}.memo-page{break-before:page;break-inside:auto;border:0;padding:0}body[data-print-kind=course] .memo-page:not(.chosen),body[data-print-kind=course-answers] .memo-page:not(.chosen){display:none!important}.memo-page:first-child{break-before:auto}body[data-print-kind=course] .answer-key{display:none!important}body[data-print-kind=course-answers] .learn,body[data-print-kind=course-answers] .course-exercises{display:none!important}.response-line{font-size:12pt}h3{break-after:avoid}}';
    document.head.append(style);
  }
  init().catch(error => { document.querySelector('#pages').textContent = error.message; });
})();
