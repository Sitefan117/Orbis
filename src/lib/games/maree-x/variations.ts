import { equationText, numberText, type Mission, type Equation } from './curriculum';

/** Keep the original scene and landing controls. Only the given data are illustrated. */
export function variation(m:Mission, a:number, b:number, x:number, serial:number, roll:(max:number)=>number):Mission {
 const s=m.stage;
 const balance=(e:Equation, lines:string[],meaning='x représente la valeur cherchée.',visual:Mission['visual']='crate'):Mission=>({
   id:m.id,stage:s,kind:'balance',lines,meaning,visual,equation:e,display:equationText(e),
   expected:'x = '+numberText((e.d-e.b)/(e.a-e.c)),instruction:'Isole x en gardant les deux membres égaux.',
   hint:'Annule un terme à la fois. Fais la même opération dans les deux membres.'
 });
 const choice=(display:string,lines:string[],options:string[],hint:string,picture=display):Mission=>{
   const offset=roll(options.length);
   return {id:m.id,stage:s,kind:'concept',display,lines,options:options.slice(offset).concat(options.slice(0,offset)),
     expected:options[0],hint,visual:'fish',meaning:'',instruction:lines[lines.length-1],picture};
 };
 const v=serial%4;
 if(s===0&&v){
   const n=a+b, r=n+roll(3)-1;
   return choice(v===1?`${n} ? ${r-1} + 1`:`${a} + ${b} ? ${r-1} + 1`,['Compare les deux chargements.'],[n===r?'=':n<r?'<':'>',...(n===r?['<','>']:['=',n<r?'>':'<'])],'Calcule chaque côté séparément.');
 }
 if(s===1&&v===1)return {...m,display:'La pêche du matin',picture:`? − ${b} = ${x}`,lines:[`On vend ${b} poisson${b===1?'':'s'}.`,`Il en reste ${x}.`,'Écris l’équation de départ.'],meaning:'x représente la pêche avant la vente.',expected:`x − ${b} = ${x}`,tokens:roll(2)?['−',String(x),'x','=',String(b),'+']:['x',String(b),'+','=',String(x),'−'],hint:'La pêche diminue après la vente.'};
 if(s===1&&v===3)return choice(`? + ${b} = ${x+b}`,[`On ajoute ${b} poissons au panier.`,`Il y en a maintenant ${x+b}.`,'Quelle quantité inconnue désigner par x ?'],['Au départ','Ajout','Total'],'Repère les deux quantités déjà connues.');
 if(s===2&&v===2)return {...choice('Lots → poissons',[`Prévois le total pour ${x} lots.`],[String(a*x+b),String(a*x),String((a+b)*x)],'Trouve la variation entre les deux premières lignes.'),table:m.table};
 if(s===3&&v===1)return choice(`${a}x + ${b}`,[`Pour x = ${x-1}, le total vaut ${a*(x-1)+b}.`,`Pour x = ${x}, le total vaut ${a*x+b}.`,`Quel total pour x = ${x+1} ?`],[String(a*(x+1)+b),String(a*(x+1)),String(a*x+b+1)],'Compare les deux essais avant de remplacer x.');
 if(s===4&&v===2)return choice(`x + ${b} = ${x+b}`,[`Lina écrit x = ${x+b} + ${b}.`,'Que faut-il faire aux deux membres ?'],[`− ${b}`,`+ ${b}`,`− ${x+b}`],'Cherche ce qui annule le terme ajouté.');
 if((s===4||s===6)&&serial%2){
   const k=s===4?1:a;
   return balance({a:k,b:-b,c:0,d:k*(x+2)-b},[`On retire ${b} poisson${b===1?'':'s'} de la réserve de ${k} caisse${k===1?'':'s'}.`,`Il reste ${k*(x+2)-b} poissons.`,'Retrouve la quantité initiale par caisse.'],'x représente le contenu d’une caisse.','fish');
 }
 if(s===7&&v===1)return choice(`${a}x + ${a*b}`,[`Forme ${a} groupes identiques.`],[`${a}(x + ${b})`,`${a}(x + ${a*b})`,`${a}(x − ${b})`],'Partage les deux termes par le même facteur.');
 if(s===7&&v===2)return choice(`${a}(x + ${b}) = ${a*(x+b)}`,['Partage les casiers puis trouve x.'],[String(x),String(x+b),String(x+2*b)],'Divise par le nombre de casiers avant d’enlever les unités.');
 if(s===7&&v===3)return choice(`${a}(x + ${b})`,[`Lina propose ${a}x + ${b}.`,'Choisis le bon développement.'],[`${a}x + ${a*b}`,`${a}x + ${b}`,`x + ${a*b}`],'Le facteur multiplie chacun des termes.');
 if(s===8&&v===1)return choice('Sortie en mer',[`On paie ${a*x+b} francs pour ${a} places.`,`Les frais fixes sont de ${b} francs.`,'Pour chercher le prix par place, que désigne x ?'],['CHF/place','Places','Total CHF'],'Cherche la grandeur qui manque et son unité.',String(a*x+b));
 if(s===9&&v===1)return balance({a,b:-b,c:0,d:a*x-b},[`${a} entrées au même prix.`,`Remise unique de ${b} francs.`,`On verse ${a*x-b} francs.`],'x représente le prix d’une entrée, en francs.','coin');
 if(s===9&&v===3)return choice(`${a}(x + ${b})`,[`Chaque filet contient x poissons et ${b} crabes.`,`Combien d’animaux dans ${a} filets si x vaut ${x} ?`],[String(a*(x+b)),String(a*x+b),String(a*x)],'Calcule le contenu d’un filet entier.');
 if(s===10&&v===2)return choice(`${a}x + ${b}`,['Quel est le coefficient de x ?'],[String(a),String(b),String(a+b)],'Repère le facteur de la lettre.');
 if(s===11&&v===1)return choice(`${a}x + x − ${a}x + ${b}`,['Réduis l’expression.'],[`x + ${b}`,String(b),`${a}x + ${b}`],'Repère les termes opposés.');
 if(s===11&&v===2)return choice(`${x}x − ${a}x + ${b+2} − 2`,['Réduis l’expression.'],[`${x-a}x + ${b}`,`${x+a}x + ${b}`,`${x-a}x + ${b+4}`],'Garde le signe de chaque terme.');
 if(s===12&&v){
   const c=2+roll(3);
   return balance(v===1?{a:1,b:b+a*x,c:a+1,d:b}:{a:a+c,b:-b,c,d:a*x-b},['Les deux chargements ont la même masse.'],'x représente la masse d’une caisse, en kg.');
 }
 if(s===13&&v)return balance(v===1?{a:-a,b:0,c:0,d:a*x}:v===2?{a,b:-b,c:0,d:-a*x-b}:{a,b,c:0,d:b-a*x},['Observe le signe de chaque terme.'],'x représente le nombre relatif cherché.','signed');
 if(s===14&&v){
   const e=v===1?{a:1/a,b,c:0,d:x+b}:v===2?{a:.75,b:0,c:0,d:3*x}:{a:1,b:.5,c:0,d:x};
   return balance(e,['Calcule la longueur inconnue.'],'x représente une longueur en mètres.','rope');
 }
 return m;
}
