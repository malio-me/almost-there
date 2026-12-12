import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerEvents,validateEvents,prepareEvent,advanceEvents,eventGoals,eventView,localEventBoundary} from './world-events.mjs';
function setup(){const s={time:0,revision:1,history:{},actors:{a:{knowledge:['notice']},b:{knowledge:[]}},world:{facts:{notice:{}}},goods:{items:{grain:{}},stocks:{market:{grain:9},a:{grain:2},b:{grain:2}}},targets:{deliver:{location:'port',progress:0,goods:{kind:'sell',vendor:'market',item:'grain',quantity:2,price:8,seconds:60,uses:1,requiresKnowledge:['notice']}}}};registerEvents(s,{worldEventLaws:{shortage:{name:'Grain order',location:'port',fact:'notice',stockOwner:'market',item:'grain',threshold:8,duration:120,response:'deliver'}}});validateEvents(s);return s;}
const q=(actorId='a',targetId='deliver')=>({actorId,targetId,intent:'sell',requestId:'delivery'});
test('event activation depends on actual stock, knowledge and time; expired events cannot be delivered',()=>{const s=setup();assert.equal(prepareEvent(s,q()).reason,'event-unavailable');assert.deepEqual(advanceEvents(s,q(),{success:false}),[]);s.goods.stocks.market.grain=8;s.time=10;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'open');validateEvents(s);assert.equal(eventGoals(s,s.actors.a).length,1);assert.equal(eventGoals(s,s.actors.b).length,0);assert.equal(eventView(s,'b').worldEvents,undefined);assert.equal(prepareEvent(s,q('b')).reason,'event-unavailable');s.time=71;assert.equal(prepareEvent(s,q()).reason,'event-unavailable');s.time=130;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'expired');validateEvents(s);assert.equal(eventGoals(s,s.actors.a).length,0);assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);});
test('event fulfillment has a real successful delivery journal and cannot be silently reassigned',()=>{const s=setup();s.goods.stocks.market.grain=8;s.revision++;advanceEvents(s,q('a','other'),{success:true});assert.equal(prepareEvent(s,q()),null);s.time=60;s.revision++;s.targets.deliver.goods.uses=0;s.goods.stocks.market.grain=10;const result={success:true,inventory:{kind:'sell'},revision:s.revision};result.worldEvents=advanceEvents(s,q(),result);s.history.delivery={result};validateEvents(s);assert.equal(eventView(s,'a').worldEvents[0].completedByYou,true);assert.equal(prepareEvent(s,q()).reason,'event-unavailable');s.worldEvents.shortage.actor='b';assert.throws(()=>validateEvents(s),/receipt/);});

test('a disrupted rift supply route and actual shortage jointly trigger a durable paid relief order',()=>{
 const s=setup();s.dimensionalRifts={supply:{opensAt:20,closesAt:100},alternate:{opensAt:0,closesAt:1000}};
 s.worldEventLaws.shortage.disruptionRift='supply';validateEvents(s);
 s.goods.stocks.market.grain=8;
 for(const time of [0,20,99]){s.time=time;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);}
 // Closure alone does not create a shortage.
 s.time=100;s.revision++;s.goods.stocks.market.grain=9;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
 s.time=105;s.revision++;s.goods.stocks.market.grain=8;
 assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[{id:'shortage',status:'open'}]);
 assert.equal(s.worldEvents.shortage.openedAt,105);assert.equal(s.worldEvents.shortage.closesAt,225);validateEvents(s);
 assert.equal(eventView(s,'b').worldEvents,undefined);assert.equal(eventGoals(s,s.actors.a).length,1);assert.equal(prepareEvent(s,q()),null);
 // Delivery can come from any actual stock source; no crossing proof,
 // mandatory alternate route or automatic payment is fabricated by events.
 s.time=165;s.revision++;s.targets.deliver.goods.uses=0;s.goods.stocks.market.grain=10;
 const result={success:true,inventory:{kind:'sell'},revision:s.revision};result.worldEvents=advanceEvents(s,q(),result);s.history.delivery={result};validateEvents(s);
 const saved=JSON.parse(JSON.stringify(s));validateEvents(saved);assert.equal(eventView(saved,'a').worldEvents[0].completedByYou,true);
 assert.deepEqual(advanceEvents(saved,q('a','other'),{success:true}),[]);assert.equal(prepareEvent(saved,q()).reason,'event-unavailable');
 const unknown=structuredClone(saved);unknown.worldEventLaws.shortage.disruptionRift='missing';assert.throws(()=>validateEvents(unknown),/rift dependency/);
 const premature=structuredClone(saved);premature.worldEvents.shortage.openedAt=99;premature.worldEvents.shortage.closesAt=219;assert.throws(()=>validateEvents(premature),/invalid world event/);
});

