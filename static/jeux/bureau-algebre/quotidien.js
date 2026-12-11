/* Les illustrations donnent le contexte. Les données numériques sont dans l’énoncé. */
window.bureauQuotidien = (() => {
  'use strict';

  const { choice, numeric } = window.bureauDossiers;
  const scenes = [
    ['Cuisine', 'Un saladier et une cuillère en carton', 'kitchen'],
    ['Argent', 'Un porte-monnaie et des pièces en carton', 'money'],
    ['Transport', 'Un bus et un billet en carton', 'bus'],
    ['Sport', 'Un ballon et des plots en carton', 'sport'],
    ['Jardin', 'Un plant et un arrosoir en carton', 'garden'],
    ['Bibliothèque', 'Des livres et un marque-page en carton', 'books']
  ];

  const stories = [
    [0, 'La pâte à muffins', 'grammes', 'la quantité de farine par bol',
      (a, b, c) => `Les ${a} bols contiennent la même quantité de farine. On ajoute ${b} g de farine dans le saladier. Le mélange contient alors ${c} g de farine.`],
    [1, 'Les enveloppes de la brocante', 'francs', 'la somme dans une enveloppe',
      (a, b, c) => `Noa rassemble ${a} enveloppes qui contiennent la même somme. Après avoir payé ${b} francs pour son stand, il lui reste ${c} francs.`, -1],
    [2, 'La sortie en bus', 'francs', 'le prix du billet d’un élève',
      (a, b, c) => `Le groupe paie ${b} francs de réservation, puis le même prix pour chacun des ${a} billets. Le total est de ${c} francs.`],
    [3, 'Le rangement du matériel', 'ballons', 'le nombre de ballons par filet',
      (a, b, c) => `L’équipe vide ${a} filets qui contiennent le même nombre de ballons. Elle en écarte ${b} qui sont abîmés. Il reste ${c} ballons utilisables.`, -1],
    [4, 'Les semis du jardin', 'graines', 'le nombre de graines par godet',
      (a, b, c) => `Des élèves mettent le même nombre de graines dans chacun des ${a} godets et gardent ${b} graines de côté. Ils utilisent ainsi ${c} graines en tout, réserve comprise.`],
    [5, 'Le retour des livres', 'livres', 'le nombre de livres par chariot',
      (a, b, c) => `La bibliothécaire vide ${a} chariots qui contiennent le même nombre de livres. Elle met ${b} livres de côté pour les réparer. Il reste ${c} livres à ranger.`, -1],
    [0, 'Les bocaux de riz', 'grammes', 'la quantité de riz par bocal',
      (a, b, c) => `Les ${a} bocaux contiennent chacun la même quantité de riz. On en prélève ${b} g pour une recette. Il reste ${c} g de riz au total.`, -1],
    [1, 'La collecte de classe', 'francs', 'le montant donné par chaque famille',
      (a, b, c) => `Après un premier don de ${b} francs, ${a} familles donnent chacune la même somme. La collecte atteint ${c} francs.`],
    [2, 'Les carnets de tickets', 'tickets', 'le nombre de tickets par carnet',
      (a, b, c) => `On dispose de ${a} carnets qui contiennent tous le même nombre de tickets. On utilise ${b} tickets. Il en reste ${c} en tout.`, -1],
    [3, 'Le tournoi', 'points', 'le nombre de points par match',
      (a, b, c) => `L’équipe gagne le même nombre de points lors de chacun de ses ${a} matchs. Avec un bonus de ${b} points, son total atteint ${c} points.`],
    [4, 'Les plants de basilic', 'plants', 'le nombre de plants par plateau',
      (a, b, c) => `On reçoit ${a} plateaux qui contiennent tous le même nombre de plants. On en donne ${b} à une autre classe. Il en reste ${c}.`, -1],
    [5, 'Les livres de la classe', 'livres', 'le nombre de livres par carton',
      (a, b, c) => `La classe reçoit ${a} cartons qui contiennent tous le même nombre de livres, plus ${b} livres livrés à part. Elle reçoit ${c} livres en tout.`]
  ];

  function problem(index, seed) {
    const [theme, title, unit, role, describe, sign = 1] = stories[index];
    const [category, alt, scene] = scenes[theme];
    const a = 2 + ((seed + index) % 4);
    const scale = theme === 0 ? 10 : 1;
    const b = scale * (3 + ((seed * 2 + index) % 7));
    const x = scale * (6 + ((seed * 3 + index * 2) % 13));
    const total = a * x + sign * b;
    const operator = sign === 1 ? '+' : '−';
    return {
      title, unit, role, x,
      equation: `${a} · x ${operator} ${b} = ${total}`,
      simplified: `${a} · x = ${a * x}`,
      substitution: `${a} · ${x} ${operator} ${b} = ${total}`,
      visual: `<figure class="daily-case">
        <div class="daily-picture daily-${scene}" role="img" aria-label="${alt}"></div>
        <figcaption><strong>${title}</strong><span>${describe(a, b, total)}</span></figcaption>
      </figure>`,
      category
    };
  }

  const equation = (name, prompt, answer, format = 'equation') => ({ name, prompt, answer, format });
  const model = item => equation('model', 'Écris l’équation de départ avec x et les données de l’énoncé.', item.equation);
  const step = item => equation('step', 'Écris l’égalité après avoir isolé le terme en x. Garde son coefficient.', item.simplified);
  const solution = item => numeric('solution', `Quelle est la valeur de x, en ${item.unit} ?`, item.x);
  const verification = item => equation('verify', 'Remplace x par sa valeur dans l’équation de départ. Écris l’égalité de vérification complète.', item.substitution, 'verification');
  const meaning = item => choice('meaning', 'Que représente x dans cette situation ?', [
    ['total', 'Le total annoncé'], ['unit', item.role], ['fixed', 'La quantité ajoutée ou retirée']
  ], 'unit');

  function practice(room, index, seed) {
    const offsets = room === 'quai' ? [0, 3, 5] : room === 'papeterie' ? [1, 4, 2] : [9, 10, 11];
    const item = problem(offsets[(index + seed) % 3], seed + index);
    const resolve = room === 'quai';
    return {
      title: item.category + ' · ' + item.title, variant: 'quotidien-' + index,
      text: resolve ? `x représente ${item.role}. Équation de départ : ${item.equation}.`
        : 'Choisis ce que x représente. Écris ensuite l’équation et trouve le résultat.',
      visual: item.visual,
      fields: resolve ? [step(item), solution(item), verification(item)] : [meaning(item), model(item), solution(item)],
      hint: resolve ? 'Quel geste annule le terme constant ? Applique-le aux deux membres, puis partage si nécessaire.'
        : 'Repère la quantité répétée et la quantité fixe. Le total vient après tous les ajouts ou retraits.',
      good: `x représente ${item.role}. ${item.equation} → ${item.simplified} → x = ${item.x}. Vérification : ${item.substitution}.`
    };
  }

  function report(room, seed, previousReport) {
    const item = problem(room === 'quai' ? [6, 8][seed % 2]
      : room === 'papeterie' ? [7, 2][seed % 2] : [10, 11][seed % 2], seed);
    const resolve = room === 'quai';
    const context = resolve ? `<p>x représente ${item.role}. Équation de départ : ${item.equation}.</p>` : '';
    const fields = [
      resolve ? step(item) : meaning(item),
      ...(resolve ? [] : [model(item), step(item)]),
      solution(item), verification(item)
    ];
    if (room === 'archives') {
      const both = 3 + (seed % 6);
      fields.push(
        { ...equation('balance', 'Écris une égalité avec les termes en x à gauche et les nombres à droite.',
          `7 · x = ${7 * both}`),
          visual: `<p class="equation">5 · x + 3 = ${7 * both + 3} − 2 · x</p>` },
        numeric('balance-solution', 'Quelle est la valeur de x dans cette équation ?', both),
        ...previousReport.fields.slice(2).map((field, index) => ({
          ...field, name: 'symboles-' + index
        }))
      );
    }
    return {
      title: room === 'archives' ? 'Bilan de l’enquête' : 'Mission sans indice',
      text: 'Rédige ton raisonnement. Les indications de correction apparaissent après ton premier rendu.',
      visual: item.visual + context, fields, autonomous: true
    };
  }

  return Object.freeze({ practice, report });
})();
