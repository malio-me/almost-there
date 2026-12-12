import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentRulesReason,resolve,resolveEncounter,resolveScheduledNpcTurn,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {decode} from './cloud-adapter.mjs';
import {candidateArcaneLaw,registerArcane,arcaneView} from './arcane.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
import {embodiedCapability as actualBody} from './native-durability.mjs';
function setup(){const s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Attacker');s.actors.a.attribute=80;s.actors.b={...structuredClone(s.actors.a),controller:'defender',attribute:14,living:ordinaryHuman('Defender')};return s;}
function currentSetup(){const s=setup();s.embodiedAscension=true;assert.equal(currentRulesReason(s),null);return s;}
function target(s,id,a,combat,extra={}){return s.targets[id]={location:'yard',progress:0,context:{actorId:a,description:'Registered combat action',dc:1,cost:3,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat,...extra};}
function strike(s,id='strike',extra={}){return target(s,id,'a',{kind:'strike',opponent:'b',damage:30,damageKind:'kinetic',...extra});}
const req=(s,targetId,actorId='a',intent='attempt')=>({requestId:'act-'+s.revision+'-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId});
const act=(s,id,a='a',intent='attempt',principal=s.actors[a].controller)=>resolve(s,req(s,id,a,intent),principal);
function commit(out){assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);return out.state;}
test('actual transaction applies an attack once to its opponent, never to the attacker; reload and replay preserve both owners',()=>{const s=setup();strike(s,'strike',{injury:{site:'arm',description:'Bruised arm',blocks:['grip']}});const q=req(s,'strike'),out=resolve(s,q,'player'),n=commit(out);assert.equal(out.result.combat.damage,30);assert.equal(out.result.combat.injury,true);assert.equal(n.actors.b.living.health.hp,70);assert.equal(n.actors.a.living.health.hp,100);assert.equal(n.actors.a.mana,97);assert.equal(n.actors.b.mana,100);assert.equal(n.time,5);assert.equal(n.revision,1);assert.equal(n.targets.strike.context.uses,0);assert.equal(n.actors.a.knowledge.includes('practice-success'),false);const saved=decode(JSON.stringify(n),n.campaignId);assert.deepEqual(resolve(saved,q,'player'),{state:saved,result:out.result});assert.equal(act(n,'strike').result.reason,'attempt-exhausted');assert.equal(s.actors.b.living.health.hp,100);});
test('guard is an independently owned paid action and modifies a single later attack',()=>{let s=setup();strike(s);strike(s,'second');target(s,'brace','b',{kind:'guard',mode:'brace'});assert.equal(act(s,'brace','b','attempt','player').result.reason,'unauthorized');s=commit(act(s,'brace','b'));assert.equal(s.actors.b.mana,97);assert.equal(view(s,'b','defender').combatGuard.mode,'brace');assert.equal(view(s,'a','player').combatGuard,undefined);const o=act(s,'strike');s=commit(o);assert.equal(o.result.combat.damage,20);assert.equal(view(s,'b','defender').combatGuard,undefined);const r=act(s,'second');s=commit(r);assert.equal(r.result.combat.damage,30);assert.equal(s.actors.b.living.health.hp,50);});
test('impossible opponent defence permits a paid miss; absent opponent and failed authorization do not spend',()=>{const s=setup();s.actors.a.attribute=10;s.actors.a.proficiency=0;s.actors.b.attribute=100;strike(s);s.actors.b.location='other';const no=act(s,'strike');assert.equal(no.result.reason,'combat-opponent-unavailable');assert.equal(no.state,s);s.actors.b.location='yard';const o=act(s,'strike'),n=commit(o);assert.equal(o.result.success,false);assert.equal(o.result.combat.damage,0);assert.equal(n.actors.b.living.health.hp,100);assert.equal(n.actors.a.mana,97);assert.equal(n.targets.strike.context.uses,0);assert.equal(n.time,5);});
test('lethal registered strike records the opponent lifecycle and nonlethal strike only incapacitates',()=>{let s=setup();s.lifecycles={b:{ageSeconds:0,registeredAt:0}};strike(s,'strike',{damage:200,fatal:true});const o=act(s,'strike');s=commit(o);assert.equal(o.result.combat.fatal,true);assert.equal(s.lifecycles.b.death.targetId,'strike');assert.equal(s.actors.b.living.health.hp,0);assert.equal(s.actors.a.living.health.hp,100);assert.equal(s.lifecycles.a,undefined);let x=setup();strike(x,'strike',{damage:200});const y=act(x,'strike');x=commit(y);assert.equal(y.result.combat.incapacitated,true);assert.equal(y.result.combat.fatal,undefined);assert.equal(x.lifecycles?.b?.death,undefined);});
test('NPC observes attacks and independently selects its own registered response',()=>{let s=setup();s.actors.b.agency={personality:{ambition:20,diligence:20,caution:90,compassion:20,sociability:20},relationships:{},goals:[{id:'guard',intent:'attempt',targetId:'evade',motive:'survival',priority:90,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'trusted'};target(s,'evade','b',{kind:'guard',mode:'evade'});strike(s);s=commit(act(s,'strike'));assert.equal(s.actors.b.agency.memory[0].outcome,'attacked-hit');assert.equal(s.actors.b.agency.relationships.a.resentment,8);assert.equal(s.actors.b.agency.goals[0].done,false);assert.equal(act(s,'evade','b').result.reason,'npc-autonomous');const r=act(s,'b','b','npc-turn');s=commit(r);assert.equal(r.result.npcAction.targetId,'evade');assert.equal(s.actors.b.combatGuard.mode,'evade');assert.equal(s.actors.b.agency.goals[0].done,true);});
test('actual arcane progression, barrier activation and opponent damage share mana and defense owner',()=>{let s=setup();s.actors.a.attribute=200;s.actors.b.attribute=100;const l=withArcaneRefinement(candidateArcaneLaw(3)),spells={};for(let i=1;i<=2;i++)spells['spell-'+i]={law:'ac',name:'Flame '+i,components:['flame','lance','focus'].slice(0,i+1),seconds:2};registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:spells,arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 function train(kind,extra={}){s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:10,...extra}};s=commit(act(s,'train','b','cultivate-arcane'));}
 function fill(){let n=0;while(s.actors.b.mana<arcaneView(s,'b').arcane.capacity){assert.ok(++n<1000);train('circulate',{effort:100});}}
 train('ignite');for(let i=1;i<=2;i++){fill();for(const k of spells['spell-'+i].components)if(!s.arcane.b.study[k])train('study-principle',{subject:k,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'spell-'+i,...(kind==='practice-spell'?{effort:100}:{})});for(const family of ['channel','node','junction','affinity','formation'])train('open-structure',{subject:family+'-'+i});train('advance-circle',{subject:i});}
 fill();train('form-mana-barrier');strike(s,'strike',{damageKind:'magical'});const mana=s.actors.b.mana,barrier=s.arcane.b.barrier.remaining,o=act(s,'strike');s=commit(o);assert.equal(o.result.combat.damage,16);assert.deepEqual(o.result.combat.impact,{output:30,guardAndCover:0,nativeAbsorbed:14,delivered:16,excess:0});assert.equal(s.actors.b.mana,mana-28);assert.equal(s.arcane.b.barrier.remaining,barrier-14);assert.equal(s.actors.a.mana,97);assert.equal(s.actors.b.living.health.hp,84);});

test('timed combat creates real recovery openings, paid attacks, bounded stagger and certain recovery on the world clock',()=>{
 let s=setup();s.actors.b.attribute=80;
 strike(s,'heavy',{tempo:'heavy',damage:30});s.targets.heavy.context.seconds=8;
 strike(s,'follow',{tempo:'quick',damage:15});s.targets.follow.context.seconds=2;
 target(s,'riposte','b',{kind:'strike',opponent:'a',damage:10,damageKind:'kinetic',tempo:'quick'});s.targets.riposte.context.seconds=2;
 target(s,'recover-a','a',{kind:'recover'});Object.assign(s.targets['recover-a'].context,{cost:0,seconds:6});
 target(s,'recover-b','b',{kind:'recover'});Object.assign(s.targets['recover-b'].context,{cost:0,seconds:4});
 // Force a certain hit while retaining independent defence.
 s.actors.a.attribute=200;
 const out=act(s,'heavy');s=commit(out);assert.equal(s.time,8);assert.equal(out.result.combat.staggered,true);assert.equal(view(s,'a','player').combatRecovery.remaining,10);assert.equal(view(s,'b','defender').combatRecovery.remaining,4);
 const rejected=act(s,'follow');assert.equal(rejected.result.reason,'combat-recovering');assert.equal(rejected.state,s);assert.equal(act(s,'riposte','b').result.reason,'combat-recovering');
 const saved=decode(JSON.stringify(s),s.campaignId);const forged=structuredClone(saved);forged.actors.a.combatRecovery.until++;assert.throws(()=>validate(forged),/recovery evidence/);
 const b=act(saved,'recover-b','b');s=commit(b);assert.equal(b.result.resolution,'certain');assert.equal(s.time,12);assert.equal(s.actors.b.combatRecovery,undefined);
 const r=act(s,'riposte','b');s=commit(r);assert.equal(r.result.combat.opening,true);assert.equal(s.time,14);assert.equal(s.actors.b.combatRecovery.until,16);assert.equal(s.actors.a.combatRecovery.until,18);
 const a=act(s,'recover-a');s=commit(a);assert.equal(a.result.resolution,'certain');assert.equal(s.time,20);assert.equal(s.actors.a.combatRecovery,undefined);assert.equal(s.actors.a.mana,97);
 const next=act(s,'follow');assert.equal(next.result.status,'committed',JSON.stringify(next.result));validate(next.state);
});

test('autonomous tactical NPC selects an observed threat response then retreats through its own known route when injured',()=>{
 let s=setup();s.actors.b.attribute=30;s.actors.b.agency={combatTactics:true,personality:{ambition:10,diligence:20,caution:90,compassion:20,sociability:10},relationships:{},goals:[
 {id:'brace',intent:'attempt',targetId:'brace',motive:'survival',priority:50,repeat:false,done:false},
 {id:'retaliate',intent:'attempt',targetId:'retaliate',motive:'survival',priority:50,repeat:false,done:false},
 {id:'retreat',intent:'move',targetId:'escape',motive:'survival',priority:30,repeat:false,done:false,tactic:'retreat'}
 ],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 target(s,'brace','b',{kind:'guard',mode:'brace'});target(s,'retaliate','b',{kind:'strike',opponent:'a',damage:10,damageKind:'kinetic'});s.targets.escape={location:'yard',progress:0,travel:{to:'shelter',cost:1,seconds:2,knowledge:'escape-route'}};s.actors.b.knowledge.push('escape-route');
 strike(s,'first',{damage:10});strike(s,'second',{damage:75});s=commit(act(s,'first'));
 const first=act(s,'b','b','npc-turn');s=commit(first);assert.equal(first.result.npcAction.targetId,'brace');assert.equal(s.actors.b.combatGuard.mode,'brace');
 s=commit(act(s,'second'));assert.equal(s.actors.b.living.health.hp,40);
 const escaped=act(s,'b','b','npc-turn');s=commit(escaped);assert.equal(escaped.result.npcAction.targetId,'escape');assert.equal(s.actors.b.location,'shelter');assert.equal(s.actors.a.location,'yard');assert.equal(s.actors.b.agency.goals.find(g=>g.id==='retreat').done,true);assert.equal(s.actors.b.agency.goals.find(g=>g.id==='retaliate').done,false);
});

test('independent group support and positions affect one real strike without transferring control or stacking cover',()=>{
 let s=setup();s.actors.c={...structuredClone(s.actors.b),controller:'helper',attribute:80,living:ordinaryHuman('Ally')};s.actors.d={...structuredClone(s.actors.b),controller:'shield',attribute:80,living:ordinaryHuman('Protector')};
 strike(s,'strike',{damage:40});strike(s,'second',{damage:20});
 target(s,'flank','a',{kind:'position',mode:'flanking',opponent:'b'});target(s,'shelter','b',{kind:'position',mode:'sheltered'});target(s,'opening','c',{kind:'team',mode:'opening',mission:'strike'});target(s,'cover','d',{kind:'team',mode:'cover',ally:'b',against:'kinetic'});
 const bad=act(s,'opening','c','attempt','player');assert.equal(bad.result.reason,'unauthorized');
 s=commit(act(s,'flank'));s=commit(act(s,'shelter','b'));s=commit(act(s,'opening','c'));s=commit(act(s,'cover','d'));
 assert.equal(s.time,20);assert.equal(s.actors.c.mana,97);assert.equal(s.actors.d.mana,97);assert.equal(view(s,'c','helper').combatTeam.mission,'strike');assert.equal(view(s,'a','player').combatPosition.mode,'flanking');
 const forged=structuredClone(s);forged.actors.c.combatTeam.until++;assert.throws(()=>validate(forged),/group evidence/);
 const saved=decode(JSON.stringify(s),s.campaignId),request=req(saved,'strike'),r=resolve(saved,request,'player');s=commit(r);
 assert.equal(r.result.combat.coordination.opening,'c');assert.equal(r.result.combat.coordination.cover,'d');assert.equal(r.result.combat.coordination.adjustment,-3);assert.equal(r.result.combat.coordination.absorbed,10);assert.equal(r.result.combat.damage,30);assert.equal(s.actors.b.living.health.hp,70);assert.equal(s.actors.d.living.health.hp,100);assert.equal(s.actors.c.combatTeam,undefined);assert.equal(s.actors.d.combatTeam,undefined);assert.equal(s.actors.c.mana,97);assert.equal(s.actors.d.mana,97);assert.deepEqual(resolve(s,request,'player').result,r.result);
 const follow=act(s,'second');s=commit(follow);assert.equal(follow.result.combat.damage,20);assert.equal(follow.result.combat.coordination.absorbed,0);
});

test('reusable combat actions remain paid, respect recovery, retain receipt ownership and replay once',()=>{
 let s=setup();s.actors.b.attribute=80;
 strike(s,'repeat',{damage:10,tempo:'quick',repeatable:true});s.targets.repeat.context.seconds=2;
 target(s,'brace','b',{kind:'guard',mode:'brace',repeatable:true});s.targets.brace.context.seconds=2;
 target(s,'recover','a',{kind:'recover',repeatable:true});Object.assign(s.targets.recover.context,{cost:0,seconds:2});
 s.actors.a.attribute=200;
 const initial=view(s,'a','player').combatOptions;assert.equal(initial.find(x=>x.targetId==='repeat').ready,true);assert.deepEqual(initial.find(x=>x.targetId==='repeat').expenditure,[{resource:'mana',amount:3,owner:'actor'}]);assert.deepEqual(initial.find(x=>x.targetId==='repeat').funding,{scope:'owned-reserves-only',uses:33,limitedBy:[{resource:'mana'}]});assert.equal(initial.some(x=>x.targetId==='brace'),false);
 const guard=act(s,'brace','b');s=commit(guard);assert.equal(s.targets.brace.context.uses,1);
 const request=req(s,'repeat'),first=resolve(s,request,'player');s=commit(first);assert.equal(s.targets.repeat.context.uses,1);assert.equal(first.result.combat.damage,7);assert.deepEqual(first.result.combat.execution.expenditure,[{resource:'mana',amount:3,owner:'actor'}]);assert.equal(view(s,'a','player').combatOptions.find(x=>x.targetId==='repeat').ready,false);assert.equal(s.actors.a.mana,97);assert.deepEqual(resolve(s,request,'player').result,first.result);
 assert.equal(act(s,'repeat').result.reason,'combat-recovering');
 s=commit(act(s,'recover'));assert.equal(s.targets.recover.context.uses,1);
 s=commit(act(s,'brace','b'));const second=act(s,'repeat');s=commit(second);assert.equal(second.result.combat.damage,7);assert.equal(s.targets.repeat.progress,2);assert.equal(s.actors.a.mana,94);assert.equal(s.actors.b.mana,94);assert.equal(s.actors.b.living.health.hp,86);
});

import {fundedInterception,applyIntrinsicDurability} from './native-durability.mjs';
test('advanced funded defence and established spiritual anatomy stop weaker hits without creating health or spending twice',()=>{
 const s=setup();s.souls={b:{law:'s',proofs:Array(12).fill('proof'),coherence:100,integrity:100,consciousness:100,open:[]}};s.soulLaws={s:{refinementLaw:{version:1},traits:{}}};
 const plan={onSuccess:{damage:10,damageKind:'spiritual',injury:{site:'soul',description:'Fracture'},fatal:true}};
 assert.equal(applyIntrinsicDurability(s,'b',{},plan,true).plan,plan);const r=applyIntrinsicDurability(s,'b',{combatImpact:true},plan,true);assert.equal(r.plan.onSuccess.damage,0);assert.equal(r.plan.onSuccess.injury,undefined);assert.equal(r.plan.onSuccess.fatal,false);assert.equal(s.actors.b.living.health.hp,100);assert.equal(s.souls.b.coherence,100);
 assert.equal(fundedInterception(10,50,30,true),10);assert.equal(fundedInterception(100,50,30,true),30);assert.equal(fundedInterception(10,50,30,false),5);assert.equal(fundedInterception(Number.MAX_SAFE_INTEGER,50,10,true),10);
});


import {refinedNative,deliveryPrecision,scaleNativeBonus,nativeEvasion} from './native-combat-delivery.mjs';
import {intrinsicDurability} from './native-durability.mjs';
import {dimensionalHeritage} from './dimensional-identity.mjs';
import {genesisHeritage} from './transmutation-identity.mjs';
import {covenantHeritage} from './covenant-identity.mjs';
import {mysticismHeritage} from './mysticism-identity.mjs';
import {godhoodHeritage} from './godhood-identity.mjs';
import {arcaneHeritage} from './arcane-identity.mjs';
import {soulHeritage} from './soul-identity.mjs';
// These isolated delivery calculations use real native identity definitions.
// Native progression validation and permission/payment remain the engine's job.
const deliveryActor=()=>({living:{health:{hp:100,maxHp:100},development:{potential:[],constitutions:[]}}});
function deliveryFixture(stateKey,lawKey,identity){
 const law={refinementLaw:{version:1},identity:{traits:identity.traits},positions:{}};
 return {actors:{a:deliveryActor(),b:deliveryActor()},[stateKey]:{a:{law:'l',open:[],proofs:[]},b:{law:'l',open:[],proofs:[]}},[lawKey]:{l:law},inheritanceCatalog:identity.inheritanceCatalog};
}
const setGift=(s,a,id,expression='expressed')=>{s.actors[a].living.development.constitutions=[{id,nativeLaw:s.inheritanceCatalog[id].nativeLaw,origin:'inherited',expression}];};
for(const v of [
 {system:'dimensional',state:'dimensional',laws:'dimensionalLaws',catalog:dimensionalHeritage(),id:'infinite-lattice-body',lesser:'dimensional-lattice-divine',evolution:'architecture',target:{dimensionalUse:{application:'fold'}},unrelated:{dimensionalUse:{application:'fold',authority:true}}},
 {system:'transmutation',state:'transmutation',laws:'transmutationLaws',catalog:genesisHeritage(),id:'primordial-adaptive-bloodline',lesser:'genesis-adaptation-divine',evolution:'evolutions',target:{transmutationUse:{application:'metamorphic'}}},
 {system:'covenant',state:'covenant',laws:'covenantLaws',catalog:covenantHeritage(),id:'throne-of-ten-thousand-spirits',lesser:'covenant-network-divine',evolution:'evolutions',target:{covenantUse:{mode:'network'}},unrelated:{covenantUse:{mode:'projection'}}},
 {system:'mysticism',state:'mysticism',laws:'mysticismLaws',catalog:mysticismHeritage(),id:'seraphic-incarnation-bloodline',lesser:'mysticism-manifestation-divine',evolution:'evolutions',target:{mysticismUse:{mode:'incarnation'}},unrelated:{mysticismUse:{mode:'sanctum'}},plans:{mysticism:{source:'b'}}},
 {system:'godhood',state:'divineFirmaments',laws:'divineFirmamentLaws',catalog:godhoodHeritage(),id:'blood-of-celestial-dynasty',lesser:'godhood-legacy-divine',evolution:'evolutions',target:{godhoodUse:{mode:'delegated'}},unrelated:{godhoodUse:{mode:'authority'}},plans:{godhood:{source:'b'}}}
]){
 test(v.system+' supreme inheritance is distinct, matching, earned and owned by the actual source',()=>{
  const s=deliveryFixture(v.state,v.laws,v.catalog),source=v.plans?'b':'a',m=s[v.state][source];
  const profile=(target=v.target)=>refinedNative(s,'a',target,v.system,v.plans??{});
  const ordinary=profile();assert.equal(ordinary.heritage,0);
  setGift(s,source,v.lesser);assert.equal(profile().heritage,56);
  setGift(s,source,v.id,'dormant');assert.equal(profile().heritage,0);
  setGift(s,source,v.id);assert.equal(profile().heritage,96);
  const innate=scaleNativeBonus(100n,profile());assert.ok(innate>scaleNativeBonus(100n,ordinary));
  const trait=v.catalog.traits[v.id];m[v.evolution]={[v.id]:['mysticism','godhood'].includes(v.system)?1:[trait.stages[0].proof]};
  assert.equal(profile().heritage,144);assert.ok(scaleNativeBonus(100n,profile())>innate);
  if(v.unrelated)assert.equal(profile(v.unrelated).heritage,0);
  if(v.plans){setGift(s,'a',v.id);s.actors[source].living.development.constitutions=[];assert.equal(profile().heritage,0);}
 });
}
test('Arcane supreme control improves precision without inventing energy or granting unmatched affinity',()=>{
 const s=deliveryFixture('arcane','arcaneLaws',arcaneHeritage()),m=s.arcane.a,l=s.arcaneLaws.l;
 Object.assign(m,{circle:3,architecture:{}});l.principles={fire:{kind:'essence'},ice:{kind:'essence'}};s.arcaneSpells={fire:{components:['fire']},ice:{components:['ice']}};
 const t={arcaneUse:{spell:'fire'}},plans={arcaneUse:{}},p=()=>refinedNative(s,'a',t,'arcane',plans),accuracy=()=>deliveryPrecision(s,'a',t,'arcane',plans);
 const initial=accuracy(),raw=scaleNativeBonus(100n,p());setGift(s,'a','heavens-perfect-circuit','dormant');assert.equal(accuracy(),initial);
 setGift(s,'a','heavens-perfect-circuit');assert.equal(accuracy(),initial+3);assert.equal(scaleNativeBonus(100n,p()),raw);
 m.architecture['heavens-perfect-circuit']=2;assert.equal(accuracy(),initial+9);
 setGift(s,'a','myriad-element-origin');m.attunedEssence='ice';assert.equal(p().heritage,0);
 m.attunedEssence='fire';assert.equal(p().heritage,50);m.architecture['myriad-element-origin']=2;assert.equal(p().heritage,80);
 assert.equal(refinedNative(s,'a',{arcaneUse:{spell:'ice'}},'arcane',plans).heritage,0);
});
test('high-grade Soul resistance uses its real correlated adaptation family and expressed trait',()=>{
 const h=soulHeritage(),s=deliveryFixture('souls','soulLaws',h);
 const m=s.souls.a;Object.assign(m,{proofs:Array(9).fill('proof'),coherence:100,integrity:100,consciousness:100});
 s.soulLaws.l.traits=h.traits;
 const dev=s.actors.a.living.development;
 dev.potential=[{disciplines:['soul'],profile:'F'},{disciplines:['soul-spiritual-adaptation'],profile:'SS'}];
 assert.equal(intrinsicDurability(s,'a').spiritual,6);
 setGift(s,'a','soul-heritage-adaptation-rare','dormant');assert.equal(intrinsicDurability(s,'a').spiritual,6);
 setGift(s,'a','soul-heritage-adaptation-rare');assert.equal(intrinsicDurability(s,'a').spiritual,15);
 m.integrity=50;assert.equal(intrinsicDurability(s,'a').spiritual,7);
 assert.equal(intrinsicDurability(s,'a').kinetic,0);
});


test('an exhausted tactical caster independently restores native mana then resumes paid combat; recovery is not an invented turn',()=>{
 let s=setup();s.actors.a.attribute=200;s.actors.b.attribute=220;
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:{flame:spell},arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 function train(kind,extra={}){s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=commit(act(s,'train','b','cultivate-arcane'));}
 train('ignite');
 for(const subject of spell.components)train('study-principle',{subject,effort:100});
 for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 delete s.targets.train;
 s.actors.b.agency={combatTactics:true,personality:{ambition:20,diligence:20,caution:80,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 s.actors.b.mana=0;
 target(s,'retaliate','b',{kind:'strike',opponent:'a',damage:3,damageKind:'magical',scaling:'native',repeatable:true},{arcaneUse:{spell:'flame',application:'heat'}});
 s.targets.retaliate.context.cost=0;
 s.targets.circulate={location:'yard',progress:0,arcane:{law:'ac',kind:'circulate',effort:100,seconds:2,dc:1}};
 s.targets.hidden={...structuredClone(s.targets.circulate),secret:'secret-circulation'};
 s.targets.remote={...structuredClone(s.targets.circulate),location:'other'};
 strike(s,'assault',{damage:5});
 const options=view(s,'b','defender');
 const recovery=options.combatRecoveryOptions[0];assert.ok(recovery.possibleGain>0);
 assert.deepEqual(options.combatRecoveryOptions,[{targetId:'circulate',system:'arcane',kind:'circulate',intent:'cultivate-arcane',resource:'mana',seconds:2,ready:true,manaCost:0,possibleGain:recovery.possibleGain}]);
 assert.equal(options.combatOptions.find(x=>x.targetId==='retaliate').ready,false);
 assert.equal(view(s,'a','player').combatRecoveryOptions,undefined);
 assert.equal(act(s,'b','b','npc-turn').result.status,'rejected'); // no observed threat
 s=commit(act(s,'assault'));const now=s.time,request=req(s,'b','b','npc-turn'),r=resolve(s,request,'defender');
 s=commit(r);assert.equal(r.result.npcAction.targetId,'circulate');assert.equal(s.time,now+2);assert.equal(s.actors.b.mana,recovery.possibleGain);assert.equal(s.actors.a.mana,97);assert.equal(s.actors.a.living.health.hp,100);
 assert.deepEqual(resolve(s,request,'defender').state,s);
 assert.equal(view(s,'b','defender').combatOptions.find(x=>x.targetId==='retaliate').ready,true);
 const attack=act(s,'b','b','npc-turn');s=commit(attack);assert.equal(attack.result.npcAction.targetId,'retaliate');assert.ok(attack.result.combat.damage>0);assert.ok(s.actors.b.mana<r.state.actors.b.mana);
});


import {recoveryDefinition,relevantRecovery,recoveryUrgency,recoveryCatalogue,fundingCeiling,ownedCostPressure} from './combat-endurance.mjs';
test('native endurance recognises the existing nine recovery laws without authorising secret, foreign or irrelevant reserves',()=>{
 const a={location:'yard',mana:0,knowledge:['source-known'],living:{health:{hp:100,maxHp:100}}};
 const s={actors:{a},targets:{},divineEssenceSources:{known:{fact:'source-known'},unknown:{fact:'source-secret'}},runicArtifacts:{own:{owner:'a',charge:2},foreign:{owner:'b',charge:2}},runicSites:{own:{pattern:'known'},foreign:{pattern:'known'}},runicPatterns:{known:{law:'l'}}};
 const variants=[
  ['martial','martial','circulate','vital','vital','gain','martialUse'],
  ['arcane','arcane','circulate','mana','mana','gain','arcaneUse'],
  ['soul','souls','meditate','SU','su','gain','soulAccess'],
  ['runic','runic','charge-core','runic-charge','charge','amount','runicUse'],
  ['dimensional','dimensional','recover','SRU','sru','gain','dimensionalUse'],
  ['transmutation','transmutation','generate-charge','GCU','gcu','chargeGain','transmutationUse'],
  ['covenant','covenant','resonate','CRU','cru','gain','covenantUse'],
  ['mysticism','mysticism','prepare-rite','sacred-charge','charge','gain','mysticismUse'],
  ['godhood','divineFirmaments','draw-essence','DEU','deu','gain','godhoodUse']
 ];
 for(const [system,state,kind,resource,field,gainField,use] of variants){
  s[state]={a:{law:'l',[field]:0}};
  const p={law:'l',kind,seconds:2,...(system==='runic'?{subject:'own',amount:10}:system==='godhood'?{subject:'known'}:{})};
  const t={location:'yard',[system]:p};
  s.targets={[system]:t,attack:{location:'yard',context:{actorId:'a',cost:1,requiresKnowledge:[]},combat:{kind:'strike',opponent:'b',repeatable:true},[use]:system==='runic'?{site:'own'}:{}}};
  const d=recoveryDefinition(s,'a',t);
  assert.equal(d.resource,resource);assert.equal(d.intent,'cultivate-'+system);
  assert.equal(relevantRecovery(s,'a',d,new Map()),false);
  assert.equal(relevantRecovery(s,'a',d,new Map([['b',{}]])),true);
  assert.ok(recoveryUrgency(s,'a',d,{[system]:system==='runic'?{p}:{[gainField]:10}})>70);
  assert.equal(recoveryDefinition(s,'a',{...t,secret:'hidden'}),null);
  assert.equal(recoveryDefinition(s,'a',{...t,location:'elsewhere'}),null);
  assert.equal(recoveryDefinition(s,'a',{...t,[system]:{...p,law:'foreign'}}),null);
  const options=recoveryCatalogue(s,'a',()=>({action:{seconds:2,cost:1}}));
  assert.equal(options.length,1);assert.equal(options[0].resource,resource);
  s.targets.attack.context.requiresKnowledge=['unknown-combat'];
  assert.equal(relevantRecovery(s,'a',d,new Map([['b',{}]])),false);
 }
 assert.equal(recoveryDefinition(s,'a',{location:'yard',godhood:{law:'l',kind:'draw-essence',subject:'unknown'}}),null);
 assert.equal(recoveryDefinition(s,'a',{location:'yard',runic:{law:'l',kind:'charge-core',subject:'foreign'}}),null);
 s.runicPatterns.known.manual='secret-pattern';assert.equal(recoveryDefinition(s,'a',{location:'yard',runic:{law:'l',kind:'charge-core',subject:'own'}}),null);
});

test('actual blocked native expenditure justifies mana recovery even when the authored context is free',()=>{
 const s={actors:{a:{location:'yard',mana:0,knowledge:[],living:{health:{hp:100}}}},arcane:{a:{law:'ac'}},targets:{}};
 const recovery={location:'yard',arcane:{law:'ac',kind:'circulate',seconds:2}},d=recoveryDefinition(s,'a',recovery);
 const target={location:'yard',context:{actorId:'a',cost:0,requiresKnowledge:[]},combat:{kind:'strike',opponent:'b',repeatable:true},dimensionalUse:{anchor:'local'}};
 const threat=new Map([['b',{kind:'kinetic'}]]);
 assert.equal(relevantRecovery(s,'a',d,threat),false);
 assert.equal(relevantRecovery(s,'a',d,threat,[{target,reason:'resource'}]),true);
 for(const t of [{...target,secret:'hidden'},{...target,location:'elsewhere'},{...target,context:{...target.context,requiresKnowledge:['unknown']}},{...target,combat:{...target.combat,opponent:'unseen'}}])assert.equal(relevantRecovery(s,'a',d,threat,[{target:t,reason:'resource'}]),false);
 assert.equal(relevantRecovery(s,'a',d,threat,[{target,reason:'dimensional-capability'}]),false);
 // An old composition is retained for replay, not a fresh combat preference.
 const old={...target,context:{...target.context,cost:5}};
 s.targets['composed-combat-old']=old;
 assert.equal(relevantRecovery(s,'a',d,threat),false);
 assert.equal(relevantRecovery(s,'a',d,threat,[{target:old,reason:'resource'}]),true);
 s.targets.registered=old;assert.equal(relevantRecovery(s,'a',d,threat),true);
 delete s.targets.registered;delete s.targets['composed-combat-old'];
 assert.equal(relevantRecovery(s,'a',d,new Map(),[{target,reason:'resource'}]),false);
 s.targets.recover=recovery;
 assert.equal(recoveryCatalogue(s,'a',()=>({action:{seconds:2,cost:0},arcane:{gain:17}}))[0].possibleGain,17);
 assert.equal(recoveryCatalogue(s,'a',()=>({reason:'resource'}))[0].possibleGain,undefined);
});
test('repeatable funding bounds aggregate actual owned debits and never read delegated or foreign reserves',()=>{
 const s={actors:{a:{mana:90},b:{mana:1}},martial:{a:{vital:20}},souls:{a:{su:100,coherence:50}},transmutation:{a:{law:'g',gcu:100,metabolic:50,strain:4,form:{remaining:3}}},transmutationLaws:{g:{strain:10}},divineFirmaments:{a:{deu:200,network:{balance:80}},b:{deu:1,network:{balance:1},manifestation:{remaining:1}}},runicArtifacts:{r:{owner:'a',charge:100,integrity:20},foreign:{owner:'b',charge:1,integrity:1}}};
 const p={action:{cost:3},technique:{cost:4},transmutation:{vital:6,gcu:5,metabolic:3,strain:2,metamorph:true},runicUse:{site:'r',charge:4,wear:1,donor:'foreign',donorCharge:1},godhood:{kind:'use-delegated',source:'b',sourceDeu:100}};
 assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'vital'}]});
 assert.equal(ownedCostPressure(s,'a',p),18);
 s.divineFirmaments.b.deu=100000;s.runicArtifacts.foreign.charge=10000;
 assert.equal(fundingCeiling(s,'a',p).uses,2);
 assert.equal(ownedCostPressure(s,'a',p),18);
 assert.deepEqual(fundingCeiling(s,'a',{action:{cost:0},godhood:{kind:'use-delegated',source:'b',sourceDeu:100}}),null);
 assert.deepEqual(fundingCeiling(s,'a',{action:{cost:0},godhood:{kind:'use-personal-law',deu:10,reserveSpent:40}}),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'divine-network-reserve'}]});
 assert.deepEqual(fundingCeiling(s,'a',{action:{cost:0},runicUse:{apex:true,costs:[{site:'r',charge:40,wear:2},{site:'r',charge:20,wear:2},{site:'foreign',charge:1000,wear:10}]}}),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'runic-charge',site:'r'}]});
});