test('seasonal supply only opens relief during a real closed phase; reopening preserves the historic order',()=>{
 const s=setup();s.dimensionalRifts={supply:{opensAt:20,closesAt:100,period:200}};
 s.worldEventLaws.shortage.disruptionRift='supply';s.goods.stocks.market.grain=8;
 for(const time of [0,20,99,220,299]){s.time=time;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);}
 s.time=300;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'open');validateEvents(s);
 s.time=410;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
 // Reopening coincides with this finite order's expiry; no repeat order.
 s.time=420;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'expired');validateEvents(s);
 const saved=JSON.parse(JSON.stringify(s));validateEvents(saved);
 const falseHistory=structuredClone(saved);falseHistory.worldEvents.shortage.openedAt=299;falseHistory.worldEvents.shortage.closesAt=419;assert.throws(()=>validateEvents(falseHistory),/invalid world event/);
 s.time=500;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
});

test('early natural collapse disrupts supply before the nominal closing time and keeps historic proof',()=>{
 const s=setup();s.dimensionalRifts={supply:{opensAt:20,closesAt:100,period:200,stability:{initial:60,loss:20,interval:10}}};s.worldEventLaws.shortage.disruptionRift='supply';s.goods.stocks.market.grain=8;
 s.time=49;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
 s.time=50;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'open');validateEvents(s);
 s.time=170;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'expired');
 s.time=220;s.revision++;validateEvents(s);assert.equal(s.worldEvents.shortage.openedAt,50);
});

