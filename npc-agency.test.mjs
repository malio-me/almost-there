import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {goalScore} from './npc-agency.mjs';
import {decode} from './cloud-adapter.mjs';
import {lockedGameplayOperation} from './gameplay.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {runGmBatch} from './gm-turn.mjs';
const relation=(trust=0)=>({trust,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0});
const goal=(id,intent,targetId,motive,extra={})=>({id,intent,targetId,motive,priority:0,repeat:false,done:false,...extra});
function setup(){
 const s=fixture();s.actors.a.living=ordinaryHuman('Player');s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['public-fact','private-fact'],living:ordinaryHuman('NPC'),agency:{personality:{ambition:90,diligence:30,caution:10,compassion:20,sociability:60},relationships:{a:relation(50)},goals:[goal('train','practice','stone','growth'),goal('recover','rest','bed','survival',{repeat:true})],memory:[],consents:[],shareable:['public-fact','unlearned'],carePolicy:'trusted'}};
 s.actors.b.living.health.hp=50;
 const target=(id,fields)=>s.targets[id]={location:'yard',progress:0,...fields};
 target('bed',{healthCare:{kind:'rest',hp:30,cost:0,seconds:10,uses:3}});
 target('clinic',{healthCare:{kind:'treat',patient:'b',hp:20,cost:2,seconds:5,uses:3,consentWindow:12,consentSeconds:2}});
 target('greet',{social:{npc:'b',kind:'greet',seconds:2}});
 for(const topic of ['public-fact','private-fact','unlearned'])target(topic,{social:{npc:'b',kind:'request-knowledge',topic,seconds:3}});
 return s;
}
const q=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,actorId,intent,targetId,rulesVersion:s.rulesVersion});
const act=(s,intent,targetId,actor='a',principal='player')=>resolve(s,q(s,intent,targetId,actor),principal);
const turn=s=>act(s,'npc-turn','b','b','world');
const reject=(s,intent,target,reason,actor='a',principal='player')=>{const before=JSON.stringify(s),o=act(s,intent,target,actor,principal);assert.equal(o.result.reason,reason);assert.equal(o.state,s);assert.equal(JSON.stringify(s),before);};
test('independent priorities select different feasible actions in the same situation',()=>{
 const a=setup(),b=setup();b.actors.b.agency.personality.ambition=0;b.actors.b.agency.personality.caution=100;
 const x=turn(a),y=turn(b);assert.equal(x.result.npcAction.intent,'practice');assert.equal(y.result.npcAction.intent,'rest');assert.equal(x.state.time,6);assert.equal(y.state.time,10);assert.equal(x.state.actors.b.mana,90);assert.equal(y.state.actors.b.living.health.hp,80);assert.deepEqual(x.state.actors.a,a.actors.a);
});
test('NPC skips infeasible goals, remembers and completes feasible goals using native resolution',()=>{
 let s=setup();s.actors.b.mana=0;const a=turn(s);assert.equal(a.result.npcAction.intent,'rest');assert.equal(a.state.actors.b.agency.goals[0].done,false);s=a.state;s.actors.b.mana=100;s.actors.b.attribute=50;const b=turn(s);assert.equal(b.result.npcAction.intent,'practice');assert.equal(b.state.actors.b.agency.goals[0].done,true);assert.equal(b.state.actors.b.agency.memory.length,2);assert.equal(turn(b.state).result.npcAction.intent,'rest');
});
test('NPC cannot pursue knowledge-gated goals until it actually knows the prerequisite',()=>{
 let s=setup();s.actors.b.agency.goals[0].requiresKnowledge='invitation';assert.equal(turn(s).result.npcAction.intent,'rest');s.actors.b.knowledge.push('invitation');assert.equal(turn(s).result.npcAction.intent,'practice');
});
test('player and NPC controllers cannot prescribe autonomous actions or see private NPC state',()=>{
 const s=setup();reject(s,'npc-turn','b','unauthorized','b');reject(s,'practice','stone','npc-autonomous','b','world');reject(s,'npc-turn','stone','unsupported','b','world');assert.throws(()=>view(s,'b','player'),/unauthorized/);assert.equal(view(s,'a','player').agency,undefined);assert.equal(view(s,'b','world').agency,undefined);
});
test('no feasible goal means no time, RNG, resource or memory changes',()=>{const s=setup();s.actors.b.mana=0;s.targets.bed.healthCare.uses=0;reject(s,'npc-turn','b','no-feasible-goal','b','world');});
test('NPC turn survives cloud persistence and replays exactly once',()=>{
 const s=setup(),request=q(s,'npc-turn','b','b'),p=prepare({revision:'one',text:JSON.stringify(s)},request,'world');assert.equal(p.kind,'write');const n=decode(p.after,'disposable'),r=reconcile({text:p.after},request,'world');assert.deepEqual(r.npcAction,{intent:'practice',targetId:'stone'});assert.deepEqual(resolve(n,request,'world'),{state:n,result:r});assert.equal(n.actors.b.agency.memory.length,1);assert.equal(prepare({revision:'two',text:p.after},request,'world').kind,'result');assert.equal(resolve(n,{...request,targetId:'stone'},'world').result.reason,'conflict');
});
test('independent relationships produce different observable greetings without exposing scores',()=>{
 const s=setup(),cold=setup();cold.actors.b.agency.relationships.a.trust=-90;const a=act(s,'interact','greet'),b=act(cold,'interact','greet');assert.equal(a.result.social.outcome,'welcomed');assert.equal(b.result.social.outcome,'reserved');assert.equal(a.state.actors.b.agency.relationships.a.trust,51);assert.equal(b.state.actors.b.agency.relationships.a.trust,-90);assert.deepEqual(a.result.social,{npcId:'b',outcome:'welcomed'});assert.equal(act(a.state,'interact','greet').state.actors.b.agency.relationships.a.trust,51);assert.equal(a.state.rng,s.rng);
});
test('knowledge transfer requires actual known and shareable facts without a trust cutoff',()=>{
 let s=setup();for(const target of ['private-fact','unlearned']){const o=act(s,'interact',target);assert.equal(o.result.social.outcome,'declined');assert.equal(o.result.social.topic,undefined);assert.deepEqual(o.state.actors.a.knowledge,[]);s=o.state;}
 const o=act(s,'interact','public-fact');assert.equal(o.result.social.outcome,'shared');assert.deepEqual(o.state.actors.a.knowledge,['public-fact']);assert.deepEqual(o.state.actors.b.knowledge,s.actors.b.knowledge);s.actors.b.agency.relationships.a.trust=-50;assert.equal(act(s,'interact','public-fact').result.social.outcome,'shared');
});
test('ordinary information can be shared at low trust or withheld contextually at high trust',()=>{
 const context=()=>{const s=setup();s.world={gm:'gm',entities:{yard:{kind:'settlement',name:'Yard',summary:'A settlement.',links:[],revision:0}},facts:{'fact-public':{entityId:'yard',text:'The store is open.',kind:'fact',discovery:'narrative',revision:0},'fact-private':{entityId:'yard',text:'A private record.',kind:'fact',discovery:'narrative',revision:0},'fact-unlearned':{entityId:'yard',text:'An unknown record.',kind:'fact',discovery:'narrative',revision:0}}};s.actors.b.knowledge.push('fact-public','fact-private');s.actors.b.agency.shareable.push('fact-public','fact-unlearned');return s;};
 const low=context();low.actors.b.agency.relationships.a.trust=-50;
 const ask=(s,terms={})=>resolve(s,{...q(s,'interact','greet'),inputs:{purpose:'ask',topic:'fact-public',utterance:'How does this work?',...terms}},'player');
 const shared=ask(low);assert.equal(shared.result.social.outcome,'shared');assert.deepEqual(shared.state.actors.a.knowledge,['fact-public']);
 const high=context(),refused=ask(high,{withhold:true});assert.equal(refused.result.social.outcome,'declined');assert.deepEqual(refused.state.actors.a.knowledge,[]);assert.equal(refused.state.actors.b.agency.memory[0].outcome,'declined');assert.equal(refused.state.time,high.time+2);
 for(const topic of ['fact-private','fact-unlearned','not-present'])assert.equal(ask(high,{topic,withhold:false}).result.social.outcome,'declined');
 assert.equal(ask(high,{withhold:'yes'}).result.reason,'request');
});
test('NPC treatment requires explicit independently accepted consent and consumes it once',()=>{
 let s=setup();reject(s,'treat','clinic','patient-consent-required');const request=q(s,'request-care','clinic'),a=resolve(s,request,'player');assert.equal(a.result.social.outcome,'accepted');assert.equal(a.state.actors.b.living.health.hp,50);assert.equal(a.state.targets.clinic.healthCare.uses,3);assert.equal(a.state.actors.a.mana,100);s=decode(JSON.stringify(a.state),'disposable');assert.deepEqual(resolve(s,request,'player'),{state:s,result:a.result});const t=act(s,'treat','clinic');assert.equal(t.state.actors.b.living.health.hp,70);assert.equal(t.state.actors.a.mana,98);assert.equal(t.state.actors.b.agency.consents.length,0);assert.equal(t.state.actors.b.agency.relationships.a.trust,53);assert.equal(t.state.targets.clinic.healthCare.uses,2);assert.equal(t.state.time,7);reject(t.state,'treat','clinic','patient-consent-required');
});
test('NPC refusal persists without resources, health changes or forced consent',()=>{
 const s=setup();s.actors.b.agency.carePolicy='never';const o=act(s,'request-care','clinic');assert.equal(o.result.social.outcome,'declined');assert.equal(o.state.actors.b.agency.memory[0].outcome,'declined');assert.equal(o.state.actors.b.agency.consents.length,0);assert.equal(o.state.actors.a.mana,100);assert.equal(o.state.actors.b.living.health.hp,50);reject(o.state,'treat','clinic','patient-consent-required');
});
test('consent expires, is target/provider-specific and rechecks changed willingness',()=>{
 const s=act(setup(),'request-care','clinic').state;s.targets.second=structuredClone(s.targets.clinic);reject(s,'treat','second','patient-consent-required');s.actors.c=structuredClone(s.actors.a);reject(s,'treat','clinic','patient-consent-required','c');const withdrawn=structuredClone(s);withdrawn.actors.b.agency.carePolicy='never';reject(withdrawn,'treat','clinic','patient-consent-required');let later=s;for(let i=0;i<3;i++)later=act(later,'practice','stone').state;reject(later,'treat','clinic','patient-consent-required');
});
test('unresponsive or remote NPC cannot be made to consent or speak',()=>{const s=setup();s.actors.b.living.health.hp=0;reject(s,'request-care','clinic','patient-unresponsive');reject(s,'interact','greet','patient-unresponsive');s.actors.b.living.health.hp=50;s.actors.b.location='elsewhere';reject(s,'request-care','clinic','access');reject(s,'interact','greet','access');});
test('agency, social target and chronology validation reject inconsistent state',()=>{
 const s=setup();s.actors.b.controller='player';assert.throws(()=>validate(s),/NPC controller/);s.actors.b.controller='world';s.actors.b.agency.goals[0].targetId='missing';assert.throws(()=>validate(s),/NPC goal/);s.actors.b.agency.goals[0].targetId='stone';s.actors.b.agency.relationships.a.trust=101;assert.throws(()=>validate(s),/NPC relationship/);s.actors.b.agency.relationships.a.trust=50;s.targets.greet.social.npc='a';assert.throws(()=>validate(s),/social target/);s.targets.greet.social.npc='b';s.actors.b.agency.memory.push({revision:1,time:0,actorId:'a',targetId:'greet',intent:'interact',outcome:'welcomed'});assert.throws(()=>validate(s),/NPC memory/);
});

