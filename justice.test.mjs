import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerJustice,validateJustice,prepareJustice,applyJustice,justiceView} from './justice.mjs';
const actor=()=>({knowledge:['law-fact'],living:{health:{hp:100,maxHp:100}}});
const context=actorId=>({location:'port',progress:0,context:{actorId,uses:1,requiresKnowledge:['law-fact']}});
function setup(){
 const s={time:0,revision:1,history:{},actors:{seller:actor(),inspector:actor(),judge:actor(),outsider:actor()},world:{facts:{'law-fact':{entityId:'court'}}},organisations:{court:{roles:{inspect:{permissions:['command']},judge:{permissions:['appoint']}},members:{inspector:{role:'inspect'},judge:{role:'judge'}}}},economy:{balances:{seller:10,court:20}},targets:{sale:{location:'port',progress:0,goods:{kind:'sell',uses:1,price:8}},investigate:context('inspector'),adjudicate:context('judge'),pay:context('seller')}};
 registerJustice(s,{justiceLaws:{law:{jurisdiction:'court',location:'port',fact:'law-fact',fine:6}},justiceActions:{sale:{law:'law',kind:'offense'},investigate:{law:'law',kind:'investigate',offense:'sale'},adjudicate:{law:'law',kind:'adjudicate',offense:'sale'},pay:{law:'law',kind:'pay',offense:'sale'}}});validateJustice(s);return s;
}
const q=(actorId,targetId,intent='attempt')=>({actorId,targetId,intent,requestId:targetId});
function act(s,who,id,result={success:true}){
 const request=q(who,id,id==='sale'?'sell':'attempt');assert.equal(prepareJustice(s,request),null);s.revision++;s.time++;
 if(id==='sale')s.targets.sale.goods.uses=0;
 const justice=applyJustice(s,request,result);s.history[id]={result:{...result,justice,revision:s.revision}};validateJustice(s);return justice;
}
const sold=()=>{const s=setup();act(s,'seller','sale',{success:true,inventory:{kind:'sell'}});return s;};
test('justice registration cannot retroactively criminalise a completed sale; cases require matching action receipts',()=>{
 const s=sold();assert.equal(justiceView(s,'outsider').justiceCases,undefined);assert.equal(justiceView(s,'inspector').justiceCases,undefined);
 assert.throws(()=>registerJustice(s,{justiceActions:{sale:{law:'law',kind:'offense'}}}),/registration/);
 const damaged=structuredClone(s);delete damaged.history.sale;assert.throws(()=>validateJustice(damaged),/receipt/);
 const tampered=structuredClone(s);tampered.justiceCases.sale.suspect='outsider';assert.throws(()=>validateJustice(tampered),/receipt/);
});
test('judgment requires independent officials and unpaid fines persist without fabricated debt settlement',()=>{
 const s=sold();assert.equal(prepareJustice(s,q('judge','adjudicate')).reason,'justice-capability');assert.equal(prepareJustice(s,q('seller','investigate')).reason,'justice-capability');
 act(s,'inspector','investigate');assert.equal(justiceView(s,'inspector').justiceCases[0].status,'investigated');act(s,'judge','adjudicate');assert.equal(s.economy.balances.seller,10);
 s.economy.balances.seller=5;assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-funds');assert.equal(s.justiceCases.sale.status,'assessed');assert.equal(s.economy.balances.court,20);
 s.economy.balances.seller=10;act(s,'seller','pay');assert.equal(s.economy.balances.seller,4);assert.equal(s.economy.balances.court,26);assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-capability');
});

import {justiceOptions,justiceGoals} from './justice.mjs';
test('one local shared court procedure can handle separate cases without revealing unknown audit leads',()=>{
 const s=setup();
 s.world.facts['audit-lead']={entityId:'court'};s.actors.inspector.location=s.actors.judge.location=s.actors.seller.location='port';
 s.actors.inspector.knowledge.push('audit-lead');
 s.justiceActions.sale.lead='audit-lead';
 s.targets.sale2=structuredClone(s.targets.sale);
 s.justiceActions.sale2={law:'law',kind:'offense',lead:'audit-lead'};
 for(const [key,kind] of [['investigate','investigate'],['adjudicate','adjudicate'],['pay','pay']]){
  delete s.targets[key].context.actorId;s.targets[key].context.sharedJustice=true;delete s.justiceActions[key].offense;
 }
 validateJustice(s);
 for(const key of ['sale','sale2']){
  s.targets[key].goods.uses=0;s.revision++;s.time++;
  const request=q('seller',key,'sell'),result={success:true,inventory:{kind:'sell'}};
  s.history[key]={result:{...result,justice:applyJustice(s,request,result),revision:s.revision}};
 }
 const procedure=(who,targetId,caseId)=>{
  const request={...q(who,targetId),inputs:{justiceCase:caseId}};
  assert.equal(prepareJustice(s,request),null);s.revision++;s.time++;return applyJustice(s,request,{success:true});
 };
 assert.equal(justiceOptions(s,'inspector').length,2);
 const unknown=structuredClone(s);unknown.actors.inspector.knowledge=['law-fact'];assert.deepEqual(justiceOptions(unknown,'inspector'),[]);
 assert.equal(prepareJustice(s,{...q('inspector','investigate'),inputs:{justiceCase:'missing'}}).reason,'justice-capability');
 assert.equal(prepareJustice(s,{...q('seller','adjudicate'),inputs:{justiceCase:'sale'}}).reason,'justice-capability');
 for(const key of ['sale','sale2']){
  procedure('inspector','investigate',key);procedure('judge','adjudicate',key);
 }
 s.economy.balances.seller=12;
 for(const key of ['sale','sale2'])procedure('seller','pay',key);
 assert.equal(s.economy.balances.court,32);assert.equal(s.economy.balances.seller,0);assert.deepEqual(justiceOptions(s,'seller'),[]);validateJustice(s);
});