import {fixture,currentFixture,resolve,validate,view} from './engine.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional} from './dimensional.mjs';
import {withDimensionalIdentity} from './dimensional-identity.mjs';
import {withDimensionalRefinement} from './dimensional-refinement.mjs';
for(const serviceKind of ['public-health','public-safety'])test('civilian grievance opens a known '+serviceKind+' service call and real professional labour resolves it',()=>{
 let s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Healer');s.actors.a.attribute=50;
 const entity=name=>({kind:'institution',name,summary:'Local public institution.',links:[]});
 const official={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Steward'),agency:{personality:{ambition:50,diligence:80,caution:50,compassion:70,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 const service={location:'yard',progress:0,context:{actorId:'a',description:'Perform '+serviceKind+' service',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:['fact-clinic'],successFacts:[]},militaryRoutine:true,warfare:{kind:'civic-service',settlement:'town',org:'council',service:serviceKind,credential:{profession:'healer',qualification:'licensed'},item:'supplies',amount:2,wage:4}};
 const input={entities:{council:entity('Council'),town:entity('Town')},facts:{'fact-clinic':{entityId:'town',text:'Local service duties are posted.',kind:'fact',discovery:'narrative'}},actors:{steward:official},accounts:['council','town','a'],organisations:{council:{entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Steward',rank:1,permissions:['appoint','treasury']}},members:{steward:{role:'leader'}},objectives:{}}},professions:{healer:{skills:['care'],qualifications:['licensed'],levels:[{cp:0,title:'Healer'}]}},items:{grain:{name:'Grain',kind:'food'},supplies:{name:'Clinic supplies',kind:'material'}},stocks:{town:{grain:400,supplies:6},council:{}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'council',food:'grain',population:100,storage:1000,productivity:10,governance:true}},targets:{clinic:service,join:{location:'yard',progress:0,organisation:{id:'council',kind:'join',seconds:1,cost:0,uses:1}},observe:{location:'yard',progress:0,context:{actorId:'a',description:'Observe the town',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]}}},worldEventLaws:{health:{name:serviceKind+' call',location:'yard',fact:'fact-clinic',settlement:'town',threshold:20,duration:600,response:'clinic'}}};
 const gm=(intent,inputs)=>resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs},'gm');
 const r=gm('gm-register',input);assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 const reveal=gm('gm-reveal',{actorId:'a',facts:['fact-clinic']});assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;
 const request=(intent,targetId)=>({requestId:'p-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
 const step=(intent,targetId)=>{const o=resolve(s,request(intent,targetId),'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;return o.result;};
 s.economy.balances.town=20;
 step('join','join');assert.equal(s.worldEvents,undefined);
 s.civilianSettlements.town.governance.grievances=25;
 step('attempt','observe');assert.equal(s.worldEvents.health.status,'open');assert.equal(s.worldEvents.health.openingGrievances,25);
 assert.equal(view(s,'a','player').worldEvents[0].service,serviceKind);assert.equal(eventView(s,'steward').worldEvents,undefined);
 assert.equal(resolve(s,request('attempt','clinic'),'player').result.reason,'civilian-capability');
 s.actors.a.career={healer:{cp:0,skills:['care'],qualifications:['licensed'],reputation:0}};
 const q=request('attempt','clinic'),out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 assert.equal(s.worldEvents.health.status,'resolved');assert.equal(s.goods.stocks.town.supplies,4);assert.equal(s.economy.balances.town,16);assert.equal(s.economy.balances.a,4);assert.equal(s.civilianSettlements.town.governance.grievances,22);
 assert.equal(out.result.worldEvents[0].status,'resolved');assert.deepEqual(resolve(s,q,'player'),{state:s,result:out.result});validate(s);
});
test('a civic call expiring does not prohibit the underlying ordinary service',()=>{
 const s=setup();s.civilianSettlements={town:{location:'port',governance:{grievances:30}}};
 s.targets.clinic={location:'port',progress:0,context:{actorId:'a',seconds:60,uses:1,requiresKnowledge:['notice']},warfare:{kind:'civic-service',settlement:'town',service:'public-health',wage:4}};
 s.actors.a.location='port';
 registerEvents(s,{worldEventLaws:{health:{name:'Clinic call',location:'port',fact:'notice',settlement:'town',threshold:20,duration:120,response:'clinic'}}});
 s.revision++;advanceEvents(s,q('a','other'),{success:true});validateEvents(s);
 assert.equal(eventGoals(s,s.actors.a).some(x=>x.targetId==='clinic'),true);assert.equal(eventGoals(s,s.actors.b).length,0);
 s.time=121;s.revision++;advanceEvents(s,q('a','other'),{success:true});validateEvents(s);
 assert.equal(s.worldEvents.health.status,'expired');assert.equal(prepareEvent(s,{...q('a','clinic'),intent:'attempt'}),null);assert.equal(eventGoals(s,s.actors.a).length,0);
});


import {civilianPressure,prepareCivilian,applyCivilian} from './civilian-economy.mjs';
test('resolved military pressure opens distinct material reconstruction and displacement calls, settled only by actual authorised recovery',()=>{
 const s=setup();s.actors.a.location='port';s.actors.a.living=ordinaryHuman('Steward');s.actors.b.location='port';s.actors.b.living=ordinaryHuman('Visitor');
 s.organisations={council:{roles:{leader:{permissions:['treasury']}},members:{a:{role:'leader'}}}};
 s.goods.items.grain.kind='food';s.goods.items.timber={kind:'material'};
 s.goods.stocks.town={grain:20};s.goods.stocks.council={timber:10};
 s.civilianSettlements={town:{location:'port',founder:'council',food:'grain',population:100,resident:100,displaced:0,allocated:0,infrastructure:100,stability:80,governance:{confidence:{council:60},grievances:0,serviceDays:{}}}};
 s.militaryFronts={front:{location:'port'}};
 const action=(kind,extra)=>({location:'port',progress:0,militaryRoutine:true,context:{description:kind,seconds:60,uses:1,requiresKnowledge:['notice']},warfare:{kind,settlement:'town',org:'council',...extra}});
 s.targets.rebuild=action('rebuild',{item:'timber',amount:10});s.targets.return=action('resettle',{count:5});
 registerEvents(s,{worldEventLaws:{recovery:{name:'Rebuild shelter',location:'port',fact:'notice',settlement:'town',condition:'infrastructure',threshold:80,duration:300,response:'rebuild'},return:{name:'Return of residents',location:'port',fact:'notice',settlement:'town',condition:'displacement',threshold:10,duration:300,response:'return'}}});
 validateEvents(s);assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
 s.revision++;s.time=1;const pressure=civilianPressure(s,'front',20);assert.equal(pressure.infrastructureLoss,20);assert.equal(pressure.displaced,10);
 assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[{id:'recovery',status:'open'},{id:'return',status:'open'}]);
 validateEvents(s);assert.equal(s.worldEvents.recovery.openingInfrastructure,80);assert.equal(s.worldEvents.return.openingDisplaced,10);
 assert.equal(eventView(s,'b').worldEvents,undefined);assert.equal(eventView(s,'a').worldEvents.find(x=>x.id==='return').current,10);
 assert.equal(prepareCivilian(s,{actorId:'b'},s.targets.rebuild).reason,'civilian-capability');
 s.goods.stocks.council.timber=0;assert.equal(prepareCivilian(s,{actorId:'a'},s.targets.rebuild).reason,'civilian-capability');s.goods.stocks.council.timber=10;
 s.revision++;s.time+=60;assert.deepEqual(advanceEvents(s,{...q('a','rebuild'),intent:'attempt'},{success:true,military:{kind:'rebuild',settlement:'town',rebuilt:0}}),[]);
 const doOrder=(targetId,requestId)=>{const request={actorId:'a',targetId,intent:'attempt',requestId},prepared=prepareCivilian(s,request,s.targets[targetId]);assert.equal(prepared.reason,undefined);s.revision++;s.time+=60;const result={success:true,revision:s.revision,military:applyCivilian(s,prepared)};result.worldEvents=advanceEvents(s,request,result);s.history[requestId]={result};validateEvents(s);return result;};
 assert.equal(doOrder('rebuild','repair').worldEvents[0].status,'resolved');assert.equal(s.goods.stocks.council.timber,undefined);assert.equal(s.civilianSettlements.town.infrastructure,90);
 assert.equal(doOrder('return','resettle').worldEvents[0].status,'resolved');assert.equal(s.goods.stocks.town.grain,19);assert.equal(s.civilianSettlements.town.resident,95);assert.equal(s.civilianSettlements.town.displaced,5);
 const restored=JSON.parse(JSON.stringify(s));validateEvents(restored);
 assert.deepEqual(advanceEvents(restored,q('a','other'),{success:true}),[]);
 restored.worldEvents.recovery.openingInfrastructure=81;assert.throws(()=>validateEvents(restored),/invalid world event/);
});


test('settlement provisioning notices follow actual food stocks and ordinary relief rather than an exclusive quest action',()=>{
 let s=currentFixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Steward');s.actors.a.attribute=50;
 const entity=name=>({kind:'institution',name,summary:'Local provision authority',links:[]});
 const official={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Founder'),agency:{personality:{ambition:50,diligence:80,caution:50,compassion:70,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 const order=(amount)=>({location:'yard',progress:0,context:{actorId:'a',description:'Provide actual food relief',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:['fact-relief'],successFacts:[]},militaryRoutine:true,warfare:{kind:'relief',settlement:'town',org:'council',amount}});
 const gm=(intent,inputs)=>{const r=resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;};
 gm('gm-register',{entities:{council:entity('Council'),town:entity('Town')},facts:{'fact-relief':{entityId:'town',text:'The council issues a call for food relief when supplies are low.',kind:'fact',discovery:'narrative'}},actors:{founder:official},accounts:['council','town','a'],organisations:{council:{entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},steward:{title:'Steward',rank:1,permissions:['treasury']},leader:{title:'Founder',rank:2,permissions:['appoint','treasury']}},members:{founder:{role:'leader'}},objectives:{}}},items:{grain:{name:'Grain',kind:'food'}},stocks:{town:{grain:5},council:{grain:30}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'council',food:'grain',population:100,storage:100,productivity:20,governance:true}},targets:{join:{location:'yard',progress:0,organisation:{id:'council',kind:'join',seconds:1,cost:0,uses:1}},appoint:{location:'yard',progress:0,organisation:{id:'council',kind:'appoint',subject:'a',role:'steward',seconds:1,cost:0,uses:1}},relief:order(8),alternative:order(12),wait:{location:'yard',progress:0,context:{actorId:'a',description:'Continue ordinary activity until the following day',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:[],successFacts:[]}}},worldEventLaws:{provisions:{name:'Provision call',location:'yard',fact:'fact-relief',settlement:'town',condition:'provisions',threshold:5,duration:3*86400,response:'relief'}}});
 gm('gm-reveal',{actorId:'a',facts:['fact-relief']});
 const request=(intent,targetId)=>({requestId:'p-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
 const step=(intent,targetId)=>{const q=request(intent,targetId),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;return {q,result:r.result};};
 // A known shortage must open at the first actual daily threshold crossing,
 // not when a much longer requested quiet interval happens to end.
 const deficit=structuredClone(s);deficit.civilianSettlements.town.productivity=5;deficit.goods.stocks.town.grain=20;validate(deficit);
 const wait=request('wait','wait-period-864000'),opts={maxSeconds:864000,worldTurns:1};
 const stopped=lockedGameplayOperation(deficit,wait,'player',opts);
 assert.equal(stopped.result.activity.stop,'period-boundary');assert.equal(stopped.state.time,3*86400);assert.equal(stopped.state.goods.stocks.town.grain,5);assert.equal(stopped.state.worldEvents.provisions.openedAt,3*86400);assert.equal(stopped.state.worldEvents.provisions.closesAt,6*86400);assert.equal(stopped.state.worldEvents.provisions.status,'open');assert.deepEqual(lockedGameplayOperation(stopped.state,wait,'player',opts),stopped);validate(stopped.state);
 // A recurring rift may close and reopen entirely within the authorised
 // interval. The real supply call must open at its first eligible closure.
 const routed=structuredClone(deficit);
 const routeRegistration=resolve(routed,{requestId:'route-law',campaignId:routed.campaignId,expectedRevision:routed.revision,rulesVersion:routed.rulesVersion,intent:'gm-register',inputs:{entities:{'near-anchor':{kind:'object',name:'Near anchor',summary:'Near landmark',links:[]},'far-anchor':{kind:'object',name:'Far anchor',summary:'Far landmark',links:[]},passage:{kind:'rift',name:'Supply passage',summary:'Seasonal passage',links:[]}},facts:Object.fromEntries(['near-anchor','far-anchor','passage'].map(k=>['fact-'+k,{entityId:k,text:'Recorded '+k,kind:'fact',discovery:'narrative'}])),dimensionalLaws:{da:withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw())))))},dimensionalAnchors:{'near-anchor':{law:'da',location:'yard',fact:'fact-near-anchor'},'far-anchor':{law:'da',location:'elsewhere',fact:'fact-far-anchor'}},dimensionalRifts:{passage:{law:'da',from:'near-anchor',to:'far-anchor',fact:'fact-passage',opensAt:0,closesAt:4*86400,period:5*86400,requires:['walk'],mana:5}}}},'gm');
 assert.equal(routeRegistration.result.status,'committed',JSON.stringify(routeRegistration.result));
 const seasonal=routeRegistration.state;seasonal.worldEventLaws.provisions.disruptionRift='passage';validate(seasonal);
 const before=structuredClone(seasonal),routeWait={...wait,expectedRevision:seasonal.revision,requestId:'seasonal-wait'};
 const routeStop=lockedGameplayOperation(seasonal,routeWait,'player',opts);
 assert.deepEqual(seasonal,before);assert.equal(routeStop.state.time,4*86400);assert.equal(routeStop.result.activity.stop,'period-boundary');assert.equal(routeStop.state.worldEvents.provisions.openedAt,4*86400);assert.equal(routeStop.state.worldEvents.provisions.openingProvisions,0);assert.equal(routeStop.state.worldEvents.provisions.closesAt,7*86400);validate(routeStop.state);assert.deepEqual(lockedGameplayOperation(routeStop.state,routeWait,'player',opts),routeStop);
 // If supplies recover before closure the predicted call must not open.
 const improving=structuredClone(seasonal);improving.civilianSettlements.town.productivity=20;improving.goods.stocks.town.grain=5;
 assert.equal(localEventBoundary(improving,'a',10*86400),Infinity);
 const earlyCollapse=structuredClone(seasonal);earlyCollapse.dimensionalRifts.passage.stability={initial:60,loss:20,interval:86400};validate(earlyCollapse);
 assert.equal(localEventBoundary(earlyCollapse,'a',10*86400),3*86400);
 const ignorant=structuredClone(deficit);ignorant.actors.a.knowledge=[];const undisclosed=lockedGameplayOperation(ignorant,wait,'player',opts);assert.equal(undisclosed.state.time,864000);assert.equal(undisclosed.result.current.worldEvents,undefined);
 assert.equal(resolve(s,request('attempt','relief'),'player').result.reason,'civilian-capability');
 step('join','join');assert.equal(s.worldEvents.provisions.status,'open');assert.equal(s.worldEvents.provisions.openingProvisions,5);
 assert.equal(resolve(s,request('attempt','relief'),'player').result.reason,'civilian-capability');
 s.actors.founder.agency.goals=[{id:'appoint-steward',intent:'appoint',targetId:'appoint',motive:'duty',priority:50,repeat:false,done:false}];
 const appointed=resolve(s,{...request('npc-turn','founder'),actorId:'founder'},'world');assert.equal(appointed.result.status,'committed',JSON.stringify(appointed.result));s=appointed.state;assert.equal(s.organisations.council.members.a.role,'steward');
 const notice=view(s,'a','player').worldEvents.find(x=>x.id==='provisions');assert.equal(notice.condition,'provisions');assert.equal(Object.hasOwn(notice,'current'),false);
 const distant=structuredClone(s);distant.actors.a.location='elsewhere';assert.equal(eventView(distant,'a').worldEvents,undefined);
 const opening=structuredClone(s);
 const recovery=lockedGameplayOperation(opening,request('wait','wait-period-864000'),'player',{maxSeconds:864000,worldTurns:1});assert.equal(recovery.state.time,86400);assert.equal(recovery.state.worldEvents.provisions.status,'recovered');assert.equal(recovery.result.activity.stop,'period-boundary');validate(recovery.state);
 const {q:delivery,result}=step('attempt','alternative');assert.equal(result.military.transferred,12);assert.equal(s.goods.stocks.town.grain,17);assert.equal(s.goods.stocks.council.grain,18);assert.equal(s.worldEvents.provisions.status,'resolved');assert.equal(result.worldEvents[0].status,'resolved');assert.deepEqual(resolve(s,delivery,'player'),{state:s,result});validate(s);
 const forged=structuredClone(s);forged.history[delivery.requestId].result.military.transferred=0;assert.throws(()=>validateEvents(forged),/delivery receipt/);
 s=opening;step('attempt','wait');assert.equal(s.goods.stocks.town.grain,15);assert.equal(s.worldEvents.provisions.status,'recovered');assert.equal(s.worldEvents.provisions.closingProvisions,15);assert.equal(s.worldEvents.provisions.actor,undefined);assert.equal(eventGoals(s,s.actors.a).length,0);validate(s);
 assert.equal(prepareEvent(s,request('attempt','relief')),null);step('attempt','relief');assert.equal(s.worldEvents.provisions.status,'recovered');assert.equal(s.goods.stocks.town.grain,23);
});

