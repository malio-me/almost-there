import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld,fillStartingWorld,finishStartingWorld} from './starting-world.mjs';
import {establishedOpeningOptions} from './starting-character.mjs';
import {localMortalWeights,naturalCapabilities} from './species.mjs';
import {familyEligible} from './families.mjs';
import {resolve,validate,view} from './engine.mjs';
import {livelihoodGoals} from './npc-livelihood.mjs';
import {eventView} from './world-events.mjs';
import {civilianGoals,prepareCivilian,applyCivilian,dailyCivilian,advanceCivilians,civilianPressureAt} from './civilian-economy.mjs';
import {localCalendarDate} from './immersion.mjs';
import {advanceNaturalEcology,scopeTotals,changeTerrain,damageHabitatCapacity} from './world-scope.mjs';
import {prepareRecognition,recognised,publishedPrestige} from './institutional-recognition.mjs';
import {opportunityGoals} from './world-routines.mjs';
import {prepareTreatyAccess} from './politics.mjs';
import {prepareRecipeBatch} from './goods.mjs';
import {prepareRunicUse,prepareRunic} from './runic.mjs';
import {prepareMysticism} from './mysticism.mjs';
import {sacredServiceActions} from './starting-world-divine.mjs';
const base={seed:489137,worldRegion:'asteria',physicalEndurance:false};
test('era-dependent society has real species composition, lineage authority and a playable noncanonical settlement',()=>{
 const d=prepareStartingWorld({...base,campaignId:'era-polity-beasts',era:'beasts'}),s=d.state,org='era-polity-authority',loc='era-polity-capital';
 assert.equal(s.world.entities['era-polity'].kind,'kingdom');assert.equal(s.economy.balances[org]+(s.economy.militaryFunds?.[org]??0),100000);
 assert.ok(localMortalWeights(s,loc)['era-velari']>localMortalWeights(s,loc).beastfolk);
 assert.equal(s.actors['era-polity-leader'].living.race,'era-velari');
 assert.ok(naturalCapabilities(s.actors['era-polity-leader'].living,s).includes('climb-rock'));
 assert.equal(familyEligible(s,org,'era-polity-heir'),true);
 assert.equal(familyEligible(s,org,'era-polity-officer'),false);
 assert.ok(s.martial['era-polity-elder'].awake);
 assert.ok(establishedOpeningOptions(s).jobs.some(j=>j.location==='era-polity-village'&&j.profession==='territory-stewardship'));
 const player=finishStartingWorld(d,{playerName:'Dara',playerAge:30,location:loc,creation:{race:'era-velari',origin:'commoner',discipline:'none',family:'none'}});
 assert.equal(player.actors.a.location,loc);assert.equal(player.actors.a.living.race,'era-velari');validate(player);
});
test('enlightened society has divided authority, a real historic Runic installation, faster routes and independent paid engineering',()=>{
 const d=prepareStartingWorld({...base,campaignId:'era-polity-works',era:'enlightenment'}),s=d.state,o=s.organisations['era-polity-authority'];
 assert.deepEqual(o.roles.leader.permissions,['appoint']);assert.deepEqual(o.roles.finance.permissions,['treasury']);assert.deepEqual(o.roles.command.permissions,['command']);
 assert.equal(s.civilianSettlements['era-polity-civilian-capital'].population,7200);
 assert.equal(s.targets['era-polity-village-road'].travel.seconds,900);
 assert.ok(s.economy.professions['aether-engineering']);
 const art=s.runicArtifacts['era-polity-thermal-works'];assert.equal(art.owner,'era-polity-elder');assert.equal(art.proven,true);
 assert.equal(s.runic['era-polity-elder'].order,5);
 const geometry='era-polity-trad-geometry';assert.equal(s.dimensional[geometry+'-mentor'].proofs.length,2);assert.ok(s.organisations[geometry].members[geometry+'-mentor']);assert.equal(s.targets[geometry+'-lesson-1'].opportunity.uses,12);
 // Isolate the existing authored goal in a disposable scheduler fixture.
 // Direct NPC commands must remain rejected; the ordinary autonomous turn
 // selects and pays for the operation instead.
 const npc=s.actors[art.owner];npc.agency.routine.nextAt=s.time;npc.agency.goals=npc.agency.goals.filter(g=>g.targetId==='era-polity-thermal-use');npc.agency.goals[0].priority=100;
 const q={requestId:'test-thermal-work',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:art.owner,intent:'npc-turn',targetId:art.owner};
 const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.ok(r.state.actors[art.owner].mana<s.actors[art.owner].mana);assert.ok(r.state.runicArtifacts['era-polity-thermal-works'].integrity<art.integrity);
 validate(r.state);
});

test('GM can author mixed societies and ancient traditions without fixed era, people or technology templates',()=>{
 const common={title:'Harbour Commonwealth',race:'halfling',secondary:'orc',government:'divided',office:'Harbour chair',profession:'tide-engineering',skill:'sluice-survey',job:'Tide engineer',purpose:'maintaining safe tidal transport',origin:'independent harbour compacts',population:1800,production:35,travel:1800,ancient:'none'};
 const culture={value:'public engineering and the preservation of oral histories',customs:['recite the tide records'],pressures:['competing water rights','disagreement over public infrastructure'],motives:['aid','growth','duty']};
 const era={name:'Age of the Drowned Roads',year:51,customCulture:culture,technical:'abundant',civilisations:[{...common,id:'tide',name:'Orun',capitalName:'Seven Locks',weights:[90,10]},{...common,id:'reed',name:'Mire',race:'orc',secondary:'halfling',government:'dynastic',profession:'reed-medicine',skill:'salve-making',job:'Reed healer',purpose:'preserving local healing knowledge',population:380,production:7,travel:10800,ancient:'soul'}],histories:{'elyndra-world':{periods:['Age of the Drowned Roadmakers','Long Flood'],traditions:['Old songs attribute submerged roads to an unknown people.']}}};
 const d=prepareStartingWorld({...base,campaignId:'era-authored-polities',era}),s=d.state;
 assert.equal(s.world.entities['era-polity-tide-capital'].name,'Seven Locks');
 assert.ok(localMortalWeights(s,'era-polity-tide-capital').halfling>localMortalWeights(s,'era-polity-tide-capital').orc);
 assert.ok(localMortalWeights(s,'era-polity-reed-capital').orc>localMortalWeights(s,'era-polity-reed-capital').halfling);
 assert.deepEqual(s.organisations['era-polity-tide-authority'].roles.finance.permissions,['treasury']);
 assert.ok(familyEligible(s,'era-polity-reed-authority','era-polity-reed-heir'));
 assert.ok(s.economy.professions['tide-engineering']&&s.economy.professions['reed-medicine']);
 assert.equal(s.runicArtifacts?.['era-polity-tide-thermal-works'],undefined);
 assert.match(s.world.facts['fact-era-history-elyndra-world-tradition'].text,/submerged roads/);
 assert.match(s.world.facts['fact-era-history-elyndra-world-culture'].text,/oral histories/);
 assert.notEqual(s.actors['era-polity-tide-leader'].living.name,s.actors['era-polity-reed-leader'].living.name);
 assert.notDeepEqual(s.actors['era-polity-tide-leader'].agency.personality,s.actors['era-polity-reed-leader'].agency.personality);
 validate(s);
});

