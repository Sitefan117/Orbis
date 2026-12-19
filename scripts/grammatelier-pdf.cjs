// node scripts/grammatelier-pdf.cjs /chemin/de/sortie [G101 G501 ...]
// Export hors ligne. L'élève et l'enseignant partagent le même tirage.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {jsPDF}=require('jspdf');
const dir=process.argv[2],codes=process.argv.slice(3);
if(!dir)throw Error('Indique un dossier de sortie.');
const ctx={};
for(const file of ['catalogue','questions','engine']){
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../static/cours/francais/grammatelier',file+'.js'),'utf8'),ctx);
}
const E=ctx.GrammarEngine;
const skills=E.catalog.skills.filter(s=>codes.length?codes.includes(s.code):!s.extra);
if(!skills.length||codes.some(c=>!E.byCode.has(c)))throw Error('Vérifie les codes.');
const pages=skills.map(s=>({s,...E.dossier(s.code)}));
const ink='#20332e',green='#285f4c',blue='#205f89',red='#954134',gray='#52645b',white='#ffffff';
const colors={[green]:'#f0f6ed',[blue]:'#edf5fb',[red]:'#fff1ef',[ink]:'#f5f7f6'};
const clean=t=>String(t).replaceAll('→',' — ').replaceAll('…','...');
function exportBook(key){
  const doc=new jsPDF({unit:'mm',format:'a4',compress:true});
  doc.setProperties({title:key?'Gramm’Atelier - Corrigé':'Gramm’Atelier - Dossier'});
  let page=0;
  function write(text,x,y,width,size=12,bold=false,color=ink,limit=277){
    doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(color);
    const lines=doc.splitTextToSize(clean(text),width);
    const last=y+(lines.length-1)*size*.46;
    if(last>limit+.1)throw Error([page,text,last,limit].join(' / '));
    doc.text(lines,x,y,{lineHeightFactor:1.3});
    return last;
  }
  function box(x,y,w,h,color,bg=white){
    doc.setDrawColor(color).setFillColor(bg).setLineWidth(.38).roundedRect(x,y,w,h,2,2,'FD');
  }
  function line(x,y,x2,y2=y,color='#899993'){
    doc.setLineWidth(.23).setDrawColor(color).line(x,y,x2,y2);
  }
  function start(color,code,label){
    if(page++)doc.addPage();
    doc.setDrawColor(color).setFillColor(colors[color]).setLineWidth(.8).roundedRect(12,13,186,267,3,3,'FD');
    write('ORBIS   /   GRAMM’ATELIER',20,23,83,10,true,color);
    write(code+'    /    '+label,104,23,91,10,true,color);
    line(20,28,190,28,color);
    write(key?'Gramm’Atelier    •    Corrigé enseignant':'Gramm’Atelier    •    Grammaire de la phrase',15,287,150,9,false,gray,290);
    write(String(page),186,287,12,9,true,gray,290);
  }
  const toc=Math.ceil(pages.length/22);
  for(let i=0;i<toc;i++){
    start(ink,'1H–8H','Sommaire');
    write(key?'Corrigé enseignant':'Mon dossier de grammaire',20,43,173,22,true,blue);
    write(key?'Les numéros suivent le dossier élève du même tirage.':'Prénom _________________________     Date ________________',20,56,174,12);
    write(key?'Un point par réponse complète.':'Je comprends      /      Je m’entraîne      /      Je montre ce que je sais',20,68,174,11,true,green);
    pages.slice(i*22,(i+1)*22).forEach(({s},j)=>{
      const y=81+j*9, target=toc+1+(i*22+j)*(key?1:3);
      write(s.code,20,y,18,10,true,green);
      write(s.title,38,y,140,10.8,false,ink,y);
      write(target,182,y,12,10,true,blue);
      doc.link(19,y-5,173,8,{pageNumber:target});
      line(20,y+2.7,190,y+2.7,'#CCD7D2');
    });
  }
  for(const {s,practice,validation} of pages){
    if(key){
      start(ink,s.code,'Corrigé enseignant');
      write(s.title,20,41,170,16,true,blue,51);
      write(s.method1,20,62,170,11,false,ink,74);
      if(practice[0].labels.length===2)write(practice[0].labels.join('   /   '),20,82,170,11,true,green);
      for(const [i,qs] of [practice,validation].entries()){
        const y=i?209:93;
        write(i?'Je montre ce que je sais    / 6':'Je m’entraîne',20,y,170,13,true,i?red:blue);
        qs.forEach((q,j)=>{
          write((j+1)+'.',20,y+10+j*8.6,12,11,true,gray);
          write(E.answerText(q),33,y+10+j*8.6,156,11.5,false,ink,y+11+j*8.6);
        });
      }
      continue;
    }
    start(green,s.code,'Je comprends');
    write(s.title,20,43,170,19,true,green,54);
    write(s.objective,20,65,170,13,false,ink,79);
    [1,2].forEach((k,i)=>{
      const y=86+45*i;
      box(20,y,170,40,green);
      const end=write(k+'.  '+s['method'+k],25,y+9,160,12.5,true,green,y+19);
      write(s['example'+k],25,end+10,160,12.5,false,ink,y+37);
    });
    const pieces=s.parts.split(';'),w=170/pieces.length;
    pieces.forEach((piece,i)=>{
      const [name,value]=piece.split('|'),x=20+w*i;
      box(x,180,w-1,29,green);
      write(name,x+4,188,w-7,9,true,green,193);
      write(value,x+4,201,w-7,11.5,true,ink,207);
    });
    for(let i=1;i<pieces.length;i++)doc.setFillColor(white).setDrawColor(green).circle(19.5+i*w,194,2.6,'FD');
    write('Mon astuce',20,224,170,14,true,green);
    write(s.manipulation,20,234,170,12.5,false,ink,254);
    write('Repère    '+s.grades+'      /      Prérequis    '+s.prerequisite,20,270,170,10,true,gray);
    for(const [i,qs] of [practice,validation].entries()){
      const color=i?red:blue,q=qs[0];
      start(color,s.code,i?'Je montre ce que je sais':'Je m’entraîne');
      write('Prénom _________________________     Date ________________',20,38,170,11);
      write(s.title,20,50,170,15,true,color,58);
      const end=write(q.task,20,65,170,12,true,ink,72);
      if(q.choices.length)write(q.choices.join('   /   '),20,end+7,170,10.5,false,ink,84);
      const pair=q.labels.length===2&&q.kind!=='verb';
      const top=pair?91:86,step=i?28:15;
      if(pair){
        ['Phrase ou groupe',...q.labels].forEach((label,j)=>write(label,[21,103,147][j],87,j?43:80,10.5,true,color));
        [101,145].forEach(x=>line(x,81,x,top+step*qs.length));
      }
      qs.forEach((x,j)=>{
        const y=top+j*step;
        if(pair||['locate','oral'].includes(q.kind))line(20,y,190);
        write((j+1)+'.',20,y+6,10,11,true,color);
        write(x.sentence,30,y+6,pair?69:160,pair?10.5:12,false,ink,y+step-1);
        if(!pair&&!['locate','oral'].includes(q.kind)){
          if(q.kind==='verb')write('Infinitif',30,y+step-2,20,9,false,gray);
          line(q.kind==='verb'?47:30,y+step-2,189,y+step-2,'#778E8E');
        }
      });
      if(i)write('Résultat    ______ / 6',128,272,64,13,true,red);
    }
  }
  return Buffer.from(doc.output('arraybuffer'));
}
const student=exportBook(false),teacher=exportBook(true);
fs.mkdirSync(dir,{recursive:true});
for(const [name,pdf] of [['Eleve',student],['Corrige',teacher]])fs.writeFileSync(path.join(dir,'GrammAtelier_'+name+'.pdf'),pdf);