test('voluntary fine settlement competes with personal development but remains disposition and funds dependent',()=>{
 const s=sold();act(s,'inspector','investigate');act(s,'judge','adjudicate');
 delete s.targets.pay.context.actorId;s.targets.pay.context.sharedJustice=true;delete s.justiceActions.pay.offense;
 const a=s.actors.seller;a.location='port';a.agency={personality:{ambition:82,diligence:85,caution:63,compassion:68,sociability:61}};
 validateJustice(s);
 const [g]=justiceGoals(s,'seller');assert.equal(g.motive,'growth');assert.equal(g.priority,100);assert.equal(g.inputs.justiceCase,'sale');
 a.agency.personality.caution=10;assert.deepEqual(justiceGoals(s,'seller'),[]);
 a.agency.personality.caution=63;s.economy.balances.seller=5;assert.deepEqual(justiceGoals(s,'seller'),[]);
 assert.equal(s.justiceCases.sale.status,'assessed');assert.equal(s.economy.balances.court,20);
});


test('statutory mitigation is a one-time voluntary petition with independent review and exact reduced or original settlement',()=>{
 const setupReview=()=>{
  const s=sold();act(s,'inspector','investigate');act(s,'judge','adjudicate');
  s.actors.reviewer=actor();s.actors.reviewer.location=s.actors.seller.location='port';
  s.actors.reviewer.agency={personality:{diligence:80,compassion:80,caution:60}};
  s.actors.seller.agency={personality:{diligence:80,caution:70}};
  s.organisations.crown={roles:{sovereign:{permissions:['appoint']}},members:{reviewer:{role:'sovereign'}}};
  s.justiceLaws.law.review={jurisdiction:'crown',fine:3};
  for(const [key,kind] of [['petition','petition-relief'],['grant','grant-relief'],['deny','deny-relief'],['pay','pay']]){
   s.targets[key]={location:'port',progress:0,context:{sharedJustice:true,uses:1,requiresKnowledge:['law-fact'],description:kind,seconds:1}};
   s.justiceActions[key]={law:'law',kind};
  }
  s.economy.balances.seller=4;validateJustice(s);return s;
 };
 const request=(who,targetId)=>({...q(who,targetId),inputs:{justiceCase:'sale'}});
 const run=(s,who,targetId)=>{const r=request(who,targetId);assert.equal(prepareJustice(s,r),null);s.revision++;s.time++;const result=applyJustice(s,r,{success:true});validateJustice(s);return result;};
 for(const grant of [true,false]){
  const s=setupReview();assert.equal(justiceView(s,'reviewer').justiceCases,undefined);
  assert.ok(justiceGoals(s,'seller').some(g=>g.targetId==='petition'));assert.ok(!justiceGoals(s,'seller').some(g=>g.targetId==='pay'));
  assert.equal(prepareJustice(s,request('reviewer','grant')).reason,'justice-capability');
  run(s,'seller','petition');assert.equal(s.justiceCases.sale.status,'appealed');assert.equal(s.economy.balances.court,20);
  assert.equal(justiceView(s,'reviewer').justiceCases[0].status,'appealed');assert.equal(justiceView(s,'outsider').justiceCases,undefined);
  assert.equal(prepareJustice(s,request('judge','grant')).reason,'justice-capability');
  assert.equal(prepareJustice(s,request('seller','pay')).reason,'justice-capability');
  s.actors.reviewer.agency.personality.compassion=grant?80:10;
  assert.deepEqual(justiceGoals(s,'reviewer').map(g=>g.targetId),[grant?'grant':'deny']);
  const wealth=structuredClone(s);wealth.economy.balances.seller=100;assert.deepEqual(justiceGoals(wealth,'reviewer').map(g=>g.targetId),[grant?'grant':'deny']);
  const ruling=run(s,'reviewer',grant?'grant':'deny');assert.equal(ruling.fine,grant?3:6);
  assert.equal(s.justiceCases.sale.relief,grant);assert.equal(s.justiceCases.sale.receipt,'sale');
  assert.equal(prepareJustice(s,request('seller','petition')).reason,'justice-capability');
  assert.equal(prepareJustice(s,request('reviewer','deny')).reason,'justice-capability');
  if(!grant){assert.equal(prepareJustice(s,request('seller','pay')).reason,'justice-funds');s.economy.balances.seller=6;}
  run(s,'seller','pay');assert.equal(s.economy.balances.court,grant?23:26);assert.equal(s.economy.balances.seller,grant?1:0);
  assert.equal(prepareJustice(s,request('seller','pay')).reason,'justice-capability');
  assert.equal(justiceView(s,'seller').justiceCases[0].fine,grant?3:6);
  const forged=structuredClone(s);forged.justiceCases.sale.reviewer='judge';assert.throws(()=>validateJustice(forged),/review/);
 }
});


