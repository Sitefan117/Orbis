import{algebraNotation}from './notation';
/** Independent curriculum, mapped in order to the sixteen Bureau skills. */
export const stages = [
  ['Les deux pontons', 'Comparer des valeurs et comprendre l’égalité', 'Deux côtés sont égaux quand ils ont la même valeur. Le signe compare les valeurs, pas le nombre d’objets.'],
  ['La caisse scellée', 'Désigner une inconnue et traduire une relation', 'x nomme une quantité inconnue. Choisis d’abord ce que x représente, puis relie les quantités connues.'],
  ['La conserverie', 'Lire un tableau et construire une règle', 'Compare deux lignes. Ce qui augmente à chaque fois donne la quantité par lot. Ce qui reste est la quantité fixe.'],
  ['Le banc d’essai', 'Remplacer x et vérifier une solution', 'Remplace chaque x par la valeur proposée. Effectue les multiplications avant les additions. Compare au total demandé.'],
  ['Le ballast', 'Résoudre x + b = c en conservant l’égalité', 'Pour isoler x, enlève le même ajout des deux côtés. L’égalité reste vraie.'],
  ['Le treuil partagé', 'Utiliser les opérations inverses', 'Multiplier et diviser sont des opérations inverses. Partage les deux côtés par le même nombre non nul.'],
  ['Le double treuil', 'Résoudre une équation en deux gestes', 'Retire d’abord l’ajout fixe des deux côtés. Partage ensuite les deux côtés par le coefficient de x.'],
  ['Les casiers', 'Parenthèses et distributivité', 'Le nombre devant la parenthèse multiplie chaque terme à l’intérieur. Imagine plusieurs casiers identiques.'],
  ['La cuisine du bord', 'Traduire un problème en équation', 'Repère ce que l’on cherche, ce qui se répète et ce qui est ajouté une seule fois.'],
  ['Le marché flottant', 'Résoudre et vérifier dans le contexte', 'Une solution doit respecter l’équation ET la situation. Remplace x pour contrôler le montant final.'],
  ['Les étiquettes', 'Lire les écritures abrégées et les coefficients', '4x signifie 4 fois x. Le coefficient 4 multiplie x. Il ne donne pas la valeur de x.'],
  ['Le recyclage', 'Réduire les termes semblables', 'Regroupe les x avec les x, et les nombres avec les nombres. 2x et 2 ne sont pas des termes semblables.'],
  ['Le grand équilibre', 'Résoudre avec x des deux côtés', 'Retire la même quantité de x des deux côtés. Isole ensuite x en gardant les deux côtés égaux.'],
  ['Le phare sous zéro', 'Manipuler les nombres relatifs et les opposés', 'Un retrait peut mener sous zéro. Ajouter l’opposé permet d’annuler une quantité. Vérifie le signe.'],
  ['La voile partagée', 'Résoudre avec des fractions simples', 'Si un tiers de x vaut 4, les trois tiers valent 3 · 4. Une fraction est un partage en parts égales.'],
  ['Le sauvetage autonome', 'Choisir une stratégie et vérifier seul', 'Lis, représente, résous, puis vérifie. Choisis toi-même les opérations utiles.']
] as const;
export type Kind = 'concept' | 'compare' | 'build' | 'number' | 'balance';
export type Equation = { a: number; b: number; c: number; d: number };
export type Mission = {
  id: string; stage: number; kind: Kind; lines: string[]; meaning: string; instruction: string;
  equation?: Equation; display?: string; picture?:string; expected: string; options?: string[];
  tokens?: string[]; hint: string; visual: 'fish' | 'crate' | 'meal' | 'coin' | 'rope' | 'signed';
  groups?: number; per?: number; extra?: number; target?: number; table?: [number, number][];
};
export type Phase = 'guide' | 'practice' | 'solo';
export function near(a: number, b: number) { return Math.abs(a - b) < 1e-8; }
export function numberText(n: number): string {
  if (near(n, Math.round(n))) return String(Math.round(n));
  for (const d of [2, 3, 4, 5, 6, 8, 10]) if (near(n * d, Math.round(n * d))) return `${Math.round(n * d)}/${d}`;
  return String(Number(n.toFixed(5)));
}
export function term(a: number, b: number): string {
  const x = near(a, 0) ? '' : near(a, 1) ? 'x' : near(a, -1) ? '−x' : numberText(a).includes('/') ? `(${numberText(a)})x` : `${numberText(a)}x`;
  return `${x}${near(b, 0) ? (x ? '' : '0') : x ? ` ${b < 0 ? '−' : '+'} ${numberText(Math.abs(b))}` : numberText(b)}`;
}
export function equationText(e: Equation) { return `${term(e.a, e.b)} = ${term(e.c, e.d)}`; }
export function solved(e: Equation) { return near(e.a, 1) && near(e.b, 0) && near(e.c, 0); }
export function transform(e: Equation, op: 'add' | 'x' | 'divide' | 'multiply', n: number): Equation {
  if (!Number.isFinite(n) || ((op === 'divide' || op === 'multiply') && near(n, 0))) return e;
  if (op === 'add') return { ...e, b: e.b + n, d: e.d + n };
  if (op === 'x') return { ...e, a: e.a + n, c: e.c + n };
  const factor = op === 'divide' ? 1 / n : n;
  return { a: e.a * factor, b: e.b * factor, c: e.c * factor, d: e.d * factor };
}
export type MissionValues={a:number;x:number;b:number;k:number;left:number;right:number;whole:number};
export function mission(stage: number, phase: Phase, round = 0, values?:MissionValues): Mission {
  const s = Math.max(0, Math.min(15, stage));
  const p = phase === 'guide' ? 0 : phase === 'practice' ? 1 : 2;
  const k = values?.k ?? ((round % 12) + p * 5);
  const a = values?.a ?? (2+k%3), x=values?.x ?? (5+k%4), b=values?.b ?? (1+k%3), total=a*x+b;
  const common = { id: `${s}-${phase}-${round}`, stage: s, meaning: '', hint: stages[s][2], visual: 'crate' as const };
  const eq = (a: number, b: number, c: number, d: number, lines: string[], visual: Mission['visual'] = 'crate'): Mission => ({
    ...common, kind: 'balance', equation: {a,b,c,d}, display: equationText({a,b,c,d}), lines,
    meaning: `x représente ${visual === 'coin' ? 'le prix inconnu, en francs' : visual === 'signed' ? 'la température inconnue, en degrés' : visual === 'rope' ? (s===14&&p===2 ? 'la longueur d’un morceau, en mètres' : 'la longueur totale de la corde, en mètres') : s===5&&p===2 ? 'le nombre de poissons dans le lot entier' : 'le nombre de poissons dans une caisse'}.`,
    instruction: 'Saute sur les opérations pour isoler x des deux côtés, puis saute sur Vérifier.', expected: `x = ${numberText((d-b)/(a-c))}`, visual
  });
  const build = (display: string, expected: string, tokens: string[], lines: string[], meaning: string, visual: Mission['visual'] = 'crate'): Mission => ({
    ...common, kind: 'build', display, expected, tokens: [...new Set(tokens)], lines, meaning,
    instruction: 'Construis l’étiquette en sautant sur les pièces, puis saute sur Vérifier.', visual
  });
  switch (s) {
    case 0: { const l = values?.left ?? (3+k%5), r = values?.right ?? (l+(p===0?0:(k%3-1)*2)); return { ...common,kind:'compare',lines:[`Le ponton gauche porte ${l} caisses.`,`Le ponton droit porte ${r} caisses.`,`Toutes les caisses ont la même masse.`], instruction:'Saute sur le signe qui compare la gauche à la droite.',display:`${l} ? ${r}`,groups:l,target:r,expected:l===r?'=':l<r?'<':'>',options:['<','=','>'] }; }
    case 1: return build(`? + ${b} = ${x+b}`, `x + ${b} = ${x+b}`, ['x','+',String(b),'=',String(x+b),String(x),'−'], [`Une caisse fermée et ${b} poissons donnent ${x+b} poissons.`, 'On cherche le contenu de la caisse fermée.'], 'x représente le nombre de poissons dans la caisse.','fish');
    case 2: return { ...build('lots → poissons', `${a}x + ${b}`, [`${a}x`,'x','+',String(b),String(total),'−'],['La conserverie prépare des lots identiques.','Quelques poissons restent hors des lots.'], 'x représente le nombre de lots.','fish'),table:[[1,a+b],[2,2*a+b],[4,4*a+b]] };
    case 3: if(p===2){const target=total+(round%2? a:0);return {...common,kind:'compare',visual:'fish',lines:[`Chaque caisse contient ${a} poissons.`,`On doit obtenir ${target} poissons, avec ${b} poissons à côté.`,`On essaie avec ${x} caisses.`],meaning:`x représente le nombre de caisses. On teste x = ${x}.`,instruction:'Le candidat vérifie-t-il l’égalité ? Saute sur = si oui, ≠ sinon.',display:`${a} · ${x} + ${b} ? ${target}`,groups:x,per:a,extra:b,target,expected:total===target?'=':'≠',options:['=','≠']};}
      return { ...common, kind:'number',lines:[`Chaque caisse contient ${a} poissons.`,`Il y a ${x} caisses et ${b} poissons supplémentaires.`],meaning:`x représente le nombre de caisses. Ici, x vaut ${x}.`,display:`${a} · ${x} + ${b} = ?`,instruction:'Saute sur le chargement total correct.',groups:x,per:a,extra:b,visual:'fish',expected:String(total)};
    case 4: return eq(1,b+3,0,x+b+3,[`La caisse fermée et les poissons à côté contiennent ${x+b+3} poissons au total.`,`${b+3} poissons sont à côté de la caisse.`]);
    case 5: return p===2 ? eq(1/a,0,0,x,[`Un lot est partagé en ${a} parts.`,`Une part contient ${x} poissons.`]) : eq(a,0,0,a*x,[`${a} caisses identiques contiennent ${a*x} poissons.`]);
    case 6: return eq(a,b,0,total,[`${a} caisses identiques et ${b} poissons donnent ${total} poissons.`]);
    case 7: return { ...build(`${a}(x + ${b})`,`${a}x + ${a*b}`,[`${a}x`,'+',String(a*b),String(b),'x',String(a)], [`Il y a ${a} casiers identiques.`,`Chaque casier contient une caisse inconnue et ${b} poissons.`], 'x représente le contenu d’une caisse.','fish'),groups:a,extra:b };
    case 8: return {...build('Recette du bateau', `${a}x + ${b} = ${total}`, [`${a}x`,'x','+',String(b),'=',String(total),'−'], [`Pour chaque personne, on prépare ${a} biscuits.`,`On ajoute ${b} biscuits pour le capitaine.`,`On a préparé ${total} biscuits.`], 'x représente le nombre de personnes.','meal'),per:a,extra:b,target:total};
    case 9: return eq(a,b,0,total,[`Au marché, ${a} portions ont le même prix.`,`Le sac coûte ${b} franc${b>1?'s':''}.`,`Le montant payé est de ${total} francs.`],'coin');
    case 10: return build(`${a} fois x`,`${a}x`,[`${a}x`,`${a+1}x`,'x','+',String(a),String(x)],['Écris cette répétition avec un coefficient.'],'x représente une quantité encore inconnue.');
    case 11: return build(`${a}x + ${b} + ${x}x + 2`,`${a+x}x + ${b+2}`,[`${a+x}x`,'+',String(b+2),`${a+b+x+2}x`,String(b),'x'],['Trie les pièces x et les unités pour réduire l’écriture.'],'x représente la valeur commune des caisses.');
    case 12: return eq(a+1,b,1,total,[`Les deux pontons ont la même masse.`,`À gauche : ${a+1} caisses et ${b} unités.`,`À droite : une caisse et ${total} unités.`]);
    case 13: return eq(1,b+5,0,b+5-(3+k%4),[`La température monte de ${b+5} degrés.`,`Elle atteint ${b+5-(3+k%4)} degrés.`,`Retrouve la température de départ.`],'signed');
    case 14: return p===2 ? eq(a,0,0,values?.whole??1,[`${a} morceaux identiques font une corde de ${values?.whole??1} m.`],'rope') : eq(1/a,0,0,x,[`On utilise un ${a===2?'demi':a===3?'tiers':a===4?'quart':'cinquième'} d’une corde.`,`Ce morceau mesure ${x} mètres.`],'rope');
    default: { const source=mission([6,12,14,11,13,7][round%6],phase,round+1,values);return {...source,id:common.id,stage:s,hint:common.hint}; }
  }
}
export function isCorrect(m: Mission, response: string, equation?: Equation): boolean {
  if (m.kind === 'balance') return Boolean(equation && m.equation && solved(equation) && near(equation.d, (m.equation.d-m.equation.b)/(m.equation.a-m.equation.c)));
  if (m.kind === 'build') return equivalent(response, m.expected);
  return response.trim() === m.expected;
}
/** Active-time clock. A hidden tab never accrues learning time. */
export class ActiveClock {
  elapsed = 0; last: number; active = true;
  constructor(now: number) { this.last = now; }
  tick(now: number) { if (this.active) this.elapsed += Math.max(0, now-this.last); this.last = now; }
  visible(visible: boolean, now: number) { this.tick(now); this.active = visible; }
  take(now: number) { this.tick(now); const result = this.elapsed / 1000; this.elapsed = 0; return result; }
}