import {tacticalOutcome} from './npc-combat.mjs';
test('Arcane intrinsic dispersal is typed, attained, condition-sensitive, and amplified by actual resilience inheritance',()=>{
 const s=deliveryFixture('arcane','arcaneLaws',arcaneHeritage()),m=s.arcane.a,l=s.arcaneLaws.l;
 Object.assign(m,{circle:8,stability:100,architecture:{},open:Array.from({length:8},(_,i)=>'formation-'+(i+1))});l.stability=100;
 const dev=s.actors.a.living.development;
 dev.potential=[{disciplines:['arcane'],profile:'F'},{disciplines:['arcane-resilience'],profile:'SS'}];
 assert.equal(intrinsicDurability(s,'a').magical,12);
 setGift(s,'a','arcane-heritage-resilience-rare','dormant');
 assert.equal(intrinsicDurability(s,'a').magical,12);
 setGift(s,'a','arcane-heritage-resilience-rare');
 assert.equal(intrinsicDurability(s,'a').magical,21);
 m.architecture['arcane-heritage-resilience-rare']=1;assert.equal(intrinsicDurability(s,'a').magical,30);
 const hit={onSuccess:{damage:40,damageKind:'magical',injury:{site:'arm'},fatal:true}};
 const report=applyIntrinsicDurability(s,'a',{combatImpact:true},hit,true);
 assert.equal(report.plan.onSuccess.damage,10);assert.equal(report.report.system,'arcane');assert.equal(report.report.absorbed,30);
 assert.equal(applyIntrinsicDurability(s,'a',{},hit,true).plan,hit);
 for(const kind of ['kinetic','spiritual']){const p={onSuccess:{damage:40,damageKind:kind}};assert.equal(applyIntrinsicDurability(s,'a',{combatImpact:true},p,true).plan,p);}
 m.stability=50;assert.equal(intrinsicDurability(s,'a').magical,15);
 m.stability=0;assert.equal(intrinsicDurability(s,'a').magical,undefined);
 m.stability=100;m.circle=7;assert.equal(intrinsicDurability(s,'a').magical,undefined);
});
test('Genesis intrinsic resilience follows integrated healthy organs, acquired refinement, earned inheritance, and strain',()=>{
 const s=deliveryFixture('transmutation','transmutationLaws',genesisHeritage()),m=s.transmutation.a,l=s.transmutationLaws.l,h=s.actors.a.living.health;
 h.injuries=[];l.strain=100;
 Object.assign(m,{proofs:Array(13).fill('proof'),integrated:['bone','muscle'],refinement:'resilience',strain:0});
 assert.equal(intrinsicDurability(s,'a').kinetic,2);
 setGift(s,'a','primordial-adaptive-bloodline','dormant');assert.equal(intrinsicDurability(s,'a').kinetic,2);
 setGift(s,'a','primordial-adaptive-bloodline');assert.equal(intrinsicDurability(s,'a').kinetic,6);
 m.evolutions={'primordial-adaptive-bloodline':['proof']};assert.equal(intrinsicDurability(s,'a').kinetic,10);
 m.strain=50;assert.equal(intrinsicDurability(s,'a').kinetic,5);
 h.injuries=[{site:'bone'}];assert.equal(intrinsicDurability(s,'a').kinetic,0);
 h.injuries=[];m.integrated=['brain','immune'];m.refinement='regulation';assert.equal(intrinsicDurability(s,'a').kinetic,0);assert.equal(intrinsicDurability(s,'a').magical,5);
 const p={onSuccess:{damage:8,damageKind:'magical'}},r=applyIntrinsicDurability(s,'a',{combatImpact:true},p,true);
 assert.equal(r.report.system,'transmutation');assert.equal(r.plan.onSuccess.damage,3);
 m.strain=100;assert.equal(intrinsicDurability(s,'a').magical,undefined);
});
test('inherited Arcane sight and Soul perception sharpen only their own defensive channels',()=>{
 const s=deliveryFixture('arcane','arcaneLaws',arcaneHeritage()),m=s.arcane.a;
 Object.assign(m,{circle:8,stability:100,architecture:{}});s.arcaneLaws.l.stability=100;
 const base=nativeEvasion(s,'a','magical');
 setGift(s,'a','eyes-first-arcana','dormant');assert.equal(nativeEvasion(s,'a','magical'),base);
 setGift(s,'a','eyes-first-arcana');assert.equal(nativeEvasion(s,'a','magical'),base+3);
 m.architecture['eyes-first-arcana']=2;assert.equal(nativeEvasion(s,'a','magical'),base+9);
 assert.equal(nativeEvasion(s,'a','kinetic'),0);assert.equal(nativeEvasion(s,'a','spiritual'),0);
 m.stability=50;assert.equal(nativeEvasion(s,'a','magical'),Math.floor((base+9)/2));
 const h=soulHeritage(),x=deliveryFixture('souls','soulLaws',h),v=x.souls.a;
 x.soulLaws.l.traits=h.traits;Object.assign(v,{proofs:Array(10).fill('proof'),perception:0,coherence:100,integrity:100,consciousness:100});
 const initial=nativeEvasion(x,'a','spiritual');
 setGift(x,'a','soul-heritage-perception-exceptional');assert.ok(nativeEvasion(x,'a','spiritual')>initial);
 v.coherence=50;assert.ok(nativeEvasion(x,'a','spiritual')<initial);
});
test('observed native mitigation is distinguished from small HP loss due to overkill',()=>{
 const outcome=(nativeAbsorbed,delivered,damage)=>tacticalOutcome({combat:{kind:'strike',hit:true,damage,impact:{nativeAbsorbed,delivered}}});
 assert.equal(outcome(10,90,2),'combat-hit');
 assert.equal(outcome(60,40,40),'combat-countered');
 assert.equal(outcome(100,0,0),'combat-countered');
 const contact=(guardAndCover,equipmentAbsorbed,nativeAbsorbed,delivered)=>tacticalOutcome({combat:{kind:'strike',hit:true,guard:'brace',counter:{absorbed:guardAndCover},damage:delivered,impact:{guardAndCover,equipmentAbsorbed,nativeAbsorbed,delivered}}});
 assert.equal(contact(10,5,5,80),'combat-hit');
 assert.equal(contact(30,15,10,45),'combat-countered');
});

import {authorityForm,authorityContest} from './combat-authority.mjs';
test('authority contests use actual matching refined counter capacity and paid output rather than a common rank',()=>{
 const attack={combat:{damageKind:'magical'},arcaneUse:{manifestation:'domain'}},power={system:'arcane'},defense={godhoodUse:{mode:'personal-law'}};
 const guard={system:'godhood',against:'magical',capacity:100,reinforced:true};
 assert.deepEqual(authorityContest(attack,power,true,25,guard,defense),{adjustment:12,report:{outcome:'suppressed',attacking:'arcane-domain',defending:'divine-personal-law'}});
 assert.deepEqual(authorityContest(attack,power,true,200,guard,defense),{adjustment:-4,report:{outcome:'penetrated',attacking:'arcane-domain',defending:'divine-personal-law'}});
 assert.equal(authorityContest(attack,power,true,100,guard,defense).adjustment,0);
 assert.equal(authorityContest(attack,power,false,200,guard,defense).adjustment,0);
 assert.equal(authorityContest(attack,power,true,200,{...guard,against:'kinetic'},defense),null);
 assert.equal(authorityContest(attack,power,true,200,{...guard,reinforced:false},defense),null);
 assert.equal(authorityContest(attack,power,true,200,null,defense),null);
 assert.equal(authorityContest({combat:{damageKind:'magical'}},null,false,25,guard,defense).adjustment,12);
 assert.equal(authorityContest(attack,power,true,Number.MAX_SAFE_INTEGER,{...guard,capacity:1},{}).adjustment,-12);
 assert.equal(authorityContest(attack,power,true,20,{...guard,capacity:100},{}).adjustment,0);
 assert.equal(authorityForm({covenantUse:{mode:'network'}},'covenant'),null);
 assert.equal(authorityForm({godhoodUse:{mode:'delegated'}},'godhood'),null);
 assert.equal(authorityForm({arcaneUse:{manifestation:'release'}},'arcane'),null);
 assert.equal(authorityForm({martialIntentUse:{domain:'Sword Intent'}},'martial'),'martial-intent');
 assert.equal(tacticalOutcome({combat:{kind:'strike',hit:false,authorityContest:{outcome:'suppressed'}}}),'combat-suppressed');
});

import {localAuthorities,domainContest,combinedAuthorityPressure} from './combat-domains.mjs';
test('local native fields require living owners, actual location, duration, conditions and finite permission',()=>{
 const s=setup(),law={refinementLaw:{version:1}},field={location:'yard',until:s.time+30};
 s.arcaneLaws={ac:{...law,stability:100,advanced:{domainBonus:8},apex:{worldBonus:12}}};
 s.arcane={b:{law:'ac',circle:15,stability:100,advanced:{domain:{...field}},apex:{world:{...field}}}};
 s.soulLaws={sl:law};s.souls={b:{law:'sl',proofs:Array(12).fill('proof'),authority:8,integrity:100,coherence:100,consciousness:100,manifestations:{domain:{...field}}}};
 s.dimensionalLaws={di:{...law,strain:100,integrity:100}};s.dimensionalAnchors={anchor:{law:'di',location:'yard'}};
 s.dimensional={b:{law:'di',proofs:Array(13).fill('proof'),anchors:['anchor'],authority:{anchor:'anchor',until:field.until},integrity:100,strain:0}};
 s.mysticismLaws={my:law};s.mysticismSites={site:{law:'my',location:'yard',patron:'a'}};
 s.mysticism={b:{law:'my',patron:'a',proofs:Array(10).fill('proof'),domain:{site:'site',until:field.until,remaining:1}}};
 s.divineFirmamentLaws={go:law};s.divineDomains={domain:{law:'go',location:'yard'}};
 s.divineFirmaments={b:{law:'go',domain:'domain',proofs:Array(7).fill('proof'),manifestation:{until:field.until,remaining:1}}};
 const fields=kind=>localAuthorities(s,'b','yard',5,kind);
 assert.deepEqual(fields('magical').map(x=>[x.form,x.strength]),[['arcane-world',6],['spatial-authority',4],['sacred-domain',3],['divine-manifestation',5]]);
 assert.deepEqual(fields('kinetic').map(x=>x.form),['spatial-authority']);
 assert.deepEqual(fields('spiritual').map(x=>x.form),['soul-domain','sacred-domain','divine-manifestation']);
 s.arcane.b.apex.world.until=s.time+4;assert.equal(fields('magical')[0].form,'arcane-domain');
 s.arcane.b.stability=50;assert.equal(fields('magical')[0].strength,2);
 s.souls.b.coherence=50;assert.equal(fields('spiritual')[0].strength,2);
 s.dimensional.b.anchors=[];assert.deepEqual(fields('kinetic'),[]);
 s.mysticism.b.domain.remaining=0;s.divineFirmaments.b.manifestation.remaining=0;assert.deepEqual(fields('spiritual').map(x=>x.form),['soul-domain']);
 s.mysticism.b.domain.remaining=1;s.actors.a.living.health.hp=0;assert.deepEqual(fields('spiritual').map(x=>x.form),['soul-domain']);
 s.actors.b.location='other';assert.deepEqual(fields('magical'),[]);
 s.actors.b.location='yard';s.time=field.until;assert.deepEqual(fields('magical'),[]);
});
test('domain clashes compare strongest eligible field without universal ranks, extra rolls, free offensive authority or stacked bonuses',()=>{
 const s=setup(),field={location:'yard',until:s.time+20};
 s.arcaneLaws={ac:{refinementLaw:{version:1},stability:100,advanced:{domainBonus:8},apex:{worldBonus:12}}};
 const ar=()=>({law:'ac',circle:15,stability:100,advanced:{domain:{...field}}});
 s.arcane={b:ar()};const t={location:'yard',combat:{damageKind:'magical'}},offense={system:'arcane'};
 const contest=(p=null,r=false)=>domainContest(s,'a','b',t,5,p,r);
 assert.deepEqual(contest(),{adjustment:4,report:{outcome:'suppressed',defending:'arcane-domain'}});
 s.arcane.a=ar();assert.equal(contest().adjustment,0);
 s.arcane.a.apex={world:{...field}};assert.equal(contest().adjustment,0);
 assert.equal(contest(offense,false).adjustment,0);
 assert.equal(contest({system:'runic'},true).adjustment,0);
 assert.deepEqual(contest(offense,true),{adjustment:-2,report:{outcome:'dominant',defending:'arcane-domain',attacking:'arcane-world'}});
 assert.equal(domainContest(s,'a','b',{...t,combat:{damageKind:'kinetic'}},5,offense,true),null);
 s.arcane.b.advanced.domain.until=s.time;assert.equal(contest(offense,true).adjustment,-6);
 assert.equal(contest(),null);
 assert.equal(combinedAuthorityPressure({adjustment:12},{adjustment:4}),12);
 assert.equal(combinedAuthorityPressure({adjustment:-12},{adjustment:-6}),-12);
 assert.equal(combinedAuthorityPressure({adjustment:4},{adjustment:-6}),-2);
 assert.equal(tacticalOutcome({combat:{kind:'strike',hit:false,domainContest:{outcome:'suppressed'}}}),'combat-suppressed');
 assert.equal(tacticalOutcome({combat:{kind:'strike',hit:false,domainContest:{outcome:'suppressed'},authorityContest:{outcome:'penetrated'},authorityPressure:'dominant'}}),'combat-miss');
});