test('a provisioning crisis can depend on a genuine local supply-route disruption, and a real inbound convoy may answer it',()=>{
 const s=setup();s.actors.a.location='port';s.goods.stocks.town={grain:2};s.civilianSettlements={town:{location:'port',food:'grain',storage:100,resident:100,displaced:0,governance:{grievances:0}}};
 s.targets.relief={location:'port',progress:0,context:{actorId:'a',seconds:60,uses:1,requiresKnowledge:['notice']},warfare:{kind:'relief',settlement:'town'}};
 s.dimensionalRifts={route:{opensAt:0,closesAt:100,period:300}};
 registerEvents(s,{worldEventLaws:{provisions:{name:'Rift supply emergency',location:'port',fact:'notice',settlement:'town',condition:'provisions',threshold:3,duration:200,response:'relief',disruptionRift:'route'}}});
 s.time=50;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);s.time=100;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].id,'provisions');validateEvents(s);
 s.time=160;s.revision++;s.goods.stocks.town.grain=12;
 const result={success:true,revision:s.revision,military:{kind:'civilian-convoy',settlement:'source',destination:'town',transferred:10}};const arrival={...q('a','convoy'),requestId:'arrival',intent:'attempt'};result.worldEvents=advanceEvents(s,arrival,result);s.history.arrival={result};assert.equal(s.worldEvents.provisions.status,'resolved');validateEvents(s);
});