/** Tiny arithmetic parser, never evaluates JavaScript or arbitrary text. */
export function evaluate(source: string, x: number): number {
  const normalized=source.replace(/\s/g,'').replace(/−/g,'-').replace(/·/g,'*').replace(/(\d|\))x/g,'$1*x');
  const tokens=normalized.match(/\d+(?:\.\d+)?|x|[+*()\/-]/g)||[];
  if(tokens.join('')!==normalized||tokens.length>64) return NaN;
  let i=0;
  function atom():number {const t=tokens[i++];if(t==='-')return -atom();if(t==='+')return atom();if(t==='x')return x;if(t==='('){const v=sum();if(tokens[i++]!==')')return NaN;return v;}return t&&/^\d/.test(t)?Number(t):NaN;}
  function product():number {let v=atom();while(tokens[i]==='*'||tokens[i]==='/'){const op=tokens[i++];const n=atom();v=op==='*'?v*n:v/n;}return v;}
  function sum():number {let v=product();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++];const n=product();v=op==='+'?v+n:v-n;}return v;}
  const v=sum();return i===tokens.length&&Number.isFinite(v)?v:NaN;
}
export function equivalent(response:string, expected:string):boolean {
  const r=response.split('='),e=expected.split('=');if(r.length!==e.length||r.length>2)return false;
  const same=(left:string,right:string)=>[-3,0,2,7].every(x=>near(evaluate(left,x),evaluate(right,x)));
  return r.length===1 ? same(r[0],e[0]) : same(r[0],e[0])&&same(r[1],e[1]) || same(r[0],e[1])&&same(r[1],e[0]);
}

