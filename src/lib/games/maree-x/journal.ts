import { equivalent, near, evaluate } from './curriculum';
export const trips: Record<number,{name:string; skills:number[]}> = {
  4:{name:'La première traversée',skills:[0,2,1,4,3]},
  9:{name:'La tempête',skills:[8,5,7,6,9]},
  15:{name:'Le grand sauvetage',skills:[11,7,13,10,14,12,15]}
};
export const delay=3*86400000;
export type Mark={written?:number; reviewed?:number; due?:number; retry?:boolean; seen?:boolean; assisted?:boolean};
export type Book={marks:Record<number,Mark>; runs:Record<string,Run>; scores:Record<string,string>};
export type Run={seed:number; skills:number[]; i:number; wins:number; values:string[]; attempts:number; help:boolean; feedback:string; session:string; streak:number; seconds:number; solved:boolean};
export type Field={label:string; value:string; rule:'number'|'exact'|'formula'|'reduced'|'line'|'check'; choices?:string[]};
export type Sheet={lines:string[]; picture:string; fields:Field[]; tip:string};
const clean=(s:string)=>s.toLowerCase().replace(/\s/g,'').replace(/[−–]/g,'-').replace(/,/g,'.').replace(/[×*]/g,'·').replace(/÷/g,'/');
const number=/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:\/[+-]?\d+)?$/;
export function accepts(field:Field,input:string) {
 const v=clean(input).replace(/(\d)·x/g,'$1x'), answer=clean(field.value);
 if(!v||v.length>80)return false;
 if(field.rule==='exact')return v===answer;
 if(field.rule==='number'){
   const n=v.replace(/^x=/,'');
   return number.test(n)&&near(evaluate(n,0),evaluate(answer,0));
 }
 if(field.rule==='check'){
   const pair=v.split('=');
   return pair.length===2&&pair.every(n=>/^[0-9.+·()/-]+$/.test(n)&&near(evaluate(n,0),Number(answer.split('=')[1])))&&
     (!field.value.includes('·')||v.includes('·'))&&
     (v===answer||pair.reverse().join('=')===answer||
     v.match(/\d+/g)?.sort().join(',')===answer.match(/\d+/g)?.sort().join(','));
 }
 if(!/^[0-9x.+·()=/-]+$/.test(v)||!v.includes('x'))return false;
 if(field.rule==='reduced'&&!/^(?:-?\d*x(?:[+-]\d+)?|-?\d+[+-]\d*x)$/.test(v))return false;
 if(field.rule==='line'&&!/^(?:-?\d*x=-?\d+|-?\d+=-?\d*x)$/.test(v))return false;
 return equivalent(v,answer);
}
export function sheet(stage:number,seed:number):Sheet {
 const a=2+seed%4,b=2+(a-2+1+Math.floor(seed/4)%4)%5,x=8+Math.floor(seed/16)%7,t=a*x+b;
 const f=(label:string,value:string|number,rule:Field['rule']='number',choices?:string[]):Field=>({label,value:String(value),rule,choices});
 const result=f('Valeur de x',x), equation=f('Ton équation',`${a}x + ${b} = ${t}`,'formula');
 const verify=f('Vérification numérique avec le signe =',`${a} · ${x} + ${b} = ${t}`,'check');
 const line=f('Égalité après retrait du terme fixe',`${a}x = ${a*x}`,'line');
 const q=(lines:string[],picture:string,tip:string,...fields:Field[]):Sheet=>({lines,picture,tip,fields});
 switch(stage){
 case 0:{
   const right=a+b+(seed%3)-1;
   return q(['Compare les deux cargaisons.'],`${a} + ${b} ? ${right-1} + 1`,'Calcule séparément les deux membres.',f('Valeur à gauche',a+b),f('Valeur à droite',right),f('Signe',a+b===right?'=':a+b<right?'<':'>','exact',['<','=','>']));
 }
 case 1:return q([`Après avoir vendu ${b} poissons, il en reste ${x}.`,'Retrouve la pêche de départ.'],`? − ${b} = ${x}`,'La vente diminue la quantité initiale.',f('Que représente x ?','Pêche initiale','exact',['Vente','Pêche initiale','Reste']),f('Équation avant résolution',`x − ${b} = ${x}`,'formula'),f('Nombre de poissons avant la vente',x+b));
 case 2:return q([`Un lot et la réserve donnent ${a+b} poissons.`,`Deux lots et la même réserve en donnent ${2*a+b}.`,'x représente le nombre de lots.'],`${a+b} ; ${2*a+b}`,'Compare les deux livraisons.',f('Poissons par lot',a),f('Règle réduite pour x lots',`${a}x + ${b}`,'reduced'),f(`Total pour ${x} lots`,t));
 case 3:return q([`Le bateau doit livrer ${t} poissons.`,`Essaie ${x-1} puis ${x} lots.`,'x représente le nombre de lots.'],`${a}x + ${b}`,'Multiplie avant d’ajouter la réserve.',f(`Total pour x = ${x-1}`,t-a),f(`Total pour x = ${x}`,t),f('Nombre de lots à livrer',x));
 case 4:return q(['Conserve l’équilibre.'],`x − ${b} = ${x}`,'Quel geste annule un retrait ?',f('Opération','+','exact',['−','÷','+','·']),f('Nombre utilisé',b),f('Valeur de x',x+b));
 case 5:return q(['Isole une caisse.'],`${a*x} = ${a}x`,'Combien de groupes identiques vois-tu ?',f('Opération','÷','exact',['−','÷','+','·']),f('Nombre utilisé',a),result);
 case 6:return q(['Résous puis vérifie.'],`${a}x + ${b} = ${t}`,'Retire la partie fixe avant de partager.',line,result,verify);
 case 7:return q([`Un mousse a écrit ${a}x + ${b}.`,'Corrige son développement.'],`${a}(x + ${b})`,'Le facteur agit sur tout le groupe.',f('Expression développée et réduite',`${a}x + ${a*b}`,'reduced'),f('Résultat pour x = 2',a*(2+b)));
 case 8:return q([`La cuisine dispose de ${t} biscuits.`,`On garde ${b} biscuits pour le capitaine.`,`Chaque passager en reçoit ${a}.`,'Combien de passagers peut-on servir ?'],'','Repère ce qui est donné une seule fois.',f('Unité de x','passagers','exact',['biscuits','passagers','francs']),equation,result,verify);
 case 9:return q([`Au cinéma, ${a} places identiques coûtent ${t} francs, frais compris.`,`Les frais sont de ${b} francs pour tout le groupe.`,'Quel est le prix d’une place ?'],'','Les frais restent fixes.',equation,line,f('Prix en francs',x),verify);
 case 10:return q([`Une corde mesure ${a} fois la longueur x.`,'x représente une longueur en mètres.'],Array(a).fill('x').join(' + '),'Le coefficient compte les répétitions.',f('Écriture abrégée',`${a}x`,'reduced'),f(`Longueur pour x = ${x}`,a*x));
 case 11:return q(['Regroupe les termes semblables.'],`${a}x + ${b+2} − x − 2`,'Un x seul a pour coefficient 1.',f('Expression réduite',`${a===2?'':a-1}x + ${b}`,'reduced'));
 case 12:return q(['Résous en conservant l’égalité.'],`${a+2}x + ${b} = 2x + ${t}`,'Retire les mêmes x aux deux membres.',f('Égalité après retrait des x à droite',`${a}x + ${b} = ${t}`,'formula'),line,result);
 case 13:return q(['Retrouve la valeur signée.'],`${a}x − ${b} = −${t}`,'Annule le retrait avant de diviser.',f('Égalité avant division',`${a}x = −${a*x}`,'line'),f('Valeur de x',-x));
 case 14:return q(['Retrouve la longueur du cordage.','x représente la longueur en mètres.'],`(1/${a})x + ${b} = ${x+b}`,'Retire la partie fixe puis reconstitue les parts.',f('Valeur d’une part',x),f('Longueur totale en mètres',a*x));
 default:{
   const d=b+2*x;
   return q([`Atelier A : ${d} francs, puis ${a} francs par objet.`,`Atelier B : ${b} francs, puis ${a+2} francs par objet.`,'Quand les deux prix sont-ils égaux ?'],'','Exprime chaque prix avec le même nombre d’objets.',f('Que représente x ?','Objets','exact',['Francs','Objets','Ateliers']),f('Égalité des deux tarifs',`${a}x + ${d} = ${a+2}x + ${b}`,'formula'),f('Égalité avant division avec un coefficient positif',`2x = ${2*x}`,'line'),f('Nombre d’objets',x),f('Montant commun en francs',a*x+d));
 }
 }
}
export function status(m:Mark={},game=false){
 if(m.retry)return 'À retravailler';
 if(m.reviewed&&m.written&&game)return 'Consolidé';
 if(m.written&&game)return 'Maîtrisé';
 if(game)return 'Réussi dans le jeu';
 if(m.written)return 'Cahier réussi';
 if(m.seen)return 'En découverte';
 return 'À découvrir';
}

/** Only an independent, delayed check can consolidate both supports. */
export function markResult(old:Mark|undefined,mode:string,independent:boolean,passed:boolean,now:number):Mark {
 const m:Mark={...old,seen:true,assisted:!independent};
 if(!independent){
   m.retry=true;
   m.due=now;
   delete m.reviewed;
 }else if(mode==='cahier'){
   m.retry=false;
   m.written=now;
   m.due=now+delay;
   delete m.reviewed;
 }else if(mode==='revision'){
   if(m.written&&passed&&now-m.written>=delay&&now>=(m.due??0)){
     m.reviewed=now;
     m.due=now+7*86400000;
   }else if(m.retry){
     m.due=now+delay;
   }
   m.retry=false;
 }
 return m;
}
