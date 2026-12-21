// Modèles de cours. Les nombres ci-dessous sont des exemples résolus, jamais des réponses de validation.
(function (g) {
  'use strict';
  const E = g.MentalEngine;
  const {esc, fmt} = E;
  const lessons = new Map();
  const ink = '#183f43', mint = '#bce4d5', sand = '#ffe2a7', sky = '#dbeafa';
  const repeat = (n, f) => Array.from({length:n}, (_, i) => f(i)).join('');
  const rect = (x,y,w,h,fill='white',r=0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${ink}" stroke-width="1.6"/>`;
  const path = (d, fill='none', dash='') =>
    `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="2" ${dash?'stroke-dasharray="6 4"':''}/>`;
  const label = (x,y,t,size=19) =>
    `<text text-anchor="middle" x="${x}" y="${y}" fill="${ink}" font-family="Arial,sans-serif" font-weight="600" font-size="${size}">${esc(t)}</text>`;
  const dot = (x,y,r=7,color=ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${ink}" stroke-width="1.5"/>`;
  const drawing = (height,body) => ({height,body});

  // Les deux lignes partagent la même largeur. Chaque segment est proportionnel à sa valeur.
  function bands(...rows) {
    return drawing(12+rows.length*55, rows.map((row,j)=>{
      const total=row.reduce((a,b)=>a+b[0],0);
      let x=16;
      return row.map(([v,t],i)=>{
        const w=528*v/total, y=8+55*j;
        const block=rect(x,y,w,43,[mint,sand,sky,'white'][i%4])+label(x+w/2,y+28,t,Math.min(20,w/(String(t).length*.65)));
        x+=w;
        return block;
      }).join('');
    }).join(''));
  }
  // Chaîne de calcul, à distinguer d’une droite graduée.
  function steps(values,actions) {
    const gap=448/(values.length-1);
    return drawing(112,values.map((v,i)=>{
      const x=56+i*gap;
      return rect(x-48,46,96,50,i===values.length-1?mint:sky,9)+label(x,78,v,21)+
        (i?path(`M${x-gap+50} 72 H${x-52} l-9 -6 m9 6 l-9 6`)+label(x-gap/2,28,actions[i-1],18):'');
    }).join(''));
  }
  function line(from,to,via) {
    const lo=Math.min(0,from,to), hi=Math.max(1,from,to), x=n=>30+500*(n-lo)/(hi-lo);
    const pts=via===undefined?[from,to]:[from,via,to];
    let body=path('M30 89 H530');
    for(let i=lo;i<=hi;i++) {
      body+=path(`M${x(i)} 82 v14`)+label(x(i),119,i,17);
    }
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],d=Math.sign(b-a),X=x(b);
      body+=path(`M${x(a)} 80 Q${(x(a)+X)/2} 5 ${X} 80 l${-d*12} -5 M${X} 80 v-13`)+label((x(a)+X)/2,30,(d>0?'+':'−')+Math.abs(b-a));
    }
    return drawing(132,body+dot(x(from),89,5)+dot(x(to),89,6,sand));
  }
  function boxes(count,filled,extra=0) {
    return drawing(128,repeat(count,k=>repeat(10,i=>{
      const n=10*k+i,x=(count===1?155:14)+k*278+50*(i%5),y=12+50*Math.floor(i/5);
      return rect(x,y,50,50)+(n<filled?dot(x+25,y+25,12):n<filled+extra?dot(x+25,y+25,12,sand):'');
    })));
  }
  function packs(groups,each,left=0) {
    const w=Math.min(102,510/(groups+(left?1:0)));
    const cols=Math.max(1,Math.ceil(Math.sqrt(each))),rows=Math.ceil(each/cols);
    const pitch=Math.min(23,(w-8)/cols);
    const start=(560-w*(groups+(left?1:0)))/2;
    return drawing(142,repeat(groups+(left?1:0),k=>{
      const x=start+k*w;
      return rect(x,8,w-5,92,k===groups?sand:k%2?sky:mint,8)+
        repeat(k===groups?left:each,i=>dot(x+(w-5)/2+(i%cols-(cols-1)/2)*pitch,54+(Math.floor(i/cols)-(rows-1)/2)*pitch,Math.min(7,pitch*.32)))+
        label(x+(w-5)/2,126,k===groups?'reste':each,17);
    }));
  }
  function array(rows,cols,split=cols,removed=false){
    const d=Math.min(32,198/rows);
    const x=280-cols*d/2;
    return drawing(rows*d+24,rect(x,10,d*split,d*rows,mint)+
      (split<cols?rect(x+d*split,10,d*(cols-split),rows*d,sand):'')+
      repeat(rows,i=>repeat(cols,j=>{
        const X=x+(j+.5)*d,Y=10+(i+.5)*d;
        return dot(X,Y,d/4,j<split?ink:'white')+(removed&&j>=split?path(`M${X-8} ${Y+8} l16 -16`):'');
      })));
  }
  function ranks(before,after) {
    const names=['millions','cent. milliers','diz. milliers','milliers','centaines','dizaines','unités','dixièmes','centièmes','millièmes'];
    const parsed=[before,after].map(n=>String(n).replaceAll(' ','').split(','));
    const ints=Math.max(2,...parsed.map(([a])=>a.length)), decs=Math.max(1,...parsed.map(([,b=''])=>b.length));
    const cols=names.slice(7-ints,7+decs), w=540/cols.length;
    const digits=parsed.map(([a,b=''])=>(a.padStart(ints)+b.padEnd(decs)).split(''));
    return drawing(154,cols.map((name,i)=>{
      const x=10+i*w;
      return label(x+w/2,23,name,Math.min(15,w/(name.length*.57)))+
        digits.map((n,j)=>rect(x,34+52*j,w,52,j?mint:sky)+label(x+w/2,69+j*52,n[i],25)).join('');
    }).join('')+repeat(2,j=>dot(10+ints*w,71+j*52,11,'white')+label(10+ints*w,75+j*52,',',28)));
  }
  function add(code,question,visual,caption,method,check,practice,foundation='') {
    if(lessons.has(code))throw Error('Théorie en double '+code);
    lessons.set(code,{question,visual,caption,method,check,practice,foundation});
  }
  add('PC01','3 + 2',line(3,5),'Le point plein indique le départ. Je compte les sauts.',
    'Je pars de 3. Deux pas vers la droite me mènent à 4 puis à 5.',
    'Si je retire les 2 que je viens d’ajouter, je retrouve 3.','Pars de 4 et ajoute 3. Montre chaque saut.');
  add('PC02','7 − 3',line(7,4),'Je pars de 7. Je ne compte pas le point de départ.',
    'Je recule de trois pas. Je dis 6, puis 5, puis 4. Il reste 4.',
    'Je remets ce que j’ai retiré. 4 + 3 = 7.','Montre 7 − 4 sur la droite.');
  add('PC03','Le double de 6',packs(2,6),'Deux groupes ont chacun 6 jetons.',
    'Je réunis deux fois la même quantité. 6 + 6 = 12.',
    'Si je partage 12 en deux parts égales, chacune contient 6 jetons.','Dessine deux groupes de 7 jetons.');
  add('PC04','La moitié de 12',packs(2,6),'Chaque cadre représente la part d’une personne.',
    'Je distribue 12 jetons à deux personnes, un chacun à tour de rôle. Chacune reçoit 6 jetons.',
    'Les deux parts sont égales et 6 + 6 = 12.','Partage 14 jetons entre deux personnes. Combien chacune reçoit-elle ?');
  add('PC06','8 + 5',line(8,13,10),'Je coupe le trajet de 5 en deux sauts, +2 puis +3.',
    'Il manque 2 à 8 pour faire 10. Je prends 2 dans 5. Il reste 3 à ajouter. 10 + 3 = 13.',
    'J’ai ajouté 2 + 3, donc exactement 5. En reculant de 5 depuis 13, je retrouve 8.','Pour 9 + 6, combien prends-tu dans 6 pour faire 10 ?');
  add('PC07','13 − 5',line(13,8,10),'Je recule de 3 puis de 2.',
    'Je retire 3 pour atteindre 10. Sur les 5 à retirer, il en reste 2. 10 − 2 = 8.',
    '8 + 5 = 13. Je retrouve le départ.','Pour 14 − 6, commence par aller à 10.');
  add('PC08','7 + 0 et 7 − 0',boxes(1,7),'Les sept jetons restent dans la boîte.',
    'Ajouter zéro, c’est ne rien ajouter. Retirer zéro, c’est ne rien enlever.',
    'Je recompte les jetons. 7 + 0 = 7 et 7 − 0 = 7.','Que devient 12 si tu retires zéro ?');
  add('PC09','7 × 1 et 7 × 0',drawing(204,repeat(2,j=>repeat(7,i=>rect(39+i*70,8+j*99,61,52,j?sand:mint,6)+(j?'':dot(69+i*70,34,10)))+label(280,86+99*j,j?'7 boîtes vides':'7 boîtes avec 1 jeton chacune'))),
    'Le nombre de boîtes reste le même. Leur contenu change.',
    'Avec un jeton dans chacune des sept boîtes, j’ai 7 jetons. Si toutes sont vides, je n’ai aucun jeton.',
    '7 × 1 = 7. En additionnant sept zéros, je trouve bien 7 × 0 = 0.','Explique la différence entre 5 + 0 et 5 × 0.');
  for(const [code,a,b] of [['PC10',7,10],['PC11',13,20]]) {
    add(code,`${a} + ? = ${b}`,boxes(b/10,a),b===10?'Chaque ligne contient cinq places.':'Je regarde les deux boîtes de dix. La première est pleine.',
      `Je compte les cases vides. Il manque ${b-a} jetons pour arriver à ${b}.`,
      `${a} + ${b-a} = ${b}. On peut aussi écrire ${b} = ${a} + ${b-a}.`,`Combien manque-t-il à ${b-2} pour atteindre ${b} ?`);
  }
  const tenths='Une unité vaut 10 dixièmes ou 100 centièmes. Par exemple, 0,5 = 0,50.';
  add('DC01','30 + 40',bands([[3,'3 dizaines'],[4,'4 dizaines']],[[7,'7 dizaines']]),'Une dizaine vaut 10 unités.',
    'Je compte les paquets de dix. 3 + 4 = 7, donc 7 dizaines valent 70.','70 − 40 = 30.','Calcule 20 + 60 en dizaines.');
  add('DC02','70 − 30',bands([[7,'7 dizaines']],[[4,'4 restantes'],[3,'3 retirées']]),'Je retire trois paquets entiers.',
    '7 dizaines moins 3 dizaines donnent 4 dizaines, soit 40.','40 + 30 = 70.','Retire 20 de 90.');
  add('DC03','67 + ? = 100',steps([67,70,100],['+3','+30']),'Je rejoins la dizaine suivante, puis la centaine.',
    'Je réunis les deux ajouts. 3 + 30 = 33.','67 + 33 = 100.','Combien manque-t-il à 58 pour faire 100 ?');
  add('DC06','Le double de 24',bands([[20,'20'],[4,'4'],[20,'20'],[4,'4']],[[40,'40'],[8,'8']]),'Je retrouve deux fois 20 et deux fois 4.',
    'Je double 20 puis 4. Je réunis 40 et 8, soit 48.','48 ÷ 2 = 24.','Double 36 en deux étapes.');
  add('DC07','La moitié de 48',bands([[40,'40'],[8,'8']],[[20,'20'],[20,'20'],[4,'4'],[4,'4']]),'Chacun reçoit une part de 20 et une part de 4.',
    'Je partage 40 entre deux personnes, puis 8 entre les mêmes personnes. Chacune reçoit 24.','24 + 24 = 48.','Pour partager 34 en deux, essaie 20 + 14.');
  for(const [code,q,values,actions,rule,check,task] of [
    ['DC11','47 + 8',[47,50,55],['+3','+5'],'Je coupe 8 en 3 et 5. Avec 7 unités et 3 unités, je forme une dizaine.','55 − 8 = 47.','Calcule 38 + 6.'],
    ['DC12','62 − 7',[62,60,55],['−2','−5'],'Je retire 2 puis 5. Je peux aussi échanger une dizaine. 62 vaut 5 dizaines et 12 unités.','55 + 7 = 62.','Décompose 8 pour calculer 52 − 8.'],
    ['DC13','470 + 80',[470,500,550],['+30','+50'],'7 dizaines et 3 dizaines font une centaine. Sur les 80, il reste 50 à ajouter.','550 − 80 = 470.','Calcule 360 + 70.'],
    ['DC14','620 − 70',[620,600,550],['−20','−50'],'Je retire 20 puis 50. Je peux échanger une centaine contre dix dizaines.','550 + 70 = 620.','Calcule 810 − 60.'],
    ['DC15','268 + 157',[268,368,418,425],['+100','+50','+7'],'Je décompose 157 en centaines, dizaines et unités. Je les ajoute une fois chacune.','Je peux aussi faire 268 + 160 − 3 = 425.','Essaie 186 + 237.'],
    ['DC16','302 − 178',[302,202,132,124],['−100','−70','−8'],'Je décompose 178 en 100, 70 et 8. Je retire chaque partie.','302 − 180 = 122. J’ai retiré 2 de trop. Je les rends et je retrouve 124.','Essaie 401 − 186.'],
    ['DC17','46 + 23',[46,66,69],['+20','+3'],'Je garde 6 unités pendant que j’ajoute les deux dizaines. Ensuite, 6 + 3 reste inférieur à 10.','69 − 23 = 46.','Calcule 52 + 34.'],
    ['DC18','63 − 21',[63,43,42],['−20','−1'],'Je retire les deux dizaines, puis une unité. Les trois unités suffisent.','63 − 21 = 42 car 42 + 21 = 63.','Essaie 86 − 32.'],
    ['DC19','430 + 250',[430,630,680],['+200','+50'],'Je regroupe les centaines puis les dizaines. 400 + 200 = 600 et 30 + 50 = 80.','680 − 250 = 430.','Peux-tu faire 430 + 280 sans former une centaine ?'],
    ['DC20','680 − 230',[680,480,450],['−200','−30'],'Je retire 2 centaines et 3 dizaines. Les 8 dizaines suffisent.','680 − 230 = 450 car 450 + 230 = 680.','Calcule 790 − 350.'],
    ['CD05','1,2 + 0,9',['1,2','2','2,1'],['+0,8','+0,1'],'Je prends 8 dixièmes sur 9 pour former 2 unités. Il reste 1 dixième.','2,1 − 0,9 = 1,2.','Calcule 1,6 + 0,7.'],
    ['CD06','2,1 − 0,9',['2,1','2','1,2'],['−0,1','−0,8'],'Je retire 1 dixième puis les 8 dixièmes restants.','1,2 + 0,9 = 2,1.','Calcule 3,2 − 0,6.'],
    ['CD07','1,27 + 0,08',['1,27','1,30','1,35'],['+0,03','+0,05'],'Il manque 3 centièmes pour former 1,30. Je complète avec les 5 centièmes restants.','27 + 8 = 35 centièmes. L’unité entière reste.','Calcule 2,46 + 0,07.'],
    ['CD08','1,32 − 0,07',['1,32','1,30','1,25'],['−0,02','−0,05'],'Je retire 2 centièmes pour atteindre 1,30, puis encore 5 centièmes.','1,25 + 0,07 = 1,32.','Calcule 2,51 − 0,06.'],
    ['CD09','1,22 + 0,07',['1,22','1,29'],['+0,07'],'Je garde 1 unité et 2 dixièmes. 2 centièmes et 7 centièmes font 9 centièmes.','1,29 − 0,07 = 1,22.','Calcule 2,34 + 0,05.'],
    ['CD10','1,29 − 0,07',['1,29','1,22'],['−0,07'],'Je retire 7 centièmes des 9 centièmes. Les unités et les dixièmes restent identiques.','1,22 + 0,07 = 1,29.','Calcule 2,38 − 0,05.']
  ]) add(code,q,steps(values,actions),'Je suis les flèches de gauche à droite.',rule,check,task,code.startsWith('CD')?tenths:'');
  for(const code of ['DC21','DC22']){
    const estimate=code==='DC21';
    add(code,estimate?'48 + 31, environ combien ?':'48 + 31 = 81, est-ce exact ?',
      drawing(125,[['48 + 31','79'],['50 + 30','80']].map(([a,b],i)=>rect(50,9+i*57,300,48,i?sky:mint)+label(200,40+i*57,a)+label(388,40+i*57,'=')+label(465,40+i*57,b)).join('')),
      'En haut, le calcul exact. En bas, les nombres arrondis à la dizaine.',
      estimate?'48 est proche de 50 et 31 de 30. La somme est donc proche de 80.':'81 est proche de 80, mais 81 − 31 = 50. Je devais retrouver 48. Donc 81 est faux.',
      '48 + 30 = 78 et 78 + 1 = 79. Je vérifie avec 79 − 31 = 48.',estimate?'Estime 52 + 29.':'Vérifie si 52 + 29 = 82.');
  }
  for(const [code,a,b] of [['LM07','23','2300'],['DM06','2300','23'],['CD03','2,4','24'],['CD04','24','2,4']]){
    const mult=['LM07','CD03'].includes(code),n=code.startsWith('CD')?10:100;
    add(code,`${a} ${mult?'×':'÷'} ${n}`,ranks(a,b),'En haut, le départ. En bas, le résultat. La virgule reste après les unités.',
      `Je déplace chaque chiffre ${n===10?'d’un rang':'de deux rangs'} vers la ${mult?'gauche':'droite'}. Je complète les rangs vides nécessaires avec des zéros. J’obtiens ${b}.`,
      `${b} ${mult?'÷':'×'} ${n} = ${a}.`,`Essaie ${n===10?'2,04':mult?'45':'4500'} ${mult?'×':'÷'} ${n}.`,n===10?tenths:'');
  }
  add('LM01','3 × 4',array(3,4),'Trois lignes de quatre jetons forment aussi quatre colonnes de trois.',
    'Je compte 4 + 4 + 4 = 12.','En lisant par colonnes, je trouve 3 + 3 + 3 + 3 = 12.','Dessine 4 lignes de 5 jetons.');
  add('LM02','6 × 7',array(6,7,5),'Cinq colonnes pleines et deux colonnes de points creux.',
    'Je connais 6 × 5 = 30. Il reste 6 × 2 = 12. Je réunis 30 et 12, soit 42.','42 ÷ 6 = 7.','Décompose 8 × 7 avec 8 × 5.');
  add('LM03','8 × 5',array(8,10,5),'Les cinq premières colonnes forment la moitié des dix colonnes.',
    '8 × 10 = 80. Je prends la moitié de 80, soit 40.','Deux fois 40 donnent 80.','Calcule 12 × 5.');
  add('LM04','7 × 9',array(7,10,9,true),'Chaque ligne perd un point.',
    '7 × 10 = 70. Je retire les 7 points barrés. 70 − 7 = 63.','63 + 7 = 70.','Calcule 8 × 9.');
  add('LM05','8 × 25',bands(Array.from({length:8},()=>[25,'25']),[[100,'100'],[100,'100']]),'Quatre groupes de 25 valent 100.',
    'Je forme deux paquets de quatre groupes. 100 + 100 = 200.','200 ÷ 8 = 25.','Combien valent 12 groupes de 25 ?');
  add('LM06','23 × 4',bands(...Array.from({length:4},()=>[[20,'20'],[3,'3']])),'Je retrouve 20 et 3 dans chaque ligne.',
    'Je calcule 4 × 20 = 80 puis 4 × 3 = 12. Ensemble, cela fait 92.','Je double deux fois 23. Je trouve 46 puis 92.','Décompose 32 pour calculer 32 × 4.');
  for(let n=2;n<=9;n++){
    const id='0'+(n-1),a=[4,7,6,8,9,3,5,10][n-2],q=[8,4,9,6,3,7,5,2][n-2];
    const split=n>5?5:n===2?1:2;
    const shortcut={
      2:'Je double 4. Cela donne 8.',
      3:'Je double 7 puis j’ajoute encore 7. 14 + 7 = 21.',
      4:'Je double 6 deux fois. 6 × 2 = 12 et 12 × 2 = 24.',
      5:'Je prends la moitié de 8 × 10. La moitié de 80 est 40.',
      6:'Je double 9 × 3. Deux fois 27 donnent 54.',
      7:'Je retourne la grille. 7 lignes de 3 donnent 21.',
      8:'Je double 5 trois fois. Je passe par 10 puis 20, et j’arrive à 40.',
      9:'Je pars de 10 × 10. Je retire 10 et je retrouve 90.'
    }[n];
    add('TM'+id,`${a} × ${n}`,array(a,n,split),`${a} lignes de ${n} points. Chaque ligne se sépare en ${split} et ${n-split}.`,
      `Les points pleins donnent ${a} × ${split} = ${a*split}. Les points creux donnent ${a} × ${n-split} = ${a*(n-split)}. Je réunis les deux parties. ${a*split} + ${a*(n-split)} = ${a*n}.`,
      shortcut,`Ajoute une ligne. Combien vaut ${a+1} × ${n} ?`);
    add('DR'+id,`${n*q} ÷ ${n}`,packs(n,q),`Je partage ${n*q} jetons entre ${n} personnes. Un cadre par personne.`,
      `Je cherche ${n} fois combien donne ${n*q}. Chaque personne reçoit ${q} jetons.`,
      `${n} × ${q} = ${n*q}. Il ne reste rien.`,`Partage ${n*(q+1)} jetons entre ${n} personnes.`);
  }
  add('DM01','24 ÷ 6',packs(6,4),'Six personnes reçoivent chacune la même quantité.','Je distribue mes 24 jetons entre 6 personnes. Chacune en reçoit 4.','6 × 4 = 24.','Partage 30 jetons entre 6 personnes.');
  add('DM02','21 ÷ 5',packs(4,5,1),'Chaque paquet complet contient cinq jetons. Le jeton isolé est le reste.',
    'Je forme quatre paquets de cinq. Il reste un jeton. Le quotient est 4 et le reste est 1.',
    '4 × 5 + 1 = 21. Le reste est plus petit que 5, donc je ne peux plus remplir un paquet.',
    'Avec 23 jetons, combien de paquets de 5 peux-tu remplir ? Combien de jetons restent ?');
  add('DM03','36 ÷ 4',bands([[18,'18'],[18,'18']],[[9,'9'],[9,'9'],[9,'9'],[9,'9']]),'Chaque moitié est à nouveau partagée en deux.','Je prends la moitié de 36, puis la moitié de 18. Je trouve 9.','4 × 9 = 36.','Divise 48 par 4.');
  add('DM04','60 ÷ 5',bands(Array.from({length:5},()=>[12,'12']),[[60,'60']]),'Cinq parts égales forment 60.','Je cherche 5 fois combien donne 60. Je sais que 5 × 10 = 50. Deux de plus dans chaque part ajoutent 10. Chaque part vaut 12.','5 × 12 = 60.','Calcule 75 ÷ 5.');
  add('DM05','84 ÷ 4',bands([[80,'80'],[4,'4']],Array.from({length:4},()=>[21,'20 + 1'])),'Je partage 80 et 4 entre les mêmes quatre personnes.','Chacun reçoit 80 ÷ 4 = 20, puis 4 ÷ 4 = 1. En tout, chacun reçoit 21.','4 × 21 = 84.','Décompose 96 pour le partager en quatre parts égales.');
  const unit='Je garde la même unité. Le nombre du bas indique en combien de parts égales elle est découpée. Celui du haut compte les parts prises.';
  function fractionRows(n,rows){
    const w=360/n;
    return drawing(55*rows.length+8,rows.map(([name,count,cut=0],j)=>{
      const y=6+j*55;
      return label(93,y+28,name,18)+repeat(n,i=>rect(182+i*w,y,w,42,i<count?mint:'white')+
        (i<count?dot(182+(i+.5)*w,y+21,5):'')+
        (i<count&&i>=count-cut?path(`M${185+i*w} ${y+39} l${w-6} -36`):''));
    }).join(''));
  }
  for(const [code,u,v,n,a,b,sub,task] of [
    ['FR01','2/7','3/7',7,2,3,false,'1/7 + 4/7'],
    ['FR02','5/7','2/7',7,5,2,true,'6/7 − 3/7'],
    ['FR07','1/2','1/4',4,2,1,false,'3/4 + 1/2'],
    ['FR08','1/2','1/3',6,3,2,false,'1/3 + 1/4'],
    ['FR09','3/4','1/2',4,3,2,true,'5/6 − 1/3'],
    ['FR10','2/3','1/4',12,8,3,true,'3/4 − 1/3']
  ]){
    const result=sub?a-b:a+b,parts=n===7?'septièmes':n===4?'quarts':n===6?'sixièmes':'douzièmes';
    const from=(f,k)=>f===k+'/'+n?f:f+' = '+k+'/'+n;
    add(code,u+(sub?' − ':' + ')+v,fractionRows(n,[[from(u,a),a],[from(v,b),b],[sub?'Je retire':'Je réunis',sub?a:result,sub?b:0]]),
      `Chaque bande vaut une unité. Je compte en ${parts}.`,
      `Je partage chaque bande en ${n} parts égales. La première fraction vaut ${a}/${n} et la seconde ${b}/${n}. ${sub?'Je barre':'J’ajoute'} ${b} parts. ${a} ${sub?'−':'+'} ${b} = ${result}. Le résultat est ${result}/${n}.`,
      sub?`${result}/${n} + ${b}/${n} = ${a}/${n}. Je retrouve la quantité de départ.`:`${result}/${n} − ${b}/${n} = ${a}/${n}. Je retrouve la première fraction.`,
      'Dessine les bandes pour '+task+'.',unit);
  }
  add('FR05','2/3 × 3/4',drawing(182,repeat(3,i=>repeat(4,j=>
    rect(110+j*85,20+i*48,85,48,j===3?'white':i===2?sand:mint)+
    (j<3?(i===2?dot(152+j*85,44+i*48,5):label(152+j*85,52+i*48,'×',26)):'')))),
    'Les trois colonnes marquées représentent 3/4. Les croix montrent les deux rangées que je garde dans cette zone.',
    'Je prends les deux tiers de trois quarts. Je garde 6 cases sur les 12 du rectangle. Je multiplie les nombres du haut entre eux et ceux du bas entre eux. 2/3 × 3/4 = 6/12 = 1/2.',
    '6 est la moitié de 12. Le résultat est bien plus petit que les 3/4 de départ.',
    'Dessine les deux tiers de 3/8.',unit);
  add('FR06','1/2 ÷ 3/4',fractionRows(4,[['Une portion',3],['Ce que j’ai',2]]),
    'Une portion entière mesure trois quarts. Ma moitié mesure deux quarts.',
    'Quelle fraction de la portion puis-je remplir ? Je remplis deux des trois cases nécessaires. J’ai donc 2/3 de la portion. Pour calculer, je multiplie par l’inverse de la deuxième fraction. 1/2 × 4/3 = 4/6 = 2/3.',
    'Je multiplie par la taille de la portion. Je multiplie les nombres du haut entre eux et ceux du bas entre eux. 2/3 × 3/4 = 6/12 = 1/2.',
    'Si la portion ne mesure plus que 1/4, combien de portions entières peux-tu remplir avec 1/2 ?',unit);
  const base='100 % désigne la valeur de départ, avant de calculer une part ou une réduction.';
  for(const [code,q,parts,method,check,task] of [
    ['PO02','80 CHF avec 25 % de réduction',[25,75],'Je retire un quart de 80 CHF, soit 20 CHF. Je paie 80 − 20 = 60 CHF.','60 CHF payés et 20 CHF économisés redonnent 80 CHF.','Calcule le prix après 25 % de réduction sur 120 CHF.'],
    ['PO03','25 % de 80 CHF',[25,25,25,25],'25 % est un quart. Je partage 80 CHF en quatre parts égales. Une part vaut 20 CHF.','4 × 20 CHF = 80 CHF.','Trouve la moitié puis le quart de 60 CHF.'],
    ['PO04','35 % de 80 CHF',[25,10,65],'Je décompose 35 % en 25 % et 10 %. Un quart de 80 vaut 20 et un dixième vaut 8. Je réunis 20 et 8, soit 28 CHF.','Trois fois 10 % valent 24 CHF. Encore 5 % valent 4 CHF. Je retrouve 28 CHF.','Décompose 45 % pour calculer 45 % de 80 CHF.']
  ]) add(code,q,bands(parts.map(n=>[n,n+' %']),parts.map(n=>[n,n*8/10+' CHF'])),'Chaque montant correspond au pourcentage juste au-dessus.',method,check,task,base);
  for(const [code,q,a,b,rule,check,task] of [
    ['NE05','−3 + 5',-3,2,'J’avance de 5 depuis −3. Trois pas pour arriver à zéro puis deux pour atteindre 2.','2 − 5 = −3.','−4 + 7'],
    ['NE06','−3 + (−5)',-3,-8,'Ajouter −5 me fait reculer de cinq pas. J’arrive à −8.','−8 + 5 = −3.','−2 + (−4)'],
    ['NE07','2 − 5',2,-3,'Je recule de cinq depuis 2. Je dépasse zéro et j’arrive à −3.','−3 + 5 = 2.','3 − 7']
  ])add(code,q,line(a,b),'Le point plein marque le départ. La flèche indique le sens du déplacement.',rule,check,'Représente '+task+' sur la droite.');
  add('NE08','2 − (−3)',drawing(156,repeat(5,i=>dot(110+i*85,42,21,mint)+label(110+i*85,49,'+')+
    (i<2?'':dot(110+i*85,113,21,sand)+label(110+i*85,120,'−')+path(`M${90+i*85} 134 l40 -42`)))),
    'Je commence avec deux +. J’ajoute trois paires (+ et −). Chaque paire vaut zéro.',
    'Je retire les trois jetons négatifs. Il reste cinq positifs. Retirer −3 revient à ajouter 3.',
    '5 + (−3) = 2. Je retrouve le départ.','Compare 2 − 3 et 2 − (−3).');
  add('NE03','(−1) × (−3)',steps(['−6','−3','0','3'],['+3','+3','+3']),
    'Je multiplie 2, puis 1, puis 0 et enfin −1 par le même nombre −3.',
    'Chaque fois que le premier facteur diminue de 1, le produit augmente de 3. Après 0, je trouve donc 3.',
    'Deux facteurs non nuls de même signe donnent un produit positif. Des signes différents donnent un produit négatif.',
    'Continue la suite avec (−2) × (−3).');
  add('NE04','(−24) ÷ 6',bands(Array.from({length:6},()=>[1,'−4']),[[6,'−24']]),
    'Les six parts sont identiques. Leur somme vaut −24.',
    'Je cherche le nombre qui multiplié par 6 donne −24. Comme les signes sont différents, le quotient est négatif. 24 ÷ 6 = 4, donc la réponse est −4.',
    '6 × (−4) = −24.','Que devient le signe pour (−24) ÷ (−6) ?','On ne divise jamais par zéro.');
  add('PA02','4 × (6 + 2)',array(4,8,6),'Chacune des quatre lignes contient six points pleins et deux points creux.',
    'Je calcule dans la parenthèse. 6 + 2 = 8 puis 4 × 8 = 32.','4 × 6 + 4 × 2 = 24 + 8 = 32.','Compare avec 4 × 6 + 2. Combien de fois ajoutes-tu 2 ?');
  add('PA03','4 × (6 − 2)',array(4,6,4,true),'Je barre deux points dans chacune des quatre lignes.',
    'Il reste 6 − 2 = 4 points par ligne. 4 × 4 = 16.','4 × (6 − 2) = 4 × 6 − 4 × 2 = 24 − 8 = 16.','Compare avec 4 × 6 − 2.');
  const measure='La quantité reste la même. Plus l’unité choisie est petite, plus il en faut.';
  for(const [code,from,to,n,k,task] of [
    ['CV07','m','cm',2.3,100,'1,4 m en cm'],['CV08','hm','m',3,100,'4 hm en m'],
    ['CV09','L','cL',2.4,100,'1,5 L en cL'],['CV10','hL','L',3,100,'6 hL en L'],
    ['CV11','kg','g',2.3,1000,'1,25 kg en g'],['CV12','hg','g',3,100,'8 hg en g']
  ]){
    const parts=n===3?[1,1,1]:[1,1,Math.round(n*10-20)/10],total=Math.round(n*k);
    add(code,`${fmt(n)} ${from} en ${to}`,bands(parts.map(v=>[v,fmt(v)+' '+from]),parts.map(v=>[v,Math.round(v*k)+' '+to])),
      `Je lis la même quantité dans les deux unités. 1 ${from} = ${fmt(k)} ${to}.`,
      `Je passe à la plus petite unité. Je multiplie par ${fmt(k)}. ${fmt(n)} × ${fmt(k)} = ${fmt(total)}. J’obtiens ${fmt(total)} ${to}.`,
      `Je reviens en ${from}. ${fmt(total)} ÷ ${fmt(k)} = ${fmt(n)}.`,'Convertis '+task+'.',measure);
  }
  add('CV06','3,2 kg, 0,75 L et 45 cm',drawing(176,[['Masse','3,2 kg','3 200 g'],['Contenance','0,75 L','750 mL'],['Longueur','45 cm','0,45 m']].map(([t,a,b],i)=>label(90,37+i*55,t)+rect(175,6+i*55,145,46,sky)+label(248,36+i*55,a)+label(349,36+i*55,'=')+rect(380,6+i*55,145,46,mint)+label(452,36+i*55,b)).join('')),
    'Je choisis la bonne famille avant de convertir.',
    '1 kg vaut 1 000 g et 1 L vaut 1 000 mL. Je multiplie donc par 1 000 dans les deux premières lignes. 100 cm font 1 m. Je divise par 100 dans la dernière.',
    '3 200 ÷ 1 000 = 3,2. 750 ÷ 1 000 = 0,75. 0,45 × 100 = 45.','Convertis 80 cm en m et 2 L en mL.',measure);
  add('CV13','3 h en minutes',bands([[1,'1 h'],[1,'1 h'],[1,'1 h']],[[60,'60 min'],[60,'60 min'],[60,'60 min']]),'Une heure correspond à 60 minutes.',
    'Je compte trois fois 60 minutes. 3 × 60 = 180. Donc 3 h = 180 min.','180 ÷ 60 = 3.','Une minute vaut 60 secondes. Convertis 2 min en secondes.');
  add('CV14','135 min en heures et minutes',bands([[60,'60 min'],[60,'60 min'],[15,'15 min']],[[120,'2 h'],[15,'15 min']]),'Je regroupe des paquets de 60 minutes.',
    'Je peux former deux heures entières avec 120 minutes. Il reste 135 − 120 = 15 minutes. La durée vaut 2 h 15 min.','2 × 60 + 15 = 135.','Transforme 90 minutes en heures et minutes.','1 h 30 min vaut 1,5 h car 30 minutes font une demi-heure.');
  for(const far of [false,true]){
    add(far?'CV16':'CV15',far?'1 m² en cm²':'1 dm² en cm²',
      drawing(212,repeat(10,j=>repeat(10,i=>rect(65+i*18,17+j*18,18,18,j===0?mint:'white')))+
        label(395,78,far?'1 case = 1 dm²':'1 case = 1 cm²')+label(395,119,far?'1 dm² = 100 cm²':'10 lignes de 10 cases')+label(395,158,far?'100 × 100 cm²':'100 cm²')),
      far?'Le carré de 1 m de côté contient 100 carrés de 1 dm². Chacun contient encore 100 cm².':'Sur un côté de 1 dm, je place 10 longueurs de 1 cm.',
      far?'Je multiplie deux fois par 100. 1 m² = 100 dm² = 10 000 cm².':'Chaque ligne contient 10 carrés de 1 cm². Il y a 10 lignes. 1 dm² = 100 cm².',
      far?'1 m = 100 cm. Le carré contient donc 100 × 100 petits carrés.':'Avec 100 cases, je fais 10 rangées de 10. Le côté mesure bien 10 cm.',
      far?'Convertis 2 m² en cm².':'Convertis 3 dm² en cm².','Une aire compte des carrés. Il faut tenir compte des deux dimensions.');
  }
  const equality='Le signe = indique que les deux côtés ont la même valeur. La lettre x désigne un nombre. Par exemple, 3x signifie 3 × x.';
  const xs=(n,v,t='x')=>Array.from({length:n},()=>[v,t]);
  const total=n=>[[n,String(n)]];
  for(const [code,q,pic,caption,rule,check,task] of [
    ['EQ04','x − 7 = 5',bands([[12,'x']],[[5,'5'],[7,'7 retirés']]),'La barre entière représente le nombre de départ.','J’ajoute 7 aux deux côtés. x = 5 + 7 = 12.','12 − 7 = 5.','x + 4 = 11'],
    ['EQ05','3x = 18',bands(xs(3,6),total(18)),'3x signifie trois fois le même nombre.','Je partage les deux côtés en trois parts égales. x = 18 ÷ 3 = 6.','3 × 6 = 18.','4x = 28'],
    ['EQ06','3x + 5 = 20',bands([...xs(3,5),[5,'5']],total(20)),'Les cinq unités sont ajoutées une seule fois.','Je retire 5 des deux côtés. Il reste 3x = 15. Je divise par 3 et je trouve x = 5.','3 × 5 + 5 = 15 + 5 = 20.','2x + 3 = 17'],
    ['EQ07','(x + 5) ÷ 3 = 7',bands([[16,'x'],[5,'5']],xs(3,7,'7')),'Je partage le tout x + 5 en trois parts de 7.','Je reconstruis le tout. 3 × 7 = 21. Je retire les 5 unités ajoutées. x = 21 − 5 = 16.','(16 + 5) ÷ 3 = 21 ÷ 3 = 7.','(x + 4) ÷ 3 = 6'],
    ['EQ08','? − 7 = 5',bands([[12,'?']],[[7,'7'],[5,'5']]),'La barre du haut correspond au nombre manquant.','Je réunis la partie retirée et celle qui reste. 7 + 5 = 12.','Je remplace le point d’interrogation. 12 − 7 = 5.','8 + 4 = ? + 5'],
    ['EQ09','12 − x = 5',bands(total(12),[[7,'x retiré'],[5,'5 restants']]),'Cette fois, x est la quantité retirée.','Je connais le départ et ce qui reste. La différence donne x. 12 − 5 = 7.','Je remplace x par 7 dans le calcul de départ. 12 − 7 = 5.','15 − x = 9'],
    ['EQ10','24 ÷ x = 6',bands(total(24),xs(4,6,'6')),'Chaque part vaut 6. Je cherche le nombre de parts.','Je compte les parts de 6 qui remplissent 24. Il en faut quatre. Donc x = 4.','Je remplace le diviseur x par 4. 24 ÷ 4 = 6.','30 ÷ x = 5'],
    ['EQ11','2(x + 3) = 14',bands([[7,'x + 3'],[7,'x + 3']],total(14)),'Les deux groupes contiennent chacun x et 3 unités.','Je divise par 2. Un groupe vaut 7. Je retire 3 pour obtenir x = 4.','2 × (4 + 3) = 14.','3(x + 2) = 21'],
    ['EQ12','Trois lots identiques et 2 objets isolés font 14 objets.',bands([...xs(3,4),[2,'2']],total(14)),'x est le nombre d’objets dans un lot.','J’écris 3x + 2 = 14. Il reste 12 objets dans les trois lots. 12 ÷ 3 = 4, donc un lot contient 4 objets.','3 × 4 + 2 = 14 objets.','Deux lots et 3 objets isolés font 13 objets. Combien y en a-t-il par lot ?'],
    ['EQ13','Si x = 5, combien vaut 3x + 2 ?',bands([...xs(3,5),[2,'2']],[...xs(3,5,'5'),[2,'2']]),'Je remplace chaque x par 5.','3 × 5 + 2 = 15 + 2 = 17.','Je peux additionner 5 + 5 + 5 + 2. Je retrouve 17.','Calcule 3x + 2 avec x = 6.'],
    ['EQ14','Est-ce que x = 4 convient pour 3x + 2 = 14 ?',bands([...xs(3,4,'4'),[2,'2']],total(14)),'Les deux barres ont la même longueur.','À gauche, je trouve 3 × 4 + 2 = 14. À droite, je lis 14. La valeur 4 convient.','Avec 5, je trouverais 17 au lieu de 14. Je rejette donc 5.','Teste x = 3 dans 4x + 1 = 13.'],
    ['EQ15','Comment isoler x dans 3x = 21 ?',bands(xs(3,7),xs(3,7,'7')),'Je partage les deux côtés en trois parts égales.','Pour annuler la multiplication par 3, je divise les deux côtés par 3. Il reste x = 7.','3 × 7 = 21.','Quelle opération choisir pour x + 8 = 12 ?'],
    ['EQ16','Trois billets et 2 CHF de réservation coûtent 20 CHF.',bands([...xs(3,6,'x CHF'),[2,'2']],[[20,'20 CHF']]),'x est le prix d’un billet. Les 2 CHF sont facturés une seule fois.','Je compte trois prix identiques puis le supplément unique. L’équation est 3x + 2 = 20.','Avec un billet à 6 CHF, je trouve 3 × 6 + 2 = 20. Écrire 3(x + 2) ferait payer trois fois les frais.','Écris l’équation pour quatre billets et 3 CHF de frais uniques, soit 31 CHF.'],
    ['EQ17','3(x + 2)',bands(xs(3,6,'x + 2'),[[12,'3x'],[6,'6']]),'Dans les trois groupes, les deux unités sont répétées.','Je multiplie chacun des deux termes par 3. 3(x + 2) = 3x + 6.','Pour x = 4, je trouve 3 × 6 = 18 et 3 × 4 + 6 = 18.','Développe 4(x + 3).'],
    ['EQ18','2x + 3x + 4',bands([[4,'2x'],[6,'3x'],[4,'4']],[[10,'5x'],[4,'4']]),'Je rassemble les groupes de x. Je garde les quatre unités à part.','Deux groupes de x et trois groupes de x font cinq groupes de x. J’obtiens 5x + 4.','Avec x = 2, les deux écritures donnent 14.','Réduis 3x + 2 + 4x.'],
    ['EQ19','x + 5 = 2',line(2,-3),'Je pars de 2 et je recule de cinq unités.','Je retire 5 des deux côtés de l’égalité. x = 2 − 5 = −3.','−3 + 5 = 2.','x + 7 = 3'],
    ['EQ20','x ÷ 2 = 3/4',bands([[6,'x']],[[3,'3/4'],[3,'3/4']]),'La moitié de x vaut trois quarts. Le tout contient deux moitiés.','Je double les trois quarts. x = 6/4 = 3/2. Le tout dépasse 1.','La moitié de 6/4 vaut 3/4.','x ÷ 2 = 2/3']
  ]) add(code,q,pic,caption,rule,check,task.endsWith('?')||task.endsWith('.')?task:'Résous '+task+'.',code==='EQ08'?'Les deux côtés du signe = ont la même valeur. On peut écrire 5 + 3 = 8 et aussi 8 = 5 + 3.':equality);

  const perimeter='Le périmètre mesure le tour de la figure. Je compte chaque bord extérieur une fois.';
  const area='L’aire mesure la surface intérieure. Je donne la réponse en unités carrées.';
  const dashed=d=>path(d,'none',true);
  const geo=(d,labels,guides='',fill=mint)=>drawing(248,path(d,fill)+guides+labels.map(([x,y,t])=>label(x,y,t)).join(''));
  add('GE03','Quel est le périmètre du triangle ?',geo('M180 195 V45 L380 195 Z',[[140,127,'3 m'],[280,223,'4 m'],[319,111,'5 m']]),
    'Le contour comprend trois côtés.','Je suis le bord. 3 + 4 + 5 = 12. Le périmètre vaut 12 m.','Si je retire les deux côtés de 3 m et 4 m, je retrouve 12 − 7 = 5 m.','Calcule le tour d’un triangle de côtés 5, 5 et 6 cm.',perimeter);
  add('GE04','Quelle est l’aire du triangle ?',geo('M100 193 V58 L460 193 Z',[[60,130,'3 cm'],[280,225,'8 cm']],dashed('M100 58 H460 V193')+path('M100 179 h14 v14')),
    'La hauteur de 3 cm est perpendiculaire à la base de 8 cm. Le triangle est la moitié du rectangle.','8 × 3 = 24. Je partage cette aire en deux. L’aire du triangle vaut 12 cm².','Deux triangles identiques couvrent bien 2 × 12 = 24 cm².','Essaie avec une base de 6 cm et une hauteur de 4 cm.',area);
  add('GE08','Quelle est l’aire du parallélogramme ?',geo('M70 193 L130 58 H490 L430 193 Z',[[174,133,'3 m'],[250,223,'8 m']],dashed('M130 58 V193 M490 58 V193 H430')+path('M130 179 h14 v14')),
    'La hauteur est le segment vertical. Le côté oblique ne donne pas la hauteur.','Je déplace la pointe de gauche dans le vide à droite. Le rectangle obtenu mesure 8 m sur 3 m. Son aire vaut 24 m².','24 ÷ 8 = 3. Je retrouve la hauteur.','Calcule l’aire pour une base de 9 m et une hauteur de 4 m.',area);
  add('GE09','Quelle est l’aire du losange ?',geo('M160 120 L280 30 L400 120 L280 210 Z',[[280,237,'8 m'],[441,127,'6 m']],dashed('M160 30 H400 V210 H160 Z')+path('M160 120 H400 M280 30 V210')),
    'Les diagonales mesurent 8 m et 6 m. Elles correspondent aux dimensions du rectangle en pointillés.','Chaque petit rectangle est coupé en deux triangles égaux. Le losange occupe la moitié de 8 × 6 = 48 m², soit 24 m².','24 + 24 = 48 m².','Essaie avec des diagonales de 10 cm et 4 cm.',area);
  for(const inverse of [false,true]){
    add(inverse?'GE11':'GE10',inverse?'Le tour mesure 22 m. Quelle est la largeur ?':'Quel est le périmètre du rectangle ?',
      geo('M100 55 H460 V190 H100 Z',[[280,221,'8 m'],[65,129,inverse?'?':'3 m']]),'Les côtés opposés ont la même longueur.',
      inverse?'Je retire les deux longueurs. 22 − 16 = 6. Les deux largeurs sont égales. Une largeur vaut 6 ÷ 2 = 3 m.':'8 + 3 + 8 + 3 = 22. Le tour mesure 22 m.',
      'Je regroupe les côtés par paires. 2 × (8 + 3) = 22 m.',inverse?'Le tour mesure 26 m et la longueur 8 m. Trouve la largeur.':'Calcule le tour d’un carré de côté 4 m.',perimeter);
    add(inverse?'GE13':'GE12',inverse?'L’aire vaut 24 cm². Quelle est la largeur ?':'Quelle est l’aire du rectangle ?',
      geo('M160 42 H400 V202 H160 Z',[[280,233,'6 cm'],[112,130,inverse?'?':'4 cm']],repeat(5,i=>path(`M${200+i*40} 42 v160`))+repeat(3,i=>path(`M160 ${82+i*40} h240`))),
      'Une rangée contient six carrés de 1 cm².',inverse?'Je partage les 24 carrés en rangées de 6. Il y a 24 ÷ 6 = 4 rangées. La largeur vaut 4 cm.':'Je compte quatre rangées de six carrés. 4 × 6 = 24. L’aire vaut 24 cm².',
      '6 + 6 + 6 + 6 = 24 carrés de 1 cm².',inverse?'L’aire vaut 35 cm² et la longueur 7 cm. Quelle est la largeur ?':'Calcule l’aire d’un carré de côté 5 cm.',area);
    add(inverse?'GE15':'GE14',inverse?'Le trajet mesure 9 m. Quelle longueur manque ?':'Combien mesure le trajet ?',
      geo('M100 201 H220 V41 H300',[[160,230,'3 m'],[259,128,'4 m'],[260,27,inverse?'?':'2 m'],[79,176,'Départ'],[369,49,'Arrivée']],dot(100,201)+dot(300,41,7,sand),'none'),
      'Le trajet est ouvert. Je ne relie pas l’arrivée au départ.',
      inverse?'Je retire du total les longueurs connues. 9 − 3 − 4 = 2 m.':'Je compte chaque segment une fois. 3 + 4 + 2 = 9 m.',
      inverse?'3 + 4 + 2 = 9 m.':'Dans l’autre sens, 2 + 4 + 3 = 9 m.',inverse?'Le trajet mesure 11 m. Les deux premiers segments mesurent 3 et 4 m. Trouve le dernier.':'Ajoute 5 m au trajet. Combien mesure-t-il ?');
  }
  const corner=geo('M160 211 V31 H310 V91 H400 V211 Z',[[280,238,'8 m'],[121,128,'6 m'],[357,78,'3 m'],[276,69,'2 m']],dashed('M310 31 H400 V91'));
  add('GE16','Quel est le tour du L ?',corner,'Le coin retiré mesure 3 m sur 2 m. Les pointillés ne font pas partie du contour.',
    'En haut, il reste 8 − 3 = 5 m. À droite, il reste 6 − 2 = 4 m. Je suis le bord. 8 + 4 + 3 + 2 + 5 + 6 = 28 m.',
    'Les deux bords du coin ont remplacé deux longueurs identiques. Le rectangle entier a aussi un tour de 28 m.','Le tour change-t-il si je retire un coin de 1 m sur 1 m ?',perimeter);
  add('GE18','Quelle est l’aire du L ?',corner,'Je complète le rectangle avec le coin en pointillés.',
    'Le rectangle entier couvre 8 × 6 = 48 m². Je retire le coin de 3 × 2 = 6 m². Il reste 42 m².',
    'Je découpe autrement. En bas, 8 × 4 = 32 m². En haut, 5 × 2 = 10 m². Je retrouve 42 m².','Quel serait le résultat avec un coin de 2 m sur 2 m ?',area);
  for(const surface of [false,true]){
    add(surface?'GE19':'GE17',surface?'Quelle surface couvre la façade ?':'Quel est le tour de la façade ?',
      geo('M160 211 V121 L280 31 L400 121 V211 Z',[[280,237,'8 m'],[122,174,'3 m'],[437,174,'3 m'],...(surface?[[319,94,'3 m']]:[[187,66,'5 m'],[374,66,'5 m']])],
        dashed('M160 121 H400')+(surface?dashed('M280 31 V121')+path('M280 109 h12 v12'):'')),
      surface?'Le rectangle et le triangle partagent une base de 8 m. La hauteur du triangle vaut 3 m.':'Le trait intérieur en pointillés ne fait pas partie du tour.',
      surface?'Rectangle de 8 m sur 3 m, soit 24 m². Triangle de même base et hauteur, soit 24 ÷ 2 = 12 m². En tout, 36 m².':'Je suis les cinq côtés extérieurs. 8 + 3 + 5 + 5 + 3 = 24 m.',
      surface?'36 − 12 = 24 m². Je retrouve bien l’aire du rectangle.':'Je regroupe les côtés égaux. 8 + 2 × 3 + 2 × 5 = 24 m.',
      surface?'Que devient l’aire si le rectangle mesure 8 m sur 4 m et le toit reste identique ?':'Que devient le tour si les deux murs mesurent 4 m chacun ?',surface?area:perimeter);
  }

  // La règle et les étapes précèdent les exemples. Les exemples utilisent des nombres
  // indépendants des séries d'entraînement ; le premier modèle et le second se complètent.
  function teach(code, name, explanation, instructions, question, method, check, visual=null, caption='') {
    const l=lessons.get(code);
    if(!l || l.teaching)throw Error('Explication absente ou en double : '+code);
    l.teaching={name,explanation,instructions:instructions.split('|')};
    l.second={question,method,check,visual,caption};
  }
  teach('PC01','Compter à partir du plus grand','Additionner, c’est réunir deux quantités. Pour calculer de tête, tu peux partir du plus grand nombre : tu comptes moins de pas. Le résultat ne change pas si tu échanges les deux nombres.','Repère le plus grand nombre et garde-le en tête.|Avance d’un nombre de pas égal à l’autre nombre. Dis les nombres que tu rencontres, sans compter le départ.|Le nombre sur lequel tu arrives est la somme.','2 + 4','Je pars de 4. J’avance de deux pas : 5, 6. Donc 2 + 4 = 6.','6 − 2 = 4.',line(4,6),'Deux sauts après 4.');
  teach('PC02','Reculer sur la suite des nombres','Soustraire, c’est enlever une quantité. Le nombre de départ indique combien tu possèdes. À chaque pas en arrière, tu enlèves une unité.','Commence au premier nombre.|Recule autant de fois que l’indique le deuxième nombre, sans compter le départ.|Lis le nombre où tu arrives : c’est ce qui reste.','9 − 4','Je pars de 9 et recule de quatre pas : 8, 7, 6, 5. Il reste 5.','5 + 4 = 9.',line(9,5),'Quatre sauts vers les nombres plus petits.');
  teach('PC03','Réunir deux quantités identiques','Le double d’une quantité, c’est deux fois cette quantité. Les deux groupes doivent avoir le même nombre d’objets. Doubler revient donc à additionner un nombre avec lui-même.','Imagine deux groupes identiques.|Additionne les deux quantités, ou multiplie le nombre par 2.|Pour vérifier, partage le résultat en deux : chaque part doit redonner le nombre du départ.','Le double de 8','8 + 8 = 16. On peut aussi écrire 2 × 8 = 16.','16 ÷ 2 = 8.',packs(2,8),'Deux groupes de huit jetons.');
  teach('PC04','Partager en deux parts égales','La moitié d’une quantité, c’est une des deux parts identiques obtenues en partageant tout. Un nombre pair se partage en deux sans laisser de jeton.','Imagine deux personnes ou deux boîtes.|Distribue les objets à tour de rôle : un dans chaque part.|Compte les objets d’une seule part. Vérifie en doublant cette quantité.','La moitié de 18','Je distribue 18 jetons entre deux personnes. Chacune reçoit 9. La moitié de 18 est 9.','9 + 9 = 18.',packs(2,9),'Deux parts identiques de neuf.');
  teach('PC06','Compléter 10, puis ajouter ce qui reste','10 est un nombre repère facile à utiliser. Quand une addition dépasse 10, on peut couper le deuxième nombre en deux morceaux : celui qui complète le premier jusqu’à 10, puis celui qui reste. La quantité ajoutée ne change pas.','Trouve combien il manque au premier nombre pour faire 10.|Retire ce complément du deuxième nombre pour savoir combien il reste à ajouter.|Atteins 10, puis ajoute le reste.','7 + 6','Il manque 3 à 7 pour faire 10. Je coupe 6 en 3 + 3. 7 + 3 = 10, puis 10 + 3 = 13.','3 + 3 = 6 et 13 − 6 = 7.',line(7,13,10),'Deux sauts dont la somme vaut 6.');
  teach('PC07','Revenir à 10, puis continuer à reculer','Quand une soustraction passe sous 10, il est plus facile de reculer d’abord jusqu’à 10. On partage la quantité à enlever en deux morceaux. Il faut penser à enlever le deuxième morceau.','Repère combien il y a d’unités au-dessus de 10.|Retire ces unités, puis calcule combien il reste à retirer.|Pars de 10 et retire ce reste.','15 − 8','Je retire d’abord 5 : 15 − 5 = 10. Il reste 8 − 5 = 3 à retirer. 10 − 3 = 7.','7 + 8 = 15.',line(15,7,10),'Je retire 5, puis 3.');
  teach('PC08','Comprendre le rôle de zéro','Zéro représente une quantité vide. Quand tu ajoutes une quantité vide ou que tu enlèves une quantité vide, tu ne modifies pas le nombre d’objets.','Repère le nombre de départ.|Si tu ajoutes 0, garde la même quantité. Si tu retires 0, garde également la même quantité.|Attention : retirer le nombre entier donne 0, tandis que retirer 0 laisse le nombre entier.','4 + 0 et 4 − 0','J’ai quatre jetons. Je n’en ajoute aucun : 4 + 0 = 4. Je n’en enlève aucun : 4 − 0 = 4.','La boîte contient toujours 4 jetons.',boxes(1,4),'Quatre jetons avant et après.');
  teach('PC09','Multiplier par 0 ou par 1','Une multiplication décrit des groupes identiques. S’il y a un seul objet par groupe, le total est le nombre de groupes. Si les groupes sont vides, le total vaut zéro.','Repère le facteur 0 ou 1.|Avec 1, le produit est l’autre nombre. Avec 0, le produit est 0.|Cette règle fonctionne dans les deux ordres : 1 × n ou n × 1, 0 × n ou n × 0.','4 × 1 et 4 × 0','Quatre groupes d’un objet donnent 4. Quatre groupes vides donnent 0. Donc 4 × 1 = 4 et 4 × 0 = 0.','4 + 0 = 4, mais 4 × 0 = 0.',drawing(116,repeat(4,i=>rect(116+i*85,5,75,43,mint,6)+dot(153+i*85,26,8)+rect(116+i*85,64,75,43,sand,6))),'En haut : un objet par boîte. En bas : aucune quantité.');
  for(const [code,a,b] of [['PC10',4,10],['PC11',16,20]])teach(code,'Compléter les places vides',`Un complément est ce qui manque pour atteindre un total. Une boîte de dix contient exactement dix places. ${b===20?'Deux boîtes contiennent vingt places. ':''}Les places libres montrent combien il faut encore ajouter.`,'Imagine une boîte de dix (ou deux pour 20).|Remplis autant de places que le nombre de départ.|Compte les places libres. Additionne le départ et le complément pour vérifier.',`${a} + ? = ${b}`,`Il manque ${b-a} places. Donc ${a} + ${b-a} = ${b}.`,`${b} − ${a} = ${b-a}.`,boxes(b/10,a),'Chaque case libre correspond à une unité manquante.');
  teach('DC01','Additionner des paquets de dix','Une dizaine contient dix unités. Additionner des dizaines entières revient à réunir des paquets de dix. Tu peux compter les paquets, puis écrire leur valeur en unités.','Écris combien de dizaines contient chaque nombre.|Additionne ces deux nombres de dizaines.|Multiplie le nombre de dizaines obtenu par 10 pour retrouver la quantité.','50 + 20','5 dizaines + 2 dizaines = 7 dizaines. 7 × 10 = 70.','70 − 20 = 50.',bands([[5,'5 dizaines'],[2,'2 dizaines']],[[7,'70']]),'Les deux paquets réunis valent 70.');
  teach('DC02','Retirer des paquets de dix','Quand les deux nombres sont des dizaines entières, aucun paquet n’a besoin d’être ouvert. Tu enlèves un nombre de paquets de dix et tu comptes ceux qui restent.','Transforme les deux nombres en nombres de dizaines.|Enlève les dizaines du deuxième nombre aux dizaines du premier.|Transforme les dizaines restantes en unités.','90 − 40','9 dizaines − 4 dizaines = 5 dizaines. 5 × 10 = 50.','50 + 40 = 90.',bands([[9,'90']],[[5,'50'],[4,'40 retirés']]),'La partie restante vaut cinq dizaines.');
  teach('DC03','Passer par la dizaine suivante','Chercher le complément à 100, c’est chercher la distance qui sépare un nombre de 100. Pour calculer de tête, rejoins d’abord un nombre qui se termine par zéro, puis avance par dizaines jusqu’à 100.','Trouve le complément à la dizaine suivante. S’il est déjà une dizaine entière, cette étape vaut 0.|Calcule le nombre de dizaines manquantes jusqu’à 100.|Additionne les deux ajouts.','46 + ? = 100','46 + 4 = 50. Puis 50 + 50 = 100. Il manque 4 + 50 = 54.','46 + 54 = 100.',steps([46,50,100],['+4','+50']),'Les deux ajouts conduisent à 100.');
  teach('DC06','Doubler chaque partie','Un nombre peut être séparé en dizaines et unités. Si tu doubles chaque partie, tu doubles tout le nombre. Cette décomposition permet de calculer des doubles plus grands sans tout compter.','Décompose le nombre en dizaines et unités.|Double les dizaines, puis les unités.|Additionne les deux résultats, même si le double des unités dépasse 9.','Le double de 37','37 = 30 + 7. Je double 30 : 60. Je double 7 : 14. 60 + 14 = 74.','74 ÷ 2 = 37.',bands([[30,'30'],[7,'7'],[30,'30'],[7,'7']],[[60,'60'],[14,'14']]),'Deux fois chaque partie.');
  teach('DC07','Partager des morceaux faciles','Tu peux décomposer un nombre pair en deux morceaux pairs pour trouver sa moitié. Une dizaine contenant dix unités est paire, mais un nombre de dizaines impair peut être plus facile à partager en unités. Les moitiés des morceaux réunies donnent la moitié du total.','Choisis deux morceaux pairs qui forment le nombre.|Divise chaque morceau par 2.|Additionne les deux moitiés et double le résultat pour vérifier.','La moitié de 34','Je décompose 34 en 20 + 14. 20 ÷ 2 = 10 et 14 ÷ 2 = 7. 10 + 7 = 17.','17 + 17 = 34.',bands([[20,'20'],[14,'14']],[[10,'10'],[10,'10'],[7,'7'],[7,'7']]),'Chaque part reçoit 10 et 7.');
  // Calculs par rang : les valeurs du second exemple sont générées à partir des mêmes données.
  for(const [code,name,explanation,procedures,a,delta,bridge] of [
    ['DC11','Franchir la dizaine','Lorsque la somme des unités atteint ou dépasse dix, dix unités deviennent une nouvelle dizaine. Tu peux atteindre cette dizaine en séparant le nombre ajouté.','Calcule ce qu’il manque à la dizaine suivante.|Décompose le deuxième nombre en ce complément et le reste.|Ajoute les deux morceaux, l’un après l’autre.',38,6,40,1],
    ['DC12','Revenir à la dizaine','Si les unités du premier nombre ne suffisent pas pour retirer les unités du deuxième, une dizaine peut être échangée contre dix unités. Revenir à la dizaine inférieure permet de faire le calcul mentalement.','Retire les unités pour atteindre la dizaine inférieure.|Calcule ce qu’il reste à retirer.|Retire ce reste depuis la dizaine.',52,-8,50,1],
    ['DC13','Franchir la centaine','Dix dizaines valent une centaine. Quand tu ajoutes des dizaines et passes la centaine, complète d’abord la centaine suivante. Le reste de l’ajout se fait à partir de ce repère.','Trouve le complément à la centaine suivante.|Sépare le nombre de dizaines ajouté en deux morceaux.|Ajoute le complément, puis le reste.',360,70,400,10],
    ['DC14','Revenir à la centaine','Si tu retires plus de dizaines que celles visibles dans le premier nombre, une centaine peut être échangée contre dix dizaines. Tu peux commencer par revenir à la centaine, puis continuer.','Calcule combien il faut retirer pour atteindre la centaine inférieure.|Déduis cette quantité du nombre à enlever.|Retire ce qui reste depuis la centaine.',810,-60,800,10],
    ['CD05','Franchir une unité avec les dixièmes','Dix dixièmes forment une unité. Lorsque l’addition des dixièmes dépasse neuf, tu peux former une unité de plus. Utilise l’unité suivante comme repère.','Trouve combien de dixièmes il manque pour atteindre l’unité suivante.|Sépare l’ajout en deux morceaux.|Ajoute le premier pour atteindre l’unité, puis ajoute le reste.',1.6,.7,2,.1],
    ['CD06','Revenir à l’unité avec les dixièmes','Une unité peut être échangée contre dix dixièmes. Si tu retires plus de dixièmes que ceux disponibles, atteins d’abord l’unité inférieure puis retire le reste.','Enlève les dixièmes du départ pour atteindre l’unité inférieure.|Calcule la quantité qu’il reste à enlever.|Retire ce reste depuis l’unité.',3.2,-.6,3,.1],
    ['CD07','Franchir un dixième avec les centièmes','Dix centièmes valent un dixième. Pour additionner des centièmes en franchissant ce rang, utilise le dixième suivant comme repère.','Trouve les centièmes manquants jusqu’au dixième suivant.|Sépare le deuxième nombre en ce complément et ce qui reste.|Ajoute les deux parties successivement.',2.46,.07,2.5,.01],
    ['CD08','Revenir au dixième avec les centièmes','Un dixième vaut dix centièmes. S’il n’y a pas assez de centièmes pour effectuer la soustraction, on peut échanger un dixième. Rejoins d’abord le dixième inférieur.','Retire les centièmes nécessaires pour revenir au dixième.|Calcule combien il reste à retirer.|Retire le reste.',2.51,-.06,2.5,.01]
  ]){
    const first=bridge-a, second=delta-first, end=a+delta, sign=v=>v>=0?'+':'−', f=v=>fmt(Math.abs(v)), op=(x,v)=>fmt(x)+' '+sign(v)+' '+f(v);
    teach(code,name,explanation,procedures,op(a,delta),
      `Je ${delta>0?'rajoute':'retire'} d’abord ${f(first)}, puis ${f(second)}. ${op(a,first)} = ${fmt(bridge)}. ${op(bridge,second)} = ${fmt(end)}.`,
      `${op(end,-delta)} = ${fmt(a)}.`,steps([a,bridge,end].map(fmt),[sign(first)+f(first),sign(second)+f(second)]),'Le premier saut atteint le nombre repère.');
  }
  for(const [code,sub,hund,a,b] of [['DC17',false,false,52,34],['DC18',true,false,86,32],['DC19',false,true,340,230],['DC20',true,true,790,350]]){
    const rank=hund?'centaines':'dizaines',small=hund?'dizaines':'unités',base=hund?100:10,high=Math.floor(b/base)*base,low=b-high,op=sub?'−':'+',f=sub?-1:1,mid=a+f*high,end=mid+f*low;
    teach(code,sub?'Soustraire par rangs':'Additionner par rangs',`Décomposer en ${rank} et ${small} permet de faire deux petits calculs. Ici, ${sub?'chaque rang contient assez d’éléments à retirer : aucun échange n’est nécessaire':'chaque rang reste inférieur à dix : aucune nouvelle retenue n’est nécessaire'}. Si ce n’est pas le cas, il faut utiliser la méthode avec échange.`,
      `Décompose le deuxième nombre en ${rank} et ${small}.|${sub?'Retire':'Ajoute'} d’abord les ${rank}.|${sub?'Retire':'Ajoute'} ensuite les ${small}. Vérifie le résultat avec l’opération inverse.`,
      `${a} ${op} ${b}`,`${b} = ${high} + ${low}. ${a} ${op} ${high} = ${mid}. ${mid} ${op} ${low} = ${end}.`,`${end} ${sub?'+':'−'} ${b} = ${a}.`,steps([a,mid,end],[op+high,op+low]),'Je traite chaque rang séparément.');
  }
  for(const [code,sub,a,b,parts] of [['DC15',false,186,237,[200,30,7]],['DC16',true,401,186,[100,80,6]]]){
    const f=sub?-1:1,op=sub?'−':'+',vals=[a];parts.forEach(p=>vals.push(vals.at(-1)+f*p));
    teach(code,sub?'Retirer les centaines, dizaines et unités':'Ajouter les centaines, dizaines et unités',
      `Quand plusieurs rangs changent, tu peux éviter de retenir tous les chiffres à la fois. Décompose le deuxième nombre, puis ${sub?'retire':'ajoute'} ses morceaux successivement. ${sub?'Si un rang ne suffit pas, tu échanges une unité du rang supérieur contre dix du rang inférieur.':'Dès que dix unités d’un rang sont réunies, elles forment une unité du rang supérieur.'}`,
      `Sépare le deuxième nombre en centaines, dizaines et unités.|${sub?'Retire':'Ajoute'} les centaines, puis les dizaines.|${sub?'Retire':'Ajoute'} les unités. Garde le résultat intermédiaire à chaque étape.`,
      `${a} ${op} ${b}`,parts.map((p,i)=>`${vals[i]} ${op} ${p} = ${vals[i+1]}`).join(' ; ')+'.',`${vals.at(-1)} ${sub?'+':'−'} ${b} = ${a}.`,steps(vals,parts.map(p=>op+p)),'Trois opérations courtes, sans oublier de morceau.');
  }
  for(const [code,sub,a,b] of [['CD09',false,2.34,.05],['CD10',true,2.38,.05]]){
    const op=sub?'−':'+',result=a+(sub?-b:b);
    teach(code,'Calculer au même rang',`Les chiffres après la virgule représentent des fractions d’une unité. Les centièmes se calculent avec les centièmes, les dixièmes avec les dixièmes. Ici, ${sub?'on peut retirer les centièmes sans emprunter':'les centièmes ajoutés ne forment pas un dixième complet'}. Les autres rangs ne changent pas.`,'Repère les unités, les dixièmes et les centièmes.|Calcule seulement sur le rang concerné.|Conserve les autres chiffres, puis vérifie en faisant l’opération inverse.',`${fmt(a)} ${op} ${fmt(b)}`,`Je ${sub?'retire':'ajoute'} 5 centièmes. Je conserve les unités et les dixièmes. ${fmt(a)} ${op} ${fmt(b)} = ${fmt(result)}.`,`${fmt(result)} ${sub?'+':'−'} ${fmt(b)} = ${fmt(a)}.`,ranks(fmt(a),fmt(result)),'Seul le rang des centièmes change.');
  }
  teach('DC21','Arrondir pour estimer','Une estimation donne une valeur proche du résultat. Elle est utile pour anticiper l’ordre de grandeur ou repérer une grosse erreur. Un nombre arrondi à la dizaine est remplacé par la dizaine la plus proche ; s’il est exactement entre deux, choisis la plus grande.','Arrondis chaque nombre à la dizaine (ou à la centaine demandée).|Effectue le calcul avec les nombres arrondis.|Écris « environ » : ce résultat n’est pas forcément exact.','63 + 28, à la dizaine près','63 est proche de 60. 28 est proche de 30. 60 + 30 = 90. La somme vaut environ 90.','Le calcul exact donne 91 : l’estimation est proche.',steps([63,60,90],['arrondir','+30']),'Le calcul se fait avec 60 et 30.');
  teach('DC22','Contrôler avec l’opération inverse','Une estimation peut repérer une grosse erreur, mais elle ne prouve pas qu’une réponse est juste. Pour contrôler un résultat exact, utilise l’opération inverse : soustraction pour une addition, addition pour une soustraction.','Repère le calcul et la réponse annoncée.|À partir de la réponse, effectue l’opération inverse avec le deuxième nombre.|Compare au premier nombre. S’il y a une différence, la réponse annoncée est fausse.','72 − 35 = 37, est-ce exact ?','Je réadditionne ce qui a été retiré : 37 + 35 = 72. Je retrouve bien 72, donc 37 est correct.','72 − 30 − 5 = 37.',steps([72,37,72],['−35','+35']),'L’opération inverse ramène au départ.');
  for(const [code,mult,decimal,a,power] of [['LM07',true,false,'45',1000],['DM06',false,false,'4500',10],['CD03',true,true,'2,04',100],['CD04',false,true,'3,5',100]]){
    const k=Math.log10(power),v=Number(a.replace(',','.')),b=fmt(mult?v*power:v/power);
    // Le tableau de place dispose de quatre positions entières et de deux décimales : adapter les grands résultats.
    const n=mult?'Multiplier':'Diviser', direction=mult?'gauche':'droite',inverse=mult?'÷':'×';
    teach(code,`${n} avec les rangs de numération`,`Chaque chiffre a une valeur selon sa position. ${n} par 10 rend la valeur de chaque chiffre dix fois ${mult?'plus grande':'plus petite'}. Par 100, ce sont deux changements de rang ; par 1 000, trois. La virgule marque toujours la séparation entre unités et dixièmes. Les zéros servent à remplir les positions vides nécessaires.`,
      `Repère les chiffres du nombre dans le tableau de numération.|Décale chaque chiffre vers la ${direction} : un rang pour 10, deux pour 100, trois pour 1 000.|Complète les positions vides avec des zéros et lis le résultat, en plaçant la virgule après les unités.`,
      `${a} ${mult?'×':'÷'} ${power}`,`Je déplace tous les chiffres ${k===1?'d’un rang':'de '+k+' rangs'} vers la ${direction}. ${a} ${mult?'×':'÷'} ${power} = ${b}.`,`${b} ${inverse} ${power} = ${a}.`, ranks(a,b),'Le haut montre le départ, le bas le résultat.');
  }
  teach('LM01','Additionner des groupes égaux','Une multiplication remplace une addition dans laquelle le même nombre est répété. Dans a × b, on peut imaginer a groupes de b objets. Une grille rend visibles les groupes. En lisant les colonnes au lieu des lignes, le total reste le même.','Repère le nombre de groupes et le nombre d’objets dans chacun.|Additionne autant de fois la quantité d’un groupe qu’il y a de groupes.|Tu peux aussi compter par pas réguliers : chaque pas ajoute un groupe entier.','4 × 5','Quatre groupes de cinq : 5 + 5 + 5 + 5 = 20. Donc 4 × 5 = 20.','5 × 4 = 20 également.',array(4,5),'Quatre rangées de cinq points.');
  teach('LM02','Utiliser un livret déjà connu','Si tu ne connais pas directement un produit, tu peux le reconstruire à l’aide d’un produit connu. Une grille de sept colonnes peut par exemple être coupée en cinq et deux colonnes. Le nombre de lignes reste identique.','Choisis un facteur facile à décomposer (p. ex. 7 = 5 + 2).|Multiplie chacun des morceaux par l’autre facteur.|Additionne les deux produits.','8 × 7','Je connais 8 × 5 = 40 et 8 × 2 = 16. Je réunis 40 + 16 = 56.','56 ÷ 8 = 7.',array(8,7,5),'Cinq colonnes puis deux colonnes.');
  teach('LM03','Multiplier par 10 et prendre la moitié','5 est la moitié de 10. Multiplier un nombre par 5 revient à prendre la moitié du produit par 10. Cette stratégie est utile lorsque le livret de 5 n’est pas encore automatique.','Multiplie le nombre par 10.|Divise le résultat par 2.|Vérifie que le double du résultat donne bien le produit par 10.','14 × 5','14 × 10 = 140. La moitié de 140 vaut 70. Donc 14 × 5 = 70.','70 + 70 = 140.',bands([[140,'140']],[[70,'70'],[70,'70']]),'Une moitié du produit par 10.');
  teach('LM04','Multiplier par 10 puis enlever un groupe','9 groupes, c’est 10 groupes auxquels on a enlevé un groupe. Multiplier par 10 est généralement facile, puis tu retires une seule fois le nombre de départ.','Multiplie le nombre par 10.|Retire une fois le nombre de départ.|Tu obtiens le produit par 9.','8 × 9','8 × 10 = 80. Je retire 8 : 80 − 8 = 72.','72 + 8 = 80.',array(8,10,9,true),'Un point en moins dans chacune des huit rangées.');
  teach('LM05','Utiliser les quarts de 100','25 est le quart de 100, car 25 + 25 + 25 + 25 = 100. Pour calculer un produit par 25, tu peux multiplier par 100, puis diviser par 4. Si le nombre de groupes est un multiple de 4, tu peux aussi les rassembler quatre par quatre.','Multiplie le nombre de départ par 100.|Prends le quart du résultat en divisant par 4 (ou en prenant deux moitiés).|Vérifie que quatre fois ton résultat donnent le produit par 100.','6 × 25','6 × 100 = 600. Je prends la moitié : 300, puis encore la moitié : 150. Donc 6 × 25 = 150.','4 × 150 = 600.',bands([[600,'600']],[[300,'300'],[300,'300']],[[150,'150'],[150,'150'],[150,'150'],[150,'150']]),'Deux partages en deux donnent un quart.');
  teach('LM06','Multiplier chaque morceau','Décomposer le nombre le plus grand en dizaines et unités rend la multiplication plus facile. Comme chaque groupe contient les deux morceaux, il faut multiplier chacun par le petit nombre avant de réunir les résultats.','Décompose le nombre le plus grand en dizaines et unités.|Multiplie chaque morceau par le petit facteur.|Additionne les produits.','32 × 3','32 = 30 + 2. 30 × 3 = 90 et 2 × 3 = 6. 90 + 6 = 96.','32 + 32 + 32 = 96.',bands(...Array.from({length:3},()=>[[30,'30'],[2,'2']])),'Chaque rangée contient 30 et 2.');
  for(let n=2;n<=9;n++){
    const id='0'+(n-1),split=n>5?5:n===2?1:2,a=[6,5,8,7,4,8,3,6][n-2],q=[6,8,7,4,5,3,7,6][n-2];
    teach('TM'+id,`Reconstruire le livret de ${n}`,`Le livret de ${n} contient les résultats obtenus en réunissant des groupes de ${n} objets. Quand tu ne connais pas le résultat, décompose chaque groupe en ${split} et ${n-split}. Les deux morceaux représentent ensemble ${n} objets. Tu peux t’aider de produits connus, puis mémoriser petit à petit les réponses.`,
      `Imagine autant de rangées que l’indique le premier facteur, chacune contenant ${n} objets.|Calcule les deux parties de la grille : les rangées de ${split}, puis de ${n-split}.|Additionne les deux produits pour obtenir le total.`,
      `${a} × ${n}`,`${a} × ${split} = ${a*split} et ${a} × ${n-split} = ${a*(n-split)}. ${a*split} + ${a*(n-split)} = ${a*n}.`,`${a*n} ÷ ${n} = ${a}.`,array(a,n,split),'Les deux zones forment le produit entier.');
    teach('DR'+id,`Retrouver le quotient avec le livret de ${n}`,`Diviser par ${n}, c’est partager également une quantité entre ${n} parts. Si tu connais le livret de ${n}, tu peux retrouver combien chaque part contient en cherchant le produit qui donne le total. Dans ces exercices, la division tombe juste.`,
      `Repère le total à partager.|Cherche dans le livret de ${n} le produit égal à ce total : ${n} × combien ?|Le facteur manquant est le quotient. Vérifie avec la multiplication.`,
      `${n*q} ÷ ${n}`,`Je cherche ${n} × ? = ${n*q}. Je sais que ${n} × ${q} = ${n*q}, donc ${n*q} ÷ ${n} = ${q}.`,`${n} parts de ${q} redonnent ${n*q}.`,packs(n,q),`Chaque part contient ${q} objets.`);
  }
  teach('DM01','Distribuer en parts égales','Une division peut servir à partager un total entre un nombre connu de personnes. Chaque personne doit recevoir la même quantité. Le quotient indique la taille d’une part. Une multiplication permet de reconstruire le total.','Repère le total et le nombre de parts.|Imagine une distribution égale ou cherche le produit qui redonne le total.|Le facteur manquant est la taille d’une part.','35 ÷ 5','Je partage 35 objets entre 5 personnes. Comme 5 × 7 = 35, chacune reçoit 7 objets.','5 × 7 = 35.',packs(5,7),'Cinq parts de sept.');
  teach('DM02','Former des groupes complets','Une division avec reste sert notamment à savoir combien de groupes d’une taille donnée on peut former. Si le total ne remplit pas exactement les groupes, certains objets restent isolés. Le reste doit être plus petit que la taille d’un groupe, sinon on pourrait encore former un groupe.','Repère le total et la taille d’un groupe.|Cherche le plus grand multiple du diviseur qui ne dépasse pas le total. Le nombre de groupes est le quotient.|Soustrais ce multiple du total. Tu obtiens le reste.','29 ÷ 6','6 × 4 = 24, mais 6 × 5 = 30 dépasse 29. Je fais quatre groupes. 29 − 24 = 5 objets restent. Quotient 4, reste 5.','4 × 6 + 5 = 29 et 5 < 6.',packs(4,6,5),'Quatre groupes complets et cinq objets à part.');
  teach('DM03','Prendre la moitié de la moitié','Diviser par 4 revient à partager en quatre parts égales. Comme 4 = 2 × 2, deux partages successifs en deux donnent quatre parts de même taille. Tu cherches la valeur d’une seule part.','Prends la moitié du nombre de départ.|Prends encore la moitié de cette première moitié.|Vérifie que quatre fois le résultat donnent le total.','64 ÷ 4','La moitié de 64 est 32. La moitié de 32 est 16. Donc 64 ÷ 4 = 16.','4 × 16 = 64.',bands([[64,'64']],[[32,'32'],[32,'32']],[[16,'16'],[16,'16'],[16,'16'],[16,'16']]),'Chaque partage double le nombre de parts.');
  teach('DM04','Retrouver le produit dans le livret de 5','Pour diviser par 5, cherche combien de fois 5 rentre exactement dans le nombre. Tu peux aussi utiliser la relation 5 × 2 = 10 : doubler le nombre puis diviser par 10 donne le même résultat.','Cherche un produit de 5 facile et proche du total.|Ajuste le nombre de groupes de cinq jusqu’au total demandé.|Le nombre de groupes est le quotient ; vérifie en multipliant par 5.','85 ÷ 5','5 × 10 = 50. Il reste 35, soit 7 groupes de cinq. Cela fait 10 + 7 = 17 groupes.','17 × 5 = 85.',bands([[50,'10 groupes'],[35,'7 groupes']],[[85,'85']]),'Je réunis les groupes connus.');
  teach('DM05','Décomposer en morceaux divisibles','Pour diviser de tête, sépare le total en morceaux qui sont faciles à partager par le même diviseur. Chaque personne reçoit une part de chaque morceau. Évite une décomposition qui crée des divisions difficiles.','Choisis des morceaux dont la somme redonne le nombre de départ.|Divise chaque morceau par le même diviseur.|Additionne les quotients : c’est la quantité totale reçue par une personne.','96 ÷ 4','96 = 80 + 16. 80 ÷ 4 = 20 et 16 ÷ 4 = 4. 20 + 4 = 24.','4 × 24 = 96.',bands([[80,'80'],[16,'16']],Array.from({length:4},()=>[24,'20 + 4'])),'Chaque part reçoit 20 puis 4.');
  for(const [code,sub,a,b,c,d,common] of [
    ['FR01',false,2,9,4,9,9],['FR02',true,7,9,3,9,9],
    ['FR07',false,1,2,3,8,8],['FR08',false,1,3,1,4,12],
    ['FR09',true,7,8,1,4,8],['FR10',true,3,4,1,3,12]
  ]){
    const A=a*common/b,B=c*common/d,result=A+(sub?-B:B),op=sub?'−':'+',f=(x,y)=>x+'/'+y;
    const same=b===d,multiple=!same&&(b%d===0||d%b===0);
    teach(code,same?'Compter des parts de même taille':'Mettre les fractions au même dénominateur',
      same?`Le dénominateur (en bas) indique en combien de parts égales l’unité est partagée. Le numérateur (en haut) indique combien de parts on prend. Si les dénominateurs sont identiques, les parts ont la même taille : on peut ${sub?'en retirer':'les réunir'} directement. Le dénominateur reste identique.`:
      `On ne peut ${sub?'retirer':'additionner'} directement des parts qui n’ont pas la même taille. On transforme les fractions en fractions équivalentes avec le même dénominateur : multiplier le haut et le bas par le même nombre conserve la quantité. ${multiple?'Ici, le plus grand dénominateur est un multiple du plus petit : il peut servir de dénominateur commun.':'Si aucun dénominateur n’est un multiple de l’autre, cherche un multiple commun, par exemple en listant les multiples des deux nombres. Leur produit fonctionne aussi.'}`,
      same?`Vérifie que les dénominateurs sont identiques.|${sub?'Soustrais':'Additionne'} les numérateurs.|Garde le dénominateur. Simplifie si c’est possible.`:
      `Choisis un dénominateur commun (une taille de part commune).|Multiplie le numérateur et le dénominateur de chaque fraction autant que nécessaire pour obtenir ce dénominateur.|${sub?'Soustrais':'Additionne'} les numérateurs obtenus et conserve le dénominateur commun. Simplifie si possible.`,
      `${f(a,b)} ${op} ${f(c,d)}`,
      `${same?'Les dénominateurs sont déjà identiques. ':`${f(a,b)} = ${f(A,common)} et ${f(c,d)} = ${f(B,common)}. `}${f(A,common)} ${op} ${f(B,common)} = ${f(result,common)}.`,
      `${f(result,common)} ${sub?'+':'−'} ${f(B,common)} = ${f(A,common)}.`,
      fractionRows(common,[[f(A,common),A],[f(B,common),B],[sub?'Je retire':'Je réunis',sub?A:result,sub?B:0]]),'Les bandes représentent toujours la même unité.');
  }
  teach('FR05','Prendre une fraction d’une fraction','Multiplier deux fractions peut signifier prendre une partie d’une autre partie. Pour visualiser le calcul, imagine un rectangle qui vaut une unité. Partage-le dans un sens selon le premier dénominateur et dans l’autre selon le second. Les nouvelles petites cases ont toutes la même taille. La zone commune aux deux fractions est le produit.','Multiplie les deux numérateurs entre eux : cela donne le nombre de petites parts prises.|Multiplie les deux dénominateurs entre eux : cela donne le nombre de petites parts de l’unité.|Écris la fraction obtenue, puis simplifie si possible. Pour simplifier, divise le haut et le bas par un même nombre.','1/2 × 2/5','Je prends la moitié de deux cinquièmes. 1 × 2 = 2 et 2 × 5 = 10. 2/10 = 1/5.','La moitié de 2/5 vaut bien 1/5.',drawing(142,repeat(2,i=>repeat(5,j=>rect(80+j*80,10+i*58,80,58,j>=2?'white':i?sand:mint)+(j<2&&!i?label(120+j*80,47,'×',26):'')))),'Deux colonnes sur cinq, puis une rangée sur deux : 2 cases sur 10.');
  teach('FR06','Multiplier par l’inverse du diviseur','Diviser par une fraction, c’est chercher combien de portions de cette taille tiennent dans la quantité de départ. L’inverse d’une fraction non nulle s’obtient en échangeant son numérateur et son dénominateur. Multiplier par l’inverse annule une multiplication par la fraction : c’est pourquoi cette règle permet de trouver le quotient. Le diviseur ne peut jamais être zéro.','Garde la première fraction comme elle est.|Inverse uniquement la deuxième fraction (celle par laquelle tu divises). Remplace ÷ par ×.|Multiplie les numérateurs et les dénominateurs. Simplifie si possible. « Quotient × diviseur » doit redonner la première fraction.','3/4 ÷ 1/2','Je cherche combien de demi-unités tiennent dans 3/4. J’inverse 1/2, qui devient 2/1. 3/4 × 2/1 = 6/4 = 3/2, soit une portion et demie.','3/2 × 1/2 = 3/4.',fractionRows(4,[['Une portion',2],['Ce que j’ai',3]]),'Une portion de deux quarts tient une fois et demie dans trois quarts.');
  teach('PO02','Calculer la baisse puis le prix final','Un pourcentage est une fraction de cent. Une réduction de p % signifie qu’on retire p sur 100 du prix de départ. Le prix final est donc le prix initial moins le montant de la réduction. Le montant économisé et le prix final sont deux réponses différentes.','Calcule le montant correspondant au pourcentage du prix initial. Pour 10 %, divise par 10 ; pour 25 %, divise par 4 ; pour 50 %, divise par 2.|Soustrais cette réduction au prix de départ.|Vérifie que la réduction et le prix final redonnent le prix de départ.','120 CHF avec 10 % de réduction','10 % de 120 CHF = 120 ÷ 10 = 12 CHF. Je retire 12 CHF : 120 − 12 = 108 CHF. Je paie 108 CHF.','108 CHF + 12 CHF = 120 CHF.',bands([[10,'10 %'],[90,'90 %']],[[12,'12 CHF'],[108,'108 CHF']]),'Je retire la petite partie : le reste est le prix à payer.');
  teach('PO03','Utiliser les pourcentages repères','100 % représente la quantité entière. 50 % correspond à la moitié, 25 % au quart et 10 % au dixième. Ces repères permettent de calculer mentalement sans formule compliquée.','Identifie la valeur qui représente 100 %.|Pour 50 %, partage cette valeur en deux ; pour 25 %, en quatre ; pour 10 %, en dix.|Prends une seule part et conserve l’unité de départ.','10 % et 50 % de 90 CHF','10 % : 90 ÷ 10 = 9 CHF. 50 % : 90 ÷ 2 = 45 CHF.','10 × 9 CHF = 90 CHF et 2 × 45 CHF = 90 CHF.',bands([[10,'10 %'],[90,'90 %']],[[9,'9'],[81,'81']],[[45,'45 CHF'],[45,'45 CHF']]),'Le dixième et la moitié appartiennent au même tout.');
  teach('PO04','Décomposer le pourcentage','On peut additionner plusieurs pourcentages d’une même quantité. Par exemple, 35 % = 25 % + 10 %. Il est donc possible de choisir des parts faciles à calculer et de réunir leurs valeurs. Il faut toujours calculer chaque part sur la même valeur de départ.','Décompose le pourcentage en repères connus : 50 %, 25 %, 10 %, 5 % (la moitié de 10 %) ou 1 % (un centième).|Calcule chaque part à partir du tout.|Additionne tous les résultats obtenus.','45 % de 120 CHF','45 % = 25 % + 10 % + 10 %. Un quart de 120 est 30 et un dixième vaut 12. 30 + 12 + 12 = 54 CHF.','Il reste 55 %, soit 66 CHF : 54 + 66 = 120.',bands([[25,'25 %'],[10,'10 %'],[10,'10 %'],[55,'55 %']],[[30,'30'],[12,'12'],[12,'12'],[66,'66']]),'Les trois premières parties forment 45 %.');
  teach('NE05','Avancer ou reculer selon le signe','Sur une droite numérique, les nombres augmentent lorsque tu vas vers la droite et diminuent vers la gauche. Ajouter un nombre positif fait avancer vers la droite ; ajouter un nombre négatif fait reculer. Avec deux signes différents, tu peux parfois traverser zéro.','Place le premier nombre sur la droite.|Si le deuxième terme est positif, avance d’autant d’unités. S’il est négatif, recule d’autant d’unités.|Lis le nombre d’arrivée, avec son signe.','−6 + 4','Je pars de −6, puis avance de 4 pas. J’arrive à −2. Le résultat est négatif car je n’ai pas atteint zéro.','−2 − 4 = −6.',line(-6,-2),'Quatre unités vers la droite.');
  teach('NE06','Additionner deux déplacements négatifs','Ajouter un nombre négatif revient à reculer. Si tu pars déjà d’un nombre négatif, tu t’éloignes encore de zéro. Tu peux donc additionner les distances à zéro et garder le signe moins.','Pars du premier nombre négatif.|Recule d’autant d’unités que la valeur du deuxième nombre sans son signe.|Lis le résultat négatif. Tu peux aussi additionner les deux distances à zéro.','−4 + (−3)','Je pars de −4. Je recule de trois pas. J’arrive à −7.','−7 + 3 = −4.',line(-4,-7),'Les deux nombres sont à gauche de zéro.');
  teach('NE07','Soustraire un nombre positif','Soustraire un nombre positif diminue la valeur du premier nombre. Sur la droite, cela correspond à un déplacement vers la gauche. Le résultat peut se trouver en dessous de zéro si tu retires une quantité plus grande que le départ.','Place le premier nombre.|Recule d’autant d’unités que le nombre positif à retirer.|Lis le nombre à l’arrivée. Pour vérifier, ajoute la quantité retirée.','−2 − 4','Je pars de −2. Je recule de quatre pas et j’arrive à −6.','−6 + 4 = −2.',line(-2,-6),'Je recule même si mon point de départ est négatif.');
  teach('NE08','Soustraire un nombre négatif','Une soustraction peut s’écrire comme une addition de l’opposé : enlever −3 revient à ajouter +3. Imagine que tu retires des dettes ou des jetons négatifs ; cela augmente la valeur totale. Une paire composée d’un jeton positif et d’un jeton négatif vaut zéro.','Repère le signe du nombre que tu soustrais.|Remplace la soustraction du nombre négatif par une addition du nombre positif correspondant.|Effectue cette addition et garde le signe du résultat.','−4 − (−6)','Je remplace la soustraction de −6 par une addition de 6. −4 + 6 = 2.','2 + (−6) = −4.',line(-4,2),'Soustraire −6 fait avancer de six unités.');
  teach('NE03','Déterminer le signe avant le produit','Pour multiplier des nombres relatifs, sépare deux décisions : le signe du résultat puis sa valeur. Deux facteurs non nuls de même signe donnent un résultat positif. Deux facteurs de signes différents donnent un résultat négatif. Si un facteur est zéro, le produit vaut zéro.','Compare les deux signes : identiques → plus ; différents → moins.|Multiplie les valeurs sans leurs signes.|Écris le résultat avec le signe trouvé.','(−7) × 4','Les signes sont différents, donc le produit est négatif. 7 × 4 = 28. Le produit vaut −28.','(−7) + (−7) + (−7) + (−7) = −28.',bands([[7,'−7'],[7,'−7'],[7,'−7'],[7,'−7']],[[28,'−28']]),'Quatre fois une quantité négative.');
  teach('NE04','Déterminer le signe avant le quotient','La division est l’opération inverse de la multiplication. Deux nombres de même signe donnent un quotient positif ; des signes différents donnent un quotient négatif. Zéro divisé par un nombre non nul donne zéro. Il est impossible de diviser par zéro.','Compare les signes pour déterminer le signe du quotient.|Calcule la division avec les valeurs sans leurs signes.|Ajoute le signe trouvé. Vérifie en multipliant le quotient par le diviseur.','(−36) ÷ (−4)','Les deux nombres sont négatifs : le quotient est positif. 36 ÷ 4 = 9. Donc (−36) ÷ (−4) = 9.','9 × (−4) = −36.',bands([[36,'−36']],Array.from({length:9},()=>[4,'−4'])),'Neuf groupes de −4 reconstruisent −36.');
  teach('PA02','Calculer la parenthèse ou distribuer','Une parenthèse indique un calcul à effectuer ensemble. Dans a × (b + c), chaque groupe contient b + c objets. Tu peux calculer la somme dans la parenthèse puis multiplier. Tu peux aussi distribuer la multiplication aux deux termes et additionner les deux produits : les deux méthodes comptent exactement les mêmes objets.','Calcule la somme dans la parenthèse.|Multiplie le résultat par le nombre devant la parenthèse.|Autre méthode : multiplie chacun des deux termes par le même facteur, puis additionne.','5 × (4 + 3)','4 + 3 = 7, donc 5 × 7 = 35. Par distribution : 5 × 4 + 5 × 3 = 20 + 15 = 35.','Les deux stratégies donnent 35.',array(5,7,4),'Chaque rangée contient quatre points puis trois.');
  teach('PA03','Calculer la différence ou distribuer','Dans a × (b − c), chaque groupe contient b objets dont on retire c objets. La soustraction concerne chaque groupe, pas un seul. Tu peux retirer d’abord c dans chaque groupe, ou calculer le grand produit et retirer le produit des objets enlevés.','Calcule la différence dans la parenthèse.|Multiplie le résultat par le facteur extérieur.|Autre méthode : multiplie chaque terme par ce facteur, puis soustrais les deux produits.','3 × (9 − 4)','9 − 4 = 5. 3 × 5 = 15. Par distribution : 3 × 9 − 3 × 4 = 27 − 12 = 15.','Les deux résultats coïncident.',array(3,9,5,true),'Quatre points sont retirés dans chacune des trois rangées.');
  teach('CV06','Choisir la famille d’unités','Une conversion change l’unité de mesure, mais pas la quantité. Les unités de longueur mesurent des distances (m, cm…), celles de masse une masse (kg, g…), et celles de contenance une quantité de liquide (L, mL…). Il faut rester dans la même famille.','Identifie la famille et les deux unités.|Rappelle-toi combien de petites unités font une grande unité.|Vers une unité plus petite, multiplie. Vers une unité plus grande, divise. Écris la nouvelle unité.','1,5 kg en g ; 250 mL en L ; 2 m en cm','1 kg = 1 000 g, donc 1,5 × 1 000 = 1 500 g. 1 L = 1 000 mL, donc 250 ÷ 1 000 = 0,25 L. 1 m = 100 cm, donc 2 × 100 = 200 cm.','La conversion inverse redonne 1,5 kg, 250 mL et 2 m.');
  for(const [code,family,from,to,k,a,ladder] of [
    ['CV07','longueur','cm','m',100,150,'km → m → cm → mm (1 km = 1 000 m ; 1 m = 100 cm ; 1 cm = 10 mm)'],
    ['CV08','longueur','dam','km',100,250,'km — hm — dam — m — dm — cm — mm'],
    ['CV09','contenance','mL','L',1000,750,'L — dL — cL — mL'],
    ['CV10','contenance','L','hL',100,250,'kL — hL — daL — L — dL — cL — mL'],
    ['CV11','masse','g','kg',1000,1250,'kg — hg — dag — g'],
    ['CV12','masse','g','hg',100,350,'kg — hg — dag — g — dg — cg — mg']
  ]){
    teach(code,`Convertir les unités de ${family}`,`La mesure désigne toujours la même ${family}. Le chiffre seul ne suffit pas : l’unité indique la taille utilisée. Dans le tableau métrique complet, chaque rang voisin vaut dix fois le rang suivant. Voici les repères utiles : ${ladder}. Pour passer plusieurs rangs, multiplie leurs facteurs. Par exemple, deux rangs correspondent à un facteur 100.`,
      'Identifie l’unité de départ et celle d’arrivée.|Détermine le facteur entre les unités. Vers une unité plus petite, multiplie ; vers une unité plus grande, divise.|Calcule puis écris la nouvelle unité. Vérifie en revenant à l’unité de départ.',
      `${a} ${from} en ${to}`,`1 ${to} vaut ${k} ${from}. Je passe à une plus grande unité : ${a} ÷ ${k} = ${fmt(a/k)}. Donc ${a} ${from} = ${fmt(a/k)} ${to}.`,
      `${fmt(a/k)} × ${k} = ${a} ${from}.`,
      bands([[a,`${a} ${from}`]],[[a,`${fmt(a/k)} ${to}`]]),'Les deux barres ont la même valeur, avec deux unités différentes.');
  }
  teach('CV13','Utiliser le repère 60','Le temps ne suit pas les changements de rang de dix du système métrique. Une heure vaut 60 minutes ; une minute vaut 60 secondes. Une heure vaut donc 3 600 secondes. Transformer une unité de temps ne change pas la durée.','Repère les unités de départ et d’arrivée.|Pour aller des heures aux minutes ou des minutes aux secondes, multiplie par 60. Pour revenir en sens inverse, divise par 60.|Si tu passes deux rangs, effectue deux changements de 60.','240 secondes en minutes','60 secondes forment 1 minute. Je cherche combien de groupes de 60 forment 240. 240 ÷ 60 = 4 min.','4 × 60 = 240 s.',bands([[60,'60 s'],[60,'60 s'],[60,'60 s'],[60,'60 s']],[[240,'4 min']]),'Quatre paquets de soixante secondes.');
  teach('CV14','Former des heures complètes','Une heure contient 60 minutes. Quand la durée est donnée en minutes, cherche le nombre d’heures complètes, puis compte les minutes qui restent. Attention : 1 h 15 min ne signifie pas 1,15 h ; 15 minutes correspondent à un quart d’heure.','Cherche le plus grand multiple de 60 qui ne dépasse pas la durée.|Divise ce multiple par 60 pour obtenir les heures complètes.|Soustrais ces minutes du total. Le reste donne les minutes supplémentaires, toujours entre 0 et 59.','155 min en heures et minutes','2 × 60 = 120 ; 3 × 60 = 180 dépasse 155. Il y a 2 heures complètes. 155 − 120 = 35 min. La durée vaut 2 h 35 min.','2 × 60 + 35 = 155 min.',bands([[60,'60 min'],[60,'60 min'],[35,'35 min']],[[120,'2 h'],[35,'35 min']]),'Deux heures complètes et les minutes restantes.');
  teach('CV15','Compter les carrés d’aire','Une unité d’aire est un carré. Deux unités de longueur voisines ont un rapport de 10, mais une aire a deux dimensions : un carré de côté dix fois plus grand contient 10 rangées de 10 petits carrés. Le rapport entre unités d’aire voisines est donc de 100.','Repère les deux unités carrées voisines.|Vers la petite unité, multiplie par 100. Vers la grande unité, divise par 100.|Écris l’unité carrée correcte et contrôle en sens inverse.','350 cm² en dm²','1 dm² = 100 cm². Je passe à une unité plus grande. 350 ÷ 100 = 3,5 dm².','3,5 × 100 = 350 cm².',bands([[100,'100'],[100,'100'],[100,'100'],[50,'50 cm²']],[[100,'1 dm²'],[100,'1 dm²'],[100,'1 dm²'],[50,'0,5 dm²']]),'Trois carrés entiers et un demi-carré.');
  teach('CV16','Effectuer plusieurs changements d’unité d’aire','Entre deux unités d’aire voisines, le facteur est 100 car une aire a deux dimensions. Quand les deux unités sont éloignées, compte les rangs : deux rangs correspondent à 100 × 100 = 10 000, trois à 1 000 000. Exemples d’ordre : m² — dm² — cm² — mm².','Repère le nombre de rangs entre les deux unités.|Multiplie par 100 à chaque rang vers une unité plus petite, ou divise par 100 à chaque rang vers une unité plus grande.|Écris l’unité d’arrivée, puis vérifie en sens inverse.','25 000 cm² en m²','Je remonte deux rangs : cm² vers dm², puis dm² vers m². 25 000 ÷ 100 = 250 dm². 250 ÷ 100 = 2,5 m².','2,5 × 10 000 = 25 000 cm².',steps(['25 000','250','2,5'],['÷100','÷100']),'Deux changements vers une unité carrée plus grande.');
  teach('EQ04','Annuler une addition ou une soustraction','Une équation dit que deux expressions ont la même valeur. La lettre x représente le nombre inconnu. Pour trouver x, tu veux qu’il soit seul d’un côté du signe égal. Si tu fais exactement la même opération des deux côtés, l’égalité reste vraie.','Repère l’opération qui accompagne x.|Si un nombre est ajouté à x, soustrais-le aux deux membres. Si un nombre est retiré de x, ajoute-le aux deux membres.|Lis la valeur de x, puis remplace x par cette valeur dans l’équation de départ.','x + 8 = 13','Je soustrais 8 des deux côtés : x + 8 − 8 = 13 − 8. Il reste x = 5.','5 + 8 = 13.',bands([[5,'x'],[8,'8']],[[13,'13']]),'En retirant les 8, il reste la valeur de x.');
  teach('EQ05','Annuler une multiplication ou une division','Une lettre précédée d’un nombre, par exemple 3x, signifie trois fois x. Lorsque x est multiplié ou divisé par un nombre non nul, on peut l’isoler en utilisant l’opération inverse. L’égalité est conservée si les deux membres subissent la même opération.','Repère si x est multiplié ou divisé par un nombre.|Si x est multiplié, divise les deux membres par ce facteur. Si x est divisé, multiplie les deux membres par ce diviseur.|Lis x et vérifie en revenant à l’équation de départ.','x ÷ 4 = 6','Je multiplie les deux membres par 4. x = 6 × 4 = 24.','24 ÷ 4 = 6.',bands([[24,'x']],xs(4,6,'6')),'Quatre parts égales reconstituent le tout.');
  teach('EQ06','Isoler le terme avec x puis x','Quand x est multiplié par un coefficient (le nombre devant x) et qu’un nombre est ajouté ou retiré au résultat, il faut annuler les opérations dans l’ordre inverse de leur exécution. Tu te débarrasses d’abord du nombre séparé, puis du coefficient.','Repère le nombre ajouté ou soustrait après la multiplication.|Annule cette addition ou soustraction en faisant l’opération inverse aux deux membres.|Divise les deux membres par le coefficient de x. Vérifie la solution dans l’équation.','4x − 3 = 21','J’ajoute 3 aux deux membres : 4x = 24. Je divise par 4 : x = 6.','4 × 6 − 3 = 21.',bands(xs(4,6),[[21,'21'],[3,'3']]),'Le produit 4x correspond à 21 + 3.');
  teach('EQ07','Reconstituer le contenu de la parenthèse','Dans une équation où une parenthèse est divisée par un nombre, c’est toute la parenthèse qui est partagée. Pour retrouver le nombre inconnu, commence par reconstituer le total avant la division. Ensuite, annule ce qui a été ajouté ou retiré à x.','Multiplie les deux membres par le diviseur pour supprimer la division.|Annule l’addition ou la soustraction dans la parenthèse avec l’opération inverse.|Lis x et remplace-le dans le calcul d’origine.','(x − 4) ÷ 2 = 6','Je multiplie par 2 : x − 4 = 12. J’ajoute 4 : x = 16.','(16 − 4) ÷ 2 = 6.',bands([[16,'x']],[[12,'12'],[4,'4 retirés']],xs(2,6,'6')),'Le contenu partagé vaut 12 ; x contenait encore 4 de plus.');
  teach('EQ08','Faire en sorte que les deux écritures soient égales','Le signe égal veut dire « a la même valeur que ». Il n’annonce pas seulement qu’une réponse arrive à droite. Il peut y avoir un calcul de chaque côté. Le point d’interrogation représente la quantité qui manque pour que les deux valeurs soient identiques.','Calcule le membre qui ne contient pas le nombre inconnu.|Repère l’opération qui accompagne le nombre manquant et effectue l’opération inverse.|Insère le nombre trouvé et calcule les deux membres : ils doivent donner le même résultat.','9 + 4 = ? + 6','Le membre de gauche vaut 13. Je cherche le nombre auquel ajouter 6 pour faire 13. 13 − 6 = 7.','9 + 4 = 13 et 7 + 6 = 13.',bands([[9,'9'],[4,'4']],[[7,'?'],[6,'6']]),'Les deux barres doivent avoir exactement la même valeur.');
  teach('EQ09','Retrouver la quantité retirée','Dans a − x = b, x est la quantité retirée, contrairement à x − a = b où x est la quantité de départ. Si tu connais la quantité initiale et ce qui reste, tu peux retrouver ce qui a été enlevé en faisant leur différence.','Repère le nombre de départ (avant le moins).|Soustrais-lui ce qui reste (le résultat annoncé).|La différence est x. Vérifie en retirant ce nombre de la quantité initiale.','19 − x = 12','Je cherche combien il faut retirer de 19 pour arriver à 12. 19 − 12 = 7. Donc x = 7.','19 − 7 = 12.',bands([[19,'19']],[[7,'x retiré'],[12,'12 restants']]),'Je retire la partie x du total.');
  teach('EQ10','Retrouver le diviseur inconnu','Dans a ÷ x = b, c’est le diviseur qui manque. Si le total a et le résultat b sont connus, on peut chercher combien de parts de taille b forment le total. Cela revient à calculer a ÷ b lorsque b est non nul, puis à vérifier que x n’est pas zéro.','Repère le total et le quotient connu.|Divise le total par ce quotient pour obtenir le diviseur recherché.|Remplace x dans l’équation de départ et vérifie que la division donne le quotient annoncé.','42 ÷ x = 7','Je cherche combien de parts de 7 forment 42. 42 ÷ 7 = 6, donc x = 6.','42 ÷ 6 = 7.',bands([[42,'42']],xs(6,7,'7')),'Six parts de sept.');
  teach('EQ11','Défaire successivement plusieurs opérations','Une équation peut contenir une multiplication et une parenthèse, ou d’autres opérations imbriquées. Commence par identifier ce qui est fait en dernier à l’expression qui contient x. Annule cette opération, puis continue jusqu’à ce que x soit seul. Fais chaque transformation aux deux membres de l’égalité.','Repère l’opération extérieure (celle effectuée en dernier).|Annule-la avec l’opération inverse aux deux membres. Recommence avec l’opération suivante.|Arrête-toi quand x est isolé. Vérifie en remplaçant x dans l’équation d’origine.','3(x − 2) = 21','Je divise par 3 : x − 2 = 7. J’ajoute 2 : x = 9.','3 × (9 − 2) = 21.',bands(xs(3,7,'x − 2'),[[21,'21']]),'Chaque parenthèse vaut 7.');
  teach('EQ12','Modéliser puis résoudre un problème','Une équation traduit une situation où une quantité inconnue est reliée à des quantités connues. Avant de calculer, choisis ce que représente x et représente les quantités répétées par des morceaux identiques. Le total donné correspond à l’autre membre de l’équation.','Définis x avec des mots, par exemple « nombre d’objets par lot ».|Traduis chaque lot ou quantité fixe et écris l’égalité avec le total.|Résous l’équation en isolant x, puis réponds à la question avec l’unité ou le mot approprié.','Quatre lots et 3 objets isolés font 23 objets. Combien par lot ?','Je pose x = nombre d’objets par lot. 4x + 3 = 23. Je retire 3 : 4x = 20. Je divise par 4 : x = 5. Chaque lot contient 5 objets.','4 × 5 + 3 = 23 objets.',bands([...xs(4,5),[3,'3']],[[23,'23']]),'Quatre lots identiques et trois objets séparés.');
  teach('EQ13','Remplacer une lettre par le nombre donné','Une expression littérale contient des lettres qui représentent des nombres. Si la valeur de x est donnée, remplace chaque x par ce même nombre. Attention, 3x signifie 3 × x, et une valeur négative peut être mise entre parenthèses pour éviter les confusions.','Repère la valeur annoncée pour x.|Remplace toutes les lettres x par cette valeur et écris les signes de multiplication nécessaires.|Calcule en respectant les priorités : parenthèses, multiplications et divisions, puis additions et soustractions.','Calcule 4x − 3 si x = 6','Je remplace x par 6 : 4 × 6 − 3. Je multiplie : 24. Je retire 3 : 21.','6 + 6 + 6 + 6 − 3 = 21.',bands(xs(4,6,'6'),[[21,'21'],[3,'3 retirés']]),'Quatre groupes de six, puis trois unités retirées.');
  teach('EQ14','Tester si une valeur convient','Une solution est une valeur qui rend les deux membres de l’équation égaux. Tu peux vérifier une valeur proposée en la remplaçant dans l’équation. Le résultat peut être oui ou non : le but est de contrôler, pas de chercher une nouvelle solution.','Remplace x par le nombre proposé partout où x apparaît.|Calcule séparément les membres de gauche et de droite.|Compare. S’ils sont égaux, la valeur convient. Sinon, elle ne convient pas.','Est-ce que x = 5 convient à 2x + 4 = 12 ?','À gauche : 2 × 5 + 4 = 14. À droite : 12. Comme 14 est différent de 12, x = 5 ne convient pas.','Avec x = 4, 2 × 4 + 4 = 12.',drawing(119,rect(20,8,350,42,mint)+label(195,36,'14')+rect(20,63,300,42,sky)+label(170,91,'12')),'Les deux longueurs ne sont pas égales.');
  teach('EQ15','Choisir l’opération inverse','Pour isoler x, le choix dépend de ce que l’opération fait à x. L’opération inverse annule l’effet : + et − s’annulent, × et ÷ aussi avec un nombre non nul. Le même changement doit être fait sur les deux membres.','Lis l’opération liée à x et le nombre qui intervient.|Choisis l’opération inverse avec ce même nombre.|Applique-la aux deux membres pour isoler x.','Quelle opération choisir pour x + 8 = 12 ?','L’opération qui annule +8 est −8. Je soustrais 8 à gauche et à droite. x = 12 − 8 = 4.','4 + 8 = 12.',bands([[4,'x'],[8,'8']],[[12,'12']]),'Je retire la partie de 8 des deux côtés.');
  teach('EQ16','Écrire l’équation avant de calculer','Pour traduire un texte en équation, définis d’abord l’inconnue. Une quantité répétée donne un produit (par exemple 3x pour trois prix identiques). Une quantité fixe n’est comptée qu’une fois. Le signe égal relie l’expression obtenue au total connu.','Définis x avec son unité ou son rôle.|Écris les quantités répétées sous la forme d’un produit. Ajoute ou retire les quantités fixes une seule fois.|Écris = puis le total donné. Relis ton équation comme une phrase.','Quatre billets et 3 CHF de frais uniques coûtent 31 CHF.','x est le prix d’un billet. Les quatre billets valent 4x et les frais fixes valent 3. L’équation est 4x + 3 = 31.','Si x = 7, 4 × 7 + 3 = 31 CHF.',bands([...xs(4,7,'x CHF'),[3,'3']],[[31,'31 CHF']]),'Les frais de 3 CHF ne sont ajoutés qu’une fois.');
  teach('EQ17','Multiplier chacun des termes','Développer, c’est supprimer une parenthèse grâce à la distributivité. Dans a(x + b), le nombre a multiplie l’ensemble : il multiplie x et b. Si la parenthèse contient une soustraction, on garde la soustraction entre les deux produits.','Repère le facteur devant la parenthèse.|Multiplie chaque terme intérieur par ce facteur, sans en oublier.|Écris les produits avec le signe correspondant. Réduis les produits numériques.','4(x − 3)','Je distribue 4 aux deux termes : 4 × x − 4 × 3 = 4x − 12.','Pour x = 5 : 4 × (5 − 3) = 8 et 4 × 5 − 12 = 8.',bands(xs(4,5,'x'),[[8,'4x − 12'],[12,'12 retirés']]),'Chaque groupe perd trois unités.');
  teach('EQ18','Rassembler uniquement les termes semblables','Les termes qui contiennent la même lettre à la même puissance peuvent être regroupés. Par exemple, 2x et 3x sont cinq fois la même quantité x. Les nombres seuls peuvent aussi être regroupés entre eux. Mais x et un nombre seul ne se combinent pas en un unique terme.','Repère les termes en x avec leur signe, puis les nombres seuls.|Additionne ou soustrais les coefficients des termes en x. Calcule séparément les nombres seuls.|Réécris l’expression réduite. Vérifie en essayant une valeur de x.','5x + 4 − 2x + 3','Je regroupe les termes en x : 5x − 2x = 3x. Je regroupe les nombres : 4 + 3 = 7. Il reste 3x + 7.','Avec x = 2, les deux expressions donnent 13.',bands([[10,'5x'],[4,'4'],[3,'3']],[[6,'3x'],[4,'2x retirés'],[7,'7']]),'Je retire 2x dans la zone des x. Les nombres seuls 4 et 3 donnent 7.');
  teach('EQ19','Accepter un résultat inférieur à zéro','Le nombre inconnu d’une équation peut être positif, nul ou négatif. Si, en isolant x, tu dois soustraire un nombre plus grand à un plus petit, le résultat passe sous zéro. La règle d’équilibre reste exactement la même.','Repère ce qu’il faut annuler pour laisser x seul.|Fais l’opération inverse des deux côtés. Si tu passes sous zéro, écris le signe moins.|Vérifie la solution négative dans l’équation de départ.','x + 9 = 4','Je retire 9 aux deux membres. x = 4 − 9 = −5.','−5 + 9 = 4.',line(4,-5),'Neuf pas en arrière font passer sous zéro.');
  teach('EQ20','Isoler x avec des fractions','L’inconnue peut représenter une fraction ou être liée à une fraction. L’équation doit rester équilibrée comme avec des entiers. Pour annuler une division par un entier, multiplie les deux membres par cet entier. Multiplie le numérateur et conserve le dénominateur, puis simplifie si possible.','Repère l’opération effectuée sur x.|Utilise l’opération inverse sur les deux membres, même si le résultat est une fraction.|Simplifie la fraction obtenue et vérifie dans l’équation de départ.','x ÷ 3 = 2/5','Je multiplie les deux membres par 3. x = 3 × 2/5 = 6/5.','6/5 ÷ 3 = 2/5.',bands([[6,'x']],[[2,'2/5'],[2,'2/5'],[2,'2/5']]),'Trois parts de deux cinquièmes reconstituent le tout.');
  teach('GE03','Additionner les trois côtés','Le périmètre d’un triangle est la longueur de son contour. Le triangle a trois côtés ; chaque longueur doit être prise une fois, même si deux côtés sont égaux. Les longueurs doivent être exprimées dans la même unité avant d’être additionnées.','Repère les longueurs des trois côtés sur la figure.|Convertis les mesures si elles ne sont pas dans la même unité.|Additionne les trois côtés et écris l’unité de longueur (cm, m…).','Triangle de côtés 5 cm, 5 cm et 6 cm','Je fais le tour du triangle. 5 + 5 + 6 = 16 cm. Le périmètre vaut 16 cm.','2 × 5 + 6 = 16 cm.',geo('M145 188 L280 8 L415 188 Z',[[175,89,'5 cm'],[385,89,'5 cm'],[280,216,'6 cm']]),'Les deux côtés égaux sont comptés séparément.');
  teach('GE04','Calculer la moitié du rectangle','L’aire est la surface intérieure d’une figure. Pour un triangle, choisis une base et sa hauteur correspondante. Une hauteur est perpendiculaire à la base, même si elle est située hors du triangle. Deux triangles identiques peuvent former un parallélogramme de même base et de même hauteur. C’est pourquoi l’aire d’un triangle vaut base × hauteur ÷ 2.','Repère la base et la hauteur perpendiculaire, dans la même unité.|Multiplie base et hauteur.|Divise le produit par 2 et écris une unité carrée.','Triangle de base 6 cm et hauteur 4 cm','6 × 4 = 24 cm². Je prends la moitié : 24 ÷ 2 = 12 cm².','Deux triangles identiques couvrent 24 cm².',geo('M155 200 V40 L395 200 Z',[[115,117,'4 cm'],[275,232,'6 cm']],dashed('M155 40 H395 V200')+path('M155 186 h14 v14')),'Le triangle occupe la moitié du rectangle.');
  teach('GE08','Transformer le parallélogramme en rectangle','Un parallélogramme a des côtés opposés parallèles. En déplaçant une partie triangulaire d’un bout à l’autre, on obtient un rectangle sans modifier l’aire. Sa largeur correspond à la hauteur perpendiculaire à la base, et non au côté penché.','Repère une base et la hauteur qui lui est perpendiculaire.|Convertis pour avoir la même unité.|Multiplie base × hauteur et écris le résultat en unités carrées.','Parallélogramme de base 9 m et hauteur 4 m','Je multiplie 9 × 4 = 36. L’aire vaut 36 m².','36 ÷ 9 = 4 m, la hauteur.',geo('M72 200 L124 56 H448 L396 200 Z',[[162,130,'4 m'],[234,230,'9 m']],dashed('M124 56 V200 M448 56 V200 H396')+path('M124 186 h14 v14')),'La hauteur est perpendiculaire à la base.');
  teach('GE09','Multiplier les diagonales puis diviser par deux','Les diagonales d’un losange relient deux sommets opposés et se coupent à angle droit. Elles sont aussi les dimensions du rectangle qui peut entourer le losange. Les quatre triangles du losange occupent ensemble la moitié de ce rectangle.','Repère les deux diagonales, et non les côtés du losange.|Multiplie les diagonales (dans la même unité).|Divise par deux et écris une unité carrée.','Losange de diagonales 10 cm et 4 cm','10 × 4 = 40 cm². La moitié vaut 20 cm².','2 × 20 = 40 cm².',geo('M130 130 L280 70 L430 130 L280 190 Z',[[280,218,'10 cm'],[473,136,'4 cm']],dashed('M130 70 H430 V190 H130 Z')+path('M130 130 H430 M280 70 V190')),'Le losange occupe la moitié du rectangle en pointillés.');
  teach('GE10','Additionner les côtés opposés','Le périmètre est le tour de la figure. Un rectangle a deux longueurs égales et deux largeurs égales. On peut donc faire longueur + largeur, puis doubler. Un carré possède quatre côtés égaux : son périmètre est quatre fois un côté.','Repère longueur et largeur (même unité).|Pour un rectangle, calcule 2 × (longueur + largeur). Pour un carré, calcule 4 × côté.|Écris l’unité de longueur, pas d’aire.','Carré de côté 6 cm','Il y a quatre côtés de 6 cm. 6 + 6 + 6 + 6 = 24 cm. Ou 4 × 6 = 24 cm.','2 × (6 + 6) = 24 cm.',geo('M190 30 H370 V210 H190 Z',[[280,238,'6 cm'],[150,125,'6 cm']]),'Un carré possède quatre côtés de même longueur.');
  teach('GE11','Retrouver une dimension du rectangle','Le périmètre d’un rectangle contient deux longueurs et deux largeurs. Si tu connais le tour et une dimension, tu peux retrouver l’autre. Diviser le périmètre par deux donne la somme d’une longueur et d’une largeur.','Divise le périmètre par 2.|Retire la dimension connue de ce demi-périmètre.|Vérifie en recalculant le périmètre avec les deux dimensions. Pour un carré, divise directement le périmètre par 4.','Rectangle de périmètre 30 m et de largeur 5 m','30 ÷ 2 = 15 m. La longueur vaut 15 − 5 = 10 m.','2 × (10 + 5) = 30 m.',geo('M100 45 H460 V225 H100 Z',[[280,21,'?'],[61,137,'5 m']]),'La longueur apparaît deux fois dans le tour.');
  teach('GE12','Compter les cases d’une surface','L’aire d’un rectangle mesure la place occupée à l’intérieur. Imagine un quadrillage d’unités carrées : chaque rangée contient autant de carrés que la longueur, et il y a autant de rangées que la largeur. Multiplier les deux dimensions compte toutes les cases. Dans un carré, elles sont égales.','Repère les deux dimensions (même unité).|Multiplie longueur × largeur. Pour un carré : côté × côté.|Écris l’unité carrée correspondant à l’unité des longueurs.','Rectangle de 7 cm sur 3 cm','Chaque rangée comporte 7 carrés de 1 cm². Il y a 3 rangées : 7 × 3 = 21 cm².','7 + 7 + 7 = 21.',geo('M140 65 H420 V185 H140 Z',[[280,218,'7 cm'],[100,130,'3 cm']],repeat(6,i=>path(`M${180+40*i} 65 v120`))+repeat(2,i=>path(`M140 ${105+40*i} h280`))),'Trois rangées de sept carrés.');
  teach('GE13','Retrouver un côté à partir de l’aire','L’aire d’un rectangle est le produit de ses deux dimensions. Pour retrouver un côté manquant, il faut annuler la multiplication par le côté connu. Diviser l’aire par ce côté indique le nombre de rangées du quadrillage.','Repère l’aire et le côté connu. Les unités doivent correspondre (p. ex. cm² et cm).|Divise l’aire par le côté connu.|Écris la longueur manquante en cm ou m, puis multiplie les deux côtés pour vérifier.','Aire de 35 cm² et longueur de 7 cm','Je cherche le nombre de rangées de sept cases. 35 ÷ 7 = 5. La largeur vaut 5 cm.','7 × 5 = 35 cm².',geo('M140 25 H420 V225 H140 Z',[[280,17,'7 cm'],[104,130,'?']],repeat(6,i=>path(`M${180+i*40} 25 v200`))+repeat(4,i=>path(`M140 ${65+i*40} h280`))),'Cinq rangées reconstituent l’aire.');
  teach('GE14','Suivre le trajet segment par segment','Une ligne brisée est un trajet composé de plusieurs segments. Sa longueur est la somme de tous les segments entre le départ et l’arrivée. Il ne faut pas rajouter un segment imaginaire pour fermer le trajet.','Suit le trajet dans l’ordre, du départ à l’arrivée.|Repère les mesures de chaque segment et convertis-les si nécessaire.|Additionne chaque longueur une fois.','Trajet de 2 m, 5 m puis 3 m','Je parcours 2 m + 5 m + 3 m = 10 m. Le trajet mesure 10 m.','3 + 5 + 2 = 10 m dans l’autre sens.',geo('M130 215 H210 V15 H330',[[170,237,'2 m'],[259,123,'5 m'],[270,34,'3 m']],dot(130,215)+dot(330,15,7,sand),'none'),'Le trajet est ouvert.');
  teach('GE15','Retirer les segments connus','La longueur totale d’une ligne brisée est la somme de ses segments. Si un seul segment est inconnu, tu peux le retrouver en retirant toutes les longueurs connues du total.','Repère le total et les segments dont tu connais la longueur.|Additionne les segments connus.|Soustrais cette somme au total et vérifie en recomposant le trajet.','Total 14 m, segments connus 3 m et 6 m','Les segments connus valent 3 + 6 = 9 m. Le segment manquant vaut 14 − 9 = 5 m.','3 + 6 + 5 = 14 m.',geo('M110 215 H200 V35 H350',[[155,237,'3 m'],[240,124,'6 m'],[275,21,'?']],dot(110,215)+dot(350,35,7,sand),'none'),'Le troisième segment complète le total.');
  teach('GE16','Calculer les côtés manquants puis le tour','Une figure en L peut être vue comme un rectangle auquel on a retiré un coin rectangulaire. Les longueurs horizontales du L se compensent et les longueurs verticales aussi. Le contour est constitué de six segments. Le coin retiré crée deux bords intérieurs au L qui font partie du contour ; les pointillés prolongeant le rectangle n’en font pas partie.','Repère les mesures totales (largeur et hauteur du grand rectangle).|Calcule les côtés manquants en retirant la dimension du coin dans la bonne direction.|Fais le tour et additionne les six longueurs extérieures.','L de 10 m sur 7 m, coin retiré de 4 m sur 3 m','Il reste 10 − 4 = 6 m en haut et 7 − 3 = 4 m à droite. Tour : 10 + 4 + 4 + 3 + 6 + 7 = 34 m.','Le grand rectangle aurait également 2 × (10 + 7) = 34 m.',geo('M130 225 V15 H310 V105 H430 V225 Z',[[280,245,'10 m'],[90,125,'7 m'],[375,96,'4 m'],[278,63,'3 m']],dashed('M310 15 H430 V105')),'Le coin est retiré. Seuls les traits pleins forment le tour.');
  teach('GE17','Suivre uniquement le contour extérieur','Une figure composée peut être formée de plusieurs figures simples qui se touchent. Le périmètre mesure seulement la frontière visible depuis l’extérieur. Un segment partagé par deux parties de la figure est intérieur, donc il n’est pas compté.','Suis le contour avec ton doigt, sans entrer dans la figure.|Repère chaque bord extérieur et sa longueur. Retrouve les longueurs manquantes si les données le permettent.|Additionne uniquement les bords extérieurs.','Façade de largeur 6 m, murs de 4 m et toit de deux côtés de 5 m','Le tour comporte le sol de 6 m, deux murs de 4 m et deux côtés du toit de 5 m. 6 + 4 + 5 + 5 + 4 = 24 m.','6 + 2 × 4 + 2 × 5 = 24 m.',geo('M208 220 V124 L280 28 L352 124 V220 Z',[[280,242,'6 m'],[170,174,'4 m'],[390,174,'4 m'],[215,65,'5 m'],[346,65,'5 m']],dashed('M208 124 H352')),'La base du toit est intérieure.');
  teach('GE18','Soustraire la partie manquante','Pour calculer l’aire d’une figure en L, imagine le grand rectangle complet puis le petit rectangle qui manque dans le coin. L’aire recherchée correspond à la surface complète moins celle qui a été enlevée. Tu peux aussi partager le L en deux rectangles et réunir leurs aires.','Calcule l’aire du grand rectangle : longueur × largeur.|Calcule l’aire du coin retiré avec ses deux dimensions.|Soustrais l’aire du coin de l’aire totale ; écris une unité carrée.','L de 10 m sur 7 m, coin retiré de 4 m sur 3 m','Le grand rectangle vaut 10 × 7 = 70 m². Le coin vaut 4 × 3 = 12 m². Il reste 70 − 12 = 58 m².','En deux rectangles : 10 × 4 + 6 × 3 = 40 + 18 = 58 m².',geo('M130 225 V15 H310 V105 H430 V225 Z',[[280,245,'10 m'],[90,125,'7 m'],[375,96,'4 m'],[278,63,'3 m']],dashed('M310 15 H430 V105')),'Je retire la surface du coin en pointillés.');
  teach('GE19','Décomposer en figures simples','L’aire d’une figure composée est la somme des surfaces des parties qui la constituent, à condition qu’elles ne se chevauchent pas. Cherche des rectangles, carrés ou triangles dont tu connais les dimensions. Une frontière intérieure n’ajoute aucune surface.','Découpe mentalement la figure en figures simples qui ne se chevauchent pas.|Calcule l’aire de chacune avec sa formule (rectangle : L × l ; triangle : base × hauteur ÷ 2).|Additionne les aires et écris une unité carrée.','Façade : rectangle de 6 m sur 4 m et triangle de base 6 m, hauteur 3 m','Rectangle : 6 × 4 = 24 m². Triangle : 6 × 3 ÷ 2 = 9 m². Aire totale : 24 + 9 = 33 m².','33 − 9 = 24 m² : je retrouve le rectangle.',geo('M190 225 V105 L280 15 L370 105 V225 Z',[[280,245,'6 m'],[150,174,'4 m'],[320,70,'3 m']],dashed('M190 105 H370 M280 15 V105')+path('M280 93 h12 v12')),'La façade est décomposée en rectangle et triangle.');

  // Un nouvel essai ne répète jamais un exemple résolu.
  for(const [code,practice] of Object.entries({
  "DM06": "Essaie 36 000 ÷ 1 000.",
  "DC07": "Trouve la moitié de 58. Décompose 58 en deux morceaux pairs.",
  "DC11": "Calcule 56 + 7 en passant par 60.",
  "DC12": "Calcule 73 − 6 en passant par 70.",
  "DC13": "Calcule 580 + 60 en passant par 600.",
  "DC14": "Calcule 740 − 70 en passant par 700.",
  "DC15": "Essaie 278 + 145 en trois étapes.",
  "DC16": "Essaie 503 − 267 en trois étapes.",
  "DC17": "Calcule 43 + 25 sans retenue.",
  "DC18": "Calcule 97 − 43 sans emprunt.",
  "DC19": "Calcule 320 + 450 sans retenue.",
  "DC20": "Calcule 860 − 420 sans emprunt.",
  "CD05": "Calcule 2,7 + 0,6 en passant par 3.",
  "CD06": "Calcule 4,3 − 0,8 en passant par 4.",
  "CD07": "Calcule 3,38 + 0,06 en passant par 3,40.",
  "CD08": "Calcule 4,62 − 0,05 en passant par 4,60.",
  "CD09": "Calcule 3,41 + 0,06.",
  "CD10": "Calcule 3,67 − 0,04.",
  "LM01": "Dessine 5 lignes de 3 jetons. Combien y en a-t-il en tout ?",
  "LM02": "Décompose 9 × 7 avec 9 × 5.",
  "LM04": "Calcule 6 × 9.",
  "DM05": "Décompose 128 pour le partager en quatre parts égales.",
  "FR08": "Calcule 1/5 + 1/3.",
  "FR10": "Calcule 5/6 − 1/4.",
  "EQ15": "Quelle opération choisir pour 5x = 35 ?",
  "EQ16": "Écris l’équation pour cinq billets et 4 CHF de frais uniques, soit 44 CHF.",
  "GE03": "Calcule le tour d’un triangle de côtés 4 cm, 5 cm et 7 cm.",
  "GE04": "Calcule une aire avec une base de 10 cm et une hauteur de 3 cm.",
  "GE08": "Calcule l’aire pour une base de 7 m et une hauteur de 5 m.",
  "GE09": "Calcule l’aire d’un losange de diagonales 12 cm et 5 cm.",
  "GE13": "L’aire vaut 48 cm² et la largeur 6 cm. Quelle est la longueur ?",
  "GE17": "La façade de l’exemple 2 possède maintenant deux murs de 3 m. Quel est son nouveau périmètre ?",
  "GE19": "La façade de l’exemple 2 possède maintenant un rectangle haut de 5 m. Le toit reste identique. Quelle est son aire ?",
  "GE14": "Un trajet comporte quatre segments de 2 m, 3 m, 5 m et 4 m. Calcule sa longueur.",
  "GE16": "Pour un grand rectangle de 9 m sur 5 m avec un coin retiré de 2 m sur 1 m, calcule le périmètre du L.",
  "GE18": "Pour un grand rectangle de 9 m sur 5 m avec un coin retiré de 2 m sur 1 m, calcule l’aire du L."
}))lessons.get(code).practice=practice;

  function render(skill) {
    const l=lessons.get(skill.code);
    if(!l){
      if(E.catalog.archivedSkills)throw Error('Cours absent : '+skill.code);
      return `<section class="learn"><h3>Je comprends</h3><p>${esc(skill.example1)}</p><p>${esc(skill.example2)}</p></section>`;
    }
    const {visual,question,caption,method,check,practice,foundation,teaching,second}=l;
    if(!teaching||!second)throw Error('Cours incomplet : '+skill.code);
    const figure=(v,q,c)=>v?`<figure tabindex="0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 ${v.height}" role="img" aria-label="${esc(q+' — '+c)}">${v.body}</svg><figcaption>${esc(c)}</figcaption></figure>`:'';
    const example=(n,q,v,c,m,k)=>`<section class="worked-example" data-example="${n}">
      <h4>Exemple ${n} · ${esc(q)}</h4>
      ${figure(v,q,c)}
      <p class="worked-calculation"><strong>Je calcule</strong> · ${esc(m)}</p>
      <p class="worked-check"><strong>Je vérifie</strong> · ${esc(k)}</p>
    </section>`;
    return `<section class="illustrated" data-model="${skill.code}">
      <section class="method-explanation">
        <h3>Je comprends la méthode</h3>
        ${foundation?`<p class="recall"><strong>Je me rappelle</strong> · ${esc(foundation)}</p>`:''}
        <h4>${esc(teaching.name)}</h4>
        <p>${esc(teaching.explanation)}</p>
        <ol class="method-steps">${teaching.instructions.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
      </section>
      <div class="worked-examples">
        ${example(1,question,visual,caption,method,check)}
        ${example(2,second.question,second.visual,second.caption,second.method,second.check)}
      </div>
      <p class="try-it"><strong>À toi</strong> · ${esc(practice)}</p>
    </section>`;
  }
  // Les archives conservent leur texte quand le catalogue historique est chargé seul.
  for(const skill of E.catalog.skills){
    const lesson=lessons.get(skill.code);
    if(!lesson)continue;
    skill.example1=lesson.question+' — '+lesson.method;
    skill.example2=lesson.second.question+' — '+lesson.second.method;
    skill.visual=lesson.question;
    skill.method2=lesson.teaching.name;
    skill.manipulation=lesson.caption+' '+lesson.practice;
  }
  g.MentalTheory={render,lessons};
})(globalThis);