import {tacticalBreach,breachResistance,supportedPressure} from './combat-survival.mjs';
test('tactical penetration requires a funded refined strike and a real opening, remains bounded by residual output',()=>{
 const t={combat:{kind:'strike',scaling:'native',investment:4}};
 assert.equal(tacticalBreach(t,false,{opening:'ally'},0),null);
 assert.equal(tacticalBreach(t,true,{},0),null);
 assert.equal(tacticalBreach({combat:{...t.combat,kind:'area'}},true,{opening:'ally'},3),null);
 assert.equal(tacticalBreach({combat:{...t.combat,investment:1}},true,{opening:'ally'},3),null);
 const breach=tacticalBreach(t,true,{opening:'ally'},0);
 assert.deepEqual(breach,{opportunity:'coordinated-opening',percent:35});
 assert.equal(breachResistance(100,40,breach),10);
 assert.equal(breachResistance(20,100,breach),7);
 assert.equal(breachResistance(1000,3,breach),0);
 const s=deliveryFixture('arcane','arcaneLaws',arcaneHeritage()),m=s.arcane.a;
 Object.assign(m,{circle:12,stability:100,architecture:{},open:[]});s.arcaneLaws.l.stability=100;
 const p={onSuccess:{damage:25,damageKind:'magical'}};
 assert.equal(intrinsicDurability(s,'a').magical,30);
 const plain=applyIntrinsicDurability(s,'a',{combatImpact:true},p,true);
 assert.equal(plain.plan.onSuccess.damage,0);
 const pierced=applyIntrinsicDurability(s,'a',{combatImpact:true,tacticalBreach:breach},p,true);
 assert.equal(pierced.plan.onSuccess.damage,1);assert.equal(pierced.report.absorbed,24);assert.deepEqual(pierced.report.breach,{opportunity:'coordinated-opening',bypassed:1});
 assert.equal(applyIntrinsicDurability(s,'a',{tacticalBreach:breach},p,true).plan,p);
 assert.deepEqual(supportedPressure(6,{opening:'ally'}),{adjustment:4,support:'opening'});
 assert.deepEqual(supportedPressure(-1,{cover:'ally'}),{adjustment:0,support:'cover'});
 assert.deepEqual(supportedPressure(6,{cover:'ally'}),{adjustment:6});
 assert.deepEqual(supportedPressure(0,{opening:'ally'}),{adjustment:0});
});
test('critically injured autonomous combatant retreats along an explicitly known route without an authored retreat goal',()=>{
 let s=setup();s.actors.b.attribute=30;s.actors.b.agency={combatTactics:true,personality:{ambition:10,diligence:20,caution:90,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 s.targets.escape={location:'yard',progress:0,travel:{to:'shelter',cost:1,seconds:2,knowledge:'escape-route'}};
 s.targets.unknown={location:'yard',progress:0,travel:{to:'unknown',cost:1,seconds:1,knowledge:'hidden-route'}};
 s.actors.b.knowledge.push('escape-route');strike(s,'first',{damage:65});s=commit(act(s,'first'));
 assert.equal(s.actors.b.living.health.hp,35);
 const r=act(s,'b','b','npc-turn');s=commit(r);
 assert.equal(r.result.npcAction.targetId,'escape');assert.equal(s.actors.b.location,'shelter');assert.equal(s.actors.a.location,'yard');assert.equal(s.actors.b.mana,99);assert.deepEqual(s.actors.b.agency.goals,[]);
});

import {pursuitTrails} from './combat-pursuit.mjs';
function pursuitSetup(concealed=false){
 const s=setup();s.actors.b.attribute=200;s.actors.a.attribute=240;
 s.actors.b.agency={combatTactics:true,personality:{ambition:90,diligence:60,caution:20,compassion:20,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 s.targets.path={location:'yard',progress:0,travel:{to:'shelter',cost:1,seconds:2,knowledge:'path-knowledge',concealed}};
 s.targets.far={location:'shelter',progress:0,travel:{to:'distant',cost:1,seconds:2,knowledge:'far-knowledge'}};
 for(const id of ['a','b'])s.actors[id].knowledge.push('path-knowledge');
 s.actors.a.knowledge.push('far-knowledge');
 strike(s,'first',{damage:5});s.actors.a.attribute=400;
 target(s,'return','b',{kind:'strike',opponent:'a',damage:5,damageKind:'kinetic',repeatable:true});s.targets.return.location='shelter';
 return s;
}
test('witnessed hostile movement permits independent pursuit and actual local re-engagement, with ordinary travel cost and replay',()=>{
 let s=pursuitSetup();s=commit(act(s,'first'));s=commit(act(s,'path','a','move'));
 assert.equal(pursuitTrails(s,'b')[0].targetId,'path');assert.equal(s.actors.b.location,'yard');
 const q=req(s,'b','b','npc-turn'),r=resolve(s,q,'defender');s=commit(r);
 assert.equal(r.result.npcAction.targetId,'path');assert.equal(s.actors.b.location,'shelter');assert.equal(s.actors.b.mana,99);
 assert.ok(s.actors.b.agency.memory.some(e=>e.outcome==='pursuit-contact'&&e.actorId==='a'));
 assert.equal(pursuitTrails(s,'b').length,0);
 assert.deepEqual(resolve(s,q,'defender').result,r.result);
 // A registered local response is available; no automatic attack or free move.
 const follow=act(s,'b','b','npc-turn');s=commit(follow);assert.equal(follow.result.npcAction.targetId,'return');assert.equal(s.actors.b.mana,96);
});
test('a stale observed trail may lead to an empty location, but concealed, unknown and expired trails cannot drive pursuit',()=>{
 let s=pursuitSetup();s=commit(act(s,'first'));s=commit(act(s,'path','a','move'));s=commit(act(s,'far','a','move'));
 const r=act(s,'b','b','npc-turn');s=commit(r);assert.equal(s.actors.b.location,'shelter');assert.equal(s.actors.a.location,'distant');
 assert.equal(s.actors.b.agency.memory.some(e=>e.outcome==='pursuit-contact'),false);
 for(const mode of ['concealed','unknown','expired']){
  let n=pursuitSetup(mode==='concealed');
  if(mode==='unknown')n.actors.b.knowledge=n.actors.b.knowledge.filter(k=>k!=='path-knowledge');
  n=commit(act(n,'first'));n=commit(act(n,'path','a','move'));
  if(mode==='expired')n.time+=61;
  assert.deepEqual(pursuitTrails(n,'b'),[],mode);
 }
});
test('independent route-specific paid withdrawal protects a departure and clears the helper state without inventing concealment elsewhere',()=>{
 let s=pursuitSetup();s.actors.c={...structuredClone(s.actors.a),controller:'helper',living:ordinaryHuman('Helper')};
 target(s,'screen','c',{kind:'team',mode:'withdrawal',ally:'a',mission:'path'});
 s=commit(act(s,'first'));
 assert.equal(act(s,'screen','c','attempt','player').result.reason,'unauthorized');
 s=commit(act(s,'screen','c'));assert.equal(s.actors.c.mana,97);
 assert.equal(view(s,'c','helper').combatTeam.mode,'withdrawal');
 const r=act(s,'path','a','move');s=commit(r);
 assert.deepEqual(r.result.withdrawal,{provider:'c'});assert.equal(s.actors.c.location,'yard');assert.equal(s.actors.c.combatTeam,undefined);
 assert.deepEqual(pursuitTrails(s,'b'),[]);assert.equal(s.actors.b.location,'yard');
});

test('paid opposed interception delays only the specified route and can be countered by independent withdrawal support',()=>{
 let s=setup();s.actors.a.attribute=200;
 s.targets.path={location:'yard',progress:0,travel:{to:'shelter',cost:1,seconds:2,knowledge:'path-knowledge'}};
 s.targets.other={location:'yard',progress:0,travel:{to:'elsewhere',cost:1,seconds:2}};
 for(const id of ['a','b'])s.actors[id].knowledge.push('path-knowledge');
 target(s,'intercept','a',{kind:'position',mode:'intercept',opponent:'b',mission:'path'});
 const r=act(s,'intercept');s=commit(r);assert.equal(r.result.success,true);assert.equal(s.actors.a.mana,97);
 assert.equal(view(s,'a','player').combatPosition.mode,'intercept');
 const q=req(s,'path','b','move'),m=resolve(s,q,'defender'),n=commit(m);
 assert.equal(m.result.elapsed,5);assert.deepEqual(m.result.interception,{provider:'a',delay:3});
 assert.equal(n.actors.b.mana,99);assert.equal(n.actors.a.combatPosition,undefined);assert.equal(n.actors.b.location,'shelter');
 assert.deepEqual(resolve(n,q,'defender').result,m.result);
 const alternate=act(s,'other','b','move');assert.equal(alternate.result.elapsed,2);assert.equal(alternate.result.interception,undefined);commit(alternate);
 s.actors.c={...structuredClone(s.actors.a),controller:'helper',living:ordinaryHuman('Helper')};delete s.actors.c.combatPosition;
 target(s,'screen','c',{kind:'team',mode:'withdrawal',ally:'b',mission:'path'});
 s=commit(act(s,'screen','c'));const covered=act(s,'path','b','move');commit(covered);
 assert.equal(covered.result.elapsed,2);assert.equal(covered.result.interception,undefined);assert.equal(covered.result.withdrawal.provider,'c');
});
test('attained paid Arcane tracking recovers a concealed departure, not an unseen current position',()=>{
 let s=pursuitSetup(true);const agency=s.actors.b.agency;delete s.actors.b.agency;
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spells={};
 l.principles.flame.applications.push('track');
 for(let i=1;i<=4;i++)spells['spell-'+i]={law:'ac',name:'Trace formula '+i,components:['flame','lance','focus','extend','shape'].slice(0,i+1),seconds:2};
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:spells,arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 function train(kind,extra={}){s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=commit(act(s,'train','b','cultivate-arcane'));}
 function fill(){let n=0;while(s.actors.b.mana<arcaneView(s,'b').arcane.capacity){assert.ok(++n<1000);train('circulate',{effort:100});}}
 train('ignite');for(let i=1;i<=4;i++){fill();for(const k of spells['spell-'+i].components)if(!s.arcane.b.study[k])train('study-principle',{subject:k,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'spell-'+i,...(kind==='practice-spell'?{effort:100}:{})});for(const family of ['channel','node','junction','affinity','formation'])train('open-structure',{subject:family+'-'+i});train('advance-circle',{subject:i});}
 fill();s.actors.b.agency=agency;
 target(s,'search','b',{kind:'track',opponent:'a',route:'path'},{arcaneUse:{spell:'spell-1',application:'track'}});s.targets.search.context.cost=0;s.targets.search.context.seconds=2;
 s.actors.b.agency.goals.push({id:'search',targetId:'search',intent:'attempt',motive:'survival',priority:90,repeat:false,done:false});
 s=commit(act(s,'first'));s=commit(act(s,'path','a','move'));s=commit(act(s,'far','a','move'));
 assert.deepEqual(pursuitTrails(s,'b'),[]);const reserve=s.actors.b.mana;
 const r=act(s,'b','b','npc-turn');s=commit(r);
 assert.equal(r.result.npcAction.targetId,'search');assert.equal(r.result.combat.found,true);assert.equal(r.result.combat.route,'path');assert.ok(s.actors.b.mana<reserve);assert.equal(s.actors.b.location,'yard');
 assert.equal(pursuitTrails(s,'b')[0].targetId,'path');
 const follow=act(s,'b','b','npc-turn');s=commit(follow);assert.equal(s.actors.b.location,'shelter');assert.equal(s.actors.a.location,'distant');assert.equal(s.actors.b.agency.memory.some(e=>e.outcome==='pursuit-contact'),false);
});

import {architectureCondition,architectureWoundView,applyArchitectureTrauma} from './native-trauma.mjs';
test('native trauma is scoped to delivered typed wounds and preserves the original proof and resource owners',()=>{
 const s=setup(),law={refinementLaw:{version:1}},w=s.actors.a.living.health.injuries;
 s.martialLaws={l:law};s.martial={a:{law:'l',awake:true,proofs:['proof']}};
 s.arcaneLaws={l:law};s.arcane={a:{law:'l',circle:8,stability:100}};
 s.soulLaws={l:law};s.souls={a:{law:'l',proofs:['proof'],coherence:50,integrity:90}};
 s.dimensionalLaws={l:{...law,integrity:30}};s.dimensional={a:{law:'l',proofs:['proof'],integrity:30}};
 s.transmutationLaws={l:{...law,strain:30}};s.transmutation={a:{law:'l',proofs:['proof'],strain:29}};
 const wound=(site,kind,id)=>{w.push({id,site,description:'Wound'});return {onSuccess:{damage:20,damageKind:kind,injury:{site}}};};
 const apply=(p,id)=>applyArchitectureTrauma(s,'a',{combatImpact:true},p,true,{injuryId:id,hpDelta:-20});
 const a=wound('mana-circuit','magical','a1');assert.equal(applyArchitectureTrauma(s,'a',{},a,true,{injuryId:'a1',hpDelta:-20}),null);
 assert.equal(applyArchitectureTrauma(s,'a',{combatImpact:true},a,true,{hpDelta:0}),null);
 assert.deepEqual(apply(a,'a1'),{system:'arcane',injuryId:'a1',stabilityDelta:-5});
 assert.equal(s.arcane.a.stability,95);assert.equal(architectureCondition(s,'a','arcane'),80);
 assert.equal(architectureCondition(s,'a','martial'),100);
 assert.deepEqual(apply(wound('meridian','kinetic','m1'),'m1'),{system:'martial',injuryId:'m1'});
 assert.deepEqual(apply(wound('soul-anchor','spiritual','s1'),'s1'),{system:'soul',injuryId:'s1'});
 assert.equal(s.souls.a.coherence,50);assert.equal(s.souls.a.integrity,90);
 assert.deepEqual(apply(wound('spatial-lattice','magical','d1'),'d1'),{system:'dimensional',injuryId:'d1',integrityDelta:-5});
 assert.deepEqual(apply(wound('genesis-core','kinetic','g1'),'g1'),{system:'transmutation',injuryId:'g1',strainDelta:1});
 assert.equal(s.dimensional.a.integrity,25);assert.equal(s.transmutation.a.strain,30);
 assert.deepEqual(architectureWoundView(s,'a').map(x=>x.system),['martial','arcane','soul','dimensional','transmutation']);
 for(let i=0;i<5;i++)wound('mana-core','magical','extra-'+i);
 assert.equal(architectureCondition(s,'a','arcane'),40);
 assert.equal(scaleNativeBonus(100n,{architecture:200,talent:100,heritage:0,condition:40}),80n);
 assert.equal(s.arcane.a.circle,8);assert.equal(s.dimensional.a.proofs.length,1);
 s.actors.a.living.health.injuries=w.filter(i=>!['mana-core','mana-circuit'].includes(i.site));
 assert.equal(architectureCondition(s,'a','arcane'),100);assert.equal(s.arcane.a.stability,95);
});

test('medicinal care is a known local independently funded treatment, consumes owned stock once and permits autonomous rehabilitation',()=>{
 let s=setup();const h=s.actors.b.living.health;h.hp=80;h.injuries.push({id:'wound-test',site:'arm',description:'Injury'});
 s.actors.b.agency={combatTactics:true,personality:{ambition:10,diligence:40,caution:80,compassion:40,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 s.goods={items:{salve:{name:'Restorative salve',kind:'medicine'}},recipes:{},stocks:{a:{salve:5},b:{salve:2}}};
 s.targets.remedy={location:'yard',progress:0,healthCare:{kind:'treat',hp:10,injuryId:'wound-test',cost:2,seconds:4,uses:2,knowledge:'salve-method',medicine:{item:'salve',amount:2}}};
 const unknown=structuredClone(s);delete unknown.actors.b.agency;assert.equal(act(unknown,'remedy','b','treat').result.reason,'care-unknown');
 s.actors.b.knowledge.push('salve-method');
 const unfunded=structuredClone(s);delete unfunded.actors.b.agency;unfunded.goods.stocks.b={};
 assert.equal(act(unfunded,'remedy','b','treat').result.reason,'medicine-stock');
 const request=req(s,'b','b','npc-turn'),r=resolve(s,request,'defender');s=commit(r);
 assert.equal(r.result.npcAction.targetId,'remedy');assert.deepEqual(r.result.health.medicineConsumed,{item:'salve',amount:2});
 assert.equal(s.actors.b.living.health.hp,90);assert.equal(s.actors.b.living.health.injuries.length,0);
 assert.deepEqual(s.goods.stocks.b,{});assert.equal(s.goods.stocks.a.salve,5);assert.equal(s.actors.b.mana,98);
 assert.equal(s.targets.remedy.healthCare.uses,1);assert.deepEqual(resolve(s,request,'defender').result,r.result);
 assert.deepEqual(s.actors.b.agency.goals,[]);
});

test('medicinal treatment does not authorize another patient or spend their supplies',()=>{
 let s=setup();s.actors.b.living.health.hp=60;s.goods={items:{salve:{name:'Salve',kind:'medicine'},fruit:{name:'Fruit',kind:'food'}},recipes:{},stocks:{a:{salve:2},b:{salve:2}}};
 s.targets.remedy={location:'yard',progress:0,healthCare:{kind:'treat',patient:'b',hp:15,cost:2,seconds:5,uses:1,medicine:{item:'salve',amount:1}}};
 assert.equal(act(s,'remedy','a','treat').result.reason,'patient-unauthorized');
 assert.equal(s.goods.stocks.a.salve,2);assert.equal(s.goods.stocks.b.salve,2);
 const invalid=structuredClone(s);invalid.targets.remedy.healthCare.medicine.item='fruit';assert.throws(()=>validate(invalid),/invalid medicinal treatment/);
 // Same-controller treatment follows the already established patient permission.
 s.actors.b.controller='player';const r=act(s,'remedy','a','treat');s=commit(r);
 assert.equal(s.actors.a.living.health.hp,100);assert.equal(s.actors.b.living.health.hp,75);
 assert.equal(s.goods.stocks.a.salve,1);assert.equal(s.goods.stocks.b.salve,2);
 assert.equal(s.targets.remedy.healthCare.uses,0);
});

test('a qualified independent healer offers known local care, respects refusal and treats only with actual consent and medicine',()=>{
 let s=setup();const agency=(compassion,carePolicy)=>({personality:{ambition:10,diligence:40,caution:20,compassion,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy});
 s.actors.a.agency=agency(90,'open');s.actors.b.agency=agency(20,'open');s.actors.b.living.health.hp=60;
 s.economy={balances:{a:0,b:0},professions:{medicine:{skills:['diagnosis'],qualifications:['healer'],levels:[{cp:0,title:'Student'}]}}};
 s.actors.a.career={medicine:{cp:0,skills:['diagnosis'],qualifications:['healer'],reputation:0}};
 s.actors.a.knowledge.push('clinical-method');
 s.goods={items:{salve:{name:'Restorative salve',kind:'medicine'}},recipes:{},stocks:{a:{salve:2},b:{salve:1}}};
 s.targets.clinic={location:'yard',progress:0,healthCare:{kind:'treat',patient:'b',hp:20,cost:2,seconds:5,uses:2,consentWindow:12,consentSeconds:2,knowledge:'clinical-method',credential:{profession:'medicine',qualification:'healer'},medicine:{item:'salve',amount:1}}};
 const refuse=structuredClone(s);refuse.actors.b.agency.carePolicy='never';
 const declined=act(refuse,'a','a','npc-turn');const refused=commit(declined);
 assert.equal(declined.result.social.outcome,'declined');assert.equal(refused.actors.b.living.health.hp,60);assert.equal(refused.goods.stocks.a.salve,2);
 assert.notEqual(act(refused,'a','a','npc-turn').result.status,'committed');
 const offer=act(s,'a','a','npc-turn');s=commit(offer);
 assert.equal(offer.result.social.outcome,'accepted');assert.equal(s.actors.b.living.health.hp,60);assert.equal(s.goods.stocks.a.salve,2);
 const care=act(s,'a','a','npc-turn');s=commit(care);
 assert.equal(care.result.health.patientId,'b');assert.equal(s.actors.b.living.health.hp,80);assert.equal(s.goods.stocks.a.salve,1);assert.equal(s.goods.stocks.b.salve,1);
 assert.equal(s.actors.b.agency.consents.length,0);assert.notEqual(act(s,'a','a','npc-turn').result.status,'committed');
});

test('calibrated Arcane control follows actual stability and earned origin casting, with independent wound impairment',()=>{
 const s=deliveryFixture('arcane','arcaneLaws',arcaneHeritage()),m=s.arcane.a,l=s.arcaneLaws.l;
 Object.assign(m,{circle:8,stability:100,architecture:{}});
 l.stability=100;l.principles={fire:{kind:'essence'}};s.arcaneSpells={fire:{components:['fire']}};
 const t={arcaneUse:{spell:'fire'}},p=(plans={arcaneUse:{}})=>refinedNative(s,'a',t,'arcane',plans);
 const power=scaleNativeBonus(100n,p()),precision=deliveryPrecision(s,'a',t,'arcane',{arcaneUse:{}});
 m.stability=50;assert.equal(p().condition,50);assert.equal(scaleNativeBonus(100n,p()),power/2n);assert.equal(deliveryPrecision(s,'a',t,'arcane',{arcaneUse:{}}),Math.floor(precision/2));
 s.actors.a.living.health.injuries=[{id:'w',site:'mana-circuit'}];assert.equal(p().condition,40);
 m.stability=0;assert.equal(scaleNativeBonus(100n,p()),0n);
 // Only a prepared, validated native origin cast bypasses the stability factor.
 assert.equal(p({arcaneUse:{origin:true}}).condition,80);
});
test('funding estimate excludes the final functional unit of spiritual coherence',()=>{
 const s={actors:{a:{mana:100}},souls:{a:{su:100,coherence:12}}},p={action:{cost:0},soulAccess:{su:3,coherence:4}};
 assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'soul-coherence'}]});
 s.souls.a.coherence=13;assert.equal(fundingCeiling(s,'a',p).uses,3);
 s.souls.a.coherence=4;assert.equal(fundingCeiling(s,'a',p).uses,0);
});

test('refined native delivery precision follows actual channel condition, not the wielder of an artifact or an unrelated rank',()=>{
 const soul=deliveryFixture('souls','soulLaws',soulHeritage()),sm=soul.souls.a;
 Object.assign(sm,{proofs:Array(12).fill('proof'),coherence:100,integrity:100,consciousness:100});
 const sp=()=>deliveryPrecision(soul,'a',{soulAccess:{form:'domain'}},'soul',{});
 const sound=sp();assert.ok(sound>0);sm.integrity=50;assert.equal(sp(),Math.floor(sound/2));
 const space=deliveryFixture('dimensional','dimensionalLaws',dimensionalHeritage()),dm=space.dimensional.a,dl=space.dimensionalLaws.l;
 Object.assign(dm,{integrity:100,strain:0});Object.assign(dl,{integrity:100,strain:100,positions:{j:{group:'junction'}}});
 dm.open=Array(30).fill('j');
 const dp=()=>deliveryPrecision(space,'a',{dimensionalUse:{application:'fold'}},'dimensional',{});
 const stable=dp();assert.equal(stable,3);dm.integrity=50;dm.strain=50;assert.equal(dp(),Math.floor(stable/4));
 const runic={actors:{a:deliveryActor()},runicSites:{r:{pattern:'p'}},runicPatterns:{p:{law:'l',material:'metal'}},runicLaws:{l:{refinementLaw:{version:1},materials:{metal:{durability:100}}}},runicArtifacts:{r:{integrity:100,calibration:{level:4}}}};
 const rp=()=>deliveryPrecision(runic,'a',{runicUse:{site:'r',authority:true}},'runic',{});
 const pristine=rp();assert.ok(pristine>0);runic.actors.a.living.health.hp=1;assert.equal(rp(),pristine);runic.runicArtifacts.r.integrity=50;assert.equal(rp(),Math.floor(pristine/2));
 const genesis=deliveryFixture('transmutation','transmutationLaws',genesisHeritage()),gm=genesis.transmutation.a;
 gm.proofs=Array(15).fill('proof');gm.strain=0;genesis.transmutationLaws.l.strain=100;
 const gp=()=>deliveryPrecision(genesis,'a',{transmutationUse:{application:'metamorphic'}},'transmutation',{});
 const healthy=gp();assert.ok(healthy>0);genesis.actors.a.living.health.hp=50;gm.strain=50;assert.equal(gp(),Math.floor(healthy/4));
 const covenant=deliveryFixture('covenant','covenantLaws',covenantHeritage()),cm=covenant.covenant.a;
 cm.proofs=Array(12).fill('proof');cm.strain=0;covenant.covenantLaws.l.maxStrain=100;
 const cp=()=>deliveryPrecision(covenant,'a',{covenantUse:{mode:'network'}},'covenant',{});
 const coordinated=cp();assert.ok(coordinated>0);cm.strain=50;assert.equal(cp(),Math.floor(coordinated/2));
});

import {combatRenewal,combatCatalogue} from './combat-options.mjs';
test('recurring combat distinguishes owned endurance from renewed independent supernatural consent',()=>{
 const cases=[
  [{covenantUse:{law:'co',pact:'pact'}},['unspent-pact-harmony']],
  [{covenantUse:{mode:'projection'}},['pact-permission']],
  [{covenantUse:{mode:'network'}},['network-permissions']],
  [{mysticismUse:{mode:'theophany'}},['sacred-request','concord-consent']],
  [{mysticismUse:{mode:'domain'}},[]],
  [{godhoodUse:{mode:'delegated'}},['divine-grant']],
  [{godhoodUse:{mode:'kingdom'}},['divine-grant']],
  [{godhoodUse:{mode:'personal-law'}},[]],
  [{combat:{scaling:'patronage'}},['patronage-blessing']]
 ];
 for(const [t,r] of cases)assert.deepEqual(combatRenewal(t),r);
 const s=setup();
 s.covenant={a:{law:'co',cru:100,strain:0}};s.covenantLaws={co:{maxStrain:20}};
 s.mysticism={a:{domain:{remaining:5},incarnation:{remaining:2},charge:50}};
 s.divineFirmaments={a:{deu:100000,manifestation:{remaining:2},network:{balance:100000}},b:{deu:1000000}};
 assert.deepEqual(fundingCeiling(s,'a',{action:{cost:0},covenant:{cru:10,strain:4,consumePermission:true}}),{scope:'owned-reserves-only',uses:5,limitedBy:[{resource:'covenant-strain'}]});
 assert.deepEqual(fundingCeiling(s,'a',{action:{cost:0},mysticism:{kind:'use-incarnation',charge:0,combatUses:2}}),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'sacred-incarnation-uses'}]});
 assert.deepEqual(fundingCeiling(s,'a',{action:{cost:0},mysticism:{kind:'use-theophany',charge:16,domainUses:2}}),{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'sacred-domain-uses'}]});
 assert.deepEqual(fundingCeiling(s,'a',{action:{cost:0},godhood:{kind:'use-manifestation',deu:10000,combatUses:2}}),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'divine-manifestation-uses'}]});
 assert.equal(fundingCeiling(s,'a',{action:{cost:0},godhood:{kind:'use-delegated',source:'b',sourceDeu:5000}}),null);
 target(s,'pledged','a',{kind:'strike',opponent:'b',damage:10,damageKind:'spiritual',scaling:'native',repeatable:true},{covenantUse:{mode:'projection'}});
 const [option]=combatCatalogue(s,'a',()=>({reason:'covenant-capability'}));
 assert.equal(option.ready,false);assert.deepEqual(option.renewalRequired,['pact-permission']);assert.equal(option.funding,undefined);
});

