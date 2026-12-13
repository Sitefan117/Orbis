(function (g) {
 'use strict';
 function start(){
  let elapsed=0, activeAt=document.hidden?null:performance.now();
  let questionTime=0, ready=false, finished=false, report, acknowledge, timer, cleanup;
  const frame=location.protocol==='http:'||location.protocol==='https:'?document.createElement('iframe'):null;
  const clock=()=>elapsed+(activeAt===null?0:performance.now()-activeAt);
  function visibility(){
   elapsed=clock();
   activeAt=document.hidden?null:performance.now();
  }
  document.addEventListener('visibilitychange',visibility);
  function deliver(){
   if(ready&&report)frame.contentWindow.postMessage({type:'orbis-mental-math-submit',report},location.origin);
  }
  function receive(event){
   if(event.origin!==location.origin||event.source!==frame.contentWindow||event.data?.type!=='orbis-mental-math')return;
   if(event.data.kind==='ready'){ready=true;deliver();}
   if(event.data.kind==='done'&&report&&typeof event.data.message==='string'){
    clearTimeout(timer);acknowledge(event.data.message);dispose();
   }
  }
  function dispose(){
   clearTimeout(timer);clearTimeout(cleanup);
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('message',receive);
   frame?.remove();
  }
  if(frame){
   frame.hidden=true;frame.title='Transmission du bilan Orbis';
   frame.src='../../../../atelier-suivi/';
   window.addEventListener('message',receive);
   document.body.append(frame);
  }
  return {
   beginQuestion(){questionTime=clock();},
   questionSeconds(){return Math.min(86400,Math.max(0,clock()-questionTime)/1000);},
   finish(mode,planned,items,update){
    if(finished)return;
    finished=true;
    const activeDurationMilliseconds=Math.min(86400000,Math.max(0,clock()));
    const durationSeconds=Math.round(activeDurationMilliseconds/1000);
    document.removeEventListener('visibilitychange',visibility);
    if(!items.length){update('Aucune réponse à transmettre.');dispose();return;}
    if(!frame||!g.crypto?.randomUUID){update('Ouvre l’atelier depuis Orbis pour transmettre ton bilan.');dispose();return;}
    report={id:g.crypto.randomUUID(),mode,planned,items,durationSeconds,activeDurationMilliseconds};
    acknowledge=update;
    update('Transmission du bilan en cours…');
    timer=setTimeout(()=>update('La transmission du bilan n’a pas encore été confirmée.'),10000);
    cleanup=setTimeout(dispose,60000);
    deliver();
   },
   dispose(){if(!finished)dispose();}
  };
 }
 g.MentalTracking={start};
})(globalThis);
