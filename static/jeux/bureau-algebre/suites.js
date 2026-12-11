/* La carte suit les séquences 3 à 15 du cahier. Chaque dossier définit ses propres gestes et son test. */
window.bureauSuites = (() => {
  'use strict';

  const dailyRooms = new Map([['Quai des deux gestes', 'quai'], ['Papeterie des indices', 'papeterie'], ['Archives de l’enquête', 'archives']]);
  const { question, choice, numeric, guided, evidence, equality, group, tokens, tokenBox, parcel, parcels, linkedCases: pairs, nextDistinct, object: cardboard, sachet, sachetKey } = window.bureauDossiers;
  const times = (n, value = 'x') => n === 1 ? String(value) : n + ' · ' + value;
  const roomProof = 'Preuve enregistrée dans ton carnet.';
  const plus = '<b>+</b>';
  const arrow = '<b>→</b>';
  const forTest = n => n >= 120;
  const quantity = (...parts) => '<span class="visual-quantity">' + parts.join('') + '</span>';
  const box = (count, label = 'x') => count < 5 ? parcels(count, label) : [group(count + ' colis identiques', parcel(label))];
  const tiles = (count, label) => count <= 8
    ? Array.from({ length: count }, () => '<span class="math-tile' + (label === 'x' ? ' x-tile' : '') + (label === '−1' ? ' negative-tile' : '') + '">' + label + '</span>').join('')
    : group(count + ' tuiles ' + label, '<span class="math-tile">' + label + '</span>');
  const side = (count, units) => [...box(count), ...(units ? [plus, tokens(units)] : [])];
  const eq = (count, units, total) => times(count) + (units ? ' + ' + units : '') + ' = ' + total;
  const model = (verb, text, visual, formula, prompt, right, other, feedback, order = 0) =>
    ({ verb, text, visual, formula, question: question(prompt, right, other, feedback, order) });
  const task = (title, text, visual, fields, hint, good) => ({ title, text, visual, fields, hint, good });
  const calc = (prompt, answer, alternate, third) =>
    choice('answer', prompt, [['other', alternate], ['right', answer], ['third', third]], 'right');
  const number = (prompt, answer) => numeric('answer', prompt, answer);
  const bands = (denominator, filled, label) => group(label,
    '<span class="fraction-band">' + Array.from({ length: denominator }, (_, i) =>
      '<span data-filled="' + (i < filled) + '">' + (i < filled ? '✓' : ' ') + '</span>').join('') + '</span>');

  function balance(count, units, total, rightCount = 0) {
    const formula = rightCount ? times(count) + (units ? ' + ' + units : '') + ' = ' + times(rightCount) + ' + ' + total : eq(count, units, total);
    const right = rightCount ? side(rightCount, total) : [tokenBox(total)];
    return equality(side(count, units), right, 'Deux membres de même valeur · ' + formula,
      '<div class="balance-illustration" aria-hidden="true"></div>');
  }

  function trial(n) {
    const a = 2 + n % 4;
    const b = nextDistinct(1 + n % 3 + (forTest(n) ? 3 : 0), a);
    const x = nextDistinct(3 + n % 4, a, a + 1, b, b + 1);
    const total = a * x + b;
    const guess = x - 1, firstTotal = a * guess + b;
    const draw = (count, added = false) => equality([
      ...Array.from({ length: count }, (_, i) => sachet(added && i === count - 1)), quantity(plus, tokens(b))
    ], [tokenBox(a * count + b)], count + ' sachets de ' + a + ' jetons et ' + b + (b === 1 ? ' jeton' : ' jetons') + ' à part.');
    const order = n % 2;
    const startingLot = evidence([
      ...Array.from({ length: guess }, () => sachet()), plus, tokens(b)
    ], guess + ' sachets fermés et ' + b + ' à part.');
    const requested = evidence([tokenBox(total)], 'Total demandé par le bordereau.');
    return { steps: guided([
      model('Remplace x par une valeur.', 'Dans ' + a + ' · x, le ' + a + ' compte les jetons par sachet. x compte les sachets. J’essaie avec ' + guess + ' sachets.',
        sachetKey(a) + draw(guess), times(a, guess) + ' + ' + b + ' = ' + firstTotal, 'Quel total donne le premier essai ?', String(firstTotal), String(total), 'Ce total correspond au dessin du premier essai.', order),
      model('Compare l’essai au total demandé.', firstTotal + ' est plus petit que ' + total + '. J’ajoute un sachet de ' + a + ' jetons.',
        sachetKey(a) + pairs('Premier essai', draw(guess), 'Avec un sachet de plus', draw(x, true)),
        firstTotal + ' + ' + a + ' = ' + total, 'Combien de sachets faut-il maintenant ?', String(x), String(guess), 'Le nombre de sachets augmente de un.', 1 - order),
      model('Vérifie dans l’équation de départ.', 'Je remplace x par ' + x + '. Le total calculé et le total demandé doivent coïncider.',
        sachetKey(a) + draw(x), times(a, x) + ' + ' + b + ' = ' + total, 'Pourquoi ' + x + ' est-il une solution ?', 'Le total obtenu vaut ' + total, 'Le total obtenu vaut ' + firstTotal, 'Une solution rend vraie l’égalité de départ.', order)
    ], [
      [sachetKey(a) + startingLot, 'Calcule ' + times(a, guess) + ' + ' + b + '.'],
      [sachetKey(a) + pairs('Premier essai', draw(guess), 'Total demandé', requested),
        'Observe l’écart. Tu peux ajouter des sachets entiers.'],
      [sachetKey(a) + evidence([
          ...Array.from({ length: x }, () => sachet()), plus, tokens(b)
        ], x + ' sachets fermés et ' + b + ' à part.') + requested,
        'Le bordereau indique le total demandé. Calcule celui du lot, puis compare.',
        question('Ce lot atteint-il le total demandé ?', 'Oui, le lot donne le total demandé', 'Non, un sachet manque encore',
          'Vérifie en calculant ' + times(a, x) + ' + ' + b + '.', order)]
    ]), exercise: task('Le bon lot', 'Teste les valeurs proposées. Quel nombre de sachets donne le total demandé ?',
      sachetKey(a) + equality([quantity('<b>x</b>', sachet()), quantity(plus, tokens(b))],
        [tokenBox(total)], 'x compte les sachets. ' + b + (b === 1 ? ' jeton libre s’ajoute' : ' jetons libres s’ajoutent') + '.'),
      [calc('Quelle est la solution ?', String(x), String(x - 1), String(x + 1))],
      'Remplace x par chaque valeur et compare le total calculé.', 'Avec ' + x + ' sachets, on obtient ' + total + ' jetons.') };
  }

  function linear(mode, n) {
    const count = mode === 'add' ? 1 : 2 + n % 3;
    const extra = mode === 'divide' ? 0 : nextDistinct(2 + n % 4, count);
    const x = nextDistinct(3 + n % 6 + (forTest(n) ? 6 : 0), count, extra);
    const subtotal = count * x;
    const total = subtotal + extra;
    const first = balance(count, extra, total);
    const middle = balance(count, 0, subtotal);
    const last = balance(1, 0, x);
    const start = eq(count, extra, total);
    const minus = 'Retirer ' + extra + ' des deux côtés';
    const share = 'Partager chaque côté en ' + count + ' groupes';
    const remove = model('Retire la même quantité.', 'J’enlève les jetons libres à gauche. J’enlève le même nombre à droite pour garder l’égalité.',
      pairs('Avant', first, 'Après le retrait', middle), eq(count, 0, subtotal),
      'Quel geste garde les deux membres égaux ?', minus, 'Retirer ' + extra + ' seulement à gauche', 'Le même retrait est effectué sur les deux membres.', n % 2);
    const split = model('Partage les deux côtés.', 'Chaque groupe de droite a le même nombre de jetons. Il correspond à un colis.',
      pairs('Avant le partage', middle, 'Une part de chaque côté', last), subtotal + ' : ' + count + ' = ' + x,
      'Que vaut le contenu d’un colis ?', String(x), String(subtotal), 'Divise le total par le nombre de colis.', n % 2);
    const check = model('Vérifie en reconstruisant.', 'Je remplace x par le contenu trouvé et je reconstruis la situation de départ.',
      equality([tokens(subtotal), ...(extra ? [plus, tokens(extra)] : [])], [tokenBox(total)], 'Les deux membres valent ' + total + ' jetons.'),
      times(count, x) + (extra ? ' + ' + extra : '') + ' = ' + total, 'Quel est le total après vérification ?', String(total), String(total + x), 'La solution redonne le total annoncé.', 1 - n % 2);
    const begin = model('Repère les deux membres.', 'Les colis identiques représentent tous la quantité x. Les jetons libres sont à part.',
      first, start, 'Que désigne x ?', 'Le contenu d’un colis', 'Le total de tous les jetons', 'x compte la quantité dans un seul colis.', 1 - n % 2);
    const prepared = guided([begin, remove, split, check], [
      [first, 'Lis l’équation : ' + start + '.'],
      [first, 'Que peux-tu faire sans déséquilibrer la balance ?'],
      [middle, 'Partage les jetons à droite en ' + count + ' groupes égaux.'],
      [evidence(side(count, extra), 'Reviens à la situation de départ.'), 'Vérifie avec x = ' + x + '. Calcule ' + times(count, x) + (extra ? ' + ' + extra : '') + '.']
    ]);
    const [beginning, removing, splitting, checking] = prepared;
    const steps = mode === 'add' ? [beginning, removing, checking]
      : mode === 'divide' ? [beginning, splitting, checking] : [removing, splitting, checking];
    const labels = { add: 'La boîte à isoler', divide: 'Trouver la part', two: 'Le bon ordre' };
    return { steps, exercise: task(labels[mode], 'Trouve x. Le dessin et l’équation décrivent la même pesée.', first,
      [number('Quelle est la valeur de x ?', x)],
      mode === 'add' ? 'Annule l’ajout du même nombre des deux côtés.' : mode === 'divide' ? share + '.' : 'Retire d’abord les jetons libres, puis partage les deux côtés.',
      'x = ' + x + '. En le remplaçant, on retrouve ' + total + '.') };
  }

  function distribute(n) {
    const count = 2 + n % 3, add = nextDistinct(1 + n % 4 + (forTest(n) ? 4 : 0), count);
    const row = group('Un groupe', parcel() + plus + tokens(add));
    const arrange = evidence(Array.from({ length: count }, () => row), count + ' groupes. Chacun contient x et ' + add + ' unités.');
    const simple = times(count) + ' + ' + count * add;
    const expression = count + ' · (x + ' + add + ')';
    const grouped = equality(Array.from({ length: count }, () => row), [...box(count), plus, tokens(count * add)], 'Les mêmes objets ont été regroupés autrement.');
    return { steps: guided([
      model('Lis un groupe entier.', 'Les parenthèses entourent tout le contenu d’un groupe.',
        evidence([row], 'Un colis et ' + add + ' unité(s) forment un groupe.'), 'x + ' + add, 'Que contient un groupe ?', 'Un colis et ' + add + ' unité(s)', 'Seulement un colis', 'Les parenthèses incluent les deux quantités.', n % 2),
      model('Répète le groupe entier.', 'Le nombre devant les parenthèses indique combien de fois on prend tout le groupe.',
        arrange, expression, 'Que compte le nombre ' + count + ' ?', 'Les groupes complets', 'Seulement les unités', 'Chaque groupe apporte un colis et des unités.', 1 - n % 2),
      model('Regroupe par sorte.', 'Je réunis les colis puis les unités. On retrouve la même quantité.',
        grouped, expression + ' = ' + simple, 'Combien d’unités a-t-on en tout ?', String(count * add), String(count * add + add), 'Chaque groupe apporte ' + add + ' unité(s).', n % 2)
    ], [
      [evidence([row], 'Observe les objets de ce groupe.'), 'Le colis représente x.',
        question('Quelle expression décrit un seul groupe ?', 'x + ' + add, add + ' · x',
          'On additionne le contenu du colis et les unités posées à côté.', n % 2)],
      [arrange, 'Lis l’expression ' + expression + '.'],
      [arrange, 'Rassemble seulement les unités que tu vois dans les groupes.']
    ]), exercise: task('Ouvrir les groupes', 'Réécris le contenu sans parenthèses.', arrange,
      [calc('Quelle expression donne le même total ?', simple, times(count) + ' + ' + (count * add + add), 'x + ' + count * add)],
      'Compte séparément les colis et les unités.', expression + ' = ' + simple + '.') };
  }

  function story(n, review = false) {
    const objects = [
      ['cahier', 'cahiers', 'stylo'], ['ticket de tram', 'tickets de tram', 'entrée au musée'],
      ['carnet', 'carnets', 'badge']
    ];
    const [object, plural, fixed] = objects[n % objects.length];
    const count = 2 + n % 3;
    const fee = nextDistinct(1 + n % 4, count);
    const price = nextDistinct(3 + n % 6 + (forTest(n) ? 6 : 0), count, fee);
    const total = count * price + fee;
    const icons = [['notebook', 'pen'], ['ticket', 'ticket'], ['notebook', 'badge']][n % objects.length];
    const pictured = label => Array.from({ length: count }, () => cardboard(icons[0], 'purchase-object') + (label ? '<b>' + label + ' fr.</b>' : '')).join('');
    const fixedPrice = group(fixed, cardboard(icons[1]) + '<b>' + fee + ' fr.</b>');
    const intro = count + ' ' + plural + ' identiques et un article supplémentaire à ' + fee + ' fr. coûtent ' + total + ' fr. L’article à prix connu est « ' + fixed + ' ».';
    const before = equality([group(plural, pictured('')), plus, fixedPrice],
      [group('Total', '<b>' + total + ' fr.</b>')], intro);
    const after = equality([group(plural, pictured(price)), plus, fixedPrice],
      [group('Total calculé', '<b>' + total + ' fr.</b>')], 'Chaque ' + object + ' coûte ' + price + ' fr.');
    const equation = eq(count, fee, total);
    return { steps: guided([
      model('Nomme ce qu’on cherche.', 'Je cherche le prix d’un seul article répété. J’appelle ce prix x.', before,
        'x = prix d’un ' + object, 'Que compte x ?', 'Le prix d’un ' + object, 'Le prix de tous les achats', 'x désigne un prix en francs pour un seul article.', n % 2),
      model('Relie les prix au total.', 'Je prends le prix inconnu ' + count + ' fois et j’ajoute le prix connu une seule fois.', before,
        equation, 'Quel prix faut-il ajouter une seule fois ?', fee + ' fr. pour « ' + fixed + ' »', total + ' fr. pour la commande entière', 'Le prix fixe figure à part dans le dessin.', 1 - n % 2),
      model('Vérifie ton prix.', 'Je remplace x par ' + price + ' dans l’égalité. Le prix calculé correspond au prix payé.', pairs('Prix inconnu', before, 'Prix vérifié', after),
        times(count, price) + ' + ' + fee + ' = ' + total, 'Quel prix par article peux-tu annoncer ?', price + ' fr.', total + ' fr.', 'Le prix d’un seul article redonne le bon total.', n % 2)
    ], [
      [before],
      [before, '', question('Quelle équation relie les prix au montant payé ?', equation,
        times(count) + ' − ' + fee + ' = ' + total, 'On ajoute le prix fixe au prix des articles identiques.', 1 - n % 2)],
      [before, 'Pars du montant payé. Retire le prix fixe, puis partage le reste entre les articles identiques.']
    ]), exercise: review ? task('Vérifier le ticket', 'Une personne propose un prix pour un seul ' + object + '. Choisis celui qui rend le ticket juste.', before,
      [number('Quel prix en francs rend le ticket juste ?', price)], 'Soustrais le prix fixe, partage, puis vérifie dans la situation.', 'Le prix de ' + price + ' fr. redonne le total de ' + total + ' fr.')
      : task('Le ticket de Noireau', 'x désigne le prix d’un ' + object + '. Écris l’égalité qui relie les prix.', before,
      [calc('Quelle équation décrit le ticket ?', equation, times(count) + ' − ' + fee + ' = ' + total, 'x + ' + fee + ' = ' + total)],
      'Le même prix apparaît autant de fois qu’il y a d’articles identiques.', 'L’égalité du ticket est ' + equation + '.') };
  }

  function shorthand(n) {
    const count = 2 + n % 4, units = 1 + n % 6 + (forTest(n) ? 6 : 0);
    const spread = evidence(box(count), count + ' groupes de x jetons.');
    const shortened = equality(box(count), [group('Écriture courte', '<b>' + count + 'x</b>')], 'Les deux écritures décrivent les mêmes groupes.');
    const expression = times(count) + ' + ' + units;
    const compare = equality([...box(count), plus, tokens(units)], [group('Écriture courte', '<b>' + count + 'x + ' + units + '</b>')], 'Le point peut être omis dans un produit avec une lettre. Avec le point médian : ' + expression + '.');
    const shortLabel = evidence([group('Étiquette', '<b>' + count + 'x + ' + units + '</b>')],
      'Lis l’écriture abrégée sur cette étiquette.');
    return { steps: guided([
      model('Compte les groupes identiques.', 'Chaque sachet contient x jetons.', spread, Array(count).fill('x').join(' + '),
        'Combien de fois prends-tu x ?', String(count), String(count + 1), 'Compte un x par groupe.', n % 2),
      model('Lis le produit court.', 'On peut omettre le point entre un nombre et une lettre. Ce nombre s’appelle le coefficient.',
        shortened, times(count) + ' = ' + count + 'x', 'Quel est le coefficient dans ' + count + 'x ?', String(count), 'x', 'Le coefficient dit combien de fois la lettre est prise.', 1 - n % 2),
      model('Garde les unités à part.', 'Le signe + sépare les unités du produit.', compare, count + 'x + ' + units + ' = ' + expression,
        'Quel geste permet de retrouver le point médian ?', 'Écrire ' + times(count), 'Écrire ' + count + ' + x', 'L’écriture courte conserve la multiplication.', n % 2)
    ], [
      [evidence(box(count), 'Chaque colis représente une quantité x.')],
      [evidence([group('Étiquette', '<b>' + count + 'x</b>')], 'Repère le nombre collé à la lettre.')],
      [shortLabel, 'Remets le signe de multiplication entre le coefficient et x.']
    ]), exercise: { ...task('Lire une étiquette courte', 'Traduis l’étiquette avec le point médian.', shortLabel,
      [calc('Quelle écriture est équivalente à ' + count + 'x + ' + units + ' ?', expression, count + ' + x + ' + units, times(count + units))],
      'Le nombre collé à x indique une multiplication. Les unités ajoutées restent à part.', count + 'x + ' + units + ' = ' + expression + '.'), correction: compare } };
  }

  function combine(n) {
    const a = 1 + n % 3, b = 2 + n % 3, c = 1 + n % 4, d = 2 + n % 4 + (forTest(n) ? 4 : 0);
    const before = evidence([tiles(a, 'x'), tiles(c, '1'), plus, tiles(b, 'x'), tiles(d, '1')], 'Tu vois ' + a + ' puis ' + b + ' tuiles x, et ' + c + ' puis ' + d + ' tuiles unité.');
    const after = equality([tiles(a, 'x'), tiles(c, '1'), tiles(b, 'x'), tiles(d, '1')], [tiles(a + b, 'x'), tiles(c + d, '1')],
      'Les mêmes tuiles sont rangées par sorte à droite.');
    const short = times(a + b) + ' + ' + (c + d);
    return { steps: guided([
      model('Distingue les deux sortes de tuiles.', 'Une tuile longue représente x. Un petit carré représente 1.',
        before, times(a) + ' + ' + c + ' + ' + times(b) + ' + ' + d, 'Une tuile longue représente…', 'x', '1', 'Le dessin distingue les x et les unités.', n % 2),
      model('Rassemble les tuiles en x.', 'Leur nombre s’additionne. Les unités restent à part.', after, a + ' + ' + b + ' = ' + (a + b) + ' tuiles x',
        'Combien de tuiles x restent ensemble ?', String(a + b), String(a + b + 1), 'Additionne seulement les deux groupes de x.', 1 - n % 2),
      model('Rassemble les unités.', 'La quantité totale ne change pas quand on range les tuiles.', after, short,
        'Combien d’unités y a-t-il ?', String(c + d), String(c + d + 1), 'Additionne seulement les unités.', n % 2)
    ], [
      [before, '', question('Quelles tuiles regrouper pour retrouver tous les x ?', 'Les tuiles longues', 'Les petits carrés',
        'Chaque tuile longue vaut x. Les petits carrés représentent des unités.', n % 2)],
      [before, 'Ne réunis que les tuiles longues.'],
      [before, 'Ne réunis que les petits carrés.']
    ]), exercise: task('Ranger le plateau de tuiles', 'Réduis l’expression du dessin.', before,
      [calc('Quelle est son écriture réduite ?', short, times(a + b + 1) + ' + ' + (c + d), times(a + b) + ' + ' + (c + d + 1))],
      'Compte les tuiles longues et les unités séparément.', 'On obtient ' + short + '.') };
  }

  function both(n) {
    const remaining = 1 + n % 2, b = 2 + n % 2, a = b + remaining;
    const k = nextDistinct(1 + n % 3, a, b, remaining);
    const x = nextDistinct(3 + n % 6 + (forTest(n) ? 6 : 0), a, b, k, remaining);
    const total = remaining * x + k;
    const before = balance(a, k, total, b);
    const middle = balance(remaining, k, total);
    const withoutUnits = balance(remaining, 0, total - k);
    const final = balance(1, 0, x);
    return { steps: guided([
      model('Repère les colis des deux côtés.', 'Tous les colis marqués x ont le même contenu.', before,
        times(a) + ' + ' + k + ' = ' + times(b) + ' + ' + total,
        'Les colis marqués x représentent-ils la même valeur ?', 'Oui', 'Non', 'La même lettre représente la même valeur.', n % 2),
      model('Retire les mêmes colis des deux côtés.', 'Retire ' + b + ' colis de chaque membre. Les jetons restent en place.', pairs('Avant le retrait', before, 'Après le retrait', middle),
        eq(remaining, k, total), 'Combien de colis restent à gauche ?', String(remaining), String(a), 'Tu as retiré ' + b + ' colis à gauche et à droite.', 1 - n % 2),
      model('Trouve le contenu d’un colis.', remaining === 1 ? 'Enlève les jetons libres des deux côtés.' : 'Après le retrait des jetons libres, partage les deux côtés en ' + remaining + ' groupes.',
        pairs(remaining === 1 ? 'Avant le retrait' : 'Après avoir retiré les jetons libres', remaining === 1 ? middle : withoutUnits, 'Un colis', final),
        remaining === 1 ? total + ' − ' + k + ' = ' + x : '(' + total + ' − ' + k + ') : ' + remaining + ' = ' + x,
        'Quelle est la valeur de x ?', String(x), String(total), 'Un colis vaut ' + x + ' jetons.', n % 2)
    ], [
      [before],
      [before, 'Retire ' + b + ' colis à gauche et ' + b + ' colis à droite.'],
      [middle, 'Retire les jetons à gauche et enlève la même quantité à droite.' +
        (remaining > 1 ? ' Puis partage en ' + remaining + ' parts égales.' : '')]
    ]), exercise: task('Une balance, deux groupes de colis', 'Trouve le contenu d’un colis.', before,
      [number('Quelle est la valeur de x ?', x)], 'Enlève d’abord autant de colis à gauche qu’à droite.', 'x = ' + x + '. Les deux membres valent ' + (a * x + k) + '.') };
  }

  function signed(n) {
    const p = 1 + n % 4, d = 1 + n % 3 + (forTest(n) ? 3 : 0), q = p + d;
    const signs = evidence([tiles(p, '+1'), tiles(q, '−1')], p + ' tuiles +1 et ' + q + ' tuiles −1.');
    const removed = equality([
      group('Paires de zéro', Array.from({length:p},()=>tiles(1,'+1') + tiles(1,'−1')).join('')), tiles(d,'−1')
    ], [tiles(d,'−1')], 'Chaque paire +1 et −1 vaut zéro. Il reste ' + d + ' tuiles −1.');
    const first = equality([parcel('x'), plus, tiles(p, '+1')], [tiles(d, '−1')],
      'x augmenté de ' + p + ' vaut −' + d + '.');
    const last = equality([parcel('x')], [tiles(q, '−1')], 'Il reste ' + q + ' tuiles −1 à droite.');
    return { steps: guided([
      model('Associe les opposés.', 'Une tuile +1 et une tuile −1 forment une paire qui vaut zéro.', pairs('Tuiles de départ', signs, 'Paires de zéro', removed),
        '+1 + (−1) = 0', 'Que vaut une paire d’opposés ?', '0', '2', 'Les deux valeurs de signes opposés se compensent.', n % 2),
      model('Annule l’ajout de tuiles positives.', 'J’ajoute ' + p + ' tuiles −1 à chaque membre. À gauche, elles annulent les tuiles +1.', pairs('Avant le geste', first, 'Après le geste', last),
        'x = −' + d + ' − ' + p, 'Quelle tuile annule une tuile +1 ?', '−1', '+1', 'La somme de +1 et −1 vaut zéro.', 1 - n % 2),
      model('Lis le résultat signé.', 'Les tuiles qui restent sont toutes négatives. Je compte combien il en reste.', last,
        'x = −' + q, 'x est-il positif ou négatif ?', 'Négatif', 'Positif', 'Chaque tuile restante vaut −1.', n % 2)
    ], [
      [evidence([tiles(1, '+1'), plus, tiles(1, '−1')], 'Une tuile +1 et une tuile −1.')],
      [first, 'Pour faire disparaître les tuiles +1, complète chaque paire avec son opposé.'],
      [first, 'Enlève les tuiles positives de gauche et applique le même retrait à droite.']
    ]), exercise: task('Le relevé sous zéro', 'Trouve x dans l’égalité.', first,
      [number('Quelle est la valeur de x ?', -q)], 'Soustrais la quantité positive dans les deux membres.', 'x = −' + q + '. En ajoutant ' + p + ', on obtient −' + d + '.') };
  }

  function fractional(n, kind = n % 3) {
    const denominator = 2 + n % 3 + (forTest(n) && kind === 2 ? 3 : 0);
    const units = nextDistinct(2 + n % 5 + (forTest(n) ? 5 : 0), denominator);
    const total = denominator * units;
    const half = equality([bands(denominator, 1, 'Une part de x')], [group('Longueur', '<b>' + units + ' cm</b>')],
      'Une des ' + denominator + ' parts égales de x mesure ' + units + ' cm.');
    const whole = equality([bands(denominator, denominator, 'Bande entière')], [group('Longueur', '<b>' + total + ' cm</b>')],
      denominator + ' parts de ' + units + ' cm forment ' + total + ' cm.');
    const share = equality([group(denominator + ' bandes', bands(denominator, denominator, 'assemblage'))],
      [bands(1, 1, '1 unité')], denominator + ' bandes identiques forment ensemble une unité.');
    const piece = equality([bands(denominator, 1, 'Une des parts')], [group('Fraction', '<b>1/' + denominator + '</b>')],
      'Une part de l’unité découpée en ' + denominator + ' parts égales.');
    const isUnit = kind === 2;
    const splitBand = evidence([bands(denominator, denominator, 'Unité découpée')],
      'Chaque segment représente une part de même taille.');
    const wholeGiven = evidence([bands(denominator, denominator, 'Bande entière'), group('Longueur totale', '<b>' + total + ' cm</b>')],
      'La bande complète mesure ' + total + ' cm et comporte ' + denominator + ' parts égales.');
    return { steps: isUnit ? guided([
      model('Repère les parts égales.', 'Les bandes ont toutes la même longueur. Réunies, elles forment une unité.', share, denominator + ' · x = 1',
        'Combien de bandes forment une unité ?', String(denominator), String(denominator + 1), 'Le dessin indique combien de bandes identiques on réunit.', n % 2),
      model('Partage l’unité.', 'J’écris 1 au numérateur pour une part. Le dénominateur donne le nombre total de parts.', pairs('L’unité partagée', share, 'Une part', piece), '1 : ' + denominator + ' = 1/' + denominator,
        'Quel nombre va au dénominateur ?', String(denominator), '1', 'Le dénominateur compte toutes les parts égales.', 1 - n % 2),
      model('Vérifie en reformant l’unité.', 'Je réunis autant de parts que le dénominateur l’indique.', share, denominator + ' · (1/' + denominator + ') = 1',
        'Quel total retrouves-tu ?', '1 unité', denominator + ' unités', 'Toutes les parts réunies reconstituent une unité.', n % 2)
    ], [
      [splitBand, 'Compte les bandes qui reconstituent l’unité.'],
      [splitBand, 'La fraction à compléter est 1 / ?.'],
      [evidence([bands(denominator, denominator, 'Parts réunies')], 'Chaque part vaut 1/' + denominator + ' d’unité.')]
    ]) : guided([
      model('Lis la part connue.', 'Le dénominateur dit en combien de parts égales la bande x est découpée.', half, 'x/' + denominator + ' = ' + units,
        'Quelle longueur connaît-on ?', units + ' cm pour une part', units + ' cm pour toute la bande', 'Une seule part est mise en évidence.', n % 2),
      model('Reconstitue la bande.', 'Je prends une copie de la part connue pour chaque part de la bande entière.', pairs('Une part', half, 'Toutes les parts', whole), times(denominator, units) + ' = ' + total,
        'Combien de parts faut-il réunir ?', String(denominator), String(denominator + 1), 'On réunit le nombre de parts indiqué par le dénominateur.', 1 - n % 2),
      model('Vérifie en repartageant.', 'Je partage la bande entière et je vérifie la longueur d’une part.', pairs('Bande entière', whole, 'Une part', half), total + ' : ' + denominator + ' = ' + units,
        'Combien mesure une part après vérification ?', units + ' cm', total + ' cm', 'On retrouve la longueur annoncée pour une part.', n % 2)
    ], [
      [evidence([bands(denominator, 1, 'Bande x'), group('Part colorée', '<b>' + units + ' cm</b>')],
        'La mesure indiquée correspond à ce qui est coloré.')],
      [evidence([bands(denominator, 1, 'Une part colorée')], 'Chaque segment de la bande représente une part.')],
      [wholeGiven]
    ]), exercise: isUnit ? task('Une unité en bandes', 'Trouve la longueur x d’une bande en fraction de l’unité.', share,
      [number('Quelle fraction d’unité vaut x ?', '1/' + denominator)], 'Écris une part sur le nombre de parts égales.', 'x = 1/' + denominator + ' d’unité.')
      : task('La bande à reconstituer', 'Trouve la longueur de toute la bande, en centimètres.', half,
      [number('Quelle longueur mesure x ?', total)], 'Rassemble toutes les parts égales.', 'x = ' + total + ' cm.') };
  }

  function mixed(n, index) {
    if (index === 0) return combine(n);
    if (index === 1) return both(n);
    if (forTest(n)) return index === 2 ? signed(n) : fractional(n, 2);
    return n % 2 ? signed(n) : fractional(n, 2);
  }

  function makeRoom(name, competence, art, tile, stops, labels, generate, testCount = labels.length) {
    const atlas = tile === null ? null : ['0% 0%', '100% 0%', '0% 100%', '100% 100%'][tile];
    return { name, build(round) {
      const seed = round % 12;
      const cases = labels.map((title, i) => ({ title, steps: generate(3 * seed + i, i).steps }));
      const daily = dailyRooms.get(name);
      const practices = labels.map((_, i) => daily
        ? window.bureauQuotidien.practice(daily, i, seed)
        : generate(3 * seed + 3 + i, i).exercise);
      const fields = Array.from({ length: testCount }, (_, i) => {
        const sample = generate(120 + 3 * seed + i, i).exercise;
        return sample.fields.map((field, j) => ({ ...field, name: 'proof' + i + '-' + j,
          visual: '<p>' + sample.text + '</p>' + sample.visual }));
      }).flat();
      const report = { title: 'Le dossier à vérifier', text: 'Résous chaque situation à partir du dessin.', fields };
      return { art: art + '.jpg', atlas, stops, competence, proof: roomProof, examples: cases, practices,
        report: daily ? window.bureauQuotidien.report(daily, seed, report) : report };
    } };
  }

  return [
    makeRoom('Laboratoire des essais', 'Tester et vérifier une solution', 'resolution', 0, ['Hypothèses', 'Lots à tester', 'Rapport'], ['Premier essai', 'Ajuster un lot', 'Prouver la solution'], trial),
    makeRoom('Bureau de l’équilibre', 'Isoler x en gardant l’égalité', 'resolution', 1, ['Balance témoin', 'Plateaux', 'Preuves'], ['Retirer des jetons', 'Garder l’égalité', 'Vérifier un colis'], n => linear('add', n)),
    makeRoom('Atelier des retours', 'Revenir en arrière par un partage', 'resolution', 2, ['Sachets témoins', 'Diviseur', 'Registre'], ['Deux groupes', 'Partager à parts égales', 'Reconstruire'], n => linear('divide', n)),
    makeRoom('Quai des deux gestes', 'Isoler x en deux opérations', 'resolution', 3, ['Bordereau', 'Quai de tri', 'Contrôle'], ['Retirer puis partager', 'Un autre lot', 'Vérifier le total'], n => linear('two', n)),
    makeRoom('Fabrique des groupes', 'Distribuer sur tout un groupe', 'modeles', 0, ['Casiers', 'Lots répétés', 'Inventaire'], ['Un lot complet', 'Ouvrir les groupes', 'Ranger les unités'], distribute),
    makeRoom('Papeterie des indices', 'Traduire un achat en équation', 'modeles', 1, ['Vitrine', 'Tickets', 'Caisse'], ['Un prix inconnu', 'Lire le total', 'Reconstituer un achat'], n => story(n)),
    makeRoom('Billetterie du musée', 'Réinvestir et vérifier une solution', 'modeles', 2, ['Tarifs', 'Billets', 'Contrôle'], ['Relire le ticket', 'Remplacer x', 'Comparer le prix'], n => story(n, true)),
    makeRoom('Imprimerie des symboles', 'Lire une écriture abrégée', 'modeles', 3, ['Caractères', 'Presse', 'Épreuves'], ['Le produit', 'Le coefficient', 'Le point médian'], shorthand),
    makeRoom('Réserve des tuiles', 'Regrouper les termes semblables', 'operations', 0, ['Tuiles témoins', 'Rangement', 'Inventaire'], ['Deux sortes de tuiles', 'Réunir les x', 'Réunir les unités'], combine),
    makeRoom('Tribunal des balances', 'Résoudre avec x dans les deux membres', 'operations', 1, ['Pièces à conviction', 'Deux plateaux', 'Verdict'], ['Des colis des deux côtés', 'Retirer les mêmes colis', 'Isoler le dernier colis'], both),
    makeRoom('Observatoire sous zéro', 'Résoudre avec des nombres négatifs', 'operations', 2, ['Relevés', 'Tuiles signées', 'Bulletin'], ['Les paires de zéro', 'Annuler un ajout', 'Lire un résultat négatif'], signed),
    makeRoom('Atelier des bandes', 'Résoudre avec des fractions simples', 'operations', 3, ['Bandes témoins', 'Mesures', 'Contrôle'], ['Une part connue', 'Reconstituer le tout', 'Trouver une fraction'], fractional),
    makeRoom('Archives de l’enquête', 'Réinvestir les nouvelles bases', 'bilan', null, ['Dossiers', 'Indices mélangés', 'Bilan'], ['Réduire les termes', 'Résoudre avec deux membres', 'Signes et fractions'], mixed, 4)
  ];
})();
