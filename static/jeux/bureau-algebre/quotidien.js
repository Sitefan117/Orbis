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
      title, unit, role, x, help: drawing(a, b, total, sign === -1, role),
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
      visual: item.visual, help: item.help,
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

  function extra(room, variant, seed) {
    const n = 2 + (seed + variant) % 4;
    const x = 5 + (seed * 3 + variant) % 8;
    const b = 2 + variant;
    const theme = ({0:4,1:5,2:3,3:0,4:1,5:4,7:4,9:2,10:1,11:4,12:2,13:1,14:0})[room] ?? 0;
    const [category, alt, scene] = scenes[theme];
    const picture = text => `<figure class="daily-case"><div class="daily-picture daily-${scene}" role="img" aria-label="${alt}"></div><figcaption><strong>${category}</strong><span>${text}</span></figcaption></figure>`;
    let text, fields, help;
    const written = (prompt, answer) => equation('answer', prompt, answer);
    if (room === 0) {
      text = `Au marché, un panier contient ${n} pommes et ${b} poires. L’autre contient ${n + b - 1} fruits et un fruit supplémentaire. Compare les nombres de fruits.`;
      fields = [choice('sign', 'Quel signe relie les deux quantités ?', [['lt', '<'], ['eq', '='], ['gt', '>']], 'eq')];
    } else if (room === 1) {
      text = `La bibliothèque reçoit ${n} cartons identiques et ${b} livres séparés. Il y a ${n * x + b} livres en tout. x représente le contenu d’un carton.`;
      fields = [written('Écris l’équation qui décrit cette livraison.', `${n} · x + ${b} = ${n * x + b}`)];
    } else if (room === 2) {
      text = `Au club de sport, la réservation coûte ${b} francs et chaque entrée coûte le même prix. Pour 1 entrée, on paie ${n + b} francs. Pour 2 entrées, on paie ${2 * n + b} francs. x représente le nombre d’entrées.`;
      fields = [written('Écris la règle du total, sous la forme y = …', `y = ${n} · x + ${b}`)];
      fields[0].prompt = 'Écris une égalité donnant le total de 5 entrées, avec les calculs.';
      fields[0].answer = `${n} · 5 + ${b} = ${n * 5 + b}`;
      fields[0].format = 'verification';
      help = drawing(5, b, '?', false, 'Une entrée par groupe. Le prix d’une entrée reste à retrouver avec les deux reçus.');
    } else if (room === 3) {
      text = `Une recette utilise ${n * 50} g de farine par fournée et ${b * 10} g pour le plan de travail. On dispose de ${n * 50 * x + b * 10} g. Combien de fournées peut-on préparer exactement ?`;
      fields = [numeric('answer', 'Combien de fournées ?', x)];
    } else if (room === 4) {
      text = `Après avoir reçu ${b} francs, Lina possède ${x + b} francs. x représente la somme qu’elle avait au départ.`;
      fields = [numeric('answer', 'Quelle était sa somme de départ ?', x)];
    } else if (room === 5) {
      text = `On partage ${n * x} graines équitablement entre ${n} godets. x représente le nombre de graines dans un godet.`;
      fields = [numeric('answer', 'Combien de graines par godet ?', x)];
    } else if (room === 7) {
      text = `On prépare ${n} paniers. Chaque panier contient x pommes et ${b} poires. T désigne le nombre total de fruits.`;
      fields = [{ name: 'answer', prompt: 'Écris le total sous forme réduite, sans parenthèses.', answer: `${n} · x + ${n * b}`, format: 'expression' }];
    } else if (room === 9) {
      text = `Pour ${n} billets de bus et ${b} francs de réservation, le groupe paie ${n * x + b} francs. Trouve le prix d’un billet.`;
      fields = [numeric('answer', 'Quel est le prix d’un billet en francs ?', x)];
    } else if (room === 10) {
      text = `Une entrée coûte x francs. La caisse reçoit une commande de ${n} entrées et ${b} francs de réservation. L’étiquette du calcul indique ${n}x + ${b}.`;
      fields = [{name:'answer',prompt:'Réécris cette expression avec le point de multiplication.',answer:`${n} · x + ${b}`,format:'expression'}];
    } else if (room === 11) {
      text = `Le matin, on remplit ${n} paniers de x pommes chacun et on pose ${b} pommes à côté. L’après-midi, on ajoute 2 paniers identiques et 3 pommes séparées.`;
      fields = [{name:'answer',prompt:'Écris la quantité totale de pommes sous forme réduite.',answer:`${n + 2} · x + ${b + 3}`,format:'expression'}];
    } else if (room === 12) {
      text = `Deux clubs facturent le même prix pour cette sortie. Le premier facture ${n + 2} billets à x francs et ${b} francs de réservation. Le second facture 2 billets à x francs et ${n * x + b} francs de réservation.`;
      fields = [numeric('answer','Quel est le prix commun d’un billet en francs ?',x)];
    } else if (room === 13) {
      text = `Après un dépôt de ${b} francs, le solde d’un porte-monnaie est de −${x} francs. x désigne ici le solde avant le dépôt.`;
      text = text.replace('x désigne ici', 'La lettre x désigne');
      fields = [numeric('answer','Quel était le solde avant le dépôt ?',-x-b)];
    } else if (room === 14) {
      text = `Une recette partage une quantité de lait x en ${n} parts égales. Une part contient ${50 * x} ml.`;
      fields = [numeric('answer','Quelle quantité de lait x y avait-il en tout, en ml ?',n * 50 * x)];
    } else return practice('archives',variant,seed);
    if (room === 1) help = drawing(n, b, n * x + b, false, 'Livraison de livres : même contenu dans chaque carton.');
    if (room === 7) help = `<figure class="equation-help"><figcaption>Chaque panier entier est répété ${n} fois.</figcaption><div class="help-groups">${Array.from({length:n}, () => `<span class="help-fixed"><span class="parcel"><span>x</span></span> + ${b} poires</span>`).join('')}</div></figure>`;
    if (room === 10) help = drawing(n, b, '?', false, 'Chaque groupe représente le prix x d’une entrée.');
    if (room === 11) help = drawing(n, b, '?', false, 'Le matin') + drawing(2, 3, '?', false, 'L’après-midi : additionne les paniers ensemble, puis les fruits isolés ensemble.');
    return {title:category + ' · Cas ' + String.fromCharCode(65 + variant),text:'Lis la situation et réponds.',visual:picture(text),fields,help,variant:'vie-' + variant,
      hint:'Repère la quantité cherchée, les quantités répétées et les ajouts ou retraits.',good:'Réponse correcte. Tu as relié les données de la situation.'};
  }

  function multipleChoice(field) {
    if (!field.format) return field;
    const expected = field.answer;
    const variants = [];
    // Les erreurs correspondent à un signe inversé, une quantité oubliée ou un coefficient modifié.
    if (expected.includes(' + ')) variants.push(expected.replace(' + ', ' − '));
    if (expected.includes(' − ')) variants.push(expected.replace(' − ', ' + '));
    const product = expected.match(/^(\d+) · (x|\d+) ([+−]) (\d+) = (\d+)$/);
    if (product && product[2] !== 'x') {
      const [, a, count, sign, fixed] = product;
      const value = Number(a) * Number(count);
      variants.push(`${a} · ${count} = ${value}`);
      variants.push(`(${a} ${sign} ${fixed}) · ${count} = ${(Number(a) + (sign === '+' ? 1 : -1) * Number(fixed)) * Number(count)}`);
    }
    variants.push(expected.replace(/\d+/, number => String(Number(number) + 1)));
    variants.push(expected.replace(/\d+$/, number => String(Number(number) + 1)));
    const wrong = [...new Set(variants)].filter(value => value !== expected &&
      !window.bureauEcritures.matches(value, expected, field.format)).slice(0, 2);
    if (wrong.length !== 2) throw new Error('Deux distracteurs distincts sont nécessaires.');
    const { format, answer, ...rest } = field;
    return { ...rest, revised: true, prompt: field.prompt.replace(/^Écris/, 'Choisis').replace(/^Réécris/, 'Choisis'),
      options: [['right', expected], ...wrong.map((value, i) => ['error-' + i, value])], answer: 'right' };
  }

  function drawing(count, fixed, total, subtraction = false, label = 'Quantité inconnue dans chaque groupe') {
    const packet = '<span class="parcel"><span>?</span></span>';
    return `<figure class="equation-help"><figcaption>${label}</figcaption>
      <div class="help-members"><div><span class="help-groups">${packet.repeat(count)}</span>
      <strong>${subtraction ? '−' : '+'}</strong><span class="help-fixed">${fixed}<span class="counter" aria-hidden="true"></span></span></div>
      <strong>=</strong><strong>${total}</strong></div>
      <p>${count} groupes identiques. ${fixed} unités ${subtraction ? 'retirées' : 'ajoutées'} une seule fois.</p></figure>`;
  }

  function prepare(task) {
    return {...task, fields: task.fields.map(multipleChoice)};
  }

  return Object.freeze({ practice: (...args) => prepare(practice(...args)), report: (...args) => prepare(report(...args)), extra: (...args) => prepare(extra(...args)) });
})();