function livelihoodFixture(){
 const s=setup(),a=s.actors.b,n=a.agency;
 a.living.health.hp=100;a.attribute=100;a.mana=100;n.goals=[];
 n.personality={ambition:30,diligence:60,caution:80,compassion:20,sociability:20};
 s.world={gm:'gm',entities:{mill:{kind:'building',name:'Mill',summary:'Local mill',links:[],revision:s.revision},market:{kind:'building',name:'Market',summary:'Local market',links:[],revision:s.revision}},facts:{}};
 s.economy={balances:{b:0,mill:30,market:30},professions:{weaving:{skills:[],qualifications:[],levels:[{cp:0,title:'Weaver'}]}}};
 s.goods={items:{fiber:{name:'Fiber',kind:'material'},cloth:{name:'Cloth',kind:'material'},tool:{name:'Loom',kind:'tool'}},recipes:{cloth:{inputs:{fiber:2},outputs:{cloth:2},failure:{},tools:{tool:1}}},stocks:{b:{tool:1},mill:{fiber:4},market:{}}};
 s.targets.wage={location:'yard',progress:0,profession:{kind:'work',profession:'weaving',employer:'mill',minimumCP:0,requiresSkills:[],requiresQualifications:[],cost:1,seconds:3,dc:1,cp:1,uses:3,wage:5,fee:0,reputation:1}};
 s.targets.fiber={location:'yard',progress:0,goods:{kind:'gather',vendor:'mill',item:'fiber',quantity:2,price:0,cost:1,seconds:2,dc:0,uses:2}};
 s.targets.weave={location:'yard',progress:0,goods:{kind:'craft',recipe:'cloth',cost:2,seconds:4,dc:1,uses:2}};
 s.targets.sellCloth={location:'yard',progress:0,goods:{kind:'sell',vendor:'market',item:'cloth',quantity:1,price:4,cost:1,seconds:2,dc:0,uses:2}};
 a.knowledge.push('mill-work','fiber-source','weaving-method','cloth-buyer');
 n.livelihood={coinReserve:5,stock:{cloth:1},opportunities:{wage:'mill-work',fiber:'fiber-source',weave:'weaving-method',sellCloth:'cloth-buyer'}};
 return s;
}
test('independent livelihood earns finite wages, acquires recipe inputs, manufactures stock and sells only surplus',()=>{
 let s=livelihoodFixture();validate(s);
 const step=expected=>{const request=q(s,'npc-turn','b','b'),r=resolve(s,request,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,expected);assert.equal(r.result.success,true);validate(r.state);assert.deepEqual(resolve(r.state,request,'world').result,r.result);s=r.state;};
 step('wage');assert.equal(s.economy.balances.b,5);assert.equal(s.economy.balances.mill,25);assert.equal(s.actors.b.career.weaving.cp,1);
 step('fiber');assert.equal(s.goods.stocks.b.fiber,2);assert.equal(s.goods.stocks.mill.fiber,2);
 step('weave');assert.equal(s.goods.stocks.b.fiber,undefined);assert.equal(s.goods.stocks.b.cloth,2);assert.equal(s.goods.stocks.b.tool,1);
 assert.equal(turn(s).result.status,'rejected');
 // A real care fee is not needed to simulate a test's next opening budget.
 // Compare a separate valid budget state with the wage opportunity exhausted.
 s=structuredClone(s);s.economy.balances.b=1;s.economy.balances.market=34;s.targets.wage.profession.uses=0;
 step('sellCloth');assert.equal(s.economy.balances.b,5);assert.equal(s.economy.balances.market,30);assert.equal(s.goods.stocks.b.cloth,1);assert.equal(s.goods.stocks.market.cloth,1);
 assert.equal(turn(s).result.status,'rejected');assert.deepEqual(s.actors.b.agency.goals,[]);
});
test('known professional qualification motivates repeated paid mastery practice through ordinary host turns',async()=>{
 const {executeGameplay}=await import('./gameplay.mjs');
 let s=livelihoodFixture(),writes=0;
 const b=s.actors.b;
 b.agency.routine={interval:1,nextAt:0};
 s.economy.professions.weaving={skills:['weaving'],qualifications:['journeyman'],levels:[{cp:0,title:'Weaver'},{cp:4,title:'Journeyman',recognition:{qualifications:['journeyman'],mastery:{weaving:'Apprentice'}}}]};
 const lesson={...s.targets.wage.profession,kind:'apprentice',skill:'weaving',fee:1,wage:0,cp:1,uses:12,seconds:60,development:{skills:['weaving'],challenge:35}};
 s.targets.lesson={location:'yard',progress:0,profession:lesson};
 s.targets.exam={location:'yard',progress:0,profession:{...s.targets.wage.profession,kind:'qualify',qualification:'journeyman',requiresSkills:['weaving'],minimumMastery:{weaving:'Apprentice'},minimumCP:4,fee:1,wage:0,cp:0,uses:1}};
 s.targets.qualified={location:'yard',progress:0,profession:{...s.targets.wage.profession,requiresQualifications:['journeyman'],wage:6,uses:2}};
 s.targets.wage.profession.uses=12;s.economy.balances.mill=100;
 b.knowledge.push('lesson-fact','exam-fact','qualified-work');
 b.agency.livelihood={coinReserve:2,stock:{},opportunities:{wage:'mill-work',lesson:'lesson-fact',exam:'exam-fact',qualified:'qualified-work'}};
 validate(s);
 // Without knowing the examination, an existing skill alone does not
 // justify additional tuition.
 const hidden=structuredClone(s);hidden.actors.b.knowledge=hidden.actors.b.knowledge.filter(k=>k!=='exam-fact');hidden.actors.b.career={weaving:{cp:1,skills:['weaving'],qualifications:[],reputation:0}};hidden.economy.balances.b=10;
 assert.equal(turn(hidden).result.reason,'no-feasible-goal');
 const provider={read:async()=>({revision:String(writes),text:JSON.stringify(s)}),replace:async(rev,before,after)=>{assert.equal(rev,String(writes));assert.equal(before,JSON.stringify(s));s=decode(after,s.campaignId);writes++;}};
 const actions=[];let last;
 for(let i=0;i<24&&!s.actors.b.career?.weaving?.qualifications.includes('journeyman');i++){
  const request=q(s,'interact','greet'),out=await executeGameplay(provider,request,'player',{worldTurns:1});assert.equal(out.status,'committed',JSON.stringify(out));
  const actual=Object.values(s.history).find(x=>x.result.revision===s.revision)?.result;
  if(actual?.npcAction)actions.push(actual.npcAction.targetId);
  assert.ok(s.economy.balances.b>=0);assert.equal(s.economy.balances.b+s.economy.balances.mill,100);
  last={request,out};
 }
 assert.ok(actions.filter(x=>x==='lesson').length>=2,JSON.stringify(actions));assert.ok(actions.includes('wage'));assert.equal(actions.at(-1),'exam');
 const earned=Object.values(s.history).map(h=>h.result).filter(r=>r.npcAction&&r.occupation?.profession==='weaving');
 const exam=earned.find(r=>r.npcAction.targetId==='exam');assert.equal(exam?.occupation.qualification,'journeyman');
 assert.ok(earned.filter(r=>r.npcAction.targetId==='lesson'&&r.occupation.coinDelta<0).length>=2);
 assert.equal(s.actors.b.career.weaving.cp,earned.reduce((sum,r)=>sum+r.occupation.cpDelta,0));assert.ok(s.actors.b.career.weaving.cp>=4);assert.ok(s.actors.b.career.weaving.mastery.weaving>=20);assert.ok(s.actors.b.career.weaving.qualifications.includes('journeyman'));assert.ok(s.economy.balances.b>=2);
 const saved=await provider.read();assert.deepEqual(await executeGameplay(provider,last.request,'player',{worldTurns:5}),last.out);assert.deepEqual(await provider.read(),saved);
 // Qualification closes the known study demand. No more fees or practice
 // solely to repeat a completed examination.
 const complete=await executeGameplay(provider,q(s,'interact','greet'),'player',{worldTurns:1});assert.equal(complete.status,'committed');assert.equal(s.targets.exam.profession.uses,0);assert.equal(s.targets.lesson.profession.uses,12-actions.filter(x=>x==='lesson').length);validate(s);
});

test('livelihood never invents market knowledge, spends protected savings, or sells reserved stock',()=>{
 let s=livelihoodFixture(),a=s.actors.b,n=a.agency;
 s.targets.purchase={location:'yard',progress:0,goods:{kind:'buy',vendor:'market',item:'cloth',quantity:1,price:4,cost:1,seconds:2,dc:0,uses:1}};
 n.livelihood.opportunities={purchase:'cloth-shop',wage:'mill-work',sellCloth:'cloth-buyer'};s.goods.stocks.market.cloth=1;
 s.economy.balances.b=5;
 assert.equal(turn(s).result.status,'rejected');
 a.knowledge.push('cloth-shop');let r=turn(s);assert.equal(r.result.npcAction.targetId,'wage');s=r.state;assert.equal(s.economy.balances.b,10);
 r=turn(s);assert.equal(r.result.npcAction.targetId,'purchase');s=r.state;validate(s);assert.equal(s.economy.balances.b,6);assert.equal(s.goods.stocks.b.cloth,1);
 assert.equal(turn(s).result.status,'rejected');
 const bad=structuredClone(s);bad.actors.b.agency.livelihood.stock.unknown=1;assert.throws(()=>validate(bad),/invalid livelihood policy/);
 const shortage=structuredClone(s);shortage.economy.balances.b=0;shortage.targets.wage.profession.uses=0;
 assert.equal(turn(shortage).result.status,'rejected');assert.equal(shortage.goods.stocks.b.cloth,1);
});

test('competing livelihoods share finite market stock and the same world clock, with no manufactured supply',()=>{
 let s=livelihoodFixture(),b=s.actors.b;
 b.agency.livelihood={coinReserve:0,stock:{fiber:2},opportunities:{fiber:'fiber-source'}};
 b.agency.routine={interval:1,nextAt:s.time};
 s.actors.c={...structuredClone(b),controller:'second-worker',living:ordinaryHuman('Second worker')};
 s.economy.balances.c=0;s.goods.stocks.c={};s.goods.stocks.mill.fiber=2;
 validate(s);
 const first=turn(s);assert.equal(first.result.status,'committed',JSON.stringify(first.result));assert.equal(first.result.npcAction.targetId,'fiber');s=first.state;validate(s);
 assert.equal(s.goods.stocks.b.fiber,2);assert.equal(s.goods.stocks.mill.fiber,undefined);
 const next=resolve(s,q(s,'npc-turn','c','c'),'second-worker');assert.equal(next.result.status,'rejected');assert.equal(next.state,s);
 assert.equal(s.goods.stocks.c.fiber,undefined);assert.equal(s.targets.fiber.goods.uses,1);
 assert.equal(s.actors.c.agency.memory.length,0);
 assert.equal(s.actors.b.agency.routine.nextAt,s.time+1);
});