test('known market calls respect actual closing phases, instability and the knowledge boundary',()=>{
 const s=setup();s.actors.a.location='port';s.actors.b.location='port';s.goods.stocks.market.grain=8;
 s.dimensionalRifts={supply:{opensAt:20,closesAt:100,period:200,stability:{initial:60,loss:20,interval:10}}};s.worldEventLaws.shortage.disruptionRift='supply';
 const before=structuredClone(s);assert.equal(localEventBoundary(s,'a',1000),50);assert.equal(localEventBoundary(s,'a',49),Infinity);assert.equal(localEventBoundary(s,'b',1000),Infinity);assert.deepEqual(s,before);
 s.time=220;assert.equal(localEventBoundary(s,'a',1000),250);s.time=250;assert.equal(localEventBoundary(s,'a',1000),251);
 s.dimensionalRifts.supply.severedAt=250;assert.equal(localEventBoundary(s,'a',1000),251);
 delete s.worldEventLaws.shortage.disruptionRift;assert.equal(localEventBoundary(s,'a',1000),251);
 s.goods.stocks.market.grain=9;assert.equal(localEventBoundary(s,'a',1000),Infinity);
});


test('an expired diplomatic situation leaves the actual treaty available for later independent decisions',()=>{
 const s=setup();s.targets.proposal={location:'port',political:{kind:'propose-treaty',treaty:'accord'}};s.targets.reply={location:'port',political:{kind:'ratify-treaty',treaty:'accord'}};
 registerEvents(s,{worldEventLaws:{negotiations:{name:'Negotiations',location:'port',fact:'notice',duration:60,treaty:'accord'}}});
 validateEvents(s);s.actors.a.location='port';
 assert.equal(localEventBoundary(s,'a',100),Infinity);
 s.politics={treaties:{accord:{status:'offered',revision:2}}};s.revision=2;s.time=1;
 assert.equal(localEventBoundary(s,'a',100),2);
 assert.deepEqual(advanceEvents(s,q(),{success:true}),[{id:'negotiations',status:'open'}]);validateEvents(s);
 assert.equal(eventGoals(s,s.actors.a).length,0);
 s.time=61;s.revision++;assert.deepEqual(advanceEvents(s,q(),{success:true}),[{id:'negotiations',status:'expired'}]);
 assert.equal(s.politics.treaties.accord.status,'offered');validateEvents(s);
 s.time=62;s.revision++;s.politics.treaties.accord.status='active';assert.deepEqual(advanceEvents(s,q(),{success:true,political:{kind:'ratify-treaty',treaty:'accord',status:'active'}}),[]);
 assert.equal(s.worldEvents.negotiations.status,'expired');validateEvents(s);
});


