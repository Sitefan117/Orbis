<script lang="ts">
  import {trips,accepts} from './journal';
  import Whale from './Whale.svelte';
  import { exposure, rescueDuration, rescuePose } from './rescue';
  import { onMount } from 'svelte';
  import { base } from '$app/paths';
  import { catalogReturnHref } from '$lib/orbis/navigation';
  import { getStudentName } from '$lib/orbis/identity/local-student';
  import { createGameProgressService } from '$lib/orbis/persistence/game-services';
  import { recordGameActivity } from '$lib/orbis/tracking/client';
  import type { ResponseDetail } from '$lib/orbis/results/contract';
  import ObjectIcon from './CargoIcon.svelte';
  import EquationSide from './EquationSide.svelte';
  import SituationPicture from './SituationPicture.svelte';
  import{algebraNotation}from './notation';
  import{automaticObjects,nextObjectStreak,OBJECT_FADE_STREAK}from './object-support';
  import {equationChoicePads,separateEquationChoices,isEquationOperator,type EquationOperator} from './equation-choices';
  import{equationWork,operationLabel}from './equation-work';
  import Noireau from './Noireau.svelte';
  import {practiceGoal,practiceReady,successRate,testLength,testPassed,RATE_WINDOW} from './progression';
  import {generateMission,missionKey} from './generator';
  import {praiseFor,errorTip,type CoachPose} from './coach';
  import {lessonMission,LESSON_STEPS,voyageScene} from './lessons';
  import {approachPad}from './pad-motion';
  import { padActions, visiblePads, padCenters, landedPad, type PadAction } from './jump-controls';
  import { stages, mission, transform, equationText, term, numberText, isCorrect, solved, normalizeMissionNotation, ActiveClock, MAX_ATTEMPTS, correctionSteps, type Equation, type Phase, type Mission } from './curriculum';

  let bookmarks:Record<number,Save>={};
  let calculation=false, draft='';
  type Save = { bookmarks?:Record<number,Save>; calc?:{operation:typeof operation;operand:number;draft:string}; objectStreak?:number; objectSupport?:boolean|null; selectedOperator?:EquationOperator|null; question?:Mission; generatorSeed?:number; recentKeys?:string[]; practiceHistory?:boolean[]; practiceSuccesses?:number; practiceCompleted?:number; testHistory?:boolean[]; testFinished?:boolean; praise?:string; lessonStep?:number; revealed?:boolean; padPage?:number; stage:number; phase:Phase; round:number; done:number[]; phaseWins:number; pieces:string[]; amount:number; equation:Equation|null; steps:string[]; attempts:ResponseDetail[]; hints:number; resource:number; session:string; position:number; success:boolean; published:number; totalSeconds:number };
  let question:Mission|null=null,generatorSeed=0,recentKeys:string[]=[],practiceHistory:boolean[]=[],practiceSuccesses=0,practiceCompleted=0,testHistory:boolean[]=[],testFinished=false;
  let stage=0, phase:Phase='guide', round=0, done:number[]=[], phaseWins=0;
  let pieces:string[]=[], amount=0, equation:Equation|null=null, steps:string[]=[], attempts:ResponseDetail[]=[], hints=0, resource=3;
  let session='', student='', position=20, jump=0, velocity=0, direction=1, moving=false, success=false, published=0, totalSeconds=0;
  let ready=false, map=false, showHint=false, showDemo=false, notice='', saveStatus='', showLog=false;
  let lastPraise='',coachPose:CoachPose='explain';
  let lessonStep=0,travel='',travelTimer:ReturnType<typeof setTimeout>;
  let revealed=false;
  let winching=false, padPage=0, jumpConsumed=false;
  let selectedOperator:EquationOperator|null=null;
  let objectStreak=0,objectSupport:boolean|null=null;
  let autoPad:number|null=null,autoSignature='',autoJumpStarted=false;
  let reaction:'thumb'|'slip'|null=null,reactionTimer:ReturnType<typeof setTimeout>;
  const touchPointers=new Map<number,string>();
  let demonstration=0,  optionalTimer=false, elapsed=0, reduced=false;
  let operation:'add'|'x'|'divide'|'multiply'='add', operand=-1;
  let clock:ActiveClock, raf=0, clockInterval:ReturnType<typeof setInterval>;
  let service:ReturnType<typeof createGameProgressService<Save>>;

  const keys=new Set<string>();
  $: demonstrationKind=mission(stage,'practice',0).kind;
  $: current=normalizeMissionNotation(phase==='guide'?lessonMission(stage,lessonStep,round):(question??mission(stage,phase,round)));
  $: defaultObjects=automaticObjects(phase,objectStreak);
  $: objectsVisible=revealed||(objectSupport??defaultObjects);
  $: pending=Boolean(success||revealed)&&!testFinished;
  $: trainingHistory=pending&&phase==='practice'?[...practiceHistory,success].slice(-RATE_WINDOW):practiceHistory;
  $: trainingWins=practiceSuccesses+Number(pending&&phase==='practice'&&success);
  $: trainingRate=Math.round(successRate(trainingHistory)*100);
  $: examHistory=pending&&phase==='solo'?[...testHistory,success&&hints===0]:testHistory;
  $: examPassed=testPassed(examHistory,stage);
  $: examWins=examHistory.filter(Boolean).length;
  $: examGoal=Math.floor(testLength(stage)*.8)+1;
  $: sceneName=phase==='solo'?(examPassed?'harbor':voyageScene('solo',Math.min(examWins,examGoal-.1),examGoal,false)):phase==='guide'?'harbor':'coast';
  $: voyageProgress=phase==='solo'?(examPassed?1:Math.min(.95,examWins/examGoal)):0;
  $: splitChoices=current.kind==='balance'&&separateEquationChoices(phase,practiceSuccesses);
  $: actions=calculation?[]:splitChoices&&equation?equationChoicePads(equation,selectedOperator):padActions(current,equation);
  $: workLines=equationWork(steps);
  $: pads=visiblePads(actions,padPage);
  $: centers=padCenters(pads.length);
  $: padSignature=`${current.id}:${padPage}:${JSON.stringify(pads)}`;
  $: bookHref=base+'/cours/maths/algebre/cours-algebre-sequences-0-a-4.html?eleve='+encodeURIComponent(student)+'#sequence'+stage;
  $: link=base+'/maree-x?eleve='+encodeURIComponent(student)+'&zone='+stage;
  $: jumpInstruction=calculation?'Calcule le membre de droite.':current.kind==='concept'?'Choisis ta réponse.':current.kind==='compare'?'Choisis le bon signe.':current.kind==='number'?'Choisis le total correct.':current.kind==='build'?'Construis ton expression.':equation&&solved(equation)?'Vérifie ta solution.':splitChoices?(selectedOperator?'Choisis la quantité à utiliser.':'Choisis le signe de l’opération.'):'Choisis tes opérations.';
  $: phaseLabel=phase==='guide'?'Avec le guide':phase==='practice'?'À toi de manœuvrer':'En autonomie';
  $: response=current.kind==='balance' && equation ? equationText(equation) : current.kind==='number' ? String(amount) : pieces.join(' ');
  $: required=phase==='guide'?LESSON_STEPS:phase==='practice'?practiceGoal(stage):testLength(stage);
  $: hintText=calculation?'Applique le geste choisi au nombre situé à droite du signe égal.':current.kind==='balance' && equation ? Math.abs(equation.c)>1e-8 ? 'Retire d’abord les x du côté droit, avec le même geste à gauche.' : Math.abs(equation.b)>1e-8 ? 'Quel nombre ajouté aux deux côtés annulerait l’ajout près de x ?' : 'Le coefficient multiplie x. Quelle opération permet de retrouver un seul x ?' : current.hint;

  function state():Save { return {calc:calculation?{operation,operand,draft}:undefined,objectStreak,objectSupport,selectedOperator,question:question??undefined,generatorSeed,recentKeys,practiceHistory,practiceSuccesses,practiceCompleted,testHistory,testFinished,praise:lastPraise,lessonStep,revealed,padPage,stage,phase,round,done,phaseWins,pieces,amount,equation,steps,attempts,hints,resource,session,position,success,published,totalSeconds}; }
  let previousSave="";
  function save() {
    if(!ready)return;
    const snapshot={...state(),bookmarks};
    const signature=JSON.stringify(snapshot);
    if(signature===previousSave)return;
    previousSave=signature;
    void service.saveProgress(snapshot,1,{label:`${stages[stage][0]} · ${phaseLabel}`,completed:done.length,total:16}).then(result=>{
      if(!result.ok)previousSave='';
      saveStatus=result.ok?'Sauvegardé sur cet appareil':'Sauvegarde impossible sur cet appareil';
    });
  }
  function flush() {
    if(!ready || attempts.length<=published)return;
    const details=attempts.slice(published);
    // Queue synchronously before the first network await. Includes failed, abandoned questions.
    const pending=recordGameActivity({studentName:student,gameId:'maree_x',activityId:`${stages[stage][0]} · ${phaseLabel}`,skillId:`algebra-stage-${stage}`,correctCount:success?1:0,questionCount:1,errorCount:details.filter(d=>!d.correct).length,hintsUsed:hints,durationSeconds:Math.round(details.reduce((s,d)=>s+(d.attemptDurationSeconds??0),0)),responseDetails:details,sessionId:session,metadata:{stage,phase,questionId:current.id,roomValidated:done.includes(stage)||(phase==='solo'&&examPassed),operations:steps,correctionViewed:revealed,practiceSuccesses:trainingWins,practiceRate:trainingRate,testIndex:testHistory.length}});
    published=attempts.length; save();
    void pending.then(result=>{ if(result.ok && result.synced)saveStatus='Bilan synchronisé avec Orbis'; else if(!result.ok)saveStatus='Bilan à conserver sur cet appareil'; });
  }
  function fresh() {
    cancelAuto();clearTimeout(reactionTimer);reaction=null;
    calculation=false;draft='';objectSupport=null;selectedOperator=null;padPage=0;jump=0;velocity=0;jumpConsumed=false;keys.clear();pieces=[];amount=0;
    if(phase==='guide')question=null;
    else {const generated=generateMission(stage,phase,round,generatorSeed,recentKeys);question=generated.question;round=generated.serial;recentKeys=[...recentKeys,generated.key].slice(-20);}
    const nextMission=phase==='guide'?lessonMission(stage,lessonStep,round):question!;
    equation=nextMission.equation?{...nextMission.equation}:null;steps=[];attempts=[];hints=0;showHint=false;showDemo=false;success=false;revealed=false;published=0;totalSeconds=0;notice='';
    clock=new ActiveClock(performance.now());session=crypto.randomUUID();elapsed=0;save();
  }
  function restore(s:Save){
    calculation=!!s.calc;draft=s.calc?.draft??'';
    if(s.calc){operand=s.calc.operand;operation=s.calc.operation}
          generatorSeed=Number.isInteger(s.generatorSeed)?s.generatorSeed!:(crypto.getRandomValues(new Uint32Array(1))[0]);recentKeys=s.recentKeys??[];practiceHistory=s.practiceHistory??[];practiceSuccesses=s.practiceSuccesses??0;practiceCompleted=s.practiceCompleted??0;testHistory=s.testHistory??(s.phase==='solo'?Array.from({length:Math.min(testLength(s.stage),s.phaseWins||0)},()=>true):[]);testFinished=Boolean(s.testFinished)||(s.testHistory===undefined&&s.phase==='solo'&&(s.phaseWins||0)>=testLength(s.stage)&&(s.done||[]).includes(s.stage));question=s.question??(s.phase==='guide'?null:mission(s.stage,s.phase,s.round));if(question&&!recentKeys.includes(missionKey(question)))recentKeys=[...recentKeys,missionKey(question)].slice(-20);const legacyGuide=s.phase==='guide'&&s.lessonStep===undefined;lessonStep=Math.min(2,Math.max(0,s.lessonStep??0));padPage=Number.isInteger(s.padPage)&&s.padPage!>=0?s.padPage!:0;stage=s.stage;phase=s.phase;objectStreak=Math.min(OBJECT_FADE_STREAK,Math.max(0,s.objectStreak??0));objectSupport=typeof s.objectSupport==='boolean'?s.objectSupport:null;selectedOperator=isEquationOperator(s.selectedOperator)?s.selectedOperator:null;round=s.round;done=(s.done||[]).filter(n=>Number.isInteger(n)&&n>=0&&n<16);phaseWins=s.phaseWins||0;pieces=algebraNotation((s.pieces||[]).join(' ')).split(' ').filter(t=>t&&t!=='·');amount=s.amount||0;equation=s.equation;steps=s.steps||[];attempts=s.attempts||[];hints=s.hints||0;resource=s.resource??3;session=s.session;position=s.position||20;success=Boolean(s.success);published=s.published||0;totalSeconds=s.totalSeconds||0;revealed=!success&&(Boolean(s.revealed)||attempts.length>=MAX_ATTEMPTS);lastPraise=s.praise||'Bien joué !';coachPose=success?'praise':revealed?'explain':'think';if(success)notice=lastPraise;else if(revealed)notice='Regardons le corrigé ensemble.';
    return legacyGuide;
  }
  function goStage(value:number,restart=false) {
    if(session&&stage!==value)bookmarks={...bookmarks,[stage]:state()};
    if(!restart&&session&&(stage===value||bookmarks[value])){
      if(stage!==value){
        const completed=done;
        clearTimeout(reactionTimer);reaction=null;cancelAuto();keys.clear();touchPointers.clear();
        jump=0;velocity=0;notice='';showHint=false;showDemo=false;
        const old=restore(bookmarks[value]);done=completed;delete bookmarks[value];
        clock=new ActiveClock(performance.now());if(old)fresh();
      }
      map=false;showLog=false;travel='';save();return;
    }
    flush();objectStreak=0;stage=value;phase='guide';lessonStep=0;round=0;phaseWins=0;
    practiceHistory=[];practiceSuccesses=0;practiceCompleted=0;testHistory=[];testFinished=false;
    clearTimeout(travelTimer);travel='';map=false;fresh();requestAnimationFrame(()=>window.scrollTo({top:0,behavior:reduced?'auto':'smooth'}));
  }
  function sail(message:string) {
    clearTimeout(travelTimer);cancelAuto();keys.clear();travel=message;
    travelTimer=setTimeout(()=>travel='',reduced?500:2200);
  }
  function next() {
    if((!success&&!revealed)||testFinished)return;flush();
    const previousPhase=phase;
    if(phase==='guide'){
      if(success){lessonStep++;phaseWins=lessonStep;}
      if(lessonStep>=LESSON_STEPS){phase='practice';lessonStep=0;phaseWins=0;}
    }else if(phase==='practice'){
      objectStreak=nextObjectStreak(objectStreak,success,attempts.length,hints);practiceCompleted++;practiceSuccesses+=Number(success);practiceHistory=[...practiceHistory,success].slice(-RATE_WINDOW);
      if(practiceReady(stage,practiceSuccesses,practiceHistory)){phase='solo';phaseWins=0;testHistory=[];}
    }else{
      testHistory=[...testHistory,success&&hints===0];phaseWins=testHistory.filter(Boolean).length;
      if(testHistory.length>=testLength(stage)){
        testFinished=true;keys.clear();moving=false;
        if(testPassed(testHistory,stage)){
          if(!done.includes(stage))done=[...done,stage];resource=3;lastPraise=praiseFor(lastPraise);coachPose='clap';notice=lastPraise+' Le phare est rejoint.';
          sail('Le phare est rejoint. Bienvenue au port !');
        }else{coachPose='think';notice='Le test est terminé. On peut revoir un geste ou refaire un test.';}
        save();return;
      }
    }
    round++;fresh();
    if(previousPhase!==phase)sail(phase==='practice'?'On quitte le port. En route vers les exercices !':'Cap au large. Retrouve le phare dans le brouillard.');
  }
  function retryTest() {testHistory=[];testFinished=false;phaseWins=0;round++;clearTimeout(travelTimer);travel='';fresh();}
  function cancelAuto() {if(autoJumpStarted)jumpConsumed=true;autoPad=null;autoSignature='';autoJumpStarted=false;}
  function queuePad(index:number) {
    if(!ready||map||showDemo||showLog||travel||testFinished||success||revealed||reaction||jump>0||!pads[index])return;
    if(autoPad===index&&autoSignature===padSignature)return;
    cancelAuto();keys.clear();touchPointers.clear();autoPad=index;autoSignature=padSignature;
  }
  let slipStart=0, shot=0;
  $: rescue=reaction==='slip'&&!reduced ? rescuePose(shot,position) : null;
  $: spray=shot-9;

  function react(effect:'thumb'|'slip') {
    cancelAuto();clearTimeout(reactionTimer);keys.clear();touchPointers.clear();jump=0;velocity=0;moving=false;winching=false;reaction=effect;
    if(effect==='slip'){shot=0;slipStart=performance.now();}
    reactionTimer=setTimeout(()=>reaction=null,effect==='slip'?(reduced?450:rescueDuration):950);
  }
  function startJump() {
    if(calculation)return;
    if(!ready||map||showDemo||showLog||travel||testFinished||success||revealed||reaction||jump>0)return;
    velocity=reduced?140:390;jumpConsumed=false;
  }
  function activatePad(action:PadAction) {
    if(success||revealed||travel||testFinished||reaction)return;
    if(action.kind==='page'){padPage++;save();return;}
    if(action.kind==='answer'){
      if(current.kind==='number')amount=Number(action.value);else pieces=[action.value!];
      validate();return;
    }
    if(action.kind==='piece'){pieces=[...pieces,action.value!];notice='';}
    if(action.kind==='erase')erasePiece();
    if(action.kind==='operator'&&isEquationOperator(action.value)){selectedOperator=action.value;padPage=0;notice='';}
    if(action.kind==='back'){selectedOperator=null;padPage=0;notice='';}
    if(action.kind==='operation'||action.kind==='operand'){operation=action.op!;operand=action.quantity!;apply();}
    if(action.kind==='reset')resetBoard();
    if(action.kind==='verify')validate();
    save();
  }
  function touchStart(event:PointerEvent,key:string) {
    event.preventDefault();(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    cancelAuto();touchPointers.set(event.pointerId,key);if(key==='jump')startJump();else keys.add(key);
  }
  function touchEnd(event:PointerEvent) {
    const key=touchPointers.get(event.pointerId);touchPointers.delete(event.pointerId);
    if(key&&!Array.from(touchPointers.values()).includes(key))keys.delete(key);
    save();
  }
  function validate(wrongStep?:string) {
    if(success||revealed||reaction||attempts.length>=MAX_ATTEMPTS)return;
    if(!wrongStep&&splitChoices&&selectedOperator){notice='Choisis un nombre, ou reviens aux signes.';return;}
    const answer=wrongStep??(current.kind==='balance'&&equation ? equationText(equation) : current.kind==='number'?String(amount):pieces.join(' '));
    const correct=!wrongStep&&isCorrect(current,answer,equation??undefined);
    const seconds=clock.take(performance.now());totalSeconds+=seconds;
    attempts=[...attempts,{questionIndex:0,questionId:current.id,skillId:`algebra-stage-${stage}`,category:phaseLabel,prompt:[...current.lines,current.meaning,current.display??'',current.instruction].filter(Boolean).join('\n'),response:answer||'(aucune cargaison)',expected:current.expected,correct,attempts:attempts.length+1,hintsUsed:hints,attemptDurationSeconds:Number(seconds.toFixed(3)),durationSeconds:Number(seconds.toFixed(3))}];
    if(correct){success=true;react('thumb');lastPraise=praiseFor(lastPraise);coachPose=Math.random()<.5?'praise':'clap';notice=phase==='solo'&&hints>0?lastPraise+' Réussi avec aide.':lastPraise;flush();}
    else{react('slip');resource=Math.max(0,resource-1);coachPose='think';notice=wrongStep?'Recalcule le membre de droite avec le signe choisi.':'Pas encore. '+(current.kind==='concept'?current.hint:errorTip(stage));if(resource===0)resource=3;}
    if(!correct&&attempts.length>=MAX_ATTEMPTS){
      calculation=false;revealed=true;hints++;keys.clear();moving=false;
      coachPose='explain';notice='Regardons le corrigé ensemble.';
    }
    flush();save();
  }
  function checkCalculation(){
    if(!equation||!calculation||reaction||!draft.trim())return;
    const result=transform(equation,operation,operand);
    if(!accepts({label:'',rule:'number',value:numberText(result.d)},draft)){
      validate(equationText(equation)+' ; '+operationLabel(operation,operand)+' → à droite : '+draft);
      return;
    }
    calculation=false;draft='';apply(true);
  }
  function apply(confirmed=false) {
    if(!equation||success||revealed)return;
    if(!Number.isFinite(operand)||operand===0){notice='Utilise un nombre non nul pour une multiplication ou un partage.';return;}
    const old=equationText(equation);const e=transform(equation,operation,operand);
    if(Object.values(e).some(v=>!Number.isFinite(v)||Math.abs(v)>9999)){notice='Ce réglage est trop grand. Reviens à une opération simple.';return;}
    if(!confirmed&&(phase==='solo'||practiceSuccesses>=4)&&e.c===0&&operation!=='x'&&Number.isInteger(e.d)){
      calculation=true;draft='';notice='';padPage=0;save();requestAnimationFrame(()=>document.querySelector<HTMLInputElement>('.calculate input')?.focus());return;
    }
    selectedOperator=null;equation=e;winching=true;setTimeout(()=>winching=false,900);const label=operationLabel(operation,operand);
    steps=[...steps,`${old} → ${equationText(equation)} (${label} des deux côtés)`];
    padPage=0;notice=Math.abs(e.a-1)<1e-8&&Math.abs(e.b)<1e-8&&Math.abs(e.c)<1e-8?'x est seul. Tu peux vérifier.':'L’égalité est conservée. Continue pour isoler x.';save();
  }
  function toggleObjects() {const opening=!objectsVisible;objectSupport=opening;if(opening&&!defaultObjects&&!success&&!revealed)hints++;save();}
  function hint() { if(success||revealed)return;showHint=!showHint;if(showHint){hints++;save();} }
  function demo() {showDemo=!showDemo;if(showDemo){hints++;demonstration=0;save();}}
  function erasePiece() {
    if(success||revealed||!pieces.length)return;
    pieces=pieces.slice(0,-1);notice='Pièce effacée.';save();
  }
  function confirmAnswer() {
    if(!ready||map||showDemo||showLog||travel||testFinished||autoPad!==null||reaction==='slip')return;
    if(success||revealed){next();return;}
    if(calculation){checkCalculation();return;}
    if(current.kind!=='build'&&current.kind!=='balance')return;
    if(current.kind==='build'&&!pieces.length){notice='Construis ton expression en sautant sur les pièces.';return;}
    if(jump>0){notice='Attends de retomber avant de vérifier.';return;}
    validate();
  }
  function keydown(event:KeyboardEvent) {
    if((event.target as HTMLElement)?.closest('input,select,textarea,[contenteditable]'))return;
    if(event.defaultPrevented)return;
    if(event.key==='Escape'&&!calculation&&splitChoices&&selectedOperator&&!map&&!showDemo&&!showLog){event.preventDefault();selectedOperator=null;padPage=0;notice='';save();return;}
    if(ready&&!map&&!showDemo&&!showLog&&!testFinished){
      const target=event.target as HTMLElement;
      const menu=target.closest('button,a')&&!target.closest('.touch-controls,.edit-controls,.feedback')&&!((success||revealed)&&target.closest('.answer-pad'));
      if(event.key==='Enter'&&!menu){event.preventDefault();if(!event.repeat)confirmAnswer();return;}
      if((event.key==='Backspace'||event.key==='Delete')&&current.kind==='build'&&!menu){event.preventDefault();if(!event.repeat)erasePiece();return;}
    }
    if(event.key===' '&&(event.target as HTMLElement)?.closest('button,a'))return;
    if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(event.key))event.preventDefault();
    if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(event.key))cancelAuto();
    keys.add(event.key);
    if((event.key===' '||event.key==='ArrowUp')&&!event.repeat)startJump();
  }
  function pause() {if(!clock)return;clock.visible(!document.hidden&&!map&&!showDemo&&!showLog&&!travel&&!testFinished&&!success&&!revealed&&!reaction,performance.now());if(document.hidden){cancelAuto();keys.clear();save();}}
  function leave() {flush();save();}
  function resetBoard() {if(success||revealed||reaction)return;cancelAuto();calculation=false;draft='';selectedOperator=null;const before=equation?equationText(equation):'';equation=current.equation?{...current.equation}:null;if(equation)steps=[...steps,`${before} → ${equationText(equation)} (Retour à l’équation de départ)`];else steps=[];pieces=[];amount=0;padPage=0;save();}
  onMount(()=>{
    student=getStudentName();service=createGameProgressService<Save>(student,'maree_x');reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled=false,legacyGuide=false;
    void service.loadProgress().then(result=>{
      if(cancelled)return;
      if(result.ok&&result.value?.state){const s=result.value.state;
        if(Number.isInteger(s.stage)&&s.stage>=0&&s.stage<16&&['guide','practice','solo'].includes(s.phase)&&Number.isInteger(s.round)&&s.round>=0){
          bookmarks=s.bookmarks??{};
          legacyGuide=restore(s);
        }
      } else if(!result.ok){saveStatus=result.message||'La sauvegarde distante est indisponible.';return;}
      const params=new URLSearchParams(location.search);
      const zone=Number(params.get('zone'));
      if(!generatorSeed)generatorSeed=crypto.getRandomValues(new Uint32Array(1))[0];ready=true;clock=new ActiveClock(performance.now());if(!session||legacyGuide){fresh();if(legacyGuide)notice='Au port : trois petites étapes pour comprendre avant de partir.';}
      if(params.has('zone')&&Number.isInteger(zone)&&zone>=0&&zone<16){
        goStage(zone);
        const requested=params.get('phase');
        if(requested==='practice'&&(phase==='guide'||testFinished)){phase='practice';testFinished=false;testHistory=[];phaseWins=0;round++;fresh()}
        if(requested==='solo'&&phase!=='solo'){
          if(practiceReady(stage,practiceSuccesses,practiceHistory)){phase='solo';phaseWins=0;round++;fresh()}
          else notice='Pour partir au large, réussis '+practiceGoal(stage)+' exercices avec plus de 80 % de réussite.';
        }
        params.delete('zone');params.delete('phase');
        history.replaceState(history.state,'',location.pathname+'?'+params);
      }
    });
    let last=performance.now(),saveMovement=0;
    const frame=(now:number)=>{
      if(reaction==='slip'&&!reduced)shot=Math.max(0,Math.floor((now-slipStart)/exposure));
      const dt=Math.min(.04,(now-last)/1000);last=now;
      if(ready&&!calculation&&!map&&!showDemo&&!showLog&&!travel&&!testFinished&&!success&&!revealed&&!reaction&&!document.hidden){
        if(autoPad!==null&&autoSignature!==padSignature)cancelAuto();
        if(autoPad!==null){
          if(!autoJumpStarted){
            const move=approachPad(position,centers[autoPad],dt);position=move.position;direction=move.direction;moving=move.moving;
            if(move.arrived){startJump();autoJumpStarted=true;}
          }else moving=false;
        }else{
          const step=keys.has('ArrowRight')?1:keys.has('ArrowLeft')?-1:0;
          moving=step!==0;if(step){position=Math.max(7,Math.min(90,position+step*23*dt));direction=step;}
        }
        if(moving){saveMovement+=dt;if(saveMovement>1){saveMovement=0;save();}}
        if(jump>0||velocity>0){
          const previous=jump;velocity-=1400*dt;jump=Math.max(0,jump+velocity*dt);
          const index=landedPad(previous,jump,velocity,position,pads.length);
          if(index>=0&&!jumpConsumed){const action=pads[index];jumpConsumed=true;cancelAuto();activatePad(action);}
          if(jump===0)velocity=0;
        }
      }else{moving=false;cancelAuto();}
      raf=requestAnimationFrame(frame);
    };
    raf=requestAnimationFrame(frame);clockInterval=setInterval(()=>{if(ready&&!document.hidden&&!success&&!revealed)elapsed=Math.round(totalSeconds+clock.elapsed/1000+(clock.active?(performance.now()-clock.last)/1000:0));},1000);
    window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',pause);window.addEventListener('pagehide',leave);
    return ()=>{cancelled=true;clearTimeout(reactionTimer);clearTimeout(travelTimer);leave();cancelAnimationFrame(raf);clearInterval(clockInterval);window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',pause);window.removeEventListener('pagehide',leave);};
  });
  $: if(ready&&clock)clock.visible(!document.hidden&&!map&&!showDemo&&!showLog&&!travel&&!testFinished&&!success&&!revealed&&!reaction,performance.now());
  function keyup(e:KeyboardEvent){keys.delete(e.key);}
  function blur(){cancelAuto();keys.clear();touchPointers.clear();}
</script>

<svelte:head><link rel="preload" as="image" href={`${base}/jeux/maree-x/crew-cutout-v3.png`}/><link rel="preload" as="image" href={`${base}/jeux/maree-x/crew-walk-cutout-v3.png`}/><link rel="preload" as="image" href={`${base}/jeux/maree-x/crew-thumb.png`}/><link rel="stylesheet" href={`${base}/jeux/maree-x/fonts/fonts.css`}/><title>Marée X — Le remorqueur des inconnues</title><meta name="description" content="Une aventure d’algèbre en pâte à modeler. Manipule les cargaisons, équilibre les pontons et apprends à résoudre des équations." /></svelte:head>

<main class="ocean" class:reduced style={`--clay-texture:url('${base}/jeux/maree-x/ui-clay.jpg')`}>
  <header>
    <a href={catalogReturnHref(base,'jeux',student)}>← Orbis</a>
    <div><h1>Marée <span>X</span></h1><p>Le remorqueur des inconnues</p></div>
    <button onclick={()=>{map=!map;save();}}>Carte · {done.length}/16</button>
    <button onclick={()=>showLog=!showLog}>Mon carnet</button>
  </header>
  {#if !ready}<p class="loading">{saveStatus||'Préparation du bateau…'}</p>{:else}
  <nav class="bridge" aria-label="Cahier et révisions" data-sveltekit-reload>
    <a href={bookHref}>Cahier · séquence {stage}</a>
    <a href={link+'&atelier=cahier'}>Défi écrit</a>
    <a href={link+'&atelier=revision'}>Mes révisions</a>
    {#if trips[stage]}<a href={link+'&atelier=bilan'}>{trips[stage].name}</a>{/if}
  </nav>
  <nav class="learning-path"  aria-label="Étapes d’apprentissage">
    <span class:active={phase==='guide'}>Comprendre</span><span aria-hidden="true">→</span>
    <span class:active={phase==='practice'}>S’entraîner</span><span aria-hidden="true">→</span>
    <span class:active={phase==='solo'}>Test de la zone</span>
  </nav>
  <section class="voyage-status" aria-label="Progression">
    {#if phase==='practice'}<span>{Math.min(trainingWins,required)}/{required} réussites · {trainingRate} %</span><progress aria-label="Réussites avant le test" max={required} value={Math.min(trainingWins,required)}></progress><details><summary>Objectif</summary><p>{required} exercices réussis et plus de 80 % sur les {Math.min(RATE_WINDOW,trainingHistory.length)||RATE_WINDOW} derniers exercices terminés. Deux essais par exercice.</p></details>
    {:else if phase==='solo'}<span>Question {Math.min(testHistory.length+1,required)}/{required} · {examWins} juste{examWins>1?'s':''}</span><progress aria-label="Retour vers le phare" max="100" value={Math.round(voyageProgress*100)}></progress>{/if}
  </section>
  <section class="heading"><div><p class="eyebrow">{phase==='guide'?`Au port · ${Math.min(required,phaseWins+1)}/${required}`:phase==='practice'?'Près de la côte':'Test au large'}</p><h2>{stages[stage][0]}</h2></div><div class="reserves" aria-label={`${resource} biscuits de réserve`}>{#each Array(resource) as _}<ObjectIcon kind="meal" size={27}/>{/each}<label><input type="checkbox" bind:checked={optionalTimer}/> Chrono facultatif</label>{#if optionalTimer}<output>{elapsed} s</output>{/if}</div></section>
  {#if testFinished}<section class="test-summary" aria-label="Bilan du test"><div class="coach-feedback"><Noireau pose={testPassed(testHistory,stage)?'clap':'think'} size={92}/><div><h2>{testPassed(testHistory,stage)?'Phare rejoint !':'Test terminé'}</h2><p>{testHistory.filter(Boolean).length}/{testLength(stage)} réponses justes sans aide · {Math.round(successRate(testHistory)*100)} %</p><p>{testPassed(testHistory,stage)?'Escale validée.':'Cette escale reste à retravailler.'}</p></div></div><div class="help-row"><a data-sveltekit-reload href={link+'&atelier=cahier'}>Résoudre seul dans le cahier</a>
    {#if trips[stage]}<a data-sveltekit-reload href={link+'&atelier=bilan'}>Bilan · {trips[stage].name}</a>{/if}
    <button onclick={()=>{map=true;save();}}>Carte des escales</button><button onclick={retryTest}>Refaire un test</button>{#if !testPassed(testHistory,stage)}<button onclick={()=>goStage(stage,true)}>Revoir avec Noireau</button>{/if}</div></section>{/if}
  {#if map}
    <section class="chart" aria-label="Carte de l’expédition"><h2>Choisis ton escale</h2>
    <nav class="bridge" data-sveltekit-reload>{#each [4,9,15] as n}<a href={base+'/maree-x?eleve='+encodeURIComponent(student)+'&zone='+n+'&atelier=bilan'}>{trips[n].name}</a>{/each}</nav><p>Toutes les escales sont accessibles pour tester. Une escale est validée après les défis en autonomie.</p><div class="islands">{#each stages as item,i}<button class:complete={done.includes(i)} onclick={()=>goStage(i)}><span class="island-icon">{done.includes(i)?'⚑':'⚓'}</span><strong>{item[0]}</strong><small>{item[1]}</small><span>{done.includes(i)?'Validée':'Explorer'}</span></button>{/each}</div><button onclick={()=>map=false}>Retour au bateau</button></section>
  {/if}
  {#if showLog}
    <section class="log"><h2>Mon carnet de bord</h2><p>{done.length} escales validées sur 16.</p><p>Cette mission · {success?'Réussie':revealed?'Corrigé consulté · à retravailler':'En cours'} · {attempts.length} essai{attempts.length>1?'s':''} · {Math.round(totalSeconds)} s de travail.</p><ul>{#each done as n}<li>⚑ {stages[n][0]}</li>{/each}</ul>{#if attempts.length}<details><summary>Mes essais de cette mission</summary>{#each attempts as attempt}<p>{attempt.correct?'✓':'↻'} {algebraNotation(attempt.response??'')} · {attempt.attemptDurationSeconds} s</p>{/each}</details>{/if}<button onclick={()=>showLog=false}>Refermer</button></section>
  {/if}
  <div class="play-layout">
    <aside class="briefing">
      {#if phase==='guide'}
        <div class="coach-intro"><Noireau pose="explain" size={106}/><div><p class="coach-name">Noireau</p><p>{current.lines[0]}</p></div></div>
        {#each current.lines.slice(1) as line}<p class="micro-question">{line}</p>{/each}
      {:else}
        <p class="eyebrow">À toi</p>
        {#each current.lines as line}<p>{line}</p>{/each}
      {/if}
      {#if current.meaning}<p class="meaning">{current.meaning}</p>{/if}
      <h3>{jumpInstruction}</h3>
      {#if splitChoices}<p class="choice-intro">Choisis le signe, puis la quantité.<br/>Le geste agit sur les deux côtés.</p>{/if}
      <div class="help-row"><button onclick={toggleObjects} aria-pressed={objectsVisible}>{objectsVisible?'Masquer les objets':'Voir les objets'}</button><button onclick={hint} disabled={success||revealed}>{showHint?'Fermer l’indice':'Un indice'}</button><button onclick={demo} disabled={success||revealed}>Voir le geste</button></div>
      {#if showHint}<p class="hint">{hintText}</p>{/if}
      <details class="command-help"><summary>Commandes</summary><p>← → marcher · Espace ou ↑ sauter.<br/>Entrée : vérifier ou continuer.<br/>Retour arrière : effacer une pièce.</p><p>Clique ou touche une réponse : le personnage y va et saute.</p><p>Tablette : maintiens une flèche et touche Sauter avec l’autre doigt.</p></details>
    </aside>
    <section class="vessel" aria-label="Le pont du remorqueur">
      <section class="workspace" aria-label="Données de la mission">
        <div class="manifest" class:balanced={current.kind==='balance'} class:bump={steps.length%2===1}>
          {#if current.table}<div class="table"><table><caption>Le bordereau de la conserverie</caption><thead><tr><th>Lots</th><th>Poissons</th></tr></thead><tbody>{#each current.table as row}<tr><td>{row[0]}</td><td>{row[1]}</td></tr>{/each}</tbody></table>{#if objectsVisible}<SituationPicture mission={current}/>{/if}</div>
          {:else if current.kind==='balance' && equation}
            <EquationSide coefficient={equation.a} constant={equation.b} visual={current.visual} showObjects={objectsVisible}/>
            <span class="equals">=</span>
            <EquationSide coefficient={equation.c} constant={equation.d} visual={current.visual} showObjects={objectsVisible}/>
          {:else if current.kind==='concept'}<div class="symbolic-data"><strong>{current.display}</strong>{#if objectsVisible}<SituationPicture mission={current}/>{/if}</div>
          {:else if current.kind==='compare'}
            {#if !objectsVisible}<strong class="symbolic-data">{current.display?.replace('?',pieces[0]||'?')}</strong>
            {:else if current.per}<div class="groups">{#each Array(current.groups||0) as _}<div class="fishbox">{#each Array(current.per) as _}<ObjectIcon kind="fish" size={20}/>{/each}</div>{/each}<strong>+</strong>{#each Array(current.extra||0) as _}<ObjectIcon kind="fish" size={20}/>{/each}</div><strong class="equals">{pieces[0]||'?'}</strong><div class="pontoon">{#each Array(current.target||0) as _}<ObjectIcon kind="fish" size={16}/>{/each}</div>{:else}<div class="pontoon">{#each Array(current.groups||0) as _}<ObjectIcon size={32}/>{/each}</div><strong class="equals">{pieces[0]||'?'}</strong><div class="pontoon">{#each Array(current.target||0) as _}<ObjectIcon size={32}/>{/each}</div>{/if}
          {:else if current.kind==='number'}
            {#if !objectsVisible}<strong class="symbolic-data">{current.display}</strong>{:else}<div class="groups">{#each Array(current.groups||0) as _}<div class="fishbox">{#each Array(current.per||0) as _}<ObjectIcon kind={current.visual} size={24}/>{/each}</div>{/each}<span>+</span>{#each Array(current.extra||0) as _}<ObjectIcon kind={current.visual} size={24}/>{/each}</div><span class="equals">=</span><strong class="unknown">?</strong>{/if}
          {:else}<div class="symbolic-data"><strong>{current.display}</strong>{#if objectsVisible}<SituationPicture mission={current}/>{/if}</div>{/if}
        </div>
        {#if current.kind==='balance'&&current.equation}
          <section class="equation-work" aria-label="Démarche de résolution">
            <h3>Ta démarche</h3>
            <div class="work-start"><span>Au départ</span><strong>{equationText(current.equation)}</strong></div>
            {#each workLines as line}<div class="work-step"><p class="work-action">{line.action}</p>{#if line.expanded}<p class="work-expanded">{line.expanded}</p>{/if}<p class="work-result">{line.after}</p></div>{/each}
          </section>
        {/if}
      </section>
       {#if calculation&&equation}
        <form class="calculate" onsubmit={e=>{e.preventDefault();checkCalculation()}}>
          <label>À droite · ({numberText(equation.d)}) {operationLabel(operation,operand)} =
            <input maxlength="30" autocomplete="off" bind:value={draft} oninput={()=>queueMicrotask(save)} disabled={!!reaction}/>
          </label>
          <button class="primary" disabled={!!reaction||!draft.trim()}>Valider le calcul</button>
          <button type="button" disabled={!!reaction} onclick={()=>{calculation=false;selectedOperator=null;save()}}>Changer de geste</button>
        </form>
      {:else if splitChoices&&equation&&!success&&!revealed&&!testFinished}
        <div class="operation-choice" aria-label="Choix de l’opération" aria-live="polite">
          {#if actions.some(a=>a.kind==='verify')}<strong>x est isolé. Vérifie.</strong>
          {:else}<span class:active={!selectedOperator}>Signe</span><span aria-hidden="true">→</span><span class:active={Boolean(selectedOperator)}>Quantité</span><strong class="pending-operation">{selectedOperator?`${selectedOperator} ?`:'?'}</strong>{/if}
        </div>
      {/if}
      <div class="scene" style={`--deck:url('${base}/jeux/maree-x/${sceneName}.jpg');--crew:url('${base}/jeux/maree-x/crew-cutout-v3.png');--walk:url('${base}/jeux/maree-x/crew-walk-cutout-v3.png');--thumb:url('${base}/jeux/maree-x/crew-thumb.png')`}>
        {#each ['harbor','coast','fog'] as view}<img class="scenery" class:visible-scene={sceneName===view} src={`${base}/jeux/maree-x/${view}.jpg`} alt="" aria-hidden="true"/>{/each}
        <div class="sea-glimmer"></div>
        {#if phase==='solo'}<div class="fog-veil" style={`opacity:${.45*(1-voyageProgress)}`}></div><div class="return-beacon" style={`left:${sceneName==='fog'?75:sceneName==='coast'?76:78}%;top:${sceneName==='fog'?31:sceneName==='coast'?28:20}%;transform:scale(${.6+voyageProgress*.7});opacity:${.4+voyageProgress*.6}`} aria-hidden="true"><span class="beacon-light"></span></div>{/if}
        {#if travel}<div class="travel-banner" role="status"><span class="sailing-boat" aria-hidden="true"><svg width="64" height="42" viewBox="0 0 90 60"><path d="M6 36 H83 L73 53 Q43 62 15 51Z" fill="#377d7d" stroke="#395451" stroke-width="3"/><path d="M21 16 H56 V36 H21Z" fill="#d58b4d" stroke="#835b3b" stroke-width="3"/><path d="M29 9 H40 V17 H29Z" fill="#594e42"/><rect x="29" y="22" width="16" height="9" rx="3" fill="#bde0df"/><path d="M5 55 Q20 50 34 55 T65 55 T88 55" fill="none" stroke="#8ebbc0" stroke-width="3"/></svg></span><strong>{travel}</strong><button onclick={()=>{clearTimeout(travelTimer);travel='';}}>Continuer</button></div>{/if}
        {#each pads as pad,i}<button type="button" class="answer-pad" class:targeted={autoPad===i} class:action-pad={pad.kind!=='answer'&&pad.kind!=='piece'} style={`left:${centers[i]}%`} data-pad-kind={pad.kind} onclick={()=>queuePad(i)} disabled={success||revealed||Boolean(travel)||testFinished||Boolean(reaction)} aria-label={`Aller et sauter sur ${pad.label}`}><span>{pad.label}</span></button>{/each}
        <div class="character" class:winching={winching} class:walk={moving&&!reduced} class:jump={jump>0} class:celebrate={success} class:thumb={reaction==='thumb'} class:slip={Boolean(rescue)} class:tumbling={rescue&&shot>=3&&shot<=18} style={`left:${rescue?.x??position}%;bottom:calc(${rescue?.height??38}% + ${jump}px);transform:translateX(-50%) scaleX(${rescue?1:direction});`}>
          <div class="character-motion" style={`transform:rotate(${rescue?.angle??0}deg) scale(${rescue?.side??1},${rescue?.squash??1})`}><div class="sprite"></div></div></div>
        {#if rescue}
          {#if rescue.back>-20}
            <div class="whale" style={`left:${rescue.whaleX}%;bottom:${rescue.back}%;transform:translate(-36%,84%) scaleX(${rescue.side});`}>
              <Whale frame={shot}/>
            </div>
          {/if}
          {#if spray>=0&&spray<10}
            <div class="spray" aria-hidden="true" style={`left:${rescue.splash}%`}>
              {#each [-4,-3,-2,-1,1,2,3,4] as n}
                <i style={`transform:translate(${n*(3+spray*2)}px,${spray*(spray*4-42+Math.abs(n)*4)}px) rotate(${n*13}deg) scale(${1.25-spray*.1})`}></i>
              {/each}
            </div>
          {/if}
        {/if}

      </div>
      {#if current.kind==='build'}<div class="deck-answer" aria-label="Expression construite">{#each pieces as piece}<span class="piece">{piece}</span>{/each}{#if !pieces.length}<span>Ton expression</span>{/if}</div>{/if}
      {#if !calculation}<div class="touch-controls" aria-label="Commandes du personnage">
        <button onpointerdown={(e)=>touchStart(e,'ArrowLeft')} onpointerup={touchEnd} onpointercancel={touchEnd} onlostpointercapture={touchEnd} aria-label="Marcher à gauche">←</button>
        <button onpointerdown={(e)=>touchStart(e,'ArrowRight')} onpointerup={touchEnd} onpointercancel={touchEnd} onlostpointercapture={touchEnd} aria-label="Marcher à droite">→</button>
        <button onpointerdown={(e)=>touchStart(e,'jump')} onpointerup={touchEnd} onpointercancel={touchEnd} onlostpointercapture={touchEnd} onkeydown={(e)=>{if(e.key===' '){e.preventDefault();startJump();}}} aria-label="Sauter">Sauter ↑</button>
      </div>
      {/if}
      {#if !calculation&&(current.kind==='build'||current.kind==='balance')}
        <div class="edit-controls" aria-label="Corriger et vérifier">
          {#if current.kind==='build'}<button aria-label="Effacer la dernière pièce" onclick={erasePiece} disabled={success||revealed||Boolean(reaction)||!pieces.length}>Effacer ⌫</button>{/if}
          <button onclick={resetBoard} disabled={success||revealed||Boolean(reaction)}>Recommencer</button>
          <button class="primary" onclick={confirmAnswer} disabled={success||revealed||Boolean(reaction)||autoPad!==null||(current.kind==='build'&&!pieces.length)}>Vérifier ↵</button>
        </div>
      {/if}
      <p class="attempt-budget">{Math.min(attempts.length,MAX_ATTEMPTS)}/{MAX_ATTEMPTS} essais</p>
      {#if (notice||success||revealed)&&!testFinished}
      <div class="feedback" class:won={success} class:corrected={revealed} role="status">
        <div class="coach-feedback"><Noireau pose={coachPose} size={86}/><div><p class="coach-name">Noireau</p><p>{notice}</p></div></div>
        {#if success||revealed}
          {#if revealed}<h3>À retravailler</h3>{/if}
          <p><strong>{current.expected}</strong></p>
          {#if revealed}<div class="correction-steps">{#each correctionSteps(current) as line}<p>{line}</p>{/each}</div>{#if phase==='solo'}<p>Cette réponse ne compte pas pour le test.</p>{/if}{/if}
          <button class="primary" onclick={next}>{revealed?'Continuer ↵':phase==='solo'&&testHistory.length+1>=required?'Voir le bilan ↵':'Continuer ↵'}</button>
        {/if}
      </div>{/if}

    </section>
  </div>
  <footer><span>{saveStatus}</span><span>Connexion élève Orbis nécessaire pour reprendre sur un autre appareil.</span></footer>
  {/if}
  {#if showDemo}<div class="modal-backdrop"><div class="demo" role="dialog" aria-modal="true" aria-label="Démonstration avec un autre exemple" tabindex="-1"><p class="eyebrow">Exemple différent · regarde le geste</p><h2>Un chargement de démonstration</h2>{#if demonstrationKind==='balance'}<div class="demo-equation">{demonstration===0?'2x + 3 = 11':demonstration===1?'2x + 3 − 3 = 11 − 3':'x = 4'}</div><p>{demonstration===0?'Deux caisses identiques et 3 unités donnent 11 unités.':demonstration===1?'On enlève 3 unités des DEUX côtés. Il reste 2x = 8.':'On divise les DEUX côtés par 2. Une caisse vaut 4 unités. Vérification : 2 · 4 + 3 = 11.'}</p><div class="demo-pair">{#each [0,1] as side}<div class:lifted={demonstration>0}><ObjectIcon size={55}/><span>{demonstration===0?' + 3':demonstration===1?' − 3':' ÷ 2'}</span></div>{#if side===0}<strong>=</strong>{/if}{/each}</div>
      {:else if stage===0}<div class="demo-equation">2 + 3 = 5</div><p>Les deux pontons ont la même valeur. On choisit le signe =.</p>
      {:else if stage===2}<div class="demo-equation">1 → 6 · 2 → 10 · 3 → 14</div><p>Chaque lot ajoute 4. Il reste 2 unités fixes. La règle est 4x + 2.</p>
      {:else if stage===7}<div class="demo-equation">2(x + 3) = 2x + 6</div><p>Deux casiers contiennent chacun x et 3 poissons. On multiplie CHAQUE terme par 2.</p>
      {:else if stage===11}<div class="demo-equation">2x + 1 + 4x + 2 = 6x + 3</div><p>Les caisses x se regroupent entre elles. Les unités se regroupent entre elles.</p>
      {:else if stage===10}<div class="demo-equation">6x : 6 fois x</div><p>Le coefficient 6 multiplie x. La valeur de x n’est pas donnée.</p>
      {:else if demonstrationKind==='build'}<div class="demo-equation">3x + 2 = 17</div><p>Trois portions au même prix et un sac à 2 francs coûtent 17 francs.</p><p class="meaning">x représente le prix d’une portion, en francs.</p><p>On assemble « 3x », « + », « 2 », « = », « 17 ».</p>
      {:else}<div class="demo-equation">4 · 2 + 3 = 11</div><p>Quatre caisses de 2 poissons et 3 poissons à côté. On calcule d’abord 4 · 2 = 8, puis 8 + 3 = 11.</p>{/if}
      <div class="help-row">{#if demonstrationKind==='balance'&&demonstration<2}<button class="primary" onclick={()=>demonstration++}>Montrer le geste suivant</button>{/if}<button onclick={()=>showDemo=false}>À moi d’essayer</button></div></div></div>{/if}
</main>

<style>
  :global(body){margin:0;background:#163e4b} .ocean{--ink:#243c40;--cream:#fff8df;--orange:#be5b31;min-height:100vh;background:linear-gradient(#173e4b,#286b73);color:var(--ink);font-family:'Andika',Verdana,sans-serif;font-size:17px;line-height:1.7;letter-spacing:.025em;padding:18px 3vw 28px}button,a,input{font:inherit}button,a{touch-action:manipulation}button{border:2px solid #6c583e;border-radius:12px 9px 13px 10px;padding:9px 16px;min-height:48px;background:#fff2cf;color:#263c3c;box-shadow:0 3px 0 #755d41;font-weight:700;cursor:pointer}button:hover:enabled{background:#ffdf91}button:disabled{opacity:.52;cursor:default}button:focus-visible,a:focus-visible,input:focus-visible{outline:4px solid #f47e45;outline-offset:3px}input{max-width:100%;border:2px solid #6d7768;border-radius:8px;padding:8px;background:#fffef0;color:var(--ink)}input[type=checkbox]{width:20px;height:20px;vertical-align:middle}header{display:flex;align-items:center;gap:14px;color:var(--cream);max-width:1520px;margin:auto}header a{color:var(--cream);text-decoration:none;padding:9px}header>div{flex:1}h1{font-size:clamp(28px,4vw,47px);letter-spacing:.06em;margin:0;line-height:1.15}h1 span{color:#f4b65c}header p{font-size:13px;margin:6px 0}.heading{max-width:1520px;margin:22px auto 16px;color:var(--cream);display:flex;align-items:center;justify-content:space-between;gap:15px}h2{font-size:clamp(23px,3vw,32px);line-height:1.35;margin:5px 0 14px}h3{font-size:19px;line-height:1.6}.eyebrow{text-transform:uppercase;letter-spacing:.09em;font-size:12px;font-weight:bold;margin:0}.reserves{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:12px}.reserves label{margin-left:10px}.play-layout{display:grid;grid-template-columns: minmax(255px, .7fr) minmax(0,2fr);gap:20px;max-width:1520px;margin:auto}.briefing{background:var(--cream);border:4px solid #e3c88e;border-radius:19px 13px 25px 12px;padding:22px;align-self:start;box-shadow:0 7px 0 #0f2d3b}.briefing p{margin:0 0 17px}.meaning{background:#e2ecda;border-left:5px solid #487d74;padding:10px;font-weight:bold}.help-row{display:flex;flex-wrap:wrap;gap:12px}.help-row button{font-size:14px}.hint{background:#fae3aa;padding:12px;border-radius:10px;margin-top:16px!important}.briefing .command-help{font-size:11px;color:#527176;margin:20px 0 0}.vessel{min-width:0}.scene{position:relative;height:clamp(440px,40vw,560px);background-image:var(--deck);background-size:100% 100%;border:3px solid #d2a679;border-radius:28px 18px 15px 20px;overflow:hidden;isolation:isolate}.manifest{position:absolute;left:8%;top:5%;width:84%;box-sizing:border-box;min-height:125px;max-height:42%;overflow:auto;display:flex;justify-content:space-around;align-items:center;gap:7px;padding:16px;background:#fffae7ee;box-shadow:0 5px 0 #675b4166;border:3px solid #987440;border-radius:13px 19px 9px 16px;z-index:2}.equals{font-size:32px;font-weight:bold}.pontoon{display:flex;flex-wrap:wrap;max-width:40%;background:#dfbd82;border-bottom:5px solid #8e6949;border-radius:8px;padding:7px}.groups{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.fishbox{display:flex;flex-wrap:wrap;max-width:70px;border:2px solid #9a6f41;border-radius:7px;background:#e4bb77;padding:4px}.unknown{font-size:42px;padding:12px}.table{width:100%;font-size:14px}.table table{width:100%;border-collapse:collapse;text-align:center}.table caption{font-size:11px}.table td,.table th{padding:2px 9px;border-bottom:1px solid #bdab86}.character{position:absolute;width:110px;height:132px;z-index:3;pointer-events:none;transform-origin:50% 100%}.sprite{width:100%;height:100%;background-image:var(--crew);background-size:300% 200%;background-position:0 0;filter:drop-shadow(3px 5px 1px #23434c44)}@keyframes floaty{50%{transform:translateY(-7px)}}.walk .sprite{background-image:var(--walk);background-size:400% 200%;animation:walk .64s steps(1) infinite}.jump .sprite{background-position:0 100%;animation:none}.celebrate .sprite{background-position:100% 100%;animation:none}.deck-answer{position:absolute;left:25%;right:19%;bottom:15%;background:#fce5b5ed;border:3px solid #9d6c3e;border-radius:12px;min-height:44px;padding:8px;display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:5px;font-size:14px;z-index:2}.piece{font-size:20px;font-weight:bold;border:2px solid #9d784f;border-radius:5px;background:#fff7df;padding:0 7px}.primary{background:#d75e31;color:white;border-color:#873f2a;box-shadow:0 4px 0 #803f2c}.primary:hover:enabled{background:#b84b26}.feedback{background:#e3f0e2;border-radius:12px;padding:15px;margin-top:10px;min-height:40px}.feedback.won{background:#f9e6a3;border:3px solid #e5ba47}.feedback p{margin:10px 0}.touch-controls{display:flex;gap:9px;justify-content:center;margin-top:12px}.touch-controls button{min-width:55px;user-select:none;touch-action:none;font-size:13px;padding:7px 11px}footer{max-width:1520px;margin:24px auto 0;display:flex;justify-content:space-between;gap:16px;color:#d9e4dc;font-size:11px;flex-wrap:wrap}.chart,.log{max-width:1450px;margin:0 auto 25px;background:#f5e8c8;padding:25px;border:4px solid #b68b5a;border-radius:22px}.chart>p{max-width:800px}.islands{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:18px;margin:20px 0}.islands button{display:flex;flex-direction:column;align-items:start;text-align:left;background:#e0e9ce;gap:8px}.islands button.complete{background:#a7d6bb}.islands small{font-weight:normal;font-size:12px}.island-icon{font-size:25px}.islands button>span:last-child{font-size:11px;letter-spacing:.08em;text-transform:uppercase}.log p{margin:10px 0}.modal-backdrop{position:fixed;inset:0;background:#071e2bdd;z-index:50;display:grid;place-items:center;padding:20px;overflow:auto}.demo{max-width:660px;background:var(--cream);border:5px solid #c19259;border-radius:22px;padding:30px;max-height:85vh;overflow:auto}.demo-equation{font-size:clamp(24px,4vw,38px);font-weight:bold;background:#e5eecf;border-radius:14px;padding:20px;margin-top:20px}.demo-pair{display:flex;justify-content:center;align-items:center;gap:20px;margin:25px 0}.demo-pair>div{border-bottom:5px solid #9e7139;padding:12px;transition:transform .6s}.lifted{transform:translateY(-15px)}.sea-glimmer{position:absolute;bottom:0;left:-10%;width:120%;height:16%;background:repeating-linear-gradient(175deg,transparent 0 10px,#e6fff515 13px 14px);animation:water 7s linear infinite;pointer-events:none}.loading{color:white;text-align:center;padding:100px}@keyframes walk{0%{background-position:0 0}12.5%{background-position:33.3333% 0}25%{background-position:66.6667% 0}37.5%{background-position:100% 0}50%{background-position:0 100%}62.5%{background-position:33.3333% 100%}75%{background-position:66.6667% 100%}87.5%,100%{background-position:100% 100%}}@keyframes water{to{transform:translateX(8%)}}.reduced *{animation:none!important;transition:none!important}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}@media(max-width:1050px){.play-layout{grid-template-columns:1fr}.briefing{display:grid;grid-template-columns:1fr 1fr;gap:0 24px}.briefing .eyebrow,.briefing h3,.briefing .meaning,.briefing .hint,.briefing .command-help{grid-column:1/-1}.scene{aspect-ratio:1.65;height:480px}}@media(max-width:600px){.ocean{padding:12px 12px 24px;font-size:15px}header{gap:7px;flex-wrap:wrap}header a{font-size:12px}header button{font-size:12px;padding:7px 10px}header>div{min-width:140px}header p{font-size:10px}h1{font-size:29px}.heading{align-items:start}.reserves{max-width:140px}.reserves label{font-size:10px}.briefing{padding:16px;display:block}.briefing p{margin-bottom:13px}.briefing h3{font-size:17px}.scene{height:390px}.manifest{left:4%;width:92%;padding:10px;top:4%;max-height:39%;min-height:110px}.character{width:83px;height:109px}.deck-answer{left:8%;right:8%;bottom:8%;min-height:37px}.table{font-size:12px}.briefing .help-row button{font-size:12px}.chart,.log{padding:15px}.islands{grid-template-columns:1fr 1fr;gap:12px}.islands button{font-size:12px;padding:11px}.demo{padding:20px}.feedback{font-size:14px}}
.answer-pad{position:absolute;bottom:calc(38% - 48px);width:18%;height:48px;box-sizing:border-box;transform:translateX(-50%);z-index:2;background:#f6c676;border:3px solid #785131;border-top:6px solid #fff0ac;border-radius:7px 7px 12px 12px;box-shadow:0 5px 0 #6e4b31;color:#243c40;text-align:center;font-size:clamp(16px,2vw,24px);font-weight:bold;line-height:1.1;display:grid;place-items:center;padding:3px;pointer-events:none}.answer-pad.action-pad{background:#dbebdc;font-size:clamp(12px,1.5vw,17px)}.attempt-budget{color:#fff8df;font-size:13px;line-height:1.6}.touch-controls{position:relative;bottom:auto;z-index:8;max-width:340px;padding:10px;margin:12px auto;background:#173e4bf5;border:2px solid #81a6a0;border-radius:18px;box-shadow:0 4px 12px #102c3a66}.touch-controls button{min-height:58px;min-width:66px;touch-action:none;-webkit-user-select:none;user-select:none}.touch-controls button:last-child{min-width:115px}
.edit-controls{display:flex;gap:12px;flex-wrap:wrap;margin:16px 0}.edit-controls button{font-size:14px}.edit-controls button.primary{margin-left:auto}@media(max-width:600px){.edit-controls button{flex:1 1 100%;margin-left:0}}
.character.jump .sprite,.character.celebrate .sprite,.character.winching:not(.walk) .sprite{background-image:var(--crew);background-size:300% 200%}
.learning-path{max-width:1520px;margin:22px auto 0;display:flex;align-items:center;gap:12px;flex-wrap:wrap;color:#fff8df;font-size:13px}.learning-path .active{background:#fff1cb;color:#243c40;padding:5px 10px;border-radius:8px;font-weight:bold}.attempt-budget{color:#fff8df;font-size:13px}.feedback.corrected{background:#fff1db;border:3px solid #b46d3b}.correction-steps p{padding-left:12px;border-left:3px solid #a57e4f}
.workspace{margin:0 0 14px}.workspace .manifest{position:static;width:100%;min-height:70px;max-height:none;overflow:visible;margin:0;padding:12px 18px;box-shadow:0 3px 0 #675b4166}.vessel>.deck-answer{position:static;left:auto;right:auto;bottom:auto;min-height:45px;margin:14px 0;background:#fff3d8;max-height:140px;overflow:auto}.scene{transition:background-image 1.2s ease-in-out}.voyage-status{max-width:1520px;margin:14px auto 0;display:flex;gap:20px;flex-wrap:wrap;align-items:center;color:#fff2cb;font-size:14px}.voyage-status progress{width:140px;accent-color:#efbd63}.return-beacon{position:absolute;top:3%;right:12%;width:70px;height:135px;transform-origin:center bottom;transition:transform 1.4s,opacity 1.4s;pointer-events:none;z-index:1}.beacon-light{position:absolute;top:15%;left:35%;width:35%;height:15%;border-radius:50%;background:#ffe8a3;box-shadow:0 0 20px 12px #ffe8a355;animation:beacon 3s ease-in-out infinite}.fog-veil{position:absolute;inset:0 0 45%;background:linear-gradient(100deg,#c1d5dbae,#ecf1e8a3,transparent);transition:opacity 1.4s;pointer-events:none}.travel-banner{position:absolute;inset:5% 8% auto;background:#fff6dcf0;border:3px solid #c5a16a;border-radius:18px;padding:14px;z-index:9;display:flex;align-items:center;gap:18px;flex-wrap:wrap;font-size:15px}.travel-banner button{min-height:44px;font-size:12px}.sailing-boat{font-size:40px;animation:depart 2.2s ease-in-out}.scene .answer-pad{z-index:3}.scene .character{z-index:4}@keyframes depart{from{transform:translateX(-15px) rotate(-6deg)}to{transform:translateX(25px) rotate(4deg)}}@keyframes beacon{50%{opacity:.3}}@media(max-width:600px){.workspace .manifest{padding:12px}.return-beacon{right:5%;width:50px}.travel-banner{font-size:12px;gap:10px}.voyage-status{font-size:12px}}
.scene .scenery{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;opacity:0;transition:opacity 1.4s ease;pointer-events:none;z-index:0}.scene .scenery.visible-scene{opacity:1}.return-beacon{width:16px;height:16px;right:auto;pointer-events:none}.beacon-light{top:0;left:0;width:100%;height:100%}
.ocean{--ink:#273c37;--cream:#f9edcf;background:#214b50;font-family:'Andika',Verdana,sans-serif;letter-spacing:.008em;line-height:1.65}.ocean h1,.ocean h2,.ocean h3{font-family:'Baloo 2','Andika',sans-serif;letter-spacing:0}.ocean h1{font-size:clamp(36px,4.8vw,60px);font-weight:700;color:#ffdc99;text-shadow:0 3px 0 #3c3025,2px 1px 0 #956d3e}.ocean h2{font-size:clamp(26px,3vw,37px);font-weight:600}.ocean h3{font-size:22px;line-height:1.4;font-weight:600}.eyebrow,.coach-name{text-transform:none;letter-spacing:0;font-size:14px;font-weight:700}.briefing,.workspace .manifest,.vessel>.deck-answer,.feedback,.demo,.chart,.log{background-color:#f7e9c9;background-image:var(--clay-texture);background-size:cover;border:2px solid #9e784f;box-shadow:inset 2px 3px 3px #fffbeddd,inset -3px -4px 5px #ba946a66,0 5px 0 #13383c66;border-radius:24px 31px 22px 29px}.briefing{padding:20px}.briefing p{margin:0 0 12px}.meaning{border-left:4px solid #648d78;background:#dce5c9;border-radius:6px 14px 13px 5px;font-size:15px;padding:10px}.ocean button{border:2px solid #896241;border-radius:18px 22px 17px 20px;background:#edd0a0;box-shadow:inset 2px 3px 2px #fff0cacc,inset -2px -3px 3px #ac815555,0 4px 0 #785332;font-family:'Andika',sans-serif;font-weight:700}.ocean button:hover:enabled{background:#f5d5a0}.ocean button.primary{background:#9f492f;color:#fff8e7;box-shadow:inset 2px 2px 2px #e78b61,inset -2px -3px 3px #81462b,0 4px 0 #77432b}.ocean button:disabled{opacity:.5}.scene .answer-pad{background:#eec58e;border:2px solid #956a3f;border-top:5px solid #ffdfa9;border-radius:17px 21px 14px 18px;box-shadow:inset 3px 2px 3px #fff1c899,inset -2px -3px 4px #a8784b77,0 6px 0 #765539;font-family:'Andika',sans-serif;font-weight:700}.scene .answer-pad.action-pad{background:#ccdbbf}.piece{border-radius:8px 12px 9px 11px;background:#f2d5a3;box-shadow:inset 1px 2px 2px #fff5d3}.touch-controls{background:#315e5b;border-radius:27px 22px 25px 20px;border:2px solid #608278;box-shadow:inset 3px 3px 4px #84a29355,0 4px 0 #173739}.learning-path .active{background:#e6c38c;border-radius:12px 15px 11px 14px;box-shadow:inset 2px 2px 2px #ffe7b6,0 2px 0 #8a653d}.coach-intro,.coach-feedback{display:flex;gap:10px;align-items:center}.coach-intro>div,.coach-feedback>div{flex:1;min-width:0}.coach-intro p{font-size:16px;line-height:1.6}.coach-name{color:#79502f;font-weight:700;margin:0 0 5px!important}.micro-question{font-weight:700;font-size:18px;background:#f0d7a9;padding:12px;border-radius:13px 18px 14px 19px}.command-help{margin-top:16px;font-size:13px;color:#466862}.command-help p{margin-top:10px;font-size:13px}.attempt-budget{color:#e4e9dc;font-size:13px;margin:12px 0}.feedback{padding:14px 18px}.feedback.won{border-color:#647d50;background-color:#e6e8c8}.feedback.corrected{border-color:#ba7947}.correction-steps{font-size:16px}.correction-steps p{margin:8px 0}.help-row button{font-size:13px;padding:8px 13px}.edit-controls{gap:10px}.edit-controls button{min-height:48px}.briefing h3{font-size:20px;margin:12px 0}.voyage-status:empty{display:none}.heading{margin:15px auto}.coach-feedback p{margin:0!important}.vessel>.deck-answer{background-size:cover;min-height:54px}.travel-banner{background-color:#f5e4c3;background-image:var(--clay-texture);border-radius:25px 18px 28px 21px}.feedback>p>strong{font-size:24px}.scene .return-beacon{width:16px;height:16px}.scene .return-beacon .beacon-light{width:100%;height:100%}@media(max-width:1050px){.briefing{display:block}.coach-intro{max-width:620px}.briefing .help-row{display:inline-flex}.command-help{display:block}}@media(max-width:600px){.coach-intro p{font-size:15px}.coach-intro{gap:6px}.ocean h1{font-size:38px}.ocean h2{font-size:28px}.briefing{padding:16px}.micro-question{font-size:16px}.coach-feedback{gap:5px}.correction-steps{font-size:15px}}
.ocean button.primary:hover:enabled{background:#8f3d29}
.test-summary{max-width:1450px;margin:18px auto;padding:22px;border:2px solid #9e784f;border-radius:26px 20px 27px 22px;background:#f7e9c9 var(--clay-texture) center/cover}.test-summary h2{color:#273c37}.voyage-status details{font-size:12px;max-width:600px}.voyage-status details p{margin:8px 0}
.symbolic-data{display:block;min-width:0;width:100%;font-size:22px;overflow-wrap:anywhere;text-align:left}
.operation-choice{display:flex;align-items:center;flex-wrap:wrap;gap:12px;margin:12px 0;padding:10px 16px;background:#f7e9c9;border:2px solid #9e784f;border-radius:18px 24px 17px 20px}.operation-choice .active{font-weight:700;border-bottom:3px solid #5c8272}.pending-operation{margin-left:auto;min-width:65px;font-size:24px}.choice-intro{font-size:14px;border-left:3px solid #648d78;padding-left:10px}
.equation-work{margin:14px 0 0;padding:14px 18px;background:#fff2d7;border:2px solid #c3a278;border-radius:18px 24px 17px 20px}.equation-work h3{margin:0 0 10px;font-size:21px}.work-start{display:flex;align-items:center;gap:18px;flex-wrap:wrap}.work-start>span{font-size:13px;color:#67513d}.work-start strong,.work-result{font-family:'Andika',sans-serif;font-size:23px;font-weight:700}.work-step{border-top:1px solid #c9b28b;margin-top:12px;padding-top:10px}.work-step p{margin:4px 0;overflow-wrap:anywhere}.work-action{font-size:14px;color:#654b31}.work-expanded{font-size:18px}.work-result{padding-left:12px;border-left:4px solid #5c8272}@media(max-width:600px){.equation-work{padding:12px}.work-expanded{font-size:15px}.work-start strong,.work-result{font-size:20px}}



.scene button.answer-pad{pointer-events:auto;cursor:pointer;touch-action:manipulation;user-select:none;min-height:48px;padding:3px;letter-spacing:normal}.scene button.answer-pad:disabled{opacity:1;cursor:default}.scene button.answer-pad.targeted{outline:4px solid #fff4bc;outline-offset:3px}.scene button.answer-pad:hover:enabled{filter:brightness(1.08)}.scene button.answer-pad:focus-visible{outline:4px solid #f47e45;outline-offset:4px}.character-motion{width:100%;height:100%;transform-origin:50% 90%}.character.celebrate .sprite{background-image:var(--thumb);background-size:contain;background-position:center;background-repeat:no-repeat;filter:drop-shadow(3px 4px 1px #23434c44)}.character.thumb .character-motion{animation:thumb-bounce .95s ease-out both}.character.slip.tumbling .sprite{background-image:var(--crew);background-size:300% 200%;background-position:0 100%;animation:none}@keyframes thumb-bounce{0%{transform:translateY(0) scale(.98)}30%{transform:translateY(-13px) scale(1.04)}60%{transform:translateY(0) scale(1)}80%{transform:translateY(-3px)}100%{transform:translateY(0)}}

  .whale,.spray{position:absolute;pointer-events:none;z-index:5}
  .whale{width:clamp(110px,22%,164px);transform-origin:36% 0;line-height:0;filter:drop-shadow(1px 4px 2px #162b4266)}
  .spray{bottom:15%;z-index:6}
  .spray i{position:absolute;width:14px;height:26px;border-radius:60% 48% 56% 49%;background:radial-gradient(ellipse at 34% 26%,#fff,#94ede7 44%,#359798 84%);box-shadow:1px 2px 2px #114557aa}

  .scene{width:100%;max-width:100%;box-sizing:border-box}
  .bridge,.calculate{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;padding:10px 0}
  .bridge a{color:#fff1c9;font-weight:bold;text-underline-offset:4px}
  .chart .bridge a,.test-summary a{color:#164d59}
  .calculate{background:#f9e6be;color:#243e41;padding:14px;border-radius:17px;margin-bottom:14px}
  .calculate input{width:100px;padding:10px;font:inherit;border-radius:10px;border:2px solid #765733}
  .scene button.answer-pad{font-size:clamp(13px,1.55vw,21px);line-height:1.12;overflow-wrap:anywhere}
  @media(max-width:590px){.scene button.answer-pad{width:21%;font-size:13px}}
</style>
