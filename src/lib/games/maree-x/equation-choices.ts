import {near,numberText,solved,type Equation,type Phase} from './curriculum';
import type {PadAction} from './jump-controls';

export type EquationOperator = '+' | '−' | '·' | '÷';
export function isEquationOperator(value:unknown):value is EquationOperator {
  return value==='+'||value==='−'||value==='·'||value==='÷';
}
/** Fade complete commands after two successful guided practice questions in each zone. */
export function separateEquationChoices(phase:Phase,practiceSuccesses:number):boolean {
  return phase==='solo'||(phase==='practice'&&practiceSuccesses>=2);
}
/** Only given quantities and nearby distractors, never the calculated solution. */
export function equationChoicePads(e:Equation,operator:EquationOperator|null):PadAction[] {
  if(solved(e))return [{label:'Vérifier ✓',kind:'verify'},{label:'Reprendre ↺',kind:'reset'}];
  if(!operator)return (['+','−','·','÷'] as const).map(value=>({label:value,kind:'operator',value}));
  const additive=operator==='+'||operator==='−';
  const options:PadAction[]=[];
  const add=(value:number,x=false)=>{
    if(!Number.isFinite(value)||near(value,0)||Math.abs(value)>9999)return;
    const quantity=additive?(operator==='−'?-1:1)*Math.abs(value):value;
    const op=x?'x':additive?'add':operator==='÷'?'divide':'multiply';
    if(options.some(a=>a.op===op&&near(a.quantity!,quantity)))return;
    options.push({label:`${numberText(additive?Math.abs(value):value)}${x?'x':''}`,kind:'operand',op,quantity});
  };
  if(additive){
    // When letters occur on both sides, offer a letter quantity as well as units.
    if(!near(e.c,0))add(e.c,true);
    add(e.b);add(e.d);add(e.a);
  }else{
    add(e.a);
    if(Math.abs(e.a)<1&&!near(e.a,0))add(1/e.a);
    add(e.d);add(e.b);add(e.c);
  }
  for(let n=1;options.length<3;n++)add(n);
  const first=options.slice(0,3);
  // The useful number must not always occupy the same landing pad.
  const offset=Math.abs(Math.round((e.a+e.b+e.c+e.d)*11)+operator.charCodeAt(0))%3;
  return [...first.map((_,i)=>first[(i+offset)%3]),{label:'Autre signe ↶',kind:'back'}];
}