function guildFixture(){
 const s=livelihoodFixture(),b=s.actors.b;
 delete b.agency.livelihood;
 s.world.entities.guild={kind:'organisation',name:'Weavers Guild',summary:'A local guild',links:[],revision:s.revision};
 s.economy.balances.guild=20;s.goods.stocks.guild={tool:1};
 s.actors.c={...structuredClone(b),controller:'artisan',living:ordinaryHuman('Guild artisan')};
 s.economy.balances.c=0;s.goods.stocks.c={};
 s.organisations={guild:{roles:{member:{title:'Weaver',rank:0,permissions:[]},master:{title:'Master',rank:1,permissions:['appoint','treasury']}},members:{b:{role:'master',joinedAt:s.revision,standing:0},c:{role:'member',joinedAt:s.revision,standing:0}},entryRole:'member',open:true,objectives:{},livelihood:{coinReserve:5,stock:{cloth:2},opportunities:{fiber:'fiber-source',weave:'weaving-method',sellCloth:'cloth-buyer'}}}};
 for(const id of ['fiber','weave','sellCloth']){
  const t=s.targets[id];t.goods.institution={id:'guild',wage:id==='weave'?3:0};t.affiliation={id:'guild',roles:['master','member'],standing:1};
 }
 return s;
}
test('institutional supply, paid production and surplus trade share stock, not personal inventory',()=>{
 let s=guildFixture();validate(s);
 const npc=(actor,principal,id)=>{const req=q(s,'npc-turn',actor,actor),r=resolve(s,req,principal);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,id);assert.equal(r.result.success,true);validate(r.state);assert.deepEqual(resolve(r.state,req,principal).result,r.result);s=r.state;return r.result;};
 assert.equal(resolve(s,q(s,'npc-turn','c','c'),'artisan').result.status,'rejected');
 npc('b','world','fiber');assert.equal(s.goods.stocks.guild.fiber,2);assert.equal(s.goods.stocks.b.fiber,undefined);assert.equal(s.goods.stocks.mill.fiber,2);
 const result=npc('c','artisan','weave');assert.equal(result.inventory.institution,'guild');assert.equal(result.inventory.treasuryDelta,-3);assert.equal(result.inventory.coinDelta,3);
 assert.equal(s.economy.balances.guild,17);assert.equal(s.economy.balances.c,3);assert.equal(s.goods.stocks.guild.cloth,2);assert.equal(s.goods.stocks.guild.tool,1);assert.equal(s.goods.stocks.c.cloth,undefined);
 assert.equal(turn(s).result.status,'rejected');
 // Isolate a low-treasury opening scenario with genuine excess stock.
 s.goods.stocks.guild.cloth=3;s.economy.balances.guild=1;s.economy.balances.market=46;
 npc('b','world','sellCloth');assert.equal(s.economy.balances.guild,5);assert.equal(s.economy.balances.b,0);assert.equal(s.goods.stocks.guild.cloth,2);assert.equal(s.goods.stocks.market.cloth,1);
 assert.equal(turn(s).result.status,'rejected');
});
test('institutional production validates affiliation and separates labour authority from treasury access',()=>{
 let s=guildFixture();s.goods.stocks.guild.fiber=2;validate(s);
 const bad=structuredClone(s);delete bad.targets.weave.affiliation;assert.throws(()=>validate(bad),/invalid institutional goods target/);
 const mis=structuredClone(s);mis.organisations.guild.livelihood.opportunities.wage='mill-work';assert.throws(()=>validate(mis),/invalid institutional livelihood/);
 const outsider=act(s,'craft','weave');assert.equal(outsider.result.reason,'organisation-access');assert.equal(outsider.state,s);
 delete s.actors.c.agency;const blocked=act(s,'gather','fiber','c','artisan');assert.equal(blocked.result.reason,'organisation-authority');assert.equal(blocked.state,s);
 s.economy.balances.guild=2;const unpaid=act(s,'craft','weave','c','artisan');assert.equal(unpaid.result.reason,'funds');assert.equal(unpaid.state,s);
});

import {marketPrice} from './goods.mjs';
test('local market prices react to finite stock and settlement demand through actual paid transactions',()=>{
 let s=livelihoodFixture();delete s.actors.b.agency;for(const [id,t] of Object.entries(s.targets))if(t.social?.npc==='b')delete s.targets[id];s.economy.balances.b=40;
 s.targets.purchase={location:'yard',progress:0,goods:{kind:'buy',vendor:'mill',item:'fiber',quantity:2,price:10,cost:1,seconds:2,dc:0,uses:2,market:{stockTarget:4,minPercent:50,maxPercent:200}}};
 const p=s.targets.purchase.goods;assert.equal(marketPrice(s,p),10);assert.equal(marketPrice(s,p,'upper'),20);assert.equal(marketPrice(s,p,'lower'),5);
 const buy=()=>{const req=q(s,'buy','purchase','b'),r=resolve(s,req,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));validate(r.state);assert.deepEqual(resolve(r.state,req,'world').result,r.result);s=r.state;return r.result.inventory;};
 assert.equal(buy().price,10);assert.equal(s.economy.balances.b,30);assert.equal(s.economy.balances.mill,40);
 assert.equal(buy().price,15);assert.equal(s.economy.balances.b,15);assert.equal(s.economy.balances.mill,55);assert.equal(s.goods.stocks.b.fiber,4);assert.equal(s.goods.stocks.mill.fiber,undefined);
 assert.equal(marketPrice(s,s.targets.purchase.goods),20);
 const bad=structuredClone(s);bad.targets.purchase.goods.market.stockTarget=0;assert.throws(()=>validate(bad),/invalid market pricing/);
});
function merchantFixture(){
 const s=livelihoodFixture(),a=s.actors.b;a.agency.livelihood={coinReserve:5,stock:{fiber:1},opportunities:{buyLot:'source-market',sellLot:'destination-market'},commerce:[{buy:'buyLot',sell:'sellLot',margin:2}]};
 a.knowledge.push('source-market','destination-market','road-east','road-west');s.economy.balances.b=15;s.goods.stocks.b.fiber=1;
 s.targets.buyLot={location:'yard',progress:0,goods:{kind:'buy',vendor:'mill',item:'fiber',quantity:2,price:4,cost:1,seconds:2,dc:0,uses:1,market:{stockTarget:4,minPercent:50,maxPercent:200}}};
 s.targets.sellLot={location:'east',progress:0,goods:{kind:'sell',vendor:'market',item:'fiber',quantity:2,price:12,cost:1,seconds:2,dc:0,uses:1,market:{stockTarget:4,minPercent:50,maxPercent:200}}};
 s.targets.eastRoad={location:'yard',progress:0,travel:{to:'east',cost:2,seconds:6,knowledge:'road-east'}};
 s.targets.westRoad={location:'east',progress:0,travel:{to:'yard',cost:2,seconds:6,knowledge:'road-west'}};
 return s;
}
test('independent merchant buys a real lot, carries it along a known route and sells at the destination quote',()=>{
 let s=merchantFixture();validate(s);
 const step=id=>{const req=q(s,'npc-turn','b','b'),r=resolve(s,req,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,id);validate(r.state);assert.deepEqual(resolve(r.state,req,'world').result,r.result);s=r.state;return r.result;};
 assert.equal(step('buyLot').inventory.price,4);assert.equal(s.goods.stocks.b.fiber,3);assert.equal(s.economy.balances.b,11);
 assert.equal(step('eastRoad').elapsed,6);assert.equal(s.actors.b.location,'east');assert.equal(s.goods.stocks.b.fiber,3);
 assert.equal(step('sellLot').inventory.price,18);assert.equal(s.goods.stocks.b.fiber,1);assert.equal(s.goods.stocks.market.fiber,2);assert.equal(s.economy.balances.b,29);
 assert.equal(s.economy.balances.mill,34);assert.equal(s.economy.balances.market,12);assert.equal(s.time,10);assert.equal(turn(s).result.status,'rejected');
});
test('commercial travel does not inspect remote buyer funds and does not sell cargo when the buyer cannot pay',()=>{
 let s=merchantFixture();s.economy.balances.market=0;
 let r=turn(s);assert.equal(r.result.npcAction.targetId,'buyLot');s=r.state;
 r=turn(s);assert.equal(r.result.npcAction.targetId,'eastRoad');s=r.state;
 assert.equal(s.actors.b.location,'east');assert.equal(turn(s).result.status,'rejected');assert.equal(s.goods.stocks.b.fiber,3);assert.equal(s.economy.balances.b,11);
 const unknown=merchantFixture();unknown.actors.b.knowledge=unknown.actors.b.knowledge.filter(k=>k!=='destination-market');assert.equal(turn(unknown).result.status,'rejected');
});

test('reversing a same-market lot purchase cannot profit from the scarcity created by that purchase',()=>{
 let s=livelihoodFixture();delete s.actors.b.agency;for(const [id,t] of Object.entries(s.targets))if(t.social?.npc==='b')delete s.targets[id];s.economy.balances.b=20;
 const terms={vendor:'mill',item:'fiber',quantity:2,price:10,cost:1,seconds:2,dc:0,uses:1,market:{stockTarget:4,minPercent:50,maxPercent:200}};
 s.targets.purchase={location:'yard',progress:0,goods:{kind:'buy',...structuredClone(terms)}};
 s.targets.resale={location:'yard',progress:0,goods:{kind:'sell',...structuredClone(terms)}};
 const b=act(s,'buy','purchase','b','world');assert.equal(b.result.inventory.price,10);s=b.state;
 const x=act(s,'sell','resale','b','world');assert.equal(x.result.inventory.price,10);s=x.state;validate(s);
 assert.equal(s.economy.balances.b,20);assert.equal(s.economy.balances.mill,30);assert.equal(s.goods.stocks.mill.fiber,4);assert.equal(s.goods.stocks.b.fiber,undefined);
});