test('aperture events respect the actual unstable window, later cycles, and undisclosed notices',()=>{
 const s=setup();s.actors.a.location='port';
 s.dimensionalRifts={aperture:{opensAt:20,closesAt:100,period:200,stability:{initial:80,loss:20,interval:10}}};
 s.targets.survey={location:'port',progress:0,context:{sharedSurvey:true,riftSurvey:'aperture',seconds:6}};
 registerEvents(s,{worldEventLaws:{opening:{name:'Unstable aperture',location:'port',fact:'notice',duration:120,surveyRift:'aperture',response:'survey'}}});validateEvents(s);
 assert.equal(localEventBoundary(s,'a',300),20);
 assert.equal(localEventBoundary(s,'b',300),Infinity);
 s.time=55;s.revision++;
 assert.deepEqual(advanceEvents(s,q(),{success:true}),[]);
 assert.equal(localEventBoundary(s,'a',300),220);
 s.time=220;s.revision++;assert.deepEqual(advanceEvents(s,q(),{success:true}),[{id:'opening',status:'open'}]);validateEvents(s);
 assert.equal(s.worldEvents.opening.closesAt,260);assert.equal(eventView(s,'b').worldEvents,undefined);
 assert.equal(eventGoals(s,s.actors.a).length,0);assert.equal(prepareEvent(s,q('a','survey')),null);
 s.time=260;s.revision++;assert.deepEqual(advanceEvents(s,q(),{success:true}),[{id:'opening',status:'expired'}]);validateEvents(s);
 s.time=420;s.revision++;assert.deepEqual(advanceEvents(s,q(),{success:true}),[]);validateEvents(s);
});

