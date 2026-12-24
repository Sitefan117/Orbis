'use strict';
document.querySelector('#print').addEventListener('click',()=>window.print());
document.querySelectorAll('[data-diagram]').forEach(container=>{
 const d=window.EspaceDiagrams[container.dataset.diagram];if(!d)return;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 420 155');svg.setAttribute('role','img');svg.setAttribute('aria-label',d.label);svg.innerHTML=d.svg;container.append(svg);
});

const sheets=[...document.querySelectorAll('.memo-sheet')];
function clearSelection(){for(const sheet of sheets){delete sheet.dataset.printHidden;delete sheet.dataset.printSelected;}}
document.querySelector('#print-theme').addEventListener('click',()=>{
 const selected=document.querySelector('#memo-print-theme').value;
 if(!selected)return;
 for(const sheet of sheets){sheet.dataset.printHidden=String(sheet.id!==selected);if(sheet.id===selected)sheet.dataset.printSelected='true';}
 window.print();
});
window.addEventListener('afterprint',clearSelection);