import {validateContext} from './world-registry.mjs';
test('shared contextual registration accepts statutory review procedures while retaining every contextual gate',()=>{
 const s=setup();
 s.world.facts['fact-law']={entityId:'court',kind:'fact'};
 s.justiceLaws.law.fact='fact-law';
 s.organisations.crown={roles:{},members:{}};
 s.justiceLaws.law.review={jurisdiction:'crown',fine:3};
 for(const kind of ['investigate','adjudicate','pay','petition-relief','grant-relief','deny-relief']){
  const target={location:'port',progress:0,context:{sharedJustice:true,description:kind,dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:['fact-law'],successFacts:[]}};
  s.targets[kind]=target;s.justiceActions[kind]={law:'law',kind};
  assert.doesNotThrow(()=>validateContext(s,target));
  target.context.actorId='seller';assert.throws(()=>validateContext(s,target),/contextual attempt|shared justice/);delete target.context.actorId;
  s.justiceActions[kind].offense='sale';assert.throws(()=>validateContext(s,target),/shared justice/);delete s.justiceActions[kind].offense;
 }
 const bogus=s.targets['grant-relief'];s.justiceActions['grant-relief'].kind='offense';assert.throws(()=>validateContext(s,bogus),/shared justice/);
});


test('optional overdue collection requires real judgment, local independent authority and protected funds; appeals reset grace',()=>{
 const s=setup();
 s.justiceLaws.law.enforcement={graceSeconds:60,reserveCoins:3};s.justiceLaws.law.review={jurisdiction:'crown',fine:3};
 s.actors.reviewer=actor();s.organisations.crown={roles:{sovereign:{permissions:['appoint']}},members:{reviewer:{role:'sovereign'}}};
 for(const a of Object.values(s.actors))a.location='port';
 for(const [target,kind] of [['collect','collect-fine'],['petition','petition-relief'],['grant','grant-relief']]){
  s.targets[target]={location:'port',progress:0,context:{sharedJustice:true,description:kind,seconds:1,uses:1,requiresKnowledge:['law-fact'],successFacts:[]}};s.justiceActions[target]={law:'law',kind};
 }
 const request=(who,targetId)=>({...q(who,targetId),inputs:{justiceCase:'sale'}});
 const run=(who,targetId)=>{const req=request(who,targetId);assert.equal(prepareJustice(s,req),null);s.revision++;s.time++;const result={success:true,revision:s.revision};result.justice=applyJustice(s,req,result);s.history[req.requestId]={result};validateJustice(s);return result.justice;};
 // Existing private procedures do not require an input case key.
 s.targets.adjudicate.context.seconds=1;
 act(s,'seller','sale',{success:true,inventory:{kind:'sell'}});act(s,'inspector','investigate');const assessed=act(s,'judge','adjudicate');
 assert.equal(assessed.dueAt,s.time+60);assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');
 s.time=assessed.dueAt;assert.equal(justiceView(s,'seller').justiceCases[0].overdue,true);
 assert.equal(prepareJustice(s,request('judge','collect')).reason,'justice-capability');assert.equal(prepareJustice(s,request('outsider','collect')).reason,'justice-capability');
 s.actors.seller.location='away';assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');s.actors.seller.location='port';
 s.economy.balances.seller=8;assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-funds');
 s.economy.balances.seller=10;s.actors.seller.agency={livelihood:{coinReserve:5}};assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-funds');
 run('seller','petition');assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');
 const relief=run('reviewer','grant');assert.equal(relief.fine,3);assert.equal(relief.dueAt,s.time+60);assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');
 s.time=relief.dueAt;const collected=run('inspector','collect');assert.equal(collected.status,'paid');assert.equal(collected.collectedFrom,'seller');assert.equal(s.economy.balances.seller,7);assert.equal(s.economy.balances.court,23);
 assert.equal(prepareJustice(s,request('inspector','collect')).reason,'justice-capability');assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-capability');validateJustice(JSON.parse(JSON.stringify(s)));
 const invalid=structuredClone(s);invalid.justiceCases.sale.collection.actor='outsider';assert.throws(()=>validateJustice(invalid),/collection receipt/);
});