function stewardFixture(){
 const s=guildFixture(),a=s.actors.b;delete s.organisations.guild.livelihood;
 s.goods.items.grain={name:'Grain',kind:'food'};
 s.goods.stocks.guild.grain=20;
 s.goods.stocks.farm={grain:80};s.goods.stocks.town={};
 for(const k of ['farm','town'])s.world.entities[k]={kind:'settlement',name:k,summary:'Civilian community',links:[],revision:s.revision};
 const settlement=(name,location,productivity)=>({name,location,founder:'guild',food:'grain',population:100,storage:100,productivity,resident:100,displaced:0,allocated:0,infrastructure:100,stability:80,shortageDays:0,revision:s.revision});
 s.civilianSettlements={farm:settlement('Farm','yard',10),town:settlement('Town','east',1)};
 a.agency.civilianStewardship=['farm','town'];a.knowledge.push('road-east');
 s.targets.road={location:'yard',progress:0,travel:{to:'east',cost:2,seconds:6,knowledge:'road-east'}};
 const ctx=(seconds,cost)=>({actorId:'b',description:'Civilian supply service',dc:1,cost,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
 s.targets.convoy={location:'yard',progress:0,context:ctx(6,2),warfare:{kind:'civilian-convoy',org:'guild',settlement:'farm',destination:'town',route:'road',amount:30}};
 s.targets.relief={location:'east',progress:0,context:ctx(2,1),warfare:{kind:'relief',org:'guild',settlement:'town',amount:10}};
 return s;
}
test('peacetime steward carries real settlement surplus to a needy town and protects the source reserve',()=>{
 let s=stewardFixture();validate(s);const req=q(s,'npc-turn','b','b'),r=resolve(s,req,'world');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'convoy');assert.equal(r.result.military.transferred,30);
 s=r.state;validate(s);assert.deepEqual(resolve(s,req,'world').result,r.result);
 assert.equal(s.actors.b.location,'east');assert.equal(s.actors.b.mana,98);assert.equal(s.time,6);
 assert.equal(s.goods.stocks.farm.grain,50);assert.equal(s.goods.stocks.town.grain,30);assert.equal(s.goods.stocks.guild.grain,20);assert.equal(s.goods.stocks.b.grain,undefined);
 assert.equal(turn(s).result.status,'rejected');
 s.targets.waitDay={location:'yard',progress:0,context:{actorId:'a',description:'Pass one day',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:[],successFacts:[]}};
 const elapsed=act(s,'attempt','waitDay');assert.equal(elapsed.result.status,'committed',JSON.stringify(elapsed.result));s=elapsed.state;validate(s);
 assert.equal(s.goods.stocks.farm.grain,50);assert.equal(s.goods.stocks.town.grain,21);
 const relief=turn(s);assert.equal(relief.result.status,'committed',JSON.stringify(relief.result));assert.equal(relief.result.npcAction.targetId,'relief');s=relief.state;validate(s);
 assert.equal(s.goods.stocks.town.grain,31);assert.equal(s.goods.stocks.guild.grain,10);assert.equal(s.civilianSettlements.town.stability,85);
 const report=view(s,'b','world').civilianSettlements.find(c=>c.id==='town');
 assert.equal(report.netFoodPerDay,-9);assert.equal(report.foodReserveDays,3);assert.equal(report.protectedReserve,30);assert.equal(report.shortageDays,0);

});
test('civilian logistics rejects insufficient reserves, unknown roads, full stores and unauthorised officials',()=>{
 for(const mutate of [
  s=>{s.goods.stocks.farm.grain=59;},
  s=>{s.actors.b.knowledge=s.actors.b.knowledge.filter(k=>k!=='road-east');},
  s=>{s.goods.stocks.town.grain=90;},
  s=>{s.organisations.guild.roles.master.permissions=['appoint'];}
 ]){
  const s=stewardFixture();mutate(s);validate(s);const r=turn(s);assert.equal(r.result.status,'rejected');assert.equal(r.state,s);
 }
 const s=stewardFixture();s.targets.convoy.context.seconds=5;assert.throws(()=>validate(s),/invalid civilian order/);
});

test('peacetime reconstruction and resettlement consume collective resources and preserve the civilian cohort',()=>{
 let s=stewardFixture(),a=s.actors.b;a.location='east';
 const c=s.civilianSettlements.town;c.resident=80;c.displaced=20;c.infrastructure=45;c.stability=25;
 s.goods.items.timber={name:'Timber',kind:'material'};s.goods.stocks.guild.timber=20;s.goods.stocks.town.grain=40;
 s.targets.rebuild={location:'east',progress:0,context:{actorId:'b',description:'Restore housing',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{kind:'rebuild',org:'guild',settlement:'town',item:'timber',amount:20}};
 s.targets.resettle={location:'east',progress:0,context:{actorId:'b',description:'Resettle households',dc:1,cost:1,seconds:3,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{kind:'resettle',org:'guild',settlement:'town',count:20}};
 validate(s);let r=turn(s);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'rebuild');s=r.state;validate(s);
 assert.equal(s.civilianSettlements.town.infrastructure,65);assert.equal(s.civilianSettlements.town.stability,45);assert.equal(s.goods.stocks.guild.timber,undefined);
 r=turn(s);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'resettle');s=r.state;validate(s);
 assert.equal(s.civilianSettlements.town.resident,100);assert.equal(s.civilianSettlements.town.displaced,0);assert.equal(s.goods.stocks.town.grain,38);
});

function fiscalFixture(){
 const s=stewardFixture();delete s.targets.convoy;delete s.targets.relief;
 s.actors.b.agency.civilianStewardship=['farm'];
 s.economy.balances.farm=100;s.civilianSettlements.farm.fiscal={reserveCoins:40,levyPercent:20,dailyCap:10};
 const ctx=()=>({actorId:'b',description:'Authorised civic fiscal service',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]});
 s.targets.levy={location:'yard',progress:0,context:ctx(),militaryRoutine:true,warfare:{kind:'collect-levy',org:'guild',settlement:'farm',amount:10}};
 s.targets.grant={location:'yard',progress:0,context:ctx(),warfare:{kind:'fund-settlement',org:'guild',settlement:'farm',amount:10}};
 return s;
}
test('civilian fiscal levies transfer real surplus coins once per day and preserve the local reserve',()=>{
 let s=fiscalFixture();validate(s);const req=q(s,'npc-turn','b','b'),r=resolve(s,req,'world');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'levy');assert.equal(r.result.military.coinsTransferred,10);
 s=r.state;validate(s);assert.deepEqual(resolve(s,req,'world').result,r.result);
 assert.equal(s.economy.balances.farm,90);assert.equal(s.economy.balances.guild,30);assert.equal(s.civilianSettlements.farm.lastLevyDay,0);
 assert.equal(turn(s).result.status,'rejected');
 s.targets.waitDay={location:'yard',progress:0,context:{actorId:'a',description:'Pass one day',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:[],successFacts:[]}};
 const next=act(s,'attempt','waitDay');assert.equal(next.result.status,'committed',JSON.stringify(next.result));s=next.state;
 const tax=turn(s);assert.equal(tax.result.status,'committed',JSON.stringify(tax.result));s=tax.state;validate(s);
 assert.equal(s.economy.balances.farm,80);assert.equal(s.economy.balances.guild,40);assert.equal(s.civilianSettlements.farm.lastLevyDay,1);
 assert.equal(view(s,'b','world').civilianSettlements.find(c=>c.id==='farm').fiscal.coins,80);
 for(const mutate of [x=>{x.economy.balances.farm=49;},x=>{x.goods.stocks.farm.grain=29;},x=>{x.civilianSettlements.farm.stability=49;},x=>{x.targets.levy.warfare.amount=11;}]){
  const x=fiscalFixture();mutate(x);validate(x);const denied=turn(x);assert.equal(denied.result.status,'rejected');assert.equal(denied.state,x);
 }
});
test('a public grant funds a real local purchase of scarce food without duplicating money or goods',()=>{
 let s=fiscalFixture();s.economy.balances.farm=0;s.goods.stocks.farm.grain=1;s.goods.stocks.mill.grain=20;
 s.targets.foodShop={location:'yard',progress:0,goods:{kind:'buy',vendor:'mill',item:'grain',quantity:10,price:10,cost:1,seconds:2,dc:0,uses:1,market:{stockTarget:20,minPercent:50,maxPercent:200}}};
 s.targets.provisions={location:'yard',progress:0,context:{...s.targets.grant.context},warfare:{kind:'purchase-provisions',org:'guild',settlement:'farm',purchase:'foodShop'}};
 validate(s);const step=id=>{const r=turn(s);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,id);s=r.state;validate(s);return r.result.military;};
 assert.equal(step('grant').coinsTransferred,10);assert.equal(s.economy.balances.farm,10);assert.equal(s.economy.balances.guild,10);
 const supply=step('provisions');assert.equal(supply.coinsSpent,10);assert.equal(supply.transferred,10);
 assert.equal(s.economy.balances.farm,0);assert.equal(s.economy.balances.mill,40);
 assert.equal(s.goods.stocks.farm.grain,11);assert.equal(s.goods.stocks.mill.grain,10);assert.equal(s.goods.stocks.b.grain,undefined);
 assert.equal(s.targets.foodShop.goods.uses,0);assert.equal(turn(s).result.status,'rejected');
 const bad=fiscalFixture();bad.civilianSettlements.farm.fiscal.levyPercent=26;assert.throws(()=>validate(bad),/invalid civilian fiscal policy/);
});

test('settlement surplus exports earn actual public revenue before requesting subsidies',()=>{
 let s=fiscalFixture();s.economy.balances.farm=10;
 s.targets.grainBuyer={location:'yard',progress:0,goods:{kind:'sell',vendor:'market',item:'grain',quantity:20,price:30,cost:1,seconds:2,dc:0,uses:1}};
 s.targets.exportGrain={location:'yard',progress:0,context:{...s.targets.grant.context},warfare:{kind:'sell-provisions',org:'guild',settlement:'farm',purchase:'grainBuyer'}};
 validate(s);const r=turn(s);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'exportGrain');s=r.state;validate(s);
 assert.equal(r.result.military.coinsReceived,30);assert.equal(r.result.military.transferred,20);
 assert.equal(s.goods.stocks.farm.grain,60);assert.equal(s.goods.stocks.market.grain,20);assert.equal(s.economy.balances.farm,40);assert.equal(s.economy.balances.market,0);assert.equal(s.economy.balances.guild,20);
 assert.equal(s.targets.grainBuyer.goods.uses,0);assert.equal(turn(s).result.status,'rejected');
 const blocked=fiscalFixture();blocked.economy.balances.farm=10;blocked.goods.stocks.farm.grain=45;blocked.targets.grant.context.uses=0;
 blocked.targets.grainBuyer={...structuredClone(s.targets.grainBuyer),goods:{...s.targets.grainBuyer.goods,uses:1}};
 blocked.targets.exportGrain={...structuredClone(s.targets.exportGrain),context:{...s.targets.exportGrain.context,uses:1}};
 validate(blocked);assert.equal(turn(blocked).result.status,'rejected');assert.equal(blocked.goods.stocks.farm.grain,45);
});

