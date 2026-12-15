import{algebraNotation}from './notation';
export type PictureNode={kind:'unknown';letter:'x'|'?'}|{kind:'units';count:number}|{kind:'sum';parts:{negative:boolean;node:PictureNode}[]}|{kind:'group';count:number;child:PictureNode};
export type PictureRelation={left:PictureNode;sign?:string;right?:PictureNode};
/** Draw the supplied expression, never simplify it and never read the expected answer. */
export function pictureExpression(source:string):PictureRelation|null {
 const text=algebraNotation(source.split(';')[0].trim()).replace(/(\d+) fois x/g,'$1x').replace(/−/g,'-').replace(/\s/g,'');
 if(!text||text.length>180)return null;
 const questionSign=text.indexOf('?')>0&&text.indexOf('?')<text.length-1;
 const parts=text.split(questionSign?/([=<>≠?])/:/([=<>≠])/);if(parts.length>3)return null;
 const parse=(expression:string):PictureNode|null=>{
  const tokens=expression.match(/\d+(?:\.\d+)?(?:\/\d+)?|[x?()+*·÷-]/g)||[];
  if(tokens.join('')!==expression||tokens.length>100)return null;
  let i=0,depth=0;
  function atom():PictureNode{
   if(++depth>12)throw Error('depth');const token=tokens[i++];let node:PictureNode;
   if(token==='x'||token==='?')node={kind:'unknown',letter:token};
   else if(token==='-')node={kind:'group',count:-1,child:atom()};
   else if(token==='('){node=sum();if(tokens[i++]!==')')throw Error('parenthesis');}
   else if(token&&/^\d/.test(token)){const [n,d='1']=token.split('/');const count=Number(n)/Number(d);if(!Number.isFinite(count))throw Error('number');node={kind:'units',count};}
   else throw Error('token');depth--;return node;
  }
  function product():PictureNode{
   let node=atom();while(tokens[i]==='*'||tokens[i]==='·'||tokens[i]==='÷'||tokens[i]==='x'||tokens[i]==='('){
    const explicit=['*','·','÷'].includes(tokens[i]),op=explicit?tokens[i++]:'';const right=atom();
    if(op==='÷'){if(right.kind!=='units'||right.count===0)throw Error('division');node={kind:'group',count:1/right.count,child:node};}
    else if(node.kind==='units')node={kind:'group',count:node.count,child:right};
    else if(right.kind==='units')node={kind:'group',count:right.count,child:node};
    else throw Error('nonlinear');
   }return node;
  }
  function sum():PictureNode{const entries=[{negative:false,node:product()}];while(tokens[i]==='+'||tokens[i]==='-'){const negative=tokens[i++]==='-';entries.push({negative,node:product()});}return entries.length===1?entries[0].node:{kind:'sum',parts:entries};}
  try{const node=sum();return i===tokens.length?node:null;}catch{return null;}
 };
 const left=parse(parts[0]);if(!left)return null;
 if(parts.length===1)return{left};const right=parse(parts[2]);return right?{left,sign:parts[1],right}:null;
}

export function pictureDescription(model:PictureRelation):string {
 const node=(value:PictureNode):string=>{
  if(value.kind==='unknown')return value.letter==='x'?'une caisse de valeur x':'une quantité inconnue';
  if(value.kind==='units')return `${value.count} unités visibles`;
  if(value.kind==='group')return `${value.count} groupes identiques contenant ${node(value.child)}`;
  return value.parts.map((part,i)=>`${part.negative?'retirer ':i?'ajouter ':''}${node(part.node)}`).join(', ');
 };
 return model.right?`À gauche : ${node(model.left)}. À droite : ${node(model.right)}.${model.sign==='='?' Les deux côtés ont la même valeur.':''}`:node(model.left);
}
