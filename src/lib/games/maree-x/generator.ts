import {variation} from './variations';
import{mission,type Mission,type Phase}from './curriculum';
function mix(n:number):number {n=Math.imul(n^(n>>>16),0x21f0aaad);n=Math.imul(n^(n>>>15),0x735a2d97);return(n^(n>>>15))>>>0;}
export function missionKey(m:Mission):string{return JSON.stringify([m.stage,m.kind,m.display,m.lines,m.equation,m.expected]);}
function candidate(stage:number,phase:Phase,serial:number,seed:number):Mission{
 let state=mix(seed^Math.imul(serial+1,2654435761)^Math.imul(stage+1,2246822519)^(phase==='solo'?0x10101:0));
 const roll=(max:number)=>{state=mix(state+0x9e3779b9);return state%max;};
 const a=stage===10?2+roll(29):2+roll(4),x=7+roll(6);let b=1+roll(8);while(b===a||b===x)b=b%8+1;
 const left=2+roll(14),sign=roll(3)-1,right=sign===0?left:Math.max(1,left+sign*(1+roll(5)));
 let whole=1+roll(12);while(whole%a===0)whole=whole%12+1;
 const m=mission(stage,phase,serial,{a,x,b,k:roll(1000000),left,right,whole});
 if(m.tokens){const tokens=[...m.tokens];for(let i=tokens.length-1;i>0;i--){const j=roll(i+1);[tokens[i],tokens[j]]=[tokens[j],tokens[i]];}m.tokens=tokens;}
 const theme=roll(3);
 const varied=variation(m,a,b,x,serial,roll);
 if(varied!==m)return varied;
 if(stage===1&&theme){const item=theme===1?'biscuits':'pièces';return {...m,visual:theme===1?'meal':'coin',lines:[`Une boîte fermée et ${b} ${item} à côté donnent ${x+b} ${item}.`,'Retrouve le contenu de la boîte.'],meaning:`x représente le nombre de ${item} dans la boîte.`};}
 if(stage===3&&phase==='practice'&&theme){const item=theme===1?'biscuits':'pièces';return {...m,visual:theme===1?'meal':'coin',lines:[`Chaque boîte contient ${a} ${item}.`,`${x} boîtes et ${b} ${item} à côté.`],meaning:`x compte les boîtes. Ici, x vaut ${x}.`};}
 if(stage===8&&theme===1)return{...m,visual:'coin',display:'Sortie en kayak',lines:[`Une entrée coûte ${a} francs.`,`La réservation coûte ${b} francs.`,`Le groupe paie ${a*x+b} francs.`],meaning:'x représente le nombre d’entrées.'};
 if(stage===9&&theme)return{...m,lines:[`${a} ${theme===1?'places de cinéma':'livres'} ont le même prix.`,`Les frais sont de ${b} francs.`,`On paie ${a*x+b} francs en tout.`]};
 return m;
}
/** A deterministic seed and saved active question make resume independent of later generator changes. */
export function generateMission(stage:number,phase:Phase,serial:number,seed:number,recent:string[]):{question:Mission;serial:number;key:string}{
 const excluded=new Set(recent.slice(-20));
 for(let tries=0;tries<2048;tries++){
  const next=serial+tries*(stage===15?6:1),question=candidate(stage,phase,next,seed),key=missionKey(question);
  if(!excluded.has(key))return{question,serial:next,key};
 }
 throw new Error('Aucune nouvelle situation disponible dans la fenêtre de révision.');
}