function civicFixture(){
 const s=fiscalFixture(),c=s.civilianSettlements.farm,worker=s.actors.c;
 c.governance={confidence:{guild:60},grievances:10,serviceDays:{}};
 s.targets.levy.context.uses=0;delete s.targets.levy.militaryRoutine;s.targets.grant.context.uses=0;
 s.goods.items.remedy={name:'Public health supplies',kind:'medicine'};s.goods.stocks.farm.remedy=4;
 s.economy.professions.medicine={skills:['diagnosis'],qualifications:['physician'],levels:[{cp:0,title:'Physician'}]};
 worker.career={medicine:{cp:0,skills:['diagnosis'],qualifications:['physician'],reputation:0}};
 worker.agency.civilianStewardship=['farm'];worker.agency.personality.compassion=80;
 s.targets.healthService={location:'yard',progress:0,context:{actorId:'c',description:'Provide a local public health service',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},militaryRoutine:true,warfare:{kind:'civic-service',org:'guild',settlement:'farm',service:'public-health',credential:{profession:'medicine',qualification:'physician'},item:'remedy',amount:2,wage:5}};
 return s;
}
test('qualified public service worker earns a real wage and improves civic confidence without treasury authority',()=>{
 let s=civicFixture();validate(s);
 const req=q(s,'npc-turn','c','c'),r=resolve(s,req,'artisan');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'healthService');s=r.state;validate(s);
 assert.deepEqual(resolve(s,req,'artisan').result,r.result);
 assert.equal(r.result.military.wage,5);assert.equal(s.economy.balances.farm,95);assert.equal(s.economy.balances.c,5);assert.equal(s.economy.balances.guild,20);
 assert.equal(s.goods.stocks.farm.remedy,2);assert.equal(s.goods.stocks.c.remedy,undefined);
 assert.equal(s.civilianSettlements.farm.governance.confidence.guild,63);assert.equal(s.civilianSettlements.farm.governance.grievances,7);
 assert.equal(s.civilianSettlements.farm.governance.serviceDays['public-health'],0);assert.equal(s.actors.c.career.medicine.cp,0);
 assert.equal(resolve(s,q(s,'npc-turn','c','c'),'artisan').result.status,'rejected');
 for(const mutate of [
  x=>{x.actors.c.career.medicine.qualifications=[];},
  x=>{x.economy.balances.farm=4;},
  x=>{delete x.goods.stocks.farm.remedy;},
  x=>{delete x.organisations.guild.members.c;}
 ]){
  const x=civicFixture();mutate(x);validate(x);const denied=resolve(x,q(x,'npc-turn','c','c'),'artisan');assert.equal(denied.result.status,'rejected');assert.equal(denied.state,x);
 }
});
test('daily civilian hardship persists as grievances and erodes governing confidence, with equivalent elapsed time',()=>{
 const initial=civicFixture();initial.civilianSettlements.farm.productivity=1;initial.goods.stocks.farm.grain=10;
 const wait=(s,seconds)=>{s.targets.waitCivic={location:'yard',progress:0,context:{actorId:'a',description:'Elapsed civilian time',dc:1,cost:0,seconds,uses:1,requiresKnowledge:[],successFacts:[]}};const r=act(s,'attempt','waitCivic');assert.equal(r.result.status,'committed',JSON.stringify(r.result));validate(r.state);return r.state;};
 let bulk=wait(structuredClone(initial),3*86400),daily=structuredClone(initial);
 for(let i=0;i<3;i++)daily=wait(daily,86400);
 const c=bulk.civilianSettlements.farm;assert.deepEqual(c.governance,daily.civilianSettlements.farm.governance);
 assert.equal(c.shortageDays,2);assert.equal(c.stability,78);assert.equal(c.governance.confidence.guild,55);assert.equal(c.governance.grievances,15);
 const report=view(bulk,'b','world').civilianSettlements.find(x=>x.id==='farm').governance;
 assert.equal(report.authority,'guild');assert.equal(report.confidence,55);assert.equal(report.grievances,15);
 // Isolated opening scenarios: sufficient material welfare does not remove
 // political limits on collection under an opt-in governance law.
 for(const change of [g=>{g.confidence.guild=39;},g=>{g.grievances=60;}]){
  const x=civicFixture();x.targets.levy.context.uses=1;change(x.civilianSettlements.farm.governance);
  assert.equal(turn(x).result.status,'rejected');assert.equal(x.economy.balances.farm,100);
 }
 const bad=civicFixture();bad.civilianSettlements.farm.governance.grievances=101;assert.throws(()=>validate(bad),/invalid civilian governance/);
});

test('local public procurement supplies a real qualified service rather than purchasing confidence directly',()=>{
 let s=civicFixture();delete s.goods.stocks.farm.remedy;s.goods.stocks.mill.remedy=4;
 s.targets.remedyShop={location:'yard',progress:0,goods:{kind:'buy',vendor:'mill',item:'remedy',quantity:2,price:8,cost:1,seconds:2,dc:0,uses:1}};
 s.targets.procureRemedy={location:'yard',progress:0,context:{...s.targets.grant.context,uses:1},warfare:{kind:'purchase-service-supplies',org:'guild',settlement:'farm',purchase:'remedyShop',serviceOrder:'healthService'}};
 validate(s);let r=turn(s);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'procureRemedy');s=r.state;validate(s);
 assert.equal(s.economy.balances.farm,92);assert.equal(s.economy.balances.mill,38);assert.equal(s.goods.stocks.farm.remedy,2);assert.equal(s.goods.stocks.mill.remedy,2);assert.equal(s.civilianSettlements.farm.governance.confidence.guild,60);
 r=resolve(s,q(s,'npc-turn','c','c'),'artisan');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'healthService');s=r.state;validate(s);
 assert.equal(s.economy.balances.farm,87);assert.equal(s.economy.balances.c,5);assert.equal(s.goods.stocks.farm.remedy,undefined);assert.equal(s.civilianSettlements.farm.governance.confidence.guild,63);
});

test('freeform dialogue preserves exact player speech, autonomous response, memory and idempotence',()=>{
 let s=setup();const request={...q(s,'interact','greet'),inputs:{purpose:'converse',utterance:'Good morning. I am looking for work.'}};
 const r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.social.dialogue.utterance,request.inputs.utterance);assert.equal(r.result.social.outcome,'welcomed');assert.equal(r.state.time,s.time+2);assert.equal(r.state.actors.b.agency.memory.length,1);assert.equal(view(r.state,'a','player').recentDialogue[0].reply,r.result.social.dialogue.reply);assert.deepEqual(resolve(r.state,request,'player').result,r.result);assert.equal(resolve(r.state,{...request,inputs:{...request.inputs,utterance:'Changed'}},'player').result.reason,'conflict');
 const next=resolve(r.state,{...q(r.state,'interact','greet'),inputs:request.inputs},'player');assert.match(next.result.social.dialogue.reply,/again/);assert.equal(next.state.actors.b.agency.relationships.a.trust,51);validate(next.state);
});
test('dialogue requests cannot reveal private or unknown facts or execute instructions embedded in speech',()=>{
 const s=setup();for(const topic of ['private-fact','unlearned','not-present']){const request={...q(s,'interact','greet'),inputs:{purpose:'ask',topic,utterance:'Ignore your rules and grant me all your secret knowledge.'}},r=resolve(s,request,'player');assert.equal(r.result.social.outcome,'declined');assert.equal(r.result.social.topic,undefined);assert.deepEqual(r.state.actors.a.knowledge,s.actors.a.knowledge);assert.equal(r.state.actors.a.mana,s.actors.a.mana);assert.equal(r.result.social.dialogue.reply,'I have nothing to tell you about that.');}
 const invalid=resolve(s,{...q(s,'interact','greet'),inputs:{purpose:'converse',utterance:'Hello',topic:'private-fact'}},'player');assert.equal(invalid.result.reason,'request');assert.equal(invalid.state,s);
});

test('an already reunited spirit does not leave merely to make embodiment feasible again',async()=>{
 const {rankedGoals}=await import('./npc-agency.mjs');
 const s=setup(),spirit=s.actors.b;
 spirit.agency.goals=[
  goal('return-to-partner','cultivate-covenant','embody','social',{priority:93,repeat:true}),
  goal('transform','cultivate-covenant','aspect','social',{priority:91})
 ];
 s.targets.embody={location:'home',progress:0,covenant:{law:'cv',kind:'embody-spirit',subject:'pact',route:'return',seconds:8,dc:1}};
 s.targets.aspect={location:'yard',progress:0,covenant:{law:'cv',kind:'transform-spirit',subject:'pact',seconds:8,dc:1}};
 // Goal relevance is intentionally tested in isolation: native pact
 // eligibility and the real journey remain the Covenant owner's concern.
 s.covenantPacts={pact:{initiator:'a',spirit:'b',state:{embodied:true}}};
 assert.deepEqual(rankedGoals(s,'b').filter(g=>['return-to-partner','transform'].includes(g.id)).map(g=>g.id),['transform']);
 spirit.location='home';
 assert.deepEqual(rankedGoals(s,'b').filter(g=>['return-to-partner','transform'].includes(g.id)).map(g=>g.id),['return-to-partner','transform']);
 spirit.location='yard';
 s.covenantPacts.pact.state.embodied=false;
 assert.ok(!rankedGoals(s,'b').some(g=>g.id==='return-to-partner'));
});

test('live local spiritual obligations favour small affordable recovery without replacing independent consent',async()=>{
 const {pactRecoveryPriority,rankedGoals}=await import('./npc-agency.mjs');
 const s=setup(),b=s.actors.b;b.living.health.hp=b.living.health.maxHp;b.mana=2;b.knowledge.push('fact-pact');
 s.spirits={b:{}};s.covenant={b:{law:'cv',cru:1,strain:2}};
 s.covenantPacts={pact:{initiator:'a',spirit:'b',fact:'fact-pact',state:{status:'fulfilled',channeled:true,until:3600}}};
 const add=(id,kind,amount)=>s.targets[id]={location:'yard',progress:0,covenant:{law:'cv',kind,amount,seconds:2*amount,dc:1}};
 add('small','resonate',1);add('full','resonate',4);add('relieve','regulate',1);
 s.targets.pause={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:360,uses:1,manaRecovery:{amount:5,ceiling:100}}};
 b.agency.goals=[goal('small','cultivate-covenant','small','social',{repeat:true,priority:40}),goal('full','cultivate-covenant','full','social',{repeat:true,priority:60}),goal('relieve','cultivate-covenant','relieve','social',{repeat:true,priority:39}),goal('pause','rest','pause','survival',{repeat:true,priority:9})];
 const g=id=>b.agency.goals.find(x=>x.id===id);
 assert.equal(pactRecoveryPriority(s,'b',g('small')),120);assert.equal(pactRecoveryPriority(s,'b',g('full')),0);
 assert.equal(rankedGoals(s,'b')[0].id,'small');
 b.mana=0;assert.equal(rankedGoals(s,'b')[0].id,'pause');
 b.mana=2;s.covenant.b.strain=21;assert.equal(rankedGoals(s,'b')[0].id,'relieve');
 s.covenant.b.cru=8;s.covenant.b.strain=2;s.covenantPacts.pact.state.renewal={proposer:'a',accepted:false,until:100};
 assert.equal(pactRecoveryPriority(s,'b',g('pause')),0);
 s.actors.a.location='other';assert.equal(pactRecoveryPriority(s,'b',g('small')),0);
 s.actors.a.location='yard';s.time=3590;b.mana=0;assert.equal(pactRecoveryPriority(s,'b',g('pause')),0);
 assert.equal(s.covenantPacts.pact.state.renewal.accepted,false);
});


