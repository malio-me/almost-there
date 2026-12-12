import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional} from './dimensional.mjs';
import {withDimensionalIdentity} from './dimensional-identity.mjs';
import {withDimensionalRefinement} from './dimensional-refinement.mjs';
import {decode} from './cloud-adapter.mjs';
import {scopeTotals,advanceNaturalEcology,untrackedPopulation,scopeLeaves,scopeContains,worldScopeLimits,hasWorldScopeCapacity} from './world-scope.mjs';
function setup(ecology,walkable=false,ruin,community,secondaryVein,mineralAppraisal,measuredMinerals=false,current=false){
 let s=(current?currentFixture:fixture)('emergence-test');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Surveyor');s.actors.a.attribute=50;
 const req={requestId:'register-source',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{source:{kind:'object',name:'Source landmark',summary:'A potential natural source.',links:[]}},facts:{'fact-source':{entityId:'source',text:'Source landmark.',kind:'fact',discovery:'resolved'}},dimensionalLaws:{da:current?withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()))))):withIntermediateDimensional(candidateDimensionalLaw())},dimensionalAnchors:{source:{law:'da',location:'yard',fact:'fact-source',emergence:{key:'violet-dawn',opensAt:12,closesAt:72,period:100,stability:{initial:80,loss:20,interval:10},profile:{stratum:'higher',category:'violet-dawn',aether:'rich',fabric:'variable'}}}},targets:{wait:{location:'yard',progress:0},wait2:{location:'yard',progress:0}},accounts:['a'],stocks:{a:{}}}};
 if(ecology)req.inputs.dimensionalAnchors.source.emergence.ecology=ecology;
 if(ecology?.fibre?.appraisal)req.inputs.professions={weaving:{skills:['fibrework'],qualifications:[],levels:[{cp:0,title:'Weaver'}]}};
 if(ruin)req.inputs.dimensionalAnchors.source.emergence.ruin=ruin;
 if(community)req.inputs.dimensionalAnchors.source.emergence.community=community;
 if(secondaryVein)req.inputs.dimensionalAnchors.source.emergence.secondaryVein=secondaryVein;
 if(measuredMinerals)req.inputs.dimensionalAnchors.source.emergence.measuredMinerals=true;
 if(mineralAppraisal){
  req.inputs.dimensionalAnchors.source.emergence.mineralAppraisal=mineralAppraisal;
  (req.inputs.professions??={}).smith={skills:['metallurgy','forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]};
  const invalid=structuredClone(req);invalid.inputs.dimensionalAnchors.source.emergence.mineralAppraisal.skill='unknown';
  assert.equal(resolve(s,invalid,'gm').result.status,'rejected');
 }
 if(walkable)Object.assign(req.inputs.dimensionalAnchors.source.emergence,{walkable:true,closesAt:1000,period:1200,stability:{initial:100,loss:1,interval:1000}});
 const invalid=structuredClone(req);invalid.inputs.dimensionalAnchors.source.emergence.profile.category='not valid';assert.equal(resolve(s,invalid,'gm').result.status,'rejected');
 const out=resolve(s,req,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));return out.state;
}
const base='natural-violet-dawn',q=(s,intent,targetId)=>({requestId:'act-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
function act(s,intent,targetId){const request=q(s,intent,targetId),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player').result,out.result);validate(out.state);return out;}
test('ordinary elapsed actions autonomously create one durable natural frontier, without disclosing distant facts',()=>{
 let s=setup();assert.equal(s.dimensionalRifts?.[base+'-out'],undefined);
 s=act(s,'practice','wait').state;assert.equal(s.time,6);assert.equal(s.worldScopes?.[base+'-realm'],undefined);
 const before=structuredClone(s),request=q(s,'practice','wait2'),out=act(s,'practice','wait2');s=out.state;assert.equal(s.time,12);
 assert.deepEqual(resolve(before,request,'player'),out);
 assert.equal(s.dimensionalRifts[base+'-out'].opensAt,12);assert.equal(s.dimensionalRifts[base+'-back'].from,base+'-anchor');
 assert.equal(s.worldScopes[base+'-region'].locations[0],base+'-landing');assert.deepEqual(scopeTotals(s,base+'-realm'),{capacity:100,population:0,species:{}});
 assert.equal(view(s,'a','player').knownRifts,undefined);assert.equal(view(s,'a','player').knownRealms.length,0);
 assert.deepEqual(view(s,'a','player').localSurveys.map(x=>x.targetId),[base+'-survey-out']);
 const hp=s.actors.a.living.health.hp;s=act(s,'attempt',base+'-survey-out').state;assert.equal(s.actors.a.living.health.hp,hp-6);
 assert.equal(view(s,'a','player').knownRifts[0].id,base+'-out');assert.equal(view(s,'a','player').knownRealms.length,0);
 assert.equal(resolve(s,q(s,'attempt',base+'-survey-site'),'player').result.reason,'access');
 assert.equal(resolve(s,q(s,'attempt',base+'-survey-out'),'player').result.reason,'already-surveyed');
 assert.equal(resolve(s,q(s,'cultivate-dimensional',base+'-cross-out'),'player').result.reason,'dimensional-capability');
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 // Local explorer fixture deliberately supplies presence, not traversal
 // proof. Site discovery and extraction work even after natural collapse.
 s.time=52;s.actors.a.location=base+'-landing';const stock=s.goods.stocks[base+'-deposit'][base+'-ore'];
 assert.deepEqual(view(s,'a','player').localSurveys.map(x=>x.targetId),[base+'-survey-site']);
 s=act(s,'attempt',base+'-survey-site').state;assert.equal(view(s,'a','player').knownRealms[0].id,base+'-realm');
 s=act(s,'gather',base+'-gather').state;assert.equal(s.goods.stocks[base+'-deposit'][base+'-ore'],stock-2);
 assert.equal(s.goods.stocks.a[base+'-ore'],2);assert.equal(s.dimensional?.a,undefined);
 assert.equal(s.dimensionalRifts[base+'-out'].opensAt,12);assert.equal(Object.keys(s.dimensionalRifts).length,2);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});
test('reserved natural identities cannot be overwritten and missed first openings do not reset destinations',()=>{
 let s=setup();const req={requestId:'collision',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{[base+'-realm']:{kind:'realm',name:'Collision',summary:'Invalid collision.',links:[]}}}};
 assert.equal(resolve(s,req,'gm').result.status,'rejected');
 s.time=80;s=act(s,'practice','wait').state;assert.equal(s.dimensionalRifts[base+'-out'].opensAt,12);
 assert.equal(view(s,'a','player').localSurveys,undefined);const stock=structuredClone(s.goods.stocks);
 s.time=112;s=act(s,'practice','wait2').state;assert.deepEqual(s.goods.stocks,stock);
 assert.equal(view(s,'a','player').localSurveys[0].targetId,base+'-survey-out');validate(s);
});

test('living frontier harvest consumes actual populations, known shelter restores health, and ecology continues during closure',()=>{
 let s=setup({producer:'Violet frond',grazer:'Dawn grazer',exposure:20});
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const region=base+'-region',plant=base+'-flora',grazer=base+'-grazer',food=base+'-food',b=s.biospheres[region];
 assert.ok(b.populations[plant]>=40);assert.ok(b.populations[grazer]>=8);assert.equal(b.abstract,undefined);
 assert.equal(view(s,'a','player').fieldGuide,undefined);assert.equal(view(s,'a','player').frontierOptions,undefined);
 s.time=52;s.actors.a.location=base+'-landing';
 assert.equal(resolve(s,q(s,'gather',base+'-forage'),'player').result.reason,'goods-knowledge');
 assert.equal(resolve(s,q(s,'rest',base+'-rest'),'player').result.reason,'care-unknown');
 const hp=s.actors.a.living.health.hp;s=act(s,'attempt',base+'-survey-site').state;
 assert.equal(s.actors.a.living.health.hp,hp-20);
 assert.equal(view(s,'a','player').fieldGuide.length,2);
 assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===base+'-forage'));
 const before=s.biospheres[region].populations[plant],out=act(s,'gather',base+'-forage');s=out.state;
 assert.equal(out.result.success,true);assert.equal(s.biospheres[region].populations[plant],before-2);assert.equal(s.goods.stocks.a[food],2);assert.equal(s.actors.a.living.health.hp,hp-30);
 s=act(s,'rest',base+'-rest').state;assert.equal(s.actors.a.living.health.hp,hp-18);assert.equal(s.targets[base+'-rest'].healthCare.uses,23);
 s=act(s,'rest',base+'-recover-mana').state;assert.equal(s.actors.a.mana,100);
 const depleted=structuredClone(s);depleted.biospheres[region].populations[plant]=1;assert.equal(resolve(depleted,q(depleted,'gather',base+'-forage'),'player').result.reason,'wild-population');
 const stock=structuredClone(s.goods.stocks),oldTime=s.time;s.time=3*86400;advanceNaturalEcology(s,oldTime);
 assert.notDeepEqual(s.biospheres[region].populations,b.populations);assert.deepEqual(s.goods.stocks,stock);
 validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('late materialisation catches up exactly the new habitat without replaying existing world ecology',()=>{
 const ecology={producer:'Violet frond',grazer:'Dawn grazer',exposure:12};
 let early=setup(ecology),late=structuredClone(early);
 early=act(act(early,'practice','wait').state,'practice','wait2').state;
 const end=4*86400;
 early.time=end-6;advanceNaturalEcology(early,12);early=act(early,'practice','wait').state;
 late.time=end-6;late=act(late,'practice','wait').state;
 assert.deepEqual(late.biospheres[base+'-region'],early.biospheres[base+'-region']);
 assert.deepEqual(late.goods.stocks,early.goods.stocks);validate(late);
});
test('independent frontier visitor surveys, recovers and provisions through real NPC turns',()=>{
 let s=setup({producer:'Violet frond',grazer:'Dawn grazer',exposure:12});s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const actorId='explorer',region=base+'-region',food=base+'-food';
 s.actors[actorId]={controller:'world',location:base+'-landing',mana:100,attribute:50,proficiency:3,knowledge:[],living:ordinaryHuman('Independent explorer'),agency:{personality:{ambition:70,diligence:70,caution:65,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 s.goods.stocks[actorId]={};
 // Visitor position is fixture setup only; no traversal proof is seeded.
 s.time=52;
 function turn(){s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);const request={...q(s,'npc-turn',actorId),actorId},out=resolve(s,request,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;validate(s);return out.result;}
 assert.equal(turn().npcAction.targetId,base+'-survey-site');assert.ok(s.actors[actorId].knowledge.includes('fact-'+region));
 const before=s.biospheres[region].populations[base+'-flora'];assert.equal(turn().npcAction.targetId,base+'-rest');
 assert.equal(turn().npcAction.targetId,base+'-forage');assert.equal(s.goods.stocks[actorId][food],2);assert.equal(s.biospheres[region].populations[base+'-flora'],before-2);
 assert.equal(s.dimensional?.[actorId],undefined);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('embodied frontier grazer is reserved once, independently feeds and defends only after provocation',()=>{
 let s=setup({producer:'Violet frond',grazer:'Dawn grazer',exposure:12,embodied:true});
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const creature=base+'-resident',region=base+'-region',species=base+'-grazer',plant=base+'-flora',landing=base+'-landing';
 const initial=s.biospheres[region].populations[species];
 const ability=s.wildSpecies[species].naturalAbility;assert.ok(ability);assert.equal(ability.part,'horns');assert.equal(view(s,creature,'world').beastPower.ability.name,ability.name);
 const broken=structuredClone(s);broken.wildSpecies[species].naturalAbility.part='wings';assert.throws(()=>validate(broken),/invalid individual wildlife/);
 assert.equal(untrackedPopulation(s,region,species),initial-1);assert.equal(s.actors[creature].location,landing);
 assert.equal(view(s,'a','player').frontierEncounters,undefined);
 // Local visitor fixture; no traversal, health or cultivation proof seeded.
 s.time=52;s.actors.a.location=landing;s=act(s,'attempt',base+'-survey-site').state;
 const encounter=view(s,'a','player').frontierEncounters[0];assert.equal(encounter.creature,creature);assert.equal(encounter.disposition,'wary');
 const strike=encounter.strike;assert.ok(strike);
 const request=()=>({...q(s,'npc-turn',creature),actorId:creature});
 const idle=resolve(s,request(),'world');assert.equal(idle.result.status,'rejected');assert.equal(idle.state,s);
 const attack=act(s,'attempt',strike);s=attack.state;assert.equal(attack.result.success,true);
 const before=s.actors.a.living.health.hp,mana=s.actors[creature].mana;
 const response=resolve(s,request(),'world');assert.equal(response.result.status,'committed',JSON.stringify(response.result));s=response.state;
 assert.equal(response.result.npcAction.intent,'attempt');assert.equal(response.result.combat.kind,'strike');assert.ok(s.actors.a.living.health.hp<before||response.result.success===false);
 assert.equal(response.result.evolvedAbility?.name,ability.name);assert.equal(s.actors[creature].mana,mana-ability.cost);assert.equal(response.result.evolvedAbility.readyAt,s.time+ability.recovery);assert.equal(s.targets[response.result.npcAction.targetId].combat.naturalForm,species);validate(s);
 assert.equal(s.biospheres[region].populations[species],initial);
 // Shared survival law consumes food only through an actual feeding turn.
 s.time=43200;const stock=s.biospheres[region].populations[plant];
 function turn(){s.time=Math.max(s.time,s.actors[creature].agency.routine.nextAt);const req=request(),o=resolve(s,req,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);assert.deepEqual(resolve(s,req,'world').result,o.result);return o.result;}
 assert.equal(turn().npcAction.targetId,base+'-instinct-retreat');
 // Each rest restores at most its configured amount. Allow the animal's
 // actual recovery priority to run until it is healed, then require feeding.
 let meal=turn();for(let i=0;meal.npcAction.intent==='rest'&&i<4;i++)meal=turn();
 assert.equal(meal.npcAction.targetId,base+'-instinct-feed');assert.equal(meal.wildlifeMeal.prey,plant);assert.equal(s.biospheres[region].populations[plant],stock-1);
 assert.equal(untrackedPopulation(s,region,species),initial-1);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});
test('fatal frontier encounter and single carcass recovery conserve population and stock',()=>{
 let s=setup({producer:'Violet frond',grazer:'Dawn grazer',exposure:12,embodied:true});s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const creature=base+'-resident',region=base+'-region',species=base+'-grazer';
 s.time=52;s.actors.a.location=base+'-landing';s=act(s,'attempt',base+'-survey-site').state;
 const strike=view(s,'a','player').frontierEncounters[0].strike,n=s.biospheres[region].populations[species],hp=s.actors[creature].living.health.hp;
 assert.equal(resolve(s,q(s,'gather',base+'-recover-hide'),'player').result.reason,'carcass-access');
 for(let i=0;i<Math.ceil(hp/18)+2&&!s.lifecycles[creature].death;i++){s=act(s,'attempt',strike).state;}
 assert.ok(s.lifecycles[creature].death);assert.equal(s.biospheres[region].populations[species],n-1);assert.equal(untrackedPopulation(s,region,species),n-1);
 const recovered=act(s,'gather',base+'-recover-hide');s=recovered.state;assert.equal(s.goods.stocks.a[base+'-hide'],1);assert.equal(s.biospheres[region].populations[species],n-1);
 assert.equal(resolve(s,q(s,'gather',base+'-recover-hide'),'player').result.reason,'goods-unavailable');
 assert.equal(view(s,'a','player').frontierEncounters,undefined);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('a naturally walkable expedition surveys, crosses, extracts, returns and crafts a real piece of equipment without native enrolment',async()=>{
 const {executeGameplay}=await import('./gameplay.mjs');
 const {compactScene,runGmBatch,reconcileGmBatch}=await import('./gm-turn.mjs');
 let s=setup(undefined,true,undefined,undefined,undefined,undefined,false,true);
 const register=inputs=>{const o=resolve(s,{requestId:'define-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);};
 // Local artisan's starting experience and workshop are scenario setup;
 // no materials, traversal, discovery, native proofs or creation granted.
 register({professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},items:{blade:{name:'Resonant blade',kind:'weapon'}},recipes:{blade:{inputs:{example:2},outputs:{blade:1},tools:{},failure:{},creation:{profession:'smith',skills:['forging'],challenge:50,properties:{hardness:['example'],resonance:['example']},alternatives:{example:{unit:'piece',category:'mineral',form:'crystal',minimumGrade:2,minimumPurity:60,properties:{hardness:15,resonance:20}}},equipment:{slot:'weapon',channel:'kinetic',property:'hardness',divisor:5}}}},targets:{forge:{location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',cost:1,seconds:60,dc:10,uses:2}}}});
 s.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const ore=base+'-ore',deposit=base+'-deposit',out=base+'-pass-out',back=base+'-pass-back',stock=s.goods.stocks[deposit][ore];
 assert.equal(view(s,'a','player').localPassages,undefined);
 assert.equal(resolve(s,q(s,'move',out),'player').result.reason,'route-unknown');
 assert.equal(resolve(s,q(s,'craft','forge'),'player').result.reason,'material-selection');
 s=act(s,'attempt',base+'-survey-out').state;
 assert.equal(view(s,'a','player').localPassages[0].available,true);
 const closed=structuredClone(s);closed.time=998;
 assert.equal(view(closed,'a','player').localPassages[0].available,false);
 assert.equal(resolve(closed,q(closed,'move',out),'player').result.reason,'rift-closed');
 const injured=structuredClone(s);injured.actors.a.living.health.injuries.push({id:'leg',site:'leg',description:'Immobilised leg',blocks:['walk']});
 assert.equal(resolve(injured,q(injured,'move',out),'player').result.reason,'physical-capability');
 const mana=s.actors.a.mana,cross=act(s,'move',out);s=cross.state;
 assert.equal(s.actors.a.location,base+'-landing');assert.equal(s.actors.a.mana,mana-5);assert.equal(s.dimensional?.a,undefined);
 assert.equal(resolve(s,q(s,'move',back),'player').result.reason,'route-unknown');
 assert.equal(resolve(s,q(s,'gather',base+'-gather'),'player').result.reason,'goods-knowledge');
 const unable=structuredClone(s);unable.actors.a.living.health.injuries.push({id:'hand',site:'arm',description:'Immobilised hand',blocks:['grip']});validate(unable);
 const scene=n=>compactScene(n,'a',{scene:'exploration'}),offers=(n,id)=>scene(n).status.windows.find(x=>x.kind==='exploration')?.options.some(x=>x.targetId===id)??false;
 assert.equal(resolve(unable,q(unable,'attempt',base+'-survey-site'),'player').result.reason,'physical-capability');
 assert.equal(offers(unable,base+'-survey-site'),false,'An injured surveyor must not be offered an impossible survey');
 s=act(s,'attempt',base+'-survey-site').state;s=act(s,'attempt',base+'-survey-back').state;
 const obstructed=structuredClone(s);obstructed.actors.a.living.health.injuries.push({id:'hand',site:'arm',description:'Immobilised hand',blocks:['grip']});validate(obstructed);
 assert.equal(resolve(obstructed,q(obstructed,'gather',base+'-gather'),'player').result.reason,'physical-capability');
 assert.equal(offers(obstructed,base+'-gather'),false,'An injured artisan must not be offered impossible extraction');
 assert.ok(offers(s,base+'-gather'));assert.ok(scene(s).options.some(x=>x.targetId===base+'-gather'));
 const gather=q(s,'gather',base+'-gather'),batch={campaignId:s.campaignId,actorId:'a',expectedRevision:s.revision,steps:[{principal:'player',action:gather,options:{worldTurns:0}}]};
 const gathered=runGmBatch(s,batch);assert.equal(gathered.result.status,'committed',JSON.stringify(gathered.result));assert.equal(gathered.result.steps[0].success,true);assert.deepEqual(reconcileGmBatch(gathered.state,batch,'gm').steps,gathered.result.steps);assert.equal(runGmBatch(gathered.state,batch).state,gathered.state);s=gathered.state;

 assert.equal(s.goods.stocks[deposit][ore],stock-2);assert.equal(s.goods.stocks.a[ore],2);
 assert.equal(s.goods.items[ore].material.origin,base+'-landing');assert.equal(s.goods.items[ore].material.source,deposit);assert.equal(s.goods.items[ore].material.category,'mineral');
 s=act(s,'move',back).state;assert.equal(s.actors.a.location,'yard');assert.equal(s.dimensional?.a,undefined);
 const input={...q(s,'craft','forge'),inputs:{materials:{example:ore}}};
 let state=s,writes=0;const provider={read:async()=>({revision:String(writes),text:JSON.stringify(state)}),replace:async(rev,before,after)=>{assert.equal(rev,String(writes));assert.equal(before,JSON.stringify(state));state=decode(after,state.campaignId);writes++;}};
 const made=await executeGameplay(provider,input,'player',{worldTurns:0});assert.equal(made.status,'committed',JSON.stringify(made));assert.equal(made.success,true);
 const creation=state.history[input.requestId].result.inventory.creation,blade=creation.item;
 assert.deepEqual(creation.components,{[ore]:2});assert.equal(state.goods.stocks.a[ore],undefined);assert.equal(state.goods.stocks.a[blade],1);assert.equal(state.goods.stocks[deposit][ore],stock-2);
 assert.ok(creation.properties.hardness>0);assert.ok(creation.properties.resonance>0);assert.equal(creation.maker,'a');
 assert.deepEqual(await executeGameplay(provider,input,'player',{worldTurns:0}),made);assert.equal(writes,1);
 s=state;register({targets:{equip:{location:'yard',progress:0,goods:{kind:'equip',item:blade,cost:0,seconds:2,dc:0,uses:1}}}});s=act(s,'equip','equip').state;
 assert.equal(s.goods.equipment.a.weapon,blade);validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('independent fieldworker carries a real frontier sample home and receives a finite survey wage; closure cannot teleport a stranded explorer',async()=>{
 let s=setup(undefined,true);s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const ore=base+'-ore',deposit=base+'-deposit',initial=s.goods.stocks[deposit][ore],id='explorer';
 const register=inputs=>{const o=resolve(s,{requestId:'define-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);};
 register({entities:{patron:{kind:'business',name:'Survey office',summary:'A finite funded fieldwork employer',links:[]}},professions:{adventuring:{skills:['fieldcraft'],qualifications:[],levels:[{cp:0,title:'Explorer'}]}},accounts:[id,'patron'],stocks:{[id]:{}},actors:{[id]:{controller:'world',location:'yard',mana:100,attribute:50,proficiency:3,knowledge:[],living:ordinaryHuman('Independent surveyor'),agency:{personality:{ambition:80,diligence:70,caution:60,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}}},targets:{report:{location:'yard',progress:0,profession:{kind:'work',profession:'adventuring',minimumCP:0,cost:0,seconds:12,dc:1,cp:1,uses:1,requiresSkills:['fieldcraft'],requiresQualifications:[],wage:8,fee:0,employer:'patron',reputation:2,surveyReport:{survey:base+'-survey-site',sample:ore}}}}});
 // Starting credentials/contract are authored employment, not travel,
 // survey, material, wage or native cultivation outcomes.
 s.actors[id].career={adventuring:{cp:0,skills:['fieldcraft'],qualifications:[],reputation:0}};
 s.economy.balances.patron=20;
 s.actors[id].agency.goals.push({id:'report',intent:'work',targetId:'report',motive:'duty',priority:100,repeat:false,done:false});
 validate(s);
 const turn=(n)=>{n.time=Math.max(n.time,n.actors[id].agency.routine.nextAt);const request={...q(n,'npc-turn',id),actorId:id},o=resolve(n,request,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);assert.deepEqual(resolve(o.state,request,'world').result,o.result);return o;};
 const {prepareProfession}=await import('./professions.mjs');
 const {prepareTravel}=await import('./travel-law.mjs');
 const early=resolve(s,{...q(s,'work','report'),actorId:id},'world');assert.equal(early.result.reason,'npc-autonomous');
 assert.equal(prepareProfession(s,s.actors[id],s.targets.report,{actorId:id,intent:'work'}).reason,'survey-report-evidence');
 const solo=structuredClone(s);
 // Same frontier, independently chosen companion and a single agreed
 // professional split. The parties still pay their own travel costs.
 s.actors.a.career={adventuring:{cp:0,skills:['fieldcraft'],qualifications:[],reputation:0}};
 s.economy.balances.a=2;s.economy.balances[id]=2;
 s.actors[id].agency.relationships.a={trust:80,respect:40,affection:20,fear:0,resentment:0,loyalty:20,dependence:0,compatibility:30};
 register({targets:{joint:{...structuredClone(s.targets.report),profession:{...s.targets.report.profession,wage:12,fee:2,surveyReport:{survey:base+'-survey-site',sample:ore,companion:id,agreement:'agree',wageShare:5,feeShare:1}}},agree:{location:'yard',progress:0,social:{kind:'expedition-agreement',npc:id,leader:'a',report:'joint',seconds:2}}}});
 const rejected=structuredClone(s);rejected.actors[id].agency.relationships.a.trust=-20;
 const refusal=act(rejected,'interact','agree');assert.equal(refusal.result.social.outcome,'declined');assert.equal(refusal.state.actors[id].location,'yard');
 const agreed=act(s,'interact','agree');assert.equal(agreed.result.social.outcome,'accepted');s=agreed.state;
 // Voluntary withdrawal is an actual ordinary action, not an inferred loss of consent.
 const agreedState=structuredClone(s),local=view(s,'a','player').localExpeditions[0];assert.equal(local.status,'accepted');
 const leave={...q(s,local.intent,local.targetId),inputs:local.inputs},left=resolve(s,leave,'player');assert.equal(left.result.social.outcome,'withdrawn');assert.equal(left.state.economy.balances.a,s.economy.balances.a);assert.equal(left.state.actors[id].location,'yard');assert.deepEqual(resolve(left.state,leave,'player').result,left.result);validate(left.state);
 assert.equal(view(left.state,'a','player').localExpeditions[0].status,'withdrawn');assert.equal(resolve(left.state,q(left.state,'interact','agree'),'player').result.reason,'expedition-already-decided');
 const harmed=structuredClone(agreedState);harmed.actors[id].living.health.hp=10;
 const ownDecision=turn(harmed);assert.equal(ownDecision.result.npcAction.targetId,'agree');assert.equal(ownDecision.result.social.outcome,'withdrawn');assert.equal(view(ownDecision.state,'a','player').localExpeditions[0].status,'withdrawn');
 s=structuredClone(agreedState);
 // A real local hostile encounter, not a pre-established cover state.
 const raider='raider',attack='raider-strike';
 register({actors:{[raider]:{controller:'world',location:'yard',mana:100,attribute:50,proficiency:3,knowledge:[],living:ordinaryHuman('Hostile raider'),agency:{personality:{ambition:10,diligence:70,caution:30,compassion:10,sociability:10},relationships:{},goals:[{id:'raid',intent:'attempt',targetId:attack,motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0}}}},targets:{[attack]:{location:'yard',progress:0,context:{actorId:raider,description:'A hostile strike.',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:20,damageKind:'kinetic',fatal:false,repeatable:true}}}});
 const raid=n=>{n.time=Math.max(n.time,n.actors[raider].agency.routine.nextAt);const request={...q(n,'npc-turn',raider),actorId:raider},o=resolve(n,request,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.npcAction.targetId,attack,JSON.stringify(o.result));assert.equal(o.result.combat?.kind,'strike');assert.equal(o.result.combat.hit,o.result.success);validate(o.state);assert.deepEqual(resolve(o.state,request,'world').result,o.result);return o;};
 s=raid(s).state;
 const mana=s.actors[id].mana;
 const cover=turn(s);assert.equal(cover.result.combat?.kind,'team',JSON.stringify(cover.result));assert.equal(cover.result.combat.mode,'cover');assert.equal(cover.result.combat.ally,'a');assert.equal(cover.state.actors[id].mana,mana-1);
 const protectedState=cover.state;
 // An actual hostile attempt can miss. Cover is consumed by an incoming
 // attempt in either case, but damage can only be absorbed on a hit.
 // Let the independently willing companion renew cover after each miss.
 // Never reroll the same action, alter the seed, or force a successful roll.
 let protectedTrial=structuredClone(protectedState),landed=false;
 for(let i=0;i<8&&!landed;i++){
  const hp=protectedTrial.actors.a.living.health.hp,hit=raid(protectedTrial),combat=hit.result.combat;
  assert.equal(combat.coordination.cover,id);assert.equal(hit.state.actors[id].combatTeam,undefined);
  if(combat.hit){assert.ok(combat.coordination.absorbed>0);assert.equal(hp-hit.state.actors.a.living.health.hp,combat.damage);landed=true;}
  else{
   assert.equal(combat.coordination.absorbed,0);assert.equal(hit.state.actors.a.living.health.hp,hp);
   const renewed=turn(hit.state);assert.equal(renewed.result.combat?.mode,'cover',JSON.stringify(renewed.result));protectedTrial=renewed.state;
  }
 }
 assert.ok(landed,'a renewed protection must absorb damage from a real landed strike');
 const cancelOption=view(protectedState,'a','player').localExpeditions[0],cancelled=resolve(protectedState,{...q(protectedState,cancelOption.intent,cancelOption.targetId),inputs:cancelOption.inputs},'player');assert.equal(cancelled.result.social.outcome,'withdrawn');validate(cancelled.state);
 const exposed=raid(cancelled.state);assert.equal(exposed.result.combat.coordination?.cover,undefined);
 s=agreedState;
 // No shared action/teleportation. The player surveys and crosses on
 // their own, the companion subsequently undertakes independent turns.
 for(const [intent,k] of [['attempt','survey-out'],['move','pass-out'],['attempt','survey-back'],['attempt','survey-site'],['gather','gather'],['move','pass-back']])s=act(s,intent,base+'-'+k).state;
 assert.equal(resolve(s,q(s,'work','joint'),'player').result.reason,'expedition-agreement');
 for(const k of ['survey-out','pass-out','survey-back','survey-site','gather','pass-back']){
  const o=turn(s);assert.equal(o.result.npcAction.targetId,base+'-'+k,JSON.stringify(o.result));s=o.state;
 }
 // A companion who has contributed still has the right to withdraw before settlement.
 const afterWork=view(s,'a','player').localExpeditions[0],late=resolve(s,{...q(s,afterWork.intent,afterWork.targetId),inputs:afterWork.inputs},'player');assert.equal(late.result.social.outcome,'withdrawn');assert.equal(resolve(late.state,q(late.state,'work','joint'),'player').result.reason,'expedition-agreement');assert.equal(late.state.goods.stocks[id][ore],s.goods.stocks[id][ore]);assert.equal(late.state.economy.balances.patron,s.economy.balances.patron);
 const paidTogether=act(s,'work','joint');assert.equal(paidTogether.result.success,true);assert.equal(paidTogether.result.occupation.coinDelta,6);assert.equal(paidTogether.result.occupation.companionCoinDelta,4);
 assert.equal(paidTogether.state.economy.balances.a,8);assert.equal(paidTogether.state.economy.balances[id],6);assert.equal(paidTogether.state.economy.balances.patron,10);
 assert.equal(paidTogether.state.goods.stocks.a[ore],2);assert.equal(paidTogether.state.goods.stocks[id][ore],2);assert.equal(paidTogether.state.goods.stocks[deposit][ore],initial-4);
 assert.equal(resolve(paidTogether.state,q(paidTogether.state,'work','joint'),'player').result.reason,'job-unavailable');
 s=solo;
 for(const expected of ['survey-out','pass-out','survey-back','survey-site','gather']){
  const o=turn(s);assert.equal(o.result.npcAction.targetId,base+'-'+expected,JSON.stringify(o.result));s=o.state;
 }
 assert.equal(s.actors[id].location,base+'-landing');assert.equal(s.goods.stocks[id][ore],2);assert.equal(s.goods.stocks[deposit][ore],initial-2);
 const stranded=structuredClone(s);stranded.time=1001;
 assert.equal(prepareTravel(stranded.actors[id],stranded.targets[base+'-pass-back'],stranded).reason,'rift-closed');
 assert.equal(resolve(stranded,{...q(stranded,'move',base+'-pass-back'),actorId:id},'world').result.reason,'npc-autonomous');
 assert.equal(stranded.actors[id].location,base+'-landing');assert.equal(stranded.goods.stocks[id][ore],2);
 stranded.time=1212;const returned=turn(stranded);assert.equal(returned.result.npcAction.targetId,base+'-pass-back');assert.equal(returned.state.actors[id].location,'yard');
 s=returned.state;const paid=turn(s);s=paid.state;
 assert.equal(paid.result.npcAction.targetId,'report');assert.deepEqual(paid.result.occupation.surveyReport,{survey:base+'-survey-site',sample:ore});
 assert.equal(s.economy.balances[id],8);assert.equal(s.economy.balances.patron,12);assert.equal(s.goods.stocks[id][ore],2);assert.equal(s.targets.report.profession.uses,0);assert.equal(s.dimensional?.[id],undefined);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('a later natural aperture reaches an existing frontier without duplicating its realm, resources or ecology',()=>{
 let s=setup(undefined,true);s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const oldScopes=structuredClone(s.worldScopes),oldStock=structuredClone(s.goods.stocks[base+'-deposit']),oldBios=structuredClone(s.biospheres);
 const second='natural-echo-door',dest=base+'-anchor';
 const source={law:'da',location:'yard',fact:'fact-second-source',emergence:{key:'echo-door',destination:dest,opensAt:s.time+6,closesAt:s.time+106,period:200,walkable:true}};
 const request={requestId:'second-source',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{'second-source':{kind:'object',name:'Second landmark',summary:'Another natural source.',links:[]}},facts:{'fact-second-source':{entityId:'second-source',text:'Second landmark.',kind:'fact',discovery:'resolved'}},dimensionalAnchors:{'second-source':source}}};
 const invalid=structuredClone(request);invalid.inputs.dimensionalAnchors['second-source'].emergence.destination='missing-anchor';
 assert.equal(resolve(s,invalid,'gm').result.status,'rejected');
 const duplicate=structuredClone(request);duplicate.inputs.dimensionalAnchors['second-source'].emergence.profile={stratum:'higher',category:'other',aether:'rich',fabric:'stable'};
 assert.equal(resolve(s,duplicate,'gm').result.status,'rejected');
 const r=resolve(s,request,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 assert.equal(s.dimensionalRifts[second+'-out'],undefined);
 s=act(s,'practice','wait').state;
 assert.equal(s.dimensionalRifts[second+'-out'].to,dest);assert.equal(s.dimensionalRifts[second+'-back'].from,dest);
 assert.equal(s.dimensionalRifts[second+'-out'].opensAt,18);
 assert.deepEqual(s.worldScopes,oldScopes);assert.deepEqual(s.biospheres,oldBios);assert.deepEqual(s.goods.stocks[base+'-deposit'],oldStock);
 assert.equal(s.world.entities[second+'-realm'],undefined);assert.equal(view(s,'a','player').knownRifts,undefined);
 s=act(s,'attempt',second+'-survey-out').state;
 assert.equal(view(s,'a','player').knownRealms.length,0);
 s=act(s,'move',second+'-pass-out').state;assert.equal(s.actors.a.location,base+'-landing');
 s=act(s,'attempt',second+'-survey-back').state;
 s=act(s,'move',second+'-pass-back').state;assert.equal(s.actors.a.location,'yard');
 assert.deepEqual(s.worldScopes,oldScopes);assert.deepEqual(s.goods.stocks[base+'-deposit'],oldStock);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('large persistent world grows past legacy registry limits while preserving local ancestry and exact aggregates',()=>{
 let s=setup({producer:'Violet frond',grazer:'Dawn grazer',exposure:12});
 const inputs={entities:{},facts:{},worldScopes:{},biospheres:{},wildSpecies:{}};
 const add=(id,kind)=>{const fact='fact-'+id;inputs.entities[id]={kind,name:id,summary:'Distant region or species in the scale fixture.',links:[]};inputs.facts[fact]={entityId:id,text:id,kind:'fact',discovery:'resolved'};return fact;};
 const root='scale-realm';inputs.worldScopes[root]={kind:'realm',fact:add(root,'realm'),resistance:2};
 for(let i=0;i<129;i++){const id='scale-species-'+i;inputs.wildSpecies[id]={fact:add(id,'species'),family:'scale-fauna'};}
 for(let i=0;i<4;i++){
  const world='scale-world-'+i;inputs.worldScopes[world]={kind:'world',parent:root,fact:add(world,'world'),resistance:2};
  for(let j=0;j<128;j++){const id=world+'-region-'+j;inputs.worldScopes[id]={kind:'region',parent:world,fact:add(id,'region'),resistance:1,locations:[id+'-site']};inputs.biospheres[id]={capacity:100,populations:{'scale-species-0':3}};}
 }
 // Preserve the existing 100-entry transaction bound.
 const register=ids=>{const batch={};for(const [map,entries] of Object.entries(inputs)){const selected=Object.fromEntries(Object.entries(entries).filter(([id])=>ids.includes(map==='facts'?id.slice(5):id)));if(Object.keys(selected).length)batch[map]=selected;}
  const request={requestId:'large-registration-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:batch};
  const registered=resolve(s,request,'gm');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;};
 register([root,...Object.keys(inputs.worldScopes).filter(id=>inputs.worldScopes[id].kind==='world')]);
 const species=Object.keys(inputs.wildSpecies),regions=Object.keys(inputs.biospheres);
 for(let i=0;i<species.length;i+=25)register(species.slice(i,i+25));
 for(let i=0;i<regions.length;i+=25)register(regions.slice(i,i+25));
 assert.equal(Object.keys(s.worldScopes).length,517);assert.equal(Object.keys(s.wildSpecies).length,129);
 assert.equal(scopeLeaves(s,root).length,512);
 assert.deepEqual(scopeTotals(s,root),{capacity:51200,population:1536,species:{'scale-species-0':1536}});
 assert.equal(scopeContains(s,'scale-world-2','scale-world-2-region-0-site'),true);assert.equal(scopeContains(s,'scale-world-1','scale-world-2-region-0-site'),false);
 assert.ok(hasWorldScopeCapacity(s,3,2));assert.equal(hasWorldScopeCapacity(s,worldScopeLimits.scopes,0),false);
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 assert.equal(Object.keys(s.worldScopes).length,520);assert.equal(Object.keys(s.wildSpecies).length,131);
 assert.equal(s.dimensionalRifts[base+'-out'].opensAt,12);assert.equal(scopeContains(s,base+'-realm',base+'-landing'),true);
 assert.deepEqual(scopeTotals(s,root),{capacity:51200,population:1536,species:{'scale-species-0':1536}});
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('natural frontier ruin has independently discovered interior, finite archaeological materials and persistent return routes',()=>{
 let s=setup(undefined,true,{name:'The Fallen Observatory',exposure:8});
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const ruin=base+'-ruin',cache=base+'-cache',fragment=base+'-fragment',evidence='fact-'+base+'-evidence';
 assert.ok(s.worldScopes[base+'-region'].locations.includes(ruin));
 assert.equal(view(s,'a','player').knowledge.includes(evidence),false);
 s=act(s,'attempt',base+'-survey-out').state;s=act(s,'move',base+'-pass-out').state;
 assert.equal(resolve(s,q(s,'move',base+'-enter-ruin'),'player').result.reason,'route-unknown');
 s=act(s,'attempt',base+'-survey-site').state;
 assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===base+'-enter-ruin'));
 s=act(s,'move',base+'-enter-ruin').state;assert.equal(s.actors.a.location,ruin);
 assert.equal(resolve(s,q(s,'gather',base+'-recover-fragment'),'player').result.reason,'goods-knowledge');
 const hp=s.actors.a.living.health.hp;s=act(s,'attempt',base+'-survey-ruin').state;assert.equal(s.actors.a.living.health.hp,hp-8);assert.ok(s.actors.a.knowledge.includes(evidence));
 const before=s.goods.stocks[cache][fragment];s=act(s,'gather',base+'-recover-fragment').state;assert.equal(s.goods.stocks[cache][fragment],before-1);assert.equal(s.goods.stocks.a[fragment],1);
 s=act(s,'move',base+'-leave-ruin').state;s=act(s,'attempt',base+'-survey-back').state;s=act(s,'move',base+'-pass-back').state;
 assert.equal(s.actors.a.location,'yard');assert.equal(s.goods.stocks[cache][fragment],before-1);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('an inhabited natural frontier has a persistent independent council, civilian population and conserved market trade',()=>{
 let s=setup(undefined,true,undefined,{name:'Hearthmere',steward:'Ilyra',population:100,productivity:15});
 s.economy.balances.a=10;
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const town=base+'-town',council=base+'-council',resident=base+'-steward',food=base+'-grain',ore=base+'-ore';
 assert.equal(s.civilianSettlements[town].resident,100);assert.equal(s.actors[resident].controller,'world');assert.equal(s.organisations[council].members[resident].role,'steward');assert.equal(s.economy.balances[council],0);
 assert.equal((view(s,'a','player').civilianSettlements??[]).some(x=>x.id===town),false);
 s=act(s,'attempt',base+'-survey-out').state;s=act(s,'move',base+'-pass-out').state;s=act(s,'attempt',base+'-survey-site').state;s=act(s,'gather',base+'-gather').state;s=act(s,'move',base+'-enter-town').state;
 assert.equal(resolve(s,q(s,'buy',base+'-buy-grain'),'player').result.reason,'goods-knowledge');
 s=act(s,'attempt',base+'-survey-town').state;
 const stock=s.goods.stocks[council][food],civilian=s.goods.stocks[town][food];
 assert.ok(view(s,'a','player').frontierOptions.some(x=>x.intent==='buy'&&x.item===food));
 assert.equal(resolve(s,q(s,'sell',base+'-sell-mineral'),'player').result.reason,'funds');
 s=act(s,'buy',base+'-buy-grain').state;assert.equal(s.goods.stocks[council][food],stock-1);assert.equal(s.economy.balances[council],2);assert.equal(s.economy.balances.a,8);
 s=act(s,'sell',base+'-sell-mineral').state;assert.equal(s.goods.stocks[council][ore],1);assert.equal(s.economy.balances.a,10);assert.equal(s.goods.stocks[town][food],civilian);
 s=act(s,'move',base+'-leave-town').state;s=act(s,'attempt',base+'-survey-back').state;s=act(s,'move',base+'-pass-back').state;
 assert.equal(s.actors.a.location,'yard');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 // Late formation catches up only the settlement's own elapsed days.
 let late=setup(undefined,true,undefined,{name:'Hearthmere',steward:'Ilyra',population:100,productivity:15});
 late.time=2*86400-6;late=act(late,'practice','wait').state;assert.equal(late.goods.stocks[town][food],40);
});

test('branching ruins reveal only adjacent chambers, retain an independent native inhabitant, and recover a finite cache',()=>{
 const chambers=[{name:'Western gallery',parent:-1,exposure:3,dc:6},{name:'Eastern gallery',parent:-1,exposure:5,dc:8},{name:'Buried archive',parent:1,exposure:7,dc:10}];
 let s=setup({producer:'Cavern moss',grazer:'Cavern grazer',exposure:4,embodied:true},true,{name:'The Buried Archive',exposure:4,chambers,resident:true});
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const root=base+'-ruin',west=base+'-chamber-1',east=base+'-chamber-2',deep=base+'-chamber-3',resident=base+'-resident',cache=base+'-cache',fragment=base+'-fragment',evidence='fact-'+base+'-evidence';
 assert.equal(s.actors[resident].location,deep);assert.equal(s.actors[resident].wildlife.instinct.refuge,east);assert.equal(s.actors[resident].controller,'world');assert.equal(s.goods.items[fragment].material.origin,deep);
 s=act(s,'attempt',base+'-survey-out').state;s=act(s,'move',base+'-pass-out').state;s=act(s,'attempt',base+'-survey-site').state;s=act(s,'move',base+'-enter-ruin').state;
 assert.equal(s.actors.a.location,root);assert.equal(resolve(s,q(s,'move',base+'-enter-chamber-1'),'player').result.reason,'route-unknown');
 s=act(s,'attempt',base+'-survey-ruin').state;
 assert.ok(s.actors.a.knowledge.includes('fact-'+west));assert.ok(s.actors.a.knowledge.includes('fact-'+east));assert.equal(s.actors.a.knowledge.includes('fact-'+deep),false);
 s=act(s,'move',base+'-enter-chamber-1').state;let hp=s.actors.a.living.health.hp;s=act(s,'attempt',base+'-survey-chamber-1').state;assert.equal(s.actors.a.living.health.hp,hp-3);assert.ok(s.actors.a.knowledge.includes('fact-'+west+'-trace'));assert.equal(s.actors.a.knowledge.includes(evidence),false);
 s=act(s,'move',base+'-leave-chamber-1').state;s=act(s,'move',base+'-enter-chamber-2').state;
 assert.equal(resolve(s,q(s,'move',base+'-enter-chamber-3'),'player').result.reason,'route-unknown');
 s=act(s,'attempt',base+'-survey-chamber-2').state;assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===base+'-enter-chamber-3'));
 s=act(s,'move',base+'-enter-chamber-3').state;assert.equal(s.actors.a.location,deep);assert.ok(view(s,'a','player').frontierEncounters.some(x=>x.creature===resident&&x.strike));
 assert.equal(resolve(s,q(s,'gather',base+'-recover-fragment'),'player').result.reason,'goods-knowledge');
 hp=s.actors.a.living.health.hp;s=act(s,'attempt',base+'-survey-chamber-3').state;assert.equal(s.actors.a.living.health.hp,hp-7);assert.ok(s.actors.a.knowledge.includes(evidence));
 const stock=s.goods.stocks[cache][fragment];s=act(s,'gather',base+'-recover-fragment').state;assert.equal(s.goods.stocks[cache][fragment],stock-1);
 s=act(s,'move',base+'-leave-chamber-3').state;s=act(s,'move',base+'-leave-chamber-2').state;s=act(s,'move',base+'-leave-ruin').state;s=act(s,'attempt',base+'-survey-back').state;s=act(s,'move',base+'-pass-back').state;
 assert.equal(s.actors.a.location,'yard');assert.equal(s.goods.stocks[cache][fragment],stock-1);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('independent ambitious fieldworker explores an interior, retreats under closure and returns with real findings',()=>{
 let s=setup(undefined,true,{name:'The Quiet Archive',exposure:3,chambers:[{name:'Archive gallery',parent:-1,exposure:3,dc:6}]});
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const id='archivist',fragment=base+'-fragment',cache=base+'-cache',evidence='fact-'+base+'-evidence',initial=s.goods.stocks[cache][fragment];
 const reg=resolve(s,{requestId:'register-fieldworker',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{professions:{adventuring:{skills:['fieldcraft'],qualifications:[],levels:[{cp:0,title:'Explorer'}]}},accounts:[id],stocks:{[id]:{}},actors:{[id]:{controller:'world',location:'yard',mana:100,attribute:50,proficiency:3,knowledge:[],living:ordinaryHuman('Independent archivist'),agency:{personality:{ambition:95,diligence:80,caution:50,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}}}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;s.actors[id].career={adventuring:{cp:0,skills:['fieldcraft'],qualifications:[],reputation:0}};validate(s);
 const turn=n=>{n.time=Math.max(n.time,n.actors[id].agency.routine.nextAt);const request={...q(n,'npc-turn',id),actorId:id},o=resolve(n,request,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);assert.deepEqual(resolve(o.state,request,'world').result,o.result);return o;};
 for(const k of ['survey-out','pass-out','survey-back','survey-site','enter-ruin','survey-ruin','enter-chamber-1']){
  const o=turn(s);assert.equal(o.result.npcAction.targetId,base+'-'+k,JSON.stringify(o.result));s=o.state;
 }
 const trapped=structuredClone(s);trapped.time=1001;
 let retreat=turn(trapped);assert.equal(retreat.result.npcAction.targetId,base+'-leave-chamber-1');retreat=turn(retreat.state);assert.equal(retreat.result.npcAction.targetId,base+'-leave-ruin');
 assert.equal(retreat.state.actors[id].location,base+'-landing');assert.equal(retreat.state.goods.stocks[cache][fragment],initial);assert.equal(retreat.state.actors[id].knowledge.includes(evidence),false);
 const waiting=resolve(retreat.state,{...q(retreat.state,'npc-turn',id),actorId:id},'world');assert.equal(waiting.result.status,'rejected');assert.equal(waiting.state,retreat.state);
 for(const k of ['survey-chamber-1','recover-fragment']){
  const o=turn(s);assert.equal(o.result.npcAction.targetId,base+'-'+k,JSON.stringify(o.result));s=o.state;
 }
 // The archive changes while the independent explorer is present; the
 // completed original survey remains intact and does not grant new knowledge.
 const evolved=extendRuin(s,base+'-chamber-1');
 let n=evolved;
 for(const k of ['survey-new-opening','enter-chamber-9','survey-chamber-9','recover-chamber-9','leave-chamber-9']){
  const o=turn(n);assert.equal(o.result.npcAction.targetId,base+'-'+k,JSON.stringify(o.result));n=o.state;
 }
 assert.equal(n.goods.stocks[id][base+'-chamber-9-fragment'],1);
 for(const k of ['leave-chamber-1','leave-ruin','gather','pass-back']){
  const o=turn(s);assert.equal(o.result.npcAction.targetId,base+'-'+k,JSON.stringify(o.result));s=o.state;
 }
 assert.equal(s.actors[id].location,'yard');assert.ok(s.actors[id].knowledge.includes(evidence));assert.equal(s.goods.stocks[id][fragment],1);assert.equal(s.goods.stocks[cache][fragment],initial-1);assert.equal(s.goods.stocks[id][base+'-ore'],2);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('larger generated ruins use stable connected chambers, adjacent discovery and finite recovery without new RNG',()=>{
 let s=setup(undefined,true,{name:'The Layered Ruin',exposure:2,generatedChambers:6});
 s=act(s,'practice','wait').state;const before=structuredClone(s),formed=act(s,'practice','wait2');s=formed.state;
 assert.deepEqual(resolve(before,q(before,'practice','wait2'),'player'),formed);
 const room=i=>base+'-chamber-'+i,root=base+'-ruin';
 const rooms=s.worldScopes[base+'-region'].locations.filter(x=>x.startsWith(base+'-chamber-'));assert.equal(rooms.length,6);
 const lineage=[];let loc=room(6);
 while(loc!==root){const index=Number(loc.slice(loc.lastIndexOf('-')+1));lineage.unshift(index);const target=s.targets[base+'-leave-chamber-'+index];assert.ok(target.travel.to===root||Number(target.travel.to.slice(target.travel.to.lastIndexOf('-')+1))<index);loc=target.travel.to;}
 assert.equal(s.actors.a.knowledge.includes('fact-'+room(6)),false);
 s=act(s,'attempt',base+'-survey-out').state;s=act(s,'move',base+'-pass-out').state;s=act(s,'attempt',base+'-survey-site').state;s=act(s,'move',base+'-enter-ruin').state;
 const evidence='fact-'+base+'-evidence';assert.equal(s.actors.a.knowledge.includes(evidence),false);
 let survey=base+'-survey-ruin';
 for(const index of lineage){
  const enter=base+'-enter-chamber-'+index;assert.equal(resolve(s,q(s,'move',enter),'player').result.reason,'route-unknown');
  s=act(s,'attempt',survey).state;assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===enter));s=act(s,'move',enter).state;survey=base+'-survey-chamber-'+index;
 }
 assert.equal(s.actors.a.location,room(6));assert.equal(s.actors.a.knowledge.includes(evidence),false);
 s=act(s,'attempt',survey).state;assert.ok(s.actors.a.knowledge.includes(evidence));
 const cache=base+'-cache',fragment=base+'-fragment',stock=s.goods.stocks[cache][fragment];s=act(s,'gather',base+'-recover-fragment').state;assert.equal(s.goods.stocks[cache][fragment],stock-1);
 for(const index of [...lineage].reverse())s=act(s,'move',base+'-leave-chamber-'+index).state;
 s=act(s,'move',base+'-leave-ruin').state;s=act(s,'attempt',base+'-survey-back').state;s=act(s,'move',base+'-pass-back').state;
 assert.equal(s.actors.a.location,'yard');assert.equal(s.goods.stocks[cache][fragment],stock-1);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('army and supply movement share the actual departure window, not a second crossing after projected arrival',async()=>{
 const {prepareWarfare}=await import('./warfare.mjs');
 let s=setup(undefined,true);s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const route=base+'-pass-out',pass=s.targets[route],landing=pass.travel.to,knowledge=pass.travel.knowledge;
 const npc=name=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[knowledge],living:ordinaryHuman(name),agency:{personality:{ambition:50,diligence:80,caution:50,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}});
 const entity=name=>({kind:'guild',name,summary:name,links:[]}),institution=founder=>({entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Master',rank:2,permissions:['appoint','treasury']}},members:{[founder]:{role:'leader'}},objectives:{}});
 const order=warfare=>({location:'yard',progress:0,context:{actorId:'b',description:'Passage logistics',dc:1,cost:pass.travel.cost,seconds:pass.travel.seconds,uses:1,requiresKnowledge:[knowledge],successFacts:[]},warfare});
 const town=(name,location)=>({name,location,founder:'east',food:'rations',population:10,storage:100,productivity:10});
 const registered=resolve(s,{requestId:'register-transit-logistics',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{east:entity('East guild'),west:entity('West guild'),homeDepot:entity('Home depot'),fieldDepot:entity('Field depot'),homeTown:entity('Home town'),fieldTown:entity('Field town')},actors:{b:npc('Quartermaster'),c:npc('Other founder')},accounts:['east','west'],organisations:{east:institution('b'),west:institution('c')},items:{rations:{name:'Rations',kind:'food'}},stocks:{homeDepot:{rations:100},fieldDepot:{},homeTown:{rations:100},fieldTown:{}},civilianSettlements:{homeTown:town('Home town','yard'),fieldTown:town('Field town',landing)},militaryCampaigns:{war:{name:'Frontier transit',sides:['east','west']}},militaryUnits:{guard:{org:'east',commander:'b',name:'Guard',kind:'mixed',location:'yard',capacity:10,training:50,supplyItem:'rations'}},militaryDepots:{homeDepot:{org:'east',location:'yard',capacity:100},fieldDepot:{org:'east',location:landing,capacity:100}},targets:{ordinaryRoute:{location:'yard',progress:0,travel:{to:landing,cost:pass.travel.cost,seconds:pass.travel.seconds,knowledge}},march:order({kind:'march',campaign:'war',unit:'guard',route}),ordinaryMarch:order({kind:'march',campaign:'war',unit:'guard',route:'ordinaryRoute'}),convoy:order({kind:'convoy',campaign:'war',source:'homeDepot',destination:'fieldDepot',route,item:'rations',amount:20}),civilian:order({kind:'civilian-convoy',org:'east',settlement:'homeTown',destination:'fieldTown',route,amount:20}),waitWindow:{location:'yard',progress:0,context:{actorId:'a',description:'Observe until final crossing window',dc:1,cost:0,seconds:994-s.time,uses:1,requiresKnowledge:[],successFacts:[]}}}}},'gm');
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 // Disposable deployed roster. The natural passage itself is generated by
 // the actual world clock, and the final six seconds are reached by action.
 s.militaryUnits.guard.reserve=0;s.militaryUnits.guard.active=10;s.militaryUnits.guard.supplies=20;validate(s);s=act(s,'attempt','waitWindow').state;assert.equal(s.time,994);
 for(const targetId of ['march','convoy','civilian']){
  const request={actorId:'b',intent:'attempt',targetId};assert.equal(prepareWarfare(s,request,s.targets[targetId]).reason,undefined,targetId);
  const late=structuredClone(s);late.time++;assert.equal(prepareWarfare(late,request,late.targets[targetId]).reason,'rift-closed');
  const state=structuredClone(s);state.actors.b.agency.goals=[{id:'transit',intent:'attempt',targetId,motive:'duty',priority:100,repeat:false,done:false}];state.actors.b.agency.routine.nextAt=state.time;validate(state);
  const q={requestId:'cross-'+targetId,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,intent:'npc-turn',actorId:'b',targetId:'b'},out=resolve(state,q,'world');assert.equal(out.result.status,'committed',JSON.stringify({targetId,result:out.result}));assert.equal(out.result.npcAction.targetId,targetId);assert.equal(out.state.time,1000);assert.equal(out.state.actors.b.location,landing);assert.equal(out.state.actors.b.mana,state.actors.b.mana-pass.travel.cost);assert.equal(out.state.targets[targetId].context.uses,0);
  if(targetId==='march'){assert.equal(out.state.militaryUnits.guard.location,landing);assert.equal(out.state.militaryUnits.guard.supplies,19);}else {const [from,to]=targetId==='convoy'?['homeDepot','fieldDepot']:['homeTown','fieldTown'];assert.equal(out.state.goods.stocks[from].rations,80);assert.equal(out.state.goods.stocks[to].rations,20);}
  validate(out.state);assert.deepEqual(resolve(out.state,q,'world'),out);
 }
 const collapsed=structuredClone(s);collapsed.worldScopes[base+'-region'].terrainIntegrity=0;validate(collapsed);assert.equal(prepareWarfare(collapsed,{actorId:'b',intent:'attempt',targetId:'ordinaryMarch'},collapsed.targets.ordinaryMarch).reason,'terrain-collapsed');assert.equal(prepareWarfare(collapsed,{actorId:'b',intent:'attempt',targetId:'march'},collapsed.targets.march).reason,undefined);
});


test('an aperture survey contract pays real personally documented fieldwork, not hearsay or physical trophies',()=>{
 let s=setup(undefined,true);s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const survey=base+'-survey-out',rift=base+'-out',fact=s.dimensionalRifts[rift].fact,partner='explorer';
 const register=inputs=>{const o=resolve(s,{requestId:'define-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);};
 const report={location:'yard',progress:0,profession:{kind:'work',profession:'adventuring',minimumCP:0,cost:0,seconds:12,dc:1,cp:1,uses:1,requiresSkills:['fieldcraft'],requiresQualifications:[],wage:8,fee:0,employer:'patron',reputation:2,surveyReport:{survey}}};
 register({entities:{patron:{kind:'business',name:'Survey office',summary:'Local paid aperture survey work',links:[]}},professions:{adventuring:{skills:['fieldcraft'],qualifications:[],levels:[{cp:0,title:'Explorer'}]}},accounts:[partner,'patron'],stocks:{[partner]:{}},actors:{[partner]:{controller:'world',location:'yard',mana:100,attribute:50,proficiency:3,knowledge:[],living:ordinaryHuman('Independent surveyor'),agency:{personality:{ambition:80,diligence:70,caution:60,compassion:40,sociability:40},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}}},targets:{report}});
 for(const id of ['a',partner])s.actors[id].career={adventuring:{cp:0,skills:['fieldcraft'],qualifications:[],reputation:0}};
 s.economy.balances.patron=20;
 const early=resolve(s,q(s,'work','report'),'player');assert.equal(early.result.reason,'survey-report-evidence');
 const hearsay=structuredClone(s);hearsay.actors.a.knowledge.push(fact);assert.equal(resolve(hearsay,q(hearsay,'work','report'),'player').result.reason,'survey-report-evidence');
 const invalid=structuredClone(s);invalid.targets.report.profession.surveyReport.sample=base+'-ore';assert.throws(()=>validate(invalid),/invalid aperture report/);
 const joint={...structuredClone(report),profession:{...report.profession,wage:12,surveyReport:{survey,companion:partner,agreement:'agree',wageShare:5,feeShare:0}}};
 register({targets:{joint,agree:{location:'yard',progress:0,social:{kind:'expedition-agreement',npc:partner,leader:'a',report:'joint',seconds:2}}}});
 s.actors[partner].agency.relationships.a={trust:80,respect:40,affection:20,fear:0,resentment:0,loyalty:20,dependence:0,compatibility:30};
 const reluctant=structuredClone(s);reluctant.actors[partner].agency.relationships.a.trust=-90;
 const contextual={...q(reluctant,'interact','agree'),inputs:{purpose:'request-expedition',utterance:'Would you survey alongside me?',npcDecision:true}};
 assert.equal(resolve(reluctant,contextual,'player').result.reason,'unauthorized');const decision=resolve(reluctant,contextual,'gm');assert.equal(decision.result.social.outcome,'accepted');assert.equal(decision.result.social.dialogue.utterance,contextual.inputs.utterance);validate(decision.state);assert.deepEqual(resolve(decision.state,contextual,'gm'),decision);
 assert.equal(resolve(s,{...contextual,inputs:{...contextual.inputs,npcDecision:false}},'gm').result.social.outcome,'declined');
 const unqualified=structuredClone(reluctant);delete unqualified.actors[partner].career;assert.equal(resolve(unqualified,contextual,'gm').result.social.outcome,'declined');
 const accepted=act(s,'interact','agree');assert.equal(accepted.result.social.outcome,'accepted');s=accepted.state;
 s=act(s,'attempt',survey).state;
 assert.equal(resolve(s,q(s,'work','joint'),'player').result.reason,'expedition-agreement');
 const turn={...q(s,'npc-turn',partner),actorId:partner},o=resolve(s,turn,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.npcAction.targetId,survey,JSON.stringify(o.result));assert.equal(o.result.discovery.survey.actor,partner);s=o.state;validate(s);
 const withdrawn=structuredClone(s),opt=view(withdrawn,'a','player').localExpeditions[0],left=resolve(withdrawn,{...q(withdrawn,opt.intent,opt.targetId),inputs:opt.inputs},'player');assert.equal(left.result.social.outcome,'withdrawn');assert.equal(resolve(left.state,q(left.state,'work','joint'),'player').result.reason,'expedition-agreement');
 const before=s.economy.balances.a,other=s.economy.balances[partner];
 const payment=act(s,'work','joint');assert.equal(payment.result.occupation.surveyReport.rift,rift);assert.equal(payment.result.occupation.coinDelta,7);assert.equal(payment.result.occupation.companionCoinDelta,5);s=payment.state;
 assert.equal(s.economy.balances.a,before+7);assert.equal(s.economy.balances[partner],other+5);assert.equal(s.economy.balances.patron,8);assert.deepEqual(s.goods.stocks.a,{});assert.equal(resolve(s,q(s,'work','joint'),'player').result.reason,'job-unavailable');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('generated botanical material shares a sustainable harvest reserve, requires real appraisal and enters a property-only design',()=>{
 const ecology={producer:'Violet frond',grazer:'Dawn grazer',exposure:2,fibre:{name:'Violet frond fibre',appraisal:{profession:'weaving',skill:'fibrework'}}};
 let s=setup(ecology,true);s.actors.a.career={weaving:{cp:0,skills:['fibrework'],qualifications:[],reputation:0,mastery:{fibrework:70}}};s.actors.a.attribute=100;
 const reg=resolve(s,{requestId:'define-weaving',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{items:{cloth:{name:'Woven cloth',kind:'cloth'}},recipes:{weave:{inputs:{fibre:2},outputs:{cloth:1},tools:{},failure:{},creation:{profession:'weaving',skills:['fibrework'],challenge:30,properties:{tensile:['fibre'],resonance:['fibre']},alternatives:{fibre:{unit:'piece',category:'botanical',form:'fibre',properties:{tensile:10,resonance:10}}}}}},targets:{weave:{location:'yard',progress:0,goods:{kind:'craft',recipe:'weave',cost:1,seconds:60,dc:5,uses:2}}}}},'gm');
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s=act(s,'practice','wait').state;const before=structuredClone(s),formed=act(s,'practice','wait2');s=formed.state;assert.deepEqual(resolve(before,q(before,'practice','wait2'),'player'),formed);
 const item=base+'-fibre',region=base+'-region',plant=base+'-flora',g=base+'-harvest-fibre',appraise=base+'-appraise-fibre';
 const profile=structuredClone(s.goods.items[item]),reserve=s.targets[g].goods.harvest.reserve;assert.equal(profile.material.source,plant);assert.equal(profile.material.origin,base+'-landing');assert.equal(s.targets[base+'-forage'].goods.harvest.reserve,reserve);
 s=act(s,'attempt',base+'-survey-out').state;s=act(s,'move',base+'-pass-out').state;
 assert.equal(resolve(s,q(s,'gather',g),'player').result.reason,'goods-knowledge');
 s=act(s,'attempt',base+'-survey-site').state;s=act(s,'attempt',base+'-survey-back').state;
 assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===g));assert.equal(resolve(s,q(s,'appraise',appraise),'player').result.reason,'materials-or-tools');
 const depleted=structuredClone(s);depleted.biospheres[region].populations[plant]=reserve+1;
 for(const target of [g,base+'-forage']){const r=resolve(depleted,q(depleted,'gather',target),'player');assert.equal(r.result.status,'committed');assert.equal(r.result.success,true);assert.deepEqual(r.result.inventory.harvest.conservation,{reserve,before:reserve+1,remaining:reserve-1});validate(r.state);}
 const initial=s.biospheres[region].populations[plant];s=act(s,'gather',g).state;assert.equal(s.biospheres[region].populations[plant],initial-2);assert.equal(s.goods.stocks.a[item],2);
 assert.equal(view(s,'a','player').inventory.find(x=>x.item===item).material.properties,undefined);
 const early=structuredClone(s);early.actors.a.location='yard';const earlyRequest={...q(early,'craft','weave'),inputs:{materials:{fibre:item}}};assert.equal(resolve(early,earlyRequest,'player').result.reason,'material-unappraised');
 s=act(s,'appraise',appraise).state;assert.deepEqual(view(s,'a','player').inventory.find(x=>x.item===item).material,profile.material);
 s=act(s,'move',base+'-pass-back').state;const request={...q(s,'craft','weave'),inputs:{materials:{fibre:item}}},made=resolve(s,request,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.equal(made.result.success,true);s=made.state;
 assert.deepEqual(made.result.inventory.creation.components,{[item]:2});assert.ok(made.result.inventory.creation.properties.tensile>0);assert.equal(s.goods.stocks.a[item],undefined);assert.equal(s.goods.stocks.a[made.result.inventory.creation.item],1);assert.deepEqual(resolve(s,request,'player').result,made.result);
 const elapsed=s.time;s.time=2*86400;advanceNaturalEcology(s,elapsed);assert.deepEqual(s.goods.items[item],profile);assert.equal(s.goods.stocks.a[item],undefined);validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('optional mineral strata have separate knowledge, finite stock, stable measured properties and ordinary creation compatibility',()=>{
 let s=setup(undefined,true,undefined,undefined,'Ironvein');
 const register=inputs=>{const r=resolve(s,{requestId:'define-secondary-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);};
 register({professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},items:{blade:{name:'Field blade',kind:'weapon'}},recipes:{blade:{inputs:{mineral:2},outputs:{blade:1},tools:{},failure:{},creation:{profession:'smith',skills:['forging'],challenge:20,alternatives:{mineral:{unit:'piece',category:'mineral',form:'crystal',properties:{hardness:15,resonance:10}}},properties:{hardness:['mineral'],resonance:['mineral']},equipment:{slot:'weapon',channel:'kinetic',property:'hardness',divisor:5}}}},targets:{forge:{location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',cost:1,seconds:10,dc:1,uses:1}}}});
 s.actors.a.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};s.actors.a.attribute=100;
 s=act(s,'practice','wait').state;const before=structuredClone(s),formed=act(s,'practice','wait2');s=formed.state;assert.deepEqual(resolve(before,q(before,'practice','wait2'),'player'),formed);
 const vein=base+'-secondary-vein',mineral=base+'-secondary-mineral',primary=base+'-ore',deposit=base+'-deposit',stock=s.goods.stocks[vein][mineral],primaryStock=s.goods.stocks[deposit][primary],profile=structuredClone(s.goods.items[mineral]);
 assert.equal(profile.material.source,vein);assert.equal(profile.material.origin,base+'-landing');assert.notEqual(profile.material.source,s.goods.items[primary].material.source);
 const forged=structuredClone(s);forged.goods.items[mineral].material.purity--;assert.throws(()=>validate(forged),/generated mineral provenance/);
 for(const [intent,suffix] of [['attempt','survey-out'],['move','pass-out'],['attempt','survey-back'],['attempt','survey-site']])s=act(s,intent,base+'-'+suffix).state;
 assert.equal(resolve(s,q(s,'gather',base+'-gather-secondary'),'player').result.reason,'goods-knowledge');assert.ok(!view(s,'a','player').frontierOptions.some(x=>x.targetId===base+'-gather-secondary'));
 s=act(s,'attempt',base+'-survey-secondary').state;assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===base+'-gather-secondary'));
 s=act(s,'gather',base+'-gather-secondary').state;assert.equal(s.goods.stocks[vein][mineral]??0,stock-2);assert.equal(s.goods.stocks[deposit][primary],primaryStock);
 s=act(s,'move',base+'-pass-back').state;
 const request={...q(s,'craft','forge'),inputs:{materials:{mineral}}},made=resolve(s,request,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.equal(made.result.success,true);s=made.state;validate(s);assert.equal(s.goods.stocks.a[mineral],undefined);assert.deepEqual(made.result.inventory.creation.components,{[mineral]:2});assert.ok(made.result.inventory.creation.properties.hardness>0);
 s.time=2400;s=act(s,'practice','wait').state;assert.deepEqual(s.goods.items[mineral],profile);assert.equal(s.goods.stocks[vein][mineral]??0,stock-2);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('generated mineral appraisal is lot-specific and enables flexible creation without revealing distant or unearned properties',()=>{
 let s=setup(undefined,true,undefined,undefined,'Ironvein',{profession:'smith',skill:'metallurgy'},true);
 s.actors.a.career={smith:{cp:0,skills:['metallurgy','forging'],qualifications:[],reputation:0,mastery:{metallurgy:70,forging:70}}};s.actors.a.attribute=100;s.actors.a.mana=100;
 const definitions=resolve(s,{requestId:'define-mineral-work',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{items:{blade:{name:'Field blade',kind:'weapon'}},recipes:{blade:{inputs:{mineral:2},outputs:{blade:1},tools:{},failure:{},creation:{profession:'smith',skills:['forging'],challenge:20,alternatives:{mineral:{unit:'piece',category:'mineral',properties:{hardness:10}}},properties:{hardness:['mineral']}}}},targets:{forge:{location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',cost:1,seconds:10,dc:1,uses:2}}}}},'gm');
 assert.equal(definitions.result.status,'committed',JSON.stringify(definitions.result));s=definitions.state;
 s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const primary=base+'-ore',secondary=base+'-secondary-mineral',profile=structuredClone(s.goods.items[primary]),other=structuredClone(s.goods.items[secondary]);
 assert.notEqual(profile.appraisal.properties,other.appraisal.properties);
 assert.ok(Number.isSafeInteger(profile.material.unitMass)&&profile.material.unitMass>0);
 assert.ok(Number.isSafeInteger(other.material.unitMass)&&other.material.unitMass>0);
 assert.ok(!s.actors.a.knowledge.includes(profile.appraisal.properties));
 for(const [intent,suffix] of [['attempt','survey-out'],['move','pass-out'],['attempt','survey-back'],['attempt','survey-site']])s=act(s,intent,base+'-'+suffix).state;
 const assay=base+'-appraise-mineral',otherAssay=base+'-appraise-secondary';
 assert.equal(resolve(s,q(s,'appraise',assay),'player').result.reason,'materials-or-tools');
 s=act(s,'gather',base+'-gather').state;
 s=act(s,'attempt',base+'-survey-secondary').state;s=act(s,'gather',base+'-gather-secondary').state;
 const visible=(state,item)=>view(state,'a','player').inventory.find(x=>x.item===item).material;
 assert.equal(visible(s,primary).properties,undefined);assert.equal(visible(s,secondary).properties,undefined);
 assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===assay));
 const early=structuredClone(s);early.actors.a.location='yard';const craft=(state,item)=>({...q(state,'craft','forge'),inputs:{materials:{mineral:item}}});
 assert.equal(resolve(early,craft(early,primary),'player').result.reason,'material-unappraised');
 const stock=structuredClone(s.goods.stocks.a),r=act(s,'appraise',assay);assert.equal(r.result.success,true);s=r.state;
 assert.deepEqual(s.goods.stocks.a,stock);assert.deepEqual(visible(s,primary),profile.material);assert.equal(visible(s,secondary).properties,undefined);
 assert.equal(resolve(s,q(s,'appraise',assay),'player').result.reason,'already-appraised');
 s=act(s,'appraise',otherAssay).state;assert.deepEqual(visible(s,secondary),other.material);
 s=act(s,'move',base+'-pass-back').state;
 const request=craft(s,secondary),made=resolve(s,request,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.equal(made.result.success,true);s=made.state;validate(s);
 assert.deepEqual(made.result.inventory.creation.components,{[secondary]:2});assert.equal(s.goods.stocks.a[secondary],undefined);assert.equal(s.goods.stocks.a[primary],2);assert.deepEqual(resolve(s,request,'player').result,made.result);
 const forged=structuredClone(s);forged.goods.items[primary].material.purity--;assert.throws(()=>validate(forged),/generated mineral provenance/);
 const falsified=structuredClone(s);falsified.goods.items[primary].material.unitMass++;assert.throws(()=>validate(falsified),/generated mineral provenance/);
 // Refine the primary lot by its actual measured mass, not its piece count.
 const work=resolve(s,{requestId:'define-refinery',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{
 items:{refinedMineral:{name:'Refined mineral',kind:'material',material:{grade:1,rarity:'common',purity:100,condition:100,origin:'Workshop template',form:'powder',unit:'gram',unitMass:1,category:'mineral',properties:{},traits:[]}}},
 recipes:{refinery:{inputs:{ore:2},outputs:{refinedMineral:100},tools:{},failure:{},creation:{profession:'smith',skills:['metallurgy'],challenge:20,alternatives:{ore:{unit:'piece',category:'mineral',properties:{hardness:1}}},process:{measured:true,purity:100,recovery:100}}}},
 targets:{refinery:{location:'yard',progress:0,goods:{kind:'craft',recipe:'refinery',cost:1,seconds:10,dc:1,uses:2}}}}},'gm');
 assert.equal(work.result.status,'committed',JSON.stringify(work.result));s=work.state;
 const refineRequest={...q(s,'craft','refinery'),inputs:{materials:{ore:primary}}},refined=resolve(s,refineRequest,'player');
 assert.equal(refined.result.status,'committed',JSON.stringify(refined.result));assert.equal(refined.result.success,true);s=refined.state;validate(s);
 const record=refined.result.inventory.creation,material=s.goods.items[record.item].material;
 assert.equal(material.unit,'gram');assert.equal(material.unitMass,1);
 assert.ok(record.quantity*material.purity<=2*profile.material.unitMass*profile.material.purity);
 assert.equal(material.properties.hardness,profile.material.properties.hardness);assert.equal(s.goods.stocks.a[primary],undefined);
 assert.deepEqual(resolve(s,refineRequest,'player'),refined);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('a disclosed magical aperture situation follows the real survey window and existing discovery action',()=>{
 let s=setup();s=act(act(s,'practice','wait').state,'practice','wait2').state;
 const register=resolve(s,{requestId:'aperture-notice',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{facts:{'fact-aperture-notice':{entityId:'source',text:'A local aperture offers a brief chance to survey the connection.',kind:'fact',discovery:'narrative'}},worldEventLaws:{aperture:{name:'Aperture survey opportunity',location:'yard',fact:'fact-aperture-notice',duration:60,surveyRift:base+'-out',response:base+'-survey-out'}},targets:{observe:{location:'yard',progress:0,context:{actorId:'a',description:'Observe the local aperture',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]}}}}},'gm');
 assert.equal(register.result.status,'committed',JSON.stringify(register.result));s=register.state;
 const revealed=resolve(s,{requestId:'aperture-reveal',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-aperture-notice']}},'gm');assert.equal(revealed.result.status,'committed');s=revealed.state;
 s=act(s,'attempt','observe').state;
 assert.equal(s.worldEvents.aperture.status,'open');assert.equal(s.worldEvents.aperture.closesAt,52);
 assert.equal(view(s,'a','player').worldEvents[0].response,base+'-survey-out');assert.equal(view(s,'a','player').knownRifts,undefined);
 const before=s.actors.a.living.health.hp,out=act(s,'attempt',base+'-survey-out');s=out.state;
 assert.equal(s.worldEvents.aperture.status,'resolved');assert.equal(s.actors.a.living.health.hp,before-6);assert.equal(view(s,'a','player').knownRifts[0].id,base+'-out');assert.equal(view(s,'a','player').worldEvents[0].completedByYou,true);validate(s);
});

 // An elapsed-world GM development uses ordinary registration, never
 // replaces a cleared chamber or grants a discovery to its previous visitor.
 function extendRuin(s,parent){
  const room=base+'-chamber-9',cache=room+'-cache',item=room+'-fragment',notice='fact-'+room,finding='fact-'+cache,region=base+'-region';
  const req={requestId:'later-ruin-opening',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{
   entities:{[room]:{kind:'site',name:'Newly exposed lower vault',summary:'An old wall has collapsed into a lower vault.',links:[{kind:'entity',id:parent}]},[cache]:{kind:'object',name:'Lower vault cache',summary:'A distinct finite cache.',links:[{kind:'entity',id:room}]}},
   regionalLocations:{[room]:region},
   facts:{[notice]:{entityId:room,kind:'fact',discovery:'resolved',text:'The collapsed wall exposes a passage to a lower vault.'},[finding]:{entityId:cache,kind:'fact',discovery:'resolved',text:'The vault contains two worked fragments.'}},
   items:{[item]:{name:'Lower vault fragment',kind:'material'}},stocks:{[cache]:{[item]:2}},
   targets:{
    [base+'-survey-new-opening']:{location:parent,progress:0,context:{description:'Survey the newly exposed opening.',dc:1,cost:1,seconds:6,uses:1,requiresKnowledge:['fact-'+parent],successFacts:['fact-'+region,notice],sharedSurvey:true,siteSurvey:region}},
    [base+'-enter-chamber-9']:{location:parent,progress:0,travel:{to:room,cost:1,seconds:6,requires:['walk'],knowledge:notice}},
    [base+'-leave-chamber-9']:{location:room,progress:0,travel:{to:parent,cost:1,seconds:6,requires:['walk']}},
    [base+'-survey-chamber-9']:{location:room,progress:0,context:{description:'Survey the lower vault.',dc:1,cost:1,seconds:6,uses:1,requiresKnowledge:[notice],successFacts:['fact-'+region,finding],sharedSurvey:true,siteSurvey:region}},
    [base+'-recover-chamber-9']:{location:room,progress:0,goods:{kind:'gather',item,vendor:cache,quantity:1,price:0,cost:1,seconds:6,dc:0,uses:2,requiresKnowledge:[finding]}}
   }
  }};
  const out=resolve(s,req,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(resolve(out.state,req,'gm').result,out.result);validate(out.state);return out.state;
 }
 test('DA-07 later ruin development preserves old finds, reveals a new passage locally and persists finite new recovery',()=>{
  let s=setup(undefined,true,{name:'The Quiet Archive',exposure:2,chambers:[{name:'Archive gallery',parent:-1,exposure:2,dc:6}]});
  s=act(act(s,'practice','wait').state,'practice','wait2').state;
  for(const [intent,suffix] of [['attempt','survey-out'],['move','pass-out'],['attempt','survey-site'],['move','enter-ruin'],['attempt','survey-ruin'],['move','enter-chamber-1'],['attempt','survey-chamber-1'],['gather','recover-fragment']])s=act(s,intent,base+'-'+suffix).state;
  const parent=base+'-chamber-1',room=base+'-chamber-9',oldCache=base+'-cache',old=structuredClone(s.goods.stocks[oldCache]),rng=s.rng;
  s=extendRuin(s,parent);
  assert.equal(s.rng,rng);assert.deepEqual(s.goods.stocks[oldCache],old);assert.equal(s.actors.a.knowledge.includes('fact-'+room),false);
  assert.equal(resolve(s,q(s,'move',base+'-enter-chamber-9'),'player').result.reason,'route-unknown');
  assert.ok(!view(s,'a','player').frontierOptions.some(x=>x.targetId===base+'-enter-chamber-9'));
  s=act(s,'attempt',base+'-survey-new-opening').state;assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===base+'-enter-chamber-9'));
  s=act(s,'move',base+'-enter-chamber-9').state;s=act(s,'attempt',base+'-survey-chamber-9').state;
  assert.ok(view(s,'a','player').frontierOptions.some(x=>x.targetId===base+'-recover-chamber-9'));
  s=act(s,'gather',base+'-recover-chamber-9').state;assert.equal(s.goods.stocks[room+'-cache'][room+'-fragment'],1);
  s=act(s,'move',base+'-leave-chamber-9').state;assert.equal(s.actors.a.location,parent);assert.deepEqual(s.goods.stocks[oldCache],old);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 });
