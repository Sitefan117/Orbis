/** Exercices fixes de manipulation, indépendants des missions et sauvegardes Nexus. */
export type Point = readonly [number,number];
export type Band = '6H'|'7–8H'|'9H';
export type Move =
 | {kind:'translation'; dx:number; dy:number}
 | {kind:'vertical'; axis:number}
 | {kind:'horizontal'; axis:number}
 | {kind:'diagonal'}
 | {kind:'central'; center:Point}
 | {kind:'rotation'; center:Point; direction:1|-1};
export type Scenario={id:string;band:Band;instruction:string;source:Point[];move:Move};
export function imagePoint([x,y]:Point,move:Move):Point{
 switch(move.kind){
  case 'translation':return [x+move.dx,y+move.dy];
  case 'vertical':return [2*move.axis-x,y];
  case 'horizontal':return [x,2*move.axis-y];
  case 'diagonal':return [y,x];
  case 'central':return [2*move.center[0]-x,2*move.center[1]-y];
  case 'rotation':{const [a,b]=move.center;return [a-move.direction*(y-b),b+move.direction*(x-a)];}
 }
}
export const SCENARIOS:Scenario[]=[
 {id:'base-glisser',band:'6H',instruction:'Déplace chaque sommet de 3 carreaux à droite et 1 vers le haut.',source:[[-3,-2],[-1,-2],[-3,0]],move:{kind:'translation',dx:3,dy:1}},
 {id:'base-miroir',band:'6H',instruction:'Construis l’image de chaque sommet dans le miroir vertical.',source:[[-3,-2],[-1,-1],[-2,1]],move:{kind:'vertical',axis:0}},
 {id:'base-glisser2',band:'6H',instruction:'Déplace chaque sommet de 2 carreaux à gauche et de 2 vers le bas.',source:[[1,2],[3,1],[2,3]],move:{kind:'translation',dx:-2,dy:-2}},
 {id:'base-miroir2',band:'6H',instruction:'Construis l’image de chaque sommet dans le miroir horizontal.',source:[[-2,1],[1,3],[2,1]],move:{kind:'horizontal',axis:0}},
 {id:'consol-deplace',band:'7–8H',instruction:'Translate la figure de 4 unités vers la droite et 3 vers le bas.',source:[[-3,1],[-1,3],[0,1]],move:{kind:'translation',dx:4,dy:-3}},
 {id:'consol-miroir',band:'7–8H',instruction:'Réfléchis la figure autour de la droite verticale pointillée x = 1.',source:[[-1,-2],[1,1],[0,3]],move:{kind:'vertical',axis:1}},
 {id:'consol-diag',band:'7–8H',instruction:'Réfléchis les sommets autour de l’axe oblique pointillé.',source:[[-3,1],[-1,2],[0,-2]],move:{kind:'diagonal'}},
 {id:'consol-tourne',band:'7–8H',instruction:'Fais tourner les sommets de 90° dans le sens antihoraire autour de O.',source:[[1,1],[3,1],[1,3]],move:{kind:'rotation',center:[0,0],direction:1}},
 {id:'av-central',band:'9H',instruction:'Construis les images par symétrie centrale de centre O.',source:[[-2,1],[-1,3],[0,1]],move:{kind:'central',center:[1,0]}},
 {id:'av-rotation',band:'9H',instruction:'Effectue une rotation de 90° dans le sens horaire autour de O.',source:[[-1,-2],[0,-3],[1,-1]],move:{kind:'rotation',center:[1,1],direction:-1}},
 {id:'av-diag',band:'9H',instruction:'Construis l’image par symétrie axiale autour de la droite diagonale.',source:[[-4,0],[-2,1],[-1,-1]],move:{kind:'diagonal'}},
 {id:'av-centre',band:'9H',instruction:'Construis l’image de la figure par un demi-tour de centre O (extérieur à la figure).',source:[[0,1],[2,3],[3,1]],move:{kind:'central',center:[0,0]}}
];
export function isCorrect(s:Scenario,answer:Point[]):boolean{
 return answer.length===s.source.length&&s.source.every((source,i)=>{const p=answer[i],expected=imagePoint(source,s.move);return !!p&&p[0]===expected[0]&&p[1]===expected[1];});
}