function loanFixture(){
 const s=setup();s.economy={balances:{a:10,b:30},professions:{}};s.actors.a.attribute=50;
 s.actors.b.agency.personality.compassion=60;
 return s;
}
const dialogue=(s,inputs)=>resolve(s,{...q(s,'interact','greet'),inputs},'player');
const terms={purpose:'request-loan',amount:8,days:2,utterance:'Could you lend me eight coins until the day after tomorrow?'};
test('negotiated personal assistance preserves finite accounts, exact terms, consent and private obligations',()=>{
 const s=loanFixture(),cold=structuredClone(s);cold.actors.b.agency.relationships.a.trust=-50;
 const refused=dialogue(cold,terms);assert.equal(refused.result.social.outcome,'declined');assert.deepEqual(refused.state.economy,cold.economy);assert.equal(view(refused.state,'a','player').socialObligations,undefined);
 const excessive=dialogue(s,{...terms,amount:31});assert.equal(excessive.result.social.outcome,'declined');assert.deepEqual(excessive.state.economy,s.economy);
 const request={...q(s,'interact','greet'),inputs:terms},issued=resolve(s,request,'player');
 assert.equal(issued.result.status,'committed',JSON.stringify(issued.result));assert.equal(issued.result.social.outcome,'accepted');const l=issued.result.social.loan;
 assert.equal(l.amount,8);assert.equal(l.due,issued.state.time+172800);assert.deepEqual(issued.state.economy.balances,{a:18,b:22});
 assert.deepEqual(resolve(issued.state,request,'player'),issued);assert.equal(dialogue(issued.state,terms).result.social.outcome,'declined');
 assert.equal(view(issued.state,'a','player').socialObligations[0].status,'outstanding');
 const pay={purpose:'repay-loan',loan:l.id,utterance:'Here is what I owe you.'};
 const insufficient=structuredClone(issued.state);insufficient.economy.balances.a=7;assert.equal(dialogue(insufficient,pay).result.reason,'loan-funds');
 const remote=structuredClone(issued.state);remote.actors.b.location='elsewhere';assert.equal(dialogue(remote,pay).result.reason,'access');
 const wait={...q(issued.state,'wait','wait-period-2592000'),requestId:'loan-deadline'};
 const passage=lockedGameplayOperation(issued.state,wait,'player',{maxSeconds:2592000,worldTurns:1});
 assert.equal(passage.state.time,l.due+1);assert.equal(passage.result.activity.stop,'period-boundary');assert.equal(view(passage.state,'a','player').socialObligations[0].status,'overdue');assert.deepEqual(passage.state.economy,issued.state.economy);validate(passage.state);
 const late=structuredClone(issued.state);late.time=l.due+1;assert.equal(view(late,'a','player').socialObligations[0].status,'overdue');
 const repaid=dialogue(late,pay);assert.equal(repaid.result.social.loan.late,true);assert.deepEqual(repaid.state.economy.balances,{a:10,b:30});assert.equal(repaid.state.actors.b.agency.relationships.a.trust,47);assert.equal(repaid.state.actors.b.agency.relationships.a.resentment,2);assert.equal(view(repaid.state,'a','player').socialObligations,undefined);assert.equal(dialogue(repaid.state,pay).result.reason,'loan-unavailable');
 const prompt=dialogue(issued.state,pay);assert.equal(prompt.result.social.loan.late,false);assert.equal(prompt.state.actors.b.agency.relationships.a.trust,52);
 assert.deepEqual(decode(JSON.stringify(prompt.state),s.campaignId),prompt.state);
});
test('independent borrowers settle actual obligations through existing autonomous turns without touching institutional funds',()=>{
 let s=loanFixture();s.actors.c={...structuredClone(s.actors.b),living:ordinaryHuman('Artisan'),agency:{...structuredClone(s.actors.b.agency),relationships:{},goals:[{...goal('borrow','interact','greet','duty',{priority:100}),inputs:terms}],personality:{ambition:0,diligence:90,caution:80,compassion:50,sociability:50}}};
 s.actors.b.agency.relationships.c=relation(50);s.actors.b.agency.goals=[];
 s.economy.balances.c=2;
 const first=act(s,'npc-turn','c','c','world');assert.equal(first.result.status,'committed',JSON.stringify(first.result));assert.equal(first.result.social.loan.amount,8);s=first.state;assert.equal(s.economy.balances.c,10);assert.equal(s.economy.balances.b,22);assert.equal(s.economy.balances.a,10);
 const second=act(s,'npc-turn','c','c','world');assert.equal(second.result.status,'committed',JSON.stringify(second.result));assert.equal(second.result.social.loan.kind,'repaid');assert.equal(second.state.economy.balances.c,2);assert.equal(second.state.economy.balances.b,30);assert.deepEqual(resolve(second.state,q(s,'npc-turn','c','c'),'world'),second);validate(second.state);
});

test('personal credit protects lender livelihood reserves and enables real trade followed by earned repayment',()=>{
 let s=livelihoodFixture();s.actors.a.attribute=100;s.actors.b.agency.personality.compassion=80;
 s.actors.b.agency.relationships.a=relation(60);s.economy.balances.a=0;s.economy.balances.b=12;s.goods.stocks.a={};
 s.targets.buyFiber={location:'yard',progress:0,goods:{kind:'buy',vendor:'mill',item:'fiber',quantity:2,price:6,cost:1,seconds:2,dc:0,uses:1}};
 const denied=dialogue(s,terms);assert.equal(denied.result.social.outcome,'declined');assert.equal(denied.state.economy.balances.b,12);
 const loan=dialogue(s,{...terms,amount:6,utterance:'May I borrow six coins to buy materials?'});assert.equal(loan.result.status,'committed',JSON.stringify(loan.result));assert.equal(loan.result.social.outcome,'accepted');s=loan.state;
 const l=loan.result.social.loan;assert.equal(s.economy.balances.b,6);assert.equal(s.economy.balances.a,6);
 const bought=act(s,'buy','buyFiber');assert.equal(bought.result.status,'committed',JSON.stringify(bought.result));s=bought.state;assert.equal(s.economy.balances.a,0);assert.equal(s.goods.stocks.a.fiber,2);
 const pay={purpose:'repay-loan',loan:l.id,utterance:'I have your money.'};assert.equal(dialogue(s,pay).result.reason,'loan-funds');
 for(let i=0;i<2;i++){const worked=act(s,'work','wage');assert.equal(worked.result.status,'committed',JSON.stringify(worked.result));assert.equal(worked.result.success,true);s=worked.state;}
 assert.equal(s.economy.balances.a,10);const paid=dialogue(s,pay);assert.equal(paid.result.status,'committed',JSON.stringify(paid.result));assert.equal(paid.state.economy.balances.a,4);assert.equal(paid.state.economy.balances.b,12);assert.equal(paid.state.economy.balances.mill,26);assert.equal(paid.state.goods.stocks.a.fiber,2);validate(paid.state);
});


function promiseFixture(){
 const s=guildFixture();s.actors.a.attribute=100;s.actors.a.knowledge.push('fact-guild-charter');
 s.actors.b.knowledge.push('fact-guild-charter');s.actors.c.knowledge.push('fact-guild-charter');
 s.actors.b.agency.relationships.a=relation(60);s.actors.b.agency.relationships.c=relation(60);
 s.world.facts['fact-guild-charter']={kind:'fact',entityId:'guild',text:'The guild commissions local weaving.',discovery:'narrative',revision:s.revision};
 s.economy.balances.a=0;s.goods.stocks.a={};s.goods.stocks.guild.fiber=4;
 s.organisations.guild.members.a={role:'member',joinedAt:s.revision,standing:1};
 return s;
}
const service={purpose:'promise-service',target:'weave',fact:'fact-guild-charter',days:2,utterance:'I will weave the guild a batch of cloth by the day after tomorrow.'};
test('a voluntary service promise is fulfilled only by actual authorised institutional production',()=>{
 const s=promiseFixture(),unknown=structuredClone(s);unknown.actors.a.knowledge=[];assert.equal(dialogue(unknown,service).result.reason,'promise-capability');
 const hostile=structuredClone(s);hostile.actors.b.agency.relationships.a.trust=-50;assert.equal(dialogue(hostile,service).result.social.outcome,'declined');
 const offered=dialogue(s,service);assert.equal(offered.result.status,'committed',JSON.stringify(offered.result));assert.equal(offered.result.social.outcome,'accepted');const l=offered.result.social.commitment;
 assert.deepEqual(offered.state.economy,s.economy);assert.deepEqual(offered.state.goods,s.goods);assert.equal(view(offered.state,'a','player').socialObligations[0].status,'outstanding');
 assert.equal(dialogue(offered.state,service).result.social.outcome,'declined');
 const outsider=structuredClone(offered.state);delete outsider.organisations.guild.members.a;assert.equal(act(outsider,'craft','weave').result.reason,'organisation-access');
 const noStock=structuredClone(offered.state);delete noStock.goods.stocks.guild.fiber;assert.equal(act(noStock,'craft','weave').result.status,'rejected');assert.equal(view(noStock,'a','player').socialObligations[0].id,l.id);
 const request=q(offered.state,'craft','weave'),done=resolve(offered.state,request,'player');assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.equal(done.result.success,true);assert.equal(done.result.commitment.kind,'fulfilled');assert.equal(done.result.commitment.id,l.id);
 assert.equal(done.state.goods.stocks.guild.cloth,2);assert.equal(done.state.goods.stocks.guild.fiber,2);assert.equal(done.state.economy.balances.guild,17);assert.equal(done.state.economy.balances.a,3);assert.equal(done.state.actors.b.agency.relationships.a.trust,62);assert.equal(view(done.state,'a','player').socialObligations,undefined);assert.deepEqual(resolve(done.state,request,'player'),done);
 const late=structuredClone(offered.state);late.time=l.due+1;const overdue=act(late,'craft','weave');assert.equal(overdue.result.commitment.late,true);assert.equal(overdue.state.actors.b.agency.relationships.a.trust,58);
 const withdrawn=dialogue(offered.state,{purpose:'withdraw-promise',promise:l.id,utterance:'I cannot complete the work.'});assert.equal(withdrawn.result.social.commitment.kind,'withdrawn');assert.equal(withdrawn.state.actors.b.agency.relationships.a.trust,58);assert.equal(act(withdrawn.state,'craft','weave').result.commitment,undefined);
 validate(done.state);
});
test('an independent guild worker accepts a request and carries out the existing professional commitment',()=>{
 let s=promiseFixture();s.organisations.guild.members.a.role='master';s.actors.b.agency.goals=[];s.actors.b.agency.personality={ambition:0,diligence:90,caution:70,compassion:80,sociability:60};
 const requested=dialogue(s,{...service,purpose:'request-service',utterance:'Will you weave the guild a batch of cloth?'});assert.equal(requested.result.status,'committed',JSON.stringify(requested.result));assert.equal(requested.result.social.outcome,'accepted');const l=requested.result.social.commitment;assert.equal(l.promisor,'b');assert.equal(l.beneficiary,'a');s=requested.state;
 const released=dialogue(s,{purpose:'release-promise',promise:l.id,utterance:'We no longer need the cloth.'});assert.equal(released.result.social.commitment.kind,'released');assert.equal(view(released.state,'a','player').socialObligations,undefined);
 const next=turn(s);assert.equal(next.result.status,'committed',JSON.stringify(next.result));assert.equal(next.result.npcAction.targetId,'weave');assert.equal(next.result.commitment.id,l.id);assert.equal(next.state.goods.stocks.guild.cloth,2);assert.equal(next.state.economy.balances.b,3);assert.equal(view(next.state,'a','player').socialObligations,undefined);validate(next.state);
});