import {fixture,resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {decode} from './cloud-adapter.mjs';

test('real protected-site extraction and contextual trespass use the same local evidence, independent courts and treasury',()=>{
 let s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Traveller');s.actors.a.attribute=50;
 const entity=(kind,name)=>({kind,name,summary:'Local protected site and justice',links:[]});
 const fact=(entityId,text,discovery='narrative')=>({entityId,text,kind:'fact',discovery});
 const npc=name=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-law'],living:ordinaryHuman(name),agency:{personality:{ambition:40,diligence:90,caution:60,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}});
 const request=(intent,targetId,actorId='a',inputs)=>({requestId:actorId+'-'+s.revision+'-'+intent,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,actorId,intent,targetId,...(inputs?{inputs}:{})});
 const gm=(intent,inputs)=>{const r=resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent,inputs},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;};
 const contextual=(description,extra={})=>({location:'yard',progress:0,context:{actorId:'a',description,seconds:5,cost:1,dc:1,uses:1,requiresKnowledge:['fact-law'],successFacts:[],...extra}});
 const procedure=description=>({location:'yard',progress:0,context:{sharedJustice:true,description,seconds:3,cost:0,dc:1,uses:1,requiresKnowledge:['fact-law'],successFacts:[]}});
 gm('gm-register',{entities:{court:entity('guild','Local court'),quarry:entity('site','Protected quarry'),archive:entity('site','Closed archive')},facts:{'fact-law':fact('court','Taking protected ore or entering the closed archive may incur a fine; the magistrate can pardon.'),'fact-lead':fact('court','The protected site access and extraction records warrant inspection.'),'fact-inscription':fact('archive','An old inscription lies inside.','resolved')},actors:{inspector:npc('Inspector'),judge:npc('Magistrate')},accounts:['a','court'],organisations:{court:{entryRole:'member',open:false,roles:{member:{title:'Clerk',rank:0,permissions:[]},inspector:{title:'Inspector',rank:1,permissions:['command']},judge:{title:'Magistrate',rank:2,permissions:['appoint','treasury']}},members:{inspector:{role:'inspector'},judge:{role:'judge'}},objectives:{}}},items:{ore:{name:'Protected ore',kind:'material'}},stocks:{a:{},quarry:{ore:2}},targets:{extract:{location:'yard',progress:0,goods:{kind:'gather',item:'ore',vendor:'quarry',quantity:1,price:0,cost:0,dc:0,seconds:5,uses:1,requiresKnowledge:['fact-law']}},enter:contextual('Enter a restricted archive',{successFacts:['fact-inscription']}),blocked:contextual('Attempt a blocked entrance',{minimumAttribute:1000}),investigate:procedure('Inspect the actual offense record'),adjudicate:procedure('Review the independent investigation'),pardon:procedure('Issue a discretionary pardon'),pay:procedure('Settle the assessed fine')},justiceLaws:{law:{jurisdiction:'court',location:'yard',fact:'fact-law',fine:6,discretionaryPardon:true}},justiceActions:{extract:{law:'law',kind:'offense',lead:'fact-lead'},enter:{law:'law',kind:'offense',lead:'fact-lead'},blocked:{law:'law',kind:'offense',lead:'fact-lead'},investigate:{law:'law',kind:'investigate'},adjudicate:{law:'law',kind:'adjudicate'},pardon:{law:'law',kind:'pardon'},pay:{law:'law',kind:'pay'}}});
 s.economy.balances.a=20; // ordinary disposable opening purse
 gm('gm-reveal',{actorId:'a',facts:['fact-law']});
 const act=(q,principal='player')=>{const r=resolve(s,q,principal);assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;return r.result;};
 assert.equal(resolve(s,request('attempt','blocked'),'player').result.status,'rejected');assert.equal(s.justiceCases,undefined);
 assert.deepEqual(justiceOptions(s,'inspector'),[]);
 const extraction=request('gather','extract'),taken=act(extraction);assert.equal(taken.justice.kind,'offense');assert.equal(s.goods.stocks.quarry.ore,1);assert.equal(s.goods.stocks.a.ore,1);
 assert.deepEqual(resolve(s,extraction,'player'),{state:s,result:taken});
 const entered=act(request('attempt','enter'));assert.equal(entered.justice.kind,'offense');assert.deepEqual(entered.discovery.learned,['fact-inscription']);
 assert.equal(view(s,'inspector','world').justiceCases,undefined);assert.deepEqual(justiceOptions(s,'inspector'),[]);assert.deepEqual(justiceOptions(s,'judge'),[]);
 gm('gm-reveal',{actorId:'inspector',facts:['fact-lead']});
 assert.equal(justiceOptions(s,'inspector').length,2);
 for(const key of ['extract','enter']){
  // Select from real existing procedure options; the NPC still executes
  // its own ordinary scheduled decision and must meet the authority gates.
  const inspect=act(request('npc-turn','inspector','inspector'),'world');assert.equal(inspect.justice.kind,'investigate');
  const investigated=inspect.justice.caseId;
  // The GM can portray a particular lawful judge differently from the
  // autonomous default, but cannot choose a ruling for another actor.
  const pardon=request('attempt','pardon','judge',{justiceCase:investigated});
  assert.equal(resolve(s,pardon,'player').result.reason,'unauthorized');
  const branch=resolve(s,pardon,'gm');
  assert.equal(branch.result.status,'committed',JSON.stringify(branch.result));assert.equal(branch.result.justice.status,'pardoned');
  assert.equal(branch.state.time,s.time+3);assert.equal(branch.state.economy.balances.a,s.economy.balances.a);assert.equal(branch.state.justiceCases[investigated].receipt,s.justiceCases[investigated].receipt);
  assert.deepEqual(resolve(branch.state,pardon,'gm'),branch);validate(branch.state);
  const judgment=act(request('npc-turn','judge','judge'),'world');assert.equal(judgment.justice.caseId,investigated);assert.equal(judgment.justice.kind,'adjudicate');
  const payment=request('attempt','pay','a',{justiceCase:investigated});const paid=act(payment);assert.equal(paid.justice.status,'paid');assert.deepEqual(resolve(s,payment,'player'),{state:s,result:paid});
 }
 assert.equal(s.economy.balances.a,8);assert.equal(s.economy.balances.court,12);assert.equal(s.goods.stocks.a.ore,1);
 assert.equal(s.justiceCases.extract.status,'paid');assert.equal(s.justiceCases.enter.status,'paid');assert.equal(s.justiceCases.blocked,undefined);
 validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 const forged=structuredClone(s);delete forged.history[forged.justiceCases.enter.receipt].result.discovery;assert.throws(()=>validate(forged),/offense receipt/);
 const forgedGather=structuredClone(s);forgedGather.history[forgedGather.justiceCases.extract.receipt].result.inventory.items.ore=0;assert.throws(()=>validate(forgedGather),/offense receipt/);
});