test('DA-10 marriage celebration supply call requires a real family outcome, date and local need',()=>{
 const s=setup();s.actors.a.location='port';s.families={house:{}};s.worldEventLaws.shortage.trigger={kind:'marriage',subject:'house',afterRevision:s.revision};s.worldEventLaws.shortage.notBefore=50;
 s.goods.stocks.market.grain=8;validateEvents(s);
 assert.equal(localEventBoundary(s,'a',100),Infinity);
 s.time=5;s.revision++;const fake={success:false,revision:s.revision,social:{marriage:{house:'house'}}};assert.deepEqual(advanceEvents(s,{...q(),requestId:'failed-vows'},fake),[]);s.history['failed-vows']={result:fake};
 s.time=10;s.revision++;const marriage={success:true,revision:s.revision,social:{marriage:{house:'house'}}};assert.deepEqual(advanceEvents(s,{...q(),requestId:'vows'},marriage),[]);s.history.vows={result:marriage};
 assert.equal(localEventBoundary(s,'a',100),50);
 s.time=50;s.revision++;s.goods.stocks.market.grain=10;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
 s.time=51;s.revision++;s.goods.stocks.market.grain=8;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[{id:'shortage',status:'open'}]);
 assert.equal(s.worldEvents.shortage.openingTrigger,'vows');validateEvents(s);assert.equal(eventView(s,'b').worldEvents,undefined);
 const wrong=structuredClone(s);wrong.worldEvents.shortage.openingTrigger='failed-vows';assert.throws(()=>validateEvents(wrong),/invalid world event/);
 s.time=111;s.revision++;s.targets.deliver.goods.uses=0;const r={success:true,revision:s.revision,inventory:{kind:'sell'}};r.worldEvents=advanceEvents(s,q(),r);s.history.delivery={result:r};validateEvents(s);assert.equal(s.worldEvents.shortage.status,'resolved');
});
test('DA-10 migration or court judgment can open an authored response without a random event roll',()=>{
 for(const kind of ['migration','judgment']){
  const s=setup();s.actors.a.location='port';s.goods.stocks.market.grain=8;s.civilianSettlements={town:{}};s.justiceLaws={law:{}};s.justiceActions={crime:{law:'law'}};s.justiceCases={crime:{}};
  s.worldEventLaws.shortage.trigger={kind,subject:kind==='migration'?'town':'law',afterRevision:s.revision};validateEvents(s);
  s.time++;s.revision++;const r={success:true,revision:s.revision,...(kind==='migration'?{military:{kind:'relocate-residents',destination:'town',relocated:5}}:{justice:{kind:'adjudicate',caseId:'crime',status:'assessed'}})};
  r.worldEvents=advanceEvents(s,{...q('a','other'),requestId:'trigger'},r);s.history.trigger={result:r};validateEvents(s);
  assert.equal(s.worldEvents.shortage.openingTrigger,'trigger');assert.equal(r.worldEvents[0].status,'open');
 }
});

