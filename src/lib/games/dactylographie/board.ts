import { finger } from './engine';

type Key = { label:string; x:number; y:number; w:number; h:number; shift:string; alt:string };
export const keys: Key[] = [];
// Unité de 50 points, disposition ISO suisse française.
function row(y:number, labels:string, start=0) {
  let x=start;
  for (const item of labels.split(' ')) {
    const [label,width,height] = item.split(':');
    const w=Number(width||1), h=Number(height||1);
    if(label!=='~') keys.push({label,x:x*50,y:y*50,w:w*50,h:h*50,shift:'',alt:''});
    x+=w;
  }
}
row(0,'Échap ~ F1 F2 F3 F4 ~:0.5 F5 F6 F7 F8 ~:0.5 F9 F10 F11 F12');
row(0,'Impr Arrêt Pause',15.3);
row(1.2,"§ 1 2 3 4 5 6 7 8 9 0 ' ^ ⌫:2");
row(2.2,'Tab:1.5 q w e r t z u i o p è ¨ ↵:1.5:2');
row(3.2,'Verr.Maj:1.75 a s d f g h j k l é à $:0.75');
row(4.2,'Maj:1.25 < y x c v b n m , . - Maj:2.75');
row(5.2,'Ctrl:1.25 Win:1.25 Alt:1.25 Espace:6.25 AltGr:1.25 Win:1.25 Menu:1.25 Ctrl:1.25');
row(1.2,'Inser Début Pg↑',15.3);
row(2.2,'Suppr Fin Pg↓',15.3);
row(4.2,'↑',16.3);
row(5.2,'← ↓ →',15.3);
row(1.2,'Verr ÷ × −',18.6);
row(2.2,'7 8 9 +:1:2',18.6);
row(3.2,'4 5 6',18.6);
row(4.2,'1 2 3 ↵:1:2',18.6);
row(5.2,'0:2 .',18.6);
const signs: Record<string,string> = {
  '§':'°','1':'+¦','2':'"@','3':'*#','4':'ç°','5':'%§','6':'&¬','7':'/|','8':'(¢','9':')','0':'=',
  "'":'?´','^':'`~','è':'ü[','¨':'!]','é':'ö','à':'ä{','$':'£}','<':'>\\',',':';','.':':','-':'_','e':' €'
};
for(const key of keys) {
  if(key.x>=750) continue;
  const marks=signs[key.label] || '';
  key.shift=marks[0]?.trim()??'';
  key.alt=marks[1]??'';
}
export function baseKey(char:string) {
  if (char === ' ') return 'Espace';
  if (char === '\n') return '↵';
  const lower = char.toLocaleLowerCase('fr-CH');
  const direct = keys.find(k => k.x < 750 && k.label === lower);
  if (direct) return direct.label;
  const shifted = keys.find(k => k.x < 750 && (k.shift === char || k.alt === char));
  if (shifted) return shifted.label;
  const plain = lower.normalize('NFD')[0];
  return keys.find(k => k.x < 750 && k.label === plain)?.label ?? '';
}
export const point = (char:string) => {
  const key=keys.find(k=>k.x < 750 && k.label===baseKey(char));
  return key ? {x:key.x+key.w/2,y:key.y+key.h/2} : {x:368,y:284};
};
export const digits = [...'asdfjklé'].map((key,i)=>({
  key, name:finger(key), base:point(key), root: {x:[133,170,209,248,432,471,510,549][i],y:[292,281,277,283,283,277,281,292][i]}
}));
export function pose(active:string) {
  return digits.map(d=>active && finger(baseKey(active))===d.name ? point(active) : d.base).concat(
    [{x:293,y:285},active===' '?point(' '):{x:337,y:285}]);
}

// Les deux mains partagent la même couleur pour chaque type de doigt.
export function fingerColor(name:string) {
  if (name.startsWith('auriculaire')) return '#d782aa';
  if (name.startsWith('annulaire')) return '#b69bd9';
  if (name.startsWith('majeur')) return '#81b8e8';
  if (name.startsWith('index')) return '#79c6a9';
  if (name.startsWith('pouce')) return '#e9ba71';
  return '';
}
export function keyColor(key:Key) {
  if (key.x >= 750 || key.y < 50) return '';
  const mapped:Record<string,string> = {
    '§':'auriculaire gauche','1':'auriculaire gauche','2':'annulaire gauche',
    '3':'majeur gauche','4':'index gauche','5':'index gauche','6':'index droit',
    '7':'index droit','8':'majeur droit','9':'annulaire droit','0':'auriculaire droit',
    "'":'auriculaire droit','^':'auriculaire droit','Tab':'auriculaire gauche',
    'Verr.Maj':'auriculaire gauche','Maj':'auriculaire gauche','⌫':'auriculaire droit',
    '↵':'auriculaire droit','Espace':'pouce','AltGr':'pouce'
  };
  const name = key.label === 'Maj' && key.x > 300 ? 'auriculaire droit' : mapped[key.label] || finger(key.label);
  return fingerColor(name);
}