test('a designated injury offense requires actual harmful contact, not a missed or fully blocked attack',()=>{
 const s=setup();s.world.facts['injury-lead']={entityId:'court'};
 s.targets.assault={...context('seller'),combat:{kind:'strike',opponent:'outsider',damage:12,damageKind:'kinetic'}};
 registerJustice(s,{justiceActions:{assault:{law:'law',kind:'offense',lead:'injury-lead'}}});validateJustice(s);
 const invalid=structuredClone(s);invalid.targets.assault.combat.repeatable=true;assert.throws(()=>validateJustice(invalid),/justice offense/);
 const unknown=structuredClone(s);delete unknown.justiceActions.assault.lead;assert.throws(()=>validateJustice(unknown),/justice offense/);
 const request=q('seller','assault');
 for(const combat of [{kind:'strike',opponent:'outsider',hit:false,damage:0},{kind:'strike',opponent:'outsider',hit:true,damage:0},{kind:'strike',opponent:'judge',hit:true,damage:12},{kind:'strike',opponent:'outsider',hit:true,damage:12,interrupted:'countered'}]){
  const n=structuredClone(s);n.targets.assault.context.uses=0;n.targets.assault.progress=1;
  assert.equal(applyJustice(n,request,{success:true,combat}),undefined);
  assert.equal(n.justiceCases,undefined);
 }
 s.targets.assault.context.uses=0;s.targets.assault.progress=1;
 const result={success:true,combat:{kind:'strike',opponent:'outsider',hit:true,damage:12}};
 s.revision++;s.time++;
 const justice=applyJustice(s,request,result);
 s.history.assault={result:{...result,justice,revision:s.revision}};
 assert.equal(justice.victim,'outsider');assert.equal(applyJustice(s,request,result),undefined);validateJustice(s);
});


test('explicit attempted-injury statute uses a real committed miss without inventing damage or punishing interruption',()=>{
 const s=setup();s.world.facts['injury-lead']={entityId:'court'};
 s.targets.attempted={...context('seller'),combat:{kind:'strike',opponent:'outsider',damage:12,damageKind:'kinetic'}};
 registerJustice(s,{justiceActions:{attempted:{law:'law',kind:'offense',lead:'injury-lead',attempts:true}}});validateJustice(s);
 const req=q('seller','attempted'),result={status:'committed',success:false,combat:{kind:'strike',opponent:'outsider',hit:false,damage:0}};
 assert.equal(prepareJustice(s,req),null);
 s.targets.attempted.context.uses=0;s.revision++;s.time++;
 assert.equal(applyJustice(s,req,{...result,combat:{...result.combat,interrupted:'countered'}}),undefined);
 const ordinary=structuredClone(s);delete ordinary.justiceActions.attempted.attempts;assert.equal(applyJustice(ordinary,req,result),undefined);
 const justice=applyJustice(s,req,result);assert.equal(justice.attempted,true);assert.equal(justice.victim,'outsider');
 s.history.attempted={result:{...result,justice,revision:s.revision}};
 validateJustice(s);assert.equal(justiceView(s,'seller').justiceCases[0].attempted,true);
 assert.equal(applyJustice(s,req,result),undefined);
});