test('DA-10 discoveries and competitive results can trigger material demand only after a real successful outcome',()=>{
 for(const kind of ['discovery','arena-result','circle-result']){
  const s=setup();s.actors.a.location='port';s.goods.stocks.market.grain=8;
  s.targets.survey={context:{sharedSurvey:true}};s.arenaMatches={match:{}};s.circleContests={circle:{}};
  const subject={discovery:'survey','arena-result':'match','circle-result':'circle'}[kind];
  s.worldEventLaws.shortage.trigger={kind,subject,afterRevision:s.revision};validateEvents(s);
  s.time++;s.revision++;const r={success:true,revision:s.revision,...(kind==='discovery'?{discovery:{survey:{target:'survey'}}}:kind==='arena-result'?{arena:{match:'match',status:'complete',winner:'a'}}:{circleContest:{id:'circle',kind:'finish',circle:'a'}})};
  assert.deepEqual(advanceEvents(s,q(),{...r,success:false}),[]);
  r.worldEvents=advanceEvents(s,{...q('a','other'),requestId:'outcome'},r);s.history.outcome={result:r};validateEvents(s);assert.equal(s.worldEvents.shortage.openingTrigger,'outcome');
  assert.equal(localEventBoundary(s,'a',s.time+120),s.time+120);
 }
});
test('DA-10 regional civic calls permit informed remote workers to consider actual service, not grant authority',()=>{
 const s=setup();s.actors.a.location='remote';s.civilianSettlements={town:{location:'port',governance:{grievances:30}}};
 s.targets.clinic={location:'port',progress:0,context:{actorId:'a',seconds:60,uses:1,requiresKnowledge:['notice']},warfare:{kind:'civic-service',settlement:'town',service:'public-health',wage:4}};
 registerEvents(s,{worldEventLaws:{health:{name:'Clinic call',location:'port',fact:'notice',settlement:'town',threshold:20,duration:120,response:'clinic',regionalCall:true}}});
 s.revision++;advanceEvents(s,q('a','other'),{success:true});validateEvents(s);
 const g=eventGoals(s,s.actors.a).find(x=>x.targetId==='clinic');assert.equal(g.deadline,120);assert.equal(eventGoals(s,s.actors.b).length,0);
 delete s.worldEventLaws.health.regionalCall;assert.equal(eventGoals(s,s.actors.a).some(x=>x.targetId==='clinic'),false);
 s.worldEventLaws.health.regionalCall=true;s.time=61;assert.equal(eventGoals(s,s.actors.a).some(x=>x.targetId==='clinic'),false);
});