test('an individually authored ancient apex practitioner uses actual native history rather than a title',()=>{
 const era={name:'Age of Deep Accord',year:305,localEras:{'glassreach-world':'withering'},histories:{'era-polity-deep-region':{era:'Age of the Remembered Shore',year:18,periods:['The Old Passage','The Years of Silence'],traditions:['Households preserve songs of an earlier sea.']}},civilisations:[{id:'deep',base:'cultivation',border:'glassreach-region',borderLocation:'glassreach-haven',ancient:'martial',elder:{name:'Sava of the Long Shore',race:'elf',age:310,history:'Sava developed their own embodied art over generations and adapted to the Glassreach Realm during an extended residence. They later withdrew from public authority to teach independent practitioners.',native:{realm:24,vital:100,adaptedRealm:'glassreach-realm'}}}]};
 const d=prepareStartingWorld({...base,campaignId:'era-contextual-apex',era}),s=d.state,id='era-polity-deep-elder';
 assert.equal(s.actors[id].living.name,'Sava of the Long Shore');assert.ok(s.actors[id].agency);
 assert.equal(s.martial[id].mc01.apex.completed.at(-1),'primordial');assert.equal(s.martial[id].mc01.apex.adaptedRealm,'glassreach-realm');
 assert.ok(s.actors[id].living.health.maxHp>100);
 assert.equal(s.worldScopes['era-polity-deep-region'].parent,'glassreach-world');assert.equal(s.targets['era-polity-deep-approach'].location,'glassreach-haven');assert.equal(s.targets['era-polity-deep-return'].travel.to,'glassreach-haven');
 const player=finishStartingWorld(d,{playerName:'Varo',playerAge:20,location:'era-polity-deep-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.equal(player.actors.a.location,'era-polity-deep-capital');assert.ok(player.actors.a.knowledge.includes('fact-era-history-era-polity-deep-region'));validate(player);
});

test('WG-02 unpublished world filling connects independently authored societies through an actual historical guild and native practitioners',()=>{
 const era={name:'Age of the Salt Compacts',year:82,localEras:{'glassreach-world':'withering'},civilisations:[
 {id:'salt',base:'enlightenment',name:'Namar',capitalName:'Salt Lantern',ancient:'none'},
 {id:'veil',base:'cultivation',name:'Istren',capitalName:'Veil Terrace',border:'glassreach-region',borderLocation:'glassreach-haven',ancient:'soul',elder:{name:'Esh of the Quiet Bell',race:'elf',age:280,history:'Esh preserves the memory of the broken crossings.',native:{stage:8,su:20,essence:12}}}
 ]};
 let draft=prepareStartingWorld({...base,campaignId:'wg02-salt-compacts',era});
 const original=draft.state,loc='era-polity-salt-capital',remote='era-polity-veil-capital',id='salt-archivist',bio='fact-salt-archivist',org='salt-crossing-archive';
 const fill=(inputs,requestId)=>{const s=draft.state,r=fillStartingWorld(draft,{requestId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs});assert.equal(r.result.status,'committed',JSON.stringify(r.result));draft=r.draft;};
 fill({entities:{['person-'+id]:{kind:'person',name:'Teren Ash',summary:'An independent archivist of lost crossings.',links:[{kind:'actor',id},{kind:'entity',id:loc}]},[org]:{kind:'organisation',name:'Archive of Broken Crossings',summary:'An association preserving records from two worlds.',links:[{kind:'entity',id:loc},{kind:'entity',id:remote}]}},facts:{[bio]:{entityId:'person-'+id,kind:'fact',discovery:'narrative',text:'Teren learned Arcane principles while recording the old crossings.'},['fact-'+org]:{entityId:org,kind:'fact',discovery:'narrative',text:'The archive preserves independent accounts from Salt Lantern and Veil Terrace.'}},actors:{[id]:{controller:'world',location:loc,mana:100,attribute:25,proficiency:2,knowledge:[bio,'fact-'+org],living:{name:'Teren Ash',origin:'mortal',health:{hp:100,maxHp:100,injuries:[]}},agency:{personality:{ambition:65,diligence:90,caution:75,compassion:60,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[bio,'fact-'+org],carePolicy:'trusted',routine:{interval:3600,nextAt:original.time+3600}}}},lifecycles:{[id]:{ageSeconds:65*31536000}},arcaneEnroll:{[id]:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:'A'}}},historicalAttainment:{[id]:{fact:bio,native:{arcane:{circle:4,learnedSpells:['academy-luminous-lance','academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance']}}}}},'salt-archive');
 const s=draft.state;assert.equal(s.time,original.time);assert.deepEqual(s.actors.a,original.actors.a);assert.equal(s.world.entities['person-player'],undefined);assert.equal(s.arcane[id].circle,4);assert.ok(s.souls['era-polity-veil-elder'].proofs.includes('refine'));assert.equal(s.world.entities[org].links.length,2);validate(s);
});

test('authored historical elders can use other mortal native paths and establish a functioning local curriculum',()=>{
 const era={name:'Age of the Living Archives',year:211,civilisations:[
 {id:'luminous',base:'enlightenment',ancient:'arcane',elder:{name:'Iven of the Glass Archive',race:'elf',age:180,history:'Iven preserved a learned Arcane repertoire and established an independent school of practice.',native:{circle:4,learnedSpells:['academy-luminous-lance','academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance']},curriculum:[{kind:'ignite',seconds:60,dc:1}]}},
 {id:'living',base:'heroes',ancient:'transmutation',elder:{name:'Tal of the Living Terraces',race:'human',age:65,history:'Tal studied cellular and regenerative architecture and later established a separate profession of care.',native:{stage:4}}}
 ]};
 const draft=prepareStartingWorld({...base,campaignId:'era-native-elders',era}),s=draft.state,loc='era-polity-luminous-capital',org='era-polity-luminous-service',lesson=org+'-native-lesson-1';
 assert.equal(s.arcane['era-polity-luminous-elder'].circle,4);
 assert.equal(s.transmutation['era-polity-living-elder'].proofs.length,4);
 assert.ok(establishedOpeningOptions(s).training.some(t=>t.targetId===lesson&&t.institution===org));
 let player=finishStartingWorld(draft,{playerName:'Rin',playerAge:22,location:loc,creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const act=(intent,targetId)=>{const q={requestId:'era-lesson-'+player.revision,campaignId:player.campaignId,expectedRevision:player.revision,rulesVersion:player.rulesVersion,actorId:'a',intent,targetId};const r=resolve(player,q,'player');if(r.result.status==='committed')player=r.state;return r.result;};
 assert.equal(act('cultivate-arcane',lesson).status,'rejected');
 assert.equal(act('join',org+'-join-capital').status,'committed');
 const ignition=act('cultivate-arcane',lesson);assert.equal(ignition.status,'committed',JSON.stringify(ignition));assert.equal(ignition.success,true);assert.equal(ignition.nativeEnrollment.discipline,'arcane');assert.equal(player.arcane.a.circle,0);assert.equal(player.arcane['era-polity-luminous-elder'].circle,4);
 validate(player);
});

test('independent historical districts have real fiscal authority, finite provision orders and autonomous convoy options',()=>{
 const era={name:'Age of the Divided Stores',year:74,provisions:'scarce',civilisations:[{id:'stores',base:'enlightenment',ancient:'none',population:560,production:4}]};
 const d=prepareStartingWorld({...base,campaignId:'era-civic-stewards',era}),s=d.state,prefix='era-polity-stores',org=prefix+'-authority',leader=prefix+'-leader',finance=prefix+'-officer',capital=prefix+'-civilian-capital',village=prefix+'-civilian-village',market=capital+'-market',food='highmere-grain';
 assert.deepEqual(s.actors[finance].agency.civilianStewardship,[capital,village]);
 assert.equal(s.actors[leader].agency.civilianStewardship,undefined);
 assert.equal(prepareCivilian(s,{actorId:leader},s.targets[capital+'-provision']).reason,'civilian-capability');
 assert.ok(civilianGoals(s,finance).some(g=>g.targetId===capital+'-provision'));
 // Isolate a real independent administrative turn in a disposable fixture;
 // its selected supply action is still determined by the existing planner.
 s.actors[finance].agency.goals=[];s.actors[finance].agency.routine.nextAt=s.time;
 const before={grain:s.goods.stocks[capital][food],market:s.goods.stocks[market][food],money:s.economy.balances[capital],vendor:s.economy.balances[market]},q={requestId:'era-civic-buy',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:finance,intent:'npc-turn',targetId:finance};
 const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 const quote=s.targets[market+'-bulk-buy'].goods,n=r.state;
 assert.equal(n.goods.stocks[capital][food],before.grain+quote.quantity);assert.equal(n.goods.stocks[market][food],before.market-quote.quantity);
 assert.equal(n.economy.balances[capital],before.money-quote.price);assert.equal(n.economy.balances[market],before.vendor+quote.price);
 assert.deepEqual(resolve(n,q,'world').result,r.result);
 // A counterfactual plentiful capital makes a real convoy available; the
 // live policy never assumes that food exists or creates it from a notice.
 const plentiful=structuredClone(n);plentiful.goods.stocks[capital][food]=plentiful.civilianSettlements[capital].storage;
 assert.ok(civilianGoals(plentiful,finance).some(g=>g.targetId===capital+'-convoy'));
 const plan=prepareCivilian(plentiful,{actorId:finance},plentiful.targets[capital+'-convoy']);
 assert.equal(plan.reason,undefined);assert.equal(plan.p.destination,village);
 // An authored willing displaced cohort becomes an independently chosen
 // action rather than an unused player/GM-only order. No named actor moves.
 const migration=structuredClone(plentiful),road=prefix+'-village-road',route=migration.targets[road],notice=migration.targets[capital+'-convoy'].context.requiresKnowledge[0],order='willing-cohort-relocation',c=migration.civilianSettlements[capital],d2=migration.civilianSettlements[village];
 c.resident-=10;c.displaced+=10;migration.goods.stocks[village][food]=d2.storage;
 const input={location:c.location,progress:0,context:{actorId:finance,description:'Escort ten willing displaced residents to prepared shelter.',seconds:route.travel.seconds,cost:route.travel.cost,dc:1,uses:1,requiresKnowledge:[notice],successFacts:[]},warfare:{kind:'relocate-displaced',settlement:capital,org,destination:village,destinationOrg:org,route:road,count:10}};
 const registration=resolve(migration,{requestId:'register-cohort-route',campaignId:migration.campaignId,expectedRevision:migration.revision,rulesVersion:migration.rulesVersion,intent:'gm-register',inputs:{targets:{[order]:input}}},'gm');assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));const ready=registration.state;ready.actors[finance].agency.routine.nextAt=ready.time;ready.actors[finance].agency.goals=[];
 assert.ok(civilianGoals(ready,finance).some(g=>g.targetId===order));const blocked=structuredClone(ready);delete blocked.goods.stocks[village][food];assert.equal(prepareCivilian(blocked,{actorId:finance},blocked.targets[order]).reason,'civilian-capability');
 const move={...q,requestId:'escort-willing-cohort',expectedRevision:ready.revision};const relocated=resolve(ready,move,'world');assert.equal(relocated.result.status,'committed',JSON.stringify(relocated.result));assert.equal(relocated.result.military?.kind,'relocate-displaced',JSON.stringify(relocated.result));const after=relocated.state;
 assert.equal(after.civilianSettlements[capital].population,c.population-10);assert.equal(after.civilianSettlements[capital].displaced,c.displaced-10);assert.equal(after.civilianSettlements[village].population,d2.population+10);assert.equal(after.civilianSettlements[village].displaced,d2.displaced+10);assert.equal(after.civilianSettlements[village].resident,d2.resident);assert.equal(after.goods.stocks[capital][food],ready.goods.stocks[capital][food]-1);assert.equal(after.actors[finance].location,d2.location);assert.equal(after.targets[order].context.uses,0);assert.deepEqual(resolve(after,move,'world').result,relocated.result);validate(after);
 // Voluntary settled residents may move without first being displaced.
 // Reuse the same willing-cohort declaration and the actual route.
 const willing=structuredClone(ready),migrationId='willing-settled-cohort';willing.targets[order].context.uses=0;willing.targets[migrationId]={...structuredClone(input),warfare:{...input.warfare,kind:'relocate-residents',count:5}};willing.civilianSettlements[village].stability=80;willing.civilianSettlements[village].infrastructure=100;validate(willing);
 const eligible=prepareCivilian(willing,{actorId:finance},willing.targets[migrationId]);assert.equal(eligible.reason,undefined);const residentMove={...move,requestId:'escort-settled-cohort'},moved=resolve(willing,residentMove,'world');assert.equal(moved.result.status,'committed',JSON.stringify(moved.result));assert.equal(moved.result.military?.kind,'relocate-residents',JSON.stringify(moved.result));assert.equal(moved.state.civilianSettlements[capital].resident,willing.civilianSettlements[capital].resident-5);assert.equal(moved.state.civilianSettlements[village].resident,willing.civilianSettlements[village].resident+5);assert.equal(moved.state.civilianSettlements[village].displaced,willing.civilianSettlements[village].displaced);validate(moved.state);
 validate(n);
});

test('historical price divergence supports independent diplomacy and an actual merchant journey',()=>{
 const era={name:'Age of the Separated Harvests',year:91,localEras:{'era-polity-rich-region':'cultivation','era-polity-poor-region':'withering'},civilisations:[{id:'rich',base:'enlightenment',ancient:'none',population:560,production:40},{id:'poor',base:'withering',ancient:'none',population:100,production:4}]};
 const draft=prepareStartingWorld({...base,campaignId:'era-regional-trade',era});let s=draft.state;
 const key='era-commerce-2',merchant=key+'-merchant',source='era-polity-rich-leader',receiver='era-polity-poor-leader',buy=key+'-buy',sell=key+'-sell',grain='highmere-grain',src=s.targets[buy].goods.vendor,dst=s.targets[sell].goods.vendor;
 const district='era-polity-poor-civilian-capital',call=district+'-supply-call',negotiation=key+'-negotiation';
 // A depleted market is a counterfactual starting condition confined to
 // this test. Only a real delivery can replenish it during the journey.
 delete s.goods.stocks[dst][grain];validate(s);
 assert.equal(s.politics?.treaties?.[key],undefined);assert.deepEqual(livelihoodGoals(s,merchant),[]);
 const turn=(id,requestId)=>{s.actors[id].agency.routine.nextAt=s.time;const q={requestId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:id,intent:'npc-turn',targetId:id};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;};
 // Counterfactual personalities are confined to this disposable test.
 // Neither acceptance nor refusal is imposed by world generation.
 s.actors[source].agency.goals=[];s.actors[receiver].agency.goals=[];
 Object.assign(s.actors[receiver].agency.personality,{diligence:100,sociability:100,caution:0});
 assert.equal(turn(source,'trade-offer').political?.status,'offered');
 assert.equal(s.worldEvents[negotiation].status,'open');assert.equal(s.worldEvents[call].status,'open');
 assert.equal(eventView(s,receiver).worldEvents.find(e=>e.id===negotiation).status,'open');
 assert.equal(eventView(s,merchant).worldEvents?.some(e=>e.id===call)??false,false);
 assert.equal(prepareCivilian(s,{actorId:receiver},s.targets[district+'-provision']).reason!==undefined,true);
 assert.deepEqual(livelihoodGoals(s,merchant),[]);
 const refusal=structuredClone(s);Object.assign(refusal.actors[receiver].agency.personality,{diligence:0,sociability:0,caution:100});refusal.actors[receiver].agency.routine.nextAt=refusal.time;
 const refused=resolve(refusal,{requestId:'trade-refuse',campaignId:refusal.campaignId,expectedRevision:refusal.revision,rulesVersion:refusal.rulesVersion,actorId:receiver,intent:'npc-turn',targetId:receiver},'world');
 assert.equal(refused.result.political?.status,'rejected');assert.deepEqual(livelihoodGoals(refused.state,merchant),[]);
 assert.equal(refused.state.worldEvents[negotiation].status,'resolved');assert.equal(eventView(refused.state,receiver).worldEvents.find(e=>e.id===negotiation).decision,'rejected');
 assert.equal(turn(receiver,'trade-accept').political?.status,'active');
 // Separate negotiated one-off public relief, on a disposable branch of the
 // accepted charter. Author a disclosed direct road and exact shipment;
 // the existing treaty/transport/civic owners must fund and resolve it.
 const relief=structuredClone(s),from='era-polity-rich-civilian-capital',fromOrg='era-polity-rich-authority',toOrg='era-polity-poor-authority',officer='era-polity-rich-officer',routeId='chartered-relief-road',orderId='chartered-grain-convoy',known='fact-'+key,sourceC=relief.civilianSettlements[from],destC=relief.civilianSettlements[district];
 relief.goods.stocks[from][grain]=sourceC.storage;relief.actors[officer].agency.goals=[];relief.actors[officer].agency.civilianStewardship=[from,district];relief.actors[officer].agency.routine.nextAt=relief.time;relief.actors[officer].knowledge=[...new Set([...relief.actors[officer].knowledge,known])];
 const road={location:sourceC.location,progress:0,travel:{to:destC.location,seconds:300,cost:0,requires:['walk']},treatyAccess:{treaty:key,org:fromOrg}},shipment={location:sourceC.location,progress:0,context:{actorId:officer,description:'Carry agreed emergency food to the receiving district.',seconds:300,cost:0,dc:1,uses:2,requiresKnowledge:[known],successFacts:[]},warfare:{kind:'civilian-convoy',settlement:from,org:fromOrg,destination:district,destinationOrg:toOrg,route:routeId,amount:4}};
 const reg=resolve(relief,{requestId:'register-chartered-relief',campaignId:relief.campaignId,expectedRevision:relief.revision,rulesVersion:relief.rulesVersion,intent:'gm-register',inputs:{targets:{[routeId]:road,[routeId+'-return']:{location:destC.location,progress:0,travel:{to:sourceC.location,seconds:300,cost:0,requires:['walk']},treatyAccess:{treaty:key,org:fromOrg}},[orderId]:shipment}}},'gm');assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));const supply=reg.state;assert.ok(civilianGoals(supply,officer).some(g=>g.targetId===orderId));
 const closed=structuredClone(supply);closed.politics.treaties[key].status='ended';assert.equal(prepareCivilian(closed,{actorId:officer},closed.targets[orderId]).reason,'treaty-access');assert.ok(!civilianGoals(closed,officer).some(g=>g.targetId===orderId));
 const reliefRequest={requestId:'deliver-chartered-relief',campaignId:supply.campaignId,expectedRevision:supply.revision,rulesVersion:supply.rulesVersion,actorId:officer,intent:'npc-turn',targetId:officer};const delivered=resolve(supply,reliefRequest,'world');assert.equal(delivered.result.status,'committed',JSON.stringify(delivered.result));assert.equal(delivered.result.military?.kind,'civilian-convoy',JSON.stringify(delivered.result));assert.equal(delivered.result.military.destinationOrg,toOrg);assert.equal(delivered.state.goods.stocks[from][grain],supply.goods.stocks[from][grain]-4);assert.equal(delivered.state.goods.stocks[district][grain],(supply.goods.stocks[district][grain]??0)+4);assert.equal(delivered.state.actors[officer].location,destC.location);assert.equal(delivered.state.targets[orderId].context.uses,1);assert.deepEqual(resolve(delivered.state,reliefRequest,'world').result,delivered.result);validate(delivered.state);
 const interrupted=structuredClone(delivered.state);interrupted.politics.treaties[key].status='ended';assert.ok(!civilianGoals(interrupted,officer).some(g=>g.targetId===orderId));
 let continuing=delivered.state;for(let leg=0;leg<8&&continuing.targets[orderId].context.uses;leg++){continuing.actors[officer].agency.routine.nextAt=continuing.time;const next={...reliefRequest,requestId:'repeat-chartered-relief-'+leg,expectedRevision:continuing.revision},step=resolve(continuing,next,'world');assert.equal(step.result.status,'committed',JSON.stringify(step.result));continuing=step.state;validate(continuing);}
 assert.equal(continuing.targets[orderId].context.uses,0);assert.equal(continuing.goods.stocks[from][grain],supply.goods.stocks[from][grain]-8);assert.equal(continuing.goods.stocks[district][grain],(supply.goods.stocks[district][grain]??0)+8);
 assert.equal(s.worldEvents[negotiation].status,'resolved');assert.equal(eventView(s,receiver).worldEvents.find(e=>e.id===negotiation).decision,'active');
 const before={src:s.goods.stocks[src][grain],dst:s.goods.stocks[dst][grain]??0,cash:s.economy.balances[merchant],sourceCash:s.economy.balances[src],destCash:s.economy.balances[dst]};
 const q=s.targets[buy].goods.quantity;
 assert.equal(turn(merchant,'trade-buy').success,true);
 assert.equal(s.goods.stocks[src][grain],before.src-q);assert.equal(s.goods.stocks[merchant][grain],q);
 assert.equal(s.economy.balances[merchant],before.cash-s.targets[buy].goods.price);
 const ended=structuredClone(s);ended.actors[receiver].agency.routine.nextAt=ended.time;
 ended.actors[receiver].agency.goals=[{id:'terminate',intent:'end-treaty',targetId:key+'-end-destination',motive:'duty',priority:100,repeat:false,done:false}];
 const terminated=resolve(ended,{requestId:'trade-end',campaignId:ended.campaignId,expectedRevision:ended.revision,rulesVersion:ended.rulesVersion,actorId:receiver,intent:'npc-turn',targetId:receiver},'world');
 assert.equal(terminated.result.political?.status,'ended',JSON.stringify(terminated.result));assert.deepEqual(livelihoodGoals(terminated.state,merchant),[]);
 assert.equal(terminated.state.goods.stocks[merchant][grain],q);assert.equal(s.politics.treaties[key].status,'active');
 const location=s.targets[sell].location;let legs=0;
 while(s.actors[merchant].location!==location&&legs<10){const r=turn(merchant,'trade-leg-'+(++legs));assert.ok(r.movement,JSON.stringify(r));}
 assert.ok(legs>=2);assert.equal(s.actors[merchant].location,location);
 assert.equal(turn(merchant,'trade-sell').success,true);
 assert.equal(s.goods.stocks[dst][grain],before.dst+q);assert.equal(s.goods.stocks[merchant][grain]??0,0);
 assert.equal(s.economy.balances[src],before.sourceCash+s.targets[buy].goods.price);assert.equal(s.economy.balances[dst],before.destCash-s.targets[sell].goods.price);
 assert.equal(s.economy.balances[merchant],before.cash+s.targets[sell].goods.price-s.targets[buy].goods.price);
 // A sale replenishes the finite market, not the civilian granary. The
 // accountable official must still pay for the district's own provisions.
 assert.equal(s.worldEvents[call].status,'open');const reserve=s.goods.stocks[district][grain]??0,money=s.economy.balances[district],marketCash=s.economy.balances[dst],price=s.targets[dst+'-bulk-buy'].goods.price;
 const supplied=turn(receiver,'trade-relief');assert.equal(supplied.military?.kind,'purchase-provisions',JSON.stringify(supplied));assert.equal(supplied.military.transferred,q);
 assert.equal(s.goods.stocks[district][grain],reserve+q);assert.equal(s.goods.stocks[dst][grain]??0,0);assert.equal(s.economy.balances[district],money-price);assert.equal(s.economy.balances[dst],marketCash+price);
 assert.equal(s.worldEvents[call].status,'resolved');assert.equal(s.worldEvents[call].receipt,'trade-relief');validate(s);
});

test('independent polity annals use actual founding and culture, remain publicly readable, and preserve inherited versus explicit calendars',()=>{
 const culture={value:'the independent testimony of river households',pressures:['competing ferry rights','preservation of ancestral records'],motives:['duty','social']};
 const era={name:'Age of River Compacts',year:82,localEras:{'era-polity-ash-region':'withering','glassreach-world':'concord'},histories:{'glassreach-world':{era:'Age of Lantern Roads',year:155,periods:['The Age of Sheltered Passage'],traditions:['The oldest records disagree about the first routes.']}},civilisations:[
  {id:'reed',base:'enlightenment',name:'Reed',culture,ancient:'none'},
  {id:'ash',base:'withering',name:'Ash',ancient:'none'},
  {id:'lamp',base:'cultivation',name:'Lamp',border:'glassreach-region',borderLocation:'glassreach-haven',ancient:'none'}
 ]};
 const d=prepareStartingWorld({...base,campaignId:'era-civic-annals',era}),s=d.state,reed='era-polity-reed',ash='era-polity-ash',annals='era-history-'+reed+'-region',other='era-history-'+ash+'-region';
 assert.match(s.world.facts['fact-'+annals].text,/compact between independent workshops/);
 assert.match(s.world.facts['fact-'+annals+'-culture'].text,/independent testimony of river households/);
 assert.equal(s.calendars[annals],undefined);
 assert.equal(localCalendarDate(s,reed+'-capital').calendar,'common');
 assert.equal(localCalendarDate(s,ash+'-capital').calendar,other);
 assert.equal(localCalendarDate(s,ash+'-village').era,'Age of Withering');
 assert.equal(localCalendarDate(s,'era-polity-lamp-capital').era,'Age of Lantern Roads');
 assert.match(s.world.facts['fact-era-history-era-polity-lamp-region'].text,/Age of Lantern Roads calendar; its opening year is 155/);
 const notice=annals+'-read-village';
 assert.equal(s.targets[notice].location,reed+'-village');
 assert.ok(s.targets[notice].context.successFacts.includes('fact-'+reed+'-authority'));
 assert.ok(!s.targets[notice].context.successFacts.includes('fact-'+reed+'-elder-biography'));
 const resident=finishStartingWorld(d,{playerName:'Mira',playerAge:22,location:ash+'-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none',upbringing:reed+'-region'}});
 assert.ok(resident.actors.a.knowledge.includes('fact-'+annals));
 assert.ok(resident.actors.a.knowledge.includes('fact-'+other));
 assert.ok(!resident.actors.a.knowledge.includes('fact-'+annals+'-tradition'));
 assert.equal(s.actors.a.living.name,'Reserved player slot');
 // A visitor's travel and reading must actually resolve through existing owners.
 let visitor=resident;
 const act=(intent,targetId)=>{const q={requestId:'annals-'+visitor.revision,campaignId:visitor.campaignId,expectedRevision:visitor.revision,rulesVersion:visitor.rulesVersion,actorId:'a',intent,targetId};const r=resolve(visitor,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));visitor=r.state;return r.result;};
 assert.ok(!visitor.actors.a.knowledge.includes('fact-'+reed+'-authority'));
 act('move',ash+'-return');act('move',reed+'-approach');act('move',reed+'-village-road');
 assert.equal(act('attempt',notice).success,true);
 assert.ok(visitor.actors.a.knowledge.includes('fact-'+reed+'-authority'));
 assert.ok(visitor.actors.a.knowledge.includes('fact-'+reed+'-service'));
 assert.ok(!visitor.actors.a.knowledge.includes('fact-'+reed+'-elder-biography'));
 validate(visitor);validate(resident);
});