test('a custody-only statute imposes no invented fine or payment transaction',()=>{
 const s=setup();s.justiceLaws.law.fine=0;s.justiceLaws.law.custody={seconds:60};delete s.justiceActions.pay;
 validateJustice(s);act(s,'seller','sale',{success:true,inventory:{kind:'sell'}});act(s,'inspector','investigate');const sentence=act(s,'judge','adjudicate');
 assert.equal(sentence.fine,undefined);assert.equal(sentence.custodySeconds,60);assert.equal(justiceView(s,'seller').justiceCases[0].fine,undefined);assert.equal(s.economy.balances.seller,10);assert.equal(s.economy.balances.court,20);
 const invalid=structuredClone(s);invalid.justiceLaws.law.enforcement={graceSeconds:60,reserveCoins:0};assert.throws(()=>validateJustice(invalid),/justice law/);
 const pay=structuredClone(s);pay.justiceActions.pay={law:'law',kind:'pay',offense:'sale'};assert.throws(()=>validateJustice(pay),/justice action/);assert.equal(prepareJustice(pay,q('seller','pay')).reason,'justice-capability');
 const empty=structuredClone(s);delete empty.justiceLaws.law.custody;assert.throws(()=>validateJustice(empty),/justice law/);
});

test('restitution-only local law is restricted to actual theft and has a physical return procedure',()=>{
 const s=setup();s.justiceLaws.law.fine=0;s.justiceLaws.law.restitutionOnly=true;delete s.justiceActions.pay;
 assert.throws(()=>validateJustice(s),/justice offense/);
 s.world.facts['lead']={entityId:'court'};s.targets.sale.goods={kind:'gather',uses:1,price:0,item:'ore',quantity:1,vendor:'store',theft:{actor:'seller'}};s.justiceActions.sale.lead='lead';
 assert.throws(()=>validateJustice(s),/restitution procedure/);
 s.targets.return={location:'port',progress:0,context:{sharedJustice:true,uses:1,requiresKnowledge:['law-fact']}};s.justiceActions.return={law:'law',kind:'return-property'};
 validateJustice(s);
 const req=q('seller','sale','gather');s.targets.sale.goods.uses=0;s.targets.sale.progress=1;s.revision++;s.time++;
 const result={success:true,inventory:{kind:'gather',items:{ore:1},coinDelta:0,theft:{source:'store',item:'ore',quantity:1}}};const justice=applyJustice(s,req,result);s.history.sale={result:{...result,justice,revision:s.revision}};
 s.actors.inspector.knowledge.push('lead');act(s,'inspector','investigate');const sentence=act(s,'judge','adjudicate');assert.equal(sentence.restitutionRequired,true);assert.equal(sentence.fine,undefined);assert.equal(justiceView(s,'seller').justiceCases[0].restitutionRequired,true);
 const returnRequest={...q('seller','return'),inputs:{justiceCase:'sale'}};assert.equal(prepareJustice(s,returnRequest).reason,'justice-capability');
 s.goods={stocks:{seller:{},store:{}}};assert.equal(prepareJustice(s,returnRequest).reason,'stock');
 // The fixture now represents the actual recovered stolen lot; returning
 // it uses ordinary stock transfer, with no coin movement.
 s.goods.stocks.seller.ore=1;assert.equal(prepareJustice(s,returnRequest),null);
 s.revision++;s.time++;const returned=applyJustice(s,returnRequest,{success:true});s.history.return={result:{success:true,justice:returned,revision:s.revision}};
 assert.equal(returned.kind,'return-property');assert.equal(s.goods.stocks.seller.ore,undefined);assert.equal(s.goods.stocks.store.ore,1);
 assert.equal(justiceView(s,'seller').justiceCases[0].restitutionRequired,false);assert.equal(justiceView(s,'seller').justiceCases[0].propertyReturned,true);
 assert.equal(prepareJustice(s,returnRequest).reason,'justice-capability');assert.equal(s.economy.balances.seller,10);assert.equal(s.economy.balances.court,20);validateJustice(s);
});


test('optional local pardon is an independent judgment, not an erasure of the offense or a fake fine settlement',()=>{
 const s=sold();act(s,'inspector','investigate');s.justiceLaws.law.discretionaryPardon=true;
 s.actors.judge.location=s.actors.seller.location='port';s.actors.judge.agency={personality:{diligence:60,caution:10,compassion:100},relationships:{}};
 for(const [key,kind] of [['sentence','adjudicate'],['pardon','pardon']]){s.targets[key]={location:'port',progress:0,context:{sharedJustice:true,uses:1,requiresKnowledge:['law-fact'],description:kind,seconds:1}};s.justiceActions[key]={law:'law',kind};}
 validateJustice(s);const req={...q('judge','pardon'),inputs:{justiceCase:'sale'}};
 assert.equal(prepareJustice(s,req),null);assert.equal(prepareJustice(s,{...req,actorId:'inspector'}).reason,'justice-capability');
 assert.equal(prepareJustice(s,{...req,actorId:'seller'}).reason,'justice-capability');
 assert.deepEqual(justiceGoals(s,'judge').map(g=>g.targetId),['pardon']);
 s.actors.judge.agency.personality.compassion=0;assert.deepEqual(justiceGoals(s,'judge').map(g=>g.targetId),['sentence']);
 s.revision++;s.time++;const r=applyJustice(s,req,{success:true});s.history.pardon={result:{success:true,revision:s.revision,justice:r}};
 assert.equal(r.status,'pardoned');assert.equal(s.justiceCases.sale.receipt,'sale');assert.equal(justiceView(s,'seller').justiceCases[0].fine,undefined);assert.equal(s.economy.balances.seller,10);assert.equal(s.economy.balances.court,20);
 assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-capability');assert.equal(prepareJustice(s,req).reason,'justice-capability');assert.equal(prepareJustice(s,q('judge','adjudicate')).reason,'justice-capability');validateJustice(s);
 const forged=structuredClone(s);delete forged.history.pardon;assert.throws(()=>validateJustice(forged),/judicial pardon/);
});