import {combatExpenditure} from './combat-options.mjs';
test('combat expenditure accounts for donor wear and one-use sacred and divine authority without charging them again',()=>{
 const rune= combatExpenditure({action:{cost:0},runicUse:{site:'main',charge:4,wear:2,donor:'donor',donorCharge:3}});
 assert.deepEqual(rune,[{resource:'runic-charge',amount:4,owner:'main'},{resource:'runic-integrity',amount:2,owner:'main'},{resource:'runic-charge',amount:3,owner:'donor'},{resource:'runic-integrity',amount:1,owner:'donor'}]);
 const lattice=combatExpenditure({action:{cost:0},runicUse:{site:'member',charge:0,wear:2,latticeSupply:{site:'root',charge:7}}});assert.deepEqual(lattice,[{resource:'runic-integrity',amount:2,owner:'member'},{resource:'runic-charge',amount:7,owner:'root'},{resource:'runic-integrity',amount:1,owner:'root'}]);
 const sacred=combatExpenditure({action:{cost:2},mysticism:{kind:'use-theophany',charge:18,domainUses:2}});
 assert.deepEqual(sacred.map(x=>[x.resource,x.amount]),[['mana',2],['sacred-charge',18],['sacred-domain-uses',2],['sacred-request',1],['concord-consent',1]]);
 const delegated=combatExpenditure({action:{cost:2},godhood:{kind:'use-delegated',source:'patron',sourceDeu:5000}});
 assert.deepEqual(delegated,[{resource:'mana',amount:2,owner:'actor'},{resource:'DEU',amount:5000,owner:'patron'},{resource:'divine-manifestation-uses',amount:1,owner:'patron'},{resource:'divine-grant',amount:1,owner:'patron'}]);
});

test('A04: equal and unequal opponents exchange actual paid attacks until their current funding is exhausted',ctx=>{
 function encounter(stronger,seed=undefined){
  let s=setup();if(seed!==undefined)s.rng=seed;
  s.actors.a.attribute=stronger?80:20;s.actors.b.attribute=20;
  for(const id of ['a','b']){s.actors[id].mana=12;s.actors[id].proficiency=0;}
  strike(s,'a-attack',{damage:12,repeatable:true});
  target(s,'b-attack','b',{kind:'strike',opponent:'a',damage:12,damageKind:'kinetic',repeatable:true});
  const initial=s.time,exchanges=[];
  const ready=(id)=>view(s,id,s.actors[id].controller).combatOptions.find(x=>x.targetId===id+'-attack');
  for(let round=0;round<4;round++)for(const id of ['a','b']){
   const other=id==='a'?'b':'a',option=ready(id),before=s.actors[other].living.health.hp;
   assert.equal(option.ready,true);assert.equal(option.funding.uses,4-round);
   const r=act(s,id+'-attack',id);s=commit(r);
   assert.equal(r.result.manaDelta,-3);assert.equal(r.result.elapsed,5);
   assert.equal(s.actors[other].living.health.hp,before-r.result.combat.damage);
   exchanges.push({actor:id,hit:r.result.success,damage:r.result.combat.damage,mana:s.actors[id].mana,hp:s.actors[other].living.health.hp,elapsed:r.result.elapsed});
  }
  for(const id of ['a','b']){
   assert.equal(s.actors[id].mana,0);assert.equal(ready(id).ready,false);
   const r=act(s,id+'-attack',id);assert.equal(r.result.reason,'resource');assert.equal(r.state,s);
  }
  assert.equal(s.time-initial,40);assert.equal(s.revision,8);
  return {stronger,exchanges,hp:{a:s.actors.a.living.health.hp,b:s.actors.b.living.health.hp},elapsed:s.time-initial};
 }
 const equal=encounter(false),unequal=encounter(true);
 assert.ok(unequal.exchanges.filter(x=>x.actor==='a').every(x=>x.hit));
 assert.ok(unequal.exchanges.filter(x=>x.actor==='b').every(x=>!x.hit));
 assert.equal(unequal.hp.a,100);assert.equal(unequal.hp.b,52);
 assert.ok(equal.hp.b>=unequal.hp.b);
 const matches=Array.from({length:8},(_,i)=>encounter(false,i+1)),disparities=Array.from({length:8},(_,i)=>encounter(true,i+1));
 const summary=xs=>({encounters:xs.length,aHits:xs.reduce((n,x)=>n+x.exchanges.filter(y=>y.actor==='a'&&y.hit).length,0),bHits:xs.reduce((n,x)=>n+x.exchanges.filter(y=>y.actor==='b'&&y.hit).length,0),elapsed:xs.reduce((n,x)=>n+x.elapsed,0)});
 const matched=summary(matches),disparate=summary(disparities);assert.ok(matched.aHits>0&&matched.bHits>0);assert.equal(disparate.aHits,32);assert.equal(disparate.bHits,0);
 ctx.diagnostic('Actual paid comparative combat '+JSON.stringify({equal,unequal,matched,disparate}));
});

test('physical endurance spends stamina rather than mana, while paid misses and rest resolve once',()=>{
 let s=setup();s.actors.a.mana=0;s.actors.a.living.health.stamina=10;s.actors.a.living.health.maxStamina=100;
 strike(s,'physical',{damage:12,repeatable:true});
 const ready=()=>view(s,'a','player').combatOptions.find(x=>x.targetId==='physical');
 assert.equal(ready().funding.uses,2);assert.deepEqual(ready().funding.limitedBy,[{resource:'stamina'}]);
 const request=req(s,'physical'),r=resolve(s,request,'player');s=commit(r);assert.equal(r.result.staminaDelta,-5);assert.equal(r.result.manaDelta,0);assert.equal(s.actors.a.living.health.stamina,5);
 assert.deepEqual(resolve(s,request,'player'),r);s.actors.b.attribute=200;
 const miss=act(s,'physical');s=commit(miss);assert.equal(miss.result.success,false);assert.equal(miss.result.staminaDelta,-5);assert.equal(s.actors.a.living.health.stamina,0);
 assert.equal(act(s,'physical').result.reason,'stamina');assert.equal(ready().ready,false);
 s.targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 s.actors.a.mana=100;const rest=act(s,'rest','a','rest');s=commit(rest);assert.equal(rest.result.staminaDelta,25);assert.equal(rest.result.health.hpDelta,0);assert.equal(s.actors.a.mana,100);assert.equal(s.targets.rest.healthCare.uses,1);assert.equal(ready().funding.uses,5);
 const bad=structuredClone(s);bad.actors.a.living.health.stamina=101;assert.throws(()=>validate(bad),/invalid stamina/);
});

test('combat breathing uses existing recovery action, spends time and never restores health or mana',()=>{
 let s=setup();Object.assign(s.actors.a.living.health,{hp:60,stamina:0,maxStamina:100});s.actors.a.mana=0;
 target(s,'breath','a',{kind:'recover',repeatable:true});Object.assign(s.targets.breath.context,{seconds:10,cost:0});
 strike(s,'physical',{damage:12,repeatable:true});assert.equal(act(s,'physical').result.reason,'stamina');
 const ready=view(s,'a','player').combatOptions.find(x=>x.targetId==='breath');assert.equal(ready.staminaGain,5);
 const request=req(s,'breath'),r=resolve(s,request,'player');s=commit(r);assert.equal(r.result.staminaDelta,5);assert.equal(r.result.elapsed,10);assert.equal(s.actors.a.living.health.hp,60);assert.equal(s.actors.a.mana,0);
 assert.deepEqual(resolve(s,request,'player'),r);
 const attack=act(s,'physical');s=commit(attack);assert.equal(s.actors.a.living.health.stamina,0);assert.equal(s.time,15);
});

test('sustained physical exchanges spend and recover only actual stamina and permit a cautious exhausted NPC to withdraw',ctx=>{
 let s=setup();s.actors.a.attribute=200;s.actors.b.attribute=80;
 for(const id of ['a','b']){Object.assign(s.actors[id].living.health,{stamina:10,maxStamina:100});s.actors[id].mana=0;}
 strike(s,'jab',{damage:5,repeatable:true});
 target(s,'return','b',{kind:'strike',opponent:'a',damage:5,damageKind:'kinetic',repeatable:true});
 for(const id of ['a','b']){target(s,'breathe-'+id,id,{kind:'recover',repeatable:true});Object.assign(s.targets['breathe-'+id].context,{cost:0,seconds:10});}
 const exchanges=[];
 for(let round=0;round<4;round++){
  for(const [id,key] of [['a','jab'],['b','return']]){
   if(s.actors[id].living.health.stamina<5){const b=act(s,'breathe-'+id,id);s=commit(b);assert.equal(b.result.staminaDelta,5);exchanges.push({actor:id,action:'breath',elapsed:b.result.elapsed});}
   const attack=act(s,key,id);s=commit(attack);assert.equal(attack.result.staminaDelta,-5);assert.equal(attack.result.manaDelta,0);exchanges.push({actor:id,action:'strike',damage:attack.result.combat.damage,elapsed:attack.result.elapsed});
  }
 }
 assert.equal(s.time,80);assert.ok(['a','b'].every(id=>s.actors[id].living.health.stamina===0&&s.actors[id].mana===0));
 // An independent cautious combatant may choose a known withdrawal route;
 // remove the fixture's optional breathing target before installing agency.
 // Keep historical targets: disable breathing by moving its location.
 s.targets['breathe-b'].location='shelter';
 s.actors.b.agency={combatTactics:true,personality:{ambition:10,diligence:20,caution:90,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted'};
 // A new witnessed assault supplies real threat evidence after agency begins.
 s.targets.escape={location:'yard',progress:0,travel:{to:'shelter',cost:0,seconds:2,knowledge:'escape-route'}};s.actors.b.knowledge.push('escape-route');
 s=commit(act(s,'breathe-a'));s=commit(act(s,'jab'));
 const withdrawal=act(s,'b','b','npc-turn');s=commit(withdrawal);assert.equal(withdrawal.result.npcAction.targetId,'escape');assert.equal(s.actors.b.location,'shelter');
 ctx.diagnostic('Actual sustained physical exchanges '+JSON.stringify({exchanges,finalHp:{a:s.actors.a.living.health.hp,b:s.actors.b.living.health.hp},elapsed:s.time}));
});

test('contextual combat composition preserves known targets, paid effort, native timing and replay',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();s.actors.a.attribute=200;Object.assign(s.actors.a.living.health,{stamina:20,maxStamina:100});s.actors.a.mana=0;
 s.actors.c={...structuredClone(s.actors.b),living:ordinaryHuman('Second opponent')};
 strike(s,'practice-strike',{damage:12,repeatable:true});strike(s,'known-encounter',{opponent:'c',damage:5,repeatable:true});
 const inspect=x=>inspectComposition({text:JSON.stringify(s)},s.campaignId,'player','a',x),x={template:'practice-strike',opponent:'c',tempo:'heavy',investment:1};
 const before=JSON.stringify(s),p=inspect(x);assert.equal(p.ready,true);assert.equal(p.seconds,8);assert.ok(p.expenditure.some(z=>z.resource==='stamina'&&z.amount===8));assert.equal(JSON.stringify(s),before);
 assert.equal(inspect({...x,investment:4}).ready,false);assert.equal(inspect({...x,opponent:'hidden'}).ready,false);
 const request={...req(s,p.targetId),inputs:p.inputs};
 const tampered=resolve(s,{...request,inputs:{composition:{...x,tempo:'quick'}}},'player');assert.equal(tampered.result.status,'rejected');assert.equal(tampered.state,s);
 const result=resolve(s,request,'player');s=commit(result);assert.equal(result.result.staminaDelta,-8);assert.equal(result.result.manaDelta,0);assert.equal(result.result.combat.opponent,'c');assert.equal(s.actors.c.living.health.hp,88);assert.equal(s.actors.b.living.health.hp,100);assert.equal(result.result.elapsed,8);
 assert.deepEqual(resolve(s,request,'player'),result);assert.equal(inspect(x).ready,false);
});

test('earned Arcane application composes a paid strike without gaining a new spell or granting a rank',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();s.actors.b.attribute=220;
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:{flame:spell},arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 function train(kind,extra={}){s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=commit(act(s,'train','b','cultivate-arcane'));}
 train('ignite');for(const subject of spell.components)train('study-principle',{subject,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 for(let i=0;s.actors.b.mana<arcaneView(s,'b').arcane.capacity&&i<100;i++)train('circulate',{effort:100});
 target(s,'native-lance','b',{kind:'strike',opponent:'a',damage:3,damageKind:'magical',scaling:'native',repeatable:true},{arcaneUse:{spell:'flame',application:'heat'}});
 s.targets['native-lance'].context.cost=0;s.actors.b.living.health.stamina=10;
 // A legitimately disclosed local opponent does not require another
 // separately authored spell attack; an undisclosed actor still does.
 s.actors.c={...structuredClone(s.actors.a),living:ordinaryHuman('Third actor')};
 const x={template:'native-lance',opponent:'c',tempo:'heavy',investment:1};
 const inspect=(state,composition=x)=>inspectComposition({text:JSON.stringify(state)},state.campaignId,'defender','b',composition);
 assert.equal(inspect(s).ready,false);
 s.world.entities.encounter={kind:'person',name:'Third actor',summary:'A disclosed local person.',links:[{kind:'actor',id:'c'}],revision:s.revision};
 s.world.facts['fact-encounter']={entityId:'encounter',text:'The practitioner recognizes the local person.',kind:'fact',discovery:'narrative',revision:s.revision};
 s.actors.b.knowledge.push('fact-encounter');
 const remote=structuredClone(s);remote.actors.c.location='elsewhere';assert.equal(inspect(remote).ready,false);
 const fatal=structuredClone(s);fatal.lifecycles={a:{ageSeconds:0,registeredAt:0}};fatal.targets['native-lance'].combat.fatal=true;assert.equal(inspect(fatal).ready,false);
 const injured=structuredClone(s);injured.targets['native-lance'].combat.injury={site:'arm',description:'Bruised arm',blocks:['grip']};assert.equal(inspect(injured).ready,false);
 // Direct formula use needs no pre-authored attack or counter template.
 const free=structuredClone(s);delete free.targets['native-lance'];const cast={arcaneCast:{spell:'flame',application:'heat',opponent:'c',tempo:'heavy',investment:1}},ward={arcaneCast:{spell:'flame',application:'heat',investment:1}};
 const castPlan=inspect(free,cast),wardPlan=inspect(free,ward);assert.equal(castPlan.ready,true,JSON.stringify(castPlan));assert.equal(wardPlan.ready,true,JSON.stringify(wardPlan));assert.equal(castPlan.seconds,8);assert.equal(wardPlan.seconds,2);assert.equal(inspect(free,{arcaneCast:{...cast.arcaneCast,opponent:'a'}}).ready,false);assert.equal(inspect(free,{arcaneCast:{...cast.arcaneCast,application:'move'}}).ready,false);assert.equal(inspect(free,{arcaneCast:{...cast.arcaneCast,spell:'unknown'}}).ready,false);
 const drained=structuredClone(free);drained.actors.b.mana=0;assert.equal(inspect(drained,cast).reason,'resource');assert.equal(inspect(drained,ward).reason,'resource');
 const directReq={...req(free,castPlan.targetId,'b'),inputs:castPlan.inputs},direct=resolve(free,directReq,'defender');commit(direct);assert.equal(direct.result.success,true);assert.equal(direct.result.manaDelta,-castPlan.expenditure.find(e=>e.resource==='mana').amount);assert.equal(direct.result.combat.opponent,'c');assert.ok(direct.result.combat.damage>0);assert.equal(direct.state.arcane.b.circle,free.arcane.b.circle);assert.deepEqual(resolve(direct.state,directReq,'defender'),direct);
 const wardReq={...req(free,wardPlan.targetId,'b'),inputs:wardPlan.inputs},prepared=resolve(free,wardReq,'defender');commit(prepared);assert.equal(prepared.result.success,true);assert.equal(prepared.result.manaDelta,-wardPlan.expenditure.find(e=>e.resource==='mana').amount);assert.equal(prepared.state.actors.b.combatGuard.counter.against,'magical');assert.deepEqual(resolve(prepared.state,wardReq,'defender'),prepared);
 const attack=state=>{const n=structuredClone(state);n.actors.a.attribute=1000;strike(n,'incoming-magic',{damage:30,damageKind:'magical',repeatable:true});return act(n,'incoming-magic');};const raw=attack(free),defended=attack(prepared.state);commit(raw);commit(defended);assert.equal(raw.result.success,true);assert.equal(defended.result.success,true);assert.ok(defended.result.combat.damage<raw.result.combat.damage);assert.ok(defended.result.combat.counter.absorbed>0);assert.equal(defended.state.actors.b.combatGuard,undefined);
 const p=inspect(s);
 assert.equal(p.ready,true);assert.equal(p.seconds,8);const cost=p.expenditure.find(e=>e.resource==='mana').amount,rank=s.arcane.b.circle,mana=s.actors.b.mana;
 const q={...req(s,p.targetId,'b'),inputs:p.inputs},out=resolve(s,q,'defender');s=commit(out);
 assert.equal(out.result.manaDelta,-cost);assert.equal(s.actors.b.mana,mana-cost);assert.equal(s.actors.b.living.health.stamina,10);assert.equal(s.arcane.b.circle,rank);assert.ok(out.result.combat.damage>0);assert.equal(out.result.combat.opponent,'c');assert.equal(s.actors.a.living.health.hp,100);assert.ok(s.actors.c.living.health.hp<100);assert.equal(s.targets['native-lance'].combat.opponent,'a');assert.deepEqual(resolve(s,q,'defender'),out);
 assert.ok(!view(s,'b','defender').combatOptions.some(o=>o.targetId===p.targetId));
});
test('a stamina-enabled character can catch their breath without a bespoke local recovery definition',async()=>{
 const {inspectCombat}=await import('./gameplay.mjs');
 let s=currentSetup();Object.assign(s.actors.a.living.health,{hp:70,stamina:0,maxStamina:160});s.actors.a.mana=0;
 const before=JSON.stringify(s),p=inspectCombat({text:before},s.campaignId,'player','a').options.find(x=>x.kind==='recover');
 assert.ok(p?.ready);assert.equal(p.staminaGain,8);assert.equal(JSON.stringify(s),before);
 const q=req(s,p.targetId),out=resolve(s,q,'player');s=commit(out);
 assert.equal(out.result.staminaDelta,8);assert.equal(out.result.elapsed,10);assert.equal(s.actors.a.mana,0);assert.equal(s.actors.a.living.health.hp,70);
 assert.deepEqual(resolve(s,q,'player'),out);assert.ok(s.targets[p.targetId]);
});

test('ordinary contextual defences cost bodily stamina and affect the next real impact without an authored technique',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 const start=()=>{const s=currentSetup();s.actors.a.attribute=80;Object.assign(s.actors.b.living.health,{stamina:20,maxStamina:100});s.actors.b.mana=0;strike(s,'incoming',{damage:30,repeatable:true});return s;};
 let s=start();
 const inspect=(x,state=s)=>inspectComposition({text:JSON.stringify(state)},state.campaignId,'defender','b',x);
 const before=JSON.stringify(s),brace=inspect({stance:'brace'});
 assert.ok(brace.ready);assert.equal(brace.seconds,2);assert.deepEqual(brace.expenditure,[{resource:'stamina',amount:5,owner:'actor'}]);assert.equal(JSON.stringify(s),before);
 assert.equal(inspect({stance:'counter'}).ready,false);assert.equal(inspect({stance:'brace',investment:4}).ready,false);
 const noStamina=start();delete noStamina.actors.b.living.health.stamina;delete noStamina.actors.b.living.health.maxStamina;
 assert.equal(inspect({stance:'brace'},noStamina).ready,false);
 const wounded=start();wounded.actors.b.living.health.injuries.push({id:'leg-wound',site:'leg',description:'Injured leg',blocks:['movement']});
 assert.equal(inspect({stance:'evade'},wounded).ready,false);
 const exhausted=start();exhausted.actors.b.living.health.stamina=4;assert.equal(inspect({stance:'brace'},exhausted).ready,false);
 const request={...req(s,brace.targetId,'b'),inputs:brace.inputs};
 assert.equal(resolve(s,{...request,inputs:{composition:{stance:'evade'}}},'defender').result.status,'rejected');
 const guarded=resolve(s,request,'defender');s=commit(guarded);
 assert.equal(guarded.result.combat.established,true);assert.equal(guarded.result.staminaDelta,-5);assert.equal(guarded.result.manaDelta,0);
 assert.equal(s.time,2);assert.equal(s.actors.b.living.health.stamina,15);assert.equal(inspect({stance:'brace'}).ready,false);
 assert.deepEqual(resolve(s,request,'defender'),{state:s,result:guarded.result});
 const hit=act(s,'incoming');s=commit(hit);assert.equal(hit.result.combat.damage,20);assert.equal(s.actors.b.living.health.hp,80);assert.equal(s.actors.b.combatGuard,undefined);
 const evade=inspect({stance:'evade'});assert.ok(evade.ready);const evaded=resolve(s,{...req(s,evade.targetId,'b'),inputs:evade.inputs},'defender');s=commit(evaded);
 assert.equal(evaded.result.combat.established,true);assert.equal(s.actors.b.combatGuard.mode,'evade');assert.equal(s.actors.b.living.health.stamina,10);assert.equal(s.actors.b.mana,0);
 assert.equal(s.time,9);
});

test('contextual movement traverses portions of a known local corridor with actual time, stamina, position and contact',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:2,y:0};
 Object.assign(s.actors.b.living.health,{stamina:20,maxStamina:100});s.actors.b.mana=0;
 strike(s,'incoming',{damage:30,reach:2,repeatable:true});
 target(s,'corridor','b',{kind:'reposition',from:{x:2,y:0},to:{x:10,y:0},repeatable:true});
 // Contextual knowledge must refer to an actual registered world fact.
 s.world.entities['yard-corridor']={kind:'place',name:'Yard corridor',summary:'An open directed local passage.',links:[],revision:s.revision};
 s.world.facts['fact-open-corridor']={entityId:'yard-corridor',text:'The corridor leads east through the yard.',kind:'fact',discovery:'narrative',revision:s.revision};
 Object.assign(s.targets.corridor.context,{seconds:8,cost:4,requiresKnowledge:['fact-open-corridor']});s.actors.b.knowledge.push('fact-open-corridor');
 const inspect=(to,state=s)=>inspectComposition({text:JSON.stringify(state)},state.campaignId,'defender','b',{movement:{template:'corridor',to}});
 const before=JSON.stringify(s),first=inspect({x:6,y:0});assert.ok(first.ready);assert.equal(first.seconds,4);assert.deepEqual(first.expenditure,[{resource:'stamina',amount:2,owner:'actor'}]);assert.equal(JSON.stringify(s),before);
 assert.equal(inspect({x:6,y:1}).ready,false);assert.equal(inspect({x:11,y:0}).ready,false);assert.equal(inspect({x:1,y:0}).ready,false);
 const unknown=structuredClone(s);unknown.actors.b.knowledge=[];assert.equal(inspect({x:6,y:0},unknown).ready,false);
 const hurt=structuredClone(s);hurt.actors.b.living.health.injuries.push({id:'leg-wound',site:'leg',description:'Injured leg',blocks:['movement']});assert.equal(inspect({x:6,y:0},hurt).ready,false);
 const exhausted=structuredClone(s);exhausted.actors.b.living.health.stamina=1;assert.equal(inspect({x:6,y:0},exhausted).ready,false);
 const req1={...req(s,first.targetId,'b'),inputs:first.inputs};
 const moved=resolve(s,req1,'defender');s=commit(moved);assert.equal(moved.result.combat.moved,true);assert.equal(moved.result.elapsed,4);assert.equal(moved.result.staminaDelta,-2);assert.equal(moved.result.manaDelta,0);
 assert.deepEqual(s.actors.b.combatCoordinates,{location:'yard',x:6,y:0});assert.equal(s.actors.b.living.health.stamina,18);
 assert.deepEqual(resolve(s,req1,'defender'),{state:s,result:moved.result});
 assert.equal(act(s,'incoming').result.reason,'combat-out-of-reach');
 assert.equal(inspect({x:4,y:0}).ready,false);assert.equal(inspect({x:6,y:0}).ready,false);
 const second=inspect({x:10,y:0});assert.ok(second.ready);assert.equal(second.seconds,4);
 const last=resolve(s,{...req(s,second.targetId,'b'),inputs:second.inputs},'defender');s=commit(last);
 assert.deepEqual(s.actors.b.combatCoordinates,{location:'yard',x:10,y:0});assert.equal(s.time,8);assert.equal(s.actors.b.living.health.stamina,16);assert.equal(s.actors.b.mana,0);
 assert.equal(s.targets.corridor.progress,0);assert.equal(s.targets.corridor.context.uses,1);
});

