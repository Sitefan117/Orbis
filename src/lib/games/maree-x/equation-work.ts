import{numberText}from './curriculum';
export function operationAmount(n:number):string {const text=numberText(n);return text.includes('/')?`(${text})`:text;}
export function operationLabel(op:'add'|'x'|'divide'|'multiply',n:number):string{
 const sign=op==='add'||op==='x'?(n<0?'−':'+'):op==='divide'?'÷':'·';
 return `${sign} ${operationAmount(op==='add'||op==='x'?Math.abs(n):n)}${op==='x'?'x':''}`;
}
function normalizeLegacy(text:string):string{return text.replace(/([−-]?\d+\/\d+)x\b/g,'($1) · x');}
export type WorkLine={before:string;action:string;expanded?:string;after:string};
export function equationWork(steps:string[]):WorkLine[]{
 return steps.map(step=>{
  const arrow=step.indexOf(' → ');let annotation=-1,depth=0;
  // Fractional factors have their own parentheses inside the final annotation.
  if(step.endsWith(')'))for(let i=step.length-1;i>arrow;i--){if(step[i]===')')depth++;else if(step[i]==='('){depth--;if(depth===0){if(step[i-1]===' ')annotation=i-1;break;}}}
  if(arrow<0)return{before:'',action:'Geste enregistré',after:normalizeLegacy(step)};
  const before=normalizeLegacy(step.slice(0,arrow)),after=normalizeLegacy(step.slice(arrow+3,annotation>arrow?annotation:undefined));
  const action=annotation>arrow?step.slice(annotation+2,-1):'Même opération des deux côtés';
  const operation=action.match(/^([+−÷·]) (.+) des deux côtés$/),sides=before.split(' = ');
  const expanded=operation&&sides.length===2?`(${sides[0]}) ${operation[1]} ${operation[2]} = (${sides[1]}) ${operation[1]} ${operation[2]}`:undefined;
  return{before,action,expanded,after};
 });
}