test('independent statutory review can reduce nonmonetary confinement without inventing a fine',()=>{
 for(const fine of [0,6])for(const grant of [false,true]){
  const s=setup();s.justiceLaws.law.fine=fine;s.justiceLaws.law.custody={seconds:180};
  if(!fine)delete s.justiceActions.pay;
  s.justiceLaws.law.review={jurisdiction:'crown',custodySeconds:60};
  s.actors.reviewer=actor();s.organisations.crown={roles:{sovereign:{permissions:['appoint']}},members:{reviewer:{role:'sovereign'}}};
  for(const a of Object.values(s.actors))a.location='port';
  s.actors.seller.agency={personality:{caution:70,diligence:80},relationships:{}};
  for(const [target,kind] of [['petition','petition-relief'],['grant','grant-relief'],['deny','deny-relief'],['admit','admit-custody']]){
   s.targets[target]={location:'port',progress:0,context:{sharedJustice:true,description:kind,seconds:1,uses:1,requiresKnowledge:['law-fact'],successFacts:[]}};s.justiceActions[target]={law:'law',kind};
  }
  validateJustice(s);act(s,'seller','sale',{success:true,inventory:{kind:'sell'}});act(s,'inspector','investigate');act(s,'judge','adjudicate');
  const request=(who,targetId)=>({...q(who,targetId),inputs:{justiceCase:'sale'}});
  const run=(who,targetId)=>{const req=request(who,targetId);assert.equal(prepareJustice(s,req),null);s.revision++;s.time++;const justice=applyJustice(s,req,{success:true});s.history[targetId]={result:{success:true,revision:s.revision,justice}};validateJustice(s);return justice;};
  assert.ok(justiceGoals(s,'seller').some(g=>g.targetId==='petition'));
  assert.equal(prepareJustice(s,request('reviewer','grant')).reason,'justice-capability');
  run('seller','petition');
  assert.equal(prepareJustice(s,request('inspector','admit')).reason,'justice-capability');
  assert.equal(prepareJustice(s,request('judge','grant')).reason,'justice-capability');
  const ruling=run('reviewer',grant?'grant':'deny');
  assert.equal(ruling.custodySeconds,grant?60:180);assert.equal(ruling.fine,fine||undefined);
  assert.equal(justiceView(s,'seller').justiceCases[0].custodySeconds,grant?60:180);
  assert.equal(s.justiceCases.sale.receipt,'sale');assert.equal(s.economy.balances.seller,10);assert.equal(s.economy.balances.court,20);
  assert.equal(prepareJustice(s,request('seller','petition')).reason,'justice-capability');
  const invalid=structuredClone(s);delete invalid.history[grant?'grant':'deny'];assert.throws(()=>validateJustice(invalid),/custody review receipt/);
  const bad=structuredClone(s);bad.justiceLaws.law.review.custodySeconds=180;assert.throws(()=>validateJustice(bad),/justice law/);
  validateJustice(JSON.parse(JSON.stringify(s)));
 }
});


test('a combined local theft sentence retains a real restitution obligation after the fine is paid',()=>{
 const s=setup();s.justiceLaws.law.restitutionRequired=true;
 assert.throws(()=>validateJustice(s),/justice offense/);
 s.world.facts.lead={entityId:'court'};s.targets.sale.goods={kind:'gather',uses:1,price:0,item:'ore',quantity:1,vendor:'store',theft:{actor:'seller'}};s.justiceActions.sale.lead='lead';
 assert.throws(()=>validateJustice(s),/restitution procedure/);
 s.targets.return={location:'port',progress:0,context:{sharedJustice:true,uses:1,requiresKnowledge:['law-fact']}};s.justiceActions.return={law:'law',kind:'return-property'};
 validateJustice(s);
 const req=q('seller','sale','gather');s.targets.sale.goods.uses=0;s.targets.sale.progress=1;s.revision++;s.time++;
 const result={success:true,inventory:{kind:'gather',items:{ore:1},coinDelta:0,theft:{source:'store',item:'ore',quantity:1}}};const justice=applyJustice(s,req,result);s.history.sale={result:{...result,justice,revision:s.revision}};
 s.actors.inspector.knowledge.push('lead');act(s,'inspector','investigate');const sentence=act(s,'judge','adjudicate');
 assert.equal(sentence.fine,6);assert.equal(sentence.restitutionRequired,true);
 act(s,'seller','pay');assert.equal(justiceView(s,'seller').justiceCases[0].restitutionRequired,true);
 s.goods={stocks:{seller:{ore:1},store:{}}};
 const returnRequest={...q('seller','return'),inputs:{justiceCase:'sale'}};
 assert.equal(prepareJustice(s,returnRequest),null);s.revision++;s.time++;
 const returned=applyJustice(s,returnRequest,{success:true});s.history.return={result:{success:true,justice:returned,revision:s.revision}};
 assert.equal(justiceView(s,'seller').justiceCases[0].restitutionRequired,false);assert.equal(s.goods.stocks.store.ore,1);
 assert.equal(s.economy.balances.seller,4);assert.equal(s.economy.balances.court,26);
 assert.equal(prepareJustice(s,returnRequest).reason,'justice-capability');validateJustice(s);
});