export const MAX_ATTEMPTS = 2;
/** Displayed only after the attempt budget is exhausted. */
export function correctionSteps(m:Mission):string[] {
  if(m.kind==='balance'&&m.equation){
    let e={...m.equation};const lines=[equationText(e)];
    if(e.c){const n=e.c;e=transform(e,'x',-n);lines.push(`Retirer ${numberText(n)}x des deux côtés : ${equationText(e)}.`);}
    if(e.b){const n=e.b;e=transform(e,'add',-n);lines.push(`${n>0?'Retirer':'Ajouter'} ${numberText(Math.abs(n))} des deux côtés : ${equationText(e)}.`);}
    if(!near(e.a,1)){const n=e.a;e=transform(e,'divide',n);lines.push(`Diviser les deux côtés par ${numberText(n)} : ${equationText(e)}.`);}
    return lines;
  }
  if(m.kind==='number')return [`${m.groups} · ${m.per} + ${m.extra} = ${m.expected}.`,'On multiplie d’abord, puis on ajoute la quantité à côté.'];
  if(m.kind==='concept')return [m.hint];
  if(m.kind==='compare'){
    if(m.per)return [`${m.per} · ${m.groups} + ${m.extra} = ${m.per*m.groups!+m.extra!}.`,`On compare ce résultat au total demandé : ${m.target}.`];
    return [`À gauche : ${m.groups}. À droite : ${m.target}.`,`Le signe ${m.expected} compare les valeurs dans cet ordre.`];
  }
  return [m.hint];
}

export function normalizeMissionNotation(m:Mission):Mission {
 const text=algebraNotation;
 const coefficients=[...m.expected.matchAll(/(\d+)\s*·\s*x\b/g)].map(match=>match[1]);
 let tokens=m.tokens?.filter(t=>!(t==='·'&&coefficients.length));
 if(tokens&&coefficients.length)tokens=[...new Set([...tokens,...coefficients.map(a=>`${a}x`)])];
 const display=m.stage===10&&coefficients.length?`${coefficients[0]} fois x`:m.display?text(m.display):undefined;
 return {...m,display,expected:text(m.expected),lines:m.stage===10&&coefficients.length?['Écris cette répétition avec un coefficient.']:m.lines.map(text),meaning:text(m.meaning),instruction:text(m.instruction),hint:text(m.hint),tokens:tokens?.map(text),options:m.options?.map(text)};
}