test('an ambitious independent ordinary defender can retaliate against an observed attacker without an authored response',()=>{
 let s=setup();Object.assign(s.actors.b.living.health,{stamina:30,maxStamina:100});s.actors.b.attribute=80;s.actors.b.mana=0;s.actors.a.attribute=14;
 s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',combatTactics:true,routine:{interval:1,nextAt:0}};
 strike(s,'incoming',{damage:5,repeatable:true});const attack=act(s,'incoming');s=commit(attack);
 // A paid miss also supplies legitimate observation of the assailant.
 assert.ok(s.actors.b.agency.memory.some(e=>e.actorId==='a'&&['attacked-hit','attacked-miss'].includes(e.outcome)));
 const q=req(s,'b','b','npc-turn'),out=resolve(s,q,'world');s=commit(out);
 assert.equal(out.result.combat.kind,'strike');assert.equal(out.result.combat.opponent,'a');assert.ok(out.result.staminaDelta<0);assert.equal(s.actors.b.mana,0);
 assert.equal(s.targets[out.result.npcAction.targetId].combat.fatal,undefined);assert.deepEqual(resolve(s,q,'world'),{state:s,result:out.result});
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 // NPC turns have a real routine interval. A separate owned local action
 // advances the shared clock without clearing the quick strike's recovery.
 for(const id of ['watch-assailant','watch-again'])s.targets[id]={location:'yard',progress:0,context:{actorId:'a',description:'Observe the opponent',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]}};
 assert.equal(resolve(s,req(s,'b','b','npc-turn'),'world').result.reason,'routine-not-due');
 s=commit(act(s,'watch-assailant'));
 assert.ok(s.actors.b.combatRecovery.until>s.time);
 // A strike must not leave an ordinary NPC permanently unable to act.
 const breathRequest=req(s,'b','b','npc-turn'),before=s.actors.b.living.health.stamina,time=s.time,remaining=s.actors.b.combatRecovery.until-time;
 // A materially depleted practitioner can take the existing full rest,
 // even while physically recovering. The brief opening is not a refill.
 const tired=structuredClone(s);tired.actors.b.living.health.stamina=10;
 const fullRest=resolve(tired,req(tired,'b','b','npc-turn'),'world'),rested=commit(fullRest);
 assert.equal(fullRest.result.combat.kind,'recover');assert.equal(rested.time,time+10);assert.ok(rested.actors.b.living.health.stamina>10);assert.equal(rested.actors.b.mana,0);
 assert.ok(before>Math.floor(s.actors.b.living.health.maxStamina/4));
 const breath=resolve(s,breathRequest,'world');s=commit(breath);
 assert.equal(breath.result.combat.kind,'recover');assert.equal(remaining,1);assert.equal(s.actors.b.living.health.stamina,before);assert.equal(s.time,time+remaining);assert.equal(s.actors.b.mana,0);
 assert.equal(s.actors.b.combatRecovery,undefined);assert.deepEqual(resolve(s,breathRequest,'world'),{state:s,result:breath.result});
 s=commit(act(s,'watch-again'));
 const next=resolve(s,req(s,'b','b','npc-turn'),'world');s=commit(next);assert.equal(next.result.combat.kind,'strike');
});

test('ordinary tactical fallback reevaluates persisted guard when an observed assailant closes distance; cautious actors still defend',()=>{
 const opening=caution=>{
  let s=setup();Object.assign(s.actors.b.living.health,{stamina:60,maxStamina:100});s.actors.b.attribute=80;s.actors.b.mana=0;s.actors.a.attribute=14;
  s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:3,y:0};
  s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:100-caution,diligence:80,caution,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',combatTactics:true,routine:{interval:1,nextAt:0}};
  strike(s,'incoming',{damage:5,reach:3,repeatable:true});
  target(s,'approach','a',{kind:'reposition',from:{x:0,y:0},to:{x:2,y:0},repeatable:true});
  s=commit(act(s,'incoming'));
  const first=resolve(s,req(s,'b','b','npc-turn'),'world');s=commit(first);assert.equal(first.result.combat.kind,'guard');
  const firstId=first.result.npcAction.targetId;assert.ok(firstId.startsWith('composed-combat-'));
  s=commit(act(s,'approach'));assert.equal(s.actors.a.combatCoordinates.x,2);
  // A subsequent assault consumes the existing guard and renews observation.
  s=commit(act(s,'incoming'));
  return {s,firstId};
 };
 for(const caution of [0,90]){
  let {s,firstId}=opening(caution);
  const q=req(s,'b','b','npc-turn'),out=resolve(s,q,'world');s=commit(out);
  assert.equal(out.result.combat.kind,caution?'guard':'strike');assert.ok(s.targets[firstId]);assert.equal(s.actors.b.mana,0);assert.deepEqual(resolve(s,q,'world'),{state:s,result:out.result});
 }
});


test('independent NPC can redirect its own repeatable attack against a witnessed assailant without a bespoke target',()=>{
 let s=setup();s.actors.b.attribute=80;s.actors.a.attribute=14;
 s.actors.c={...structuredClone(s.actors.a),controller:'other',living:ordinaryHuman('Other person')};
 s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',combatTactics:true,routine:{interval:1,nextAt:0}};
 // Legacy actor without stamina still has the existing paid contextual
 // template law, but cannot originate a new bodily unarmed composition.
 target(s,'learned-strike','b',{kind:'strike',opponent:'c',damage:12,damageKind:'kinetic',repeatable:true});
 strike(s,'incoming',{damage:5,repeatable:true});s=commit(act(s,'incoming'));
 const q=req(s,'b','b','npc-turn'),mana=s.actors.b.mana,out=resolve(s,q,'world');s=commit(out);
 assert.equal(out.result.combat.kind,'strike');assert.equal(out.result.combat.opponent,'a');assert.equal(out.result.manaDelta,-3);assert.equal(s.actors.b.mana,mana-3);
 assert.equal(s.targets['learned-strike'].combat.opponent,'c');assert.equal(s.actors.c.living.health.hp,100);assert.equal(s.targets[out.result.npcAction.targetId].combat.fatal,undefined);
 assert.deepEqual(resolve(s,q,'world'),{state:s,result:out.result});assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('contextual grapple, restraint, escape and voluntary release use shared body, clock and receipts',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();s.actors.a.attribute=80;s.actors.b.attribute=14;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:40,maxStamina:100});s.actors[id].mana=0;}
 for(const id of ['a','b']){
  s.world.entities['person-'+id]={kind:'person',name:s.actors[id].living.name,summary:'Local person',links:[{kind:'actor',id}],revision:0};
  s.world.facts['fact-person-'+id]={entityId:'person-'+id,text:'Recognised person',kind:'fact',discovery:'narrative',revision:0};
 }
 s.actors.a.knowledge.push('fact-person-b');s.actors.b.knowledge.push('fact-person-a');
 const inspect=(state,actor,mode,opponent)=>inspectComposition({text:JSON.stringify(state)},state.campaignId,state.actors[actor].controller,actor,{control:{mode,opponent}});
 const action=(state,actor,mode,opponent)=>{const p=inspect(state,actor,mode,opponent);assert.ok(p.ready,JSON.stringify(p));const q={...req(state,p.targetId,actor),inputs:p.inputs};return {q,out:resolve(state,q,state.actors[actor].controller)};};
 const distant=structuredClone(s);distant.actors.b.combatCoordinates.x=3;assert.equal(inspect(distant,'a','grapple','b').ready,false);
 const injured=structuredClone(s);injured.actors.a.living.health.injuries.push({id:'hurt',site:'arm',description:'Grip blocked',blocks:['grip']});assert.equal(inspect(injured,'a','grapple','b').ready,false);
 const {q,out}=action(s,'a','grapple','b');s=commit(out);assert.equal(out.result.success,true);assert.equal(s.time,5);assert.equal(s.actors.a.living.health.stamina,35);assert.equal(s.actors.b.living.health.hp,100);
 assert.equal(view(s,'b','defender').combatHold.role,'held');assert.equal(view(s,'a','player').combatHold.role,'holder');assert.equal(s.actors.b.combatHold.until,17);
 assert.deepEqual(resolve(s,q,'player'),{state:s,result:out.result});assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 const forged=structuredClone(s);forged.actors.b.combatHold.until++;assert.throws(()=>validate(forged),/hold evidence/);
 s.targets.exit={location:'yard',progress:0,travel:{to:'elsewhere',cost:0,seconds:2,knowledge:'exit-route'}};s.actors.b.knowledge.push('exit-route');
 assert.equal(act(s,'exit','b','move').result.reason,'combat-held');
 assert.equal(inspect(s,'b','grapple','a').ready,false);
 // Equalise actual ability after the hold for the deterministic escape
 // fixture; no auto-escape, and a weaker impossible contest is rejected.
 assert.equal(inspect(s,'b','escape','a').ready,false);
 const release=action(s,'a','release','b');s=commit(release.out);assert.equal(release.out.result.success,true);assert.equal(release.out.result.roll,null);assert.equal(s.actors.b.combatHold,undefined);assert.equal(s.actors.a.living.health.stamina,35);
 s.actors.a.attribute=14;s.actors.b.attribute=80;
 const second=action(s,'b','grapple','a');s=commit(second.out);assert.equal(second.out.result.success,true);
 // A separate comparable hold can be escaped using an actual uncertain roll.
 const equal=structuredClone(s);equal.actors.a.attribute=80;equal.actors.b.attribute=80;
 let escaped;for(let seed=1;seed<100&&!escaped;seed++){const x=structuredClone(equal);x.rng=seed;const z=action(x,'a','escape','b');if(z.out.result.success)escaped=z;}
 assert.ok(escaped);const freed=commit(escaped.out);assert.equal(freed.actors.a.combatHold,undefined);assert.equal(escaped.out.result.staminaDelta,-5);
});


test('sustained holds advance through paid pin and capture, allow surrender, and expire without permanent custody',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();s.actors.a.attribute=80;s.actors.b.attribute=14;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:50,maxStamina:100});s.actors[id].mana=0;}
 for(const id of ['a','b']){
  s.world.entities['person-'+id]={kind:'person',name:s.actors[id].living.name,summary:'Local person',links:[{kind:'actor',id}],revision:0};
  s.world.facts['fact-person-'+id]={entityId:'person-'+id,text:'Recognised person',kind:'fact',discovery:'narrative',revision:0};
 }
 s.actors.a.knowledge.push('fact-person-b');s.actors.b.knowledge.push('fact-person-a');
 const inspect=(state,actor,mode,opponent)=>inspectComposition({text:JSON.stringify(state)},state.campaignId,state.actors[actor].controller,actor,{control:{mode,opponent}});
 const apply=(state,actor,mode,opponent)=>{const p=inspect(state,actor,mode,opponent);assert.ok(p.ready,JSON.stringify(p));const q={...req(state,p.targetId,actor),inputs:p.inputs},out=resolve(state,q,state.actors[actor].controller);assert.equal(out.result.success,true,JSON.stringify(out.result));return {state:commit(out),q,out};};
 assert.equal(inspect(s,'a','capture','b').ready,false);
 let x=apply(s,'a','grapple','b');s=x.state;
 assert.equal(inspect(s,'a','capture','b').ready,false);
 x=apply(s,'a','maintain','b');s=x.state;assert.equal(s.actors.b.combatHold.until,22);assert.equal(s.actors.a.living.health.stamina,40);
 x=apply(s,'a','pin','b');s=x.state;assert.equal(view(s,'b','defender').combatHold.phase,'pinned');
 x=apply(s,'a','capture','b');s=x.state;assert.equal(view(s,'b','defender').combatHold.phase,'captured');assert.equal(s.actors.b.combatHold.until,50);assert.equal(s.actors.a.living.health.stamina,30);
 assert.deepEqual(resolve(s,x.q,'player'),{state:s,result:x.out.result});assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 const expired=structuredClone(s);expired.time=50;assert.equal(view(expired,'b','defender').combatHold,undefined);assert.equal(inspect(expired,'a','maintain','b').ready,false);
 x=apply(s,'a','release','b');s=x.state;assert.equal(s.actors.b.combatHold,undefined);
 x=apply(s,'b','surrender','a');s=x.state;assert.equal(x.out.result.roll,null);assert.equal(s.actors.b.combatHold,undefined);assert.equal(view(s,'b','defender').combatSurrender.recipient,'a');
 x=apply(s,'a','capture','b');s=x.state;assert.equal(x.out.result.combat.acceptedSurrender,true);assert.equal(x.out.result.roll,null);assert.equal(s.actors.b.combatSurrender,undefined);
 assert.equal(s.actors.b.living.health.hp,100);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('restrained independent NPC pays for its own contested escape and cannot be ordered to surrender',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();s.actors.a.attribute=80;s.actors.b.attribute=80;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:50,maxStamina:100});s.actors[id].mana=0;}
 s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:80,diligence:80,caution:20,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 target(s,'known-encounter','a',{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true});
 const p=inspectComposition({text:JSON.stringify(s)},s.campaignId,'player','a',{control:{mode:'grapple',opponent:'b'}});assert.ok(p.ready);
 let caught;for(let seed=1;seed<100&&!caught;seed++){const x=structuredClone(s);x.rng=seed;const q={...req(x,p.targetId),inputs:p.inputs},out=resolve(x,q,'player');if(out.result.success)caught=out;}
 assert.ok(caught);s=commit(caught);
 const q=req(s,'b','b','npc-turn'),out=resolve(s,q,'world');s=commit(out);
 assert.equal(out.result.combat.mode,'escape');assert.equal(out.result.staminaDelta,-5);assert.equal(out.result.elapsed,3);assert.equal(s.actors.b.living.health.stamina,45);assert.equal(!!s.actors.b.combatHold,!out.result.success);
 assert.deepEqual(resolve(s,q,'world'),{state:s,result:out.result});
});