test('DA-09 only disclosed receipt-backed court notices reveal historical decisions, not later case status',()=>{
 const s=sold();act(s,'inspector','investigate');act(s,'judge','adjudicate');
 s.revision++;s.world.facts['fact-published-judgment']={entityId:'court',kind:'fact',discovery:'narrative',text:'The court assessed a fine.',revision:s.revision,judicialNotice:{receipt:'adjudicate'}};
 assert.equal(justiceView(s,'outsider').judicialNotices,undefined);
 s.actors.outsider.knowledge.push('fact-published-judgment');
 assert.equal(justiceView(s,'outsider').justiceCases,undefined);assert.equal(justiceView(s,'outsider').judicialNotices[0].status,'assessed');
 act(s,'seller','pay');assert.equal(justiceView(s,'outsider').judicialNotices[0].status,'assessed');
 assert.equal(justiceView(s,'seller').justiceCases[0].status,'paid');
 s.world.facts['fact-private-lead']={entityId:'court',revision:s.revision+1,judicialNotice:{receipt:'investigate'}};s.actors.outsider.knowledge.push('fact-private-lead');
 assert.equal(justiceView(s,'outsider').judicialNotices.length,1);
});

test('DA-09 an unrecognised foreign admission site cannot be registered as a court procedure',()=>{
 const s=setup();s.justiceLaws.law.custody={seconds:60};
 s.targets.foreign={location:'border',progress:0,context:{sharedJustice:true,uses:1,requiresKnowledge:['law-fact']}};
 s.justiceActions.foreign={law:'law',kind:'admit-custody'};
 assert.throws(()=>validateJustice(s),/justice action/);
 s.justiceLaws.law.custody.admissions={border:{jurisdiction:'court',fact:'law-fact'}};
 s.world.facts['law-fact'].kind='fact';validateJustice(s);
 s.justiceLaws.law.custody.admissions.border.fact='missing';assert.throws(()=>validateJustice(s),/custody term/);
});

test('DA-09 pursuit follows the latest disclosed unexpired sighting rather than private whereabouts',async()=>{
 const {judicialPursuitGoals,validJudicialSighting}=await import('./justice.mjs');
 const s=sold();act(s,'inspector','investigate');act(s,'judge','adjudicate');
 s.justiceLaws.law.custody={seconds:60,admissions:{border:{jurisdiction:'court',fact:'law-fact'}}};s.world.facts['law-fact'].kind='fact';
 s.actors.inspector.location='port';s.actors.inspector.agency={personality:{diligence:80,ambition:50,caution:20}};
 s.actors.seller.location='unrelated-private-location';
 s.world.entities={person:{links:[{kind:'actor',id:'seller'}]}};
 s.targets.admit={location:'border',progress:0,context:{sharedJustice:true,uses:1,requiresKnowledge:['law-fact']}};
 s.justiceActions.admit={law:'law',kind:'admit-custody'};
 s.targets.road={location:'port',progress:0,travel:{to:'border',cost:0,seconds:1}};
 s.revision++;
 s.world.facts['fact-sentence']={entityId:'court',kind:'fact',discovery:'narrative',revision:s.revision,judicialNotice:{receipt:'adjudicate'}};
 const sighting={entityId:'person',kind:'rumour',discovery:'narrative',revision:s.revision,judicialSighting:{caseId:'sale',location:'border',observedAt:s.time,validUntil:s.time+30}};
 s.world.facts['fact-sighting']=sighting;assert.equal(validJudicialSighting(s,sighting),true);
 const route=(state,actor,dest)=>{assert.equal(dest,'border');return Object.hasOwn(state.targets,'road')?['road']:[];};
 assert.deepEqual(judicialPursuitGoals(s,'inspector',route),[]);
 s.actors.inspector.knowledge.push('fact-sentence','fact-sighting');assert.equal(judicialPursuitGoals(s,'inspector',route)[0].targetId,'road');
 s.actors.seller.location='another-private-location';assert.equal(judicialPursuitGoals(s,'inspector',route)[0].targetId,'road');
 s.targets.road.secret=true;assert.deepEqual(judicialPursuitGoals(s,'inspector',route),[]);delete s.targets.road.secret;
 s.time++;s.revision++;s.world.facts['fact-correction']={...sighting,revision:s.revision,judicialSighting:{...sighting.judicialSighting,location:'port',observedAt:s.time}};s.actors.inspector.knowledge.push('fact-correction');assert.deepEqual(judicialPursuitGoals(s,'inspector',route),[]);
 s.actors.inspector.knowledge.pop();s.time=sighting.judicialSighting.validUntil;assert.deepEqual(judicialPursuitGoals(s,'inspector',route),[]);
});
