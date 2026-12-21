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
    const names=['milliers','centaines','dizaines','unités','dixièmes','centièmes'];
    const digits=n=>{const [a,b='']=n.split(',');return (a.padStart(4)+b.padEnd(2)).split('');};
    return drawing(154,names.map((name,i)=>{
      const x=10+i*90;
      return label(x+45,23,name,15)+[before,after].map((n,j)=>rect(x,34+52*j,90,52,j?mint:sky)+label(x+45,69+j*52,digits(n)[i],25)).join('');
    }).join('')+repeat(2,j=>dot(370,71+j*52,11,'white')+label(370,75+j*52,',',28)));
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
      `Je déplace chaque chiffre de ${n===10?'un rang':'deux rangs'} vers la ${mult?'gauche':'droite'}. Je complète les rangs vides nécessaires avec des zéros. J’obtiens ${b}.`,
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
  const base='100 % désigne le tout. Ici, le prix de départ est 80 CHF.';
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

  function render(skill) {
    const l=lessons.get(skill.code);
    if(!l){
      if(E.catalog.archivedSkills)throw Error('Cours absent : '+skill.code);
      return `<section class="learn"><h3>Je comprends</h3><p>${esc(skill.example1)}</p><p>${esc(skill.example2)}</p></section>`;
    }
    const {visual,question,caption,method,check,practice,foundation}=l;
    return `<section class="illustrated" data-model="${skill.code}">
${foundation?`<p class="recall"><strong>Je me rappelle</strong> · ${esc(foundation)}</p>`:''}
      <h3>${esc(question)}</h3>
      <figure tabindex="0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 ${visual.height}" role="img" aria-label="${esc(question+' — '+caption)}">${visual.body}</svg><figcaption>${esc(caption)}</figcaption></figure>
      <p><strong>Je calcule</strong> · ${esc(method)}</p>
      <p><strong>Je vérifie</strong> · ${esc(check)}</p>
      <p class="try-it"><strong>À toi</strong> · ${esc(practice)}</p>
    </section>`;
  }
  // Les archives conservent leur texte quand le catalogue historique est chargé seul.
  for(const skill of E.catalog.skills){
    const lesson=lessons.get(skill.code);
    if(!lesson)continue;
    skill.example1=lesson.question+' — '+lesson.method;
    skill.example2=lesson.check;
    skill.visual=lesson.question;
    skill.method2='Vérifier sur le même exemple';
    skill.manipulation=lesson.caption+' '+lesson.practice;
  }
  g.MentalTheory={render,lessons};
})(globalThis);