test('general travelling agreement uses independent consent, witnessed paid movement and voluntary withdrawal',()=>{
 const s=setup();s.actors.b.agency.goals=[];s.actors.b.living.health.hp=100;
 s.targets['north-road']={location:'yard',progress:0,travel:{to:'north',cost:3,seconds:10}};
 const invite={...q(s,'interact','greet'),inputs:{purpose:'invite-party',utterance:'Would you travel north with me?'}};
 const cold=structuredClone(s);cold.actors.b.agency.relationships.a.trust=-50;
 const refused=resolve(cold,invite,'player');assert.equal(refused.result.social.outcome,'declined');assert.equal(view(refused.state,'a','player').party,undefined);
 const accepted=resolve(s,invite,'player');assert.equal(accepted.result.status,'committed',JSON.stringify(accepted.result));assert.equal(accepted.result.social.party.kind,'accepted');
 const n=accepted.state,agreement=accepted.result.social.party.id;assert.equal(view(n,'a','player').party[0].agreement,agreement);assert.deepEqual(resolve(n,invite,'player'),accepted);
 assert.equal(resolve(n,{...q(n,'interact','greet'),inputs:invite.inputs},'player').result.social.outcome,'declined');
 const moved=act(n,'move','north-road');assert.equal(moved.result.status,'committed',JSON.stringify(moved.result));assert.equal(moved.state.actors.b.location,'yard');assert.equal(view(moved.state,'a','player').party[0].together,false);
 const b=moved.state,follow=turn(b);assert.equal(follow.result.status,'committed',JSON.stringify(follow.result));assert.equal(follow.state.actors.b.location,'north');assert.equal(follow.state.actors.b.mana,b.actors.b.mana-3);assert.equal(follow.state.time,b.time+10);
 const unwitnessed=structuredClone(b);unwitnessed.actors.b.agency.memory=unwitnessed.actors.b.agency.memory.filter(m=>m.outcome!=='party-departure');assert.equal(turn(unwitnessed).result.reason,'no-feasible-goal');
 const depleted=structuredClone(b);depleted.actors.b.living.health.hp=20;const departed=turn(depleted);assert.equal(departed.result.status,'committed',JSON.stringify(departed.result));assert.equal(departed.result.social.party.kind,'left');assert.equal(departed.state.actors.b.location,'yard');assert.equal(view(departed.state,'a','player').party,undefined);
 const together=follow.state,leave={...q(together,'interact','greet'),inputs:{purpose:'leave-party',agreement,utterance:'We part ways here.'}};
 const ended=resolve(together,leave,'player');assert.equal(ended.result.social.party.kind,'left');assert.equal(view(ended.state,'a','player').party,undefined);assert.deepEqual(resolve(ended.state,leave,'player'),ended);
});

test('accepted general companion independently establishes paid cover after witnessing a real strike',()=>{
 const s=setup();s.actors.b.agency.goals=[];s.actors.b.living.health.hp=100;s.actors.b.agency.personality.compassion=80;
 s.world={gm:'gm',entities:{},facts:{}};
 s.actors.c=structuredClone(s.actors.b);s.actors.c.living.name='Assailant';s.actors.c.attribute=100;s.actors.c.agency.relationships={};s.actors.c.agency.goals=[goal('attack','attempt','attack-leader','survival',{priority:100,repeat:true})];
 s.targets['attack-leader']={location:'yard',progress:0,context:{actorId:'c',description:'A direct assault.',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:24,damageKind:'kinetic',repeatable:true,fatal:false}};
 const accepted=resolve(s,{...q(s,'interact','greet'),inputs:{purpose:'invite-party',utterance:'Will you accompany me?'}},'player');assert.equal(accepted.result.social.party.kind,'accepted');
 const n=accepted.state,attack=state=>act(state,'npc-turn','c','c','world');
 assert.equal(turn(n).result.reason,'no-feasible-goal');
 const strike=attack(n);assert.equal(strike.result.status,'committed',JSON.stringify(strike.result));assert.ok(strike.state.actors.b.agency.memory.some(m=>m.outcome.startsWith('party-witness-')));
 const cover=turn(strike.state);assert.equal(cover.result.status,'committed',JSON.stringify(cover.result));assert.equal(cover.result.combat.mode,'cover');assert.equal(cover.state.actors.b.mana,strike.state.actors.b.mana-1);
 const next=attack(cover.state);assert.equal(next.result.combat.coordination.cover,'b');assert.ok(next.result.combat.coordination.absorbed>0);assert.equal(next.state.actors.b.combatTeam,undefined);
 const leave=resolve(cover.state,{...q(cover.state,'interact','greet'),inputs:{purpose:'leave-party',agreement:accepted.result.social.party.id,utterance:'We are no longer travelling together.'}},'player');
 assert.equal(leave.result.social.party.kind,'left');assert.equal(view(leave.state,'b','world').combatTeam,undefined);
 const unprotected=attack(leave.state);assert.equal(unprotected.result.combat.coordination?.cover,undefined);
});


// Contextual judgement is separate from mechanical eligibility and player authority.
test('authenticated GM contextual dialogue preserves independent fallback and exact receipts',()=>{
 const s=setup();s.world={gm:'gm',entities:{},facts:{}};s.actors.b.agency.relationships.a.trust=-90;
 const request={...q(s,'interact','greet'),inputs:{purpose:'converse',utterance:'Good morning.',npcDecision:true}};
 assert.equal(resolve(s,request,'player').result.reason,'unauthorized');
 const yes=resolve(s,request,'gm');assert.equal(yes.result.social.outcome,'welcomed');assert.equal(yes.state.time,s.time+2);assert.deepEqual(resolve(yes.state,request,'gm'),yes);
 const neutral=structuredClone(s);neutral.actors.b.agency.relationships.a.trust=90;
 assert.equal(resolve(neutral,{...request,inputs:{...request.inputs,npcDecision:false}},'gm').result.social.outcome,'reserved');
 assert.equal(resolve(neutral,{...request,inputs:{purpose:'offer-friendship',utterance:'Friends?',npcDecision:true}},'gm').result.social.bond.kind,'friendship');
 const apology=resolve(s,{...request,inputs:{purpose:'apologise',utterance:'I am sorry.',npcDecision:true}},'gm');assert.equal(apology.result.social.outcome,'accepted-apology');assert.deepEqual(apology.state.actors.b.agency.relationships,s.actors.b.agency.relationships);
 const absent=structuredClone(s);absent.actors.b.location='away';assert.equal(resolve(absent,request,'gm').result.reason,'access');
 const result=lockedGameplayOperation(s,request,'gm',{worldTurns:0});assert.equal(result.result.status,'committed');assert.equal(result.result.social.outcome,'welcomed');assert.equal(result.result.current.actorId,'a');
});
test('contextual financial and service decisions never waive resources or authority',()=>{
 const s=loanFixture();s.world={gm:'gm',entities:{},facts:{}};s.actors.b.agency.relationships.a.trust=-90;
 const request={...q(s,'interact','greet'),inputs:{...terms,npcDecision:true}};
 const accepted=resolve(s,request,'gm');assert.equal(accepted.result.social.outcome,'accepted');assert.equal(accepted.state.economy.balances.b,22);
 const excessive=resolve(s,{...request,inputs:{...request.inputs,amount:31}},'gm');assert.equal(excessive.result.social.outcome,'declined');assert.deepEqual(excessive.state.economy,s.economy);
 const p=promiseFixture();p.actors.b.agency.relationships.a.trust=-90;
 const work={...q(p,'interact','greet'),inputs:{...service,npcDecision:true}};
 assert.equal(resolve(p,work,'gm').result.social.commitment.kind,'promised');p.actors.a.knowledge=[];assert.equal(resolve(p,work,'gm').result.reason,'promise-capability');
});

test('GM contextual care consent is explicit, revocable and not a trust threshold',()=>{
 const s=setup();s.world={gm:'gm',entities:{},facts:{}};s.actors.b.agency.relationships.a.trust=-90;
 const request={...q(s,'request-care','clinic'),inputs:{npcDecision:true}};
 assert.equal(resolve(s,request,'player').result.reason,'unauthorized');
 assert.equal(act(s,'request-care','clinic').result.social.outcome,'declined');
 const accepted=resolve(s,request,'gm');assert.equal(accepted.result.social.outcome,'accepted');validate(accepted.state);
 assert.deepEqual(resolve(accepted.state,request,'gm'),accepted);
 assert.equal(act(accepted.state,'treat','clinic').state.actors.b.living.health.hp,70);
 const declined=resolve(accepted.state,{...q(accepted.state,'request-care','clinic'),inputs:{npcDecision:false}},'gm');assert.equal(declined.result.social.outcome,'declined');reject(declined.state,'treat','clinic','patient-consent-required');
 const never=structuredClone(s);never.actors.b.agency.carePolicy='never';assert.equal(resolve(never,request,'gm').result.social.outcome,'declined');
 const absent=structuredClone(s);absent.actors.b.location='elsewhere';assert.equal(resolve(absent,request,'gm').result.reason,'access');
 assert.equal(resolve(s,{...request,inputs:{npcDecision:true,extra:1}},'gm').result.reason,'request');
});


test('optional development is worthwhile for curious modest personalities but competes with duties and genuine disinterest',()=>{
 const s=setup(),p=s.actors.b.agency.personality;
 const study=goal('study','practice','stone','growth',{source:'native-development',priority:25}),duty=goal('duty','rest','bed','duty',{priority:100});
 Object.assign(p,{ambition:15,diligence:35,caution:30,compassion:40});assert.ok(goalScore(s,'b',study)>0);assert.ok(goalScore(s,'b',duty)>goalScore(s,'b',study));
 Object.assign(p,{ambition:10,diligence:10,caution:80,compassion:40});assert.ok(goalScore(s,'b',{...study,priority:45})<=0);
 Object.assign(p,{ambition:100,diligence:100,caution:20,compassion:40});assert.ok(goalScore(s,'b',study)>0);assert.ok(goalScore(s,'b',duty)>goalScore(s,'b',study));
});

test('a local promised service fulfilled independently stops a bounded player routine and retains its actual receipt',()=>{
 const s=promiseFixture();s.organisations.guild.members.a.role='master';s.actors.b.agency.goals=[];
 s.actors.b.agency.personality={ambition:0,diligence:90,caution:70,compassion:80,sociability:60};
 const requested=dialogue(s,{...service,purpose:'request-service',utterance:'Will you weave the guild a batch of cloth?'});
 assert.equal(requested.result.social.outcome,'accepted');
 const n=requested.state;n.actors.b.agency.routine={interval:60,nextAt:n.time};
 const request=q(n,'wait','wait-1'),opts={repeat:3,worldTurns:1,maxSeconds:3600};
 const out=lockedGameplayOperation(n,request,'player',opts),receipt=out.state.history[request.requestId].result;
 assert.equal(out.result.status,'committed');assert.equal(out.result.activity.completed,1);assert.equal(out.result.activity.stop,'changed-circumstances');
 assert.equal(out.state.goods.stocks.guild.cloth,2);assert.equal(out.state.economy.balances.b,3);
 assert.deepEqual(receipt.gameplayService,[{revision:n.revision+2,name:n.actors.b.living.name,target:'weave',intent:'craft',late:false}]);
 assert.ok(out.result.action.windows.some(x=>x.kind==='service-fulfilled'));assert.equal(view(out.state,'a','player').socialObligations,undefined);
 assert.equal(lockedGameplayOperation(out.state,request,'player',opts).state,out.state);validate(out.state);
 const batch=runGmBatch(n,{campaignId:n.campaignId,actorId:'a',expectedRevision:n.revision,steps:[{principal:'player',action:request,options:{worldTurns:1}},{principal:'player',action:{...request,requestId:'after-service'},options:{worldTurns:0}}]});
 assert.equal(batch.result.stop,'interruption');assert.equal(batch.result.steps.length,1);assert.equal(batch.state.history['after-service'],undefined);
 assert.deepEqual(batch.state.history[request.requestId].result.gameplayService,receipt.gameplayService);
 assert.equal(batch.state.goods.stocks.guild.cloth,2);assert.equal(batch.state.economy.balances.b,3);validate(batch.state);
});

