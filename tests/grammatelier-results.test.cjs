const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('static/cours/francais/grammatelier/results.js','utf8');
function setup(auth,network) {
  const data=new Map(),sent=[];let nextId=0;
  if(auth)data.set('orbis:supabase-session:v1',JSON.stringify(auth));
  const storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};
  const ctx={localStorage:storage,sessionStorage:storage,location:{search:'?eleve=exemple'},URLSearchParams,crypto:{randomUUID:()=> 'event-'+(++nextId)},
    addEventListener(){},fetch:async(url,options)=>{sent.push(JSON.parse(options.body));return {ok:network.ok};},Date};
  ctx.globalThis=ctx;vm.runInNewContext(source,ctx);
  return {ctx,data,sent,events:()=>JSON.parse(data.get('orbis:activity-events:v1')||'[]')};
}
const record={id:'G101-1',code:'G101',correct:false,hints:1,phase:'practice',prompt:'Remets en ordre',response:'réponse de l’élève',expected:'réponse attendue',seconds:1.8};
test('un bilan conserve la réponse et atteint le format enseignant',async()=>{
  const t=setup({userId:'test-1',accessToken:'test-token'}, {ok:true});
  const message=await t.ctx.GrammarResults.report([record],'drill',3,'session-1');
  assert.match(message,/envoyé/);
  assert.equal(t.sent.length,1);
  assert.equal(t.sent[0].student_id,'test-1');
  assert.equal(t.sent[0].game_id,'grammatelier');
  assert.equal(t.sent[0].response_details[0].questionIndex,0);
  assert.equal(t.sent[0].response_details[0].response,record.response);
  assert.equal(t.sent[0].response_details[0].skillId,record.code);
  assert.equal(t.sent[0].response_details[0].durationSeconds,2);
  assert.equal(t.events()[0].syncState,'synced');
});
test('le bilan est conservé hors ligne et ne change jamais de propriétaire',async()=>{
  const network={ok:false},t=setup({userId:'test-1',accessToken:'test-token'},network);
  assert.match(await t.ctx.GrammarResults.report([record],'drill',3,'session-1'),/attente/);
  assert.equal(t.events()[0].remoteStudentId,'test-1');
  t.data.set('orbis:supabase-session:v1',JSON.stringify({userId:'test-2',accessToken:'token-2'}));
  network.ok=true;await t.ctx.GrammarResults.sync();
  assert.equal(t.events()[0].syncState,'pending');
  assert.equal(t.sent.length,1);
  t.data.set('orbis:supabase-session:v1',JSON.stringify({userId:'test-1',accessToken:'test-token'}));
  await t.ctx.GrammarResults.sync();
  assert.equal(t.events()[0].syncState,'synced');
  assert.equal(t.sent.length,2);
  assert.equal(t.sent[1].event_id,t.sent[0].event_id);
});
test('une séance sans compte ne se rattache pas à un autre élève',async()=>{
  const t=setup(null,{ok:true});
  assert.match(await t.ctx.GrammarResults.report([record],'drill',3,'session-1'),/Connecte-toi/);
  t.data.set('orbis:supabase-session:v1',JSON.stringify({userId:'test-1',accessToken:'test-token'}));
  await t.ctx.GrammarResults.sync();assert.equal(t.sent.length,0);
});
test('une session expirée conserve le propriétaire pour une reconnexion',async()=>{
  const t=setup({userId:'test-1',accessToken:'expired-token',expiresAt:1},{ok:true});
  assert.match(await t.ctx.GrammarResults.report([record],'drill',3,'session-1'),/attente/);
  assert.equal(t.events()[0].remoteStudentId,'test-1');
  assert.equal(t.sent.length,0);
  t.data.set('orbis:supabase-session:v1',JSON.stringify({userId:'test-1',accessToken:'renewed-token'}));
  await t.ctx.GrammarResults.sync();
  assert.equal(t.events()[0].syncState,'synced');
});
test('plusieurs compétences produisent des résultats distincts pour la même séance',async()=>{
  const t=setup({userId:'test-1',accessToken:'test-token'},{ok:true});
  const second={...record,id:'G502-2',code:'G502',correct:true,seconds:0.25};
  assert.match(await t.ctx.GrammarResults.report([record,second],'drill',2.05,'session-1'),/envoyé/);
  assert.equal(t.sent.length,2);
  assert.deepEqual(t.sent.map(x=>x.skill_id),['G101','G502']);
  assert.deepEqual(t.sent.map(x=>x.correct_count),[0,1]);
  assert(t.sent.every(x=>x.session_id==='session-1'));
  assert.equal(t.sent[1].response_details[0].questionIndex,1);
  assert.equal(t.sent[1].response_details[0].attemptDurationSeconds,0.25);
  assert.equal(t.sent[0].metadata.activeDurationMilliseconds,2050);
  assert.equal(t.sent[1].metadata.activeDurationMilliseconds,undefined);
});
test('le compte actif au début reste propriétaire en cas de changement pendant la séance',async()=>{
  const t=setup({userId:'test-1',accessToken:'test-token'},{ok:true});
  const owner=t.ctx.GrammarResults.owner();
  t.data.set('orbis:supabase-session:v1',JSON.stringify({userId:'test-2',accessToken:'other-token'}));
  assert.match(await t.ctx.GrammarResults.report([record],'drill',3,'session-1',owner),/attente/);
  assert.equal(t.events()[0].remoteStudentId,'test-1');
  assert.equal(t.sent.length,0);
});
