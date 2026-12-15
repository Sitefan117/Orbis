import {near,type Equation,type Mission} from './curriculum';
import{operationLabel}from './equation-work';
export type PadAction = { label:string; kind:'answer'|'piece'|'verify'|'erase'|'reset'|'operation'|'operator'|'operand'|'back'|'page'; value?:string; op?:'add'|'x'|'divide'|'multiply'; quantity?:number };
/** Answer pads are scenery, never clickable answer buttons. Only a fresh landing activates one. */
export function padActions(m:Mission,currentEquation?:Equation|null):PadAction[] {
  if(m.kind==='compare'||m.kind==='concept')return (m.options||[]).map(value=>({label:value,kind:'answer',value}));
  if(m.kind==='number'){
    const total=Number(m.expected), g=m.groups||0,p=m.per||0,b=m.extra||0;
    const values=[...new Set([total,g+p+b,g*p,total+p])].filter(n=>Number.isFinite(n)&&n>=0).slice(0,3);
    for(let n=1;values.length<3;n++)if(!values.includes(total+n))values.push(total+n);
    // Rotate per item, so the correct answer does not keep a fixed position.
    const offset=(m.stage+Number(m.id.split('-').at(-1)))%3;
    return values.map((_,i)=>{const value=String(values[(i+offset)%3]);return {label:value,kind:'answer',value};});
  }
  if(m.kind==='build')return [...(m.tokens||[]).map(value=>({label:value,kind:'piece' as const,value})),{label:'Effacer ←',kind:'erase'},{label:'Vérifier ✓',kind:'verify'}];
  const e=currentEquation??m.equation!;
  const actions:PadAction[]=[];
  const add=(op:NonNullable<PadAction['op']>,n:number)=>{
    if(!Number.isFinite(n)||n===0||actions.some(a=>a.op===op&&a.quantity===n))return;
    const label=operationLabel(op,n);
    actions.push({label,kind:'operation',op,quantity:n});
  };
  // Work with the current equation. Unrelated default divisors create detours.
  if(!near(e.c,0)){add('x',-e.c);add('x',e.c);}
  else if(!near(e.b,0)){add('add',-e.b);add('add',e.b);}
  else if(!near(e.a,1)&&!near(e.a,0)){
    const inverse=1/e.a;
    if(Math.abs(e.a)<1&&near(inverse,Math.round(inverse))){add('multiply',Math.round(inverse));add('divide',Math.round(inverse));}
    else {add('divide',e.a);add('multiply',e.a);}
  }
  return [...actions,{label:'Vérifier ✓',kind:'verify'},{label:'Reprendre ↺',kind:'reset'}];
}
export function visiblePads(actions:PadAction[],page:number):PadAction[]{
  if(actions.length<=4)return actions;
  const pages=Math.ceil(actions.length/3),safe=((page%pages)+pages)%pages;
  return [...actions.slice(safe*3,safe*3+3),{label:`Suite → ${safe+1}/${pages}`,kind:'page'}];
}
export function padCenters(count:number):number[] {
  const n=Math.max(0,Math.min(4,count));
  return Array.from({length:n},(_,i)=>50+(i-(n-1)/2)*22);
}
export function landedPad(previousHeight:number,height:number,velocity:number,position:number,count:number):number {
  if(previousHeight<=0||height>0||velocity>=0)return -1;
  return padCenters(count).findIndex(center=>Math.abs(center-position)<=8);
}