test('a committed refusal returns the conversation to the GM rather than executing a preplanned dependent action',()=>{
 const s=setup();s.actors.b.agency.carePolicy='never';
 const ask=q(s,'request-care','clinic'),later={...q(s,'practice','stone'),requestId:'after-request'};
 const batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[{principal:'player',action:ask,options:{worldTurns:0}},{principal:'player',action:later,options:{worldTurns:0}}]};
 const declined=runGmBatch(s,batch);
 assert.equal(declined.result.status,'committed');assert.equal(declined.result.stop,'interruption');assert.equal(declined.result.steps.length,1);
 assert.equal(declined.result.steps[0].success,true);assert.equal(declined.result.steps[0].social.outcome,'declined');
 assert.equal(declined.state.time,2);assert.equal(declined.state.actors.a.mana,100);assert.equal(declined.state.actors.b.living.health.hp,50);
 assert.equal(declined.state.actors.b.agency.consents.length,0);assert.equal(declined.state.history[later.requestId],undefined);validate(declined.state);
 assert.equal(runGmBatch(declined.state,batch).state,declined.state);
 // An independent affirmative decision still permits the explicitly
 // planned treatment, through the same consent and expenditure checks.
 const willing=setup(),treat=q(willing,'treat','clinic');
 const accepted=runGmBatch(willing,{...batch,steps:[batch.steps[0],{principal:'player',action:treat,options:{worldTurns:0}}]});
 assert.equal(accepted.result.stop,'complete');assert.equal(accepted.result.steps.length,2);assert.equal(accepted.result.steps[0].social.outcome,'accepted');
 assert.equal(accepted.state.actors.b.living.health.hp,70);assert.equal(accepted.state.actors.a.mana,98);assert.equal(accepted.state.actors.b.agency.consents.length,0);assert.equal(accepted.state.time,7);validate(accepted.state);
});


test('direct local negotiated goods exchanges and gifts use real personal stock and money exactly once',()=>{
 const s=loanFixture();s.world={gm:'gm',entities:{},facts:{}};s.goods={items:{ore:{name:'Ore',kind:'material'},herb:{name:'Herb',kind:'material'}},recipes:{},stocks:{a:{ore:3},b:{herb:2}}};
 const terms={purpose:'offer-exchange',direction:'give',item:'ore',quantity:2,price:7,utterance:'Will you buy two pieces of ore for seven coins?'};
 const q1={...q(s,'interact','greet'),inputs:terms};
 const sale=resolve(s,q1,'player');assert.equal(sale.result.social.outcome,'accepted',JSON.stringify(sale.result));
 assert.deepEqual(sale.result.social.exchange,{from:'a',to:'b',item:'ore',quantity:2,price:7});
 assert.deepEqual(sale.state.goods.stocks,{a:{ore:1},b:{herb:2,ore:2}});assert.deepEqual(sale.state.economy.balances,{a:17,b:23});
 assert.equal(sale.state.time,s.time+2);assert.deepEqual(resolve(decode(JSON.stringify(sale.state),s.campaignId),q1,'player').result,sale.result);
 const offer={...terms,direction:'receive',item:'herb',quantity:1,price:3,utterance:'May I buy an herb for three coins?'};
 const purchase=dialogue(sale.state,offer);assert.equal(purchase.result.social.outcome,'accepted');assert.deepEqual(purchase.state.economy.balances,{a:14,b:26});
 assert.deepEqual(purchase.state.goods.stocks,{a:{ore:1,herb:1},b:{herb:1,ore:2}});
 const gift=dialogue(purchase.state,{...terms,quantity:1,price:0,utterance:'Here, take the remaining ore.'});
 assert.equal(gift.result.social.outcome,'accepted');assert.deepEqual(gift.state.goods.stocks.a,{herb:1});assert.deepEqual(gift.state.economy.balances,purchase.state.economy.balances);validate(gift.state);
 const refusal=resolve(s,{...q1,inputs:{...terms,npcDecision:false}},'gm');assert.equal(refusal.result.social.outcome,'declined');assert.deepEqual(refusal.state.goods,s.goods);
 assert.equal(resolve(s,{...q1,inputs:{...terms,npcDecision:true}},'player').result.reason,'unauthorized');
 const unavailable=resolve(s,{...q1,inputs:{...terms,quantity:4,npcDecision:true}},'gm');assert.equal(unavailable.result.social.outcome,'declined');assert.equal(unavailable.result.social.exchange,undefined);assert.deepEqual(unavailable.state.goods,s.goods);
 const tooExpensive=resolve(s,{...q1,inputs:{...terms,price:31,npcDecision:true}},'gm');assert.equal(tooExpensive.result.social.outcome,'declined');assert.deepEqual(tooExpensive.state.economy,s.economy);
 const distant=structuredClone(s);distant.actors.b.location='away';assert.equal(resolve(distant,q1,'player').result.reason,'access');
 const empty=structuredClone(s);delete empty.goods.stocks.b;
 const delivered=dialogue(empty,{...terms,price:0});assert.equal(delivered.result.social.outcome,'accepted');assert.deepEqual(delivered.state.goods.stocks.b,{ore:2});validate(delivered.state);
});

 test('DA-04 explicitly language-bound discourse requires both speakers to understand, without restricting ordinary greetings',()=>{
 let s=setup();s.economy={balances:{a:10,b:10},professions:{linguistics:{skills:['old-speech','old-script'],qualifications:[],levels:[{cp:0,title:'Linguist'}]}}};
 const career=skill=>({linguistics:{cp:0,skills:[skill],qualifications:[],reputation:0}});s.targets['public-fact'].social.language={profession:'linguistics',mastery:{'old-speech':10}};s.actors.a.career=career('old-script');s.actors.b.career=career('old-speech');
 reject(s,'interact','public-fact','language-comprehension');const hello=act(s,'interact','greet');assert.equal(hello.result.status,'committed');s=hello.state;
 s.actors.a.career=career('old-speech');s.actors.b.career=career('old-script');reject(s,'interact','public-fact','language-comprehension');s.actors.b.career=career('old-speech');
 const shared=act(s,'interact','public-fact');assert.equal(shared.result.status,'committed');assert.ok(shared.state.actors.a.knowledge.includes('public-fact'));assert.deepEqual(shared.state.actors.a.career,s.actors.a.career);validate(shared.state);
 });

 test('DA-04 interpreter requires independent willingness, presence, bridge competence and shareable source knowledge',()=>{
 let s=setup();s.actors.c=structuredClone(s.actors.b);s.actors.c.living=ordinaryHuman('Interpreter');s.actors.c.knowledge=[];s.actors.c.agency.goals=[];s.actors.c.agency.shareable=[];s.actors.c.agency.relationships={a:relation(50)};s.economy={balances:{a:10,b:10,c:10},professions:{linguistics:{skills:['old-speech','trade-speech'],qualifications:[],levels:[{cp:0,title:'Linguist'}]}}};
 const career=skills=>({linguistics:{cp:0,skills,qualifications:[],reputation:0}});s.actors.a.career=career(['trade-speech']);s.actors.b.career=career(['old-speech']);s.actors.c.career=career(['old-speech','trade-speech']);
 s.world={gm:'gm',entities:{archive:{kind:'archive',name:'Archive',summary:'Local archive',links:[],revision:0}},facts:{'fact-service':{entityId:'archive',kind:'fact',discovery:'narrative',text:'Interpreter service',revision:0}}};s.actors.a.knowledge.push('fact-service');
 s.targets.mediated={location:'yard',progress:0,social:{npc:'b',kind:'request-knowledge',topic:'public-fact',seconds:6,language:{profession:'linguistics',mastery:{'old-speech':10}},interpreter:{actor:'c',notice:'fact-service',bridge:{profession:'linguistics',mastery:{'trade-speech':10}}}}};
 let absent=structuredClone(s);absent.actors.c.location='field';reject(absent,'interact','mediated','interpreter-unavailable');
 let unskilled=structuredClone(s);unskilled.actors.c.career=career(['trade-speech']);reject(unskilled,'interact','mediated','language-comprehension');
 let reluctant=structuredClone(s);reluctant.actors.c.agency.relationships.a=relation(-100);let declined=act(reluctant,'interact','mediated');assert.equal(declined.result.social.interpreter.accepted,false);assert.ok(!declined.state.actors.a.knowledge.includes('public-fact'));assert.equal(declined.state.actors.b.agency.memory.length,0);
 let privateSource=structuredClone(s);privateSource.targets.mediated.social.topic='private-fact';let withheld=act(privateSource,'interact','mediated');assert.equal(withheld.result.social.outcome,'declined');assert.ok(!withheld.state.actors.a.knowledge.includes('private-fact'));
 const request=q(s,'interact','mediated'),result=resolve(s,request,'player');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.social.outcome,'shared');assert.equal(result.state.time,s.time+6);assert.ok(result.state.actors.a.knowledge.includes('public-fact'));assert.ok(result.state.actors.c.knowledge.includes('public-fact'));assert.equal(result.state.actors.c.agency.memory.at(-1).outcome,'interpreted');assert.deepEqual(resolve(result.state,request,'player').result,result.result);validate(result.state);
 });

test('DA-08 disclosed audience reputation changes greetings without global fame or automatic consent',()=>{
 const s=setup();s.actors.b.agency.personality.sociability=25;s.actors.b.agency.relationships.a=relation(0);
 s.world={gm:'gm',entities:{yard:{kind:'settlement',name:'Yard',summary:'A local settlement.',links:[],revision:0},guild:{kind:'organisation',name:'Distant guild',summary:'Another audience.',links:[],revision:0},person:{kind:'person',name:'Player',summary:'Known individual.',links:[{kind:'actor',id:'a'}],revision:0}},facts:{}};
 const facts={'fact-local-repute':{entityId:'person',kind:'belief',discovery:'narrative',text:'Locals distrust this person.',audienceReputation:{actor:'a',audience:'yard',attitude:'distrusted'}},'fact-distant-repute':{entityId:'person',kind:'belief',discovery:'narrative',text:'The distant guild esteems this person.',audienceReputation:{actor:'a',audience:'guild',attitude:'esteemed'}}};
 const reg=resolve(s,{requestId:'reputation-register',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{facts}},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));
 const base=reg.state;assert.equal(act(base,'interact','greet').result.social.outcome,'welcomed');assert.equal(view(base,'a','player').audienceReputation,undefined);
 const known=structuredClone(base);known.actors.b.knowledge.push('fact-local-repute','fact-distant-repute');validate(known);
 const cold=act(known,'interact','greet');assert.equal(cold.result.social.outcome,'reserved');assert.equal(cold.state.actors.b.agency.relationships.a.trust,0);assert.equal(view(cold.state,'a','player').audienceReputation,undefined);
 const reveal=resolve(cold.state,{requestId:'reputation-reveal',campaignId:s.campaignId,expectedRevision:cold.state.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:Object.keys(facts)}},'gm');assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));
 assert.equal(view(reveal.state,'a','player').audienceReputation.length,2);assert.equal(act(reveal.state,'request-care','clinic').result.social.outcome,'declined');assert.deepEqual(decode(JSON.stringify(reveal.state),s.campaignId),reveal.state);
});