test('earned local Arcane perception permits paid first-contact defence without disclosing private sensory state',()=>{
 let s=setup();s.embodiedAscension=true;s.actors.a.attribute=220;s.actors.b.attribute=220;
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spells={};
 for(let i=1;i<=4;i++)spells['sense-spell-'+i]={law:'ac',name:'Flame formation '+i,components:['flame','lance','focus','extend','shape'].slice(0,i+1),seconds:2};
 const enrollment={law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}};
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:spells,arcaneEnroll:{a:structuredClone(enrollment),b:structuredClone(enrollment)}});
 function train(a,kind,extra={}){s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=commit(act(s,'train',a,'cultivate-arcane'));}
 function fill(a){let n=0;while(s.actors[a].mana<arcaneView(s,a).arcane.capacity){assert.ok(++n<1000);train(a,'circulate',{effort:100});}}
 for(const [a,limit] of [['a',2],['b',4]]){
  train(a,'ignite');
  for(let i=1;i<=limit;i++){
   fill(a);const subject='sense-spell-'+i;
   for(const k of spells[subject].components)if(!s.arcane[a].study[k])train(a,'study-principle',{subject:k,effort:100});
   for(const kind of ['weave-spell','practice-spell','prove-spell'])train(a,kind,{subject,...(kind==='practice-spell'?{effort:100}:{})});
   for(const family of ['channel','node','junction','affinity','formation'])train(a,'open-structure',{subject:family+'-'+i});
   train(a,'advance-circle',{subject:i});
  }fill(a);
 }
 delete s.targets.train;
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:2,y:0};
 s.world.entities['known-caster']={kind:'person',name:'Known caster',summary:'A recognized local person.',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.world.facts['fact-caster']={entityId:'known-caster',text:'The local caster is recognized.',kind:'fact',discovery:'narrative',revision:s.revision};
 s.actors.b.knowledge.push('fact-caster');
 s.actors.b.controller='world';
 s.actors.b.agency={combatTactics:true,personality:{ambition:0,diligence:20,caution:100,compassion:20,sociability:10},relationships:{},goals:[{id:'defend',intent:'attempt',targetId:'brace',motive:'survival',priority:90,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 target(s,'brace','b',{kind:'guard',mode:'brace',repeatable:true});s.targets.brace.context.seconds=1;
 strike(s,'native-cast',{damage:3,damageKind:'magical',scaling:'native',repeatable:true,reach:30});
 Object.assign(s.targets['native-cast'],{arcaneUse:{spell:'sense-spell-1',application:'heat'}});
 Object.assign(s.targets['native-cast'].context,{cost:0,seconds:5});
 // Negative cases use disposable copies of this genuinely earned opening.
 for(const mode of ['undisclosed','distant','disabled','injured','sheltered','flanked']){
  let n=structuredClone(s);
  if(mode==='undisclosed')n.actors.b.knowledge=n.actors.b.knowledge.filter(k=>k!=='fact-caster');
  if(mode==='distant')n.actors.b.combatCoordinates.x=29;
  if(mode==='disabled'){delete n.embodiedAscension;for(const id of ['a','b'])n.actors[id].mana=Math.min(n.actors[id].mana,arcaneView(n,id).arcane.capacity);}
  if(mode==='injured')n.actors.b.living.health.injuries.push({id:'eye-wound',site:'eye',description:'Obstructed sight',blocks:['sight']});
  if(['sheltered','flanked'].includes(mode)){
   target(n,'conceal','a',mode==='sheltered'?{kind:'position',mode:'sheltered'}:{kind:'position',mode:'flanking',opponent:'b'});
   const conceal=act(n,'conceal');n=commit(conceal);assert.equal(conceal.result.combat.established,true);
  }
  const out=resolveEncounter(n,req(n,'native-cast'),'player');commit(out);assert.equal(out.result.combat.exchange,undefined,mode);
 }
 // A flanking relation to a third person does not conceal this caster from b.
 const flank=structuredClone(s);
 flank.actors.c={...structuredClone(flank.actors.a),controller:'third',living:ordinaryHuman('Third person')};
 target(flank,'other-flank','a',{kind:'position',mode:'flanking',opponent:'c'});
 const positioned=act(flank,'other-flank');assert.equal(positioned.result.combat.established,true);
 const flanked=commit(positioned),other=resolveEncounter(flanked,req(flanked,'native-cast'),'player');commit(other);assert.equal(other.result.combat.exchange?.reaction.kind,'guard');
 // The same earned opening supports both ordinary and fast sensory cues.
 for(const seconds of [5,2]){
  const n=structuredClone(s);n.targets['native-cast'].context.seconds=seconds;
  const before=n.actors.b.living.health.stamina,mana=n.actors.b.mana,q=req(n,'native-cast'),out=resolveEncounter(n,q,'player'),after=commit(out);
  const exchange=out.result.combat.exchange;assert.ok(exchange,JSON.stringify(out.result));assert.equal(exchange.reaction.kind,'guard');
  assert.equal(exchange.reaction.actorId,'b');assert.equal(exchange.reaction.awareness,undefined);
  assert.ok(exchange.reaction.at<exchange.scheduledAt);const braceCost=Math.ceil(5*(actualBody(n,'b').force+9)/10);assert.ok(braceCost>5);assert.equal(after.actors.b.living.health.stamina,before-braceCost);assert.equal(after.actors.b.mana,mana);
  assert.equal(after.time,n.time+seconds);
  const replay=resolveEncounter(after,q,'player');assert.deepEqual(replay,{state:after,result:out.result});
  assert.deepEqual(decode(JSON.stringify(after),after.campaignId),after);
 }
 // A previously observed threat permits equal-time direct casts where
 // neither participant owns a funded barrier or stateful interception.
 for(const mode of ['simultaneous','structural-interruption','funded-tie']){
  let n=structuredClone(s);n.actors.b.attribute=400;
  strike(n,'probe',{damage:1,damageKind:'magical'});n.targets.probe.context.seconds=1;
  n=commit(act(n,'probe'));
  target(n,'reply','b',{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',repeatable:true,...(mode==='structural-interruption'?{injury:{site:'mana-circuit',description:'Disrupted casting circuit',blocks:['arcane-casting']}}:{})},{arcaneUse:{spell:'sense-spell-1',application:'heat'}});
  Object.assign(n.targets.reply.context,{cost:0,seconds:mode==='structural-interruption'?2:5});
  if(mode==='structural-interruption'){
   // Isolate the functional wound from native output large enough to
   // incapacitate the specimen: use a modest ordinary magical contact.
   delete n.targets.reply.arcaneUse;delete n.targets.reply.combat.scaling;
   // A deliberately penetrating contact must exceed the now permanent
   // attained circuit dispersal, while remaining far below the victim's HP.
   n.targets.reply.combat.damage=12+(intrinsicDurability(n,'a').magical??0);n.targets.reply.context.cost=3;
  }
  n.actors.b.agency.goals=[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}];
  delete n.targets.brace;
  if(mode==='funded-tie'){
   n.targets.barrier={location:'yard',progress:0,arcane:{law:'ac',kind:'form-mana-barrier',seconds:2,dc:1}};
   n=commit(act(n,'barrier','a','cultivate-arcane'));
   // Five MU for the proven discounted formula, two left for defence.
   n.actors.a.mana=7;
  }
  const request=req(n,'native-cast'),out=resolveEncounter(n,request,'player'),after=commit(out),exchange=out.result.combat.exchange;
  assert.equal(exchange?.reaction.kind,'strike',JSON.stringify(out.result));assert.equal(after.time,n.time+(mode==='structural-interruption'?2:5));
  assert.ok(after.actors.b.mana<n.actors.b.mana||after.actors.b.living.health.stamina<n.actors.b.living.health.stamina);assert.ok(after.actors.a.mana<n.actors.a.mana);
  if(mode!=='structural-interruption'){assert.equal(exchange.simultaneous,true);assert.equal(out.result.combat.interrupted,undefined);assert.equal(exchange.reaction.at,exchange.scheduledAt);}
  else{assert.equal(out.result.combat.interrupted,'combat-native-function-blocked');assert.equal(out.result.combat.damage,0);assert.ok(after.actors.a.living.health.injuries.some(i=>i.blocks?.includes('arcane-casting')));assert.ok(after.actors.a.living.health.hp>0);}
  if(mode==='funded-tie'){
   assert.equal(exchange.reaction.hit,true);assert.equal(exchange.reaction.ownManaDelta,-2);
   assert.equal(out.result.spellUse.manaDelta,-5);assert.equal(after.actors.a.mana,0);
   assert.equal(after.arcane.a.barrier.remaining,n.arcane.a.barrier.remaining-1);
  }
  assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 }
});


test('an earlier autonomous grapple interrupts a committed strike using the existing hold receipt and expenditure',()=>{
 let s=setup();s.actors.a.attribute=30;s.actors.b.attribute=100;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:50,maxStamina:100});}
 s.actors.b.controller='world';
 target(s,'grasp','b',{kind:'control',mode:'grapple',opponent:'a',requires:['grip','movement'],repeatable:true});
 Object.assign(s.targets.grasp.context,{cost:1,seconds:5});
 s.actors.b.agency={personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[{id:'grasp',intent:'attempt',targetId:'grasp',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 strike(s,'probe',{damage:1,repeatable:true});s.targets.probe.context.seconds=1;
 s=commit(act(s,'probe'));strike(s,'slow-strike',{damage:15,repeatable:true});s.targets['slow-strike'].context.seconds=8;
 const request=req(s,'slow-strike'),out=resolveEncounter(s,request,'player'),after=commit(out);
 assert.equal(out.result.combat.exchange?.reaction.kind,'control',JSON.stringify(out.result));
 assert.equal(out.result.combat.exchange.reaction.mode,'grapple');assert.equal(out.result.combat.exchange.reaction.established,true);
 assert.equal(out.result.combat.interrupted,'combat-held');assert.equal(after.time,s.time+5);
 assert.equal(after.actors.a.combatHold.holder,'b');assert.equal(after.actors.b.living.health.stamina,s.actors.b.living.health.stamina-5);
 assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 assert.deepEqual(decode(JSON.stringify(after),after.campaignId),after);
});


test('a restrained autonomous opponent may complete a paid escape before an attempted pin',()=>{
 let s=setup();s.actors.a.attribute=100;s.actors.b.attribute=20;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:50,maxStamina:100});}
 for(const mode of ['grapple','pin']){
  target(s,mode,'a',{kind:'control',mode,opponent:'b',requires:['grip','movement'],repeatable:true});
  s.targets[mode].context.cost=1;
 }
 s.actors.b.controller='world';
 s.actors.b.agency={personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 s=commit(act(s,'grapple'));assert.equal(s.actors.b.combatHold.holder,'a');
 s.actors.a.attribute=80;s.actors.b.attribute=80;
 let escaped,failed;
 for(let seed=1;seed<100&&(!escaped||!failed);seed++){
  const n=structuredClone(s);n.rng=seed;
  const request=req(n,'pin'),out=resolveEncounter(n,request,'player'),after=commit(out),reaction=out.result.combat.exchange?.reaction;
  assert.equal(reaction?.mode,'escape',JSON.stringify(out.result));assert.equal(after.actors.b.living.health.stamina,45);assert.equal(after.actors.a.living.health.stamina,40);
  if(reaction.established){
   assert.equal(out.result.combat.interrupted,'combat-hold-unavailable');assert.equal(out.result.combat.established,false);assert.equal(after.time,n.time+3);assert.equal(after.actors.b.combatHold,undefined);escaped=out;
  }else{
   assert.equal(out.result.combat.interrupted,undefined);assert.equal(after.time,n.time+5);assert.equal(after.actors.b.combatHold.phase??'grappled',out.result.success?'pinned':'grappled');failed=out;
  }
  assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 }
 assert.ok(escaped&&failed);
});

function congenitalDelivery(s,heritage,id){
 s.embodiedAscension=true;s.supremeInheritances=heritage.supremeInheritances;
 setGift(s,'a',id,'dormant');s.actors.a.living.development.constitutions[0].lineage=id;
 return s;
}
test('congenital Arcane sight and circuit improve actual channel precision without increasing energy; eye injury removes innate perception',()=>{
 const h=arcaneHeritage(),s=deliveryFixture('arcane','arcaneLaws',h),m=s.arcane.a,l=s.arcaneLaws.l;
 Object.assign(m,{circle:3,stability:100,architecture:{}});l.stability=100;l.principles={fire:{kind:'essence'}};s.arcaneSpells={fire:{components:['fire']}};
 const t={arcaneUse:{spell:'fire'}},plans={arcaneUse:{}},p=()=>refinedNative(s,'a',t,'arcane',plans),precision=()=>deliveryPrecision(s,'a',t,'arcane',plans),plain=precision(),power=scaleNativeBonus(100n,p()),evasion=nativeEvasion(s,'a','magical');
 congenitalDelivery(s,h,'eyes-first-arcana');assert.equal(precision(),plain+6);assert.equal(nativeEvasion(s,'a','magical'),evasion+6);assert.equal(scaleNativeBonus(100n,p()),power);assert.equal(nativeEvasion(s,'a','spiritual'),0);
 s.actors.a.living.health.injuries=[{site:'eye',blocks:['sight']}];assert.equal(precision(),plain);assert.equal(nativeEvasion(s,'a','magical'),evasion);
 s.actors.a.living.development.constitutions[0].expression='expressed';assert.equal(precision(),plain);assert.equal(nativeEvasion(s,'a','magical'),evasion);
 s.actors.a.living.health.injuries=[];congenitalDelivery(s,h,'heavens-perfect-circuit');assert.equal(precision(),plain+6);assert.equal(nativeEvasion(s,'a','magical'),evasion);assert.equal(scaleNativeBonus(100n,p()),power);
 m.stability=50;assert.equal(precision(),Math.floor((plain+6)/2));s.actors.a.living.development.constitutions[0].lineage='forged';m.stability=100;assert.equal(precision(),plain);
});
test('congenital spatial sight aids actual Dimensional delivery before expression but not raw output',()=>{
 const h=dimensionalHeritage(),s=deliveryFixture('dimensional','dimensionalLaws',h),m=s.dimensional.a,l=s.dimensionalLaws.l;
 Object.assign(m,{proofs:['awaken'],integrity:100,strain:0});Object.assign(l,{integrity:100,strain:100});
 const t={dimensionalUse:{application:'fold'}},p=()=>refinedNative(s,'a',t,'dimensional',{}),precision=()=>deliveryPrecision(s,'a',t,'dimensional',{}),base=precision(),power=scaleNativeBonus(100n,p());
 congenitalDelivery(s,h,'heavens-spatial-eye');assert.equal(precision(),base+6);assert.equal(scaleNativeBonus(100n,p()),power);
 assert.equal(nativeEvasion(s,'a','magical','dimensional'),6);
 for(const source of [undefined,'arcane','runic','mysticism','godhood'])assert.equal(nativeEvasion(s,'a','magical',source),0);
 assert.equal(nativeEvasion(s,'a','kinetic','dimensional'),0);
 m.integrity=50;assert.equal(precision(),Math.floor((base+6)/2));assert.equal(nativeEvasion(s,'a','magical','dimensional'),3);
 m.strain=50;assert.equal(nativeEvasion(s,'a','magical','dimensional'),1);
 m.integrity=100;m.strain=0;m.sru=0;assert.equal(nativeEvasion(s,'a','magical','dimensional'),6);
 s.actors.a.living.health.injuries=[{site:'eye',blocks:['sight']}];assert.equal(precision(),base);assert.equal(nativeEvasion(s,'a','magical','dimensional'),0);
 s.actors.a.living.health.injuries=[];s.actors.a.living.development.constitutions[0].lineage='forged';assert.equal(nativeEvasion(s,'a','magical','dimensional'),0);
});
test('matched native tracking does not cancel an independent hybrid defensive discipline',()=>{
 const s=deliveryFixture('dimensional','dimensionalLaws',dimensionalHeritage());
 Object.assign(s.dimensional.a,{proofs:['awaken'],integrity:100,strain:0});
 Object.assign(s.dimensionalLaws.l,{integrity:100,strain:100});
 congenitalDelivery(s,dimensionalHeritage(),'heavens-spatial-eye');
 s.arcaneLaws={ac:{refinementLaw:{version:1},stability:100,identity:{traits:{}}}};
 s.arcane={a:{law:'ac',circle:18,stability:100,open:[]}};
 assert.equal(nativeEvasion(s,'a','magical','dimensional','dimensional'),6);
 const arcane=nativeEvasion(s,'a','magical','dimensional','arcane');
 assert.ok(arcane>6);
 assert.equal(nativeEvasion(s,'a','magical','dimensional',undefined,6),arcane);
 s.arcane.a.circle=4;
 const lesser=nativeEvasion(s,'a','magical','dimensional','arcane');
 assert.ok(lesser>0&&lesser<6);
 assert.equal(nativeEvasion(s,'a','magical','dimensional',undefined,6),lesser);
 assert.equal(nativeEvasion(s,'a','magical','dimensional',undefined,2),Math.max(lesser,4));
 delete s.arcane;
 assert.equal(nativeEvasion(s,'a','magical','dimensional',undefined,6),0);
 assert.equal(nativeEvasion(s,'a','magical','arcane',undefined,6),0);
 assert.equal(nativeEvasion(s,'a','magical','dimensional'),6);
});

test('congenital Eternal Soul Eyes aid native spiritual perception without adding raw spiritual output',()=>{
 const h=soulHeritage(true),s=deliveryFixture('souls','soulLaws',h),m=s.souls.a;
 s.soulLaws.l.traits=h.traits;Object.assign(m,{proofs:['awaken'],perception:0,coherence:100,integrity:100,consciousness:100});
 const t={soulAccess:{form:'projection'}},p=()=>refinedNative(s,'a',t,'soul',{}),precision=()=>deliveryPrecision(s,'a',t,'soul',{}),plain=precision(),power=scaleNativeBonus(100n,p()),evade=nativeEvasion(s,'a','spiritual');
 congenitalDelivery(s,h,'eternal-eyes');assert.equal(precision(),plain+5);assert.ok(nativeEvasion(s,'a','spiritual')>evade);assert.equal(scaleNativeBonus(100n,p()),power);m.coherence=50;assert.equal(precision(),Math.floor((plain+5)/2));
 m.coherence=100;s.actors.a.living.health.injuries=[{site:'eye',blocks:['sight']}];assert.equal(precision(),plain+5);assert.ok(nativeEvasion(s,'a','spiritual')>evade);
 s.actors.a.living.health.injuries=[{site:'soul-anchor',blocks:['perception']}];assert.equal(p().precisionGift,undefined);assert.ok(nativeEvasion(s,'a','spiritual')<=evade);
});


test('independent Arcane practitioner uses an earned formula without authored combat and recovers its actual casting opening',()=>{
 let s=setup();s.actors.a.attribute=14;s.actors.b.attribute=220;
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:{flame:spell},arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 function train(kind,extra={}){s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=commit(act(s,'train','b','cultivate-arcane'));}
 train('ignite');for(const subject of spell.components)train('study-principle',{subject,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 for(let i=0;s.actors.b.mana<arcaneView(s,'b').arcane.capacity&&i<100;i++)train('circulate',{effort:100});
 delete s.targets.train;
 s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',combatTactics:true,routine:{interval:1,nextAt:0}};
 assert.equal(Object.hasOwn(s.actors.b.living.health,'stamina'),false);
 assert.equal(act(s,'b','b','npc-turn').result.status,'rejected');
 strike(s,'incoming',{damage:5,repeatable:true});s=commit(act(s,'incoming'));
 // A separate disposable opening starts empty, before this practitioner
 // has ever registered or used a direct combat spell. Existing local
 // circulation supplies the actual mana, not a free refill.
 {
  let empty=structuredClone(s);empty.actors.b.mana=0;
  empty.targets.circulate={location:'yard',progress:0,arcane:{law:'ac',kind:'circulate',effort:100,seconds:2,dc:1}};
  assert.ok(!Object.values(empty.targets).some(t=>t.context?.actorId==='b'&&t.combat));
  const q=req(empty,'b','b','npc-turn'),restored=resolve(empty,q,'world');empty=commit(restored);
  assert.equal(restored.result.npcAction.targetId,'circulate');assert.ok(empty.actors.b.mana>0);assert.equal(restored.result.elapsed,2);
  assert.ok(!Object.values(empty.targets).some(t=>t.context?.actorId==='b'&&t.combat));
  assert.deepEqual(resolve(empty,q,'world'),{state:empty,result:restored.result});
  empty.targets.observe={location:'yard',progress:0,context:{actorId:'a',description:'Observe',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]}};
  empty=commit(act(empty,'observe'));
  const funded=empty.actors.b.mana,cast=resolve(empty,req(empty,'b','b','npc-turn'),'world');empty=commit(cast);
  assert.equal(cast.result.combat.kind,'strike');assert.equal(empty.targets[cast.result.npcAction.targetId].arcaneUse.spell,'flame');assert.ok(empty.actors.b.mana<funded);
 }
 // A separate actual exchange: the opponent braces before the first
 // cast. Only a witnessed interception, not an inferred enemy statistic,
 // opens a stronger personally funded application.
 {
  let pressured=structuredClone(s);
  target(pressured,'resist-cast','a',{kind:'guard',mode:'brace'});
  pressured=commit(act(pressured,'resist-cast'));
  const first=resolve(pressured,req(pressured,'b','b','npc-turn'),'world');pressured=commit(first);
  assert.equal(first.result.combat.kind,'strike');assert.equal(first.result.combat.guard,'brace');
  assert.equal(first.result.combat.execution.investment,1);
  assert.ok(pressured.actors.b.agency.memory.some(m=>m.outcome==='combat-countered'));
  target(pressured,'observe-recovery','a',{kind:'recover',repeatable:true});
  delete pressured.targets['observe-recovery'].combat;
  Object.assign(pressured.targets['observe-recovery'].context,{cost:0,seconds:2});
  pressured=commit(act(pressured,'observe-recovery'));
  const balance=pressured.actors.b.mana,q=req(pressured,'b','b','npc-turn'),amplified=resolve(pressured,q,'world');const next=commit(amplified);
  assert.equal(amplified.result.combat.kind,'strike');assert.equal(amplified.result.combat.execution.investment,2);
  assert.equal(next.targets[amplified.result.npcAction.targetId].arcaneUse.spell,'flame');
  assert.equal(amplified.result.manaDelta,2*first.result.manaDelta);
  assert.equal(next.actors.b.mana,balance+amplified.result.manaDelta);
  assert.deepEqual(resolve(next,q,'world'),{state:next,result:amplified.result});
 }
 const before=s.actors.b.mana,request=req(s,'b','b','npc-turn'),out=resolve(s,request,'world');s=commit(out);
 assert.equal(out.result.combat.kind,'strike');assert.equal(out.result.combat.opponent,'a');assert.equal(s.targets[out.result.npcAction.targetId].arcaneUse.spell,'flame');assert.ok(out.result.manaDelta<0);assert.equal(s.actors.b.mana,before+out.result.manaDelta);assert.deepEqual(resolve(s,request,'world'),{state:s,result:out.result});
 target(s,'observe','a',{kind:'recover',repeatable:true});delete s.targets.observe.combat;Object.assign(s.targets.observe.context,{cost:0,seconds:1});
 s=commit(act(s,'observe'));assert.ok(s.actors.b.combatRecovery.until>s.time);
 const recovery=req(s,'b','b','npc-turn'),mana=s.actors.b.mana,clock=s.time,remaining=s.actors.b.combatRecovery.until-clock,rest=resolve(s,recovery,'world');s=commit(rest);
 assert.ok(remaining>0&&remaining<10);
 assert.equal(rest.result.combat.kind,'recover');assert.equal(s.time,clock+remaining);assert.equal(s.actors.b.mana,mana);assert.equal(s.actors.b.combatRecovery,undefined);assert.deepEqual(resolve(s,recovery,'world'),{state:s,result:rest.result});
});

test('early earned Arcane bodily capability precedes major milestones, independent of reserve and absent in legacy rules',async()=>{
 const {embodiedCapability,embodiedVitality}=await import('./native-durability.mjs');
 let s=setup();s.embodiedAscension=true;s.actors.b.attribute=200;
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:{flame:spell},arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 const untrained=embodiedCapability(s,'b');assert.equal(untrained.resistance,0);
 function train(kind,extra={}){s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=commit(act(s,'train','b','cultivate-arcane'));}
 function fill(){let n=0;while(s.actors.b.mana<arcaneView(s,'b').arcane.capacity){assert.ok(++n<1000);train('circulate',{effort:100});}}
 train('ignite');assert.equal(s.actors.b.living.health.maxHp,125);assert.equal(s.actors.b.living.health.maxStamina,110);assert.equal(s.actors.b.living.health.stamina,100);
 const awakened=embodiedCapability(s,'b');
 for(const key of ['force','resistance','agility','endurance','speed','acceleration','reflexes','perception','loadKg'])assert.ok(awakened[key]>untrained[key],key);
 assert.ok(embodiedVitality(s,'b').recoveryPerHour>0);
 assert.ok(intrinsicDurability(s,'b').magical>0);
 fill();for(const subject of spell.components)train('study-principle',{subject,effort:100});
 for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 for(const family of ['channel','node','junction','affinity','formation'])train('open-structure',{subject:family+'-1'});
 train('advance-circle',{subject:1});
 assert.equal(s.actors.b.living.health.maxHp,175);assert.equal(s.actors.b.living.health.maxStamina,130);const body=embodiedCapability(s,'b');assert.ok(body.resistance>0);assert.ok(body.endurance>0);assert.ok(body.loadKg>50);
 assert.ok(embodiedVitality(s,'b').longevityFactor>1);
 const depleted=structuredClone(s);depleted.actors.b.mana=0;assert.deepEqual(embodiedCapability(depleted,'b'),body);
 const legacy=structuredClone(s);delete legacy.embodiedAscension;assert.equal(embodiedCapability(legacy,'b').resistance,0);
});
test('repeated observed failures influence tactical choices differently by temperament without hidden opponent knowledge',async()=>{
 const {tacticalAdjustment}=await import('./npc-combat.mjs');
 const s=setup();s.actors.a.agency={personality:{ambition:80,diligence:90,caution:80,compassion:20,sociability:20},relationships:{}};
 strike(s,'same');strike(s,'alternative',{damageKind:'magical'});
 const awareness={threats:new Map([['b',{actorId:'b',kind:'kinetic',time:0}]]),history:Array.from({length:3},()=>({opponent:'b',kind:'kinetic',outcome:'combat-miss',time:0}))};
 const p={action:{cost:0,seconds:5}},score=id=>tacticalAdjustment(s,'a',{targetId:id,intent:'attempt'},p,awareness);
 const adaptive=score('alternative')-score('same');s.actors.a.agency.personality.diligence=0;s.actors.a.agency.personality.caution=0;
 assert.ok(adaptive>score('alternative')-score('same'));
 const previous=score('same');s.actors.b.mana=0;s.actors.b.attribute=999;assert.equal(score('same'),previous);
});

test('independently scheduled NPC strike permits actual earlier NPC reaction, with both paid receipts and replay',()=>{
 let s=setup();s.actors.a.attribute=30;s.actors.b.attribute=100;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:50,maxStamina:100});}
 s.actors.b.controller='world';
 target(s,'grasp','b',{kind:'control',mode:'grapple',opponent:'a',requires:['grip','movement'],repeatable:true});
 Object.assign(s.targets.grasp.context,{cost:1,seconds:5});
 const agency=(id,priority)=>({personality:{ambition:90,diligence:60,caution:10,compassion:20,sociability:10},relationships:{},goals:[{id,targetId:id,intent:'attempt',motive:'survival',priority,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true});
 s.actors.b.agency=agency('grasp',100);
 strike(s,'probe',{damage:1,repeatable:true});s.targets.probe.context.seconds=1;
 s=commit(act(s,'probe'));strike(s,'slow-strike',{damage:15,repeatable:true});s.targets['slow-strike'].context.seconds=8;
 s.actors.a.controller='world';s.actors.a.agency=agency('slow-strike',100);
 // A normal routine is not yet due, but an observed incoming attack can
 // prompt a physically feasible independent response inside its preparation.
 const later=structuredClone(s);later.actors.b.agency.routine.nextAt=later.time+1;
 assert.equal(resolve(later,req(later,'b','b','npc-turn'),'world').result.reason,'routine-not-due');
 const urgent=resolveScheduledNpcTurn(later,'world',{focusActor:'a'}),reacted=commit(urgent);
 assert.equal(urgent.result.combat.exchange?.reaction.mode,'grapple',JSON.stringify(urgent.result));
 assert.equal(urgent.result.combat.interrupted,'combat-held');
 assert.equal(reacted.time,later.time+5);assert.equal(reacted.revision,later.revision+2);
 assert.equal(reacted.actors.b.living.health.stamina,later.actors.b.living.health.stamina-5);
 const laterRequest={...req(later,'a','a','npc-turn'),requestId:'routine-'+later.revision};
 assert.deepEqual(resolveEncounter(reacted,laterRequest,'world'),{state:reacted,result:urgent.result});
 const out=resolveScheduledNpcTurn(s,'world',{focusActor:'a'}),after=commit(out);
 assert.equal(out.result.npcAction.targetId,'slow-strike');
 assert.equal(out.result.combat.exchange?.reaction.mode,'grapple',JSON.stringify(out.result));
 assert.equal(out.result.combat.interrupted,'combat-held');
 assert.equal(after.time,s.time+5);assert.equal(after.revision,s.revision+2);
 assert.equal(after.actors.a.combatHold.holder,'b');assert.equal(after.actors.b.living.health.stamina,s.actors.b.living.health.stamina-5);
 assert.deepEqual(decode(JSON.stringify(after),after.campaignId),after);
 const request={...req(s,'a','a','npc-turn'),requestId:'routine-'+s.revision};
 assert.deepEqual(resolveEncounter(after,request,'world'),{state:after,result:out.result});
});
test('method-specific observation distinguishes two spells of the same channel without exposing enemy reserves',async()=>{
 const {combatAwareness,tacticalAdjustment}=await import('./npc-combat.mjs');
 const s=setup();s.actors.a.agency={personality:{ambition:70,diligence:80,caution:60,compassion:20,sociability:20},relationships:{},memory:[]};
 strike(s,'one',{damageKind:'magical'});strike(s,'two',{damageKind:'magical'});
 s.targets.one.arcaneUse={spell:'flame',application:'heat'};s.targets.two.arcaneUse={spell:'heat',application:'heat'};
 strike(s,'move',{damageKind:'magical'});s.targets.move.arcaneUse={spell:'flame',application:'move'};
 s.actors.a.agency.memory.push({actorId:'a',targetId:'one',time:0,outcome:'combat-miss'});
 const awareness=combatAwareness(s,'a');awareness.threats.set('b',{actorId:'b',kind:'kinetic',time:0});
 const p={action:{cost:0,seconds:5}},score=id=>tacticalAdjustment(s,'a',{targetId:id,intent:'attempt'},p,awareness);
 assert.equal(awareness.history[0].method,'arcane:flame:heat');assert.ok(score('two')>score('one'));assert.ok(score('move')>score('one'));
 const prev=score('two');s.actors.b.mana=0;s.actors.b.attribute=999;assert.equal(score('two'),prev);
});

test('observed spatial application misses distinguish weave from fold at the same known anchor',async()=>{
 const {combatAwareness,tacticalAdjustment}=await import('./npc-combat.mjs');
 const s=setup();s.actors.a.agency={personality:{ambition:40,diligence:86,caution:73,compassion:67,sociability:55},relationships:{},memory:[]};
 strike(s,'weave',{damageKind:'magical'});strike(s,'fold',{damageKind:'magical'});
 for(const k of ['weave','fold'])s.targets[k].dimensionalUse={law:'da',anchor:'bridge',application:k};
 s.actors.a.agency.memory.push({actorId:'a',targetId:'weave',time:0,outcome:'combat-miss'});
 const awareness=combatAwareness(s,'a');awareness.threats.set('b',{actorId:'b',kind:'kinetic',time:0});
 const p={action:{cost:0,seconds:5}},score=id=>tacticalAdjustment(s,'a',{targetId:id,intent:'attempt'},p,awareness);
 assert.equal(awareness.history[0].method,'dimensional:weave:bridge');assert.ok(score('fold')>score('weave'));
});

test('observed restrained blow failure does not penalize a distinct measured blow, and compassionate restraint competes',async()=>{
 const {combatAwareness,tacticalAdjustment}=await import('./npc-combat.mjs');
 const s=setup();s.actors.a.agency={personality:{ambition:60,diligence:80,caution:50,compassion:80,sociability:40},relationships:{},memory:[]};
 strike(s,'light',{forceCap:1,tempo:'quick'});strike(s,'measured',{forceCap:2,tempo:'committed'});
 target(s,'grapple','a',{kind:'control',opponent:'b',mode:'grapple',requires:['grip','movement'],repeatable:true});
 s.actors.a.agency.memory=Array.from({length:3},()=>({actorId:'a',targetId:'light',time:0,outcome:'combat-countered'}));
 const awareness=combatAwareness(s,'a');awareness.threats.set('b',{actorId:'b',kind:'kinetic',time:0});
 const p={action:{cost:0,seconds:5},combat:{}},score=id=>tacticalAdjustment(s,'a',{targetId:id,intent:'attempt'},p,awareness);
 assert.ok(score('measured')>score('light'));const restraint=score('grapple');s.actors.a.agency.personality.compassion=0;assert.ok(restraint>score('grapple'));
});

test('a cautious exhausted restrained NPC can independently concede despite feasible escape',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();s.actors.a.attribute=80;s.actors.b.attribute=80;
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:50,maxStamina:100});s.actors[id].mana=0;}
 s.actors.b.controller='world';s.actors.b.agency={personality:{ambition:10,diligence:50,caution:95,compassion:60,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 target(s,'known-encounter','a',{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true});
 const p=inspectComposition({text:JSON.stringify(s)},s.campaignId,'player','a',{control:{mode:'grapple',opponent:'b'}});assert.ok(p.ready);
 let caught;for(let seed=1;seed<100&&!caught;seed++){const x=structuredClone(s);x.rng=seed;const out=resolve(x,{...req(x,p.targetId),inputs:p.inputs},'player');if(out.result.success)caught=out;}
 assert.ok(caught);s=commit(caught);const before=structuredClone(s),q=req(s,'b','b','npc-turn'),out=resolve(s,q,'world'),after=commit(out);
 assert.equal(out.result.combat.mode,'surrender');assert.equal(out.result.combat.established,true);assert.equal(after.actors.b.combatSurrender.recipient,'a');assert.equal(after.actors.b.combatHold.holder,'a');assert.equal(after.actors.b.living.health.stamina,before.actors.b.living.health.stamina);assert.equal(after.time,before.time+1);
 const resolute=structuredClone(before);Object.assign(resolute.actors.b.agency.personality,{ambition:90,caution:10});const escape=resolve(resolute,q,'world');assert.equal(escape.result.combat.mode,'escape');assert.equal(escape.result.staminaDelta,-5);
 assert.deepEqual(resolve(after,q,'world'),{state:after,result:out.result});
});


