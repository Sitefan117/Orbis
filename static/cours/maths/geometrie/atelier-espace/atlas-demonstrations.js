/* Geometry is drawn with exact coordinates; no external asset supplies mathematical data. */
(function(){
'use strict';
const line=(x1,y1,x2,y2,color='#183e58',extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2.5" ${extra}/>`;
const dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="4" fill="#183e58"/>`;
const txt=(x,y,t)=>`<text x="${x}" y="${y}">${t}</text>`;
const poly=(points,fill='#e6edf1',stroke='#183e58')=>`<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>`;
const rect=(x,y,w,h,fill='#e6edf1')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#183e58" stroke-width="2"/>`;
const grid=()=>Array.from({length:8},(_,i)=>line(55+i*25,20,55+i*25,170,'#d3dfdf')).join('')+Array.from({length:7},(_,i)=>line(55,20+i*25,230,20+i*25,'#d3dfdf')).join('');
const demos={
 figures:{title:'Reconnaître un rectangle, même tourné',steps:[
 ['Observe les quatre côtés. Une figure peut être tournée.',poly('120,35 200,75 160,155 80,115')],
 ['Repère les quatre angles droits. Ne te fie pas à l’orientation.',poly('120,35 200,75 160,155 80,115')+['120,35 131,40.5 125.5,51.5 114.5,46','200,75 194.5,86 183.5,80.5 189,69.5','160,155 149,149.5 154.5,138.5 165.5,144','80,115 85.5,104 96.5,109.5 91,120.5'].map(p=>poly(p,'#fff','#207451')).join('')],
 ['Ce rectangle a quatre angles droits. Ici, les quatre côtés ont aussi la même longueur : c’est un carré.',poly('120,35 200,75 160,155 80,115','#e6f3e8','#207451')]
 ]},
 'droites-angles':{title:'Tracer une perpendiculaire avec une équerre',steps:[
 ['Trace la droite d et marque le point A.',line(25,135,295,135)+dot(135,135)+txt(145,155,'A')+txt(280,125,'d')],
 ['Aligne un côté de l’angle droit de l’équerre sur d. Place son sommet sur A.',line(25,135,295,135)+poly('135,135 135,45 225,135','#e8e1b9','#776b33')+dot(135,135)+txt(145,155,'A')],
 ['Trace le long de l’autre côté : les deux droites forment un angle droit.',line(25,135,295,135)+line(135,20,135,170,'#207451')+poly('135,135 135,120 150,120 150,135','none','#207451')+dot(135,135)]
 ]},
 constructions:{title:'Tracer un cercle au compas',steps:[
 ['Marque le centre O et choisis le rayon OA.',dot(145,95)+dot(215,95)+line(145,95,215,95)+txt(133,114,'O')+txt(220,114,'A')],
 ['Place la pointe en O, la mine en A. Conserve cet écartement.',dot(145,95)+dot(215,95)+line(145,95,215,95)+line(145,95,180,20,'#776b33')+line(180,20,215,95,'#776b33')+txt(130,114,'O')+txt(220,114,'A')],
 ['Fais tourner le compas sans déplacer la pointe ni changer son ouverture.',dot(145,95)+line(145,95,215,95)+`<circle cx="145" cy="95" r="70" fill="none" stroke="#207451" stroke-width="3"/>`+txt(130,114,'O')+txt(220,114,'A')]
 ]},
 solides:{title:'Observer les éléments d’un cube',steps:[
 ['Observe un cube : il possède six faces carrées.',poly('80,65 160,65 160,145 80,145')+poly('80,65 120,30 200,30 160,65','#f3e6c8')+poly('160,65 200,30 200,110 160,145','#d2e4ef')],
 ['Une arête est le segment commun à deux faces.',poly('80,65 160,65 160,145 80,145')+poly('80,65 120,30 200,30 160,65','#f3e6c8')+poly('160,65 200,30 200,110 160,145','#d2e4ef')+line(160,65,160,145,'#207451','style="stroke-width:5"')],
 ['Un sommet est un point où se rencontrent des arêtes. Un cube possède 8 sommets et 12 arêtes.',poly('80,65 160,65 160,145 80,145')+poly('80,65 120,30 200,30 160,65','#f3e6c8')+poly('160,65 200,30 200,110 160,145','#d2e4ef')+dot(160,65)+txt(168,59,'sommet')]
 ]},
 representations:{title:'Préparer le développement d’un cube',steps:[
 ['Pars de quatre carrés identiques alignés.',[0,1,2,3].map(i=>rect(70+i*40,73,40,40)).join('')],
 ['Ajoute un carré au-dessus et un au-dessous du deuxième carré.',[0,1,2,3].map(i=>rect(70+i*40,73,40,40)).join('')+rect(110,33,40,40,'#e8f2e8')+rect(110,113,40,40,'#e8f2e8')],
 ['Découpe le contour puis plie le long des arêtes communes : ce patron forme un cube. Vérifie avec du papier.',[0,1,2,3].map(i=>rect(70+i*40,73,40,40)).join('')+rect(110,33,40,40,'#e8f2e8')+rect(110,113,40,40,'#e8f2e8')+[110,150,190].map(x=>line(x,73,x,113,'#207451','stroke-dasharray="5 3"')).join('')+line(110,73,150,73,'#207451','stroke-dasharray="5 3"')+line(110,113,150,113,'#207451','stroke-dasharray="5 3"')]
 ]},
 transformations:{title:'Construire le symétrique d’un triangle',steps:[
 ['Repère l’axe vertical et les trois sommets du triangle.',line(155,15,155,175,'#776b33','stroke-dasharray="6 4"')+poly('80,45 45,130 110,130')],
 ['Reporte chaque sommet à la même distance de l’autre côté de l’axe, perpendiculairement à celui-ci.',line(155,15,155,175,'#776b33','stroke-dasharray="6 4"')+poly('80,45 45,130 110,130')+[[80,45],[45,130],[110,130]].map(([x,y])=>line(x,y,310-x,y,'#597c83','stroke-dasharray="4 4"')+dot(310-x,y)).join('')],
 ['Relie les sommets images : le triangle est retourné, sans changement de taille.',line(155,15,155,175,'#776b33','stroke-dasharray="6 4"')+poly('80,45 45,130 110,130')+poly('230,45 265,130 200,130','#e6f3e8','#207451')]
 ]},
 reperage:{title:'Lire les coordonnées d’un point',steps:[
 ['Repère l’origine O, en bas à gauche.',grid()+line(55,170,240,170)+line(55,170,55,10)+txt(36,184,'O')],
 ['Avance de 3 unités vers la droite, sur l’axe horizontal.',grid()+line(55,170,240,170)+line(55,170,55,10)+line(55,170,130,170,'#207451')+txt(90,185,'3')],
 ['Monte de 2 unités. Le point atteint a pour coordonnées (3 ; 2).',grid()+line(55,170,240,170)+line(55,170,55,10)+line(55,170,130,170,'#207451')+line(130,170,130,120,'#207451')+dot(130,120)+txt(142,112,'(3 ; 2)')]
 ]},
 defis:{title:'Composer un carré avec deux triangles',steps:[
 ['Observe deux triangles rectangles isocèles identiques.',poly('50,45 130,45 50,125')+poly('185,45 265,45 265,125','#e8f2e8')],
 ['Oriente-les pour faire coïncider les deux côtés les plus longs.',poly('95,45 175,45 95,125')+poly('175,45 175,125 95,125','#e8f2e8')],
 ['Vérifie : les quatre côtés extérieurs ont la même longueur et les quatre angles sont droits.',poly('95,45 175,45 95,125')+poly('175,45 175,125 95,125','#e8f2e8')+rect(95,45,80,80,'none')]
 ]}
};
let timer=null, refresh=null;
function stop(){if(timer!==null){clearInterval(timer);timer=null;}if(refresh)refresh();}
function mount(host,id){
 stop();refresh=null;host.replaceChildren();const d=demos[id];if(!d)return;
 const wrap=document.createElement('section');wrap.className='atlas-demo';
 const title=document.createElement('h3');title.textContent=d.title;wrap.append(title);
 const screen=document.createElement('div');screen.className='demo-screen';screen.innerHTML='<svg viewBox="0 0 310 190" role="img"></svg><p class="demo-caption" role="status"></p><div class="demo-controls"><button type="button" data-action="prev">Précédent</button><button type="button" data-action="next">Suivant</button><button type="button" data-action="play">Animer</button><button type="button" data-action="replay">Rejouer</button></div>';wrap.append(screen);
 const svg=screen.querySelector('svg'),caption=screen.querySelector('.demo-caption'),prev=screen.querySelector('[data-action="prev"]'),next=screen.querySelector('[data-action="next"]'),play=screen.querySelector('[data-action="play"]'),replay=screen.querySelector('[data-action="replay"]');
 let i=0;
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 if(reduced()){play.hidden=true;replay.textContent='Recommencer';}
 function draw(){const [description,shape]=d.steps[i];svg.innerHTML=shape;svg.setAttribute('aria-label',description);caption.textContent='Étape '+(i+1)+' / '+d.steps.length+' — '+description;prev.disabled=i===0;next.disabled=i===d.steps.length-1;play.textContent=timer!==null?'Pause':'Animer';}
 function pause(){stop();draw();}
 function start(){if(reduced()){i=(i+1)%d.steps.length;draw();return;}if(i===d.steps.length-1)i=0;timer=setInterval(()=>{i++;if(i>=d.steps.length-1){i=d.steps.length-1;stop();}draw();},2300);draw();}
 prev.addEventListener('click',()=>{stop();i=Math.max(0,i-1);draw();});next.addEventListener('click',()=>{stop();i=Math.min(d.steps.length-1,i+1);draw();});play.addEventListener('click',()=>timer!==null?pause():start());replay.addEventListener('click',()=>{stop();i=0;if(reduced())draw();else start();});
 const print=document.createElement('div');print.className='demo-print';const list=document.createElement('ol');
 for(const [description,shape] of d.steps){const li=document.createElement('li'),staticSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');staticSvg.setAttribute('viewBox','0 0 310 190');staticSvg.setAttribute('aria-hidden','true');staticSvg.innerHTML=shape;li.append(staticSvg,document.createTextNode(description));list.append(li);}
 print.append(list);wrap.append(print);host.append(wrap);refresh=draw;draw();
}
window.AtlasDemonstrations={mount,stop,demos};
})();