test('historical institutional instruction has local finite seats shared by independently acting NPCs and players',()=>{
 const era={name:'Age of the Far Schools',year:61,civilisations:[{id:'school',base:'enlightenment',ancient:'arcane',elder:{name:'Eran of the Reed Schools',race:'elf',age:180,history:'Eran established an affiliated village curriculum so local guild workers could study preserved Arcane principles.',native:{circle:4,learnedSpells:['academy-luminous-lance','academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance']},curriculum:[{kind:'ignite',seconds:60,dc:1,at:'village',opportunity:{opensAt:0,closesAt:86400,uses:1,priority:100}}]}}]};
 const d=prepareStartingWorld({...base,campaignId:'era-finite-instruction',era}),prefix='era-polity-school',org=prefix+'-service',loc=prefix+'-village',lesson=org+'-native-lesson-1',student=prefix+'-artisan',elder=prefix+'-elder';
 const opening=finishStartingWorld(d,{playerName:'Lira',playerAge:22,location:loc,creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.equal(opening.targets[lesson].location,loc);assert.equal(opening.targets[lesson].opportunity.uses,1);
 assert.equal(opening.arcane[student],undefined);assert.equal(opening.arcane.a,undefined);assert.equal(opening.arcane[elder].circle,4);
 const act=(s,intent,targetId,actorId='a')=>resolve(s,{requestId:'finite-'+s.revision+'-'+actorId+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId},actorId==='a'?'player':'world');
 assert.equal(act(opening,'cultivate-arcane',lesson).result.status,'rejected');
 const admitted=act(opening,'join',org+'-join-village');assert.equal(admitted.result.status,'committed',JSON.stringify(admitted.result));
 const playerFirst=act(admitted.state,'cultivate-arcane',lesson);assert.equal(playerFirst.result.success,true,JSON.stringify(playerFirst.result));
 assert.equal(playerFirst.result.nativeEnrollment.discipline,'arcane');assert.equal(playerFirst.state.targets[lesson].opportunity.uses,0);assert.equal(playerFirst.state.arcane.a.circle,0);assert.equal(playerFirst.state.arcane[student],undefined);
 // Counterfactual independent NPC selection in a disposable copy.
 const npcFirst=structuredClone(admitted.state);npcFirst.actors[student].agency.goals=[];npcFirst.actors[student].agency.routine.nextAt=npcFirst.time;Object.assign(npcFirst.actors[student].agency.personality,{ambition:100,diligence:100});
 const selected=act(npcFirst,'npc-turn',student,student);assert.equal(selected.result.success,true,JSON.stringify(selected.result));
 assert.equal(selected.result.nativeEnrollment?.discipline,'arcane',JSON.stringify(selected.result));
 assert.equal(selected.state.arcane[student].circle,0);assert.equal(selected.state.targets[lesson].opportunity.uses,0);
 assert.equal(act(selected.state,'cultivate-arcane',lesson).result.status,'rejected');assert.equal(selected.state.arcane.a,undefined);
 const expired=structuredClone(admitted.state);expired.targets[lesson].opportunity.closesAt=expired.time;
 assert.equal(act(expired,'cultivate-arcane',lesson).result.status,'rejected');assert.equal(expired.arcane.a,undefined);
 validate(playerFirst.state);validate(selected.state);assert.equal(d.state.actors.a.living.name,'Reserved player slot');
});

test('an ancient guild earns civic recognition through an actual native application and an independent political decision',()=>{
 const era={name:'Age of the Public Works',year:93,civilisations:[{id:'works',base:'enlightenment',civicRecognition:true}]};
 const draft=prepareStartingWorld({...base,campaignId:'era-earned-civic-recognition',era});
 const prefix='era-polity-works',org=prefix+'-service',authority=prefix+'-authority',elder=prefix+'-elder',leader=prefix+'-leader',site=prefix+'-thermal-works',key=prefix+'-civic-recognition',petition=key+'-petition';
 const s=draft.state,objective=()=>s.organisations[org].objectives['civic-service'];
 assert.equal(objective().progress,0);assert.equal(s.politics?.recognitions?.[key],undefined);
 assert.equal(s.organisations[authority].members[elder],undefined);
 assert.equal(prepareRecognition(s,s.actors[elder],s.targets[petition],{actorId:elder},s.targets[petition].political).reason,'recognition-unavailable');
 const act=(state,actorId,id)=>{state.actors[actorId].agency.routine.nextAt=state.time;const q={requestId:id,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};const r=resolve(state,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.deepEqual(resolve(r.state,q,'world').result,r.result);return r;};
 const sample=finishStartingWorld(draft,{playerName:'Cera',playerAge:22,location:prefix+'-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});sample.actors[elder].agency.goals=sample.actors[elder].agency.goals.filter(g=>g.targetId===prefix+'-thermal-use');sample.actors[elder].agency.goals[0].priority=100;
 const before={mana:sample.actors[elder].mana,integrity:sample.runicArtifacts[site].integrity};
 const service=act(sample,elder,'civic-native-service');assert.equal(service.result.success,true,JSON.stringify(service.result));assert.equal(service.result.affiliation?.objective,'civic-service');assert.equal(service.result.affiliation.complete,true);
 assert.ok(service.state.actors[elder].mana<before.mana);assert.ok(service.state.runicArtifacts[site].integrity<before.integrity);
 assert.equal(service.state.politics?.recognitions?.[key],undefined);
 const proposed=act(service.state,elder,'civic-petition');assert.equal(proposed.result.political?.status,'pending',JSON.stringify(proposed.result));
 assert.equal(proposed.state.targets[petition].opportunity.uses,0);
 const branch=structuredClone(proposed.state);branch.actors[leader].agency.goals=[];Object.assign(branch.actors[leader].agency.personality,{diligence:0,sociability:0,caution:100});
 const refused=act(branch,leader,'civic-refusal');assert.equal(refused.result.political?.status,'refused',JSON.stringify(refused.result));assert.equal(recognised(refused.state,key,org,authority),false);
 const accepting=structuredClone(proposed.state);accepting.actors[leader].agency.goals=[];Object.assign(accepting.actors[leader].agency.personality,{diligence:100,sociability:100,caution:0});
 const granted=act(accepting,leader,'civic-recognition');assert.equal(granted.result.political?.status,'granted',JSON.stringify(granted.result));assert.equal(recognised(granted.state,key,org,authority),true);
 assert.ok(granted.state.actors[elder].knowledge.includes(granted.result.political.fact));assert.equal(granted.state.organisations[authority].members[elder],undefined);assert.equal(granted.state.runic[elder].order,5);
 const edition=act(granted.state,leader,'civic-register');assert.equal(edition.result.political?.kind,'publish-prestige',JSON.stringify(edition.result));assert.equal(edition.result.political.entries[0].institution,org);
 assert.equal(publishedPrestige(edition.state,'a').length,0);
 const read=(state,publication,id)=>{const r=resolve(state,{requestId:id,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',intent:'attempt',targetId:publication.edition+'-read'},'player');assert.equal(r.result.success,true,JSON.stringify(r.result));return r.state;};
 const known=read(edition.state,edition.result.political,'read-civic-register');assert.equal(publishedPrestige(known,'a')[0].entries[0].institution,org);
 const control=Object.entries(known.targets).find(([,t])=>t.political?.recognition===key&&t.political.kind==='revoke-recognition')[0];
 const choice=structuredClone(known);choice.actors[leader].agency.goals=[{id:'reconsider-civic-honour',targetId:control,intent:'revoke-recognition',motive:'duty',priority:100,repeat:false,done:false}];
 const revoked=act(choice,leader,'civic-revocation');assert.equal(revoked.result.political?.status,'revoked',JSON.stringify(revoked.result));assert.equal(recognised(revoked.state,key,org,authority),false);
 const updated=act(revoked.state,leader,'updated-civic-register');assert.equal(updated.result.political?.kind,'publish-prestige',JSON.stringify(updated.result));assert.equal(updated.result.political.entries.length,0);assert.equal(publishedPrestige(updated.state,'a')[0].entries.length,1);
 const current=read(updated.state,updated.result.political,'read-updated-civic-register');assert.equal(publishedPrestige(current,'a')[0].entries.length,0);assert.ok(current.world.facts[edition.result.political.fact]);assert.ok(current.world.facts[granted.result.political.fact]);
 assert.equal(objective().progress,0);validate(refused.state);validate(current);
});

test('the optional civic charter also supports ordinary institutions without granting native enrollment',()=>{
 const d=prepareStartingWorld({...base,campaignId:'era-ordinary-civic-recognition',era:{name:'Age of the Commons',year:20,civilisations:[{id:'commons',base:'heroes',ancient:'none',civicRecognition:true},{id:'free',base:'heroes',ancient:'none'}]}});
 const s=d.state,prefix='era-polity-commons',org=prefix+'-service',elder=prefix+'-elder',task=org+'-civic-service';
 assert.equal(s.organisations[org].objectives['civic-service'].progress,0);assert.equal(s.targets[task].profession.kind,'work');
 assert.equal(s.organisations['era-polity-free-service'].objectives['civic-service'],undefined);
 s.actors[elder].agency.goals=s.actors[elder].agency.goals.filter(g=>g.targetId===task);s.actors[elder].agency.goals[0].priority=100;s.actors[elder].agency.routine.nextAt=s.time;
 const r=resolve(s,{requestId:'ordinary-civic-work',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:elder,intent:'npc-turn',targetId:elder},'world');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));assert.equal(r.result.affiliation?.complete,true);
 assert.equal(r.state.organisations[org].objectives['civic-service'].progress,1);assert.ok(r.state.economy.balances[elder]>s.economy.balances[elder]);assert.equal(r.state.martial[elder],undefined);validate(r.state);
});

test('historical guild service can lead to foreign recognition, independently ratified trade and finite exchange through ordinary routes',()=>{
 const era={name:'Age of the Border Charters',year:57,civilisations:[{id:'forge',base:'enlightenment',civicRecognition:true},{id:'shore',base:'heroes',ancient:'none'}]};
 let d=prepareStartingWorld({...base,campaignId:'era-foreign-recognition',era});
 const source='era-polity-forge',dest='era-polity-shore',guild=source+'-service',foreign=dest+'-authority',elder=source+'-elder',leader=dest+'-leader',loc=dest+'-capital',policy='fact-foreign-works-charter',honour='foreign-works-recognition',treaty='foreign-works-trade';
 const petition='foreign-works-petition',offer='foreign-works-offer',ratify='foreign-works-ratify',refuse='foreign-works-refuse',purchase='foreign-works-purchase';
 const fill=(intent,inputs,id)=>{const s=d.state,r=fillStartingWorld(d,{requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs});assert.equal(r.result.status,'committed',JSON.stringify(r.result));d=r.draft;};
 const political=(org,kind,extra,priority=100)=>({location:loc,progress:0,political:{org,kind,seconds:30,cost:0,uses:1,...extra},opportunity:{intent:kind,motive:'duty',priority,knowledge:policy,opensAt:0,closesAt:30*86400,uses:1}});
 const quote=d.state.targets[dest+'-civilian-capital-market-buy'].goods;
 fill('gm-register',{facts:{[policy]:{entityId:foreign,text:'The Shore authority invites independent guilds with demonstrated public works to petition for recognition. A separate trade agreement may follow.',kind:'fact',discovery:'narrative'}},targets:{
  [petition]:political(guild,'petition-recognition',{recognition:honour,issuer:foreign,objective:'civic-service',minimumStanding:2,title:'Recognised foreign works',knowledge:policy}),
  [offer]:political(guild,'propose-treaty',{treaty,other:foreign,type:'trade',terms:'Members of the recognised guild may purchase grain through the foreign market.',requiresRecognition:honour}),
  [ratify]:political(foreign,'ratify-treaty',{treaty}),[refuse]:political(foreign,'reject-treaty',{treaty}),
  [purchase]:{location:loc,progress:0,goods:{...structuredClone(quote),requiresKnowledge:[policy]},treatyAccess:{treaty,org:guild},opportunity:{intent:'buy',motive:'duty',priority:95,knowledge:policy,opensAt:0,closesAt:30*86400,uses:1}},
  'foreign-works-end':{location:loc,progress:0,political:{org:foreign,kind:'end-treaty',treaty,seconds:30,cost:0,uses:1}}
 }},'foreign-register');
 for(const actorId of [elder,leader])fill('gm-reveal',{actorId,facts:[policy]},'foreign-disclose-'+actorId);
 let s=d.state;
 assert.ok(!opportunityGoals(s,s.actors[elder]).some(g=>g.targetId===petition));assert.equal(s.politics?.treaties?.[treaty],undefined);
 const turn=(state,actorId,id)=>{state.actors[actorId].agency.routine.nextAt=state.time;const q={requestId:id,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};const r=resolve(state,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r;};
 s.actors[elder].agency.goals=s.actors[elder].agency.goals.filter(g=>g.targetId===source+'-thermal-use');s.actors[elder].agency.goals[0].priority=100;
 Object.assign(s.actors[elder].agency.personality,{ambition:0,diligence:100,caution:20});
 const completed=turn(s,elder,'foreign-service');assert.equal(completed.result.affiliation?.complete,true,JSON.stringify(completed.result));s=completed.state;
 assert.ok(opportunityGoals(s,s.actors[elder]).some(g=>g.targetId===petition));
 // A remote official's absence is not secretly known to a representative.
 const absent=structuredClone(s);absent.actors[leader].location=dest+'-village';
 const departure=turn(s,elder,'foreign-departure'),counterfactual=turn(absent,elder,'foreign-departure-absent');
 assert.ok(departure.result.movement,JSON.stringify(departure.result));assert.deepEqual(counterfactual.result.movement,departure.result.movement);s=departure.state;
 let legs=1;while(s.actors[elder].location!==loc&&legs<10){const r=turn(s,elder,'foreign-leg-'+(++legs));assert.ok(r.result.movement,JSON.stringify(r.result));s=r.state;}
 assert.equal(s.actors[elder].location,loc);assert.ok(legs>=2);
 assert.equal(prepareTreatyAccess(s,s.targets[purchase],elder).reason,'treaty-access');
 const pending=turn(s,elder,'foreign-petition');assert.equal(pending.result.political?.status,'pending',JSON.stringify(pending.result));s=pending.state;
 const hostile=structuredClone(s);hostile.actors[leader].agency.goals=[];Object.assign(hostile.actors[leader].agency.personality,{diligence:0,sociability:0,caution:100});
 assert.equal(turn(hostile,leader,'foreign-refusal').result.political?.status,'refused');
 s.actors[leader].agency.goals=[];Object.assign(s.actors[leader].agency.personality,{diligence:100,sociability:100,caution:0});
 const granted=turn(s,leader,'foreign-grant');assert.equal(granted.result.political?.status,'granted',JSON.stringify(granted.result));s=granted.state;
 assert.equal(s.organisations[foreign].members[elder],undefined);assert.equal(s.politics?.treaties?.[treaty],undefined);
 const proposed=turn(s,elder,'foreign-offer');assert.equal(proposed.result.political?.status,'offered',JSON.stringify(proposed.result));s=proposed.state;
 assert.equal(prepareTreatyAccess(s,s.targets[purchase],elder).reason,'treaty-access');
 const agreed=turn(s,leader,'foreign-ratify');assert.equal(agreed.result.political?.status,'active',JSON.stringify(agreed.result));s=agreed.state;
 const before={coins:s.economy.balances[elder],vendor:s.economy.balances[quote.vendor],stock:s.goods.stocks[quote.vendor][quote.item],personal:s.goods.stocks[elder][quote.item]??0};
 const bought=turn(s,elder,'foreign-buy');assert.equal(bought.result.success,true,JSON.stringify(bought.result));s=bought.state;
 assert.equal(s.economy.balances[elder],before.coins-quote.price);assert.equal(s.economy.balances[quote.vendor],before.vendor+quote.price);
 assert.equal(s.goods.stocks[quote.vendor][quote.item],before.stock-quote.quantity);assert.equal(s.goods.stocks[elder][quote.item],before.personal+quote.quantity);
 s.actors[leader].agency.goals=[{id:'end-foreign-trade',targetId:'foreign-works-end',intent:'end-treaty',motive:'duty',priority:100,repeat:false,done:false}];
 const ended=turn(s,leader,'foreign-end');assert.equal(ended.result.political?.status,'ended',JSON.stringify(ended.result));assert.equal(prepareTreatyAccess(ended.state,ended.state.targets[purchase],elder).reason,'treaty-access');assert.equal(recognised(ended.state,honour,guild,foreign),true);validate(ended.state);
});


test('historically independent traditions within a polity possess separate living masters, finite lessons and local access',()=>{
 const era={name:'Age of Competing Disciplines',year:108,education:'scarce',civilisations:[{id:'roads',base:'cultivation',ancient:'none',traditions:[
  {id:'stars',system:'arcane',name:'Star Readers',mentor:'Ilan Star',race:'elf',age:150,history:'Preserves a repertoire recovered from older teaching houses.',native:{circle:4,learnedSpells:['academy-luminous-lance','academy-flame-lance','academy-focused-lance','academy-extended-lance','academy-shaped-lance','academy-stable-lance']},curriculum:[{kind:'ignite',seconds:60,dc:1}]},
  {id:'stone',system:'dimensional',name:'Stone Surveyors',race:'human',age:55,history:'Preserves local orientation and survey methods.',native:{attainment:2},at:'village',curriculum:[{kind:'awaken',seconds:60,dc:1}]}
 ]},{id:'silent',base:'withering',ancient:'none',traditions:[],remnants:[{id:'forge',name:'The Silent Forge',period:'Age of Living Steel',history:'The workshops collapsed during the last migration.',finding:'Maker marks and a preserved lighting diagram identify a former guild whose institutions no longer survive.',travel:300,dc:1,salvage:{item:'continental-inscription-plate',quantity:2},runicManual:{name:'Silent Forge Lamp',glyphs:['light-illuminate'],material:'continental-inscription-plate'},exercises:[{system:'arcane',practice:{kind:'ignite',seconds:60,dc:1}}]}]}]};
 const d=prepareStartingWorld({...base,campaignId:'era-native-traditions',era}),s=d.state,a='era-polity-roads-trad-stars',b='era-polity-roads-trad-stone';
 assert.equal(s.arcane[a+'-mentor'].circle,4);assert.equal(s.dimensional[b+'-mentor'].proofs.length,2);
 assert.ok(s.actors[a+'-mentor'].agency);assert.ok(s.actors[b+'-mentor'].agency);assert.ok(!s.organisations[a].members[b+'-mentor']);assert.ok(!s.organisations[b].members[a+'-mentor']);assert.ok(!Object.keys(s.organisations).some(k=>k.startsWith('era-polity-silent-trad-')));
 assert.equal(s.targets[a+'-lesson-1'].opportunity.uses,1);assert.equal(s.targets[b+'-lesson-1'].location,'era-polity-roads-village');
 let n=finishStartingWorld(d,{playerName:'Arin',playerAge:24,location:'era-polity-roads-capital',creation:{race:'human',origin:'commoner',discipline:'arcane',family:'none'}});
 const act=(intent,targetId)=>{const r=resolve(n,{requestId:'tradition-'+n.revision+'-'+targetId,campaignId:n.campaignId,rulesVersion:n.rulesVersion,expectedRevision:n.revision,actorId:'a',intent,targetId},'player');if(r.result.status==='committed')n=r.state;return r.result;};
 assert.equal(act('cultivate-arcane',a+'-lesson-1').status,'rejected');assert.equal(act('join',a+'-join').status,'committed');const lesson=act('cultivate-arcane',a+'-lesson-1');assert.equal(lesson.status,'committed',JSON.stringify(lesson));assert.equal(lesson.success,true);assert.equal(n.arcane.a.circle,0);assert.equal(n.targets[a+'-lesson-1'].opportunity.uses,0);assert.equal(n.targets[b+'-lesson-1'].opportunity.uses,1);assert.equal(n.arcane[a+'-mentor'].circle,4);validate(n);
 const ruin='era-polity-silent-rem-forge';n=finishStartingWorld(d,{playerName:'Sera',playerAge:24,location:'era-polity-silent-village',creation:{race:'human',origin:'commoner',discipline:'runic',family:'none'}});assert.ok(!n.actors.a.knowledge.includes('fact-'+ruin+'-finding'));assert.equal(act('move',ruin+'-road').status,'committed');assert.equal(act('gather',ruin+'-salvage').status,'rejected');assert.equal(act('cultivate-runic',ruin+'-glyph-1').status,'rejected');assert.equal(act('cultivate-runic',ruin+'-draft-pattern').status,'rejected');assert.equal(act('attempt',ruin+'-survey').success,true);assert.equal(n.runic.a.patterns[ruin+'-design'],undefined);assert.equal(n.runicArtifacts?.[ruin+'-surface'],undefined);assert.ok(n.actors.a.knowledge.includes('fact-'+ruin+'-finding'));assert.equal(act('gather',ruin+'-salvage').success,true);assert.equal(n.goods.stocks[ruin]['continental-inscription-plate'],1);assert.equal(n.goods.stocks.a['continental-inscription-plate'],1);
 const law=n.runicLaws['foundation-runic'],pattern=ruin+'-design';
 assert.equal(n.runicPatterns[pattern].manual,'fact-'+ruin+'-finding');
 assert.equal(act('cultivate-runic',ruin+'-draft-pattern').status,'rejected');
 for(let i=0;i<12&&(n.runic.a.study['light-illuminate']??0)<law.glyphs['light-illuminate'].study;i++)assert.equal(act('cultivate-runic',ruin+'-glyph-1').status,'committed');
 assert.equal(n.runic.a.study['light-illuminate'],law.glyphs['light-illuminate'].study);
 assert.equal(act('cultivate-runic',ruin+'-draft-pattern').success,true);
 assert.equal(act('cultivate-runic',ruin+'-inscribe').status,'rejected');
 for(let i=0;i<12&&n.runic.a.patterns[pattern]<law.mastery;i++)assert.equal(act('cultivate-runic',ruin+'-practice-pattern').status,'committed');
 assert.equal(n.runic.a.patterns[pattern],law.mastery);assert.equal(act('cultivate-runic',ruin+'-inscribe').success,true);assert.equal(n.runicArtifacts[ruin+'-surface'].owner,'a');assert.equal(n.runicArtifacts[ruin+'-surface'].proven,false);assert.equal(n.goods.stocks.a['continental-inscription-plate'],undefined);assert.equal(n.runic.a.order,0);assert.equal(act('move',ruin+'-return').status,'committed');validate(n);
});


test('historical bloodlines survive outside political authority and transmit actual dormant native inheritance through descent',()=>{
 const trait='soul-heritage-essence-legendary',era={name:'Age of the Remaining Houses',year:207,civilisations:[{id:'ashes',base:'withering',ancient:'none',lineages:[{id:'remnant',name:'House of the Quiet Shore',race:'human',founderAge:74,descendantAge:43,history:'A household surviving the dissolution of an ancient school.',constitution:trait}]}]};
 const d=prepareStartingWorld({...base,campaignId:'historical-lineage',era}),s=d.state,house='era-polity-ashes-lineage-remnant',parent=house+'-child',elder=house+'-elder',loc='era-polity-ashes-village';
 assert.deepEqual(s.kinship[parent].parents,[elder]);assert.equal(s.families[house].law[0].constitution,trait);assert.equal(s.families[house].succession,undefined);assert.equal(s.organisations[house],undefined);
 for(const id of [elder,parent]){assert.equal(s.actors[id].living.development.constitutions[0].id,trait);assert.equal(s.actors[id].living.development.constitutions[0].expression,'dormant');assert.equal(s.souls[id],undefined);assert.equal(view(s,id,'world').inheritances,undefined);}
 assert.ok(establishedOpeningOptions(s).families.some(f=>f.id===house&&!f.noble));
 const n=finishStartingWorld(d,{playerName:'Ira',playerAge:20,location:loc,creation:{origin:'commoner',familyId:house,parents:[parent],discipline:'soul'}});
 assert.deepEqual(n.kinship.a.parents,[parent]);assert.equal(n.actors.a.living.development.constitutions[0].id,trait);assert.equal(n.actors.a.living.development.constitutions[0].expression,'dormant');assert.equal(n.inheritanceDraws.a[0].trait,null);assert.equal(n.souls.a.proofs.length,0);assert.equal(view(n,'a','player').inheritances,undefined);assert.ok(!Object.values(n.supremeBirths??{}).some(e=>e.child==='a'));validate(n);
});


test('a civilisation can preserve an ancient independent nonmortal witness and its actual territorial authority',()=>{
 const era={name:'Age of the Last Witnesses',year:301,civilisations:[{id:'shelf',base:'withering',ancient:'none',remnants:[{id:'court',name:'The Listening Court',period:'Age of White Stone',history:'The former city fell and its old court now lies beyond the village.',finding:'The oldest inscriptions record a council of beings that predated the current polity.',travel:180,dc:1,survivor:{name:'Oral of the White Court',speciesName:'White Court colossi',speciesHistory:'Ancient mineral-bodied creatures that inhabited the old city before its decline.',family:'stone-colossus',population:2,age:2700,history:'Oral remembers the old council and developed spiritual perception through centuries of independent practice.',anatomy:['shell','head','limbs','heart'],hp:800,mana:100,attribute:32,personality:[35,84,20,78,80],system:'soul',native:{stage:8,su:20,essence:12},focus:'spiritual-perception',talent:'S'}}]}]};
 const d=prepareStartingWorld({...base,campaignId:'era-last-witness',era}),site='era-polity-shelf-rem-court',guardian=site+'-survivor',region='era-polity-shelf-region',species=site+'-species';
 assert.equal(d.state.biospheres[region].populations[species],2);assert.equal(d.state.actors[guardian].living.origin,'wildlife');assert.equal(d.state.lifecycles[guardian].ageSeconds,2700*365*86400);assert.ok(d.state.souls[guardian].proofs.includes('refine'));assert.ok(d.state.actors[guardian].agency);assert.ok(!Object.values(d.state.organisations).some(o=>o.members[guardian]));
 let s=finishStartingWorld(d,{playerName:'Ria',playerAge:24,location:'era-polity-shelf-village',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const act=(intent,targetId)=>{const r=resolve(s,{requestId:'witness-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},'player');if(r.result.status==='committed')s=r.state;return r.result;};
 assert.equal(act('move',site+'-road').status,'committed');assert.equal(act('attempt',site+'-survey').status,'rejected');assert.equal(act('interact','greet-'+guardian).social.outcome,'welcomed');const permission=act('interact',site+'-pass');assert.equal(permission.social.outcome,'shared');assert.equal(permission.creaturePassage.creature,guardian);assert.equal(act('attempt',site+'-survey').success,true);assert.ok(s.actors.a.knowledge.includes('fact-'+site+'-finding'));assert.equal(s.biospheres[region].populations[species],2);assert.equal(s.souls[guardian].proofs.length,d.state.souls[guardian].proofs.length);validate(s);
});


test('historical divine existence and domain attainment do not predetermine contemporary worship or patronage',()=>{
 const era={name:'Age of the Broken Sanctuaries',year:307,civilisations:[{id:'bells',base:'withering',ancient:'none',sacredTraditions:[{id:'echo',name:'Elyra of the Old Bells',aspect:'Remembering lost settlements',concept:'memory',custodian:'Keeper of the Archive',age:1600,history:'Elyra established divine existence and a domain before the former city was abandoned.',rank:4,deu:500,at:'village'}]}]};
 const d=prepareStartingWorld({...base,campaignId:'era-sacred-history',era}),slug='era-polity-bells-sac-echo',god='deity-'+slug,org='power-'+slug,leader=org+'-leader',worker=org+'-worker',domain='domain-'+slug,loc='era-polity-bells-village',s=d.state;
 assert.equal(s.lifecycles[god].ageSeconds,1600*365*86400);assert.equal(s.divineFirmaments[god].proofs.length,4);assert.equal(s.divineFirmaments[god].domain,domain);assert.equal(s.divineFirmaments[god].deu,500);assert.equal(s.patronages[god].status,'unrecognised');assert.equal(s.patronages[god].organisation,org);assert.equal(s.actors[worker].location,loc);assert.equal(s.mysticism[worker].proofs.length,0);assert.equal(s.patronageFaith?.[worker],undefined);assert.equal(s.divinities[god].dp,0);assert.ok(!s.organisations['era-polity-bells-authority'].members[leader]);
 // Independent actual actions, not an inferred historic or present consent.
 let n=structuredClone(s);
 const turn=(actor,target)=>{const a=n.actors[actor];a.agency.goals=a.agency.goals.filter(g=>g.targetId===target);a.agency.routine.nextAt=n.time;const r=resolve(n,{requestId:'sacred-'+actor+'-'+n.revision,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));n=r.state;return r.result;};
 turn(god,slug+'-offer');assert.equal(n.patronages[god].status,'offered');assert.equal(n.patronageFaith?.[worker],undefined);turn(leader,slug+'-recognise');assert.equal(n.patronages[god].status,'recognised');assert.equal(n.patronageFaith?.[worker],undefined);assert.equal(n.mysticism[worker].proofs.length,0);validate(n);
});


test('historical regional ecology and local food survive creation as distinct living material conditions',()=>{
 const era={name:'Age of the Salt Gardens',year:416,civilisations:[{id:'salt',base:'withering',ancient:'none',crop:{name:'Saltroot tubers',history:'After the old flood, residents developed salt-tolerant crops instead of grain.'},ecology:{description:'The old forest vanished beneath the salt marsh. Only the surviving marsh species reproduce here.',capacity:120,species:[{id:'reed',name:'Salt reed',history:'A surviving marsh producer.',family:'plant',population:40,reproduction:3},{id:'grazer',name:'Reed grazer',history:'An animal that feeds on salt reeds.',family:'marsh-grazer',population:8,prey:'reed',daily:2,reproduction:1},{id:'oldtree',name:'Silver canopy',history:'A former forest species no longer surviving in the region.',family:'plant',population:0,reproduction:4}]}},{id:'grain',base:'enlightenment',ancient:'none'}]};
 const d=prepareStartingWorld({...base,campaignId:'era-salt-gardens',era}),s=d.state,region='era-polity-salt-region',prey='era-polity-salt-eco-reed',grazer='era-polity-salt-eco-grazer',extinct='era-polity-salt-eco-oldtree',crop='era-polity-salt-crop',district='era-polity-salt-civilian-capital',market=district+'-market';
 assert.equal(s.biospheres[region].capacity,120);assert.deepEqual(s.biospheres[region].populations,{[prey]:40,[grazer]:8});assert.ok(s.wildSpecies[extinct]);assert.equal(scopeTotals(s,region).population,48);assert.equal(s.civilianSettlements[district].food,crop);assert.equal(s.goods.items[crop].kind,'food');assert.ok(s.goods.stocks[district][crop]>0);assert.equal(s.targets[market+'-buy'].goods.item,crop);assert.equal(s.civilianSettlements['era-polity-grain-civilian-capital'].food,'highmere-grain');assert.ok(!Object.keys(s.targets).some(k=>k.startsWith('era-commerce-')&&s.targets[k].goods?.item===crop));
 const future=structuredClone(s);future.time+=86400;advanceNaturalEcology(future,s.time,new Set([region]));assert.equal(future.biospheres[region].populations[prey],41);assert.equal(future.biospheres[region].populations[grazer],9);assert.equal(future.biospheres[region].populations[extinct],undefined);assert.deepEqual(future.biospheres['era-polity-grain-region'],s.biospheres['era-polity-grain-region']);
 let n=finishStartingWorld(d,{playerName:'Mira',playerAge:24,location:'era-polity-salt-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});const q={requestId:'buy-saltroots',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'buy',targetId:market+'-buy'},r=resolve(n,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.state.goods.stocks.a[crop],(n.goods.stocks.a[crop]??0)+4);assert.equal(r.state.goods.stocks[market][crop],n.goods.stocks[market][crop]-4);validate(r.state);
});


test('historical destruction and recovery are distinct within a polity and use actual civilian stocks and conditions',()=>{
 const era={name:'Age of the Shattered Causeways',year:402,civilisations:[{id:'causeway',base:'enlightenment',ancient:'none',districts:{capital:{population:100,production:20,reserveDays:2,marketDays:0,displaced:40,infrastructure:40,stability:35,confidence:25,grievances:70,history:'A flood destroyed the old capital and displaced many households.'},village:{population:100,production:20,reserveDays:8,infrastructure:100,stability:80}},reconstruction:{material:'continental-inscription-plate',stock:10,reclaim:true}}]};
 const d=prepareStartingWorld({...base,campaignId:'era-shattered-causeways',era}),s=d.state,p='era-polity-causeway',cap=p+'-civilian-capital',village=p+'-civilian-village',org=p+'-authority',finance=p+'-officer',food=s.civilianSettlements[cap].food,material='continental-inscription-plate',a=s.civilianSettlements[cap],b=s.civilianSettlements[village];
 assert.equal(a.resident,60);assert.equal(a.displaced,40);assert.equal(a.infrastructure,40);assert.equal(a.governance.confidence[org],25);assert.equal(a.governance.grievances,70);assert.equal(b.resident,100);assert.equal(b.infrastructure,100);assert.equal(s.goods.stocks[cap][food],20);assert.equal(s.goods.stocks[cap+'-market'][food]??0,0);assert.ok(dailyCivilian(a,s).production<dailyCivilian(b,s).production);
 const n=structuredClone(s);n.time+=86400;advanceCivilians(s,n,new Set([cap,village]));assert.ok(n.goods.stocks[cap][food]<20);assert.ok(n.goods.stocks[village][food]>=80);
 const repair=s.targets[cap+'-rebuild'],resettle=s.targets[cap+'-resettle'];assert.ok(civilianGoals(s,finance).some(g=>g.targetId===cap+'-rebuild'));assert.equal(prepareCivilian(s,{actorId:finance},resettle).reason,'civilian-capability');
 const next=structuredClone(s),plan=prepareCivilian(next,{actorId:finance},repair);assert.equal(plan.reason,undefined);const receipt=applyCivilian(next,plan);assert.equal(receipt.rebuilt,10);assert.equal(next.civilianSettlements[cap].infrastructure,50);assert.equal(next.goods.stocks[org][material]??0,0);assert.equal(prepareCivilian(next,{actorId:finance},repair).reason,'civilian-capability');
 const returnPlan=prepareCivilian(next,{actorId:finance},resettle);assert.equal(returnPlan.reason,undefined);const returned=applyCivilian(next,returnPlan);assert.equal(returned.resettled,10);assert.equal(next.civilianSettlements[cap].resident,70);assert.equal(next.civilianSettlements[cap].displaced,30);assert.equal(next.goods.stocks[cap][food],19);assert.deepEqual(next.civilianSettlements[village],b);validate(next);
 const reclamation=structuredClone(s),region=p+'-region',reclaim=reclamation.targets[cap+'-reclaim'];
 changeTerrain(reclamation,region,-60);damageHabitatCapacity(reclamation,region,60);
 const habitat=structuredClone(reclamation.biospheres[region]),infrastructure=reclamation.civilianSettlements[cap].infrastructure,foodBefore=reclamation.goods.stocks[cap][food];
 assert.equal(prepareCivilian(reclamation,{actorId:finance},repair).reason,'civilian-capability');
 assert.equal(prepareCivilian(reclamation,{actorId:finance},reclaim).reason,'civilian-capability'); // subsistence reserve is too low
 reclamation.goods.stocks[cap][food]=40;
 const occupied=structuredClone(reclamation);occupied.militaryFronts??={};occupied.militaryFronts['test-occupation']={location:p+'-village',owner:'foreign'};assert.equal(prepareCivilian(occupied,{actorId:finance},reclaim).reason,'civilian-capability');
 const z=prepareCivilian(reclamation,{actorId:finance},reclaim);assert.equal(z.reason,undefined);const reclaimed=applyCivilian(reclamation,z);assert.equal(reclaimed.terrain.after,41);assert.equal(reclaimed.materialConsumed,10);assert.equal(reclamation.goods.stocks[org][material]??0,0);assert.equal(reclamation.goods.stocks[cap][food],39);assert.deepEqual(reclamation.biospheres[region],habitat);assert.equal(reclamation.civilianSettlements[cap].infrastructure,infrastructure);assert.equal(prepareCivilian(reclamation,{actorId:finance},reclaim).reason,'civilian-capability');assert.equal(foodBefore,20);validate(reclamation);
 const bad=structuredClone(era);bad.civilisations[0].districts.capital.displaced=101;assert.throws(()=>prepareStartingWorld({...base,campaignId:'era-invalid-displacement',era:bad}),/displacement/);
});


test('lost Arcane and Martial methods and ordinary manufacturing preserve knowledge, personal mastery and material costs',()=>{
 const material='continental-inscription-plate',output='ancient-lens-frame',era={name:'Age of the Forgotten Lensmakers',year:510,civilisations:[{id:'lens',base:'withering',ancient:'none',remnants:[{id:'hall',name:'The Abandoned Lens Hall',period:'Age of the Lensmakers',history:'The old school and workshops disappeared during the migration.',finding:'Surviving diagrams explain a light spell, a circulation technique and the making of a lens frame.',travel:300,dc:1,salvage:{item:material,quantity:2},arcaneManual:{name:'Lensmakers Light',components:['light','lance'],seconds:2},martialManual:{name:'Lensmakers Steady Breath',pathways:['meridian-primary-1'],sea:false,benchmark:20,vitalCost:2,modifier:2,applications:['reinforce']},manufacture:{items:{[output]:{name:'Lens frame',kind:'tool'}},recipe:{inputs:{[material]:1},outputs:{[output]:1},failure:{},tools:{}},seconds:60,cost:0,dc:1},exercises:[{system:'arcane',practice:{kind:'ignite',seconds:60,dc:1}}]}]}]};
 const d=prepareStartingWorld({...base,campaignId:'historical-lensmakers',era}),site='era-polity-lens-rem-hall',found='fact-'+site+'-finding',spell=site+'-spell',technique=site+'-technique',recipe=site+'-manufacture',loc='era-polity-lens-village';
 let s=finishStartingWorld(d,{playerName:'Lena',playerAge:24,location:loc,creation:{race:'human',origin:'commoner',discipline:'arcane',family:'none'}});
 const act=(intent,targetId)=>{const r=resolve(s,{requestId:'lens-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},'player');if(r.result.status==='committed')s=r.state;return r.result;};
 assert.equal(s.arcaneSpells[spell].manual,found);assert.equal(s.martialTechniques[technique].knowledge,found);assert.equal(s.goods.recipes[recipe].manual,found);assert.equal(prepareRecipeBatch(s,'a',recipe).reason,'goods-knowledge');
 assert.equal(act('craft',recipe).status,'rejected');assert.ok(s.actors.a.knowledge.includes('fact-'+site));assert.equal(act('move',site+'-road').status,'committed');
 assert.equal(act('cultivate-arcane',site+'-principle-1').status,'rejected');assert.equal(act('attempt',site+'-survey').success,true);
 assert.equal(s.arcane.a.spells[spell],undefined);assert.equal(s.actors.a.knowledge.includes(found),true);assert.equal(s.actors['era-polity-lens-elder'].knowledge.includes(found),false);
 assert.equal(act('cultivate-arcane',site+'-weave-spell').status,'rejected');
 assert.equal(act('cultivate-arcane',site+'-exercise-1').success,true);
 const law=s.arcaneLaws['foundation-arcane'];
 for(const [i,k] of ['light','lance'].entries()){for(let n=0;n<12&&(s.arcane.a.study[k]??0)<law.principles[k].study;n++)assert.equal(act('cultivate-arcane',site+'-principle-'+(i+1)).status,'committed');assert.equal(s.arcane.a.study[k],law.principles[k].study);}
 for(let n=0;n<12&&!s.arcane.a.spells[spell];n++)assert.equal(act('cultivate-arcane',site+'-weave-spell').status,'committed');
 assert.ok(s.arcane.a.spells[spell]);assert.equal(s.arcane.a.spells[spell].proven,false);
 for(let n=0;n<12&&s.arcane.a.spells[spell].practice<law.mastery;n++)assert.equal(act('cultivate-arcane',site+'-practice-spell').status,'committed');
 for(let n=0;n<12&&!s.arcane.a.spells[spell].proven;n++)assert.equal(act('cultivate-arcane',site+'-prove-spell').status,'committed');
 assert.equal(s.arcane.a.spells[spell].proven,true);assert.equal(s.arcane.a.circle,0);assert.equal(act('gather',site+'-salvage').success,true);assert.equal(act('move',site+'-return').status,'committed');
 const before=s.goods.stocks.a[material];assert.equal(act('craft',recipe).success,true);assert.equal(s.goods.stocks.a[material]??0,before-1);assert.equal(s.goods.stocks.a[output],1);assert.equal(act('craft',recipe).status,'rejected');
 assert.equal(prepareRecipeBatch(s,'era-polity-lens-elder',recipe).reason,'goods-knowledge');validate(s);
});


test('independent traditions preserve usable and ruined supernatural infrastructure and selectively transmit earlier knowledge',()=>{
 const p='era-polity-lantern',org=p+'-trad-keepers',mentor=org+'-mentor',working=org+'-works-warm',broken=org+'-works-broken',remnant=p+'-rem-archive',finding='fact-'+remnant+'-finding',privateFact='fact-'+remnant,pattern='continental-warm-pattern-3',material='continental-inscription-plate';
 const era={name:'Age of the Last Lanterns',year:620,civilisations:[{id:'lantern',base:'withering',ancient:'none',remnants:[{id:'archive',name:'Old Archive',period:'Age of the Glass Roads',history:'The former teaching house was abandoned.',finding:'Preserved records describe a prior technical tradition.',travel:300,dc:1}],traditions:[{id:'keepers',system:'runic',name:'Keepers of the Last Lights',race:'human',age:61,history:'An independent workshop retains two surviving civic inscriptions.',native:{order:5,learnedPatterns:[pattern],learnedGlyphs:['structure-bind','light-illuminate']},knownFacts:[finding,privateFact],shareFacts:[finding],installations:[{id:'warm',name:'Surviving Warmth Hall',history:'The hall still has an intact thermal inscription.',pattern,application:'warm',repairStock:2},{id:'broken',name:'Broken Heating Hall',history:'The inscription survived the fall but no longer functions.',pattern,application:'warm',integrity:0}]}]}]};
 const d=prepareStartingWorld({...base,campaignId:'historical-last-lights',era}),s=d.state;
 assert.equal(s.runicArtifacts[working].owner,mentor);assert.ok(s.runicArtifacts[working].integrity>0);assert.equal(s.runicArtifacts[broken].integrity,0);assert.equal(s.runicArtifacts[broken].proven,true);assert.equal(s.runic[mentor].order,5);assert.equal(s.goods.stocks[org][material],2);
 assert.equal(prepareRunicUse(s,{actorId:mentor},s.targets[working+'-operate']).reason,undefined);
 assert.equal(prepareRunicUse(s,{actorId:mentor},s.targets[broken+'-operate']).reason,'runic-capability');
 assert.equal(prepareRunic(s,{actorId:mentor},s.targets[broken+'-repair']).reason,'materials-or-tools');
 assert.ok(s.actors[mentor].knowledge.includes(privateFact));assert.ok(s.actors[mentor].agency.shareable.includes(finding));assert.ok(!s.actors[mentor].agency.shareable.includes(privateFact));
 let n=finishStartingWorld(d,{playerName:'Mera',playerAge:24,location:p+'-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.ok(!n.actors.a.knowledge.includes(finding));const q={requestId:'share-surviving-record',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'interact',targetId:org+'-share-1'},r=resolve(n,q,'player');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.social.outcome,'shared');n=r.state;assert.ok(n.actors.a.knowledge.includes(finding));assert.equal(n.runic.a,undefined);assert.ok(!n.organisations[org].members.a);
 const npc=n.actors[mentor];npc.agency.goals=npc.agency.goals.filter(g=>g.targetId===working+'-operate');npc.agency.goals[0].priority=100;npc.agency.routine.nextAt=n.time;
 const turn=resolve(n,{requestId:'operate-surviving-inscription',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:mentor,intent:'npc-turn',targetId:mentor},'world');assert.equal(turn.result.status,'committed',JSON.stringify(turn.result));assert.ok(turn.state.runicArtifacts[working].integrity<n.runicArtifacts[working].integrity);assert.equal(turn.state.runicArtifacts[broken].integrity,0);assert.equal(turn.state.goods.stocks[org][material],2);validate(turn.state);
 const damaged=structuredClone(turn.state),district=p+'-civilian-capital',region=p+'-region',loc=p+'-capital',prior=dailyCivilian(damaged.civilianSettlements[district],damaged).production;
 changeTerrain(damaged,region,-100);damageHabitatCapacity(damaged,region,100);
 const impact=civilianPressureAt(damaged,loc,100);assert.ok(impact.runicDamage.some(x=>x.site===working&&x.integrity===0));assert.equal(damaged.runicArtifacts[working].owner,mentor);assert.equal(damaged.runicArtifacts[working].proven,true);assert.equal(damaged.runicArtifacts[broken].integrity,0);assert.equal(prepareRunicUse(damaged,{actorId:mentor},damaged.targets[working+'-operate']).reason,'runic-capability');assert.ok(prior>0);assert.equal(dailyCivilian(damaged.civilianSettlements[district],damaged).production,0);assert.ok(damaged.civilianSettlements[district].displaced>0);validate(damaged);
 const bad=structuredClone(era);bad.civilisations[0].traditions[0].shareFacts=['fact-unknown'];assert.throws(()=>prepareStartingWorld({...base,campaignId:'historical-invalid-share',era:bad}),/civilisation profile/);
});


test('historical native institutions preserve independent spatial anchors, finite soul sources, closed spirit history and consent-bound care',()=>{
 const p='era-polity-crossing',spatial=p+'-trad-survey',soul=p+'-trad-soul',covenant=p+'-trad-spirit',care=p+'-trad-care',patient=p+'-elder';
 const era={name:'Age of Divergent Traditions',year:601,civilisations:[{id:'crossing',base:'withering',ancient:'none',traditions:[
 {id:'survey',system:'dimensional',name:'Old Surveyors',race:'human',age:63,history:'The survey school preserves an old spatial reference.',native:{attainment:5,sru:12},anchors:[{id:'marker',name:'Old Meridian Marker',history:'A surviving stable spatial reference.',attuned:true}]},
 {id:'soul',system:'soul',name:'Memorial School',race:'human',age:64,history:'The school preserves a diminishing source.',native:{stage:8,su:20,essence:0},essenceSources:[{id:'well',name:'Memorial Well',history:'An old source with limited remaining essence.',stock:12,effort:4}]},
 {id:'spirit',system:'covenant',name:'Wind Accord',race:'human',age:60,history:'A past agreement survives only in the records.',native:{grade:5,cru:10},spirit:{name:'Wind of the Pass',age:200,history:'An independent spirit remembers the earlier crossing.',axis:3,nature:'wind',teaching:'An old teaching on the winds.',pastPact:{history:'Both parties fulfilled an earlier agreement.',duration:120,initiator:2,spirit:2}}},
 {id:'care',system:'transmutation',name:'House of Regrowth',race:'human',age:65,history:'A local practitioner preserves regenerative methods.',native:{stage:4,gcu:0,metabolic:0},care:{patients:[patient],stock:3}}
 ]}]};
 const d=prepareStartingWorld({...base,campaignId:'historical-native-legacies',era}),s=d.state,anchor=spatial+'-anchor-marker',source=soul+'-essence-well-gather',peer=covenant+'-spirit',pact=covenant+'-past-pact',healer=care+'-mentor';
 assert.equal(s.dimensionalAnchors[anchor].location,p+'-capital');assert.deepEqual(s.dimensional[spatial+'-mentor'].anchors,[anchor]);assert.equal(s.targets[source].soul.stock,12);
 assert.equal(s.spirits[peer].axis,3);assert.equal(s.actors[peer].living.origin,'spirit');assert.equal(s.covenant[covenant+'-mentor'].binding,pact);assert.equal(s.covenantPacts[pact].state.status,'closed');assert.equal(s.covenantPacts[pact].state.channeled,true);assert.equal(s.spiritMessages?.[covenant+'-mentor'],undefined);
 assert.equal(s.goods.stocks[healer][s.transmutationLaws['foundation-transmutation'].substrate],3);assert.equal(s.genesisCare?.[patient],undefined);assert.equal(s.targets[care+'-care-1'].transmutation.patient,patient);validate(s);
 const invalid=structuredClone(era);invalid.civilisations[0].traditions[0].anchors[0].attuned=true;invalid.civilisations[0].traditions[0].native.attainment=1;
 assert.throws(()=>prepareStartingWorld({...base,campaignId:'invalid-historical-anchor',era:invalid}));
});


test('historical guilds turn preserved methods into finite paid production, retail trade and independently earned civic recognition',()=>{
 const p='era-polity-lensguild',org=p+'-trad-makers',mentor=org+'-mentor',material='continental-inscription-plate',output='historical-lens-frame',recipe=p+'-rem-hall-manufacture',manual='fact-'+p+'-rem-hall-finding';
 const era={name:'Age of the Returning Workshops',year:630,civilisations:[{id:'lensguild',base:'withering',ancient:'none',remnants:[{id:'hall',name:'Lost Lens Hall',period:'Earlier Age',history:'The earlier guild disbanded.',finding:'The frame recipe survives.',travel:300,dc:1,manufacture:{items:{[output]:{name:'Lens frame',kind:'tool'}},recipe:{inputs:{[material]:1},outputs:{[output]:1},failure:{},tools:{}},seconds:60,cost:0,dc:1}}],traditions:[{id:'makers',system:'arcane',name:'Guild of Lensmakers',race:'human',age:65,history:'The guild preserves the old manufacturing method without inheriting political authority.',native:{circle:0,learnedSpells:[]},knownFacts:[manual],workshop:{recipe,stock:{[material]:2},reserve:{[output]:1},coinReserve:20,wage:3,seconds:60,dc:1,sales:[{item:output,price:5,quantity:1,uses:2}]},civicService:{title:'Recognised lensmaking service'}}]}]};
 const d=prepareStartingWorld({...base,campaignId:'historical-lens-guild',era});let s=finishStartingWorld(d,{playerName:'Mera',playerAge:24,location:p+'-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const craft=org+'-craft',task=org+'-civic-service',key=org+'-recognition',petition=key+'-petition',retail=org+'-retail-1',authority=p+'-authority';
 assert.equal(s.organisations[org].objectives['civic-service'].progress,0);assert.equal(prepareRecognition(s,s.actors[mentor],s.targets[petition],{actorId:mentor},s.targets[petition].political).reason,'recognition-unavailable');
 assert.equal(s.goods.stocks[org][material],2);assert.equal(s.goods.stocks[org][output],undefined);assert.equal(s.goods.recipes[recipe].manual,manual);
 const before={coins:s.economy.balances[mentor],treasury:s.economy.balances[org]};
 s.actors[mentor].agency.goals=s.actors[mentor].agency.goals.filter(g=>g.targetId===task);s.actors[mentor].agency.goals[0].priority=100;s.actors[mentor].agency.routine.nextAt=s.time;
 const turn=(a,id)=>{s.actors[a].agency.routine.nextAt=s.time;const q={requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;return r.result;};
 const produced=turn(mentor,'historical-paid-craft');assert.equal(produced.success,true,JSON.stringify(produced));assert.equal(s.goods.stocks[org][material],1);assert.equal(s.goods.stocks[org][output],1);assert.equal(s.economy.balances[mentor],before.coins+3);assert.equal(s.economy.balances[org],before.treasury-3);assert.equal(s.organisations[org].objectives['civic-service'].progress,1);
 const bought=resolve(s,{requestId:'historical-retail',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'buy',targetId:retail},'player');assert.equal(bought.result.success,true,JSON.stringify(bought.result));s=bought.state;assert.equal(s.goods.stocks.a[output],1);assert.equal(s.goods.stocks[org][output],undefined);assert.ok(livelihoodGoals(s,mentor).some(g=>g.targetId===craft));assert.equal(s.politics?.recognitions?.[key],undefined);
 assert.equal(prepareRecognition(s,s.actors[mentor],s.targets[petition],{actorId:mentor},s.targets[petition].political).reason,undefined);assert.equal(s.organisations[authority].members[mentor],undefined);assert.equal(s.arcane[mentor].circle,0);validate(s);
});


test('successor institutions keep property without inherited power and depend on living holders of technical knowledge',()=>{
 const p='era-polity-successor',org=p+'-trad-keepers',leader=org+'-mentor',artisan=org+'-member-artisan',clerk=org+'-member-clerk',material='continental-inscription-plate',output='successor-lens-frame',recipe=p+'-rem-hall-manufacture',manual='fact-'+p+'-rem-hall-finding';
 const era={name:'Age of the Dispersed Schools',year:640,civilisations:[{id:'successor',base:'withering',ancient:'none',remnants:[{id:'hall',name:'Earlier School',period:'Earlier Age',history:'The old masters disappeared.',finding:'A frame-making method survives in the records.',travel:300,dc:1,manufacture:{items:{[output]:{name:'Lens frame',kind:'tool'}},recipe:{inputs:{[material]:1},outputs:{[output]:1},failure:{},tools:{}},seconds:60,cost:0,dc:1}}],traditions:[{id:'keepers',system:'arcane',name:'Successor Workshop',race:'human',age:58,history:'The surviving institution retains its premises but no master occupies its leadership.',native:null,treasury:20,members:[{id:'artisan',name:'Nera',race:'human',age:32,history:'An independent junior practitioner knows the surviving manufacturing record.',native:{circle:0,learnedSpells:[]},knownFacts:[manual],shareFacts:[manual]},{id:'clerk',name:'Tarin',race:'human',age:27,history:'A clerk has no native attainment or knowledge of the old method.'}],nominee:'clerk',workshop:{recipe,stock:{[material]:2},reserve:{[output]:1},coinReserve:5,wage:2,seconds:60,dc:1}}]}]};
 const d=prepareStartingWorld({...base,campaignId:'historical-successor-workshop',era});let s=finishStartingWorld(d,{playerName:'Eda',playerAge:24,location:p+'-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const craft=org+'-craft';assert.equal(s.arcane[leader],undefined);assert.equal(s.arcane[clerk],undefined);assert.equal(s.arcane[artisan].circle,0);assert.equal(s.economy.balances[org],20);assert.equal(s.goods.stocks[org][material],2);
 assert.ok(!livelihoodGoals(s,leader).some(g=>g.targetId===craft));assert.ok(!livelihoodGoals(s,clerk).some(g=>g.targetId===craft));assert.ok(livelihoodGoals(s,artisan).some(g=>g.targetId===craft));
 const turn=(a,id)=>{s.actors[a].agency.routine.nextAt=s.time;const r=resolve(s,{requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;return r.result;};
 s.actors[leader].agency.goals=s.actors[leader].agency.goals.filter(g=>g.targetId===org+'-nominate');s.actors[leader].agency.goals[0].priority=100;
 assert.equal(turn(leader,'successor-nomination').political?.incoming,clerk);
 Object.assign(s.actors[clerk].agency.personality,{ambition:100,caution:0});
 assert.equal(turn(clerk,'successor-acceptance').political?.successor,clerk);assert.equal(s.organisations[org].members[clerk].role,'leader');assert.equal(s.organisations[org].members[leader].role,'member');assert.equal(s.arcane[clerk],undefined);assert.ok(!s.actors[clerk].knowledge.includes(manual));
 assert.equal(s.economy.balances[org],20);assert.equal(s.goods.stocks[org][material],2);
 assert.equal(turn(artisan,'successor-production').success,true);assert.equal(s.goods.stocks[org][output],1);assert.equal(s.goods.stocks[org][material],1);assert.equal(s.economy.balances[org],18);validate(s);
 const lost=structuredClone(era);delete lost.civilisations[0].traditions[0].members[0].knownFacts;delete lost.civilisations[0].traditions[0].members[0].shareFacts;
 const dormant=prepareStartingWorld({...base,campaignId:'historical-dormant-workshop',era:lost}).state;assert.ok(!livelihoodGoals(dormant,artisan).some(g=>g.targetId===craft));assert.equal(dormant.goods.stocks[org][material],2);assert.equal(dormant.goods.stocks[org][output],undefined);
});


test('fragmented successor societies preserve shared diaspora and negotiate actual border access without shared sovereignty',()=>{
 const a='era-polity-north',b='era-polity-south',key='era-transition-accord',agreement=key+'-agreement-1',community=key+'-community';
 const era={name:'Age of Broken Crowns',year:702,civilisations:[
 {id:'north',base:'enlightenment',ancient:'runic',government:'divided',districts:{capital:{population:100,displaced:30,infrastructure:40}}},
 {id:'south',base:'withering',ancient:'none',government:'appointed',districts:{capital:{population:150,displaced:10,infrastructure:90}}}
 ],transitions:[{id:'accord',name:'Earlier United Crown',history:'The old crown fractured into independent states.',successors:[{polity:'north',history:'The northern officials claim continuity through their old offices.',capitalWeight:20},{polity:'south',history:'Southern communities reject the former central administration.',capitalWeight:80,villageWeight:40}],community:{race:'human',name:'Families of the old crown',history:'Dispersed families preserve a shared identity in distinct settlements.'},agreements:[{from:'north',to:'south',type:'truce',terms:'Registered members may use the restored border crossing while the truce remains active.',roadSeconds:600,relocation:{count:10,history:'Ten displaced residents independently choose to travel to the receiving district.'}}]}]};
 let s=prepareStartingWorld({...base,campaignId:'historical-fragmented-crown',era}).state;
 assert.equal(s.world.entities[key].kind,'archive');assert.equal(s.organisations[key],undefined);assert.equal(s.mortalSubtypes[community].settlements[a+'-capital'],20);assert.equal(s.mortalSubtypes[community].settlements[b+'-capital'],80);
 assert.equal(s.civilianSettlements[a+'-civilian-capital'].displaced,30);assert.equal(s.civilianSettlements[b+'-civilian-capital'].displaced,10);assert.equal(s.civilianSettlements[a+'-civilian-capital'].founder,a+'-authority');assert.ok(s.runicArtifacts[a+'-thermal-works']);assert.equal(s.runicArtifacts[b+'-thermal-works'],undefined);
 assert.ok(s.actors[a+'-leader'].knowledge.includes('fact-'+key+'-north'));assert.ok(!s.actors[a+'-leader'].knowledge.includes('fact-'+key+'-south'));
 const road=s.targets[agreement+'-road-from'],migration=s.targets[agreement+'-relocate'],escort=a+'-officer',source=a+'-civilian-capital',destination=b+'-civilian-capital';assert.equal(prepareTreatyAccess(s,road,a+'-leader').reason,'treaty-access');
 assert.equal(prepareCivilian(s,{actorId:escort},migration).reason,'treaty-access');
 const turn=(actor,target,kind,id)=>{s.actors[actor].agency.goals=[{id:'decision',targetId:target,intent:kind,motive:'duty',priority:100,repeat:false,done:false}];s.actors[actor].agency.politicalStrategy=false;s.actors[actor].agency.routine.nextAt=s.time;const r=resolve(s,{requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;return r.result;};
 assert.equal(turn(a+'-leader',agreement+'-propose','propose-treaty','successor-proposal').political.kind,'propose-treaty');
 assert.equal(s.politics.treaties[agreement].status,'offered');assert.equal(prepareTreatyAccess(s,road,a+'-leader').reason,'treaty-access');
 assert.equal(turn(b+'-leader',agreement+'-ratify','ratify-treaty','successor-ratification').political.kind,'ratify-treaty');assert.equal(s.politics.treaties[agreement].status,'active');assert.equal(prepareTreatyAccess(s,road,a+'-leader'),null);assert.equal(prepareTreatyAccess(s,road,b+'-leader').reason,'treaty-access');
 const before=s.goods.stocks[source][s.civilianSettlements[source].food];
 const total=s.civilianSettlements[source].population+s.civilianSettlements[destination].population;
 const closed=structuredClone(s);closed.politics.treaties[agreement].status='ended';assert.equal(prepareCivilian(closed,{actorId:escort},closed.targets[agreement+'-relocate']).reason,'treaty-access');
 const scarce=structuredClone(s);delete scarce.goods.stocks[destination][scarce.civilianSettlements[destination].food];assert.equal(prepareCivilian(scarce,{actorId:escort},scarce.targets[agreement+'-relocate']).reason,'civilian-capability');
 const occupied=structuredClone(s);occupied.militaryFronts??={};occupied.militaryFronts['test-occupation']={location:b+'-capital',owner:a+'-authority'};assert.equal(prepareCivilian(occupied,{actorId:escort},occupied.targets[agreement+'-relocate']).reason,'civilian-capability');
 const moved=turn(escort,agreement+'-relocate','attempt','successor-relocation');assert.equal(moved.success,true,JSON.stringify(moved));assert.equal(s.civilianSettlements[source].displaced,20);assert.equal(s.civilianSettlements[destination].displaced,20);assert.equal(s.civilianSettlements[source].population+s.civilianSettlements[destination].population,total);assert.equal(s.civilianSettlements[source].resident,70);assert.equal(s.civilianSettlements[destination].resident,140);assert.equal(s.goods.stocks[source][s.civilianSettlements[source].food],before-1);assert.equal(s.actors[escort].location,b+'-capital');assert.equal(s.targets[agreement+'-relocate'].context.uses,0);
 assert.equal(turn(b+'-leader',agreement+'-end-to','end-treaty','successor-withdrawal').political.kind,'end-treaty');assert.equal(prepareTreatyAccess(s,road,a+'-leader').reason,'treaty-access');validate(s);
});


test('historical Genesis architecture preserves real living stock and completed personal proofs without active symbiosis or institutional permission',()=>{
 const p='era-polity-garden',org=p+'-trad-garden',mentor=org+'-mentor',peer=org+'-member-peer',site=org+'-living-grove',output='genesis-nutrient-fruit';
 const era={name:'Age of Living Groves',year:740,civilisations:[{id:'garden',base:'withering',ancient:'none',traditions:[{id:'garden',system:'transmutation',name:'Living Garden',race:'human',age:75,history:'The two practitioners once cooperated; the relationship ended before the present age.',native:{stage:13,organ:'bone',modifications:['bone','muscle'],integrated:['bone','muscle'],adaptationProof:'kinetic',refinement:'resilience',gcu:12,metabolic:12},members:[{id:'peer',name:'Sera',race:'human',age:70,history:'A separate practitioner remembers the completed cooperation.',native:{stage:1}}],livingSite:{id:'grove',name:'Ancient Fruit Grove',history:'The owner developed the living structure after the earlier completed cooperation.',output,partner:'peer',cycles:4,stock:7,substrate:12}}]}]};
 const d=prepareStartingWorld({...base,campaignId:'historical-living-grove',era});let s=finishStartingWorld(d,{playerName:'Eda',playerAge:24,location:p+'-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.equal(s.transmutation[mentor].proofs.length,13);assert.equal(s.transmutation[mentor].symbioticProof,peer);assert.equal(s.transmutation[peer].proofs.length,1);assert.equal(s.transmutation[mentor].bond,undefined);assert.equal(s.transmutation[peer].bond,undefined);assert.equal(s.transmutation[mentor].form,undefined);assert.equal(s.transmutation[mentor].architectureProof,site);assert.equal(s.genesisSites[site].growth.cycles,4);assert.equal(s.goods.stocks[site][output],7);assert.ok(!s.genesisEnterprises?.[site]);assert.equal(s.goods.stocks[org][output],undefined);
 const turn=(target,id)=>{const a=s.actors[mentor];a.agency.goals=[{id:'garden-work',intent:'cultivate-transmutation',targetId:target,motive:'duty',priority:100,repeat:false,done:false}];a.agency.routine.nextAt=s.time;const r=resolve(s,{requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:mentor,intent:'npc-turn',targetId:mentor},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;};
 turn(site+'-commission-genesis-site','historical-garden-commission');assert.equal(s.genesisEnterprises[site].organisation,org);assert.equal(s.goods.stocks[org][output],undefined);
 turn(site+'-dispatch-genesis-stock','historical-garden-dispatch');assert.equal(s.goods.stocks[site][output],6);assert.equal(s.goods.stocks[org][output],1);validate(s);
 const bad=structuredClone(era);bad.civilisations[0].traditions[0].livingSite.stock=25;assert.throws(()=>prepareStartingWorld({...base,campaignId:'invalid-historical-grove',era:bad}),/civilisation profile/);
});


test('historical Runic industry preserves construct proof but requires live agreement, actual charge and warehouse materials',()=>{
 const p='era-polity-forge',org=p+'-trad-foundry',owner=org+'-mentor',operator=org+'-member-operator',manager=org+'-member-steward',site=org+'-works-furnace',pattern='continental-warm-pattern-4',material='continental-inscription-plate',output='historical-forge-frame',recipe=p+'-rem-workshop-manufacture',manual='fact-'+p+'-rem-workshop-finding';
 const era={name:'Age of the Old Furnaces',year:780,civilisations:[{id:'forge',base:'withering',ancient:'none',remnants:[{id:'workshop',name:'Old Workshop',period:'Earlier Age',history:'The old design remains.',finding:'A frame manufacturing method survives.',travel:300,dc:1,manufacture:{items:{[output]:{name:'Frame',kind:'tool'}},recipe:{inputs:{[material]:1},outputs:{[output]:1},failure:{},tools:{}},seconds:60,cost:0,dc:1}}],traditions:[{id:'foundry',system:'runic',name:'Old Foundry',race:'human',age:65,history:'The old furnace was tested before the current leadership.',native:{order:13,learnedPatterns:[pattern]},members:[{id:'operator',name:'Rena',race:'human',age:39,history:'An independent former operator knows the original method.',knownFacts:[manual]},{id:'steward',name:'Taren',race:'human',age:42,history:'A separate financial steward.'}],installations:[{id:'furnace',name:'Old Furnace',history:'A proven charged construct.',pattern,application:'warm',charge:20,industry:{operator:'operator',manager:'steward',recipe,batch:1,wage:2}}]}]}]};
 const d=prepareStartingWorld({...base,campaignId:'historical-industrial-foundry',era});let s=finishStartingWorld(d,{playerName:'Eda',playerAge:24,location:p+'-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 assert.equal(s.runicArtifacts[site].apex.construct,true);assert.equal(s.runicArtifacts[site].apex.operator,operator);assert.equal(s.runicArtifacts[site].enterprise,undefined);assert.equal(s.runicArtifacts[site].production,undefined);assert.deepEqual(s.goods.stocks[site],{});
 assert.equal(prepareRunic(s,{actorId:operator},s.targets[site+'-produce']).reason,'enterprise-access');
 const turn=(actor,target,id)=>{const a=s.actors[actor];a.agency.goals=[{id:'industrial-action',intent:'cultivate-runic',targetId:target,motive:'duty',priority:100,repeat:false,done:false}];a.agency.routine.nextAt=s.time;const r=resolve(s,{requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;};
 turn(owner,site+'-authorize','historical-industry-authorize');turn(owner,site+'-offer','historical-industry-offer');assert.equal(s.runicArtifacts[site].enterprise.accepted,false);
 assert.equal(prepareRunic(s,{actorId:owner},s.targets[site+'-accept']).reason,'enterprise-access');turn(manager,site+'-accept','historical-industry-accept');assert.equal(s.runicArtifacts[site].enterprise.accepted,true);
 assert.ok(prepareRunic(s,{actorId:operator},s.targets[site+'-produce']).reason);
 // Fixture supplies a real personal material, then deposits through the native warehouse action.
 s.goods.stocks[operator][material]=1;turn(operator,site+'-deposit-1','historical-industry-deposit');assert.equal(s.goods.stocks[site][material],1);
 const before=s.runicArtifacts[site].charge,integrity=s.runicArtifacts[site].integrity,coins=s.economy.balances[operator];
 turn(operator,site+'-produce','historical-industry-production');assert.equal(s.goods.stocks[site][output],1);assert.equal(s.goods.stocks[site][material],undefined);assert.ok(s.runicArtifacts[site].charge<before);assert.ok(s.runicArtifacts[site].integrity<integrity);assert.equal(s.economy.balances[operator],coins+2);validate(s);
});


test('historical sacred institutions retain qualified practitioners but require present divine approval, patient consent and funded treatment',()=>{
 const slug='era-polity-mercy-sac-court',org='power-'+slug,worker=org+'-worker',leader=org+'-leader',god='deity-'+slug,site='sacred-site-'+slug;
 const era={name:'Age of the Old Mercy Court',year:801,civilisations:[{id:'mercy',base:'withering',ancient:'none',sacredTraditions:[{id:'court',name:'Keeper of Mercy',aspect:'Healing',concept:'mercy',custodian:'Keeper of Records',age:900,history:'A historic divine fellowship survived an earlier collapse.',rank:4,deu:500,temple:{history:'The temple keeper completed an earlier legate mission and a consensual miracle for the present fellowship leader, then lost the former charter.',capacity:60,charge:12}}]}]};
 let s=prepareStartingWorld({...base,campaignId:'historical-mercy-court',era}).state;
 assert.equal(s.mysticism[worker].proofs.length,9);assert.equal(s.mysticism[worker].manifestation.remaining,0);assert.equal(s.mysticism[worker].sanctification.remaining,0);assert.equal(s.mysticism[worker].miracle.mission,slug+'-past-miracle');assert.equal(s.mysticismTemples[site].charter,undefined);assert.equal(s.patronageFaith?.[worker],undefined);assert.equal(s.mysticismRequests?.[worker],undefined);assert.equal(s.mysticismBlessings?.[leader],undefined);
 assert.ok(s.actors[worker].career['ritual-service'].qualifications.includes('ritual-service-competency'));
 const turn=(actor,targetId,intent='cultivate-mysticism')=>{const a=s.actors[actor];a.agency.goals=[{id:'sacred-decision',targetId,intent,motive:'duty',priority:100,repeat:false,done:false}];a.agency.routine.nextAt=s.time;const r=resolve(s,{requestId:'mercy-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;};
 const plan=(actor,id)=>prepareMysticism(s,{actorId:actor,targetId:id},s.targets[id]);
 assert.ok(plan(worker,slug+'-commission-temple').reason);
 turn(worker,slug+'-petition-temple');turn(god,slug+'-decline-request');assert.equal(s.mysticismRequests[worker].status,'declined');assert.ok(plan(worker,slug+'-commission-temple').reason);
 turn(worker,slug+'-petition-temple');turn(god,slug+'-answer-communion');turn(worker,slug+'-commission-temple');assert.equal(s.mysticismTemples[site].charter.active,true);assert.equal(s.mysticismTemples[site].charter.reserve,0);
 for(let i=0;i<6&&s.mysticism[worker].charge<12;i++)turn(worker,slug+'-prepare-temple');
 turn(worker,slug+'-contribute-temple');assert.equal(s.mysticismTemples[site].charter.reserve,12);
 // A live local injury fixture, not a generated historical wound or healed state.
 s.actors[leader].living.health.hp-=8;
 const service=sacredServiceActions(s,{site,provider:worker,patient:leader,manager:leader,fee:3}),id=service.service;
 const r=resolve(s,{requestId:'mercy-service-definition',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:service.inputs},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 for(const who of [worker,leader]){const inspect=Object.keys(service.inputs.targets).find(k=>service.inputs.targets[k].context?.actorId===who);turn(who,inspect,'attempt');}
 for(let i=0;i<6&&s.mysticism[worker].charge<4;i++)turn(worker,slug+'-prepare-temple');
 turn(worker,id+'-petition');turn(god,id+'-answer');turn(worker,id+'-offer');assert.ok(plan(worker,id+'-deliver').reason);turn(leader,id+'-accept');assert.ok(plan(worker,id+'-deliver').reason);turn(leader,id+'-fund');
 const money=s.economy.balances[org],before=s.actors[leader].living.health.hp;turn(worker,id+'-deliver');assert.equal(s.mysticismServices[id].state.status,'completed');assert.equal(s.mysticismTemples[site].charter.reserve,0);assert.equal(s.economy.balances[org],money-3);assert.ok(s.actors[leader].living.health.hp>before);assert.equal(s.mysticism[leader],undefined);
 turn(god,slug+'-suspend-temple');assert.equal(s.mysticismTemples[site].charter.active,false);validate(s);
});


test('civilian recovery follows real sustained food reserves and agrees with daily advancement',()=>{
 const era={name:'Age of Recovered Terraces',year:74,civilisations:[{id:'stores',base:'enlightenment',ancient:'none',population:100,production:40}]};
 const d=prepareStartingWorld({...base,campaignId:'era-civic-recovery',era}),s=d.state,id='era-polity-stores-civilian-capital',c=s.civilianSettlements[id],food=c.food;
 c.stability=40;c.infrastructure=100;s.goods.stocks[id][food]=0;const net=dailyCivilian(c,s).production-dailyCivilian(c,s).need;assert.ok(net>0);const span=5,coarse=structuredClone(s);coarse.time+=span*86400;advanceCivilians(s,coarse,new Set([id]));let daily=structuredClone(s);for(let i=0;i<span;i++){const next=structuredClone(daily);next.time+=86400;advanceCivilians(daily,next,new Set([id]));daily=next;}
 assert.deepEqual(coarse.civilianSettlements[id],daily.civilianSettlements[id]);assert.deepEqual(coarse.goods.stocks[id],daily.goods.stocks[id]);assert.ok(coarse.civilianSettlements[id].stability>40);const barren=structuredClone(s);barren.civilianSettlements[id].productivity=1;const failed=structuredClone(barren);failed.time+=span*86400;advanceCivilians(barren,failed,new Set([id]));assert.ok(failed.civilianSettlements[id].stability<40);assert.equal(failed.civilianSettlements[id].shortageDays,span);
});


test('generated Runic commercial industry independently authorises, buys, produces and sells through living actors',()=>{
 const p='era-polity-forge',org=p+'-trad-foundry',owner=org+'-mentor',operator=org+'-member-operator',manager=org+'-member-steward',site=org+'-works-furnace',pattern='continental-warm-pattern-4',material='highmere-grain',output='historical-forge-meal',recipe=p+'-rem-workshop-manufacture',manual='fact-'+p+'-rem-workshop-finding',bakery='era-polity-haven-trad-bakers',baker=bakery+'-mentor',ration='historical-haven-ration',breadRecipe='era-polity-haven-rem-bakery-manufacture',breadManual='fact-era-polity-haven-rem-bakery-finding',havenMarket='era-polity-haven-civilian-capital-market';
 const era={name:'Age of the Old Furnaces',year:780,industryTrade:[{id:'meal',source:'forge',destination:'haven',item:output,quantity:1,buyPrice:8,sellPrice:11,retailPrice:13}],civilisations:[{id:'forge',base:'withering',ancient:'none',remnants:[{id:'workshop',name:'Old Workshop',period:'Earlier Age',history:'The old design remains.',finding:'A frame manufacturing method survives.',travel:300,dc:1,manufacture:{items:{[output]:{name:'Warm-milled meal',kind:'food'}},recipe:{inputs:{[material]:1},outputs:{[output]:1},failure:{},tools:{}},seconds:60,cost:0,dc:1}}],traditions:[{id:'foundry',system:'runic',name:'Old Foundry',race:'human',age:65,history:'The old furnace was tested before the current leadership.',native:{order:13,learnedPatterns:[pattern]},members:[{id:'operator',name:'Rena',race:'human',age:39,history:'An independent former operator knows the original method.',knownFacts:[manual]},{id:'steward',name:'Taren',race:'human',age:42,history:'A separate financial steward.'}],installations:[{id:'furnace',name:'Old Furnace',history:'A proven charged construct.',pattern,application:'warm',charge:20,industry:{operator:'operator',manager:'steward',recipe,batch:1,wage:2,commerce:{buys:[{vendor:p+'-civilian-capital-market',item:material,amount:1,price:2}],sales:[{vendor:p+'-civilian-capital-market',item:output,amount:1,price:7}]}}}]}]},{id:'haven',base:'withering',ancient:'none',remnants:[{id:'bakery',name:'Old Hearth',period:'Earlier Age',history:'The hearth was lost.',finding:'A preserved travel ration recipe.',travel:300,dc:1,manufacture:{items:{[ration]:{name:'Hearth ration',kind:'food'}},recipe:{inputs:{[output]:1},outputs:{[ration]:1},failure:{},tools:{}},seconds:60,cost:0,dc:1}}],traditions:[{id:'bakers',system:'arcane',name:'Hearth Bakers',race:'human',age:45,history:'A local guild buys imported meal to supply travellers.',native:null,knownFacts:[breadManual],workshop:{recipe:breadRecipe,stock:{},reserve:{[ration]:1},coinReserve:20,wage:1,seconds:60,dc:1,supplies:[{vendor:havenMarket,item:output,price:13,quantity:1,uses:4}],wholesale:[{vendor:havenMarket,item:ration,price:20,quantity:1,uses:2}]}}]}]};
 const d=prepareStartingWorld({...base,campaignId:'era-commercial-runic-industry',era});let s=finishStartingWorld(d,{playerName:'Eda',playerAge:24,location:p+'-capital',creation:{race:'human',origin:'commoner',discipline:'none',family:'none'}});
 const vendor=p+'-civilian-capital-market',buy=site+'-buy-1',sale=site+'-sell-1',opening={coins:s.economy.balances[org],worker:s.economy.balances[operator],vendor:s.economy.balances[vendor],grain:s.goods.stocks[vendor][material]};
 assert.equal(s.runicArtifacts[site].enterprise,undefined);assert.equal(s.runicArtifacts[site].production,undefined);assert.ok(opening.grain>=2);assert.deepEqual(s.goods.stocks[site],{});
 const turn=(actor,id)=>{s.actors[actor].agency.routine.nextAt=s.time;const q={requestId:id,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor};const out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'world').result,out.result);s=out.state;validate(s);return out.result.npcAction.targetId;};
 assert.equal(turn(owner,'industry-authorise'),site+'-authorize');assert.equal(turn(owner,'industry-offer'),site+'-offer');assert.equal(s.runicArtifacts[site].enterprise.accepted,false);assert.equal(turn(manager,'industry-accept'),site+'-accept');assert.equal(s.runicArtifacts[site].enterprise.accepted,true);
 assert.equal(turn(manager,'industry-purchase'),buy);assert.equal(s.goods.stocks[site][material],1);assert.equal(s.goods.stocks[vendor][material],opening.grain-1);
 for(let i=0;i<40&&!s.goods.stocks[site][output];i++){const target=turn(operator,'industry-operate-'+i);assert.ok([site+'-produce',site+'-charge'].includes(target),target);}
 assert.equal(s.goods.stocks[site][output],1);assert.equal(turn(manager,'industry-sale'),sale);assert.equal(s.goods.stocks[vendor][output],1);assert.equal(s.goods.stocks[site][output],undefined);assert.equal(s.economy.balances[org],opening.coins+3);assert.equal(s.economy.balances[operator],opening.worker+2);assert.equal(s.economy.balances[vendor],opening.vendor-5);
 assert.equal(turn(manager,'industry-repeat-purchase'),buy);assert.equal(s.goods.stocks[site][material],1);assert.equal(s.goods.stocks[vendor][material],opening.grain-2);validate(s);
 // Generated output, not authored market stock, feeds a real interregional
 // merchant and the ordinary receiving market's retail offer.
 const key='era-industry-meal',merchant=key+'-merchant',source=p+'-leader',receiver='era-polity-haven-leader',dst=s.targets[key+'-sell'].goods.vendor;
 assert.equal(s.goods.stocks[dst][output],undefined);assert.deepEqual(livelihoodGoals(s,merchant),[]);assert.equal(s.politics?.treaties?.[key],undefined);
 s.actors[source].agency.goals=[];s.actors[receiver].agency.goals=[];Object.assign(s.actors[receiver].agency.personality,{diligence:100,sociability:100,caution:0});
 assert.equal(turn(source,'industrial-trade-offer'),key+'-propose');assert.equal(turn(receiver,'industrial-trade-accept'),key+'-ratify');assert.equal(s.politics.treaties[key].status,'active');
 const capital=s.economy.balances[merchant],srcCash=s.economy.balances[vendor],destCash=s.economy.balances[dst];assert.equal(turn(merchant,'industrial-trade-buy'),key+'-buy');assert.equal(s.goods.stocks[merchant][output],1);assert.equal(s.goods.stocks[vendor][output],undefined);
 const closed=structuredClone(s);closed.politics.treaties[key].status='ended';assert.deepEqual(livelihoodGoals(closed,merchant),[]);assert.equal(closed.goods.stocks[merchant][output],1);
 for(let i=0;i<10&&s.actors[merchant].location!==s.targets[key+'-sell'].location;i++)turn(merchant,'industrial-trade-leg-'+i);
 assert.equal(s.actors[merchant].location,s.targets[key+'-sell'].location);assert.equal(turn(merchant,'industrial-trade-sale'),key+'-sell');assert.equal(s.goods.stocks[dst][output],1);assert.equal(s.goods.stocks[merchant][output],undefined);assert.equal(s.economy.balances[merchant],capital+3);assert.equal(s.economy.balances[vendor],srcCash+8);assert.equal(s.economy.balances[dst],destCash-11);
 assert.equal(s.targets[key+'-retail'].goods.vendor,dst);assert.equal(s.targets[key+'-retail'].goods.item,output);validate(s);
 // The receiving guild is a generated institution with an actual recipe
 // dependent on the imported output. It has no fabricated opening flour.
 assert.equal(s.goods.stocks[bakery][output],undefined);assert.equal(s.goods.stocks[bakery][ration],undefined);assert.ok(livelihoodGoals(s,baker).some(g=>g.targetId===bakery+'-supply-1'));
 const beforeBuyer=s.economy.balances[bakery],beforeWorker=s.economy.balances[baker],beforeMarket=s.economy.balances[dst];let dailyWage=0;
 for(let j=0;j<5&&!s.goods.stocks[bakery][ration];j++){const chosen=turn(baker,'industrial-downstream-'+j);assert.ok([bakery+'-work',bakery+'-supply-1',bakery+'-craft'].includes(chosen),chosen);if(chosen===bakery+'-work')dailyWage++;}
 assert.equal(s.goods.stocks[bakery][ration],1);assert.equal(s.goods.stocks[bakery][output],undefined);assert.equal(s.goods.stocks[dst][output],undefined);assert.equal(s.economy.balances[bakery],beforeBuyer-14-dailyWage);assert.equal(s.economy.balances[baker],beforeWorker+1+dailyWage);assert.equal(s.economy.balances[dst],beforeMarket+13);assert.ok(!livelihoodGoals(s,baker).some(g=>g.targetId===bakery+'-wholesale-1'));validate(s);
});


test('generated construction guild builds productive premises and physically supplies its own branch',()=>{
 const p='era-polity-works',org=p+'-trad-builders',leader=org+'-mentor',material='historical-works-stone',hall='historical-works-hall',recipe=p+'-rem-foundation-manufacture',manual='fact-'+p+'-rem-foundation-finding';
 const era={name:'Age of the Stonewater Works',year:821,civilisations:[{id:'works',base:'enlightenment',ancient:'none',remnants:[{id:'foundation',name:'Stonewater foundations',period:'Earlier Age',history:'Masons once built durable processing halls.',finding:'The surviving plans preserve a workable building method.',travel:300,dc:1,manufacture:{items:{[material]:{name:'Stonewater ashlar',kind:'material',material:{grade:3,rarity:'common',purity:100,condition:100,origin:'Stonewater quarry',form:'block',properties:{hardness:80},traits:[]}},[hall]:{name:'Stonewater processing hall',kind:'building'}},recipe:{inputs:{[material]:1},tools:{},outputs:{[hall]:1},failure:{},creation:{profession:'aether-engineering',skills:['apparatus-inspection'],challenge:20,properties:{hardness:[material]},facility:{access:'private',durability:{property:'hardness',divisor:1,wear:1}}}},seconds:60,cost:0,dc:1}}],traditions:[{id:'builders',system:'runic',name:'Stonewater Builders',race:'human',age:46,history:'The guild retains mundane construction knowledge but no attained Runic power.',native:null,knownFacts:[manual],workshop:{recipe,stock:{[material]:4},reserve:{[hall]:1},coinReserve:20,wage:2,seconds:60,dc:1,premises:[{at:'capital',name:'Central works',office:'headquarters'},{at:'village',name:'Village works',office:'branch',supply:[{item:material,desired:1,reserve:1,batch:1}]}]}}]}]};
 let s=prepareStartingWorld({...base,campaignId:'era-generated-premises-expansion',era}).state;assert.equal(s.world.entities[org].kind,'guild');assert.equal(s.organisations[org].offices,undefined);assert.equal(s.goods.stocks[org][material],4);assert.equal(s.runic[leader],undefined);assert.ok(livelihoodGoals(s,leader).some(g=>g.targetId===org+'-craft'));
 const seen=[];for(let i=0;i<25&&!Object.values(s.organisations[org].logistics?.shipments??{}).some(x=>x.status==='delivered');i++){
  s.time=Math.max(s.time,s.actors[leader].agency.routine.nextAt);const q={requestId:'generated-premises-'+i,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:leader,intent:'npc-turn',targetId:leader};const out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'world').result,out.result);s=out.state;seen.push(out.result.npcAction.targetId);validate(s);
 }
 const offices=Object.entries(s.organisations[org].offices??{}),hq=offices.find(([,x])=>x.office==='headquarters')?.[0],branch=offices.find(([,x])=>x.office==='branch')?.[0];assert.ok(hq&&branch,JSON.stringify(seen));assert.equal(s.goods.items[hq].creationRecord.institution,org);assert.equal(s.goods.items[branch].creationRecord.institution,org);assert.equal(s.goods.items[branch].creationRecord.facility.location,p+'-village');const depot=s.organisations[org].logistics.depots[branch];assert.equal(s.goods.stocks[depot][material],1);assert.equal(s.goods.stocks[org][material],1);assert.equal(s.runic[leader],undefined);assert.equal(seen.filter(x=>x===org+'-craft').length,1);assert.equal(seen.filter(x=>x===org+'-build-2').length,1);validate(s);
});


test('generated expansion recruits a willing steward and contracts a real paid freight journey',()=>{
 const p='era-polity-works',org=p+'-trad-builders',leader=org+'-mentor',courier=org+'-hire-steward',material='historical-works-stone',hall='historical-works-hall',recipe=p+'-rem-foundation-manufacture',manual='fact-'+p+'-rem-foundation-finding';
 const era={name:'Age of the Stonewater Works',year:821,civilisations:[{id:'works',base:'enlightenment',ancient:'none',remnants:[{id:'foundation',name:'Stonewater foundations',period:'Earlier Age',history:'Masons once built durable processing halls.',finding:'The surviving plans preserve a workable building method.',travel:300,dc:1,manufacture:{items:{[material]:{name:'Stonewater ashlar',kind:'material',material:{grade:3,rarity:'common',purity:100,condition:100,origin:'Stonewater quarry',form:'block',properties:{hardness:80},traits:[]}},[hall]:{name:'Stonewater processing hall',kind:'building'}},recipe:{inputs:{[material]:1},tools:{},outputs:{[hall]:1},failure:{},creation:{profession:'aether-engineering',skills:['apparatus-inspection'],challenge:20,properties:{hardness:[material]},facility:{access:'private',durability:{property:'hardness',divisor:1,wear:1}}}},seconds:60,cost:0,dc:1}}],traditions:[{id:'builders',system:'runic',name:'Stonewater Builders',race:'human',age:46,history:'The guild retains mundane construction knowledge but no attained Runic power.',native:null,knownFacts:[manual],workshop:{recipe,stock:{[material]:4},reserve:{[hall]:1},coinReserve:20,wage:2,seconds:60,dc:1,hires:[{id:'steward',name:'Ilyra',race:'human',age:36,history:'An independent engineer seeking employment and transport work.',role:'steward',bonus:3}],premises:[{at:'capital',name:'Central works',office:'headquarters'},{at:'village',name:'Village works',office:'branch',supply:[{item:material,desired:1,reserve:1,batch:1,courier:'steward',wage:4}]}]}}]}]};
 let s=prepareStartingWorld({...base,campaignId:'era-generated-staffed-expansion',era}).state;assert.equal(s.organisations[org].members[courier],undefined);assert.equal(s.organisations[org].recruitment,undefined);assert.equal(s.organisations[org].offices,undefined);
 const opening=s.economy.balances[org],pay=s.economy.balances[courier];const turn=(state,actor,id)=>{state.actors[actor].agency.routine.nextAt=state.time;const q={requestId:id,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor},out=resolve(state,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'world').result,out.result);validate(out.state);return out;};
 const offer=turn(s,leader,'staffing-offer');s=offer.state;assert.equal(offer.result.institution.kind,'invite-member');assert.equal(s.organisations[org].members[courier],undefined);assert.equal(s.economy.balances[org],opening);
 // Independent counterfactual consent; the disposable fixture gives the
 // applicant willing traits without assigning membership or cargo.
 const unwilling=structuredClone(s);Object.assign(unwilling.actors[courier].agency.personality,{ambition:0,sociability:0,caution:100});const refused=turn(unwilling,courier,'staffing-refusal');assert.equal(refused.result.institution.status,'declined');assert.equal(refused.state.organisations[org].members[courier],undefined);assert.equal(refused.state.economy.balances[org],opening);
 Object.assign(s.actors[courier].agency.personality,{ambition:100,sociability:100,diligence:100,caution:0});const hired=turn(s,courier,'staffing-accept');s=hired.state;assert.equal(hired.result.institution.status,'accepted');assert.equal(s.organisations[org].members[courier].role,'steward');assert.equal(s.economy.balances[org],opening-3);assert.equal(s.economy.balances[courier],pay+3);
 const employed=turn(s,courier,'staffing-paid-work');s=employed.state;assert.equal(employed.result.npcAction.targetId,courier+'-work');assert.equal(s.economy.balances[courier],pay+4);
 let freight,buildWages=0,ordinaryWages=0;
 for(let i=0;i<25&&!freight;i++){
  const before=s,step=turn(s,leader,'staffing-build-'+i),r=step.result,definition=before.targets[r.npcAction.targetId];
  s=step.state;
  // Actual independently chosen paid work can compete with expansion.
  // Account for each wage as a genuine transfer, not an unexplained
  // extra deduction or a fixed assumed sequence of NPC decisions.
  const craft=r.inventory?.institution===org&&r.inventory.kind==='craft'?definition.goods.institution.wage:0;
  const work=r.occupation&&definition.profession?.employer===org?definition.profession.wage-definition.profession.fee:0;
  assert.equal(s.economy.balances[org],before.economy.balances[org]-craft-work,JSON.stringify(r));
  assert.equal(s.economy.balances[leader],before.economy.balances[leader]+craft+work,JSON.stringify(r));
  if(craft)assert.equal(r.inventory.treasuryDelta,-craft);
  if(work)assert.equal(r.occupation.coinDelta,work);
  buildWages+=craft;ordinaryWages+=work;
  if(r.institution?.kind==='offer-freight')freight=r.institution.offer;
 }
 assert.equal(buildWages,4);
 assert.ok(freight);assert.equal(s.organisations[org].logistics.offers[freight].courier,courier);assert.equal(s.organisations[org].logistics.offers[freight].status,'offered');assert.equal(s.economy.balances[courier],pay+4);
 const declinedState=structuredClone(s);Object.assign(declinedState.actors[courier].agency.personality,{ambition:0,diligence:0,caution:100});const declined=turn(declinedState,courier,'staffing-freight-refused');assert.equal(declined.result.institution.kind,'decline-freight');assert.equal(declined.state.economy.balances[courier],pay+4);
 const accepted=turn(s,courier,'staffing-freight-accepted');s=accepted.state;assert.equal(accepted.result.institution.kind,'accept-freight');const shipment=accepted.result.institution.shipment;assert.equal(s.goods.stocks[shipment][material],1);
 for(let i=0;i<10&&s.organisations[org].logistics.shipments[shipment].status!=='delivered';i++)s=turn(s,courier,'staffing-freight-leg-'+i).state;
 const cargo=s.organisations[org].logistics.shipments[shipment];assert.equal(cargo.status,'delivered');assert.equal(s.goods.stocks[s.organisations[org].logistics.depots[cargo.to]][material],1);assert.equal(s.goods.stocks[org][material],1);assert.equal(s.economy.balances[courier],pay+8);assert.equal(s.economy.balances[org],opening-3-1-buildWages-ordinaryWages-4);validate(s);
});


test('a recruited successor takes independent leadership and builds using personal professional knowledge',()=>{
 const p='era-polity-works',org=p+'-trad-builders',leader=org+'-mentor',courier=org+'-hire-steward',material='historical-works-stone',hall='historical-works-hall',recipe=p+'-rem-foundation-manufacture',manual='fact-'+p+'-rem-foundation-finding';
 const era={name:'Age of the Stonewater Works',year:821,civilisations:[{id:'works',base:'enlightenment',ancient:'none',remnants:[{id:'foundation',name:'Stonewater foundations',period:'Earlier Age',history:'Masons once built durable processing halls.',finding:'The surviving plans preserve a workable building method.',travel:300,dc:1,manufacture:{items:{[material]:{name:'Stonewater ashlar',kind:'material',material:{grade:3,rarity:'common',purity:100,condition:100,origin:'Stonewater quarry',form:'block',properties:{hardness:80},traits:[]}},[hall]:{name:'Stonewater processing hall',kind:'building'}},recipe:{inputs:{[material]:1},tools:{},outputs:{[hall]:1},failure:{},creation:{profession:'aether-engineering',skills:['apparatus-inspection'],challenge:20,properties:{hardness:[material]},facility:{access:'private',durability:{property:'hardness',divisor:1,wear:1}}}},seconds:60,cost:0,dc:1}}],traditions:[{id:'builders',system:'runic',name:'Stonewater Builders',race:'human',age:46,history:'The guild retains mundane construction knowledge but no attained Runic power.',native:null,knownFacts:[manual],nominee:'steward',workshop:{recipe,stock:{[material]:4},reserve:{[hall]:1},coinReserve:20,wage:2,seconds:60,dc:1,hires:[{id:'steward',name:'Ilyra',race:'human',age:36,history:'An independent engineer seeking employment and transport work.',role:'steward',bonus:3,knownFacts:[manual]}],premises:[{at:'capital',name:'Central works',office:'headquarters'},{at:'village',name:'Village works',office:'branch',supply:[{item:material,desired:1,reserve:1,batch:1}]}]}}]}]};
 let s=prepareStartingWorld({...base,campaignId:'era-recruited-successor',era}).state;assert.equal(s.organisations[org].members[courier],undefined);assert.equal(s.politics?.nominations?.[org],undefined);assert.ok(s.actors[courier].knowledge.includes(manual));assert.equal(s.runic[courier],undefined);
 const turn=(state,actor,id)=>{state.actors[actor].agency.routine.nextAt=state.time;const q={requestId:id,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:actor,intent:'npc-turn',targetId:actor},out=resolve(state,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'world').result,out.result);validate(out.state);return out;};
 const offered=turn(s,leader,'succession-hire-offer');s=offered.state;assert.equal(offered.result.institution.kind,'invite-member');const offer=offered.result.institution.offer;Object.assign(s.actors[courier].agency.personality,{ambition:100,diligence:100,sociability:100,caution:0});s=turn(s,courier,'succession-hire-accept').state;assert.equal(s.organisations[org].members[courier].role,'steward');
 let nominated=false;for(let i=0;i<8&&!nominated;i++){const step=turn(s,leader,'succession-nominate-'+i);s=step.state;nominated=step.result.political?.kind==='nominate-successor';}assert.ok(nominated);assert.equal(s.politics.nominations[org].incoming,courier);
 const unwilling=structuredClone(s);Object.assign(unwilling.actors[courier].agency.personality,{ambition:0,diligence:0,caution:100});const rejected=turn(unwilling,courier,'succession-refuse');assert.equal(rejected.result.political?.kind,'reject-succession');assert.equal(rejected.state.organisations[org].members[leader].role,'leader');
 const accepted=turn(s,courier,'succession-accept');s=accepted.state;assert.equal(accepted.result.political?.kind,'accept-succession');assert.equal(s.organisations[org].members[courier].role,'leader');assert.equal(s.organisations[org].members[leader].role,'member');assert.equal(s.organisations[org].recruitment[offer].status,'ended');assert.equal(s.runic[courier],undefined);
 const seen=[];for(let i=0;i<25&&!Object.values(s.organisations[org].logistics?.shipments??{}).some(x=>x.status==='delivered');i++){const step=turn(s,courier,'successor-expansion-'+i);s=step.state;seen.push(step.result.npcAction.targetId);}
 assert.equal(Object.keys(s.organisations[org].offices).length,2,JSON.stringify(seen));assert.ok(Object.values(s.organisations[org].logistics.shipments).some(x=>x.status==='delivered'&&x.carrier===courier));assert.equal(s.runic[courier],undefined);validate(s);
});