test('attained Arcane circuits continually disperse multiple paid magical impacts without an active barrier or mana expenditure',async()=>{
 const {embodiedCapability}=await import('./native-durability.mjs');
 let s=setup();s.embodiedAscension=true;s.actors.a.attribute=200;
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:{flame:spell},arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'C'}}}});
 s.targets.ignite={location:'yard',progress:0,arcane:{law:'ac',kind:'ignite',seconds:2,dc:1}};
 s=commit(act(s,'ignite','b','cultivate-arcane'));
 const body=embodiedCapability(s,'b'),resistance=intrinsicDurability(s,'b').magical,mana=s.actors.b.mana,opening=s.actors.b.living.health.hp;
 assert.ok(resistance>0&&body.force>1);assert.equal(s.arcane.b.barrier,undefined);
 for(let i=0;i<3;i++){
  const id='persistent-impact-'+i;
  strike(s,id,{damage:12,damageKind:'magical'});
  const r=act(s,id);s=commit(r);
  assert.equal(r.result.combat.impact.nativeAbsorbed,resistance);
  assert.equal(r.result.combat.damage,12-resistance);
  assert.equal(s.actors.b.mana,mana);
  assert.equal(s.arcane.b.barrier,undefined);
  assert.equal(intrinsicDurability(s,'b').magical,resistance);
 }
 assert.equal(s.actors.b.living.health.hp,opening-3*(12-resistance));
 const depleted=structuredClone(s);depleted.actors.b.mana=0;
 assert.equal(intrinsicDurability(depleted,'b').magical,resistance);
 const impaired=structuredClone(depleted);impaired.arcane.b.stability=0;
 assert.equal(intrinsicDurability(impaired,'b').magical,undefined);
 const ordinary=structuredClone(depleted);delete ordinary.embodiedAscension;
 assert.equal(intrinsicDurability(ordinary,'b').magical,undefined);
});
test('attained Soul resilience persists independently of SU and remains vulnerable to native damage',()=>{
 const h=soulHeritage(),s=deliveryFixture('souls','soulLaws',h),m=s.souls.a;
 s.embodiedAscension=true;s.actors.a.living.health.injuries=[];
 Object.assign(m,{proofs:['awaken'],coherence:100,integrity:100,consciousness:100,su:0});
 const initial=intrinsicDurability(s,'a').spiritual;assert.ok(initial>0);
 const hit={onSuccess:{damage:12,damageKind:'spiritual'}};
 for(let i=0;i<3;i++){
  const r=applyIntrinsicDurability(s,'a',{combatImpact:true},hit,true);
  assert.equal(r.report.absorbed,initial);assert.equal(r.plan.onSuccess.damage,12-initial);
  assert.equal(m.su,0);
 }
 m.proofs=Array(8).fill('proof');assert.ok(intrinsicDurability(s,'a').spiritual>initial);
 const stable=intrinsicDurability(s,'a').spiritual;
 m.integrity=50;assert.ok(intrinsicDurability(s,'a').spiritual<stable);
 m.integrity=0;assert.equal(intrinsicDurability(s,'a').spiritual,0);
 assert.equal(intrinsicDurability(s,'a').magical,undefined);
});


test('low stamina recovery can compete with a feasible reactive guard and remains a paid elapsed action',()=>{
 let s=setup();s.embodiedAscension=true;s.actors.a.attribute=200;
 Object.assign(s.actors.b.living.health,{stamina:10,maxStamina:100});
 s.actors.b.controller='world';s.actors.b.agency={combatTactics:true,personality:{ambition:20,diligence:65,caution:70,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 strike(s,'observed-attack',{damage:1,repeatable:true});
 target(s,'affordable-guard','b',{kind:'guard',mode:'brace',repeatable:true});
 s=commit(act(s,'observed-attack'));const before=s.time,stamina=s.actors.b.living.health.stamina;
 const out=resolve(s,req(s,'b','b','npc-turn'),'world');s=commit(out);
 assert.equal(out.result.combat.kind,'recover',JSON.stringify(out.result));assert.equal(s.time,before+10);
 assert.equal(s.actors.b.living.health.stamina,stamina+5);assert.equal(s.actors.b.combatGuard,undefined);
});
test('an observed opponent can interrupt deliberate breathing with a separately paid earlier attack',()=>{
 let s=setup();s.embodiedAscension=true;s.actors.a.attribute=200;s.actors.b.attribute=200;
 for(const [i,id] of ['a','b'].entries()){
  Object.assign(s.actors[id].living.health,{hp:100,maxHp:100,stamina:50,maxStamina:100});
  s.actors[id].combatCoordinates={location:'yard',x:i,y:0};
 }
 s.actors.b.controller='world';s.actors.b.agency={combatTactics:true,personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 strike(s,'witnessed-contact',{damage:1,repeatable:true});s=commit(act(s,'witnessed-contact'));
 target(s,'short-reply','b',{kind:'strike',opponent:'a',damage:12,damageKind:'kinetic',repeatable:true});s.targets['short-reply'].context.seconds=2;
 s.actors.b.agency.goals=[{id:'reply',targetId:'short-reply',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
 target(s,'deliberate-breath','a',{kind:'recover',repeatable:true});Object.assign(s.targets['deliberate-breath'].context,{cost:0,seconds:10});
 // Give the attacker a certain hit without changing the earlier observation.
 s.actors.a.attribute=14;
 const before=s,request=req(s,'deliberate-breath'),out=resolveEncounter(s,request,'player');s=commit(out);
 assert.equal(out.result.combat.kind,'recover');assert.equal(out.result.combat.interrupted,'combat-recovery-interrupted');
 assert.equal(out.result.combat.exchange.reaction.kind,'strike');assert.equal(out.result.combat.exchange.reaction.damage,12);
 assert.equal(s.time,before.time+2);assert.equal(s.revision,before.revision+2);
 assert.equal(s.actors.a.living.health.stamina,before.actors.a.living.health.stamina);
 assert.equal(s.actors.a.living.health.hp,before.actors.a.living.health.hp-12);
 assert.ok(s.actors.b.living.health.stamina<before.actors.b.living.health.stamina);
 assert.deepEqual(resolveEncounter(s,request,'player'),{state:s,result:out.result});
 const quiet=commit(resolve(before,request,'player'));assert.equal(quiet.time,before.time+10);
 assert.equal(quiet.actors.a.living.health.stamina,before.actors.a.living.health.stamina+5);
 // A missed contact consumes the actual response time but cannot
 // manufacture recovery over that contested interval.
 const evasive=structuredClone(before);evasive.actors.a.attribute=1000;
 const missed=resolveEncounter(evasive,req(evasive,'deliberate-breath'),'player'),after=commit(missed);
 assert.equal(missed.result.combat.exchange.reaction.hit,false);
 assert.equal(missed.result.combat.interrupted,undefined);
 assert.equal(after.time,evasive.time+10);
 assert.equal(after.actors.a.living.health.stamina,evasive.actors.a.living.health.stamina+4);
 assert.equal(after.actors.a.living.health.hp,evasive.actors.a.living.health.hp);
});


test('portable attained Arcane circulation and barriers use existing action owners away from training venues',async()=>{
 const {nativeProgressionOptions}=await import('./engine.mjs');
 let s=setup();s.embodiedAscension=true;s.actors.b.attribute=200;
 const l=withArcaneRefinement(candidateArcaneLaw(3)),spells={};
 for(let i=1;i<=2;i++)spells['travel-spell-'+i]={law:'ac',name:'Travel flame '+i,components:['flame','lance','focus'].slice(0,i+1),seconds:2};
 registerArcane(s,{arcaneLaws:{ac:l},arcaneSpells:spells,arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'C'}}}});
 const options=()=>nativeProgressionOptions(s,'b','defender');
 assert.equal(options().some(x=>x.kind==='circulate'||x.kind==='form-mana-barrier'),false);
 function train(kind,extra={}){s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=commit(act(s,'train','b','cultivate-arcane'));}
 function fill(){let n=0;while(s.actors.b.mana<arcaneView(s,'b').arcane.capacity){assert.ok(++n<1000);train('circulate',{effort:100});}}
 train('ignite');
 for(let i=1;i<=2;i++){fill();const subject='travel-spell-'+i;for(const k of spells[subject].components)if(!s.arcane.b.study[k])train('study-principle',{subject:k,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject,...(kind==='practice-spell'?{effort:100}:{})});for(const family of ['channel','node','junction','affinity','formation'])train('open-structure',{subject:family+'-'+i});train('advance-circle',{subject:i});}
 fill();delete s.targets.train;
 // Earned direct Arcane control remains available during voluntary
 // exertion, but not as another attack or after a damaging stagger.
 {
  const n=structuredClone(s);n.actors.a.attribute=14;
  const spell={arcaneUse:{spell:'travel-spell-1',application:'heat'}};
  target(n,'exerting-cast','b',{kind:'strike',opponent:'a',damage:1,damageKind:'magical',scaling:'native',tempo:'committed',repeatable:true},spell);Object.assign(n.targets['exerting-cast'].context,{cost:0,seconds:5});
  target(n,'exerting-counter','b',{kind:'guard',mode:'counter',against:'magical',scaling:'native',repeatable:true},spell);Object.assign(n.targets['exerting-counter'].context,{cost:0,seconds:2});
  const struck=commit(act(n,'exerting-cast','b')),deadline=struck.actors.b.combatRecovery.until;
  assert.equal(act(struck,'exerting-cast','b').result.reason,'combat-recovering');
  const request=req(struck,'exerting-counter','b'),counter=resolve(struck,request,'defender'),after=commit(counter);
  assert.equal(counter.result.success,true);assert.equal(counter.result.combat.counter.system,'arcane');
  assert.ok(after.actors.b.mana<struck.actors.b.mana);assert.equal(after.actors.b.combatRecovery.until,deadline);assert.equal(after.time,struck.time+2);
  assert.equal(act(after,'exerting-cast','b').result.reason,'combat-recovering');assert.deepEqual(resolve(after,request,'defender'),counter);
  const empty=structuredClone(struck);empty.actors.b.mana=0;assert.equal(act(empty,'exerting-counter','b').result.reason,'resource');
 }
 s.actors.b.mana=0;
 const before=JSON.stringify(s),recovery=view(s,'b','defender').combatRecoveryOptions.find(x=>x.kind==='circulate');
 assert.ok(recovery?.ready);assert.equal(recovery.seconds,30);assert.equal(JSON.stringify(s),before);
 const q=req(s,recovery.targetId,'b',recovery.intent),out=resolve(s,q,'defender');s=commit(out);
 assert.equal(out.result.elapsed,30);assert.ok(s.actors.b.mana>0);assert.equal(s.arcane.b.circle,2);
 assert.deepEqual(resolve(s,q,'defender'),out);
 // The same established practitioner can replenish again, then pay to
 // raise the ordinary barrier. No training-site or special inheritance.
 const rest=act(s,recovery.targetId,'b','cultivate-arcane');s=commit(rest);
 const barrier=options().find(x=>x.kind==='form-mana-barrier');assert.ok(barrier);
 const available=s.actors.b.mana,clock=s.time,ward=act(s,barrier.targetId,'b',barrier.intent);s=commit(ward);
 assert.equal(s.time,clock+5);assert.equal(s.actors.b.mana,available-barrier.manaCost);
 assert.ok(s.arcane.b.barrier.remaining>0);
 fill();delete s.targets.train;
 const base=structuredClone(s);delete base.arcane.b.barrier;
 base.actors.b.controller='world';base.actors.b.agency={combatTactics:true,personality:{ambition:0,diligence:80,caution:100,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 base.actors.a.attribute=200;
 strike(base,'witnessed-flame',{damage:1,damageKind:'magical',repeatable:true});
 const observed=commit(act(base,'witnessed-flame'));
 const autonomous=resolve(observed,req(observed,'b','b','npc-turn'),'world'),after=commit(autonomous);
 assert.equal(autonomous.result.npcAction.intent,'cultivate-arcane',JSON.stringify(autonomous.result));
 assert.equal(autonomous.result.arcaneCultivation.kind,'form-mana-barrier');
 assert.ok(after.arcane.b.barrier.remaining>0);assert.ok(after.actors.b.mana<observed.actors.b.mana);
 // The active barrier preserves its finite capacity when the native
 // circuits alone suffice, and pays for a real excess exactly once.
 {
  let n=structuredClone(s);n.actors.a.attribute=200;n.actors.b.attribute=14;
  const passive=intrinsicDurability(n,'b').magical,openingMana=n.actors.b.mana,capacity=n.arcane.b.barrier.remaining,hp=n.actors.b.living.health.hp;
  assert.ok(passive>=3);
  strike(n,'negligible-magic',{damage:passive,damageKind:'magical'});
  const weak=act(n,'negligible-magic');n=commit(weak);
  assert.equal(weak.result.combat.hit,true);assert.equal(weak.result.combat.damage,0);
  assert.equal(n.actors.b.mana,openingMana);assert.equal(n.arcane.b.barrier.remaining,capacity);
  strike(n,'excess-magic',{damage:passive+1,damageKind:'magical'});
  const excess=act(n,'excess-magic');n=commit(excess);
  assert.equal(excess.result.combat.hit,true);assert.equal(excess.result.combat.damage,0);
  assert.equal(n.actors.b.mana,openingMana-2);assert.equal(n.arcane.b.barrier.remaining,capacity-1);
  assert.equal(n.actors.b.living.health.hp,hp);
 }
 // The very same portable actions are exposed to an independently
 // chosen response. Use an actual prior witnessed hit, not fabricated
 // awareness. The defending player retains control of their own action.
 let duel=structuredClone(s);delete duel.arcane.b.barrier;
 duel.actors.a.attribute=200;duel.actors.b.attribute=14;
 for(const [i,id] of ['a','b'].entries())duel.actors[id].combatCoordinates={location:'yard',x:i,y:0};
 Object.assign(duel.actors.a.living.health,{stamina:100,maxStamina:100});
 duel.actors.a.controller='world';duel.actors.a.agency={combatTactics:true,personality:{ambition:100,diligence:80,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}};
 // A harmless observed attack by b establishes a real hostile relation.
 target(duel,'witnessed-b','b',{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true});
 duel=commit(act(duel,'witnessed-b','b'));
 // A genuinely penetrating contact can interrupt; an ordinary blow that
 // intact supernatural anatomy fully stops should not interrupt.
 target(duel,'interruption-a','a',{kind:'strike',opponent:'b',damage:intrinsicDurability(duel,'b').kinetic+20,damageKind:'kinetic',repeatable:true});duel.targets['interruption-a'].context.seconds=2;
 duel.actors.a.agency.goals=[{id:'interrupt',targetId:'interruption-a',intent:'attempt',motive:'survival',priority:100,repeat:true,done:false}];
 for(const kind of ['circulate','form-mana-barrier']){
  const before=structuredClone(duel);if(kind==='circulate')before.actors.b.mana=0;
  const opt=nativeProgressionOptions(before,'b','defender').find(x=>x.kind===kind);assert.ok(opt,kind);
  const request=req(before,opt.targetId,'b',opt.intent),out=resolveEncounter(before,request,'defender'),after=commit(out);
  assert.equal(out.result.success,false,JSON.stringify(out.result));
  assert.equal(out.result.nativeExchange.interrupted,'native-preparation-interrupted');
  assert.ok(out.result.nativeExchange.reaction.damage>0);
  assert.equal(after.time,before.time+2);assert.equal(after.revision,before.revision+2);
  assert.equal(after.actors.b.mana,before.actors.b.mana-opt.manaCost);
  assert.equal(after.arcane.b.barrier,undefined);
  assert.equal(after.arcane.b.circle,2);
  assert.deepEqual(resolveEncounter(after,request,'defender'),{state:after,result:out.result});
  const safe=structuredClone(before);safe.actors.b.attribute=1000;
  const miss=resolveEncounter(safe,req(safe,opt.targetId,'b',opt.intent),'defender'),completed=commit(miss);
  assert.equal(miss.result.nativeExchange.reaction.hit,false);
  assert.equal(miss.result.success,true);assert.equal(completed.time,safe.time+opt.seconds);
  if(kind==='circulate')assert.ok(completed.actors.b.mana>0);else assert.ok(completed.arcane.b.barrier.remaining>0);
 }
});

test('defensive native recovery is relevant without a known strike, and repair-only stabilization is not ignored',()=>{
 const actor={location:'yard',mana:10,knowledge:['anchor-known'],living:{health:{hp:100,maxHp:100}}},s={embodiedAscension:true,actors:{a:actor},targets:{},
 dimensional:{a:{law:'l',proofs:['boundary'],anchors:['west'],sru:2,strain:0,integrity:20}},dimensionalLaws:{l:{refinementLaw:{},strain:100,integrity:100}},dimensionalAnchors:{west:{location:'yard',fact:'anchor-known'}}};
 const t={location:'yard',dimensional:{law:'l',kind:'stabilize',seconds:2}},d=recoveryDefinition(s,'a',t);
 const magic=new Map([['b',{kind:'magical'}]]),spirit=new Map([['b',{kind:'spiritual'}]]),plan={action:{cost:2,seconds:2},dimensional:{relief:0,repair:10}};
 assert.equal(relevantRecovery(s,'a',d,magic),true);
 assert.equal(relevantRecovery(s,'a',d,spirit),false);
 assert.equal(relevantRecovery(s,'a',d,new Map()),false);
 assert.equal(recoveryUrgency(s,'a',d,plan),80);
 s.targets.stabilize=t;
 assert.deepEqual(recoveryCatalogue(s,'a',()=>plan)[0],{targetId:'stabilize',system:'dimensional',kind:'stabilize',intent:'cultivate-dimensional',resource:'spatial-strain',seconds:2,ready:true,manaCost:2,possibleIntegrityGain:10,possibleStrainRelief:0});
 actor.knowledge=[];assert.equal(relevantRecovery(s,'a',d,magic),false);
 actor.knowledge=['anchor-known'];s.dimensional.a.integrity=100;s.dimensional.a.strain=60;
 assert.equal(recoveryUrgency(s,'a',d,{dimensional:{relief:10,repair:0}}),60);
 s.dimensional.a.strain=0;assert.equal(recoveryUrgency(s,'a',d,{dimensional:{relief:0,repair:0}}),0);
 s.arcane={a:{law:'ac',circle:2,stability:10}};s.arcaneLaws={ac:{refinementLaw:{},stability:100}};
 const arc=recoveryDefinition(s,'a',{location:'yard',arcane:{law:'ac',kind:'stabilize'}});
 assert.equal(relevantRecovery(s,'a',arc,magic),true);assert.equal(recoveryUrgency(s,'a',arc,{arcane:{gain:5}}),90);
 s.arcane.a.stability=95;assert.equal(recoveryUrgency(s,'a',arc,{arcane:{gain:5}}),5);
 s.embodiedAscension=false;assert.equal(relevantRecovery(s,'a',arc,magic),false);
});

test('funded Arcane and spiritual wards deteriorate with native control, not by consuming unspent capacity',async()=>{
 const {applyManaBarrier}=await import('./arcane-refinement.mjs'),{applySpiritualWard}=await import('./soul-refinement.mjs');
 const scene={location:'yard',combatImpact:true};
 const s=deliveryFixture('arcane','arcaneLaws',arcaneHeritage()),m=s.arcane.a,l=s.arcaneLaws.l;
 s.embodiedAscension=true;s.time=0;s.actors.a.location='yard';s.actors.a.mana=200;
 s.actors.a.living.health.injuries=[];Object.assign(m,{circle:10,stability:100,open:['core'],architecture:{},barrier:{until:300,remaining:100}});l.stability=100;
 const hit={onSuccess:{damage:100000,damageKind:'magical'}};
 const damaged=structuredClone(s);damaged.arcane.a.stability=50;
 const full=applyManaBarrier(s,'a',scene,hit,true),half=applyManaBarrier(damaged,'a',scene,hit,true);
 assert.equal(full.report.absorbed,100);assert.equal(half.report.absorbed,50);
 assert.equal(damaged.actors.a.mana,100);assert.equal(damaged.arcane.a.barrier.remaining,50);
 const reserved=applyManaBarrier(damaged,'a',{...scene,committedContactMana:100},hit,true);assert.equal(reserved.report,undefined);
 const sp=deliveryFixture('souls','soulLaws',soulHeritage(true)),sm=sp.souls.a;
 sp.embodiedAscension=true;sp.time=0;sp.actors.a.location='yard';sp.actors.a.living.health.injuries=[];
 Object.assign(sm,{proofs:Array(9).fill('proof'),su:200,coherence:100,integrity:100,consciousness:100,ward:{until:300}});
 const spiritual={onSuccess:{damage:100000,damageKind:'spiritual'}},impaired=structuredClone(sp);impaired.souls.a.integrity=50;
 assert.equal(applySpiritualWard(sp,'a',scene,spiritual,true).report.absorbed,100);
 const part=applySpiritualWard(impaired,'a',scene,spiritual,true);
 assert.equal(part.report.absorbed,50);assert.equal(impaired.souls.a.su,100);
 assert.equal(applySpiritualWard(impaired,'a',{...scene,committedContactSU:100},spiritual,true).report,undefined);
});


test('a lawful custody appeal settles before actual apprehension and funds only the reviewed confinement term',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:50,maxStamina:100});}
 s.actors.c={...structuredClone(s.actors.b),controller:'magistrate',living:ordinaryHuman('Magistrate')};delete s.actors.c.combatCoordinates;
 s.actors.d={...structuredClone(s.actors.b),controller:'reviewer',living:ordinaryHuman('Reviewer')};delete s.actors.d.combatCoordinates;
 const gm=(intent,inputs)=>{s=commit(resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent,inputs},'gm'));};
 const entity=(name,links=[])=>({kind:'guild',name,summary:name,links});
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 const procedure=description=>({location:'yard',progress:0,context:{sharedJustice:true,description,seconds:1,cost:0,dc:1,uses:1,requiresKnowledge:['fact-local-law'],successFacts:[]}});
 const roles={member:{title:'Member',rank:0,permissions:[]},officer:{title:'Officer',rank:1,permissions:['command']},judge:{title:'Judge',rank:2,permissions:['appoint','treasury']}};
 const organisation=members=>({entryRole:'member',open:false,roles,members,objectives:{}});
 gm('gm-register',{entities:{court:entity('Local court'),tribunal:entity('Review tribunal'),'person-a':{...entity('Officer',[{kind:'actor',id:'a'}]),kind:'person'},'person-b':{...entity('Accused',[{kind:'actor',id:'b'}]),kind:'person'}},facts:{'fact-local-law':fact('court','Unauthorised entry merits confinement; the review tribunal may shorten the term.'),'fact-local-lead':fact('court','The officer observed the entry.'),'fact-person-a':fact('person-a','Recognised officer'),'fact-person-b':fact('person-b','Recognised accused')},accounts:['court','tribunal']});
 // A disposable fixture represents already established court memberships.
 // Live registration cannot install existing people as institutional founders.
 const membership=role=>({role,joinedAt:s.revision,standing:0});
 s.organisations={court:organisation({a:membership('officer'),c:membership('judge')}),tribunal:organisation({d:membership('judge')})};validate(s);
 gm('gm-register',{targets:{entry:{location:'yard',progress:0,context:{actorId:'b',description:'Enter the restricted enclosure',seconds:1,cost:0,dc:1,uses:1,requiresKnowledge:['fact-local-law'],successFacts:[]}},investigate:procedure('Investigate the recorded entry'),sentence:procedure('Pass sentence'),petition:procedure('Petition for mitigation'),grant:procedure('Grant mitigation'),admit:procedure('Admit the captured accused')},justiceLaws:{local:{jurisdiction:'court',location:'yard',fact:'fact-local-law',fine:0,custody:{seconds:180},review:{jurisdiction:'tribunal',custodySeconds:60}}},justiceActions:{entry:{law:'local',kind:'offense',lead:'fact-local-lead',witnesses:['a']},investigate:{law:'local',kind:'investigate'},sentence:{law:'local',kind:'adjudicate'},petition:{law:'local',kind:'petition-relief'},grant:{law:'local',kind:'grant-relief'},admit:{law:'local',kind:'admit-custody'}}});
 for(const id of ['a','b','c','d'])gm('gm-reveal',{actorId:id,facts:['fact-local-law',...(id==='a'?['fact-person-b']:id==='b'?['fact-person-a']:[])]});
 const apply=(id,who,inputs)=>{const q={...req(s,id,who),...(inputs?{inputs}:{})},r=resolve(s,q,s.actors[who].controller);s=commit(r);assert.equal(r.result.success,true,JSON.stringify(r.result));return {q,result:r.result};};
 const inputs={justiceCase:'entry'};
 assert.equal(apply('entry','b').result.justice.kind,'offense');assert.equal(apply('investigate','a',inputs).result.justice.kind,'investigate');
 assert.equal(apply('sentence','c',inputs).result.justice.custodySeconds,180);apply('petition','b',inputs);
 assert.equal(resolve(s,{...req(s,'admit','a'),inputs},'player').result.reason,'justice-capability');
 assert.equal(apply('grant','d',inputs).result.justice.custodySeconds,60);
 for(const [who,mode,opponent] of [['b','surrender','a'],['a','capture','b']]){
  const p=inspectComposition({text:JSON.stringify(s)},s.campaignId,s.actors[who].controller,who,{control:{mode,opponent}});assert.ok(p.ready,JSON.stringify(p));apply(p.targetId,who,p.inputs);
 }
 const capture=s.actors.b.combatHold.receipt;
 const {q,result}=apply('admit','a',inputs);assert.equal(result.justice.capture,capture);assert.equal(result.justice.custodyUntil,s.time+60);assert.equal(s.actors.b.combatHold,undefined);
 assert.equal(view(s,'b','defender').justiceCases[0].custodyStatus,'confined');assert.equal(s.economy.balances.court,0);
 assert.deepEqual(resolve(s,q,'player'),{state:s,result});assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 const forged=structuredClone(s);forged.justiceCases.entry.custody.until+=120;assert.throws(()=>validate(forged),/judicial custody evidence/);
});

