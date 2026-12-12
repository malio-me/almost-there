import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,validate,view,worldView,nextNpcTurn} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {decode} from './cloud-adapter.mjs';
import {routeToward} from './world-routines.mjs';
import {calendarDate} from './immersion.mjs';
import {dailyCivilian,civilianPressure} from './civilian-economy.mjs';
import {eventGoals,eventView} from './world-events.mjs';
const npc=name=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['notice'],living:ordinaryHuman(name),agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}});
const entity=name=>({kind:'guild',name,summary:'An independent institution',links:[]});
const institution=founder=>({entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Master',rank:2,permissions:['appoint','treasury']}},members:{[founder]:{role:'leader'}},objectives:{}});
const target=(org,kind,extra={})=>({location:'yard',progress:0,political:{org,kind,cost:1,seconds:3,uses:5,...extra}});
const author=(s,inputs)=>resolve(s,{requestId:`gm-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
function setup(current=false){const s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Player');s.actors.a.attribute=50;const o=author(s,{entities:{east:entity('Eastern Guild'),west:entity('Western Guild')},actors:{b:npc('Eastern Master'),c:npc('Western Master')},accounts:['east','west'],organisations:{east:institution('b'),west:institution('c')},targets:{join:{location:'yard',progress:0,organisation:{id:'east',kind:'join',seconds:1,cost:0,uses:1}},offer:target('east','propose-treaty',{other:'west',treaty:'accord',type:'alliance',terms:'Mutual training access'}),ratify:target('west','ratify-treaty',{treaty:'accord'}),refuse:target('west','reject-treaty',{treaty:'accord'}),end:target('west','end-treaty',{treaty:'accord'}),rival:target('east','declare-rivalry',{other:'west'}),peace:target('east','propose-treaty',{other:'west',treaty:'peace',type:'truce',terms:'End institutional rivalry'}),ratifyPeace:target('west','ratify-treaty',{treaty:'peace'}),objective:target('east','set-objective',{objective:'research',description:'Research ruins',required:2}),nominate:target('east','nominate-successor',{incoming:'a',fallback:'member'}),accept:target('east','accept-succession'),cancel:target('east','cancel-succession'),training:{location:'yard',progress:0,treatyAccess:{org:'east',treaty:'accord'}}}});assert.equal(o.result.status,'committed',o.result.detail);return o.state;}
const req=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const act=(s,intent,targetId)=>resolve(s,req(s,intent,targetId),'player');
const step=(s,intent,target)=>{const r=act(s,intent,target);assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r.state;};
function setGoal(s,a,intent,targetId){s.actors[a].agency.goals=[{id:'political-goal',intent,targetId,motive:'duty',priority:50,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;}
function turn(s,a,intent,target){setGoal(s,a,intent,target);return resolve(s,req(s,'npc-turn',a,a),'world');}
function npcStep(s,a,intent,target){const r=turn(s,a,intent,target);assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r.state;}
const joined=(current=false)=>step(setup(current),'join','join');
test('bilateral treaty requires separate authorised decisions and unlocks configured access',()=>{let s=joined();assert.equal(act(s,'practice','training').result.reason,'treaty-access');assert.equal(act(s,'propose-treaty','offer').result.reason,'organisation-authority');s=npcStep(s,'b','propose-treaty','offer');assert.equal(s.politics.treaties.accord.status,'offered');assert.equal(act(s,'practice','training').result.reason,'treaty-access');s=npcStep(s,'c','ratify-treaty','ratify');assert.equal(s.politics.treaties.accord.status,'active');s=step(s,'practice','training');assert.equal(s.targets.training.progress,1);s=npcStep(s,'c','end-treaty','end');assert.equal(act(s,'practice','training').result.reason,'treaty-access');validate(s);});
test('independent counterpart can reject rather than accept an offer',()=>{let s=npcStep(joined(),'b','propose-treaty','offer');s=npcStep(s,'c','reject-treaty','refuse');assert.equal(s.politics.treaties.accord.status,'rejected');assert.equal(turn(s,'c','ratify-treaty','ratify').result.reason,'no-feasible-goal');assert.equal(act(s,'practice','training').result.reason,'treaty-access');});
test('rivalry blocks alliance and bilateral truce clears rivalry',()=>{let s=npcStep(setup(),'b','declare-rivalry','rival');assert.equal(s.politics.rivalries.length,1);assert.equal(turn(s,'b','propose-treaty','offer').result.reason,'no-feasible-goal');s=npcStep(s,'b','propose-treaty','peace');s=npcStep(s,'c','ratify-treaty','ratifyPeace');assert.equal(s.politics.rivalries.length,0);assert.equal(turn(s,'b','declare-rivalry','rival').result.reason,'no-feasible-goal');s=npcStep(s,'b','propose-treaty','offer');assert.equal(s.politics.treaties.accord.status,'offered');});
test('cross-membership cannot unilaterally ratify both sides',()=>{let s=npcStep(setup(),'b','propose-treaty','offer');s.organisations.west.members.b={role:'leader',joinedAt:1,standing:0};assert.equal(turn(s,'b','ratify-treaty','ratify').result.reason,'no-feasible-goal');assert.equal(s.politics.treaties.accord.status,'offered');s.organisations.east.members.a={role:'leader',joinedAt:1,standing:0};delete s.organisations.east.members.b;assert.equal(turn(s,'b','ratify-treaty','ratify').result.reason,'no-feasible-goal');});
test('NPC creates new objective in existing institution and GM adds executable assignments',()=>{let s=npcStep(joined(),'b','set-objective','objective');assert.equal(s.organisations.east.objectives.research.progress,0);assert.equal(turn(s,'b','set-objective','objective').result.reason,'no-feasible-goal');const o=author(s,{targets:{study:{location:'yard',progress:0,affiliation:{id:'east',roles:['member'],objective:'research',progress:2}}}});assert.equal(o.result.status,'committed');s=step(o.state,'practice','study');assert.equal(s.organisations.east.objectives.research.progress,2);});
test('voluntary succession transfers the institution-specific role only after acceptance',()=>{let s=joined();assert.equal(act(s,'accept-succession','accept').result.reason,'succession-unavailable');s=npcStep(s,'b','nominate-successor','nominate');assert.equal(s.organisations.east.members.a.role,'member');assert.equal(s.organisations.east.members.b.role,'leader');s=step(s,'accept-succession','accept');assert.equal(s.organisations.east.members.a.role,'leader');assert.equal(s.organisations.east.members.b.role,'member');assert.deepEqual(s.politics.nominations,{});assert.equal(act(s,'set-objective','objective').result.status,'committed');validate(s);});
test('nomination can be cancelled and changed membership invalidates prior consent',()=>{let s=npcStep(joined(),'b','nominate-successor','nominate');const stale=structuredClone(s);delete stale.organisations.east.members.a;assert.equal(act(stale,'accept-succession','accept').result.reason,'succession-unavailable');s=npcStep(s,'b','cancel-succession','cancel');assert.equal(act(s,'accept-succession','accept').result.reason,'succession-unavailable');});
test('known political opportunities allow independent NPC ratification through scheduler',()=>{let s=npcStep(setup(),'b','propose-treaty','offer');s.targets.ratify.opportunity={intent:'ratify-treaty',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};const q=nextNpcTurn(s,'world');assert.equal(q.actorId,'c');const o=resolve(s,q,'world');assert.equal(o.result.political.status,'active');assert.equal(o.state.targets.ratify.opportunity.uses,0);});
test('political decisions persist exactly once with normal chronology, mana and replay',()=>{const s=npcStep(joined(true),'b','nominate-successor','nominate'),q=req(s,'accept-succession','accept'),p=prepare({revision:'one',text:JSON.stringify(s)},q,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable'),r=reconcile({text:p.after},q,'player');assert.equal(n.time,s.time+3);assert.equal(n.actors.a.mana,s.actors.a.mana-1);assert.equal(n.rng,s.rng);assert.deepEqual(resolve(n,q,'player'),{state:n,result:r});assert.equal(n.organisations.east.members.a.role,'leader');});
test('political knowledge is scoped to member views, private registry and valid references',()=>{let s=npcStep(setup(),'b','propose-treaty','offer');assert.deepEqual(view(s,'a','player').treaties,[]);s=step(s,'join','join');assert.equal(view(s,'a','player').treaties[0].terms,'Mutual training access');assert.equal(worldView(s,'player','a').politics,undefined);assert.equal(worldView(s,'gm').politics.treaties.accord.status,'offered');s.targets.offer.political.other='missing';assert.throws(()=>validate(s),/treaty proposal/);});

test('military campaign uses authorised recruitment, real treasury and supply stocks, conserved personnel and bilateral peace',()=>{
 let s=setup();s.economy.balances.east=2000;s.economy.balances.west=2000;s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:500},west:{rations:500}}};
 const order=(actorId,warfare)=>({location:'yard',progress:0,context:{actorId,description:'Military order',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const r=author(s,{militaryCampaigns:{war:{name:'Border dispute',sides:['east','west']}},militaryUnits:{eastUnit:{org:'east',commander:'b',name:'East Guard',kind:'mixed',location:'yard',capacity:1000,training:90,supplyItem:'rations'},westUnit:{org:'west',commander:'c',name:'West Guard',kind:'mixed',location:'yard',capacity:500,training:20,supplyItem:'rations'}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'west'}},targets:{declare:order('b',{kind:'declare',org:'east'}),musterEast:order('b',{kind:'muster',unit:'eastUnit',count:1000,coins:1000}),musterWest:order('c',{kind:'muster',unit:'westUnit',count:500,coins:500}),supplyEast:order('b',{kind:'resupply',unit:'eastUnit',amount:500}),supplyWest:order('c',{kind:'resupply',unit:'westUnit',amount:500}),battle:order('b',{kind:'engage',unit:'eastUnit',opponent:'westUnit',front:'front'}),again:order('b',{kind:'engage',unit:'eastUnit',opponent:'westUnit',front:'front'}),capture:order('b',{kind:'capture',unit:'eastUnit',front:'front'})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 assert.equal(turn(s,'b','attempt','declare').result.reason,'no-feasible-goal');
 s=npcStep(s,'b','declare-rivalry','rival');s=npcStep(s,'b','attempt','declare');
 s=npcStep(s,'b','attempt','musterEast');s=npcStep(s,'c','attempt','musterWest');s=npcStep(s,'b','attempt','supplyEast');s=npcStep(s,'c','attempt','supplyWest');
 assert.equal(s.economy.balances.east,1000);assert.equal(s.goods.stocks.east.rations,undefined);assert.equal(s.militaryUnits.eastUnit.active,1000);
 assert.equal(turn(s,'b','attempt','capture').result.reason,'no-feasible-goal');
 const before=s.actors.b.living.health.hp,engaged=turn(s,'b','attempt','battle');assert.equal(engaged.result.status,'committed',JSON.stringify(engaged.result));s=engaged.state;assert.equal(s.militaryUnits.eastUnit.supplies,400);assert.equal(s.militaryUnits.westUnit.supplies,450);
 for(const u of Object.values(s.militaryUnits))assert.equal(u.active+u.wounded+u.dead+u.deserted+u.reserve,u.capacity);
 assert.equal(s.actors.b.living.health.hp,before);assert.equal(view(s,'a','player').military,undefined);assert.equal(view(s,'b','world').military.units.length,1);
 s=npcStep(s,'b','propose-treaty','peace');s=npcStep(s,'c','ratify-treaty','ratifyPeace');assert.equal(s.militaryCampaigns.war.status,'ended');assert.equal(turn(s,'b','attempt','again').result.reason,'no-feasible-goal');validate(s);
});

test('campaign upkeep follows actual elapsed days, conserves troop counts and spends depot stock without teleporting replenishment',()=>{
 let s=setup();s.economy.balances.east=1000;s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:200}}};
 const order=(warfare,seconds=5)=>({location:'yard',progress:0,context:{actorId:'b',description:'Logistics order',dc:1,cost:0,seconds,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',unit:'unit',...warfare}});
 const r=author(s,{entities:{depot:entity('Depot')},stocks:{depot:{}},militaryCampaigns:{war:{name:'Border campaign',sides:['east','west']}},militaryUnits:{unit:{org:'east',commander:'b',name:'East Guard',kind:'infantry',location:'yard',capacity:100,training:50,supplyItem:'rations'}},militaryDepots:{depot:{org:'east',location:'yard',capacity:200}},targets:{muster:order({kind:'muster',count:100,coins:100}),stock:order({kind:'stock-depot',depot:'depot',amount:30}),draw:order({kind:'draw-depot',depot:'depot',amount:20}),long:{location:'yard',progress:0,context:{actorId:'a',description:'Observe the passage of days',dc:1,cost:0,seconds:86400*3,uses:1,requiresKnowledge:[],successFacts:[]}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 s=npcStep(s,'b','attempt','muster');s=npcStep(s,'b','attempt','stock');s=npcStep(s,'b','attempt','draw');assert.equal(s.goods.stocks.east.rations,170);assert.equal(s.goods.stocks.depot.rations,10);assert.equal(s.militaryUnits.unit.supplies,20);
 const q=req(s,'attempt','long'),out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 const u=s.militaryUnits.unit;assert.equal(u.supplies,0);assert.equal(u.active,99);assert.equal(u.deserted,1);assert.equal(u.morale,60);assert.equal(u.active+u.reserve+u.wounded+u.dead+u.deserted,u.capacity);assert.equal(s.goods.stocks.depot.rations,10);assert.equal(s.actors.b.living.health.hp,100);validate(s);assert.deepEqual(resolve(s,q,'player').result,out.result);
});

test('a military convoy spends actual travel time and moves food stock and its independently acting carrier exactly once',()=>{
 let s=setup();s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{}};
 const r=author(s,{entities:{homeDepot:entity('Home depot'),fieldDepot:entity('Field depot')},stocks:{homeDepot:{rations:100},fieldDepot:{}},militaryCampaigns:{war:{name:'Supply campaign',sides:['east','west']}},militaryDepots:{homeDepot:{org:'east',location:'yard',capacity:200},fieldDepot:{org:'east',location:'field',capacity:80}},targets:{route:{location:'yard',progress:0,travel:{to:'field',cost:2,seconds:30,knowledge:'notice'}},convoy:{location:'yard',progress:0,context:{actorId:'b',description:'Carry supplies to field depot',dc:1,cost:2,seconds:30,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{kind:'convoy',campaign:'war',source:'homeDepot',destination:'fieldDepot',route:'route',item:'rations',amount:60}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 // Check treaty-dependent logistics on an independent branch. The same
 // underlying route rules apply to a supply carrier as to ordinary travel.
 let restricted=structuredClone(s);restricted.targets.route.treatyAccess={org:'east',treaty:'accord'};
 assert.equal(turn(restricted,'b','attempt','convoy').result.reason,'no-feasible-goal');
 restricted=npcStep(restricted,'b','propose-treaty','offer');assert.equal(turn(restricted,'b','attempt','convoy').result.reason,'no-feasible-goal');
 restricted=npcStep(restricted,'c','ratify-treaty','ratify');
 const permitted=turn(structuredClone(restricted),'b','attempt','convoy');assert.equal(permitted.result.status,'committed',JSON.stringify(permitted.result));assert.equal(permitted.state.goods.stocks.fieldDepot.rations,60);
 const closed=npcStep(restricted,'c','end-treaty','end');assert.equal(turn(closed,'b','attempt','convoy').result.reason,'no-feasible-goal');assert.equal(closed.goods.stocks.homeDepot.rations,100);assert.equal(closed.actors.b.location,'yard');validate(closed);
 const before=s.time,mana=s.actors.b.mana;
 const o=turn(s,'b','attempt','convoy');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 assert.equal(s.time,before+30);assert.equal(s.actors.b.location,'field');assert.equal(s.actors.b.mana,mana-2);assert.equal(s.goods.stocks.homeDepot.rations,40);assert.equal(s.goods.stocks.fieldDepot.rations,60);assert.equal(o.result.military.transferred,60);assert.equal(s.targets.convoy.context.uses,0);validate(s);
});

test('combined fantasy formations require independent assembly, preserve all rosters and persist fortification damage',()=>{
 let s=setup();s.economy.balances.east=3000;s.economy.balances.west=3000;s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:1000},west:{rations:1000}}};
 const order=(actorId,warfare)=>({location:'yard',progress:0,context:{actorId,description:'Formation order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const unit=(org,commander,name,kind)=>({org,commander,name,kind,location:'yard',capacity:100,training:80,supplyItem:'rations'});
 const r=author(s,{militaryCampaigns:{war:{name:'Fortress campaign',sides:['east','west']}},militaryUnits:{eastUnit:unit('east','b','East Guard','infantry'),westUnit:unit('west','c','West Guard','guardian'),ally:unit('east','a','Arcane company','arcane')},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'fortified',owner:'west'}},targets:{declare:order('b',{kind:'declare',org:'east'}),musterE:order('b',{kind:'muster',unit:'eastUnit',count:100,coins:100}),musterW:order('c',{kind:'muster',unit:'westUnit',count:100,coins:100}),supplyE:order('b',{kind:'resupply',unit:'eastUnit',amount:100}),supplyW:order('c',{kind:'resupply',unit:'westUnit',amount:100}),musterA:order('a',{kind:'muster',unit:'ally',count:100,coins:100}),supplyA:order('a',{kind:'resupply',unit:'ally',amount:100}),assemble:order('a',{kind:'assemble',unit:'ally',front:'front'}),battle:order('b',{kind:'battle',unit:'eastUnit',front:'front'}),breach:order('b',{kind:'breach',unit:'eastUnit',front:'front'}),capture:order('b',{kind:'capture',unit:'eastUnit',front:'front'})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s=step(s,'join','join');s.organisations.east.roles.member.permissions=[];s.organisations.east.members.a.role='leader';
 s=npcStep(s,'b','declare-rivalry','rival');s=npcStep(s,'b','attempt','declare');s=npcStep(s,'b','attempt','musterE');s=npcStep(s,'c','attempt','musterW');s=npcStep(s,'b','attempt','supplyE');s=npcStep(s,'c','attempt','supplyW');s=step(s,'attempt','musterA');s=step(s,'attempt','supplyA');
 assert.equal(turn(s,'b','attempt','capture').result.reason,'no-feasible-goal');s=step(s,'attempt','assemble');assert.equal(s.militaryUnits.ally.assembly.front,'front');
 const fought=turn(s,'b','attempt','battle');assert.equal(fought.result.status,'committed',JSON.stringify(fought.result));s=fought.state;
 assert.deepEqual(fought.result.military.attackers.map(x=>x.unit),['eastUnit','ally']);assert.equal(fought.result.military.defenders[0].unit,'westUnit');assert.equal(s.militaryUnits.ally.assembly,undefined);assert.equal(s.militaryUnits.ally.supplies,90);assert.equal(s.actors.a.living.health.hp,100);
 const breach=turn(s,'b','attempt','breach');assert.equal(breach.result.status,'committed',JSON.stringify(breach.result));s=breach.state;assert.equal(s.militaryFronts.front.fortification,breach.result.success?92:100);
 for(const u of Object.values(s.militaryUnits))assert.equal(u.reserve+u.active+u.wounded+u.dead+u.deserted,u.capacity);validate(s);
});

test('strategic commander independently prioritises recurrent supply and reconnaissance without hidden enemy intelligence',()=>{
 let s=setup();s.economy.balances.east=1000;s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:300}}};
 const order=(warfare,repeat=false)=>({location:'yard',progress:0,context:{actorId:'b',description:'Campaign order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',unit:'eastUnit',...warfare},...(repeat?{militaryRoutine:true}:{})});
 const r=author(s,{militaryCampaigns:{war:{name:'Border campaign',sides:['east','west']}},militaryUnits:{eastUnit:{org:'east',commander:'b',name:'East Guard',kind:'infantry',location:'yard',capacity:100,training:50,supplyItem:'rations'}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'west'}},targets:{declare:{...order({kind:'declare',org:'east'}),warfare:{campaign:'war',kind:'declare',org:'east'}},muster:order({kind:'muster',count:100,coins:100},true),supply:order({kind:'resupply',amount:20},true),recon:order({kind:'recon',front:'front'},true)}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s=npcStep(s,'b','declare-rivalry','rival');s=npcStep(s,'b','attempt','declare');s=npcStep(s,'b','attempt','muster');
 s.actors.b.agency.goals=[];s.actors.b.agency.militaryStrategy={campaigns:['war'],objective:'defend'};
 function automatic(state){state.actors.b.agency.routine.nextAt=state.time;const q=nextNpcTurn(state,'world');assert.equal(q.actorId,'b');const out=resolve(state,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));return out;}
 let out=automatic(s);assert.equal(out.result.military.kind,'resupply');s=out.state;assert.equal(s.militaryUnits.eastUnit.supplies,20);assert.equal(s.targets.supply.context.uses,1);
 // The actor may independently choose a second paid supply order before scouting.
 for(let i=0;i<5&&!s.militaryUnits.eastUnit.intel;i++){out=automatic(s);s=out.state;}
 assert.equal(s.militaryUnits.eastUnit.intel.estimate,'none');assert.equal(s.militaryUnits.eastUnit.intel.front,'front');assert.equal(s.targets.recon.context.uses,1);assert.equal(view(s,'a','player').military,undefined);validate(s);
});

test('voluntary military surrender requires separate acceptance, preserves captives and allows release and demobilisation after peace',async()=>{
 let s=setup();s.economy.balances.east=1000;s.economy.balances.west=1000;s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:200},west:{rations:200}}};
 const order=(actorId,warfare)=>({location:'yard',progress:0,context:{actorId,description:'Military settlement',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const unit=(org,commander)=>({org,commander,name:org,kind:'mixed',location:'yard',capacity:100,training:50,supplyItem:'rations'});
 const r=author(s,{militaryCampaigns:{war:{name:'Settlement campaign',sides:['east','west']}},militaryUnits:{eastUnit:unit('east','b'),westUnit:unit('west','c')},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'west'}},entities:{depot:entity('Western depot'),yard:{kind:'city',name:'Border Town',summary:'A contested settlement',links:[]},annals:{kind:'archive',name:'Border Town Annals',summary:'Public local chronicles',links:[{kind:'entity',id:'yard'}]}},facts:{'fact-annals':{entityId:'annals',kind:'fact',discovery:'narrative',text:'The town keeps a public historical record.'}},calendars:{common:{name:'Border Reckoning',era:'Old Compact',year:71,day:0,second:0,weekday:0,weekdays:['Firstday'],months:[{name:'Sunreach',days:30,season:'Summer'}]}},stocks:{depot:{rations:30}},militaryDepots:{depot:{org:'west',location:'yard',capacity:100}},targets:{annalsRead:{location:'yard',progress:0,context:{publicNotice:true,description:'Read the local annals',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:['fact-annals']}},declare:order('b',{kind:'declare',org:'east'}),musterE:order('b',{kind:'muster',unit:'eastUnit',count:100,coins:100}),musterW:order('c',{kind:'muster',unit:'westUnit',count:100,coins:100}),supplyE:order('b',{kind:'resupply',unit:'eastUnit',amount:100}),offerS:order('c',{kind:'offer-surrender',unit:'westUnit',opponent:'eastUnit',front:'front'}),acceptS:order('b',{kind:'accept-surrender',unit:'eastUnit',opponent:'westUnit',front:'front'}),capture:order('b',{kind:'capture',unit:'eastUnit',front:'front'}),requisition:order('b',{kind:'requisition',unit:'eastUnit',front:'front',depot:'depot',amount:20}),careCaptives:order('b',{kind:'supply-prisoners',unit:'westUnit',front:'front',org:'east',source:'eastUnit',amount:20}),day:{location:'yard',progress:0,context:{actorId:'a',description:'World day passes',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:[],successFacts:[]}},release:order('b',{kind:'release-prisoners',unit:'westUnit',front:'front',org:'east'}),demobilize:order('b',{kind:'demobilize',unit:'eastUnit'})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s=npcStep(s,'b','declare-rivalry','rival');s=npcStep(s,'b','attempt','declare');s=npcStep(s,'b','attempt','musterE');s=npcStep(s,'c','attempt','musterW');s=npcStep(s,'b','attempt','supplyE');
 assert.equal(turn(s,'b','attempt','acceptS').result.reason,'no-feasible-goal');s=npcStep(s,'c','attempt','offerS');assert.equal(s.militaryUnits.westUnit.active,100);s=npcStep(s,'b','attempt','acceptS');assert.equal(s.militaryUnits.westUnit.custody.active,100);assert.equal(s.militaryUnits.westUnit.active,0);assert.equal(s.actors.c.living.health.hp,100);assert.equal(view(s,'b','world').military.prisoners[0].count,100);
 const {unmakeMilitaryResidents,militaryPresentInScope}=await import('./military-native.mjs');const branch=structuredClone(s);branch.embodiedAscension=true;
 const geo=(kind,name)=>({kind,name,summary:name,links:[]}),fact=entityId=>({entityId,text:'Known geography',kind:'fact',discovery:'narrative'});
 const g=author(branch,{entities:{realm:geo('realm','Realm'),world:geo('world','World'),region:geo('region','Region')},facts:{'fact-realm':fact('realm'),'fact-world':fact('world'),'fact-region':fact('region')},worldScopes:{realm:{kind:'realm',fact:'fact-realm',resistance:0},world:{kind:'world',parent:'realm',fact:'fact-world',resistance:0},region:{kind:'region',parent:'world',fact:'fact-region',resistance:0,locations:['yard']}},biospheres:{region:{capacity:100,populations:{}}}});assert.equal(g.result.status,'committed',JSON.stringify(g.result));const struck=g.state;
 assert.equal(militaryPresentInScope(struck,'world'),true);const intact=structuredClone(struck);assert.deepEqual(unmakeMilitaryResidents(struck,'region',99,'yard'),[]);assert.deepEqual(struck,intact);
 assert.deepEqual(unmakeMilitaryResidents(struck,'region',100,'yard'),[{unit:'eastUnit',region:'region',deceased:100},{unit:'westUnit',region:'region',deceased:100,captives:true}]);assert.equal(struck.militaryUnits.eastUnit.dead,100);assert.equal(struck.militaryUnits.westUnit.dead,100);assert.equal(struck.militaryUnits.westUnit.custody.losses,100);assert.equal(struck.militaryUnits.westUnit.custody.active,0);assert.equal(struck.militaryUnits.westUnit.custody.wounded,0);assert.equal(militaryPresentInScope(struck,'world'),false);assert.deepEqual(struck.actors,intact.actors);assert.deepEqual(unmakeMilitaryResidents(struck,'region',100,'yard'),[]);validate(struck);assert.deepEqual(decode(JSON.stringify(struck),struck.campaignId),struck);
 const captured=turn(s,'b','attempt','capture');assert.equal(captured.result.status,'committed',JSON.stringify(captured.result));s=captured.state;
 assert.equal(s.militaryFronts.front.owner,'east');assert.equal(s.militaryFronts.front.occupations[0].from,'west');
 const historicalFact=captured.result.military.historicalFact;assert.ok(historicalFact);assert.equal(s.world.facts[historicalFact].entityId,'annals');assert.match(s.world.facts[historicalFact].text,/Border Town.*Western Guild.*Eastern Guild.*Old Compact 71/);assert.equal(calendarDate(s).era,'Old Compact');
 assert.ok(!s.actors.a.knowledge.includes(historicalFact));assert.ok(!s.actors.b.knowledge.includes(historicalFact));
 const publication=Object.entries(s.targets).find(([,t])=>t.context?.publicNotice&&t.context.successFacts.includes(historicalFact))[0];
 const read=act(s,'attempt',publication);assert.equal(read.result.success,true);s=read.state;assert.ok(s.actors.a.knowledge.includes(historicalFact));
 assert.equal(act(s,'attempt',publication).result.reason,'already-known');
 const succession=author(s,{calendarSuccessions:{common:{era:'New Compact',year:1,fact:historicalFact}}});assert.equal(succession.result.status,'committed',JSON.stringify(succession.result));assert.equal(succession.state.time,s.time);assert.equal(calendarDate(succession.state).era,'New Compact');assert.equal(calendarDate(succession.state,'common',s.time-1).era,'Old Compact');assert.deepEqual(succession.state.actors,s.actors);assert.deepEqual(succession.state.goods,s.goods);s=succession.state;
 s=npcStep(s,'b','attempt','requisition');assert.equal(s.goods.stocks.depot.rations,10);assert.equal(s.militaryUnits.eastUnit.supplies,110);
 s=npcStep(s,'b','attempt','careCaptives');assert.equal(s.militaryUnits.eastUnit.supplies,90);assert.equal(s.militaryUnits.westUnit.custody.supplies,20);s=step(s,'attempt','day');assert.equal(s.militaryUnits.westUnit.custody.supplies,10);assert.equal(s.militaryUnits.eastUnit.supplies,80);assert.equal(s.militaryUnits.westUnit.custody.active,100);
 s=npcStep(s,'b','propose-treaty','peace');s=npcStep(s,'c','ratify-treaty','ratifyPeace');assert.equal(s.militaryCampaigns.war.status,'ended');s=npcStep(s,'b','attempt','release');assert.equal(s.militaryUnits.westUnit.reserve,100);assert.equal(s.militaryUnits.westUnit.custody,undefined);s=npcStep(s,'b','attempt','demobilize');assert.equal(s.militaryUnits.eastUnit.reserve,100);assert.equal(s.militaryFronts.front.owner,'east');assert.equal(s.world.facts[historicalFact].revision,captured.result.revision);assert.match(s.world.facts[historicalFact].text,/Old Compact 71/);assert.ok(s.actors.a.knowledge.includes(historicalFact));assert.ok(!s.actors.c.knowledge.includes(historicalFact));validate(s);
});

test('civilian economy and linked military reserves conserve population across war and recovery',()=>{
 let s=setup();s.economy.balances.east=1000;s.goods={items:{food:{name:'Rations',kind:'food'},wood:{name:'Timber',kind:'material'}},stocks:{east:{food:200,wood:30}},recipes:{}};
 const order=(warfare)=>({location:'yard',progress:0,context:{actorId:'b',description:'Settlement order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const out=author(s,{entities:{town:entity('Town')},stocks:{town:{food:50}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'east',food:'food',population:1000,storage:500,productivity:10}},militaryCampaigns:{war:{name:'Border dispute',sides:['east','west']}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'east'}},militaryUnits:{guard:{org:'east',commander:'b',name:'Town guard',kind:'guardian',location:'yard',capacity:100,training:50,supplyItem:'food',sourceSettlement:'town'}},targets:{relief:order({kind:'relief',settlement:'town',org:'east',amount:50}),day:{location:'yard',progress:0,context:{actorId:'a',description:'A day passes',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:[],successFacts:[]}},declare:order({kind:'declare',org:'east'}),repatriate:order({kind:'repatriate',settlement:'town',org:'east',unit:'guard',count:100})}});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 assert.equal(s.civilianSettlements.town.resident,900);assert.equal(s.civilianSettlements.town.allocated,100);s=npcStep(s,'b','attempt','relief');assert.equal(s.goods.stocks.town.food,100);assert.equal(s.goods.stocks.east.food,150);s=step(s,'attempt','day');assert.equal(s.goods.stocks.town.food,100);
 s=npcStep(s,'b','declare-rivalry','rival');s=npcStep(s,'b','attempt','declare');s=npcStep(s,'b','propose-treaty','peace');s=npcStep(s,'c','ratify-treaty','ratifyPeace');s=npcStep(s,'b','attempt','repatriate');assert.equal(s.civilianSettlements.town.resident,1000);assert.equal(s.militaryUnits.guard.reserve,0);assert.equal(s.militaryUnits.guard.released,100);validate(s);
 const next=author(s,{militaryCampaigns:{later:{sides:['east','west'],name:'Later campaign'}},militaryFronts:{laterFront:{campaign:'later',location:'yard',terrain:'plain',owner:'east',supersedes:'front'}}});assert.equal(next.result.status,'committed',JSON.stringify(next.result));s=next.state;assert.equal(s.militaryFronts.laterFront.supersedes,'front');assert.equal(s.militaryFronts.front.owner,'east');assert.equal(view(s,'b','world').civilianSettlements[0].resident,1000);validate(s);
});

// A known proposal is not automatic consent, even when both choices are posted.
const disclosed=(intent)=>({intent,motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:1000,uses:1});
const relationship=(trust,respect,resentment,loyalty=0)=>({trust,respect,resentment,loyalty,affection:0,fear:0,dependence:0,compatibility:0});
test('independent leadership evaluates disclosed diplomacy and retains separate treaty settlement',()=>{
 let initial=joined();const registered=author(initial,{facts:{'fact-diplomatic-talks':{entityId:'west',text:'A diplomatic meeting is expected.',kind:'fact',discovery:'narrative'}},worldEventLaws:{talks:{name:'Diplomatic negotiations',location:'yard',fact:'fact-diplomatic-talks',duration:60,treaty:'accord'}}});assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));initial=registered.state;assert.equal(initial.worldEvents,undefined);
 const reveal=resolve(initial,{requestId:'talks-notice',campaignId:initial.campaignId,expectedRevision:initial.revision,rulesVersion:initial.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-diplomatic-talks']}},'gm');assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));initial=reveal.state;
 const offered=npcStep(initial,'b','propose-treaty','offer');
 assert.equal(offered.worldEvents.talks.status,'open');assert.equal(view(offered,'a','player').worldEvents[0].status,'open');assert.equal(view(offered,'c','world').worldEvents,undefined);
 for(const [hostile,expected] of [[false,'active'],[true,'rejected']]){
  let s=structuredClone(offered);const c=s.actors.c;c.agency.politicalStrategy=true;c.agency.relationships.b=hostile?relationship(-60,-20,50):relationship(40,20,0);
  s.targets.ratify.opportunity=disclosed('ratify-treaty');s.targets.refuse.opportunity=disclosed('reject-treaty');
  const unknown=structuredClone(s);unknown.actors.c.knowledge=[];
  assert.equal(resolve(unknown,req(unknown,'npc-turn','c','c'),'world').result.reason,'no-feasible-goal');
  validate(s);const q=req(s,'npc-turn','c','c'),o=resolve(s,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));
  assert.equal(o.state.politics.treaties.accord.status,expected);assert.equal(o.state.worldEvents.talks.status,'resolved');assert.equal(view(o.state,'a','player').worldEvents[0].decision,expected);assert.equal(o.result.worldEvents,undefined);assert.equal(o.state.time,s.time+3);assert.equal(o.state.actors.c.mana,s.actors.c.mana-1);
  assert.deepEqual(resolve(o.state,q,'world'),{state:o.state,result:o.result});
  assert.equal(act(o.state,'practice','training').result.status,hostile?'rejected':'committed');validate(o.state);
 }
});
test('a nominated successor independently accepts or explicitly declines without changing offices on refusal',()=>{
 let s=setup();s.organisations.east.members.c={role:'member',joinedAt:1,standing:0};
 const r=author(s,{targets:{peerNomination:target('east','nominate-successor',{incoming:'c',fallback:'member'}),peerAccept:{...target('east','accept-succession'),opportunity:disclosed('accept-succession')},peerDecline:{...target('east','reject-succession'),opportunity:disclosed('reject-succession')}}});assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 s=npcStep(r.state,'b','nominate-successor','peerNomination');assert.equal(act(s,'reject-succession','peerDecline').result.reason,'succession-unavailable');
 for(const willing of [true,false]){
  const n=structuredClone(s),c=n.actors.c;c.agency.politicalStrategy=true;c.agency.relationships.b=willing?relationship(40,20,0,20):relationship(-60,-20,50,-20);
  // The same autonomous choice must be respected when a GM-authored
  // pair replaces the open opportunity; explicit single goals are distinct.
  const paired=structuredClone(n);for(const [id,intent] of [['peerAccept','accept-succession'],['peerDecline','reject-succession']]){
   delete paired.targets[id].opportunity;
   paired.actors.c.agency.goals.push({id,targetId:id,intent,motive:'duty',priority:85,repeat:false,done:false});
  }
  const chosen=resolve(paired,req(paired,'npc-turn','c','c'),'world');
  assert.equal(chosen.result.status,'committed',JSON.stringify(chosen.result));assert.equal(chosen.result.political.kind,willing?'accept-succession':'reject-succession');validate(chosen.state);
  const q=req(n,'npc-turn','c','c'),out=resolve(n,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  assert.equal(out.result.political.kind,willing?'accept-succession':'reject-succession');assert.equal(out.state.organisations.east.members.c.role,willing?'leader':'member');assert.equal(out.state.organisations.east.members.b.role,willing?'member':'leader');assert.deepEqual(out.state.politics.nominations,{});
  assert.equal(out.state.time,n.time+3);assert.deepEqual(resolve(out.state,q,'world'),{state:out.state,result:out.result});validate(out.state);
 }
});

import {inspectCivic,inspectInstitutions,prepareGameplay,reconcileGameplay} from './gameplay.mjs';
test('shared civic orders follow the actual officeholder, transfer treasury funds and remain executable through the gameplay host',()=>{
 let s=joined(true);s.actors.a.knowledge.push('notice');s.economy.balances.east=100;
 s.goods={items:{food:{name:'Grain',kind:'food'}},recipes:{},stocks:{east:{food:100},west:{}}};
 const order=(kind,amount)=>({location:'yard',progress:0,context:{description:'Local '+kind,dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},militaryRoutine:true,warfare:{kind,settlement:'town',org:'east',amount}});
 const registered=author(s,{entities:{town:entity('Town')},accounts:['town'],stocks:{town:{food:400}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'east',food:'food',population:1000,storage:1000,productivity:10,governance:true,fiscal:{reserveCoins:20,levyPercent:25,dailyCap:20}}},targets:{fund:order('fund-settlement',30),levy:order('collect-levy',2)}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const snap=n=>({revision:'one',text:JSON.stringify(n)}),inspect=n=>inspectCivic(snap(n),n.campaignId,'player','a');
 assert.equal(inspect(s).options.length,0);assert.equal(act(s,'attempt','fund').result.reason,'civilian-capability');
 s=npcStep(s,'b','attempt','fund');assert.equal(s.economy.balances.town,30);assert.equal(s.economy.balances.east,70);
 s=npcStep(s,'b','nominate-successor','nominate');s=step(s,'accept-succession','accept');
 assert.equal(inspect(s).options.some(x=>x.targetId==='fund'),true);
 const q=req(s,'attempt','fund'),plan=prepareGameplay(snap(s),q,'player',{worldTurns:0});assert.equal(plan.kind,'write',JSON.stringify(plan));
 let n=decode(plan.after,s.campaignId);assert.equal(n.economy.balances.town,60);assert.equal(n.economy.balances.east,40);assert.equal(n.targets.fund.context.uses,1);
 const confirmed=reconcileGameplay({text:plan.after},q,'player');assert.equal(confirmed.action.windows.some(x=>x.kind==='civic-update'),true);
 assert.equal(prepareGameplay({revision:'two',text:plan.after},q,'player',{worldTurns:0}).kind,'result');
 assert.equal(turn(n,'b','attempt','fund').result.reason,'no-feasible-goal');
 n=step(n,'attempt','levy');assert.equal(n.economy.balances.town,58);assert.equal(n.economy.balances.east,42);assert.equal(n.civilianSettlements.town.governance.grievances,1);
 assert.equal(act(n,'attempt','levy').result.reason,'civilian-fiscal-capability');validate(n);
});

test('local institutional record discovers disclosed decisions and executes them through the existing gameplay transaction',()=>{
 let s=setup(true);
 const snapshot=n=>({revision:'record-'+n.revision,text:JSON.stringify(n)}),options=n=>inspectInstitutions(snapshot(n),n.campaignId,'player','a').institutionalOptions;
 assert.deepEqual(options(s),[]);
 const registered=author(s,{facts:{'fact-east-charter':{entityId:'east',kind:'fact',discovery:'narrative',text:'Eastern Guild charter and admissions.'}}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const r=resolve(s,{requestId:'learn-charter',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-east-charter']}},'gm');
 assert.equal(r.result.status,'committed');s=r.state;
 const before=snapshot(s),join=options(s).find(x=>x.targetId==='join');assert.equal(join.intent,'join');assert.equal(join.name,'Eastern Guild');assert.deepEqual(snapshot(s),before);
 assert.throws(()=>inspectInstitutions(before,s.campaignId,'other','a'),/unauthorized/);
 const j=req(s,join.intent,join.targetId),p=prepareGameplay(before,j,'player',{worldTurns:0});assert.equal(p.kind,'write');s=decode(p.after,s.campaignId);
 const joinedReceipt=reconcileGameplay(snapshot(s),j,'player');assert.ok(joinedReceipt.action.windows.some(x=>x.kind==='institution-update'));
 assert.equal(options(s).some(x=>x.targetId==='offer'),false);
 s=npcStep(s,'b','nominate-successor','nominate');const accept=options(s).find(x=>x.targetId==='accept');assert.equal(accept.intent,'accept-succession');assert.equal(accept.outgoing,'b');
 const q=req(s,accept.intent,accept.targetId),plan=prepareGameplay(snapshot(s),q,'player',{worldTurns:0});assert.equal(plan.kind,'write');s=decode(plan.after,s.campaignId);
 assert.equal(s.organisations.east.members.a.role,'leader');assert.equal(options(s).some(x=>x.targetId==='accept'),false);
 assert.ok(reconcileGameplay(snapshot(s),q,'player').action.windows.some(x=>x.kind==='political-update'));
 assert.equal(prepareGameplay(snapshot(s),q,'player',{worldTurns:0}).kind,'result');validate(s);
});

test('constructed settlement facilities improve real food production, suffer civilian pressure and recover through paid institutional maintenance',()=>{
 let s=setup();s.actors.b.attribute=100;
 const material={grade:4,rarity:'common',purity:100,condition:100,origin:'Local quarry',form:'blocks',properties:{hardness:100,irrigation:100},traits:[]};
 const work=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:5,dc:1,uses:5,institution:{id:'east',wage:0},...extra},affiliation:{id:'east',roles:['leader'],standing:0}});
 // Establish the opening institutional supply in the fixture, not as an
 // illegal grant to an existing institution through GM registration.
 s.goods={items:{food:{name:'Grain',kind:'food'},stone:{name:'Masonry',kind:'material',material},hammer:{name:'Hammer',kind:'tool'},scrap:{name:'Waste',kind:'material'},aqueduct:{name:'Aqueduct',kind:'infrastructure'}},recipes:{},stocks:{east:{stone:4,hammer:1}}};
 const out=author(s,{entities:{town:entity('Town')},accounts:['b'],stocks:{town:{food:100},b:{}},professions:{builder:{skills:['masonry'],qualifications:[],levels:[{cp:0,title:'Builder'}]}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'east',food:'food',population:1000,storage:1000,productivity:10}},militaryCampaigns:{war:{name:'Border dispute',sides:['east','west']}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'east'}},recipes:{waterworks:{inputs:{stone:2},tools:{hammer:1},outputs:{aqueduct:1},failure:{scrap:1},creation:{profession:'builder',skills:['masonry'],challenge:30,properties:{hardness:['stone'],irrigation:['stone']},facility:{access:'private',durability:{property:'hardness',divisor:1,wear:1},production:{property:'irrigation',divisor:2}}}}},targets:{constructWaterworks:work('craft',{recipe:'waterworks'}),day:{location:'yard',progress:0,context:{actorId:'a',description:'A day passes',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:[],successFacts:[]}},dayAfterRepair:{location:'yard',progress:0,context:{actorId:'a',description:'A further day passes',dc:1,cost:0,seconds:86400,uses:1,requiresKnowledge:[],successFacts:[]}}}});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;s.actors.b.career={builder:{cp:0,skills:['masonry'],qualifications:[],reputation:0,mastery:{masonry:95}}};
 assert.equal(dailyCivilian(s.civilianSettlements.town,s).production,100);
 const built=turn(s,'b','craft','constructWaterworks');assert.equal(built.result.status,'committed',JSON.stringify(built.result));assert.equal(built.result.success,true);s=built.state;
 const x=built.result.inventory.creation,item=x.item,bonus=Math.floor(x.properties.irrigation/2);
 assert.ok(bonus>0);assert.equal(view(s,'b','world').civilianSettlements[0].facilityProductionBonus,bonus);assert.equal(s.goods.stocks.east.stone,2);
 s=step(s,'attempt','day');assert.equal(s.goods.stocks.town.food,100+bonus);
 // Exercise the actual existing pressure owner rather than inventing a
 // second damage model or faking the result of a military battle.
 const pressure=civilianPressure(s,'front',50);assert.equal(pressure.infrastructureLoss,50);assert.equal(pressure.facilityDamage[0].item,item);assert.equal(pressure.facilityDamage[0].wear,Math.ceil(x.properties.hardness/2));validate(s);
 const damaged=view(s,'b','world').civilianSettlements[0];assert.ok(damaged.facilityProductionBonus<bonus);assert.ok(damaged.production<100+bonus);
 const r=author(s,{targets:{maintainWaterworks:work('repair',{item,repair:{profession:'builder',skill:'masonry',minimumMastery:10,challenge:30,material:'stone',quantity:1,restore:100,tool:'hammer'}})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 const fixed=turn(s,'b','repair','maintainWaterworks');assert.equal(fixed.result.success,true);s=fixed.state;
 const restored=view(s,'b','world').civilianSettlements[0];assert.equal(restored.facilityProductionBonus,bonus);assert.ok(restored.production>damaged.production);assert.equal(s.goods.stocks.east.stone,1);assert.equal(s.goods.items[item].creationRecord.grade,x.grade);
 const stock=s.goods.stocks.town.food;s=step(s,'attempt','dayAfterRepair');assert.equal(s.goods.stocks.town.food,Math.max(0,stock+restored.production-restored.need));assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('damaged habitat cuts actual settlement food output, causing chronological shortages until paid-world restoration can restore capacity',async()=>{
 const {collapseHabitat,restoreHabitat}=await import('./world-scope.mjs');
 let s=setup();s.goods={items:{food:{name:'Rations',kind:'food'}},stocks:{},recipes:{}};
 const geo=(kind,name)=>({kind,name,summary:name,links:[]}),fact=entityId=>({entityId,text:'Known local geography',kind:'fact',discovery:'narrative'});
 const wait=seconds=>({location:'yard',progress:0,context:{actorId:'a',description:'Observe elapsed days',dc:1,cost:0,seconds,uses:1,requiresKnowledge:[],successFacts:[]}});
 const r=author(s,{entities:{town:entity('Town'),realm:geo('realm','Realm'),world:geo('world','World'),region:geo('region','Region')},facts:{'fact-realm':fact('realm'),'fact-world':fact('world'),'fact-region':fact('region')},worldScopes:{realm:{kind:'realm',fact:'fact-realm',resistance:0},world:{kind:'world',parent:'realm',fact:'fact-world',resistance:0},region:{kind:'region',parent:'world',fact:'fact-region',resistance:0,locations:['yard']}},biospheres:{region:{capacity:100,populations:{}}},stocks:{town:{food:150}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'east',food:'food',population:1000,storage:500,productivity:10}},targets:{long:wait(3*86400),later:wait(86400)}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 assert.equal(dailyCivilian(s.civilianSettlements.town,s).production,100);
 // Exercise the authoritative collapse/repair helpers used by successful
 // Genesis. A separate native regression covers the paid casting itself.
 collapseHabitat(s.biospheres.region);validate(s);
 assert.equal(dailyCivilian(s.civilianSettlements.town,s).production,0);
 const before=s.civilianSettlements.town.shortageDays,q=req(s,'attempt','long'),out=resolve(s,q,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 assert.equal(s.goods.stocks.town.food,undefined);assert.equal(s.civilianSettlements.town.shortageDays,before+2);
 assert.equal(s.civilianSettlements.town.infrastructure,100);assert.equal(s.civilianSettlements.town.resident,1000);assert.deepEqual(resolve(s,q,'player'),out);validate(s);
 restoreHabitat(s.biospheres.region,50);assert.equal(dailyCivilian(s.civilianSettlements.town,s).production,50);
 restoreHabitat(s.biospheres.region,50);assert.equal(dailyCivilian(s.civilianSettlements.town,s).production,100);
 s=step(s,'attempt','later');assert.equal(s.civilianSettlements.town.shortageDays,before+2);assert.equal(s.civilianSettlements.town.resident,1000);validate(s);
});


test('lethal Genesis contact affects only actually resident anonymous civilians and conserves displaced and allocated people',async()=>{
 const {unmakeCivilianResidents,civilianPressureAt}=await import('./civilian-economy.mjs');
 let s=setup();s.embodiedAscension=true;s.goods={items:{food:{name:'Rations',kind:'food'}},recipes:{},stocks:{}};
 const geo=(kind,name)=>({kind,name,summary:name,links:[]}),fact=entityId=>({entityId,text:'Known geography',kind:'fact',discovery:'narrative'});
 const r=author(s,{entities:{town:entity('Town'),realm:geo('realm','Realm'),world:geo('world','World'),region:geo('region','Region')},facts:{'fact-realm':fact('realm'),'fact-world':fact('world'),'fact-region':fact('region')},worldScopes:{realm:{kind:'realm',fact:'fact-realm',resistance:0},world:{kind:'world',parent:'realm',fact:'fact-world',resistance:0},region:{kind:'region',parent:'world',fact:'fact-region',resistance:0,locations:['yard']}},biospheres:{region:{capacity:100,populations:{}}},stocks:{town:{food:150}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'east',food:'food',population:1000,storage:500,productivity:10}},militaryUnits:{guard:{org:'east',commander:'b',name:'Town guard',kind:'guardian',location:'yard',capacity:100,training:50,supplyItem:'food',sourceSettlement:'town'}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 const pressure=civilianPressureAt(s,'yard',50);assert.equal(pressure.displaced,225);validate(s);
 const intact=structuredClone(s);assert.deepEqual(unmakeCivilianResidents(s,'region',99,'yard'),[]);assert.deepEqual(s,intact);
 const report=unmakeCivilianResidents(s,'region',100,'yard');assert.deepEqual(report,[{settlement:'town',region:'region',deceased:675}]);
 const c=s.civilianSettlements.town;assert.equal(c.resident,0);assert.equal(c.displaced,225);assert.equal(c.allocated,100);assert.equal(c.deceased,675);assert.equal(c.population,1000);assert.deepEqual(s.militaryUnits,intact.militaryUnits);assert.deepEqual(s.goods.stocks,intact.goods.stocks);assert.deepEqual(s.actors,intact.actors);assert.equal(dailyCivilian(c,s).production,0);assert.equal(dailyCivilian(c,s).need,23);assert.equal(view(s,'a','player').civilianSettlements[0].deceased,675);
 assert.deepEqual(unmakeCivilianResidents(s,'region',100,'yard'),[]);validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 const forged=structuredClone(s);forged.civilianSettlements.town.deceased++;assert.throws(()=>validate(forged),/invalid civilian settlement/);
});


test('earned institutional recognition is issued by an independent authority and gates subsequent negotiated access',()=>{
 let s=joined();
 s=npcStep(s,'b','set-objective','objective');
 const reg=author(s,{facts:{'fact-west-recognition':{entityId:'west',text:'Western Guild may recognise completed research and demonstrated standing.',kind:'fact',discovery:'narrative'}},targets:{study:{location:'yard',progress:0,affiliation:{id:'east',roles:['leader'],objective:'research',progress:2,standing:10}},petition:target('east','petition-recognition',{recognition:'research-honour',issuer:'west',objective:'research',minimumStanding:10,title:'Recognised Research Partner',knowledge:'fact-west-recognition'}),qualifiedOffer:target('east','propose-treaty',{other:'west',treaty:'qualified-accord',type:'trade',terms:'Negotiated access for recognised partners',requiresRecognition:'research-honour'}),publish:target('west','publish-prestige',{category:'guild',knowledge:'fact-west-recognition'})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const reveal=resolve(s,{requestId:'recognition-law',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-west-recognition']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 assert.equal(turn(s,'b','petition-recognition','petition').result.reason,'no-feasible-goal');
 assert.equal(turn(s,'b','propose-treaty','qualifiedOffer').result.reason,'no-feasible-goal');
 s=npcStep(s,'b','practice','study');
 assert.equal(s.organisations.east.objectives.research.progress,2);assert.equal(s.organisations.east.members.b.standing,10);
 s=npcStep(s,'b','petition-recognition','petition');
 const key='research-honour',x=()=>s.politics.recognitions[key];
 assert.equal(x().status,'pending');assert.equal(x().fact,null);
 const grant=Object.keys(s.targets).find(k=>s.targets[k].political?.recognition===key&&s.targets[k].political.kind==='grant-recognition');
 assert.ok(grant);assert.equal(turn(s,'b','grant-recognition',grant).result.reason,'no-feasible-goal');
 assert.equal(turn(s,'b','propose-treaty','qualifiedOffer').result.reason,'no-feasible-goal');
 const contextual=req(s,'grant-recognition',grant,'c'),gmGrant=resolve(s,contextual,'gm');assert.equal(gmGrant.result.political.status,'granted');assert.deepEqual(resolve(gmGrant.state,contextual,'gm'),gmGrant);validate(gmGrant.state);
 assert.equal(resolve(s,contextual,'player').result.reason,'unauthorized');assert.equal(resolve(s,req(s,'grant-recognition',grant,'b'),'gm').result.reason,'organisation-authority');
 const refuse=Object.keys(s.targets).find(k=>s.targets[k].political?.recognition===key&&s.targets[k].political.kind==='refuse-recognition');assert.equal(resolve(s,req(s,'refuse-recognition',refuse,'c'),'gm').result.political.status,'refused');
 s.actors.c.agency.politicalStrategy=true;s.actors.c.agency.goals=[];s.actors.c.agency.routine.nextAt=s.time;
 const q=req(s,'npc-turn','c','c'),out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.political.kind,'grant-recognition');s=out.state;validate(s);assert.deepEqual(resolve(s,q,'world'),out);
 assert.equal(x().status,'granted');assert.ok(s.actors.b.knowledge.includes(x().fact));assert.ok(s.actors.c.knowledge.includes(x().fact));
 assert.equal(view(s,'a','player').recognitions[0].title,'Recognised Research Partner');
 const revoke=Object.keys(s.targets).find(k=>s.targets[k].political?.recognition===key&&s.targets[k].political.kind==='revoke-recognition');
 const rules=resolve(s,{requestId:'publisher-rules',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'c',facts:['fact-west-recognition']}},'gm');assert.equal(rules.result.status,'committed');s=rules.state;
 assert.equal(view(s,'a','player').institutionalPrestige,undefined);
 s=npcStep(s,'c','publish-prestige','publish');
 const edition=Object.keys(s.politics.prestigeEditions)[0];assert.equal(view(s,'a','player').institutionalPrestige,undefined);
 s=step(s,'attempt',edition+'-read');
 assert.equal(view(s,'a','player').institutionalPrestige[0].entries[0].rank,1);assert.equal(view(s,'a','player').institutionalPrestige[0].entries[0].institution,'east');
 assert.equal(turn(s,'c','publish-prestige','publish').result.reason,'no-feasible-goal');
 let revoked=npcStep(s,'c','revoke-recognition',revoke);assert.equal(revoked.politics.recognitions[key].status,'revoked');assert.equal(turn(revoked,'b','propose-treaty','qualifiedOffer').result.reason,'no-feasible-goal');
 assert.equal(view(revoked,'a','player').institutionalPrestige[0].entries.length,1);
 revoked=npcStep(revoked,'c','publish-prestige','publish');
 const second=Object.keys(revoked.politics.prestigeEditions).find(k=>k!==edition);
 assert.equal(view(revoked,'a','player').institutionalPrestige[0].id,edition);
 revoked=step(revoked,'attempt',second+'-read');assert.deepEqual(view(revoked,'a','player').institutionalPrestige[0].entries,[]);assert.deepEqual(decode(JSON.stringify(revoked),revoked.campaignId),revoked);
 s=npcStep(s,'b','propose-treaty','qualifiedOffer');assert.equal(s.politics.treaties['qualified-accord'].status,'offered');assert.equal(s.politics.recognitions[key].status,'granted');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


for(const copper of [false,true])test('public institutional competition requires voluntary entry and actual completed objectives; winner receives one treasury prize'+(copper?' (funded copper escrow)':''),()=>{
 let s=joined();if(copper)s.economy.currencyUnit='copper';
 const reg=author(s,{entities:{crown:{kind:'kingdom',name:'Local Crown',summary:'Public commission authority',links:[]}},actors:{regent:npc('Crown Regent')},accounts:['crown'],organisations:{crown:institution('regent')},facts:{'fact-crown-contest':{entityId:'crown',text:'Public research competition terms.',kind:'fact',discovery:'narrative'}},targets:{westObjective:target('west','set-objective',{objective:'research',description:'Complete research',required:2})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;s.economy.balances.crown=20;
 s=npcStep(s,'b','set-objective','objective');s=npcStep(s,'c','set-objective','westObjective');
 const setup=author(s,{targets:{openContest:target('crown','open-institutional-contract',{contract:'research-prize',type:'competition',title:'Royal research prize',reward:5,opensAt:s.time+30,closesAt:s.time+1000,knowledge:'fact-crown-contest',entries:{east:{objective:'research'},west:{objective:'research'}}}),eastWork:{location:'yard',progress:0,affiliation:{id:'east',roles:['leader'],objective:'research',progress:2}},westWork:{location:'yard',progress:0,affiliation:{id:'west',roles:['leader'],objective:'research',progress:2}},waitContest:{location:'yard',progress:0,context:{actorId:'a',description:'Wait for the announced competition opening',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[],successFacts:[]}}}});
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result));s=setup.state;
 for(const a of ['a','b','c','regent']){const r=resolve(s,{requestId:'contest-notice-'+a,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:a,facts:['fact-crown-contest']}},'gm');assert.equal(r.result.status,'committed');s=r.state;}
 s=npcStep(s,'regent','open-institutional-contract','openContest');
 assert.equal(s.economy.balances.crown,copper?15:20);if(copper){assert.equal(s.politics.contracts['research-prize'].escrow,5);assert.equal(view(s,'regent','world').institutionalContracts[0].projectFunds,5);assert.equal(view(s,'a','player').institutionalContracts[0].projectFunds,undefined);}
 const key='research-prize',control=(org,kind)=>Object.keys(s.targets).find(k=>s.targets[k].political?.contract===key&&s.targets[k].political.org===org&&s.targets[k].political.kind===kind);
 assert.equal(view(s,'a','player').institutionalContracts[0].status,'scheduled');
 const eastEnter=control('east','enter-institutional-contract'),westEnter=control('west','enter-institutional-contract'),claim=control('east','claim-institutional-contract');
 assert.equal(turn(s,'b','claim-institutional-contract',claim).result.reason,'no-feasible-goal');
 s=npcStep(s,'b','enter-institutional-contract',eastEnter);s=npcStep(s,'c','enter-institutional-contract',westEnter);
 const early=turn(s,'b','practice','eastWork');assert.equal(early.result.reason,'no-feasible-goal');assert.equal(s.organisations.east.objectives.research.progress,0);
 s=step(s,'attempt','waitContest');assert.equal(view(s,'a','player').institutionalContracts[0].status,'open');
 let late=structuredClone(s);const lateSetup=author(late,{targets:{waitClose:{location:'yard',progress:0,context:{actorId:'a',description:'Wait until just before closing',dc:1,cost:0,seconds:late.politics.contracts[key].closesAt-late.time-1,uses:1,requiresKnowledge:[],successFacts:[]}}}});assert.equal(lateSetup.result.status,'committed',JSON.stringify(lateSetup.result));late=step(lateSetup.state,'attempt','waitClose');assert.equal(turn(late,'b','practice','eastWork').result.reason,'no-feasible-goal');assert.equal(late.organisations.east.objectives.research.progress,0);
 if(copper){const timeout=author(late,{targets:{expireContest:{location:'yard',progress:0,context:{actorId:'a',description:'Wait until the contest expires',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]}}}});assert.equal(timeout.result.status,'committed');late=step(timeout.state,'attempt','expireContest');assert.equal(late.politics.contracts[key].escrow,0);assert.equal(late.economy.balances.crown,20);validate(late);}
 s=npcStep(s,'b','practice','eastWork');assert.equal(s.politics.contracts[key].finish.institution,'east');validate(s);
 s=npcStep(s,'c','practice','westWork');assert.equal(s.politics.contracts[key].finish.institution,'east');
 const entries=view(s,'a','player').institutionalContracts[0].entries;assert.equal(entries.find(x=>x.institution==='east').progress,2);assert.equal(Object.hasOwn(entries.find(x=>x.institution==='west'),'progress'),false);
 assert.equal(turn(s,'c','claim-institutional-contract',control('west','claim-institutional-contract')).result.reason,'no-feasible-goal');
 const prior=s.economy.balances.east;
 const paid=turn(s,'b','claim-institutional-contract',claim);assert.equal(paid.result.status,'committed',JSON.stringify(paid.result));s=paid.state;validate(s);
 assert.equal(s.economy.balances.crown,15);if(copper)assert.equal(s.politics.contracts[key].escrow,0);assert.equal(s.economy.balances.east,prior+5);assert.equal(view(s,'a','player').institutionalContracts[0].status,'paid');assert.equal(turn(s,'b','claim-institutional-contract',claim).result.reason,'no-feasible-goal');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


// The entire officeholder journey uses real existing transactions. Initial
// assets are small and finite; no resources are granted during play.
test('G03 officeholder funds a settlement, commands a finite guard, negotiates peace and rules on an independently investigated case',async()=>{
 let s=setup(true);
 s.economy.balances.east=40;s.economy.balances.west=12;s.economy.balances.c=12;
 // Entry membership must remain unprivileged. Succession transfers the
 // treasury and command office; the outgoing master retains a separate
 // investigator role without treasury or appointment authority.
 s.organisations.east.roles.leader.permissions.push('command');
 s.organisations.east.roles.investigator={title:'Investigator',rank:1,permissions:['command']};
 s.targets.nominate.political.fallback='investigator';
 s.goods={items:{food:{name:'Grain',kind:'food'},token:{name:'Restricted cargo',kind:'material'}},recipes:{},stocks:{east:{food:16,token:1},west:{},a:{},b:{},c:{}}};
 const order=(warfare,shared=false)=>({location:'yard',progress:0,context:{...(shared?{}:{actorId:'a'}),description:'Local '+warfare.kind,dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},...(shared?{militaryRoutine:true}:{}),warfare});
 const procedure=description=>({location:'yard',progress:0,context:{sharedJustice:true,description,dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-local-law'],successFacts:[]}});
 const out=author(s,{entities:{town:entity('Border town')},accounts:['town'],stocks:{town:{food:400}},facts:{'fact-local-law':{entityId:'east',kind:'fact',discovery:'narrative',text:'Restricted cargo purchases carry a four-coin fine after independent investigation and judgment.'},'fact-audit':{entityId:'east',kind:'fact',discovery:'narrative',text:'The restricted cargo register may warrant investigation.'}},civilianSettlements:{town:{name:'Border town',location:'yard',founder:'east',food:'food',population:1000,storage:1000,productivity:10,governance:true,fiscal:{reserveCoins:20,levyPercent:25,dailyCap:20}}},militaryCampaigns:{war:{name:'Border dispute',sides:['east','west']}},militaryUnits:{guard:{org:'east',commander:'a',name:'Town guard',kind:'guardian',location:'yard',capacity:6,training:50,supplyItem:'food'}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'east'}},targets:{fund:order({kind:'fund-settlement',settlement:'town',org:'east',amount:30},true),levy:order({kind:'collect-levy',settlement:'town',org:'east',amount:2},true),declare:order({kind:'declare',campaign:'war',org:'east'}),muster:order({kind:'muster',campaign:'war',unit:'guard',count:4,coins:4}),supply:order({kind:'resupply',campaign:'war',unit:'guard',amount:8}),cargo:{location:'yard',progress:0,goods:{kind:'buy',cost:0,seconds:5,dc:0,uses:1,item:'token',quantity:1,vendor:'east',price:3}},audit:procedure('Investigate the cargo register'),judgment:procedure('Review the independent evidence'),pay:procedure('Settle the assessed fine')},justiceLaws:{law:{jurisdiction:'east',location:'yard',fact:'fact-local-law',fine:4}},justiceActions:{cargo:{law:'law',kind:'offense',lead:'fact-audit'},audit:{law:'law',kind:'investigate'},judgment:{law:'law',kind:'adjudicate'},pay:{law:'law',kind:'pay'}}});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 for(const [actorId,facts] of [['a',['fact-local-law']],['b',['fact-local-law','fact-audit']],['c',['fact-local-law']]]){
  const r=resolve(s,{requestId:'law-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}},'gm');
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 }
 s=step(s,'join','join');
 const snap=()=>({revision:String(s.revision),text:JSON.stringify(s)}),inspect=()=>inspectCivic(snap(),s.campaignId,'player','a');
 assert.equal(view(s,'a','player').institutionalTreasuries,undefined);assert.equal(inspect().options.some(x=>x.targetId==='fund'),false);assert.equal(inspect().militaryOptions.some(x=>x.targetId==='muster'),false);
 s=npcStep(s,'b','nominate-successor','nominate');
 const player=async(intent,targetId,inputs)=>{const request={...req(s,intent,targetId),...(inputs?{inputs}:{})},before=snap(),plan=prepareGameplay(before,request,'player',{worldTurns:0});assert.equal(plan.kind,'write',JSON.stringify(plan));s=decode(plan.after,s.campaignId);const receipt=reconcileGameplay(snap(),request,'player');assert.equal(receipt.success,true);assert.equal(prepareGameplay(snap(),request,'player',{worldTurns:5}).kind,'result');return receipt;};
 await player('accept-succession','accept');assert.equal(view(s,'a','player').institutionalTreasuries[0].coins,40);assert.equal(view(s,'b','world').institutionalTreasuries,undefined);
 assert.ok(inspect().options.some(x=>x.targetId==='fund'));await player('attempt','fund');assert.equal(s.economy.balances.east,10);assert.equal(s.economy.balances.town,30);
 await player('attempt','levy');assert.equal(s.economy.balances.east,12);assert.equal(s.economy.balances.town,28);assert.equal(s.civilianSettlements.town.governance.grievances,1);
 await player('declare-rivalry','rival');assert.ok(inspect().militaryOptions.some(x=>x.targetId==='declare'));await player('attempt','declare');
 const muster=await player('attempt','muster');assert.equal(s.economy.balances.east,8);assert.equal(s.militaryUnits.guard.active,4);assert.equal(s.militaryUnits.guard.reserve,2);
 assert.ok(muster.action.windows.some(x=>x.kind==='military-update'&&x.rows.some(y=>y.label==='Treasury spent'&&y.value===4)));
 await player('attempt','supply');assert.equal(s.goods.stocks.east.food,8);assert.equal(s.militaryUnits.guard.supplies,8);
 assert.ok(!inspect().militaryOptions.some(x=>x.targetId==='muster'));
 await player('propose-treaty','peace');assert.equal(s.militaryCampaigns.war.status,'active');
 s=npcStep(s,'c','ratify-treaty','ratifyPeace');assert.equal(s.militaryCampaigns.war.status,'ended');
 s=npcStep(s,'c','buy','cargo');assert.equal(s.justiceCases.cargo.status,'uninvestigated');assert.equal(view(s,'a','player').justiceCases,undefined);assert.equal(inspect().judicialOptions.some(x=>x.targetId==='judgment'),false);
 // The inspector knows the lead and can choose the existing shared
 // investigation. The judge cannot replace the independent investigator.
 s.actors.b.agency.goals=[];s.actors.b.agency.routine.nextAt=s.time;
 const investigation=resolve(s,req(s,'npc-turn','b','b'),'world');assert.equal(investigation.result.status,'committed',JSON.stringify(investigation.result));s=investigation.state;assert.equal(s.justiceCases.cargo.investigator,'b');
 const option=inspect().judicialOptions.find(x=>x.targetId==='judgment');assert.ok(option);
 const verdict=await player(option.intent,option.targetId,option.inputs);assert.equal(s.justiceCases.cargo.judge,'a');assert.equal(s.justiceCases.cargo.status,'assessed');assert.equal(s.economy.balances.c,9);
 assert.ok(verdict.action.windows.some(x=>x.kind==='justice'&&x.rows.some(y=>y.label==='Fine'&&y.value===4)));
 s.actors.c.agency.goals=[];s.actors.c.agency.routine.nextAt=s.time;
 const payRequest=req(s,'npc-turn','c','c'),paid=resolve(s,payRequest,'world');assert.equal(paid.result.status,'committed',JSON.stringify(paid.result));s=paid.state;assert.equal(s.justiceCases.cargo.status,'paid');assert.equal(s.economy.balances.c,5);assert.equal(s.economy.balances.east,15);
 assert.equal(s.economy.balances.town,28);assert.equal(s.actors.a.living.health.hp,100);assert.ok(!inspect().judicialOptions.some(x=>x.targetId==='judgment'));validate(s);
 assert.deepEqual(resolve(s,payRequest,'world'),paid);
});

test('GM contextual treaty responses require the other institution and actual open terms',()=>{
 const s=npcStep(setup(),'b','propose-treaty','offer');s.actors.c.agency.personality.caution=100;s.actors.c.agency.personality.diligence=0;
 const ratify=req(s,'ratify-treaty','ratify','c');
 assert.equal(resolve(s,ratify,'player').result.reason,'unauthorized');assert.equal(resolve(s,ratify,'world').result.reason,'npc-autonomous');
 assert.equal(resolve(s,req(s,'ratify-treaty','ratify','b'),'gm').result.reason,'organisation-authority');
 const accepted=resolve(s,ratify,'gm');assert.equal(accepted.state.politics.treaties.accord.status,'active');validate(accepted.state);assert.deepEqual(resolve(accepted.state,ratify,'gm'),accepted);
 const rejected=resolve(s,req(s,'reject-treaty','refuse','c'),'gm');assert.equal(rejected.state.politics.treaties.accord.status,'rejected');
 assert.equal(resolve(rejected.state,req(rejected.state,'ratify-treaty','ratify','c'),'gm').result.reason,'treaty-unavailable');
});

test('coalition members separately enter, assemble and make bilateral peace without forcing all sides to cease',()=>{
 let s=setup();s.economy.balances.east=2000;s.economy.balances.west=2000;s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:500},west:{rations:500}}};
 const order=(actorId,warfare)=>({location:'yard',progress:0,context:{actorId,description:'Coalition order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const unit=(org,commander)=>({org,commander,name:org,kind:'infantry',location:'yard',capacity:100,training:80,supplyItem:'rations'});
 const extra=author(s,{entities:{north:entity('Northern Guild')},actors:{d:npc('Northern Master')},organisations:{north:institution('d')},accounts:['north'],stocks:{north:{rations:300}},militaryCampaigns:{war:{name:'Coalition war',sides:['east','north','west'],coalitions:[['east','north'],['west']]}},militaryUnits:{eastUnit:unit('east','b'),northUnit:unit('north','d'),westUnit:unit('west','c')},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'west'}},targets:{declare:order('b',{kind:'declare',org:'east'}),joinWar:order('d',{kind:'declare',org:'north'}),allianceOffer:target('east','propose-treaty',{other:'north',treaty:'northAccord',type:'alliance',terms:'Independent coalition support'}),allianceAccept:target('north','ratify-treaty',{treaty:'northAccord'}),northRival:target('north','declare-rivalry',{other:'west'}),northPeace:target('north','propose-treaty',{other:'west',treaty:'northTruce',type:'truce',terms:'Separate peace'}),northAccept:target('west','ratify-treaty',{treaty:'northTruce'}),musterE:order('b',{kind:'muster',unit:'eastUnit',count:100,coins:100}),musterN:order('d',{kind:'muster',unit:'northUnit',count:100,coins:100}),musterW:order('c',{kind:'muster',unit:'westUnit',count:100,coins:100}),supplyE:order('b',{kind:'resupply',unit:'eastUnit',amount:200}),supplyN:order('d',{kind:'resupply',unit:'northUnit',amount:200}),supplyW:order('c',{kind:'resupply',unit:'westUnit',amount:200}),assembleN:order('d',{kind:'assemble',unit:'northUnit',front:'front'}),battle:order('b',{kind:'battle',unit:'eastUnit',front:'front'})}});
 assert.equal(extra.result.status,'committed',JSON.stringify(extra.result));s=extra.state;s.economy.balances.north=1000;
 s=npcStep(s,'b','declare-rivalry','rival');s=npcStep(s,'b','attempt','declare');
 assert.equal(turn(s,'d','attempt','joinWar').result.reason,'no-feasible-goal');
 s=npcStep(s,'b','propose-treaty','allianceOffer');s=npcStep(s,'d','ratify-treaty','allianceAccept');s=npcStep(s,'d','declare-rivalry','northRival');
 assert.deepEqual(s.militaryCampaigns.war.joined,[]);s=npcStep(s,'d','attempt','joinWar');assert.deepEqual(s.militaryCampaigns.war.joined,['north']);
 for(const [a,m,p] of [['b','musterE','supplyE'],['d','musterN','supplyN'],['c','musterW','supplyW']]){s=npcStep(s,a,'attempt',m);s=npcStep(s,a,'attempt',p);}
 s=npcStep(s,'d','attempt','assembleN');const fought=turn(s,'b','attempt','battle');assert.equal(fought.result.status,'committed',JSON.stringify(fought.result));s=fought.state;assert.deepEqual(fought.result.military.attackers.map(x=>x.unit),['eastUnit','northUnit']);
 s=npcStep(s,'b','propose-treaty','peace');s=npcStep(s,'c','ratify-treaty','ratifyPeace');assert.equal(s.militaryCampaigns.war.status,'active');
 s=npcStep(s,'d','propose-treaty','northPeace');s=npcStep(s,'c','ratify-treaty','northAccept');assert.equal(s.militaryCampaigns.war.status,'ended');validate(s);
});

test('independent commissioned arcanist earns a real battlefield service payment without joining the army',async()=>{
 const {candidateArcaneLaw,arcaneView}=await import('./arcane.mjs');
 let s=setup();s.economy.balances.east=500;s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:200}}};
 const order=warfare=>({location:'yard',progress:0,context:{actorId:'b',description:'Military order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const reg=author(s,{entities:{specialists:entity('Independent Arcanists')},actors:{d:{...npc('Independent Arcanist'),attribute:100}},accounts:['specialists'],organisations:{specialists:institution('d')},facts:{'fact-east-service':{entityId:'east',text:'Commission one real supernatural formation contribution.',kind:'fact',discovery:'narrative'}},arcaneLaws:{ac:candidateArcaneLaw()},arcaneSpells:{flame:{law:'ac',name:'Flame Lance',components:['flame','lance'],seconds:2}},arcaneEnroll:{d:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}},militaryCampaigns:{war:{name:'Defensive commission',sides:['east','west']}},militaryUnits:{eastUnit:{org:'east',commander:'b',name:'East Guard',kind:'mixed',location:'yard',capacity:100,training:50,supplyItem:'rations'}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'east'}},targets:{serviceObjective:target('specialists','set-objective',{objective:'service',description:'Deliver native protection or support',required:1}),declare:order({kind:'declare',org:'east'}),muster:order({kind:'muster',unit:'eastUnit',count:100,coins:100}),supply:order({kind:'resupply',unit:'eastUnit',amount:100})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 for(const actorId of ['b','d']){const r=resolve(s,{requestId:'service-notice-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:['fact-east-service']}},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;}
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=npcStep(s,'d','cultivate-arcane','train');};
 const fill=()=>{let count=0;while(s.actors.d.mana<arcaneView(s,'d').arcane.capacity){assert.ok(++count<100);train('circulate',{effort:100});}};
 train('ignite');for(const subject of ['flame','lance'])train('study-principle',{subject,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});fill();
 s=npcStep(s,'d','set-objective','serviceObjective');s=npcStep(s,'b','declare-rivalry','rival');s=npcStep(s,'b','attempt','declare');s=npcStep(s,'b','attempt','muster');s=npcStep(s,'b','attempt','supply');
 const reg2=author(s,{targets:{openService:target('east','open-institutional-contract',{contract:'native-service',type:'commission',title:'Independent formation support',reward:20,opensAt:s.time,closesAt:s.time+1000,knowledge:'fact-east-service',entries:{specialists:{objective:'service'}}}),support:{location:'yard',progress:0,context:{actorId:'d',description:'Paid flame support',cost:0,dc:1,seconds:2,uses:1,requiresKnowledge:['fact-east-service'],successFacts:[]},affiliation:{id:'specialists',roles:['leader'],objective:'service',progress:1},arcaneUse:{spell:'flame',application:'heat'},combat:{kind:'battlefield',mode:'empower',campaign:'war',front:'front',unit:'eastUnit',org:'east',damageKind:'magical',scaling:'native',damage:1,repeatable:true}}}});
 assert.equal(reg2.result.status,'committed',JSON.stringify(reg2.result));s=reg2.state;
 assert.equal(turn(s,'d','attempt','support').result.reason,'no-feasible-goal');
 s=npcStep(s,'b','open-institutional-contract','openService');
 const control=kind=>Object.keys(s.targets).find(k=>s.targets[k].political?.contract==='native-service'&&s.targets[k].political.kind===kind);
 assert.equal(turn(s,'d','attempt','support').result.reason,'no-feasible-goal');s=npcStep(s,'d','enter-institutional-contract',control('enter-institutional-contract'));
 const supportReceipt=req(s,'npc-turn','d','d').requestId,mana=s.actors.d.mana,out=turn(s,'d','attempt','support');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;
 assert.ok(s.actors.d.mana<mana);assert.equal(s.militaryUnits.eastUnit.active,100);assert.equal(s.organisations.east.members.d,undefined);assert.equal(s.politics.contracts['native-service'].finish.institution,'specialists');assert.equal(s.militaryUnits.eastUnit.nativeSupport.target,'support');
 const before=s.economy.balances.east,received=s.economy.balances.specialists;s=npcStep(s,'d','claim-institutional-contract',control('claim-institutional-contract'));assert.equal(s.economy.balances.east,before-20);assert.equal(s.economy.balances.specialists,received+20);validate(s);
 // A second institution actually observes this paid contribution. Its leader
 // can change a peace preference without receiving private specialist statistics.
 const {politicalOpportunityAllowed}=await import('./politics.mjs');
 const {diplomaticNativePressure}=await import('./military-strategy.mjs');
 s.economy.balances.west=100;
 s.goods.stocks.west={rations:20};
 const scoutOrder=warfare=>({location:'yard',progress:0,context:{actorId:'c',description:'Western scout order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',unit:'westScouts',...warfare}});
 const scoutReg=author(s,{militaryUnits:{westScouts:{org:'west',commander:'c',name:'West scouts',kind:'infantry',location:'yard',capacity:1,training:1,supplyItem:'rations'}},targets:{musterScouts:scoutOrder({kind:'muster',count:1,coins:1}),supplyScouts:scoutOrder({kind:'resupply',amount:10}),scoutField:scoutOrder({kind:'recon',front:'front'}),rejectPeace:target('west','reject-treaty',{treaty:'peace'})}});
 assert.equal(scoutReg.result.status,'committed',JSON.stringify(scoutReg.result));s=scoutReg.state;
 s=npcStep(s,'c','attempt','musterScouts');s=npcStep(s,'c','attempt','supplyScouts');
 s=npcStep(s,'b','propose-treaty','peace');
 const c=s.actors.c;c.agency.politicalStrategy=true;
 Object.assign(c.agency.personality,{ambition:81,caution:50,compassion:30});
 assert.equal(politicalOpportunityAllowed(s,c,s.targets.ratifyPeace),false);
 assert.equal(diplomaticNativePressure(s,'c','west','east'),0);
 const recon=turn(s,'c','attempt','scoutField');assert.equal(recon.result.status,'committed',JSON.stringify(recon.result));s=recon.state;
 assert.equal(recon.result.military.intelligence.nativeOpponent,'east');
 assert.ok(diplomaticNativePressure(s,'c','west','east')>0);
 assert.equal(diplomaticNativePressure(s,'d','west','east'),0);
 assert.equal(politicalOpportunityAllowed(s,s.actors.c,s.targets.ratifyPeace),true);
 assert.equal(s.politics.treaties.peace.status,'offered');
 assert.equal(s.militaryCampaigns.war.status,'active');
 const offer=intent=>({intent,motive:'duty',priority:99,knowledge:'notice',opensAt:s.time,closesAt:s.time+1000,uses:1});
 s.targets.ratifyPeace.opportunity=offer('ratify-treaty');s.targets.rejectPeace.opportunity=offer('reject-treaty');
 s.actors.c.agency.goals=[];s.actors.c.agency.routine.nextAt=s.time;
 const response=resolve(s,req(s,'npc-turn','c','c'),'world');assert.equal(response.result.status,'committed',JSON.stringify(response.result));
 assert.equal(response.result.political.status,'active');assert.equal(response.state.militaryCampaigns.war.status,'ended');validate(response.state);
 s=response.state;
 const evidence=author(s,{entities:{famousMage:{kind:'person',name:'Independent Arcanist',summary:'Known practitioner',links:[{kind:'actor',id:'d'}]}},facts:{'fact-native-service-achievement':{entityId:'famousMage',text:'The arcanist previously reinforced the Eastern Guard.',kind:'fact',discovery:'narrative',nativeAchievement:{receipt:supportReceipt}}}});
 assert.equal(evidence.result.status,'committed',JSON.stringify(evidence.result));s=evidence.state;
 assert.equal(diplomaticNativePressure(s,'c','west','east'),0);
 const reveal=resolve(s,{requestId:'reveal-native-service',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'c',facts:['fact-native-service-achievement']}},'gm');
 assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;
 assert.ok(diplomaticNativePressure(s,'c','west','east')>0);assert.ok(diplomaticNativePressure(s,'c','west','east')<=30);
 assert.equal(s.militaryUnits.eastUnit.nativeSupport,undefined);assert.equal(s.organisations.east.members.d,undefined);assert.equal(s.militaryCampaigns.war.status,'ended');validate(s);

});


test('independent practitioner disruption is not a declaration of war and records actual local offense evidence',async()=>{
 const {candidateArcaneLaw,arcaneView}=await import('./arcane.mjs');
 let s=setup();s.economy.balances.east=500;s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:200}}};
 const order=warfare=>({location:'yard',progress:0,context:{actorId:'b',description:'Military order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const reg=author(s,{actors:{d:{...npc('Independent Arcanist'),attribute:100}},facts:{'fact-guard-law':{entityId:'east',text:'Personal attacks on the guard violate local law.',kind:'fact',discovery:'narrative'},'fact-guard-lead':{entityId:'east',text:'Witnesses may report disturbances at the guard post.',kind:'fact',discovery:'narrative'}},arcaneLaws:{ac:candidateArcaneLaw()},arcaneSpells:{flame:{law:'ac',name:'Flame Lance',components:['flame','lance'],seconds:2}},arcaneEnroll:{d:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}},militaryCampaigns:{war:{name:'Border dispute',sides:['east','west']}},militaryUnits:{eastUnit:{org:'east',commander:'b',name:'East Guard',kind:'mixed',location:'yard',capacity:100,training:20,supplyItem:'rations'}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'fortified',owner:'east'}},targets:{declare:order({kind:'declare',org:'east'}),demobilize:order({kind:'demobilize',unit:'eastUnit'}),muster:order({kind:'muster',unit:'eastUnit',count:100,coins:100}),supply:order({kind:'resupply',unit:'eastUnit',amount:100}),personal:{location:'yard',progress:0,context:{actorId:'d',description:'Personal intervention',cost:0,dc:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},arcaneUse:{spell:'flame',application:'heat'},combat:{kind:'battlefield',mode:'disrupt',campaign:'war',front:'front',unit:'eastUnit',independent:true,damageKind:'magical',scaling:'native',damage:1}}},justiceLaws:{guardLaw:{jurisdiction:'east',location:'yard',fact:'fact-guard-law',fine:4}},justiceActions:{personal:{law:'guardLaw',kind:'offense',lead:'fact-guard-lead'}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=npcStep(s,'d','cultivate-arcane','train');};
 train('ignite');for(const subject of ['flame','lance'])train('study-principle',{subject,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 let count=0;while(s.actors.d.mana<arcaneView(s,'d').arcane.capacity){assert.ok(++count<100);train('circulate',{effort:100});}
 s=npcStep(s,'b','attempt','muster');s=npcStep(s,'b','attempt','supply');
 // The same independent practitioner may voluntarily aid a formation,
 // without a commission, membership, enrolment or political obligation.
 const invitation='fact-guard-invitation',until=s.time+120;
 const aid=mode=>({location:'yard',progress:0,context:{actorId:'d',description:'Voluntary '+mode,cost:0,dc:1,seconds:2,uses:1,requiresKnowledge:[invitation],successFacts:[]},arcaneUse:{spell:'flame',application:'heat'},combat:{kind:'battlefield',mode,campaign:'war',front:'front',unit:'eastUnit',independent:true,consent:{fact:invitation,until},damageKind:'magical',scaling:'native',damage:1}});
 const invited=author(s,{facts:{[invitation]:{entityId:'east',text:'The guard accepts temporary voluntary assistance from this practitioner.',kind:'fact',discovery:'narrative'}},targets:{voluntaryWard:aid('protect'),voluntarySupport:aid('empower')}});
 assert.equal(invited.result.status,'committed',JSON.stringify(invited.result));
 const {prepareBattlefield,validBattlefield,fieldEffects}=await import('./military-native.mjs');
 const without=structuredClone(invited.state.targets.voluntarySupport);delete without.combat.consent;assert.equal(validBattlefield(invited.state,without),false);
 const repeatable=structuredClone(invited.state.targets.voluntarySupport);repeatable.combat.repeatable=true;assert.equal(validBattlefield(invited.state,repeatable),false);
 assert.equal(turn(invited.state,'d','attempt','voluntarySupport').result.reason,'no-feasible-goal');
 const consent=resolve(invited.state,{requestId:'disclose-guard-invitation',campaignId:s.campaignId,expectedRevision:invited.state.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'d',facts:[invitation]}},'gm');
 assert.equal(consent.result.status,'committed',JSON.stringify(consent.result));
 const offered=consent.state,late=structuredClone(offered);late.time=until-1;
 const {militaryGoals}=await import('./military-strategy.mjs');
 const autonomous=structuredClone(offered);autonomous.actors.d.agency.goals=[];autonomous.actors.d.agency.routine.nextAt=autonomous.time;
 assert.deepEqual(militaryGoals(autonomous,'d').map(g=>g.targetId).sort(),['voluntarySupport','voluntaryWard']);
 const unwilling=structuredClone(autonomous);unwilling.actors.d.agency.personality.compassion=0;unwilling.actors.d.agency.personality.caution=100;
 assert.deepEqual(militaryGoals(unwilling,'d'),[]);
 assert.equal(resolve(unwilling,req(unwilling,'npc-turn','d','d'),'world').result.reason,'no-feasible-goal');
 const uninformed=structuredClone(autonomous);uninformed.actors.d.knowledge=uninformed.actors.d.knowledge.filter(k=>k!==invitation);assert.deepEqual(militaryGoals(uninformed,'d'),[]);
 const away=structuredClone(autonomous);away.actors.d.location='field';assert.deepEqual(militaryGoals(away,'d'),[]);
 const expired=structuredClone(autonomous);expired.time=until;assert.deepEqual(militaryGoals(expired,'d'),[]);
 const request=req(autonomous,'npc-turn','d','d'),choice=resolve(autonomous,request,'world');
 assert.equal(choice.result.status,'committed',JSON.stringify(choice.result));assert.equal(choice.result.npcAction.targetId,'voluntarySupport');assert.equal(choice.result.combat.independent,true);assert.equal(choice.result.success,true);
 assert.ok(choice.state.actors.d.mana<autonomous.actors.d.mana);assert.deepEqual(choice.state.organisations,autonomous.organisations);assert.deepEqual(choice.state.militaryCampaigns,autonomous.militaryCampaigns);
 assert.equal(choice.state.actors.d.agency.goals.length,0);assert.deepEqual(militaryGoals(choice.state,'d').map(g=>g.targetId),['voluntaryWard']);assert.deepEqual(resolve(choice.state,request,'world'),choice);validate(choice.state);

 assert.equal(prepareBattlefield(late,{actorId:'d'},late.targets.voluntarySupport,2,{}).reason,'battlefield-consent');
 assert.equal(prepareBattlefield(offered,{actorId:'b'},offered.targets.voluntarySupport,2,{}).reason,'battlefield-authority');
 for(const [mode,target] of [['protect','voluntaryWard'],['empower','voluntarySupport']]){
  const helped=turn(structuredClone(offered),'d','attempt',target);assert.equal(helped.result.status,'committed',JSON.stringify(helped.result));assert.equal(helped.result.success,true);
  const h=helped.state;assert.equal(helped.result.combat.independent,true);assert.equal(helped.result.combat.actorId,'d');assert.ok(h.actors.d.mana<offered.actors.d.mana);assert.equal(fieldEffects(h,h.militaryUnits.eastUnit,mode,'front').length,1);
  assert.deepEqual(h.politics,offered.politics);assert.deepEqual(h.militaryCampaigns.war,offered.militaryCampaigns.war);assert.deepEqual(h.organisations,offered.organisations);assert.equal(h.militaryUnits.eastUnit.active,offered.militaryUnits.eastUnit.active);
  assert.ok(!militaryGoals(h,'d').some(g=>g.targetId===target));const spent=structuredClone(h);spent.actors.d.agency.personality.compassion=0;spent.actors.d.agency.personality.caution=100;assert.equal(turn(spent,'d','attempt',target).result.reason,'no-feasible-goal');validate(h);
 }
 // A powerful individual may strike the guard's fortification for a personal
 // reason without joining a side or declaring war. Do not auto-select this
 // offensive action merely because it is physically available.
 const breachTarget=structuredClone(s.targets.personal);breachTarget.combat.mode='breach';
 const breachReg=author(s,{targets:{personalBreach:breachTarget},justiceActions:{personalBreach:{law:'guardLaw',kind:'offense',lead:'fact-guard-lead'}}});
 assert.equal(breachReg.result.status,'committed',JSON.stringify(breachReg.result));
 const prepared=breachReg.state;prepared.actors.d.agency.goals=[];
 assert.ok(!militaryGoals(prepared,'d').some(g=>g.targetId==='personalBreach'));
 const wrong=structuredClone(prepared);wrong.militaryFronts.front.owner='west';
 assert.equal(prepareBattlefield(wrong,{actorId:'d'},wrong.targets.personalBreach,2,{}).reason,'battlefield-unavailable');
 const blocked=structuredClone(prepared);blocked.militaryFronts.front.fortification=0;
 assert.equal(prepareBattlefield(blocked,{actorId:'d'},blocked.targets.personalBreach,2,{}).reason,'battlefield-unavailable');
 const breach=turn(prepared,'d','attempt','personalBreach');
 assert.equal(breach.result.status,'committed',JSON.stringify(breach.result));assert.equal(breach.result.success,true);
 assert.equal(breach.result.combat.mode,'breach');assert.equal(breach.result.combat.independent,true);
 const loss=-breach.result.combat.change;assert.ok(loss>0);assert.equal(breach.state.militaryFronts.front.fortification,100-loss);
 assert.equal(breach.state.militaryUnits.eastUnit.active,100);assert.ok(breach.state.actors.d.mana<prepared.actors.d.mana);
 assert.deepEqual(breach.state.militaryCampaigns,prepared.militaryCampaigns);assert.deepEqual(breach.state.politics,prepared.politics);assert.deepEqual(breach.state.organisations,prepared.organisations);
 assert.equal(breach.state.justiceCases.personalBreach.status,'uninvestigated');assert.equal(breach.result.justice.kind,'offense');validate(breach.state);
 // End a real declared war through independent treaty decisions. The
 // same physical place and personal agency survive that political change.
 const endWar=state=>{
  state=npcStep(state,'b','declare-rivalry','rival');state=npcStep(state,'b','attempt','declare');
  state=npcStep(state,'b','propose-treaty','peace');state=npcStep(state,'c','ratify-treaty','ratifyPeace');
  assert.equal(state.militaryCampaigns.war.status,'ended');return state;
 };
 const peacetime=endWar(structuredClone(prepared));
 const postAttack=turn(structuredClone(peacetime),'d','attempt','personal');assert.equal(postAttack.result.status,'committed',JSON.stringify(postAttack.result));
 assert.equal(postAttack.result.success,true);assert.ok(postAttack.result.combat.disrupted>0);
 assert.deepEqual(postAttack.state.politics,peacetime.politics);assert.deepEqual(postAttack.state.militaryCampaigns,peacetime.militaryCampaigns);validate(postAttack.state);
 const empty=npcStep(structuredClone(peacetime),'b','attempt','demobilize');
 assert.equal(empty.militaryUnits.eastUnit.active,0);
 assert.equal(prepareBattlefield(empty,{actorId:'d'},empty.targets.personal,2,{}).reason,'battlefield-unavailable');
 const emptyBreach=turn(empty,'d','attempt','personalBreach');assert.equal(emptyBreach.result.status,'committed',JSON.stringify(emptyBreach.result));assert.equal(emptyBreach.result.success,true);
 assert.ok(emptyBreach.result.combat.change<0);assert.equal(emptyBreach.state.militaryUnits.eastUnit.active,0);
 assert.ok(emptyBreach.state.actors.d.mana<empty.actors.d.mana);assert.deepEqual(emptyBreach.state.politics,empty.politics);validate(emptyBreach.state);
 const peaceOffer=endWar(structuredClone(offered));
 assert.ok(!militaryGoals(peaceOffer,'d').some(g=>g.targetId==='voluntarySupport'));
 const peaceWard=turn(peaceOffer,'d','attempt','voluntaryWard');assert.equal(peaceWard.result.status,'committed',JSON.stringify(peaceWard.result));assert.equal(peaceWard.result.success,true);
 assert.equal(fieldEffects(peaceWard.state,peaceWard.state.militaryUnits.eastUnit,'protect','front').length,1);validate(peaceWard.state);
 const priorWard=turn(structuredClone(offered),'d','attempt','voluntaryWard');
 assert.equal(priorWard.result.status,'committed',JSON.stringify(priorWard.result));assert.equal(priorWard.result.success,true);
 const retained=endWar(priorWard.state);
 assert.equal(fieldEffects(retained,retained.militaryUnits.eastUnit,'protect','front').length,1);
 assert.equal(retained.militaryUnits.eastUnit.nativeWard.receipt,priorWard.state.militaryUnits.eastUnit.nativeWard.receipt);validate(retained);
 // A formation or fortification can be a personal target without a
 // campaign link in its action. The registered territorial record still owns the wall.
 const local=t=>{const x=structuredClone(t);delete x.combat.campaign;delete x.combat.front;return x;};
 const wall=local(prepared.targets.personalBreach);wall.combat.front='front';delete wall.combat.unit;
 const localReg=author(offered,{targets:{localDisrupt:local(offered.targets.personal),localWard:local(offered.targets.voluntaryWard),localSupport:local(offered.targets.voluntarySupport),localBreach:wall},justiceActions:{localDisrupt:{law:'guardLaw',kind:'offense',lead:'fact-guard-lead'},localBreach:{law:'guardLaw',kind:'offense',lead:'fact-guard-lead'}}});
 assert.equal(localReg.result.status,'committed',JSON.stringify(localReg.result));
 const localState=localReg.state;
 const noWars=structuredClone(localState);delete noWars.militaryCampaigns;delete noWars.militaryFronts;
 for(const id of ['localDisrupt','localWard','localSupport'])assert.equal(validBattlefield(noWars,noWars.targets[id]),true);
 const invalid=structuredClone(localState.targets.localDisrupt);delete invalid.combat.independent;assert.equal(validBattlefield(localState,invalid),false);
 const peaceLocal=endWar(structuredClone(localState));
 const localAttack=turn(structuredClone(peaceLocal),'d','attempt','localDisrupt');assert.equal(localAttack.result.status,'committed',JSON.stringify(localAttack.result));
 assert.equal(localAttack.result.success,true);assert.ok(localAttack.result.combat.disrupted>0);assert.equal(Object.hasOwn(localAttack.result.combat,'front'),false);
 assert.equal(localAttack.result.justice.kind,'offense');assert.deepEqual(localAttack.state.politics,peaceLocal.politics);validate(localAttack.state);
 const localAid=turn(structuredClone(peaceLocal),'d','attempt','localWard');assert.equal(localAid.result.status,'committed',JSON.stringify(localAid.result));assert.equal(localAid.result.success,true);
 assert.ok(localAid.state.actors.d.mana<peaceLocal.actors.d.mana);assert.equal(fieldEffects(localAid.state,localAid.state.militaryUnits.eastUnit,'protect','front').length,1);validate(localAid.state);
 const localBoost=turn(structuredClone(peaceLocal),'d','attempt','localSupport');assert.equal(localBoost.result.status,'committed',JSON.stringify(localBoost.result));assert.equal(localBoost.result.success,true);
 assert.equal(fieldEffects(localBoost.state,localBoost.state.militaryUnits.eastUnit,'empower','front').length,1);validate(localBoost.state);
 const noGarrison=npcStep(structuredClone(peaceLocal),'b','attempt','demobilize');
 const wallHit=turn(noGarrison,'d','attempt','localBreach');assert.equal(wallHit.result.status,'committed',JSON.stringify(wallHit.result));assert.equal(wallHit.result.success,true);
 assert.ok(wallHit.result.combat.change<0);assert.equal(Object.hasOwn(wallHit.result.combat,'unit'),false);assert.equal(wallHit.result.justice.kind,'offense');
 assert.equal(wallHit.state.militaryUnits.eastUnit.active,0);assert.deepEqual(wallHit.state.politics,noGarrison.politics);validate(wallHit.state);
 const attackReceipt=req(s,'npc-turn','d','d').requestId,initialCampaign=structuredClone(s.militaryCampaigns.war),initialPolitics=structuredClone(s.politics),mana=s.actors.d.mana;
 const out=turn(s,'d','attempt','personal');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;
 assert.equal(out.result.combat.independent,true);assert.equal(out.result.combat.actorId,'d');assert.ok(out.result.combat.disrupted>0);assert.ok(s.actors.d.mana<mana);
 assert.equal(s.militaryUnits.eastUnit.active,100-out.result.combat.disrupted);assert.equal(s.militaryUnits.eastUnit.wounded,out.result.combat.disrupted);
 assert.deepEqual(s.militaryCampaigns.war,initialCampaign);assert.deepEqual(s.politics,initialPolitics);assert.equal(s.organisations.east.members.d,undefined);assert.equal(s.organisations.west.members.d,undefined);
 assert.equal(s.justiceCases.personal.status,'uninvestigated');assert.equal(s.justiceCases.personal.suspect,'d');assert.equal(out.result.justice.kind,'offense');assert.equal(view(s,'b','world').justiceCases,undefined);validate(s);
 const {knownNativeAchievementPressure,diplomaticNativePressure}=await import('./military-strategy.mjs');
 const {tacticalAdjustment}=await import('./npc-combat.mjs');
 const facts=receipt=>({entities:{famousMage:{kind:'person',name:'Independent Arcanist',summary:'Known practitioner',links:[{kind:'actor',id:'d'}]}},facts:{'fact-personal-achievement':{entityId:'famousMage',text:'Witnesses recount the independent arcanist disrupting the guard.',kind:'fact',discovery:'narrative',nativeAchievement:{receipt}}}});
 assert.notEqual(author(s,facts('missing-receipt')).result.status,'committed');
 const evidence=author(s,facts(attackReceipt));assert.equal(evidence.result.status,'committed',JSON.stringify(evidence.result));s=evidence.state;
 const aw={threats:new Map([['d',{time:s.time,kind:'magical'}]]),history:[]};
 s.targets.personalRetreat={location:'yard',progress:0};
 const preference=state=>tacticalAdjustment(state,'b',{targetId:'personalRetreat',tactic:'retreat'},{action:{seconds:5,cost:0}},aw);
 const initial=preference(s);assert.equal(knownNativeAchievementPressure(s,'b',x=>x.actor==='d'),0);
 const reveal=resolve(s,{requestId:'reveal-personal-achievement',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-personal-achievement']}},'gm');
 assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;
 assert.ok(knownNativeAchievementPressure(s,'b',x=>x.actor==='d')>0);assert.ok(preference(s)>initial);
 assert.equal(diplomaticNativePressure(s,'b','east','west'),0);assert.equal(knownNativeAchievementPressure(s,'c',x=>x.actor==='d'),0);validate(s);
});


test('paid prewar readiness and reconnaissance deter war without initiating hostilities',async()=>{
 const {candidateArcaneLaw,arcaneView}=await import('./arcane.mjs');
 const {diplomaticNativePressure,strategicAdjustment}=await import('./military-strategy.mjs');
 const {politicalGoalAdjustment}=await import('./politics.mjs');
 let s=setup();s.economy.balances.east=500;s.economy.balances.west=500;s.actors.b.attribute=100;
 s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:200},west:{rations:200}}};
 const order=(a,warfare)=>({location:'yard',progress:0,context:{actorId:a,description:'Prospective front order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const unit=(org,commander,capacity)=>({org,commander,name:org+' guard',kind:'mixed',location:'yard',capacity,training:1,supplyItem:'rations'});
 const native=(mode,unit)=>({location:'yard',progress:0,context:{actorId:'b',description:'Native field application',dc:1,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},arcaneUse:{spell:'flame',application:'heat'},combat:{kind:'battlefield',mode,campaign:'war',front:'front',unit,org:'east',damageKind:'magical',scaling:'native',damage:1}});
 const reg=author(s,{arcaneLaws:{ac:candidateArcaneLaw()},arcaneSpells:{flame:{law:'ac',name:'Flame Lance',components:['flame','lance'],seconds:2}},arcaneEnroll:{b:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}},militaryCampaigns:{war:{name:'Prospective border war',sides:['east','west']}},militaryUnits:{eastUnit:unit('east','b',100),westUnit:unit('west','c',1)},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'east'}},targets:{musterE:order('b',{kind:'muster',unit:'eastUnit',count:100,coins:100}),musterW:order('c',{kind:'muster',unit:'westUnit',count:1,coins:1}),supplyW:order('c',{kind:'resupply',unit:'westUnit',amount:20}),scout:order('c',{kind:'recon',unit:'westUnit',front:'front'}),declareW:order('c',{kind:'declare',org:'west'}),display:native('empower','eastUnit'),attack:native('disrupt','westUnit'),westRival:target('west','declare-rivalry',{other:'east'})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=npcStep(s,'b','cultivate-arcane','train');};
 train('ignite');for(const subject of ['flame','lance'])train('study-principle',{subject,effort:100});for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 let count=0;while(s.actors.b.mana<arcaneView(s,'b').arcane.capacity){assert.ok(++count<100);train('circulate',{effort:100});}
 s=npcStep(s,'b','attempt','musterE');s=npcStep(s,'c','attempt','musterW');s=npcStep(s,'c','attempt','supplyW');
 assert.equal(turn(s,'b','attempt','attack').result.reason,'no-feasible-goal');
 const before=s.actors.b.mana,display=turn(s,'b','attempt','display');assert.equal(display.result.status,'committed',JSON.stringify(display.result));assert.equal(display.result.success,true);s=display.state;
 assert.ok(s.actors.b.mana<before);assert.equal(s.militaryCampaigns.war.status,'planned');assert.equal(s.militaryUnits.eastUnit.active,100);
 s.actors.c.agency.politicalStrategy=true;s.actors.c.agency.militaryStrategy={objective:'defend',campaigns:['war']};s.actors.c.agency.personality.caution=100;
 const score=x=>strategicAdjustment(x,'c',{targetId:'declareW'},{action:{seconds:5}}),rivalScore=x=>politicalGoalAdjustment(x,'c',{targetId:'westRival'});
 const initial=score(s);assert.equal(initial,5);assert.equal(rivalScore(s),0);
 const recon=turn(s,'c','attempt','scout');assert.equal(recon.result.status,'committed',JSON.stringify(recon.result));s=recon.state;
 assert.equal(recon.result.military.intelligence.nativeOpponent,'east');assert.ok(diplomaticNativePressure(s,'c','west','east')>0);assert.equal(s.militaryUnits.westUnit.supplies,19);
 assert.ok(score(s)<initial);assert.ok(rivalScore(s)<0);
 assert.equal(s.militaryCampaigns.war.status,'planned');assert.equal(s.politics?.rivalries.length??0,0);
 const expired=structuredClone(s);expired.time+=3*86400;assert.equal(score(expired),initial);assert.equal(rivalScore(expired),0);validate(s);
 // The decision remains feasible if explicitly chosen, but an opt-in
 // strategic leader will not autonomously declare this unwise war.
 s=npcStep(s,'c','declare-rivalry','westRival');
 s.actors.c.agency.goals=[];s.actors.c.agency.routine.nextAt=s.time;
 const {actionWindows}=await import('./system-windows.mjs');
 assert.ok(actionWindows(recon.result).windows.some(w=>w.kind==='military-update'&&w.rows.some(r=>r.label==='Attributed opposing institution'&&r.value==='east')));
 const decision=req(s,'npc-turn','c','c'),deterred=resolve(s,decision,'world');
 assert.equal(deterred.result.reason,'no-feasible-goal');
 assert.equal(deterred.state.militaryCampaigns.war.status,'planned');
 const uninformed=structuredClone(s);delete uninformed.militaryUnits.westUnit.intel;
 const declared=resolve(uninformed,decision,'world');assert.equal(declared.result.status,'committed',JSON.stringify(declared.result));
 assert.equal(declared.result.military.kind,'declare');assert.equal(declared.state.militaryCampaigns.war.status,'active');validate(declared.state);

});


test('unlawful personal combat creates a real injury case with independent investigation and judgment',async()=>{
 let s=setup();s.actors.a.attribute=100;s.economy.balances.a=20;
 const procedure=description=>({location:'yard',progress:0,context:{sharedJustice:true,description,dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-assault-law'],successFacts:[]}});
 const attack=opponent=>({location:'yard',progress:0,context:{actorId:'a',description:'Personal attack',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage:12,damageKind:'kinetic',reach:2}});
 const reg=author(s,{actors:{d:npc('Independent Magistrate')},facts:{'fact-assault-law':{entityId:'east',text:'Unlawful personal injury carries a six-coin fine and a sixty-second custodial term after investigation and judgment.',kind:'fact',discovery:'narrative'},'fact-assault-lead':{entityId:'east',text:'Witnesses can identify the injury incident.',kind:'fact',discovery:'narrative'},'fact-escape-route':{entityId:'east',text:'A damaged section of the enclosure leads to the field.',kind:'fact',discovery:'narrative'}},targets:{assault:attack('c'),lawful:attack('b'),assaultAudit:procedure('Investigate the injury incident'),assaultVerdict:procedure('Judge the injury case'),assaultPay:procedure('Pay the injury fine'),admit:procedure('Admit a captured offender to local custody'),depart:{location:'yard',progress:0,travel:{to:'field',seconds:5,cost:0,knowledge:'fact-assault-law'}},escape:{location:'yard',progress:0,travel:{to:'field',seconds:8,cost:2,knowledge:'fact-escape-route',requires:['walk']}},surrender:{location:'yard',progress:0,context:{actorId:'a',description:'Voluntary surrender',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'surrender',opponent:'b',requires:[],repeatable:true}},capture:{location:'yard',progress:0,context:{actorId:'b',description:'Accept surrender',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'capture',opponent:'a',requires:['grip','movement'],repeatable:true}}},justiceLaws:{assaultLaw:{jurisdiction:'east',location:'yard',fact:'fact-assault-law',fine:6,custody:{seconds:60,escapeRoutes:['escape']}}},justiceActions:{assault:{law:'assaultLaw',kind:'offense',lead:'fact-assault-lead'},assaultAudit:{law:'assaultLaw',kind:'investigate'},assaultVerdict:{law:'assaultLaw',kind:'adjudicate'},assaultPay:{law:'assaultLaw',kind:'pay'},admit:{law:'assaultLaw',kind:'admit-custody'}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.organisations.east.roles.leader.permissions.push('command');
 s.organisations.east.members.d={role:'leader',joinedAt:s.time,standing:0};
 s.organisations.east.members.c={role:'leader',joinedAt:s.time,standing:0};
 for(const [actorId,x] of [['a',0],['b',1],['c',2]])s.actors[actorId].combatCoordinates={location:'yard',x,y:0};
 for(const id of ['a','b'])Object.assign(s.actors[id].living.health,{stamina:100,maxStamina:100});
 for(const actorId of ['a','b','c','d']){
  const out=resolve(s,{requestId:'assault-law-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:['fact-assault-law',...(actorId==='c'?['fact-assault-lead']:[])]}},'gm');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 }
 const q=req(s,'attempt','assault'),hp=s.actors.c.living.health.hp,hit=resolve(s,q,'player');
 assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.success,true);assert.ok(hit.result.combat.damage>0);s=hit.state;
 assert.equal(s.actors.c.living.health.hp,hp-hit.result.combat.damage);
 assert.equal(hit.result.justice.victim,'c');assert.equal(s.justiceCases.assault.status,'uninvestigated');
 assert.deepEqual(resolve(s,q,'player'),hit);
 const procedureRequest=(state,actorId,targetId)=>({...req(state,'attempt',targetId,actorId),inputs:{justiceCase:'assault'}});
 const {prepareJustice,justiceOptions}=await import('./justice.mjs');
 assert.deepEqual(justiceOptions(s,'b'),[]);assert.equal(prepareJustice(s,procedureRequest(s,'c','assaultAudit')).reason,'justice-capability');
 assert.equal(view(s,'b','world').justiceCases,undefined);
 const reveal=resolve(s,{requestId:'assault-lead-b',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-assault-lead']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 assert.equal(justiceOptions(s,'b')[0].targetId,'assaultAudit');
 s.actors.b.agency.goals=[];s.actors.b.agency.routine.nextAt=s.time;
 const audit=resolve(s,req(s,'npc-turn','b','b'),'world');assert.equal(audit.result.status,'committed',JSON.stringify(audit.result));s=audit.state;
 assert.equal(s.justiceCases.assault.investigator,'b');
 assert.equal(prepareJustice(s,procedureRequest(s,'c','assaultVerdict')).reason,'justice-capability');
 s.actors.d.agency.goals=[];s.actors.d.agency.routine.nextAt=s.time;
 const verdict=resolve(s,req(s,'npc-turn','d','d'),'world');assert.equal(verdict.result.status,'committed',JSON.stringify(verdict.result));s=verdict.state;
 assert.equal(s.justiceCases.assault.judge,'d');assert.equal(verdict.result.justice.fine,6);assert.equal(verdict.result.justice.custodySeconds,60);
 const before=s.economy.balances.east,pay=resolve(s,procedureRequest(s,'a','assaultPay'),'player');assert.equal(pay.result.status,'committed',JSON.stringify(pay.result));s=pay.state;
 assert.equal(s.economy.balances.a,14);assert.equal(s.economy.balances.east,before+6);assert.equal(s.justiceCases.assault.status,'paid');
 const lawful=act(s,'attempt','lawful');assert.equal(lawful.result.status,'committed',JSON.stringify(lawful.result));assert.equal(lawful.result.justice,undefined);s=lawful.state;validate(s);
 const {activeJudicialCustody}=await import('./justice.mjs');
 assert.equal(prepareJustice(s,procedureRequest(s,'b','admit')).reason,'justice-capability');
 assert.equal(activeJudicialCustody(s,'a'),null);
 let cs=structuredClone(s);cs.actors.a.attribute=20;cs.actors.b.attribute=100;cs.actors.b.agency.goals=[];
 for(const mode of ['grapple','pin','capture']){
  cs.actors.b.agency.routine.nextAt=cs.time;
  const r=resolve(cs,req(cs,'npc-turn','b','b'),'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.combat.mode,mode);assert.equal(r.result.combat.established,true);cs=r.state;validate(cs);
 }
 cs.actors.b.agency.routine.nextAt=cs.time;
 const jailed=resolve(cs,req(cs,'npc-turn','b','b'),'world');assert.equal(jailed.result.status,'committed',JSON.stringify(jailed.result));assert.equal(jailed.result.justice.kind,'admit-custody');assert.ok(activeJudicialCustody(jailed.state,'a'));validate(jailed.state);
 const surrendered=act(s,'attempt','surrender');assert.equal(surrendered.result.status,'committed',JSON.stringify(surrendered.result));s=surrendered.state;
 const captured=turn(s,'b','attempt','capture');assert.equal(captured.result.status,'committed',JSON.stringify(captured.result));assert.equal(captured.result.combat.phase,'captured');s=captured.state;
 s.actors.b.agency.goals=[];s.actors.b.agency.routine.nextAt=s.time;
 const admissionRequest=req(s,'npc-turn','b','b'),admission=resolve(s,admissionRequest,'world');assert.equal(admission.result.status,'committed',JSON.stringify(admission.result));s=admission.state;
 assert.equal(admission.result.justice.kind,'admit-custody');assert.equal(s.actors.a.combatHold,undefined);assert.equal(s.justiceCases.assault.custody.capture,captured.state.actors.a.combatHold.receipt);
 assert.equal(activeJudicialCustody(s,'a').until,s.time+60);assert.equal(s.actors.a.location,'yard');assert.equal(view(s,'a','player').justiceCases[0].custodyStatus,'confined');
 assert.equal(act(s,'move','depart').result.reason,'judicial-custody');assert.deepEqual(resolve(s,admissionRequest,'world'),admission);
 const absent=act(s,'move','escape');assert.equal(absent.result.reason,'route-unknown');
 const revealEscape=resolve(s,{requestId:'discover-escape',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-escape-route']}},'gm');assert.equal(revealEscape.result.status,'committed');
 const branch=revealEscape.state,escapeRequest=req(branch,'move','escape'),escaped=resolve(branch,escapeRequest,'player');
 assert.equal(escaped.result.status,'committed',JSON.stringify(escaped.result));assert.equal(escaped.result.elapsed,8);assert.equal(escaped.result.manaDelta,-2);assert.equal(escaped.result.justiceCustody.kind,'departed-custody');assert.equal(escaped.state.actors.a.location,'field');assert.equal(activeJudicialCustody(escaped.state,'a'),null);assert.equal(view(escaped.state,'a','player').justiceCases[0].custodyStatus,'departed');assert.deepEqual(resolve(escaped.state,escapeRequest,'player'),escaped);validate(escaped.state);
 const wait=resolve(s,req(s,'wait','wait-period-86400'),'player');
 assert.equal(wait.result.status,'committed',JSON.stringify(wait.result));assert.equal(wait.result.elapsed,60);s=wait.state;
 assert.equal(activeJudicialCustody(s,'a'),null);assert.equal(view(s,'a','player').justiceCases[0].custodyStatus,'served');
 const depart=act(s,'move','depart');assert.equal(depart.result.status,'committed',JSON.stringify(depart.result));assert.equal(depart.state.actors.a.location,'field');validate(depart.state);
});


test('private contact, unlawful stock taking, separate investigation and actual restitution use existing owners',async()=>{
 let s=setup();s.actors.a.attribute=100;s.economy.balances.a=20;
 const contact=npc('Private contact');contact.knowledge.push('fact-private-opportunity');contact.agency.shareable=['fact-private-opportunity'];
 const procedure=description=>({location:'yard',progress:0,context:{sharedJustice:true,description,dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-property-law'],successFacts:[]}});
 const goods=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:1,seconds:5,uses:1,dc:0,item:'ore',quantity:2,...extra}});
 const reg=author(s,{actors:{d:contact},entities:{merchant:entity('Merchant'),buyer:entity('Private buyer'),town:entity('Town')},accounts:['buyer'],items:{ore:{name:'Ore',kind:'material'},grain:{name:'Grain',kind:'food'}},stocks:{a:{},merchant:{ore:8},buyer:{},town:{grain:400}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'east',food:'grain',population:100,storage:1000,productivity:10,governance:true}},facts:{'fact-private-opportunity':{entityId:'merchant',text:'A private opportunity concerning the merchant stock.',kind:'fact',discovery:'narrative'},'fact-property-law':{entityId:'east',text:'Unlawful taking is punishable by fine and restitution.',kind:'fact',discovery:'narrative'},'fact-property-lead':{entityId:'east',text:'The merchant has reported missing property.',kind:'fact',discovery:'narrative'}},targets:{contact:{location:'yard',progress:0,social:{kind:'greet',npc:'d',seconds:3}},taking:goods('gather',{vendor:'merchant',price:0,dc:15,theft:{actor:'a'},requiresKnowledge:['fact-private-opportunity']}),sellPrivate:goods('sell',{vendor:'buyer',price:5,requiresKnowledge:['fact-private-opportunity']}),auditProperty:procedure('Investigate missing property'),judgeProperty:procedure('Judge property case'),returnProperty:procedure('Return equivalent goods'),payProperty:procedure('Pay property fine')},justiceLaws:{propertyLaw:{jurisdiction:'east',location:'yard',fact:'fact-property-law',fine:4}},justiceActions:{taking:{law:'propertyLaw',kind:'offense',lead:'fact-property-lead',publicSettlement:'town'},auditProperty:{law:'propertyLaw',kind:'investigate'},judgeProperty:{law:'propertyLaw',kind:'adjudicate'},returnProperty:{law:'propertyLaw',kind:'return-property'},payProperty:{law:'propertyLaw',kind:'pay'}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.economy.balances.buyer=20;s.organisations.east.roles.leader.permissions.push('command');s.organisations.east.members.c={role:'leader',joinedAt:s.time,standing:0};
 assert.equal(act(s,'gather','taking').result.reason,'goods-knowledge');
 const ask={...req(s,'interact','contact'),inputs:{purpose:'ask',topic:'fact-private-opportunity',utterance:'What private work is available?'}};
 const refused=structuredClone(s);refused.actors.d.agency.shareable=[];const no=resolve(refused,ask,'player');assert.equal(no.result.status,'committed',JSON.stringify(no.result));assert.equal(no.result.social.outcome,'declined');assert.ok(!no.state.actors.a.knowledge.includes('fact-private-opportunity'));
 const learned=resolve(s,ask,'player');assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));assert.ok(learned.state.actors.a.knowledge.includes('fact-private-opportunity'));s=learned.state;
 const miss=structuredClone(s);miss.targets.taking.goods.dc=1000;assert.equal(act(miss,'gather','taking').result.reason,'capability');miss.targets.taking.goods.dc=Math.floor((miss.actors.a.attribute-10)/2)+miss.actors.a.proficiency+20;const fail=act(miss,'gather','taking');assert.equal(fail.result.status,'committed',JSON.stringify(fail.result));assert.equal(fail.result.success,false);assert.equal(fail.state.goods.stocks.merchant.ore,8);assert.equal(fail.state.justiceCases,undefined);assert.equal(fail.state.actors.a.mana,miss.actors.a.mana-1);
 const takeRequest=req(s,'gather','taking'),take=resolve(s,takeRequest,'player');assert.equal(take.result.status,'committed',JSON.stringify(take.result));assert.equal(take.result.success,true);s=take.state;
 assert.deepEqual(take.result.inventory.theft,{source:'merchant',item:'ore',quantity:2});assert.equal(s.goods.stocks.a.ore,2);assert.equal(s.goods.stocks.merchant.ore,6);assert.equal(s.economy.balances.a,20);assert.equal(s.justiceCases.taking.status,'uninvestigated');assert.equal(s.civilianSettlements.town.governance.grievances,0);assert.deepEqual(resolve(s,takeRequest,'player'),take);
 const {justiceOptions}=await import('./justice.mjs');
 for(const actorId of ['a','b','c']){
  const rr=resolve(s,{requestId:'property-law-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:['fact-property-law']}},'gm');assert.equal(rr.result.status,'committed',JSON.stringify(rr.result));s=rr.state;
 }
 assert.deepEqual(justiceOptions(s,'b'),[]);assert.equal(view(s,'b','world').justiceCases,undefined);
 const lead=resolve(s,{requestId:'property-lead',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-property-lead']}},'gm');assert.equal(lead.result.status,'committed');s=lead.state;
 s.actors.b.agency.goals=[];s.actors.b.agency.routine.nextAt=s.time;
 const audit=resolve(s,req(s,'npc-turn','b','b'),'world');assert.equal(audit.result.status,'committed',JSON.stringify(audit.result));s=audit.state;assert.equal(s.justiceCases.taking.investigator,'b');assert.equal(audit.result.justice.civic.grievanceDelta,2);assert.equal(s.civilianSettlements.town.governance.confidence.east,58);
 s.actors.c.agency.goals=[];s.actors.c.agency.routine.nextAt=s.time;
 const verdict=resolve(s,req(s,'npc-turn','c','c'),'world');assert.equal(verdict.result.status,'committed',JSON.stringify(verdict.result));s=verdict.state;assert.equal(s.justiceCases.taking.judge,'c');assert.equal(verdict.result.justice.civic.grievanceDelta,-1);assert.equal(s.civilianSettlements.town.governance.confidence.east,59);
 const returned={...req(s,'attempt','returnProperty'),inputs:{justiceCase:'taking'}};
 const sold=act(s,'sell','sellPrivate');assert.equal(sold.result.status,'committed',JSON.stringify(sold.result));assert.equal(sold.state.goods.stocks.buyer.ore,2);assert.equal(sold.state.economy.balances.a,25);
 assert.equal(resolve(sold.state,{...req(sold.state,'attempt','returnProperty'),inputs:{justiceCase:'taking'}},'player').result.reason,'stock');
 const rest=resolve(s,returned,'player');assert.equal(rest.result.status,'committed',JSON.stringify(rest.result));s=rest.state;assert.equal(rest.result.justice.kind,'return-property');assert.equal(rest.result.justice.civic.grievanceDelta,-1);assert.equal(s.civilianSettlements.town.governance.confidence.east,60);assert.equal(s.civilianSettlements.town.governance.grievances,0);assert.equal(s.goods.stocks.merchant.ore,8);assert.equal(s.goods.stocks.a.ore,undefined);assert.equal(s.economy.balances.a,20);assert.equal(s.justiceCases.taking.status,'assessed');assert.equal(view(s,'a','player').justiceCases[0].propertyReturned,true);assert.deepEqual(resolve(s,returned,'player'),rest);
 const paid=resolve(s,{...req(s,'attempt','payProperty'),inputs:{justiceCase:'taking'}},'player');assert.equal(paid.result.status,'committed',JSON.stringify(paid.result));assert.equal(paid.state.economy.balances.a,16);assert.equal(paid.state.justiceCases.taking.status,'paid');validate(paid.state);
});


test('independent underworld guild member weighs an unlawful job, earns standing, and generates only local witness knowledge',async()=>{
 let s=setup();
 const criminal=npc('Underworld leader');criminal.attribute=100;
 Object.assign(criminal.agency.personality,{ambition:90,caution:15,compassion:10});
 criminal.knowledge.push('fact-private-job','fact-theft-law');
 const distant=npc('Distant observer');distant.location='field';
 const witness=npc('Local witness');witness.knowledge.push('fact-theft-law');
 const guild=institution('d');guild.open=false;guild.objectives.supply={description:'Complete the private assignment',required:1,progress:0};
 const procedure=description=>({location:'yard',progress:0,context:{sharedJustice:true,description,dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-theft-law'],successFacts:[]}});
 const reg=author(s,{actors:{d:criminal,e:distant,f:witness},entities:{underground:entity('Private guild'),merchant:entity('Merchant')},organisations:{underground:guild},accounts:['underground'],items:{ore:{name:'Ore',kind:'material'}},stocks:{d:{},merchant:{ore:5}},facts:{'fact-private-job':{entityId:'underground',text:'The private guild has an unlawful assignment.',kind:'fact',discovery:'narrative'},'fact-theft-law':{entityId:'east',text:'Unlawful taking carries a fine.',kind:'fact',discovery:'narrative'},'fact-witness-lead':{entityId:'east',text:'A witness observed the missing merchant stock.',kind:'fact',discovery:'narrative'}},targets:{job:{location:'yard',progress:0,goods:{kind:'gather',cost:1,seconds:5,dc:15,uses:1,item:'ore',quantity:2,vendor:'merchant',price:0,theft:{actor:'d'},requiresKnowledge:['fact-private-job']},affiliation:{id:'underground',roles:['leader'],objective:'supply',progress:1,standing:5},opportunity:{intent:'gather',motive:'growth',priority:90,knowledge:'fact-private-job',opensAt:s.time,closesAt:s.time+1000,uses:1}},report:procedure('Report witnessed offense'),audit:procedure('Investigate the missing stock'),verdict:procedure('Judge the missing stock')},justiceLaws:{theftLaw:{jurisdiction:'east',location:'yard',fact:'fact-theft-law',fine:4}},justiceActions:{job:{law:'theftLaw',kind:'offense',lead:'fact-witness-lead',witnesses:['f','e','d']},report:{law:'theftLaw',kind:'report-crime',recipient:'b'},audit:{law:'theftLaw',kind:'investigate'},verdict:{law:'theftLaw',kind:'adjudicate'}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.organisations.east.roles.leader.permissions.push('command');s.organisations.east.members.c={role:'leader',joinedAt:s.time,standing:0};
 for(const actorId of ['b','c']){
  const out=resolve(s,{requestId:'theft-law-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:['fact-theft-law']}},'gm');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 }
 const {opportunityGoals}=await import('./world-routines.mjs');
 const {justiceOptions}=await import('./justice.mjs');
 const compassionate=structuredClone(s);Object.assign(compassionate.actors.d.agency.personality,{ambition:5,compassion:95,caution:80});
 assert.ok(!opportunityGoals(compassionate,compassionate.actors.d).some(g=>g.targetId==='job'));
 assert.equal(resolve(compassionate,req(compassionate,'npc-turn','d','d'),'world').result.reason,'no-feasible-goal');
 const wrongRole=structuredClone(s);wrongRole.targets.job.affiliation.roles=['member'];assert.equal(resolve(wrongRole,req(wrongRole,'npc-turn','d','d'),'world').result.reason,'no-feasible-goal');
 assert.deepEqual(justiceOptions(s,'b'),[]);
 assert.ok(opportunityGoals(s,s.actors.d).some(g=>g.targetId==='job'));
 const q=req(s,'npc-turn','d','d'),out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.npcAction.targetId,'job');s=out.state;
 assert.equal(s.goods.stocks.d.ore,2);assert.equal(s.goods.stocks.merchant.ore,3);assert.equal(s.organisations.underground.members.d.standing,5);assert.equal(s.organisations.underground.objectives.supply.progress,1);
 assert.equal(s.targets.job.opportunity.uses,0);assert.equal(s.justiceCases.job.suspect,'d');assert.ok(s.actors.f.knowledge.includes('fact-witness-lead'));
 for(const id of ['a','b','c','d','e'])assert.ok(!s.actors[id].knowledge.includes('fact-witness-lead'));
 assert.equal(out.result.justice.witnesses,undefined);assert.equal(view(s,'b','world').justiceCases,undefined);assert.deepEqual(justiceOptions(s,'b'),[]);assert.deepEqual(justiceOptions(s,'c'),[]);assert.equal(justiceOptions(s,'f')[0].targetId,'report');
 assert.deepEqual(resolve(s,q,'world'),out);
 const afraid=structuredClone(s);
 afraid.actors.f.agency.relationships.d={trust:0,respect:0,affection:0,fear:100,resentment:0,loyalty:90,dependence:0,compatibility:0};
 assert.equal(resolve(afraid,req(afraid,'npc-turn','f','f'),'world').result.reason,'no-feasible-goal');
 const absent=structuredClone(s);absent.actors.b.location='field';assert.deepEqual(justiceOptions(absent,'f'),[]);
 const unauthorized=structuredClone(s);unauthorized.organisations.east.roles.leader.permissions= ['appoint','treasury'];assert.deepEqual(justiceOptions(unauthorized,'f'),[]);
 const reportRequest=req(s,'npc-turn','f','f'),report=resolve(s,reportRequest,'world');assert.equal(report.result.status,'committed',JSON.stringify(report.result));assert.equal(report.result.justice.kind,'report-crime');assert.equal(report.result.justice.reporter,'f');assert.equal(report.result.justice.recipient,'b');s=report.state;
 assert.equal(s.justiceCases.job.status,'uninvestigated');assert.ok(s.actors.b.knowledge.includes('fact-witness-lead'));assert.ok(!s.actors.c.knowledge.includes('fact-witness-lead'));assert.deepEqual(justiceOptions(s,'f'),[]);assert.deepEqual(resolve(s,reportRequest,'world'),report);
 s.actors.b.agency.routine.nextAt=s.time;
 const investigation=resolve(s,req(s,'npc-turn','b','b'),'world');assert.equal(investigation.result.status,'committed',JSON.stringify(investigation.result));s=investigation.state;assert.equal(s.justiceCases.job.investigator,'b');
 s.actors.c.agency.routine.nextAt=s.time;
 const judgment=resolve(s,req(s,'npc-turn','c','c'),'world');assert.equal(judgment.result.status,'committed',JSON.stringify(judgment.result));assert.equal(judgment.state.justiceCases.job.judge,'c');validate(judgment.state);
});


test('contextual paid institutional task conserves money and awards only actual authorized contributions',async()=>{
 let s=setup();s=npcStep(s,'b','set-objective','objective');
 const out=author(s,{facts:{'fact-task-notice':{entityId:'east',text:'The guild requests a local survey.',kind:'fact',discovery:'narrative'},'fact-task-result':{entityId:'east',text:'The survey establishes the location of a ruin.',kind:'fact',discovery:'resolved'}},accounts:['a','b'],targets:{task:{location:'yard',progress:0,context:{description:'Survey the ruins for the guild',dc:12,cost:2,seconds:5,uses:1,requiresKnowledge:['fact-task-notice'],successFacts:['fact-task-result'],reward:{payer:'east',coins:8}},opportunity:{intent:'attempt',motive:'duty',priority:90,knowledge:'fact-task-notice',opensAt:s.time,closesAt:s.time+100,uses:1},affiliation:{id:'east',roles:['member','leader'],objective:'research',progress:1,standing:2}}}});
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 const {inspectLocalActions}=await import('./engine.mjs');
 for(const actorId of ['a','b']){const o=resolve(s,{requestId:'task-notice-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:['fact-task-notice']}},'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;}
 s.economy.balances.east=20;
 assert.equal(act(s,'attempt','task').result.reason,'organisation-access');
 s=step(s,'join','join');
 const noFunds=structuredClone(s);noFunds.economy.balances.east=7;assert.equal(act(noFunds,'attempt','task').result.reason,'funds');
 const option=inspectLocalActions(s,'a','player').options.find(x=>x.targetId==='task');assert.deepEqual(option.reward,{payer:'east',coins:8});assert.equal(option.institution,'east');
 const failed=structuredClone(s);failed.actors.a.attribute=10;failed.actors.a.proficiency=0;failed.targets.task.context.dc=20;
 const miss=act(failed,'attempt','task');assert.equal(miss.result.status,'committed',JSON.stringify(miss.result));assert.equal(miss.result.success,false);assert.equal(miss.state.economy.balances.east,20);assert.equal(miss.state.organisations.east.objectives.research.progress,0);assert.equal(miss.state.targets.task.opportunity.uses,1);
 s.actors.b.agency.goals=[];s.actors.b.agency.routine.nextAt=s.time;
 const request=req(s,'npc-turn','b','b'),done=resolve(s,request,'world');
 assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.equal(done.result.npcAction.targetId,'task');assert.equal(done.result.success,true);assert.deepEqual(done.result.discovery.reward,{payer:'east',coins:8});assert.equal(done.state.economy.balances.east,12);assert.equal(done.state.economy.balances.b,s.economy.balances.b+8);assert.equal(done.state.economy.balances.a,s.economy.balances.a);assert.equal(done.state.organisations.east.objectives.research.progress,1);assert.equal(done.state.organisations.east.members.b.standing,2);assert.equal(done.state.targets.task.opportunity.uses,0);assert.equal(act(done.state,'attempt','task').result.reason,'opportunity-unavailable');assert.deepEqual(resolve(done.state,request,'world'),done);validate(done.state);
});

test('territorial passage follows actual treaty permissions, including a restricted downstream crossing',()=>{
 let s=joined();
 const routes={borderApproach:{location:'yard',progress:0,travel:{to:'border',cost:0,seconds:2}},borderCrossing:{location:'border',progress:0,travel:{to:'town',cost:0,seconds:2},treatyAccess:{org:'east',treaty:'accord'}},openRoad:{location:'yard',progress:0,travel:{to:'town',cost:0,seconds:20}},remoteWork:{location:'town',progress:0}};
 const authored=author(s,{targets:routes});assert.equal(authored.result.status,'committed',JSON.stringify(authored.result));s=authored.state;
 assert.deepEqual(routeToward(s,s.actors.b,'town'),['openRoad']);
 s=npcStep(s,'b','propose-treaty','offer');assert.deepEqual(routeToward(s,s.actors.b,'town'),['openRoad']);
 s=npcStep(s,'c','ratify-treaty','ratify');
 assert.equal(routeToward(s,s.actors.b,'town')[0],'borderApproach');
 assert.deepEqual(routeToward(s,s.actors.c,'town'),['openRoad']);
 const traveler=turn(s,'b','practice','remoteWork');assert.equal(traveler.result.npcAction?.targetId,'borderApproach',JSON.stringify(traveler.result));s=traveler.state;
 assert.equal(s.actors.b.location,'border');assert.deepEqual(routeToward(s,s.actors.b,'town'),['borderCrossing']);
 const moved=turn(s,'b','practice','remoteWork');assert.equal(moved.result.npcAction?.targetId,'borderCrossing',JSON.stringify(moved.result));assert.equal(moved.state.actors.b.location,'town');
 const ended=npcStep(s,'c','end-treaty','end');
 assert.deepEqual(routeToward(ended,ended.actors.b,'town'),[]);
 assert.equal(turn(ended,'b','practice','remoteWork').result.reason,'no-feasible-goal');
 assert.equal(ended.actors.b.location,'border');
 validate(ended);validate(moved.state);
});

test('a change of territorial control preserves civilian recovery needs and allows an independent new authority to answer the same call',()=>{
 let s=setup();s.economy.balances.east=1000;s.economy.balances.west=1000;
 s.goods={items:{grain:{name:'Grain',kind:'food'},timber:{name:'Timber',kind:'material'}},recipes:{},stocks:{east:{grain:100,timber:10},west:{grain:100,timber:10}}};
 const order=(actorId,warfare)=>({location:'yard',progress:0,context:{actorId,description:'Territorial order',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',...warfare}});
 const repair=(org,actorId)=>({location:'yard',progress:0,militaryRoutine:true,context:{actorId,description:'Repair civilian shelter',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:['fact-recovery'],successFacts:[]},warfare:{kind:'rebuild',settlement:'town',org,item:'timber',amount:10}});
 const r=author(s,{entities:{town:entity('Border residents')},stocks:{town:{grain:100}},facts:{'fact-recovery':{entityId:'town',kind:'fact',discovery:'narrative',text:'Damaged shelter requires material reconstruction, whichever authority governs the town.'}},civilianSettlements:{town:{name:'Border residents',location:'yard',founder:'west',food:'grain',population:100,storage:200,productivity:10,governance:true}},militaryCampaigns:{war:{name:'Border dispute',sides:['east','west']}},militaryUnits:{guard:{org:'east',commander:'b',name:'East guard',kind:'infantry',location:'yard',capacity:20,training:50,supplyItem:'grain'}},militaryFronts:{front:{campaign:'war',location:'yard',terrain:'plain',owner:'west'}},targets:{declare:order('b',{kind:'declare',org:'east'}),muster:order('b',{kind:'muster',unit:'guard',count:20,coins:20}),supply:order('b',{kind:'resupply',unit:'guard',amount:20}),capture:order('b',{kind:'capture',unit:'guard',front:'front'}),observe:{location:'yard',progress:0,context:{actorId:'a',description:'Observe damage',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]}},oldRepair:repair('west','c'),newRepair:repair('east','b')},worldEventLaws:{recovery:{name:'Shelter repair',location:'yard',fact:'fact-recovery',settlement:'town',condition:'infrastructure',threshold:80,duration:3600,response:'oldRepair'}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 for(const a of ['b','c']){const reveal=resolve(s,{requestId:'reveal-recovery-'+a,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:a,facts:['fact-recovery']}},'gm');assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;}
 // Existing civilian pressure owner represents prior damage, not a transfer
 // of confidence or population to the occupying institution.
 s=npcStep(s,'b','declare-rivalry','rival');s=npcStep(s,'b','attempt','declare');s=npcStep(s,'b','attempt','muster');s=npcStep(s,'b','attempt','supply');
 const pressure=civilianPressure(s,'front',20);assert.equal(pressure.displaced,10);
 s=step(s,'attempt','observe');assert.equal(s.worldEvents.recovery.status,'open');assert.equal(eventView(s,'c').worldEvents[0].response,'oldRepair');
 assert.ok(eventGoals(s,s.actors.c).some(g=>g.targetId==='oldRepair'));assert.ok(!eventGoals(s,s.actors.b).some(g=>g.targetId==='newRepair'));
 const oldConfidence=s.civilianSettlements.town.governance.confidence.west,stock=structuredClone(s.goods.stocks),membership=structuredClone(s.organisations);
 s=npcStep(s,'b','attempt','capture');assert.equal(s.militaryFronts.front.owner,'east');assert.equal(s.worldEvents.recovery.status,'open');assert.equal(s.worldEvents.recovery.openingInfrastructure,80);assert.deepEqual(s.goods.stocks,stock);assert.deepEqual(s.organisations,membership);
 assert.equal(s.civilianSettlements.town.governance.confidence.west,oldConfidence);assert.equal(view(s,'b','world').civilianSettlements[0].governance.confidence,35);
 assert.equal(turn(s,'c','attempt','oldRepair').result.reason,'no-feasible-goal');assert.ok(!eventGoals(s,s.actors.c).some(g=>g.targetId==='oldRepair'));
 assert.equal(eventView(s,'b').worldEvents[0].response,'newRepair');assert.ok(eventGoals(s,s.actors.b).some(g=>g.targetId==='newRepair'));assert.equal(eventView(s,'a').worldEvents,undefined);
 s.actors.b.agency.goals=[];s.actors.b.agency.routine.nextAt=s.time;const request=req(s,'npc-turn','b','b'),out=resolve(s,request,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'newRepair');s=out.state;
 assert.equal(s.worldEvents.recovery.status,'resolved');assert.equal(s.worldEvents.recovery.actor,'b');assert.equal(s.goods.stocks.east.timber,undefined);assert.equal(s.goods.stocks.west.timber,10);assert.equal(s.civilianSettlements.town.infrastructure,90);assert.equal(s.civilianSettlements.town.displaced,10);assert.equal(s.civilianSettlements.town.governance.confidence.east,40);assert.equal(s.civilianSettlements.town.governance.confidence.west,oldConfidence);assert.deepEqual(resolve(s,request,'world').result,out.result);validate(s);
});

test('copper formation registered during play requires appropriation and separates command from treasury',()=>{
 let s=joined();s.economy.currencyUnit='copper';s.economy.balances.east=200;
 s.organisations.east.roles.command={title:'Commander',rank:1,permissions:['command']};s.organisations.east.members.b.role='command';s.organisations.east.members.a.role='leader';
 s.goods={items:{rations:{name:'Rations',kind:'food'}},recipes:{},stocks:{east:{rations:100}}};
 const r=author(s,{militaryCampaigns:{war:{name:'Border defence',sides:['east','west']}},militaryUnits:{eastUnit:{org:'east',commander:'b',name:'East Guard',kind:'infantry',location:'yard',capacity:100,training:80,supplyItem:'rations'}},targets:{muster:{location:'yard',progress:0,context:{actorId:'b',description:'Muster recruits',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},warfare:{campaign:'war',kind:'muster',unit:'eastUnit',count:100,coins:100}}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 assert.equal(turn(s,'b','attempt','muster').result.reason,'no-feasible-goal');
 // Independent finance officer can fund a disclosed local peacetime order.
 let independent=structuredClone(s);independent.organisations.east.roles.finance={title:'Treasurer',rank:1,permissions:['treasury']};independent.organisations.east.members.c={role:'finance',joinedAt:independent.revision,standing:0};independent.actors.c.agency.militaryStrategy={campaigns:['war'],objective:'defend'};independent.actors.c.agency.goals=[];independent.actors.c.agency.routine.nextAt=independent.time;
 const budget=resolve(independent,req(independent,'npc-turn','c','c'),'world');assert.equal(budget.result.status,'committed',JSON.stringify(budget.result));assert.equal(budget.result.npcAction.targetId,'eastUnit-allocate-military');assert.equal(budget.state.economy.balances.east,100);assert.equal(budget.state.economy.militaryFunds.east,100);assert.deepEqual(resolve(budget.state,req(independent,'npc-turn','c','c'),'world'),budget);validate(budget.state);
 const allocate={...req(s,'allocate-military','eastUnit-allocate-military'),inputs:{amount:120}},funded=resolve(s,allocate,'player');
 assert.equal(funded.result.status,'committed',JSON.stringify(funded.result));s=funded.state;assert.equal(s.economy.balances.east,80);assert.equal(s.economy.militaryFunds.east,120);
 assert.deepEqual(resolve(s,allocate,'player'),funded);
 const enlisted=turn(s,'b','attempt','muster');assert.equal(enlisted.result.status,'committed',JSON.stringify(enlisted.result));assert.equal(enlisted.result.military.coinsSpent,100);s=enlisted.state;
 assert.equal(s.economy.balances.east,80);assert.equal(s.economy.militaryFunds.east,20);assert.equal(s.militaryUnits.eastUnit.active,100);
 const release={...req(s,'release-military','eastUnit-release-military'),inputs:{amount:20}},returned=resolve(s,release,'player');
 assert.equal(returned.result.status,'committed',JSON.stringify(returned.result));s=returned.state;assert.equal(s.economy.balances.east,100);assert.equal(s.economy.militaryFunds.east,0);validate(s);
});

test('DA-09 clandestine commission requires actual unlawful service, informed voluntary entry and conserved escrow',()=>{
 let s=setup(true);s.economy.currencyUnit='copper';s.economy.balances.west=20;
 s.actors.b.agency.personality.ambition=95;s.actors.b.agency.personality.compassion=10;
 s.goods={items:{token:{name:'Sealed fictional relic',kind:'material'}},recipes:{},stocks:{a:{},b:{},c:{},east:{},west:{token:1}}};
 s=npcStep(s,'b','set-objective','objective');
 const notice='fact-private-commission',law='fact-relic-law',lead='fact-relic-lead';
 const reg=author(s,{facts:{[notice]:{entityId:'west',kind:'fact',discovery:'narrative',text:'Private commission terms.'},[law]:{entityId:'west',kind:'fact',discovery:'narrative',text:'Unlawful removal is subject to judgment.'},[lead]:{entityId:'west',kind:'fact',discovery:'resolved',text:'A local investigative lead.'}},targets:{
  openCovert:target('west','open-institutional-contract',{contract:'covert-relic',type:'clandestine',title:'Private relic commission',reward:5,opensAt:s.time,closesAt:s.time+1000,knowledge:notice,entries:{east:{objective:'research'}}}),
  illicitWork:{location:'yard',progress:0,goods:{kind:'gather',item:'token',vendor:'west',quantity:1,price:0,cost:0,seconds:5,dc:1,uses:1,theft:{actor:'b'},requiresKnowledge:[notice]},affiliation:{id:'east',roles:['leader'],objective:'research',progress:2,standing:3}},
  fakeWork:{location:'yard',progress:0,affiliation:{id:'east',roles:['leader'],objective:'research',progress:2}}
 },justiceLaws:{relic:{jurisdiction:'west',location:'yard',fact:law,fine:2}},justiceActions:{illicitWork:{law:'relic',kind:'offense',lead,witnesses:['c']}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 for(const actorId of ['b','c']){const r=resolve(s,{requestId:'private-terms-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:[notice,law]}},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;}
 s=npcStep(s,'c','open-institutional-contract','openCovert');
 assert.equal(s.economy.balances.west,15);assert.equal(s.politics.contracts['covert-relic'].escrow,5);assert.equal(view(s,'a','player').institutionalContracts,undefined);
 const control=kind=>Object.keys(s.targets).find(k=>s.targets[k].political?.contract==='covert-relic'&&s.targets[k].political.kind===kind);
 assert.equal(turn(s,'b','gather','illicitWork').result.reason,'no-feasible-goal');
 s=npcStep(s,'b','enter-institutional-contract',control('enter-institutional-contract'));
 const alternative=turn(structuredClone(s),'b','practice','fakeWork');assert.notEqual(alternative.result.npcAction?.targetId,'fakeWork');assert.equal(alternative.state.targets.fakeWork.progress,0);
 const reluctant=structuredClone(s);reluctant.actors.b.agency.goals=[];reluctant.actors.b.agency.personality.compassion=100;reluctant.actors.b.agency.routine.nextAt=reluctant.time;
 assert.equal(resolve(reluctant,req(reluctant,'npc-turn','b','b'),'world').result.reason,'no-feasible-goal');
 s.actors.b.agency.goals=[];s.actors.b.agency.routine.nextAt=s.time;
 const work=resolve(s,req(s,'npc-turn','b','b'),'world');assert.equal(work.result.status,'committed',JSON.stringify(work.result));assert.equal(work.result.npcAction.targetId,'illicitWork');s=work.state;
 assert.equal(s.goods.stocks.b.token,1);assert.equal(s.goods.stocks.west.token??0,0);assert.equal(s.justiceCases.illicitWork.status,'uninvestigated');assert.ok(s.actors.c.knowledge.includes(lead));assert.equal(s.politics.contracts['covert-relic'].finish.institution,'east');
 const before=s.economy.balances.east;s=npcStep(s,'b','claim-institutional-contract',control('claim-institutional-contract'));assert.equal(s.economy.balances.east,before+5);assert.equal(s.politics.contracts['covert-relic'].escrow,0);assert.equal(s.justiceCases.illicitWork.status,'uninvestigated');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});
