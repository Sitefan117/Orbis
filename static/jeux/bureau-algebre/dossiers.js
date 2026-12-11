/* Les dossiers varient avec le numéro de reprise. Les consignes, schémas
   et corrections prennent leurs données dans le même dossier. */
window.bureauDossiers = (() => {
  'use strict';

  const choice = (name, prompt, options, answer, visual) => ({ name, prompt, options, answer, visual });
  const numeric = (name, prompt, answer) => ({ name, prompt, answer: String(answer) });
  const question = (prompt, answer, other, feedback, order = 0) => ({
    ...choice('answer', prompt, order % 2 ? [['other', other], ['right', answer]] : [['right', answer], ['other', other]], 'right'),
    feedback
  });
  const guided = (steps, clues) => steps.map((step, index) => {
    const [visual, text, revisedQuestion] = clues[index];
    return { ...step, clue: { visual, text },
      ...(revisedQuestion ? { question: { ...revisedQuestion, revised: true } } : {}) };
  });
  const f = (a, b) => a + ' · x + ' + b;
  const nextDistinct = (start, ...reserved) => {
    let value = start;
    while (reserved.includes(value)) value++;
    return value;
  };
  const object = (kind, extra = '') => '<span class="cardboard-object object-' + kind + (extra ? ' ' + extra : '') + '" aria-hidden="true"></span>';
  const sachet = (incoming = false) => object('sachet', incoming ? 'incoming new-sachet' : '');
  const sachetKey = count => '<div class="object-key"><span aria-hidden="true">' + sachet() + '</span><p><strong>Un sachet contient ' + count + ' jetons.</strong></p><span aria-hidden="true">' + tokens(count) + '</span></div>';
  const tokens = (n) => '<span class="token-group">' + '<span class="counter"></span>'.repeat(n) + '</span>';
  const parcel = (tag = '?', animate = false) => '<span class="parcel"><span' + (animate ? ' class="tag-arriving"' : '') + '>' + tag + '</span></span>';
  const strip = (parts) => '<div class="prop-row" aria-hidden="true">' + parts.join('') + '</div>';
  const evidence = (parts, caption) => '<figure class="evidence-strip">' + strip(parts) + '<figcaption>' + caption + '</figcaption></figure>';
  const group = (label, drawing, motion = '') => '<span class="parcel-group ' + motion + '"><span class="parcel-label">' + label + '</span>' + drawing + '</span>';
  const parcels = (count, tag, animate = false) => Array.from({ length: count }, () => parcel(tag, animate));
  const equality = (left, right, caption, illustration = '') => '<figure class="evidence-strip">' + illustration + '<div class="prop-row equality-strip" aria-hidden="true"><div class="member">' +
    left.join('') + '</div><b class="equals-sign">=</b><div class="member">' + right.join('') + '</div></div><figcaption>' + caption + '</figcaption></figure>';
  const tokenBox = count => {
    const columns = count <= 16 ? Math.min(4, count) : 5;
    return '<span class="token-box"><strong>' + count + (count === 1 ? ' jeton' : ' jetons') +
      '</strong><span class="token-box-grid" style="--columns:' + columns + '">' + '<span class="counter"></span>'.repeat(count) + '</span></span>';
  };
  const linkedCases = (beforeLabel, before, afterLabel, after) => '<div class="linked-cases"><div><h4>' + beforeLabel + '</h4>' +
    before + '</div><div><h4>' + afterLabel + '</h4>' + after + '</div></div>';

  function depot(round) {
    const tape = 3 + round % 4;
    const hidden = nextDistinct(6 + round % 5, tape);
    const practiceCount = 2 + round % 3;
    const practiceEach = 5 + round % 5;
    const practiceTotal = practiceCount * practiceEach;
    const newTotal = 14 + round % 7;
    const lost = 3 + round % 4;
    const shown = nextDistinct(7 + round % 3, lost, lost + 1);
    const gift = lost + 2;
    const remaining = shown + 3;

    const dossier = {
      title: 'Dépôt des colis', competence: 'Nommer l’inconnue et écrire une équation',
      art: 'depot-carton.jpg', stops: ['Bordereau', 'Colis scellés', 'Bon d’expédition'],
      proof: 'Le cachet du colis vient de l’atelier de tri. Tu as distingué le contenu caché du total connu.',
      steps: [
        { verb: 'Sépare ce qu’on voit et ce qu’on cherche.', text: 'Le total inscrit est ' + (hidden + tape) + '. Je cherche le nombre de jetons cachés dans le colis.', visual: equality([parcel(), '<b>+</b>', tokens(tape)], [tokenBox(hidden + tape)], tape + ' jetons visibles. Le bordereau annonce ' + (hidden + tape) + ' jetons en tout.'), formula: tape + ' visibles sur ' + (hidden + tape) + ' au total' },
        { verb: 'Pose une étiquette sur le colis.', text: 'J’écris x sur le colis. Ici, x désigne le nombre de jetons qu’il contient.', visual: equality([parcel('x', true), '<b>+</b>', tokens(tape)], [tokenBox(hidden + tape)], 'x renvoie au contenu du colis fermé.'), formula: 'x = nombre de jetons dans le colis' },
        { verb: 'Traduis le bordereau.', text: 'Le contenu du colis plus les jetons à côté donne le total inscrit.', visual: equality([parcel('x'), '<b>+</b>', tokens(tape)], [tokenBox(hidden + tape)], 'Contenu caché + jetons visibles = ' + (hidden + tape) + ' jetons au total.'), formula: 'x + ' + tape + ' = ' + (hidden + tape) }
      ],
      practice: {
        title: 'Des colis identiques', text: practiceCount + ' colis identiques contiennent ensemble ' + practiceTotal + ' jetons. On cherche le contenu d’un seul colis.',
        visual: equality(parcels(practiceCount), [tokenBox(practiceTotal)], practiceCount + ' colis de même contenu valent ensemble ' + practiceTotal + ' jetons.'),
        fields: [
          choice('equation', 'Quelle équation décrit les colis ?', [['add','x + ' + practiceCount + ' = ' + practiceTotal], ['mul',practiceCount + ' · x = ' + practiceTotal], ['divide','x : ' + practiceCount + ' = ' + practiceTotal]], 'mul')
        ],
        hint: 'Montre du doigt un seul colis. Tous les colis contiennent la même quantité. Compte combien de fois on prend cette quantité.',
        good: 'Oui. Chaque colis représente x, et on prend cette quantité ' + practiceCount + ' fois.'
      },
      report: {
        title: 'Vérification du bon d’expédition', text: 'Pour chaque situation, lis ce qui est connu et écris le lien avec la quantité cherchée.',
        fields: [
          choice('unknown', 'Quelle quantité ne peut-on ni lire ni compter ?', [['total','Le total des cartes'], ['extra','Les cartes séparées'], ['inside','Les cartes dans le sachet']], 'inside',
            evidence([parcel(), group('Cartes à côté', object('cards')), group('Total', '<b>' + newTotal + '</b>')], 'Le sachet et les deux cartes à côté font ' + newTotal + ' cartes en tout.')),
          choice('equation', 'Choisis l’équation qui décrit le don de Lou.', [['before','x − ' + gift + ' = ' + remaining], ['after','x + ' + gift + ' = ' + remaining], ['swap', remaining + ' − ' + gift + ' = x']], 'before',
            evidence([group('Avant', parcel('x')), '<b>→</b>', group('Cartes données', '<b>' + gift + '</b>'), group('Cartes restantes', '<b>' + remaining + '</b>')], 'Lou donne ' + gift + ' cartes. Il lui en reste ' + remaining + '. x compte les cartes avant le don.')),
          choice('identical', 'Choisis l’équation qui décrit les quatre boîtes.', [['sum','x + 4 = 28'], ['product','4 · x = 28'], ['other','x : 4 = 28']], 'product',
            equality(parcels(4, 'x'), [tokenBox(28)], 'Quatre boîtes identiques contiennent 28 jetons. x est le contenu d’une boîte.'))
        ]
      }
    };
    const count = 3;
    const total = count * (6 + round % 4);
    const stock = shown + lost;
    dossier.examples = [
      { title: 'Un colis et des jetons', steps: dossier.steps },
      { title: 'Des colis identiques', steps: [
        { verb: 'Repère le total.', text: 'Noireau reçoit trois colis identiques. Le bordereau donne le nombre de jetons dans les trois colis réunis.', visual: equality(parcels(count), [tokenBox(total)], count + ' colis et ' + total + ' jetons au total.'), formula: total + ' jetons au total' },
        { verb: 'Étiquette un contenu, puis répète.', text: 'x désigne le nombre de jetons dans un seul colis. Les trois colis ont le même contenu, alors je pose trois étiquettes x.', visual: evidence(parcels(count, 'x', true), 'Chaque étiquette x représente la même quantité de jetons.'), formula: 'x + x + x' },
        { verb: 'Écris la quantité répétée.', text: 'Je compte trois fois le contenu d’un colis. La somme x + x + x s’écrit aussi 3 · x.', visual: equality(parcels(count, 'x'), [tokenBox(total)], 'Trois fois le contenu d’un colis donne ' + total + ' jetons.'), formula: '3 · x = ' + total }
      ] },
      { title: 'Un retrait', steps: [
        { verb: 'Cherche la quantité de départ.', text: 'Noireau a retiré ' + lost + ' jetons d’un colis avant de le fermer. Il reste ' + shown + ' jetons. On cherche le contenu avant le retrait.', visual: evidence([group('Avant', parcel())], 'Le contenu de départ est inconnu.'), formula: 'x = nombre de jetons avant le retrait' },
        { verb: 'Suis les jetons qui sortent.', text: 'Je pars de x, puis je retire les jetons mis de côté.', visual: evidence([group('Avant', parcel('x', true)), '<b>→</b>', group('Retirés', tokens(lost), 'removed-group')], lost + ' jetons sortent du colis.'), formula: 'x − ' + lost },
        { verb: 'Relie le geste au nombre restant.', text: 'Après le retrait, je compte ' + shown + ' jetons. C’est la valeur de x − ' + lost + '.', visual: evidence([group('Retirés', tokens(lost)), group('Restants', tokens(shown))], lost + ' jetons retirés et ' + shown + ' jetons restants forment le contenu de départ.'), formula: 'x − ' + lost + ' = ' + shown }
      ] }
    ];
    dossier.practices = [
      {
        title: 'Le bordereau taché', text: 'Un colis scellé et ' + (tape + 1) + ' jetons à côté donnent ' + (stock + tape + 1) + ' jetons en tout.',
        visual: equality([parcel(), '<b>+</b>', tokens(tape + 1)], [tokenBox(stock + tape + 1)], 'Le contenu du colis et les ' + (tape + 1) + ' jetons à côté valent ensemble ' + (stock + tape + 1) + ' jetons.'),
        fields: [
          choice('unknown', 'Que doit désigner x ?', [['total', 'Le total'], ['inside', 'Les jetons du colis'], ['outside', 'Les jetons à côté']], 'inside'),
          choice('equation', 'Comment relier ces données ?', [['minus', 'x − ' + (tape + 1) + ' = ' + (stock + tape + 1)], ['plus', 'x + ' + (tape + 1) + ' = ' + (stock + tape + 1)], ['times', (tape + 1) + ' · x = ' + (stock + tape + 1)]], 'plus')
        ],
        hint: 'Repère ce que tu peux compter ou lire. Quelle quantité demande d’ouvrir le colis ? Ensuite, suis le trajet des jetons vers le total.',
        good: 'Tu as relié le contenu caché et les jetons visibles au total.'
      },
      dossier.practice,
      {
        title: 'Le retrait avant l’envoi', text: 'Une employée retire ' + (lost + 1) + ' jetons avant l’envoi. Il reste ' + (shown + 2) + ' jetons dans le colis.',
        visual: evidence([group('Avant', parcel()), '<b>→</b>', group('Retirés', tokens(lost + 1)), group('Restants', tokens(shown + 2))], 'On cherche combien de jetons il y avait avant le retrait.'),
        fields: [
          choice('equation', 'Quelle équation raconte le retrait ?', [['add', 'x + ' + (lost + 1) + ' = ' + (shown + 2)], ['swap', (shown + 2) + ' − ' + (lost + 1) + ' = x'], ['minus', 'x − ' + (lost + 1) + ' = ' + (shown + 2)]], 'minus')
        ],
        hint: 'Commence au colis avant l’envoi. Suis le déplacement des jetons et repère à quel moment le bordereau les compte.',
        good: 'Ton équation suit le retrait, du contenu de départ à la quantité restante.'
      }
    ];
    const checks = [
      [
        question('Quelle quantité est inconnue ?', 'Le nombre de jetons dans le colis', 'Le nombre de jetons à côté', 'Les jetons à côté se comptent. Le colis est fermé.'),
        question('Que compte x ?', 'Les jetons cachés', 'Tous les jetons', 'x désigne une quantité précise. Ici, c’est le contenu du colis.', 1),
        question('Quel geste donne le total ?', 'Ajouter les jetons à côté au contenu du colis', 'Retirer les jetons à côté du contenu du colis', 'Le total réunit les jetons cachés et les jetons visibles.')
      ],
      [
        question('Que compte le nombre ' + total + ' ?', 'Les jetons dans tous les colis', 'Les jetons dans un seul colis', 'Le bordereau compte les trois colis ensemble.', 1),
        question('Pourquoi écrire x sur les trois colis ?', 'Ils contiennent la même quantité', 'Il y a trois quantités différentes', 'Les colis sont identiques. La même lettre désigne la même quantité.'),
        question('Comment lire 3 · x ?', 'Trois fois le contenu d’un colis', 'Le contenu d’un colis plus trois jetons', 'Le point médian indique une multiplication.', 1)
      ],
      [
        question('À quel moment compte-t-on x ?', 'Avant de retirer les jetons', 'Après avoir retiré les jetons', 'x désigne le contenu de départ.'),
        question('Quel signe traduit le retrait ?', '−', '+', 'Retirer une quantité se traduit par une soustraction.', 1),
        question('Que représente ' + shown + ' dans l’équation ?', 'Les jetons restants', 'Les jetons retirés', 'À droite du signe égal, on lit combien il reste après le retrait.')
      ]
    ];
    const sealed = evidence([parcel(), group('Jetons à côté', tokens(tape)), tokenBox(hidden + tape)],
      'Un colis fermé, des jetons visibles et le total inscrit sur le bon.');
    const withX = evidence([parcel('x'), group('Jetons à côté', tokens(tape)), tokenBox(hidden + tape)],
      'Le colis est étiqueté x. Le bordereau indique le total.');
    const identical = evidence([...parcels(count, 'x'), tokenBox(total)], 'Le bordereau indique ' + total + ' jetons.');
    const withdrawal = evidence([group('Avant', parcel('x')), '<b>→</b>', group('Jetons retirés', tokens(lost)),
      group('Après', tokens(shown))], 'Au départ, le colis porte x. Après avoir retiré ' + lost + ' jetons, il en reste ' + shown + '.');
    const clues = [
      [[sealed], [withX], [withX, 'Le bon affiche le total. Quel geste permet de le calculer ?']],
      [[identical], [identical, 'Noireau a reçu trois colis identiques. Il écrit x sur chacun.'],
        [identical, 'Lis cette écriture : 3 · x.']],
      [[withdrawal], [withdrawal], [withdrawal, 'Le résultat du calcul doit raconter ce que devient le contenu du colis.',
          question('Quelle égalité décrit le bordereau ?', 'x − ' + lost + ' = ' + shown,
            'x − ' + shown + ' = ' + lost, 'On retire ' + lost + ' jetons et on en compte ' + shown + ' après le retrait.')]]
    ];
    dossier.examples.forEach((example, i) => {
      example.steps = guided(example.steps.map((step, j) => ({ ...step, question: checks[i][j] })), clues[i]);
    });
    return dossier;
  }

  function tri(round) {
    const a = 5 + round % 3;
    const b = 1;
    const observation = [1, 2, 3, 4];
    const diagram = (count, each, extra, animate = false) => equality([
      ...Array.from({ length: count }, (_, i) => sachet(animate && i === count - 1)),
      '<b>+</b>', tokens(extra)
    ], [tokenBox(each * count + extra)], count + (count === 1 ? ' sachet de ' : ' sachets de ') + each + ' jetons et ' + extra + ' à part donnent ' + (each * count + extra) + ' jetons au total.');
    const linkedLots = sachetKey(a) + linkedCases('Avant · 2 sachets', diagram(2, a, b), 'Après · 3 sachets', diagram(3, a, b, true));
    const nextA = a + 1;
    const nextB = b + 1;
    const practiceA = a + 2;
    const practiceB = b;
    const n = nextDistinct(8 + round % 5, nextA, nextA + 1, nextB + 1);
    const table = (label, each, extra, counts = [1, 2, 3]) => '<table class="sorting-table"><caption>' + label + '</caption><thead><tr><th scope="col">Sachets</th><th scope="col">Jetons en tout</th></tr></thead><tbody>' +
      counts.map((count) => '<tr><th scope="row"><span class="mini-sachet" aria-hidden="true"></span> ' + count + '</th><td><span class="mini-jeton" aria-hidden="true"></span> ' + (each * count + extra) + '</td></tr>').join('') + '</tbody></table>';
    const modelTable = table('Bons observés au comptoir', a, b, observation);
    const dossier = {
      title: 'Atelier de tri', competence: 'Lire un tableau et trouver une règle',
      art: 'tri-carton.jpg', stops: ['Bons de tri', 'Trieuse', 'Registre de tri'],
      proof: 'Tu peux prévoir un total avant de lancer la machine. Le premier lot est prêt à être livré.',
      steps: [
        { verb: 'Lis une ligne dans le bon sens.', text: 'Lis d’abord le nombre de sachets. Le total à droite compte aussi les jetons à part.', visual: sachetKey(a) + diagram(2, a, b), formula: a + ' + ' + a + ' + ' + b + ' = ' + (2 * a + b) },
        { verb: 'Compare les deux livraisons.', text: 'Les deux premiers sachets et les jetons à part sont dans les deux dessins. Ce qui change, c’est le nouveau sachet.', visual: linkedLots, formula: 'Total après − total avant : ' + (3 * a + b) + ' − ' + (2 * a + b) + ' = ' + a + ' jetons dans le nouveau sachet' },
        { verb: 'Écris une règle valable pour plusieurs livraisons.', text: 'Pour x sachets, je prends ' + a + ' jetons par sachet, puis j’ajoute les ' + b + ' jetons à part. Je peux prévoir le total sans compter tous les objets.', visual: modelTable, formula: 'Total = ' + f(a, b) }
      ],
      practice: {
        title: 'Le réglage de la trieuse', text: 'Voici les bons d’un autre lot. x représente le nombre de sachets.', visual: table('Bons du nouveau lot', practiceA, practiceB),
        fields: [
          choice('rule', 'Quelle règle donne le total ?', [['swapped',f(practiceB,practiceA)], ['right',f(practiceA,practiceB)], ['missing',practiceA + ' · x']], 'right'),
          numeric('forecast', 'Quel total donne la règle pour 5 sachets ?', 5 * practiceA + practiceB)
        ],
        hint: 'Soustrais les totaux des bons pour un et deux sachets. La différence donne le contenu d’un sachet. Reviens ensuite au bon pour un sachet.',
        good: 'Tu as trouvé les deux parties de la règle. Avec 5 sachets, le total est ' + (5 * practiceA + practiceB) + '.'
      },
      report: {
        title: 'Contrôler un réglage inconnu', text: 'Les sachets sont identiques. Le nombre de jetons à part reste fixe.', visual: table('Bons du réglage à vérifier', nextA + 1, nextB + 1),
        fields: [
          choice('rule', 'Quelle règle donne le total pour x sachets ?', [['zero',(nextA + 1) + ' · x'], ['swap',f(nextB + 1,nextA + 1)], ['right',f(nextA + 1,nextB + 1)]], 'right'),
          { ...numeric('forecast', 'Prévois le total pour ' + n + ' sachets.', (nextA + 1) * n + nextB + 1),
            visual: evidence([group('Sachets commandés', sachet().repeat(n)), group('Jetons à part', '<b>?</b>')], n + ' sachets, avec les jetons à part indiqués par la règle.') }
        ]
      }
    };
    const each = 3 + round % 3;
    const extra = nextDistinct(3 + round % 2, each);
    const forecastCount = nextDistinct(6, nextA, nextB);
    dossier.examples = [
      { title: 'Un sachet en plus', steps: dossier.steps },
      { title: 'Les jetons à part', steps: [
        { verb: 'Fais passer un sachet.', text: 'Le bon compte tous les jetons, y compris ceux à part. Je repère ce que contient le sachet.', visual: sachetKey(each) + diagram(1, each, extra, true), formula: '1 sachet → ' + (each + extra) + ' jetons au total' },
        { verb: 'Mets le sachet de côté.', text: 'Je retire du total les jetons du sachet. Les jetons qui restent constituent le supplément fixe.', visual: evidence([group('Dans le sachet', tokens(each), 'removed-group'), group('À part', tokens(extra))], 'Du total de ' + (each + extra) + ', j’enlève les ' + each + ' jetons du sachet.'), formula: (each + extra) + ' − ' + each + ' = ' + extra },
        { verb: 'Vérifie avec deux sachets.', text: 'Le nombre de sachets change. Je garde le même nombre de jetons à part.', visual: sachetKey(each) + linkedCases('Un sachet', diagram(1, each, extra), 'Deux sachets', diagram(2, each, extra, true)), formula: 'Total = ' + f(each, extra) }
      ] },
      { title: 'Prévoir une livraison', steps: [
        { verb: 'Relis les quantités du nouveau réglage.', text: 'Chaque sachet contient ' + nextA + ' jetons et la trieuse laisse ' + nextB + ' jetons à part. x désigne le nombre de sachets.', visual: sachetKey(nextA) + diagram(1, nextA, nextB), formula: 'Total = ' + f(nextA, nextB) },
        { verb: 'Remplace x par le nombre demandé.', text: 'La mairie commande ' + forecastCount + ' sachets. Je prends donc ' + forecastCount + ' fois le contenu d’un sachet.', visual: sachetKey(nextA) + evidence(Array.from({ length: forecastCount }, () => sachet()), forecastCount + ' sachets contenant chacun ' + nextA + ' jetons.'), formula: nextA + ' · ' + forecastCount + ' = ' + (nextA * forecastCount) },
        { verb: 'Ajoute les jetons à part une seule fois.', text: 'J’additionne les jetons de tous les sachets et ceux à part pour compléter le bon de livraison.', visual: sachetKey(nextA) + equality([...Array.from({ length: forecastCount }, () => sachet()), '<b>+</b>', tokens(nextB)], [tokenBox(nextA * forecastCount + nextB)], (nextA * forecastCount) + ' jetons dans les sachets et ' + nextB + ' à part.'), formula: (nextA * forecastCount) + ' + ' + nextB + ' = ' + (nextA * forecastCount + nextB) }
      ] }
    ];
    dossier.practices = [
      dossier.practice,
      {
        title: 'Le bac des jetons à part', text: 'La trieuse utilise un réglage différent. Regarde le bon pour un sachet, puis le bon pour deux sachets.',
        visual: table('Bons du bac', each + 1, extra + 1),
        fields: [
          numeric('each', 'De combien monte le total quand on passe d’un à deux sachets ?', each + 1),
          numeric('extra', 'Combien de jetons sont à part ?', extra + 1)
        ],
        hint: 'Calcule la différence entre les deux premiers totaux. Puis enlève ce contenu au total du premier bon.',
        good: 'La différence donne le contenu d’un sachet. Le reste du premier bon donne les jetons à part.'
      },
      {
        title: 'La commande de la mairie', text: 'Chaque sachet contient ' + (a + 1) + ' jetons. Il y a ' + b + ' jetons à part. La mairie commande ' + n + ' sachets.',
        visual: sachetKey(a + 1) + diagram(1, a + 1, b),
        fields: [
          numeric('forecast', 'Combien de jetons y a-t-il au total ?', (a + 1) * n + b)
        ],
        hint: 'Multiplie le contenu d’un sachet par le nombre de sachets. Ajoute ensuite les jetons à part une seule fois.',
        good: 'Le bon de livraison doit annoncer ' + ((a + 1) * n + b) + ' jetons.'
      }
    ];
    const checks = [
      [
        question('Que désigne le nombre 2 dans ce bon ?', 'Le nombre de sachets', 'Le nombre de jetons à part', 'Lis d’abord le nombre de sachets, puis le total sur la même ligne.'),
        question('Qu’est-ce qui fait monter le total ?', 'Le nouveau sachet', 'Les jetons à part', 'Les jetons à part restent fixes. Le sachet qui arrive augmente le total.', 1),
        question('Dans la règle, que représente x ?', 'Le nombre de sachets', 'Le nombre de jetons dans un sachet', 'x est le nombre qui change d’un bon à l’autre.')
      ],
      [
        question('Le total du bon inclut-il les jetons à part ?', 'Oui, ils font partie du total', 'Non, le bon compte seulement le sachet', 'Le bon de tri réunit les jetons du sachet et ceux à part.', 1),
        question('Que reste-t-il après avoir retiré les ' + each + ' jetons du sachet ?', extra + ' jetons à part', each + extra + ' jetons en tout', 'Total moins contenu du sachet donne les jetons à part.'),
        question('Combien de fois ajoute-t-on les jetons à part pour deux sachets ?', 'Une fois', 'Deux fois', 'Les jetons à part sont une quantité fixe pour toute la livraison.', 1)
      ],
      [
        question('Que signifie le nombre ' + nextA + ' devant x ?', 'Le nombre de jetons par sachet', 'Le nombre de jetons à part', 'On multiplie le contenu d’un sachet par le nombre de sachets.'),
        question('Quel nombre remplace x dans cette commande ?', String(forecastCount), String(nextB), 'x représente les ' + forecastCount + ' sachets commandés.', 1),
        question('Quelle quantité ajoute-t-on aux jetons des sachets ?', nextB + ' jetons à part', nextA + ' jetons d’un sachet', 'Les sachets sont déjà comptés. Il reste à ajouter les jetons à part une fois.')
      ]
    ];
    const one = table('Premier bon de tri', each, extra, [1]);
    const two = table('Deux bons de tri', each, extra, [1, 2]);
    const newRule = table('Nouveau réglage', nextA, nextB);
    const orderClue = sachetKey(nextA) + evidence(Array.from({ length: forecastCount }, () => sachet()),
      'La mairie commande ' + forecastCount + ' sachets identiques.');
    const clues = [
      [[table('Bon de tri', a, b, [2])], [linkedLots], [modelTable, 'La règle du total s’écrit ' + f(a, b) + '.']],
      [[one, 'Le bon donne le total pour un sachet. À côté de la machine, on voit aussi des jetons libres.'],
        [sachetKey(each) + one], [two, 'La machine ajoute la même quantité de jetons libres à chaque livraison.']],
      [[newRule, 'La trieuse calcule le total avec ' + f(nextA, nextB) + '.'],
        [orderClue, 'Dans la règle, x compte le nombre de sachets commandés.'],
        [orderClue + evidence([tokens(nextB)], 'Jetons libres sur le comptoir.'), 'Les jetons des sachets ont déjà été comptés.',
          question('Combien de jetons faut-il encore ajouter ?', String(nextB), String(nextA), 'On compte les jetons à part une seule fois.')]]
    ];
    dossier.examples.forEach((example, i) => {
      example.steps = guided(example.steps.map((step, j) => ({ ...step, question: checks[i][j] })), clues[i]);
    });
    return dossier;
  }

  return Object.freeze({ depot, tri, question, choice, numeric, guided, evidence, equality, group, tokens, tokenBox, parcel, parcels, linkedCases, nextDistinct, object, sachet, sachetKey });
})();