test('a functional recovery injury blocks physical recuperation consistently without erasing ordinary mana recovery',()=>{
 const s=currentSetup(),h=s.actors.a.living.health;
 Object.assign(h,{hp:60,stamina:0,maxStamina:100});s.actors.a.mana=0;
 h.injuries.push({id:'obstructed-rest',site:'chest',description:'Recovery obstructed',blocks:['recovery']});
 target(s,'breath','a',{kind:'recover',repeatable:true});Object.assign(s.targets.breath.context,{seconds:10,cost:0});
 s.targets.rest={location:'yard',progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 validate(s);
 const blocked=act(s,'breath');assert.equal(blocked.result.reason,'combat-recovery-unneeded');assert.equal(blocked.state,s);
 const request=req(s,'rest','a','rest'),out=resolve(s,request,'player'),n=commit(out);
 assert.equal(n.actors.a.mana,25);assert.equal(n.actors.a.living.health.stamina,0);assert.equal(n.actors.a.living.health.hp,60);assert.equal(out.result.elapsed,1800);
 assert.deepEqual(n.actors.a.living.health.injuries,h.injuries);assert.deepEqual(resolve(n,request,'player'),out);
 const legacy=structuredClone(s);delete legacy.embodiedAscension;
 const historical=act(legacy,'breath');assert.equal(historical.result.staminaDelta,5);
});

test('attained Genesis repair and owned divine reservoir recovery participate in real native funding choices',()=>{
 const actor={location:'yard',mana:10,knowledge:['known-domain'],living:{health:{hp:40,maxHp:100}}};
 const s={embodiedAscension:true,actors:{a:actor},targets:{},transmutation:{a:{law:'g',proofs:['perception','attunement','cellular','tissue'],gcu:10,metabolic:10,strain:0}},divineFirmaments:{a:{law:'d',proofs:Array(5).fill('earned'),domain:'home',reservoir:{balance:3000},deu:0}},divineDomains:{home:{location:'yard',fact:'known-domain'},foreign:{location:'yard',fact:'known-domain'}}};
 const heal={location:'yard',transmutation:{law:'g',kind:'reconstruct-tissue',amount:1,seconds:8}},draw={location:'yard',godhood:{law:'d',kind:'withdraw-domain',subject:'home',amount:2000,seconds:5}};
 s.targets={heal,draw,strike:{location:'yard',context:{actorId:'a',cost:0,requiresKnowledge:[]},combat:{kind:'strike',opponent:'b',repeatable:true},godhoodUse:{domain:'home'}}};
 const threats=new Map([['b',{kind:'kinetic'}]]),hd=recoveryDefinition(s,'a',heal),dd=recoveryDefinition(s,'a',draw);
 const hp={action:{seconds:8,cost:1},transmutation:{heal:20,gcu:3,metabolic:1,strain:2,consume:{item:'biomass',amount:1}}},deu={action:{seconds:5,cost:0},godhood:{p:draw.godhood,gain:2000}};
 assert.equal(hd.resource,'HP');assert.equal(dd.resource,'DEU');
 assert.equal(relevantRecovery(s,'a',hd,threats),true);assert.equal(relevantRecovery(s,'a',dd,threats),true);
 assert.equal(recoveryUrgency(s,'a',hd,hp),60);assert.ok(recoveryUrgency(s,'a',dd,deu)>90);
 const opts=recoveryCatalogue(s,'a',id=>id==='heal'?hp:deu),h=opts.find(x=>x.targetId==='heal'),d=opts.find(x=>x.targetId==='draw');
 assert.equal(h.hpGain,20);assert.equal(h.gcuCost,3);assert.equal(h.metabolicCost,1);assert.deepEqual(h.material,{item:'biomass',amount:1});assert.equal(d.possibleGain,2000);assert.equal(d.reservoir,'home');
 assert.equal(recoveryDefinition(s,'a',{...draw,godhood:{...draw.godhood,subject:'foreign'}}),null);
 assert.equal(recoveryDefinition(s,'a',{...draw,location:'remote'}),null);
 s.divineFirmaments.a.proofs.length=4;assert.equal(recoveryDefinition(s,'a',draw),null);s.divineFirmaments.a.proofs.push('earned');
 s.divineFirmaments.a.reservoir.balance=0;assert.equal(recoveryDefinition(s,'a',draw),null);
 actor.knowledge=[];assert.equal(recoveryDefinition(s,'a',draw),null);
 s.transmutation.a.proofs.pop();assert.equal(recoveryDefinition(s,'a',heal),null);
 s.transmutation.a.proofs.push('tissue');actor.living.health.hp=100;assert.equal(recoveryDefinition(s,'a',heal),null);
 actor.living.health.hp=40;actor.living.health.maxHp=100000;assert.equal(recoveryUrgency(s,'a',hd,hp),1);
});


test('personal manifestation funding uses the exact active blade root and finite soul origin, not the total of parallel expressions',()=>{
 const s={actors:{a:{mana:1000}},martial:{a:{vital:1000,personalBlades:{technique:'root',remaining:7,captured:40},parallelBlades:[{technique:'parallel',remaining:100}]}},martialTechniques:{root:{personalBlade:'a'},branch:{personalBlade:'a',bladeConcept:{shared:true,parent:'root'}},parallel:{personalBlade:'a'}},souls:{a:{su:100,coherence:100,origins:{one:{remaining:1},other:{remaining:100}}}}};
 const p={action:{cost:0},technique:{technique:'branch',personalBlade:true,bladeRoot:'root',bladeUses:6,cost:5}};
 assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'personal-blade-uses',site:'root'}]});
 assert.ok(combatExpenditure(p).some(x=>x.resource==='personal-blade-uses'&&x.amount===6&&x.owner==='root'));
 s.martial.a.personalBlades.remaining=5;assert.equal(fundingCeiling(s,'a',p).uses,0);
 const captured={action:{cost:0},technique:{technique:'root',personalBlade:true,bladeRoot:'root',bladeUses:1,cost:5,capturedForce:40}};
 assert.deepEqual(fundingCeiling(s,'a',captured),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'captured-force',site:'root'}]});
 const origin={action:{cost:0},soulAccess:{su:5,coherence:1,consume:'one'}};
 assert.deepEqual(fundingCeiling(s,'a',origin),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'soul-origin-uses',site:'one'}]});
 assert.ok(combatExpenditure(origin).some(x=>x.resource==='soul-origin-uses'&&x.amount===1&&x.owner==='one'));
});


test('shared spatial combat funding counts the selected marker, never parallel uses or a guaranteed future return',()=>{
 const s={actors:{a:{mana:100}},dimensional:{a:{sru:100,strain:0,law:'space',spatialMark:{id:'near',remaining:1},parallelSpatialMark:{id:'far',remaining:6}}},dimensionalLaws:{space:{strain:100}}};
 const p={action:{cost:1},dimensional:{sru:5,strain:2,spatialExchange:{id:'near'}}};
 assert.deepEqual(fundingCeiling(s,'a',p),{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'spatial-marker-uses',site:'near'}]});
 assert.deepEqual(combatExpenditure(p).find(x=>x.resource==='spatial-marker-uses'),{resource:'spatial-marker-uses',amount:1,owner:'near',onSuccess:true});
 const pressure=ownedCostPressure(s,'a',p);p.dimensional.spatialExchange.id='far';assert.equal(fundingCeiling(s,'a',p).uses,6);assert.ok(ownedCostPressure(s,'a',p)<pressure);
 s.dimensional.a.parallelSpatialMark.remaining=0;assert.equal(fundingCeiling(s,'a',p).uses,0);
});


test('advanced native wards convert only available energy and preserve committed contact funding',async()=>{
 const {wardFlowEfficiency,wardFundedCapacity,wardEnergyCost}=await import('./native-durability.mjs');
 const {applyManaBarrier}=await import('./arcane-refinement.mjs'),{applySpiritualWard}=await import('./soul-refinement.mjs');
 assert.equal(wardFlowEfficiency(16),1);assert.equal(wardFlowEfficiency(96),801);assert.equal(wardFlowEfficiency(84),579);
 assert.equal(wardFundedCapacity(20,801),8010);assert.equal(wardEnergyCost(8010,801),20);assert.equal(wardEnergyCost(1,801),1);
 const ac=deliveryFixture('arcane','arcaneLaws',arcaneHeritage()),m=ac.arcane.a,l=ac.arcaneLaws.l;
 ac.embodiedAscension=true;ac.time=0;ac.actors.a.location='yard';ac.actors.a.mana=120;ac.actors.a.living.health.injuries=[];
 Object.assign(m,{circle:20,stability:100,open:['core'],architecture:{},barrier:{until:300,remaining:422400}});l.stability=100;
 const hit={onSuccess:{damage:10000000,damageKind:'magical'}},scene={location:'yard',combatImpact:true,committedContactMana:100};
 const r=applyManaBarrier(ac,'a',scene,hit,true);
 assert.equal(r.report.absorbed,150);assert.equal(r.report.manaSpent,20);assert.equal(ac.actors.a.mana,100);assert.equal(m.barrier.remaining,422250);
 assert.equal(applyManaBarrier(ac,'a',scene,hit,true).report,undefined);
 const sp=deliveryFixture('souls','soulLaws',soulHeritage(true)),sm=sp.souls.a;
 sp.embodiedAscension=true;sp.time=0;sp.actors.a.location='yard';sp.actors.a.living.health.injuries=[];
 Object.assign(sm,{proofs:Array(18).fill('proof'),su:200,coherence:100,integrity:100,consciousness:100,ward:{until:300}});
 const spirit={onSuccess:{damage:10000000,damageKind:'spiritual'}};
 const soul=applySpiritualWard(sp,'a',{combatImpact:true,committedContactSU:100},spirit,true);
 assert.equal(soul.report.absorbed,28950);assert.equal(soul.report.suSpent,100);assert.equal(sm.su,100);
 assert.equal(applySpiritualWard(sp,'a',{combatImpact:true,committedContactSU:100},spirit,true).report,undefined);
});

// Existing tactical scoring should value a different course after real
// repeated damage, without pretending to know what an enemy can spend.
test('repeated penetrated defences favour changing tactics according to temperament',async()=>{
 const {combatAwareness,tacticalAdjustment}=await import('./npc-combat.mjs');
 const s=currentSetup();const a=s.actors.a;
 a.agency={personality:{ambition:85,diligence:75,caution:35,compassion:45,sociability:40},relationships:{},goals:[],memory:[]};
 strike(s,'answer');target(s,'brace','a',{kind:'guard',mode:'brace'});
 target(s,'incoming','b',{kind:'strike',opponent:'a',damage:20,damageKind:'kinetic'});
 a.agency.memory=[{actorId:'b',targetId:'incoming',time:0,outcome:'attacked-hit',defence:{mode:'brace',damage:10}}];
 const score=(id,awareness)=>tacticalAdjustment(s,'a',{targetId:id,intent:'attempt'},{action:{cost:0,seconds:5},combat:{}},awareness);
 const first=combatAwareness(s,'a'),before=score('answer',first)-score('brace',first);
 a.agency.memory.push(...Array.from({length:3},()=>({actorId:'b',targetId:'incoming',time:0,outcome:'attacked-hit',defence:{mode:'brace',damage:10}})));
 a.living.health.hp=60;
 const after=combatAwareness(s,'a'),margin=score('answer',after)-score('brace',after);
 assert.ok(margin>before);s.actors.b.mana=0;s.actors.b.attribute=999;assert.equal(score('answer',after)-score('brace',after),margin);
});

test('DA-09 delegated custody requires actual travel, local authority, and a disclosed current sentence',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let s=currentSetup();
 for(const [id,x] of [['a',0],['b',1]]){s.actors[id].combatCoordinates={location:'yard',x,y:0};Object.assign(s.actors[id].living.health,{stamina:50,maxStamina:100});}
 s.actors.c={...structuredClone(s.actors.b),controller:'magistrate',living:ordinaryHuman('Magistrate')};delete s.actors.c.combatCoordinates;
 s.actors.d={...structuredClone(s.actors.b),controller:'reviewer',living:ordinaryHuman('Reviewer')};delete s.actors.d.combatCoordinates;
 const gm=(intent,inputs)=>{s=commit(resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,intent,inputs},'gm'));};
 const entity=(name,links=[])=>({kind:'guild',name,summary:name,links});
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 const procedure=description=>({location:'yard',progress:0,context:{sharedJustice:true,description,seconds:1,cost:0,dc:1,uses:1,requiresKnowledge:['fact-local-law'],successFacts:[]}});
 const roles={member:{title:'Member',rank:0,permissions:[]},officer:{title:'Officer',rank:1,permissions:['command']},judge:{title:'Judge',rank:2,permissions:['appoint','treasury']}};
 const organisation=members=>({entryRole:'member',open:false,roles,members,objectives:{}});
 gm('gm-register',{entities:{court:entity('Local court'),tribunal:entity('Review tribunal'),'person-a':{...entity('Officer',[{kind:'actor',id:'a'}]),kind:'person'},'person-b':{...entity('Accused',[{kind:'actor',id:'b'}]),kind:'person'}},facts:{'fact-local-law':fact('court','Unauthorised entry merits confinement; the review tribunal may shorten the term.'),'fact-local-lead':fact('court','The officer observed the entry.'),'fact-admission':fact('tribunal','The tribunal recognises current court sentences at the border post.'),'fact-bounty':fact('court','Tribunal members may claim a funded judicial reward after lawful admission.'),'fact-person-a':fact('person-a','Recognised officer'),'fact-person-b':fact('person-b','Recognised accused')},accounts:['court','tribunal']});
 // A disposable fixture represents already established court memberships.
 // Live registration cannot install existing people as institutional founders.
 const membership=role=>({role,joinedAt:s.revision,standing:0});
 s.organisations={court:organisation({a:membership('officer'),c:membership('judge')}),tribunal:organisation({d:membership('judge'),a:membership('member')})};validate(s);
 gm('gm-register',{targets:{entry:{location:'yard',progress:0,context:{actorId:'b',description:'Enter the restricted enclosure',seconds:1,cost:0,dc:1,uses:1,requiresKnowledge:['fact-local-law'],successFacts:[]}},investigate:procedure('Investigate the recorded entry'),sentence:procedure('Pass sentence'),petition:procedure('Petition for mitigation'),grant:procedure('Grant mitigation'),admit:procedure('Admit the captured accused'),borderAdmit:{...procedure('Admit under recognised judgment'),location:'border',context:{...procedure('Admit under recognised judgment').context,requiresKnowledge:['fact-local-law','fact-admission']}},borderTravel:{location:'yard',progress:0,travel:{to:'border',cost:0,seconds:1,requires:['walk']}},leaveBorder:{location:'border',progress:0,travel:{to:'yard',cost:0,seconds:1,requires:['walk']}}},justiceLaws:{local:{jurisdiction:'court',location:'yard',fact:'fact-local-law',fine:0,custody:{seconds:180,admissions:{border:{jurisdiction:'tribunal',fact:'fact-admission'}},bounty:{guild:'tribunal',fact:'fact-bounty',reward:4}},review:{jurisdiction:'tribunal',custodySeconds:60}}},justiceActions:{entry:{law:'local',kind:'offense',lead:'fact-local-lead',witnesses:['a']},investigate:{law:'local',kind:'investigate'},sentence:{law:'local',kind:'adjudicate'},petition:{law:'local',kind:'petition-relief'},grant:{law:'local',kind:'grant-relief'},admit:{law:'local',kind:'admit-custody'},borderAdmit:{law:'local',kind:'admit-custody'}}});
 for(const id of ['a','b','c','d'])gm('gm-reveal',{actorId:id,facts:['fact-local-law',...(id==='a'?['fact-person-b']:id==='b'?['fact-person-a']:[])]});
 const apply=(id,who,inputs)=>{const q={...req(s,id,who),...(inputs?{inputs}:{})},r=resolve(s,q,s.actors[who].controller);s=commit(r);assert.equal(r.result.success,true,JSON.stringify(r.result));return {q,result:r.result};};
 const inputs={justiceCase:'entry'};
 assert.equal(apply('entry','b').result.justice.kind,'offense');assert.equal(apply('investigate','a',inputs).result.justice.kind,'investigate');
 const original=apply('sentence','c',inputs);assert.equal(original.result.justice.custodySeconds,180);apply('petition','b',inputs);
 assert.equal(resolve(s,{...req(s,'admit','a'),inputs},'player').result.reason,'justice-capability');
 const reviewed=apply('grant','d',inputs);assert.equal(reviewed.result.justice.custodySeconds,60);
 gm('gm-register',{facts:{'fact-old-sentence':{...fact('court','Original court sentence.'),judicialNotice:{receipt:original.q.requestId}},'fact-new-sentence':{...fact('court','Reviewed court sentence.'),judicialNotice:{receipt:reviewed.q.requestId}}}});
 gm('gm-reveal',{actorId:'a',facts:['fact-admission','fact-old-sentence','fact-bounty']});
 for(const who of ['a','b']){const request={...req(s,'borderTravel',who),intent:'move'};s=commit(resolve(s,request,s.actors[who].controller));}
 for(const [id,x] of [['a',0],['b',1]])s.actors[id].combatCoordinates={location:'border',x,y:0};
 assert.equal(resolve(s,{...req(s,'borderAdmit','a'),inputs},'player').result.reason,'justice-capability');
 gm('gm-reveal',{actorId:'a',facts:['fact-new-sentence']});
 assert.equal(view(s,'a','player').judicialBounties[0].funded,false);
 if(!Object.hasOwn(s.economy.balances,'a'))gm('gm-register',{accounts:['a']});
 s.economy.balances.court=10;const before=s.economy.balances.a;assert.equal(view(s,'a','player').judicialBounties[0].funded,true);
 // A separate disposable branch starts the hunter at the original site.
 // A disclosed rumour, not the actual remote suspect position, motivates travel.
 const home=structuredClone(s);home.actors.a.location='yard';home.actors.a.combatCoordinates={location:'yard',x:0,y:0};home.actors.a.controller='world';home.actors.a.agency={personality:{ambition:95,diligence:80,caution:20,compassion:30,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'};
 const rumor=resolve(home,{requestId:'pursuit-report',campaignId:home.campaignId,rulesVersion:home.rulesVersion,expectedRevision:home.revision,intent:'gm-register',inputs:{facts:{'fact-border-sighting':{entityId:'person-b',text:'The accused was reportedly seen at the border.',kind:'rumour',discovery:'narrative',judicialSighting:{caseId:'entry',location:'border',observedAt:home.time,validUntil:home.time+60}}}}},'gm');assert.equal(rumor.result.status,'committed',JSON.stringify(rumor.result));
 const heard=resolve(rumor.state,{requestId:'pursuit-disclosed',campaignId:home.campaignId,rulesVersion:home.rulesVersion,expectedRevision:rumor.state.revision,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-border-sighting']}},'gm');assert.equal(heard.result.status,'committed',JSON.stringify(heard.result));
 const chased=resolve(heard.state,req(heard.state,'a','a','npc-turn'),'world');assert.equal(chased.result.npcAction?.targetId,'borderTravel',JSON.stringify(chased.result));assert.equal(chased.state.actors.a.location,'border');

 for(const [who,mode,opponent] of [['b','surrender','a'],['a','capture','b']]){
  const p=inspectComposition({text:JSON.stringify(s)},s.campaignId,s.actors[who].controller,who,{control:{mode,opponent}});assert.ok(p.ready,JSON.stringify(p));apply(p.targetId,who,p.inputs);
 }
 const capture=s.actors.b.combatHold.receipt;
 const {q,result}=apply('borderAdmit','a',inputs);assert.equal(result.justice.location,'border');assert.equal(result.justice.bounty,4);assert.equal(s.economy.balances.a,before+4);assert.equal(view(s,'a','player').judicialBounties,undefined);assert.equal(s.justiceCases.entry.custody.location,'border');assert.equal(resolve(s,{...req(s,'leaveBorder','b'),intent:'move'},'defender').result.reason,'judicial-custody');assert.equal(result.justice.capture,capture);assert.equal(result.justice.custodyUntil,s.time+60);assert.equal(s.actors.b.combatHold,undefined);
 assert.equal(view(s,'b','defender').justiceCases[0].custodyStatus,'confined');assert.equal(s.economy.balances.court,6);
 assert.deepEqual(resolve(s,q,'player'),{state:s,result});assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 const forged=structuredClone(s);forged.justiceCases.entry.custody.until+=120;assert.throws(()=>validate(forged),/judicial custody evidence/);
});

