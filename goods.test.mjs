import {moneyText} from './currency.mjs';
import {test} from 'node:test';
import {actionWindows} from './system-windows.mjs';
import assert from 'node:assert/strict';
import {fixture,currentFixture,resolve,resolveEncounter,validate,view,nextNpcTurn,worldView,inspectOriginalPhysical,inspectCombatComposition as inspectDirectCombat} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {decode} from './cloud-adapter.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {inspectWorkshop,executeGameplay,inspectManuscriptDesign,inspectPhysicalDesign,inspectLocalGameplay} from './gameplay.mjs';
const req=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const act=(s,intent,target,actor='a',principal='player')=>resolve(s,req(s,intent,target,actor),principal);
const author=(s,inputs)=>resolve(s,{requestId:`gm-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
const target=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:5,dc:0,uses:5,...extra}});
function setup(current=false){const s=current?currentFixture():fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Worker');s.actors.a.attribute=50;
 const item=(name,kind)=>({name,kind});const entity={kind:'business',name:'Workshop',summary:'A local workshop.',links:[]};
 const o=author(s,{entities:{shop:entity},items:{ore:item('Ore','material'),hammer:item('Hammer','tool'),blade:item('Blade','weapon'),scrap:item('Scrap','material')},recipes:{forge:{inputs:{ore:2},tools:{hammer:1},outputs:{blade:1},failure:{scrap:1}}},stocks:{a:{},shop:{ore:8,hammer:2}},accounts:['a','shop'],targets:{ore:target('gather',{item:'ore',vendor:'shop',quantity:2,price:0}),hammer:target('buy',{item:'hammer',vendor:'shop',quantity:1,price:3}),forge:target('craft',{recipe:'forge',dc:10}),sell:target('sell',{item:'blade',vendor:'shop',quantity:1,price:8})}});assert.equal(o.result.status,'committed',o.result.detail);o.state.economy.balances={a:10,shop:20};return o.state;}
const step=(s,intent,target)=>{const o=act(s,intent,target);assert.equal(o.result.status,'committed',JSON.stringify(o.result));return o.state;};
const prepared=(current=false)=>step(step(setup(current),'gather','ore'),'buy','hammer');
const reject=(s,intent,target,reason)=>{const o=act(s,intent,target);assert.equal(o.result.reason,reason);assert.equal(o.state,s);};
test('runtime definitions support gathering, buying, crafting and sale with conserved funds',()=>{let s=setup();reject(s,'craft','forge','materials-or-tools');s=step(s,'gather','ore');reject(s,'craft','forge','materials-or-tools');s=step(s,'buy','hammer');s=step(s,'craft','forge');assert.deepEqual(s.goods.stocks.a,{hammer:1,blade:1});s=step(s,'sell','sell');assert.deepEqual(s.goods.stocks.a,{hammer:1});assert.deepEqual(s.goods.stocks.shop,{ore:6,hammer:1,blade:1});assert.deepEqual(s.economy.balances,{a:15,shop:15});assert.equal(s.time,20);});
test('failed crafting consumes inputs but retains tools and produces configured byproducts',()=>{const s=prepared();s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.forge.goods.dc=20;const o=act(s,'craft','forge');assert.equal(o.result.success,false);assert.deepEqual(o.state.goods.stocks.a,{hammer:1,scrap:1});assert.equal(o.state.targets.forge.goods.uses,4);});
test('stock, funds, physical requirements and use limits reject without side effects',()=>{const s=setup();s.economy.balances.a=0;reject(s,'buy','hammer','funds');s.economy.balances.a=10;s.goods.stocks.shop.ore=1;reject(s,'gather','ore','stock');s.goods.stocks.shop.ore=8;s.targets.ore.goods.uses=0;reject(s,'gather','ore','goods-unavailable');s.targets.ore.goods.uses=1;s.targets.ore.physical={requires:['grip']};s.actors.a.living.health.injuries=[{id:'wound',site:'arm',description:'fracture',blocks:['grip']}];reject(s,'gather','ore','physical-capability');reject(s,'practice','ore','unsupported');});
test('crafting requires named professional credentials when specified',()=>{let s=prepared();s.economy.professions.smith={skills:[],qualifications:['license'],levels:[{cp:0,title:'Smith'}]};s.goods.recipes.forge.credential={profession:'smith',qualification:'license'};reject(s,'craft','forge','professional-capability');s.actors.a.career={smith:{cp:0,skills:[],qualifications:['license'],reputation:0}};assert.equal(act(s,'craft','forge').result.success,true);});
test('opening stock registration cannot overwrite or grant existing actors items',()=>{const s=setup();assert.equal(author(s,{stocks:{a:{ore:9}}}).result.reason,'world-definition');assert.equal(author(s,{entities:{a:{kind:'person',name:'Actor',summary:'x',links:[]}},stocks:{a:{ore:9}}}).result.reason,'world-definition');assert.equal(author(s,{items:{ore:{name:'Replacement',kind:'material'}}}).result.reason,'world-definition');});
test('NPC competition uses the same finite material stock and opportunity',()=>{let s=setup();s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:50,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};s.goods.stocks.b={};s.targets.ore.opportunity={intent:'gather',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};const q=nextNpcTurn(s,'world'),o=resolve(s,q,'world');assert.equal(o.result.npcAction.intent,'gather');assert.deepEqual(o.state.goods.stocks.b,{ore:2});assert.equal(o.state.goods.stocks.shop.ore,6);assert.equal(nextNpcTurn(o.state,'world'),null);});
test('trade persists and replays through cloud bridge without duplicate payment',()=>{const s=prepared(true),q=req(s,'craft','forge'),p=prepare({revision:'p1',text:JSON.stringify(s)},q,'player');const n=decode(p.after,'disposable');assert.deepEqual(reconcile({text:p.after},q,'player'),resolve(s,q,'player').result);assert.deepEqual(resolve(n,q,'player').state,n);assert.equal(n.goods.stocks.a.blade,1);});
test('inventory view is owner-only and GM sees world stocks',()=>{const s=prepared(),v=view(s,'a','player');assert.equal(v.inventory.length,2);v.inventory[0].quantity=99;assert.equal(s.goods.stocks.a.ore,2);assert.throws(()=>view(s,'a','other'),/unauthorized/);assert.equal(worldView(s,'gm').goods.stocks.shop.ore,6);assert.equal(worldView(s,'player','a').goods,undefined);});
test('invalid recipes and targets fail validation; overlapping tools and ingredients require both',()=>{const s=prepared();s.goods.recipes.forge.tools.ore=1;reject(s,'craft','forge','materials-or-tools');s.goods.recipes.forge.outputs.fake=1;assert.throws(()=>validate(s),/invalid recipe/);delete s.goods.recipes.forge.outputs.fake;s.targets.hammer.goods.price=-1;assert.throws(()=>validate(s),/invalid trade target/);});
test('vendor cannot buy without funds and trade cannot overflow stock',()=>{const s=step(prepared(),'craft','forge');s.economy.balances.shop=0;reject(s,'sell','sell','funds');s.economy.balances.shop=20;s.goods.stocks.shop.blade=Number.MAX_SAFE_INTEGER;reject(s,'sell','sell','stock');});
test('fixed-price exchanges resolve without rolls even for low-attribute actors',()=>{const s=setup();s.actors.a.attribute=0;s.actors.a.proficiency=0;const o=act(s,'buy','hammer');assert.equal(o.result.success,true);assert.equal(o.result.roll,null);assert.equal(o.state.rng,s.rng);assert.equal(o.state.economy.balances.a,7);});

function creationFixture(mastery=70,current=false){
 let s=prepared(current);
 s.economy.professions.smith={skills:['forging','metallurgy'],qualifications:[],levels:[{cp:0,title:'Smith'}]};
 s.actors.a.career={smith:{cp:0,skills:['forging','metallurgy'],qualifications:[],reputation:0,mastery:{forging:mastery,metallurgy:mastery}}};
 const material=(name,grade,purity,properties)=>({name,kind:'material',material:{grade,rarity:'uncommon',purity,condition:100,origin:'Test rift deposit',form:'refined',properties,traits:[]}});
 const r=author(s,{entities:{deposit:{kind:'site',name:'Rift deposit',summary:'Finite recovered materials',links:[]}},items:{riftMetal:material('Rift metal',7,90,{hardness:160,spatial:140}),channel:material('Conductive alloy',4,100,{spatial:95}),sword:{name:'Spatial sword',kind:'weapon'}},stocks:{deposit:{riftMetal:4,channel:2}},recipes:{design:{inputs:{riftMetal:2,channel:1},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging','metallurgy'],properties:{hardness:['riftMetal'],spatial:['riftMetal','channel']},challenge:80}}},targets:{metal:target('gather',{vendor:'deposit',item:'riftMetal',quantity:2,price:0}),channel:target('gather',{vendor:'deposit',item:'channel',quantity:1,price:0}),createSword:target('craft',{recipe:'design',dc:10})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 return step(step(s,'gather','metal'),'gather','channel');
}
test('component-based crafting derives unique properties and awards mastery from actual challenging success',()=>{
 let s=creationFixture(70);validate(s);
 const q=req(s,'craft','createSword'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);
 s=r.state;validate(s);const x=r.result.inventory.creation,k=x.item;
 assert.equal(k,'crafted-'+s.revision);assert.equal(s.goods.stocks.a[k],1);assert.equal(s.goods.stocks.a.sword,undefined);assert.equal(s.goods.stocks.a.riftMetal,undefined);assert.equal(s.goods.stocks.a.channel,undefined);assert.equal(s.goods.stocks.a.hammer,1);
 assert.equal(x.properties.hardness,Math.floor(144*x.quality/100));assert.equal(x.properties.spatial,Math.floor(95*x.quality/100));assert.equal(x.maker,'a');assert.equal(x.gradeName,'Common');assert.equal(s.actors.a.career.smith.mastery.forging,71);
 assert.deepEqual(resolve(s,q,'player').result,r.result);assert.equal(view(s,'a','player').inventory.find(i=>i.item===k).creation.quality,x.quality);
 const sale=author(s,{targets:{saleUnique:target('sell',{item:k,vendor:'shop',quantity:1,price:5})}});assert.equal(sale.result.status,'committed',JSON.stringify(sale.result));s=step(sale.state,'sell','saleUnique');validate(s);
 assert.equal(s.goods.stocks.a[k],undefined);assert.equal(s.goods.stocks.shop[k],1);assert.equal(s.goods.items[k].creationRecord.maker,'a');
});
test('same design and material inputs yield different performance with demonstrated skill, not rank titles',()=>{
 const low=creationFixture(10),high=creationFixture(95);
 low.actors.a.attribute=100;high.actors.a.attribute=100;
 const a=act(low,'craft','createSword'),b=act(high,'craft','createSword');
 assert.equal(a.result.success,true);assert.equal(b.result.success,true);
 assert.ok(b.result.inventory.creation.quality>a.result.inventory.creation.quality);
 assert.ok(b.result.inventory.creation.properties.hardness>100);
 assert.ok(b.result.inventory.creation.properties.spatial>a.result.inventory.creation.properties.spatial);
 assert.equal(b.state.actors.a.career.smith.mastery.forging,95);
 assert.equal(a.state.actors.a.career.smith.mastery.forging,13);
 validate(a.state);validate(b.state);
});
test('creation failure consumes actual components; only meaningful near misses teach, without a weapon or skill bypass',()=>{
 const s=creationFixture(10);s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.createSword.goods.dc=12;
 // A fixed deterministic failure is not assumed from a random roll; use an
 // existing bounded seed fixture and inspect the real outcome.
 let failed;
 for(let seed=1;seed<=50&&!failed;seed++){
  const x=structuredClone(s);x.rng=seed;
  const r=act(x,'craft','createSword');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total>5)failed=r;
 }
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.goods.stocks.a.riftMetal,undefined);assert.equal(failed.state.goods.stocks.a.scrap,1);assert.equal(failed.state.actors.a.career.smith.mastery.forging,10);assert.equal(failed.result.inventory.creation,undefined);
 let near;for(let seed=1;seed<=50&&!near;seed++){const x=structuredClone(s);x.rng=seed;const r=act(x,'craft','createSword');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total<=5)near={x,r};}
 assert.ok(near);const learned=near.r;validate(learned.state);
 assert.equal(learned.result.inventory.creation,undefined);assert.equal(learned.result.inventory.learningFromFailure,true);
 assert.equal(learned.state.actors.a.career.smith.mastery.forging,11);assert.equal(learned.state.goods.stocks.a.riftMetal,undefined);assert.equal(learned.state.goods.stocks.a.scrap,1);
 assert.deepEqual(resolve(learned.state,req(near.x,'craft','createSword'),'player'),learned);
 const untrained=creationFixture();delete untrained.actors.a.career.smith.mastery.metallurgy;untrained.actors.a.career.smith.skills=['forging'];reject(untrained,'craft','createSword','professional-capability');
 const invalid=creationFixture();invalid.goods.recipes.design.creation.properties.spatial=['hammer'];assert.throws(()=>validate(invalid),/invalid creation property sources/);
});

function processFixture(mastery=95,current=false){
 let s=creationFixture(mastery,current);
 const m=(name,purity,grade,properties,traits,origin)=>({name,kind:'material',material:{grade,rarity:'rare',purity,condition:100,origin,form:'ore',unit:'gram',properties,traits}});
 const r=author(s,{entities:{seam:{kind:'site',name:'Rift ore seam',summary:'Finite ore',links:[]}},facts:{'fact-refining-insight':{entityId:'seam',text:'Controlled refining retains intrinsic spatial resonance.',kind:'fact',discovery:'resolved'}},items:{raw:m('Raw void ore',73,7,{hardness:160,spatial:140},['spatial-resonance'],'Rift seam'),binder:m('Binder metal',100,3,{hardness:40,mana:80},[],'Native mine'),refined:{...m('Refined metal',99,7,{hardness:1},[],'Template'),material:{...m('Refined metal',99,7,{},[],'Template').material,form:'ingot'}},alloy:{...m('Mixed alloy',99,4,{},[],'Template'),material:{...m('Mixed alloy',99,4,{},[],'Template').material,form:'alloy'}}},stocks:{seam:{raw:200,binder:50}},recipes:{refine:{inputs:{raw:100},outputs:{refined:100},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:80,process:{purity:99,recovery:100},insight:'fact-refining-insight'}},blend:{inputs:{raw:100,binder:50},outputs:{alloy:150},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:80,process:{purity:82,recovery:100}}}},targets:{rawOre:target('gather',{vendor:'seam',item:'raw',quantity:100,price:0}),binderOre:target('gather',{vendor:'seam',item:'binder',quantity:50,price:0}),refineOre:target('craft',{recipe:'refine',dc:10}),blendOre:target('craft',{recipe:'blend',dc:10})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;s.actors.a.attribute=100;
 return step(s,'gather','rawOre');
}
test('refinement creates a finite measured lot, conserves recoverable content and enables knowledge-gated creation',()=>{
 let s=processFixture();validate(s);assert.ok(!s.actors.a.knowledge.includes('fact-refining-insight'));
 const q=req(s,'craft','refineOre'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);
 s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);
 const record=r.result.inventory.creation,k=record.item,m=s.goods.items[k].material;
 assert.equal(m.purity,73+Math.floor(26*record.quality/100));assert.ok(m.purity>90);
 assert.ok(record.quantity*m.purity<=7300);assert.equal(record.quantity,Math.floor(Math.floor(7300*(100+record.quality)/200)/m.purity));
 assert.equal(s.goods.stocks.a[k],record.quantity);assert.equal(s.goods.stocks.a.raw,undefined);assert.equal(s.goods.stocks.a.refined,undefined);
 assert.equal(m.properties.hardness,160);assert.equal(m.properties.spatial,140);assert.deepEqual(m.traits,['spatial-resonance']);assert.equal(m.origin,'Rift seam');assert.equal(m.unit,'gram');
 assert.deepEqual(r.result.inventory.learned,['fact-refining-insight']);assert.ok(s.actors.a.knowledge.includes('fact-refining-insight'));
 const o=author(s,{recipes:{refinedBlade:{inputs:{[k]:20},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,knowledge:['fact-refining-insight'],properties:{hardness:[k],spatial:[k]}}}},targets:{makeRefinedBlade:target('craft',{recipe:'refinedBlade',dc:10}),sellRefined:target('sell',{item:k,vendor:'shop',quantity:10,price:2})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 const unknown=structuredClone(s);unknown.actors.a.knowledge=unknown.actors.a.knowledge.filter(x=>x!=='fact-refining-insight');reject(unknown,'craft','makeRefinedBlade','professional-capability');
 const blade=act(s,'craft','makeRefinedBlade');assert.equal(blade.result.success,true);s=blade.state;validate(s);
 assert.equal(blade.result.inventory.creation.properties.hardness,Math.floor(Math.floor(160*m.purity/100)*blade.result.inventory.creation.quality/100));
 s=step(s,'sell','sellRefined');validate(s);assert.equal(s.goods.stocks.a[k],record.quantity-30);assert.equal(s.goods.stocks.shop[k],10);
 const duplicate=author(s,{entities:{fake:{kind:'site',name:'Fake stock',summary:'Invalid duplicated batch',links:[]}},stocks:{fake:{[k]:20}}});assert.equal(duplicate.result.reason,'world-definition');
});
test('a reusable refined-material shop sells actual measured creation lots, never template stock',async()=>{
 const {marketPrice}=await import('./goods.mjs');
 let s=processFixture(95,true);const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;
 const item=refined.result.inventory.creation.item,record=structuredClone(s.goods.items[item]),quantity=s.goods.stocks.a[item];
 assert.ok(quantity>=30);
 const offer={item:'refined',vendor:'shop',quantity:10,price:4,creationSupply:{design:'refine',minimumQuality:record.creationRecord.quality},market:{stockTarget:20,minPercent:50,maxPercent:200}};
 const registered=author(s,{targets:{supplyShop:target('sell',{item,vendor:'shop',quantity:20,price:2}),purchaseRefined:target('buy',offer),oversizedRefined:target('buy',{...offer,quantity:30})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 reject(s,'buy','purchaseRefined','stock');
 s=step(s,'sell','supplyShop');assert.equal(s.goods.stocks.shop[item],20);assert.equal(s.goods.stocks.shop.refined,undefined);
 assert.equal(marketPrice(s,s.targets.purchaseRefined.goods),4);
 reject(s,'buy','oversizedRefined','stock');
 // A live GM receives the same lot and total price that execution will use.
 s.economy.balances.a=20;
 const local=n=>inspectLocalGameplay({text:JSON.stringify(n)},n.campaignId,'player','a').options;
 const before=JSON.stringify(s),visible=local(s),quote=visible.find(x=>x.targetId==='purchaseRefined');
 assert.equal(quote.price,4);assert.equal(quote.quantity,10);assert.equal(quote.lot.item,item);
 assert.equal(quote.lot.quality,record.creationRecord.quality);assert.equal(quote.lot.grade,record.creationRecord.grade);
 assert.deepEqual(quote.lot.material,record.material);assert.equal(quote.lot.maker,undefined);
 assert.ok(!visible.some(x=>x.targetId==='oversizedRefined'));
 assert.equal(JSON.stringify(s),before);
 const q=req(s,'buy','purchaseRefined'),out=resolve(s,q,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.inventory.price,4);assert.deepEqual(out.result.inventory.items,{[item]:10});
 assert.equal(out.state.goods.stocks.a[item],quantity-10);assert.equal(out.state.goods.stocks.shop[item],10);
 assert.equal(out.state.economy.balances.a,s.economy.balances.a-4);assert.equal(out.state.economy.balances.shop,s.economy.balances.shop+4);
 assert.deepEqual(out.state.goods.items[item],record);assert.equal(out.state.goods.stocks.a.refined,undefined);assert.equal(marketPrice(out.state,out.state.targets.purchaseRefined.goods),6);
 const second=local(out.state).find(x=>x.targetId==='purchaseRefined');assert.equal(second.price,6);assert.equal(second.lot.item,item);
 const poor=structuredClone(out.state);poor.economy.balances.a=5;assert.ok(!local(poor).some(x=>x.targetId==='purchaseRefined'));
 const remote=structuredClone(out.state);remote.targets.purchaseRefined.location='remote-market';assert.ok(!local(remote).some(x=>x.targetId==='purchaseRefined'));
 validate(out.state);assert.deepEqual(resolve(out.state,q,'player'),out);
 const impossible=author(s,{targets:{tooLarge:target('buy',{...offer,quantity:101})}});assert.equal(impossible.result.reason,'world-definition');
 // The purchased material remains the same measured, traceable ingredient.
 const made=author(out.state,{recipes:{worked:{inputs:{[item]:10},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:[item]}}}},targets:{workPurchased:target('craft',{recipe:'worked',dc:10})}});
 assert.equal(made.result.status,'committed',JSON.stringify(made.result));const forged=act(made.state,'craft','workPurchased');assert.equal(forged.result.success,true);assert.deepEqual(forged.result.inventory.creation.components,{[item]:10});assert.equal(forged.state.goods.stocks.a[item],quantity-20);validate(forged.state);
});
test('an independent workshop purchases a compatible refined lot and uses it in a property-based design',()=>{
 let s=processFixture();const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;
 const item=refined.result.inventory.creation.item,quantity=s.goods.stocks.a[item];
 const reg=author(s,{recipes:{openForge:{inputs:{metal:10},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:['metal']},alternatives:{metal:{unit:'gram',form:'ingot',minimumPurity:90,properties:{hardness:100}}}}}},targets:{stockShop:target('sell',{item,vendor:'shop',quantity:20,price:2}),buyRefined:target('buy',{item:'refined',vendor:'shop',quantity:10,price:4,creationSupply:{design:'refine',minimumQuality:70}}),openForge:target('craft',{recipe:'openForge',dc:10})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=step(reg.state,'sell','stockShop');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},livelihood:{coinReserve:1,stock:{sword:1},opportunities:{buyRefined:'notice',openForge:'notice'}}}};
 s.economy.balances.b=5;s.goods.stocks.b={hammer:1};validate(s);
 const turn=n=>{const q=nextNpcTurn(n,'world');assert.ok(q);const o=resolve(n,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);assert.deepEqual(resolve(o.state,q,'world'),o);return o;};
 const remote=structuredClone(s);remote.targets.buyRefined.location='remote-market';assert.equal(nextNpcTurn(remote,'world'),null);
 const bought=turn(s);assert.equal(bought.result.npcAction.targetId,'buyRefined');assert.deepEqual(bought.result.inventory.items,{[item]:10});assert.equal(bought.state.goods.stocks.shop[item],10);assert.equal(bought.state.economy.balances.b,1);assert.equal(bought.state.goods.stocks.a[item],quantity-20);
 bought.state.time=Math.max(bought.state.time,bought.state.actors.b.agency.routine.nextAt);
 const made=turn(bought.state);assert.equal(made.result.npcAction.targetId,'openForge');assert.deepEqual(made.result.inventory.creation.components,{[item]:10});assert.equal(made.state.goods.stocks.b[item],undefined);assert.equal(made.state.goods.stocks.b.hammer,1);assert.equal(made.state.goods.stocks.b[made.result.inventory.creation.item],1);assert.equal(made.state.economy.balances.b,1);
 made.state.time=Math.max(made.state.time,made.state.actors.b.agency.routine.nextAt);assert.equal(nextNpcTurn(made.state,'world'),null);
});
test('alloy composition reflects all actual inputs, including dilution of absent properties',()=>{
 let s=processFixture();s=step(s,'gather','binderOre');const r=act(s,'craft','blendOre');assert.equal(r.result.success,true);s=r.state;validate(s);
 const x=r.result.inventory.creation,m=s.goods.items[x.item].material;
 assert.equal(m.properties.hardness,Math.floor((7300*160+5000*40)/12300));assert.equal(m.properties.spatial,Math.floor(7300*140/12300));assert.equal(m.properties.mana,Math.floor(5000*80/12300));
 assert.equal(m.grade,Math.floor((7300*7+5000*3)/12300));assert.deepEqual(m.traits,[]);assert.equal(m.origin,'Rift seam + Native mine');
 assert.ok(x.quantity*m.purity<=12300);assert.ok(x.quantity<=150);assert.equal(s.goods.stocks.a.raw,undefined);assert.equal(s.goods.stocks.a.binder,undefined);
 const bad=processFixture();bad.goods.items.binder.material.unit='litre';assert.throws(()=>validate(bad),/invalid material process/);
});
test('unsuccessful processing does not create recovered stock or reveal experimental knowledge',()=>{
 const s=processFixture(10);s.actors.a.attribute=10;s.actors.a.proficiency=0;s.targets.refineOre.goods.dc=10;
 let r;for(let seed=1;seed<=50&&!r;seed++){const trial=structuredClone(s);trial.rng=seed;const outcome=act(trial,'craft','refineOre');if(outcome.result.status==='committed'&&!outcome.result.success&&outcome.result.dc-outcome.result.total>5)r=outcome;}
 assert.ok(r,'feasible uncertain refinement must permit failure');validate(r.state);
 assert.equal(r.state.goods.stocks.a.raw,undefined);assert.equal(r.state.goods.stocks.a.scrap,1);assert.ok(!r.state.actors.a.knowledge.includes('fact-refining-insight'));assert.equal(r.result.inventory.creation,undefined);assert.equal(r.state.actors.a.career.smith.mastery.metallurgy,10);
});

test('a measured workshop capability accepts alternative tools and rejects inadequate condition',()=>{
 let s=processFixture(70);
 const tool=(name,power,condition)=>({name,kind:'tool',material:{grade:4,rarity:'uncommon',purity:100,condition,origin:'Local workshop',form:'forge',properties:{'heat-output':power},traits:[]}});
 const r=author(s,{entities:{toolseller:{kind:'business',name:'Equipment merchant',summary:'Available workshop equipment',links:[]}},items:{forgeA:tool('Arcane forge',130,100),forgeB:tool('High-temperature crucible',200,100),damagedForge:tool('Damaged forge',200,40)},stocks:{toolseller:{forgeA:1,forgeB:1,damagedForge:1}},targets:{takeA:target('gather',{vendor:'toolseller',item:'forgeA',quantity:1,price:0}),takeB:target('gather',{vendor:'toolseller',item:'forgeB',quantity:1,price:0}),takeDamaged:target('gather',{vendor:'toolseller',item:'damagedForge',quantity:1,price:0})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 s.goods.recipes.refine.creation.capabilities={'heat-output':100};validate(s);
 reject(s,'craft','refineOre','workshop-capability');
 const damaged=step(structuredClone(s),'gather','takeDamaged');reject(damaged,'craft','refineOre','workshop-capability');
 for(const [action,key,value] of [['takeA','forgeA',130],['takeB','forgeB',200]]){
  const owned=step(structuredClone(s),'gather',action),x=act(owned,'craft','refineOre');assert.equal(x.result.success,true);validate(x.state);
  assert.deepEqual(x.result.inventory.workshop,{'heat-output':{item:key,value}});assert.equal(x.state.goods.stocks.a[key],1);
 }
});

test('individual manufacture and ordinary professional work share capability recognition',()=>{
 let s=creationFixture(70);
 s.economy.professions.smith.levels.push({cp:0,title:'Spatial metalworker',recognition:{mastery:{forging:71,metallurgy:71}}});
 validate(s);assert.equal(view(s,'a','player').career[0].title,'Smith');
 const r=act(s,'craft','createSword');assert.equal(r.result.success,true);validate(r.state);
 assert.equal(view(r.state,'a','player').career[0].title,'Spatial metalworker');assert.equal(r.state.actors.a.career.smith.cp,0);
});

test('individual creation reuses grouped potential across related professional skills with no extra item or rank',()=>{
 const s=creationFixture(70);
 s.economy.professions.smith.talent={forging:'metalwork',metallurgy:'metalwork'};
 s.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'artisanship',disciplines:['metalwork','runic'],profile:'SS'}]};
 validate(s);const r=act(s,'craft','createSword');assert.equal(r.result.success,true);validate(r.state);
 assert.equal(r.state.actors.a.career.smith.mastery.forging,79);assert.equal(r.state.actors.a.career.smith.mastery.metallurgy,79);
 assert.equal(r.state.goods.stocks.a[r.result.inventory.creation.item],1);
 assert.equal(r.state.actors.a.career.smith.cp,0);
});
test('professional potential improves earned practical precision without replacing skill gates or materials',()=>{
 const low=creationFixture(70);low.economy.professions.smith.talent={forging:'metalwork',metallurgy:'metalwork'};
 low.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'artisanship',disciplines:['metalwork','runic'],profile:'F'}]};
 low.actors.a.attribute=20;low.targets.createSword.goods.dc=20;
 const high=structuredClone(low);high.actors.a.living.development.potential[0].profile='SS';
 const novice=structuredClone(high);novice.actors.a.career.smith.skills=['forging'];delete novice.actors.a.career.smith.mastery.metallurgy;
 reject(novice,'craft','createSword','professional-capability');
 validate(low);validate(high);
 const request=req(low,'craft','createSword'),a=resolve(low,request,'player'),b=resolve(high,request,'player');
 assert.equal(a.result.status,'committed',JSON.stringify(a.result));assert.equal(b.result.status,'committed',JSON.stringify(b.result));
 assert.equal(b.result.roll,a.result.roll);assert.equal(b.result.total,a.result.total+6);
 assert.equal(b.result.manaDelta,a.result.manaDelta);assert.equal(b.result.elapsed,a.result.elapsed);
 for(const out of [a,b]){validate(out.state);assert.equal(out.state.goods.stocks.a.riftMetal,undefined);assert.equal(out.state.goods.stocks.a.channel,undefined);assert.equal(out.state.goods.stocks.a.hammer,1);assert.equal(out.state.actors.a.living.development.potential.length,1);}
 assert.deepEqual(resolve(b.state,request,'player'),b);
});

test('specialised manufacture requires actual knowledge, skill mastery and expressed architecture, then improves only its own design',()=>{
 let s=creationFixture(70);
 const o=author(s,{entities:{archive:{kind:'site',name:'Artisan archive',summary:'Technical archive',links:[]}},facts:{'fact-phase-temper':{entityId:'archive',text:'Phase tempering principle',kind:'fact',discovery:'narrative'}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 const d=s.economy.professions.smith;d.specialisations={phaseTempering:{mastery:{forging:70,metallurgy:70},knowledge:['fact-phase-temper'],constitution:{id:'phase-eyes',nativeLaw:'artisan-v1'},precision:2,workmanship:12}};
 s.actors.a.living.development={ancestry:{lineages:['phase-line']},constitutions:[{id:'phase-eyes',nativeLaw:'artisan-v1',origin:'inherited',lineage:'phase-line',expression:'dormant'}],potential:[]};
 s.goods.recipes.design.creation.specialisation='phaseTempering';validate(s);
 reject(s,'craft','createSword','professional-capability');
 const revealed=resolve(s,{requestId:'reveal-phase',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-phase-temper']}},'gm');
 assert.equal(revealed.result.status,'committed',JSON.stringify(revealed.result));s=revealed.state;
 reject(s,'craft','createSword','professional-capability');s.actors.a.living.development.constitutions[0].expression='expressed';
 assert.deepEqual(view(s,'a','player').career[0].specialisations,['phaseTempering']);validate(s);
 const ordinary=structuredClone(s);delete ordinary.goods.recipes.design.creation.specialisation;
 const novice=structuredClone(s);novice.actors.a.career.smith.mastery.forging=69;reject(novice,'craft','createSword','professional-capability');
 const a=act(ordinary,'craft','createSword'),b=act(s,'craft','createSword');assert.equal(a.result.success,true);assert.equal(b.result.success,true);validate(b.state);
 assert.ok(b.result.inventory.creation.quality>a.result.inventory.creation.quality);
 assert.equal(b.state.goods.stocks.a.riftMetal,undefined);assert.equal(b.state.goods.stocks.a.channel,undefined);assert.equal(b.state.goods.stocks.a.hammer,1);
 const invalid=structuredClone(s);invalid.goods.recipes.design.creation.skills=['forging'];assert.throws(()=>validate(invalid),/creation specialisation/);
});

test('a reusable design accepts an explicitly selected processed lot and consumes actual materials only once',()=>{
 let s=processFixture();
 const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;
 const key=refined.result.inventory.creation.item,material=s.goods.items[key].material;
 const exemplar={name:'Refined exemplar',kind:'material',material:{...material,origin:'Reference',properties:{hardness:110,spatial:100}}};
 const reg=author(s,{items:{example:exemplar},recipes:{flexible:{inputs:{example:20},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,properties:{hardness:['example'],spatial:['example']},alternatives:{example:{form:'ingot',minimumGrade:5,minimumPurity:80,properties:{hardness:100,spatial:80}}}}}},targets:{flexibleBlade:target('craft',{recipe:'flexible',dc:10})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;validate(s);
 reject(s,'craft','flexibleBlade','materials-or-tools');
 const invalid={...req(s,'craft','flexibleBlade'),inputs:{materials:{example:'riftMetal'}}};assert.equal(resolve(s,invalid,'player').result.reason,'material-selection');
 const q={...req(s,'craft','flexibleBlade'),inputs:{materials:{example:key}}};
 const r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 const x=r.result.inventory.creation;
 assert.deepEqual(x.selection,{example:key});assert.deepEqual(x.components,{[key]:20});
 assert.equal(x.properties.hardness,Math.floor(Math.floor(material.properties.hardness*material.purity*material.condition/10000)*x.quality/100));
 assert.equal(r.state.goods.stocks.a[key],s.goods.stocks.a[key]-20);assert.equal(r.state.goods.stocks.a.example,undefined);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 assert.equal(resolve(r.state,{...q,inputs:{materials:{example:'example'}}},'player').result.reason,'conflict');
 const forged=structuredClone(r.state);forged.goods.items[x.item].creationRecord.properties.hardness++;assert.throws(()=>validate(forged),/crafted item provenance/);
});
test('a flexible design aggregates multiple slots from one actual lot and rejects insufficient aggregate stock',()=>{
 let s=creationFixture(70);const design=s.goods.recipes.design;
 design.creation.alternatives={channel:{minimumGrade:4,properties:{spatial:90}}};
 const q={...req(s,'craft','createSword'),inputs:{materials:{channel:'riftMetal'}}};
 assert.equal(resolve(s,q,'player').result.reason,'materials-or-tools');
 // Gather the remaining finite ore. No material is generated by the design.
 s=step(s,'gather','metal');const r=resolve(s,{...req(s,'craft','createSword'),inputs:q.inputs},'player');
 assert.equal(r.result.success,true);validate(r.state);assert.deepEqual(r.result.inventory.creation.components,{riftMetal:3});
 assert.equal(r.state.goods.stocks.a.riftMetal,1);assert.equal(r.state.goods.stocks.a.channel,1);
});
test('independent artisan chooses compatible stock for an authorised recipe without a player material decision',()=>{
 let s=creationFixture(70);const d=s.goods.recipes.design;
 d.creation.alternatives={channel:{minimumGrade:4,properties:{spatial:90}}};
 // The NPC owns four actual ore units and a retained tool; the player has none
 // of those transferred units. The opportunity is independently known.
 s=step(s,'gather','metal');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:4,hammer:1};delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.hammer;
 s.targets.createSword.opportunity={intent:'craft',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};validate(s);
 const q=nextNpcTurn(s,'world');assert.ok(q);const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 assert.deepEqual(r.result.inventory.creation.selection,{channel:'riftMetal'});assert.deepEqual(r.result.inventory.creation.components,{riftMetal:3});assert.equal(r.state.goods.stocks.b.riftMetal,1);assert.equal(r.state.goods.stocks.a.channel,1);
});

function appraisalFixture(current=false){
 let s=creationFixture(40,current);
 const facts={'fact-resonance':{entityId:'deposit',text:'This ore has spatial resonance 140.',kind:'fact',discovery:'resolved'},'fact-origin':{entityId:'deposit',text:'Ore came from a rift deposit.',kind:'fact',discovery:'resolved'},'fact-survey':{entityId:'deposit',text:'The northern seam is located.',kind:'fact',discovery:'narrative'}};
 const o=author(s,{facts,targets:{survey:target('gather',{vendor:'deposit',item:'riftMetal',quantity:2,price:0,requiresKnowledge:['fact-survey']})}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 s.goods.items.riftMetal.appraisal={'property-spatial':'fact-resonance',origin:'fact-origin'};
 const t=author(s,{targets:{assay:target('appraise',{item:'riftMetal',cost:2,dc:12,appraisal:{profession:'smith',skill:'metallurgy',minimumMastery:30,challenge:60,fact:'fact-resonance',tool:'hammer'}}),traceOrigin:target('appraise',{item:'riftMetal',dc:10,appraisal:{profession:'smith',skill:'metallurgy',minimumMastery:30,challenge:60,fact:'fact-origin'}})}});
 assert.equal(t.result.status,'committed',JSON.stringify(t.result));validate(t.state);return t.state;
}
test('material appraisal reveals only earned intrinsic fields and develops the same professional skill without consuming samples',()=>{
 let s=appraisalFixture();const item=x=>view(x,'a','player').inventory.find(i=>i.item==='riftMetal').material;
 assert.equal(item(s).properties.spatial,undefined);assert.equal(item(s).origin,undefined);assert.equal(item(s).properties.hardness,160);
 const q=req(s,'appraise','assay'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 assert.deepEqual(r.result.inventory.learned,['fact-resonance']);assert.equal(r.result.inventory.appraisal.material.properties.spatial,140);assert.equal(r.result.inventory.appraisal.material.origin,undefined);
 assert.equal(r.state.actors.a.mana,s.actors.a.mana-2);assert.equal(r.state.time,s.time+5);assert.deepEqual(r.state.goods.stocks.a,s.goods.stocks.a);assert.equal(r.state.actors.a.career.smith.mastery.metallurgy,43);
 assert.equal(item(r.state).properties.spatial,140);assert.equal(item(r.state).origin,undefined);assert.deepEqual(resolve(r.state,q,'player').result,r.result);reject(r.state,'appraise','assay','already-appraised');
 s=act(r.state,'appraise','traceOrigin').state;assert.equal(item(s).origin,'Test rift deposit');assert.equal(worldView(s,'gm').goods.items.riftMetal.material.properties.spatial,140);
});
test('a poor appraisal attempt grants no knowledge or mastery; no sample, tool or skill bypass',()=>{
 const s=appraisalFixture(),missing=structuredClone(s);delete missing.goods.stocks.a.riftMetal;reject(missing,'appraise','assay','materials-or-tools');
 const noTool=structuredClone(s);delete noTool.goods.stocks.a.hammer;reject(noTool,'appraise','assay','materials-or-tools');
 const novice=structuredClone(s);novice.actors.a.career.smith.mastery.metallurgy=29;reject(novice,'appraise','assay','professional-capability');
 s.actors.a.attribute=10;s.actors.a.proficiency=0;let failed;
 for(let seed=1;seed<=50&&!failed;seed++){const x=structuredClone(s);x.rng=seed;const r=act(x,'appraise','assay');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total>5)failed=r;}
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.actors.a.mana,s.actors.a.mana-2);assert.equal(failed.state.actors.a.career.smith.mastery.metallurgy,40);assert.ok(!failed.state.actors.a.knowledge.includes('fact-resonance'));assert.deepEqual(failed.state.goods.stocks.a,s.goods.stocks.a);
});
test('a discovered seam yields finite actual stock only after local survey knowledge',()=>{
 let s=appraisalFixture();reject(s,'gather','survey','goods-knowledge');
 const r=resolve(s,{requestId:'survey-reveal',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-survey']}},'gm');assert.equal(r.result.status,'committed');s=r.state;
 s=step(s,'gather','survey');assert.equal(s.goods.stocks.a.riftMetal,4);assert.equal(s.goods.stocks.deposit.riftMetal,undefined);reject(s,'gather','survey','stock');
 const invalid=structuredClone(s);invalid.goods.items.riftMetal.appraisal['property-unknown']='fact-resonance';assert.throws(()=>validate(invalid),/invalid appraisal seals/);
});
test('independent appraisers earn private knowledge from their own sample',()=>{
 let s=appraisalFixture();s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:1,hammer:1};s.targets.assay.opportunity={intent:'appraise',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};validate(s);
 const q=nextNpcTurn(s,'world');assert.ok(q);const r=resolve(s,q,'world');assert.equal(r.result.success,true);validate(r.state);assert.ok(r.state.actors.b.knowledge.includes('fact-resonance'));assert.ok(!r.state.actors.a.knowledge.includes('fact-resonance'));
 assert.equal(view(r.state,'a','player').inventory.find(i=>i.item==='riftMetal').material.properties.spatial,undefined);assert.equal(view(r.state,'b','world').inventory.find(i=>i.item==='riftMetal').material.properties.spatial,140);
});

function equipmentFixture(current=false){
 let s=creationFixture(95,current);
 s.goods.recipes.design.creation.equipment={slot:'weapon',channel:'kinetic',property:'hardness',divisor:10,precision:{property:'spatial',divisor:40,maximum:4}};
 let r=act(s,'craft','createSword');assert.equal(r.result.success,true);s=r.state;const blade=r.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'defender',attribute:14,knowledge:[],living:ordinaryHuman('Defender')};delete s.actors.b.career;
 s.goods.stocks.b={};s.economy.balances.b=0;
 const o=author(s,{targets:{readyBlade:target('equip',{item:blade}),stowBlade:target('unequip',{item:blade}),sellBlade:target('sell',{item:blade,vendor:'shop',quantity:1,price:5}),strike:{location:'yard',progress:0,context:{actorId:'a',description:'Sword strike',cost:3,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:20,damageKind:'kinetic',weapon:true}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));return {s:o.state,blade};
}
test('crafted weapon is an owned readied item whose actual properties alter one shared combat impact',()=>{
 let {s,blade}=equipmentFixture();reject(s,'attempt','strike','equipment-capability');
 const r=act(s,'equip','readyBlade');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.equal(view(s,'a','player').equipment.weapon.item,blade);assert.equal(s.goods.stocks.a[blade],1);
 const x=s.goods.items[blade].creationRecord,bonus=Math.floor(x.properties.hardness/10),q=req(s,'attempt','strike'),hit=resolve(s,q,'player');assert.equal(hit.result.success,true);validate(hit.state);
 assert.equal(hit.result.combat.damage,20+bonus);assert.equal(hit.result.combat.weapon.bonus,bonus);assert.equal(hit.state.actors.b.living.health.hp,80-bonus);assert.equal(hit.state.actors.a.mana,s.actors.a.mana-3);
 assert.deepEqual(resolve(hit.state,q,'player').result,hit.result);assert.equal(hit.state.goods.stocks.a[blade],1);
});
test('equipped stock sale clears the reference; unowned equipment cannot be readied or used',()=>{
 let {s,blade}=equipmentFixture();s=step(s,'equip','readyBlade');s=step(s,'unequip','stowBlade');assert.equal(view(s,'a','player').equipment,undefined);
 s=step(s,'equip','readyBlade');s=step(s,'sell','sellBlade');validate(s);
 assert.equal(s.goods.stocks.shop[blade],1);assert.equal(view(s,'a','player').equipment,undefined);reject(s,'equip','readyBlade','equipment-unavailable');reject(s,'attempt','strike','equipment-capability');
});
test('crafted armor reduces matching direct impact without duplicating native health or guard ownership',()=>{
 let s=creationFixture(95);
 const o=author(s,{items:{plate:{name:'Forged plate',kind:'armor'}},recipes:{plateDesign:{inputs:{riftMetal:2},tools:{hammer:1},outputs:{plate:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,properties:{hardness:['riftMetal']},equipment:{slot:'armor',channel:'kinetic',property:'hardness',divisor:10}}}},targets:{makePlate:target('craft',{recipe:'plateDesign',dc:10})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;const r=act(s,'craft','makePlate');assert.equal(r.result.success,true);s=r.state;const plate=r.result.inventory.creation.item,capacity=Math.floor(r.result.inventory.creation.properties.hardness/10);
 s.actors.b={...structuredClone(s.actors.a),controller:'attacker',attribute:100,knowledge:[],living:ordinaryHuman('Attacker')};delete s.actors.b.career;s.economy.balances.b=0;s.goods.stocks.b={};
 s.targets.wearPlate=target('equip',{item:plate});s=step(s,'equip','wearPlate');
 const strike=(kind)=>({location:'yard',progress:0,context:{actorId:'b',description:'Strike',cost:3,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:30,damageKind:kind}});
 s.targets.kinetic=strike('kinetic');s.targets.magical=strike('magical');validate(s);
 const hit=act(s,'attempt','kinetic','b','attacker');assert.equal(hit.result.success,true);assert.equal(hit.result.combat.damage,30-capacity);assert.deepEqual(hit.result.combat.armor,{item:plate,absorbed:capacity});validate(hit.state);
 const magic=act(hit.state,'attempt','magical','b','attacker');assert.equal(magic.result.success,true);assert.equal(magic.result.combat.damage,30);assert.equal(magic.result.combat.armor,undefined);validate(magic.state);
 // A unique crafted plate with a single remaining contact of integrity.
 // Both participants commit on the same instant; only the actual incoming
 // matching hit wears the plate, and the next attack sees degraded armor.
 s.goods.recipes.plateDesign.creation.equipment.durability={property:'hardness',divisor:100000,wear:1};
 s.actors.a.attribute=80;s.actors.b.attribute=80;s.actors.b.controller='world';
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 s.targets.probe={location:'yard',progress:0,context:{actorId:'a',description:'Observed contact',cost:1,seconds:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
 s.targets.reply=strike('kinetic');s.targets.reply.combat.repeatable=true;
 s.targets.answer={...structuredClone(s.targets.reply),context:{...s.targets.reply.context,actorId:'a'},combat:{...s.targets.reply.combat,opponent:'b'}};
 s.actors.b.agency={personality:{ambition:80,diligence:60,caution:20,compassion:20,sociability:10},relationships:{},goals:[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 s=step(s,'attempt','probe');
 let joint;
 for(let seed=1;seed<100&&!joint;seed++){
  const n=structuredClone(s);n.rng=seed;
  const request=req(n,'attempt','answer'),out=resolveEncounter(n,request,'player');
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
  assert.equal(out.result.combat.exchange?.simultaneous,true);
  if(!out.result.combat.exchange.reaction.hit)continue;
  const armor=out.result.combat.exchange.reaction.ownArmor;
  assert.equal(armor.item,plate);assert.equal(armor.absorbed,capacity);assert.equal(armor.integrity.broken,true);assert.equal(out.state.goods.wear[plate],1);
  assert.equal(out.state.actors.a.living.health.hp,n.actors.a.living.health.hp-(30-capacity));
  assert.equal(out.state.time,n.time+5);assert.equal(out.state.goods.stocks.a[plate],1);
  assert.deepEqual(resolveEncounter(out.state,request,'player'),{state:out.state,result:out.result});
  assert.deepEqual(decode(JSON.stringify(out.state),out.state.campaignId),out.state);joint=out.state;
 }
 assert.ok(joint);assert.equal(view(joint,'a','player').equipment.armor.capacity,0);
 const next=structuredClone(joint);next.actors.a.attribute=10;next.actors.b.attribute=100;next.actors.b.controller='attacker';delete next.actors.b.agency;
 const broken=act(next,'attempt','kinetic','b','attacker');assert.equal(broken.result.status,'committed');assert.equal(broken.result.combat.damage,30);assert.equal(broken.result.combat.armor,undefined);assert.equal(broken.state.goods.wear[plate],1);
});

import {candidateArcaneLaw,registerArcane,arcaneView} from './arcane.mjs';
import {withArcaneRefinement} from './arcane-refinement.mjs';
test('native compatible crafted focus augments an earned spell but cannot replace spell knowledge or mana',()=>{
 let {s,blade}=equipmentFixture();s.actors.a.attribute=220;
 s.goods.recipes.design.creation.equipment.channel='magical';s.goods.recipes.design.creation.equipment.system='arcane';
 s=step(s,'equip','readyBlade');reject(s,'attempt','strike','equipment-capability');
 const spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneSpells:{flame:spell},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};s=step(s,'cultivate-arcane','train');};
 train('ignite');for(const subject of spell.components)train('study-principle',{subject,effort:100});
 for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 for(let i=0;s.actors.a.mana<arcaneView(s,'a').arcane.capacity&&i<100;i++)train('circulate',{effort:100});
 delete s.targets.train;
 Object.assign(s.targets.strike.combat,{damage:3,damageKind:'magical',scaling:'native'});s.targets.strike.context.cost=0;s.targets.strike.arcaneUse={spell:'flame',application:'heat'};validate(s);
 const dry=structuredClone(s);dry.actors.a.mana=0;const failed=act(dry,'attempt','strike');assert.equal(failed.result.status,'rejected');assert.equal(failed.state,dry);
 const plain=structuredClone(s);delete plain.targets.strike.combat.weapon;
 const a=act(plain,'attempt','strike'),b=act(s,'attempt','strike');assert.equal(a.result.success,true);assert.equal(b.result.success,true);validate(b.state);
 const base=a.result.combat.offense.potentialDamage;assert.equal(b.result.combat.offense.potentialDamage,base);assert.equal(b.result.combat.weapon.bonus,Math.min(base,Math.floor(s.goods.items[blade].creationRecord.properties.hardness/10)));assert.equal(b.result.manaDelta,a.result.manaDelta);assert.ok(b.result.combat.damage>=a.result.combat.damage);
 // Direct composition uses the same earned formula and crafted focus.
 const free=structuredClone(s);delete free.targets.strike;
 free.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 free.world.entities['focus-peer']={kind:'person',name:'Known defender',summary:'Local opponent',links:[{kind:'actor',id:'b'}],revision:free.revision};
 free.world.facts['fact-focus-peer']={entityId:'focus-peer',kind:'fact',text:'Known local opponent',discovery:'narrative',revision:free.revision};free.actors.a.knowledge.push('fact-focus-peer');
 const composition={arcaneCast:{spell:'flame',application:'heat',opponent:'b',tempo:'committed',investment:1,weapon:true}};
 // Imported synchronously below; the existing host still prepares the action.
 const inspect=(n,x=composition)=>inspectDirectCombat(n,'a','player',x);
 const p=inspect(free);assert.equal(p.ready,true,JSON.stringify(p));assert.ok(p.expenditure.some(x=>x.resource==='equipment-integrity'&&x.owner===blade));
 const stowed=structuredClone(free);delete stowed.goods.equipment.a;assert.equal(inspect(stowed).reason,'equipment-capability');
 const empty=structuredClone(free);empty.actors.a.mana=0;assert.equal(inspect(empty).ready,false);
 assert.equal(inspect(free,{arcaneCast:{...composition.arcaneCast,powered:true}}).reason,'equipment-technique');
 const request={...req(free,'attempt',p.targetId),inputs:p.inputs},out=resolve(free,request,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.state.goods.wear[blade],1);assert.equal(out.result.combat.weapon.item,blade);assert.ok(out.result.combat.weapon.bonus>0);assert.ok(out.result.manaDelta<0);assert.equal(out.state.goods.stocks.a[blade],1);validate(out.state);assert.deepEqual(resolve(out.state,request,'player'),out);
 // An independently acting mage chooses the useful focus rather than
 // automatically selecting an identical unfocused formula.
 {
  let npc=structuredClone(free);
  npc.actors.a.controller='world';npc.actors.a.agency={personality:{ambition:100,diligence:70,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
  npc.targets.assault={location:'yard',progress:0,context:{actorId:'b',description:'Observed assault',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
  const opening=act(npc,'attempt','assault','b','defender');assert.equal(opening.result.status,'committed');npc=opening.state;
  const q=req(npc,'npc-turn','a'),reply=resolve(npc,q,'world');assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));assert.equal(reply.result.combat.kind,'strike');assert.equal(reply.result.combat.weapon.item,blade);assert.ok(reply.result.manaDelta<0);assert.equal(reply.state.goods.wear[blade],1);validate(reply.state);assert.deepEqual(resolve(reply.state,q,'world'),reply);
  const broken=structuredClone(npc);broken.goods.wear={[blade]:view(npc,'a','world').equipment.weapon.integrity.maximum};
  const fallback=resolve(broken,req(broken,'npc-turn','a'),'world');assert.equal(fallback.result.status,'committed',JSON.stringify(fallback.result));assert.equal(fallback.result.combat.kind,'strike');assert.equal(fallback.result.combat.weapon,undefined);assert.deepEqual(fallback.state.goods.wear,broken.goods.wear);validate(fallback.state);
 }
 // A known formula can also serve a material experiment, with the
 // ordinary research owner consuming the real sample on either outcome.
 {
  let lab=step(structuredClone(free),'gather','ore');
  const registration=author(lab,{entities:{lab:{kind:'site',name:'Heat assay bench',summary:'Local experimental bench',links:[]}},facts:{'fact-assay-method':{entityId:'lab',kind:'fact',text:'Heat a sample under controlled conditions.',discovery:'narrative'},'fact-assay-result':{entityId:'lab',kind:'fact',text:'The ore responds to controlled magical heating.',discovery:'resolved'}},targets:{assayNative:{location:'yard',progress:0,context:{actorId:'a',description:'Heat an ore sample using a learned formula',dc:1,cost:0,seconds:5,uses:1,requiresKnowledge:['fact-assay-method'],successFacts:['fact-assay-result'],research:{tools:{hammer:1},samples:{ore:1}}},arcaneUse:{spell:'flame',application:'heat'}}}});
  assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));lab=registration.state;
  const reveal=resolve(lab,{requestId:'assay-instructions',campaignId:lab.campaignId,expectedRevision:lab.revision,rulesVersion:lab.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-assay-method']}},'gm');assert.equal(reveal.result.status,'committed');lab=reveal.state;validate(lab);
  const inspectResearch=n=>{const x=resolve(n,{...req(n,'attempt','assayNative'),inputs:{spellApplication:'flame'}},'player');return x;};
  const missing=structuredClone(lab);delete missing.goods.stocks.a.ore;const rejected=inspectResearch(missing);assert.equal(rejected.result.reason,'research-materials');assert.equal(rejected.state,missing);
  const tool=structuredClone(lab);delete tool.goods.stocks.a.hammer;assert.equal(inspectResearch(tool).result.reason,'research-materials');
  const empty=structuredClone(lab);empty.actors.a.mana=0;assert.equal(inspectResearch(empty).result.status,'rejected');assert.equal(empty.goods.stocks.a.ore,lab.goods.stocks.a.ore);
  const request={...req(lab,'attempt','assayNative'),inputs:{spellApplication:'flame'}},done=resolve(lab,request,'player');assert.equal(done.result.status,'committed',JSON.stringify(done.result));assert.equal(done.result.success,true);assert.equal(done.result.spellUse.spell,'flame');assert.ok(done.result.manaDelta<0);assert.equal(done.state.goods.stocks.a.ore,lab.goods.stocks.a.ore-1);assert.equal(done.state.goods.stocks.a.hammer,1);assert.ok(done.state.actors.a.knowledge.includes('fact-assay-result'));assert.deepEqual(resolve(done.state,request,'player'),done);assert.equal(inspectResearch(done.state).result.reason,'already-researched');validate(done.state);
  const difficult=structuredClone(lab);difficult.actors.a.attribute=10;difficult.actors.a.proficiency=0;
  let failure;for(let dc=100;dc>1&&!failure;dc--){difficult.targets.assayNative.context.dc=dc;const trial=inspectResearch(difficult);if(trial.result.status==='committed'&&!trial.result.success)failure=trial;}
  assert.ok(failure);assert.equal(failure.state.goods.stocks.a.ore,lab.goods.stocks.a.ore-1);assert.ok(failure.result.manaDelta<0);assert.ok(!failure.state.actors.a.knowledge.includes('fact-assay-result'));assert.equal(failure.state.targets.assayNative.context.uses,1);validate(failure.state);
 }
 const forged=structuredClone(s);forged.goods.items[blade].creationRecord.properties.hardness++;assert.throws(()=>validate(forged),/crafted item provenance/);
});

test('wear follows the crafted object, reduces delivery, survives transfer and can be restored only by paid skilled repair',()=>{
 let {s,blade}=equipmentFixture();
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:20,wear:2};
 s=step(s,'equip','readyBlade');const initial=view(s,'a','player').equipment.weapon;
 const strike=structuredClone(s.targets.strike);s.targets.secondStrike=structuredClone(strike);
 const first=act(s,'attempt','strike');assert.equal(first.result.success,true);validate(first.state);s=first.state;
 assert.equal(first.result.combat.weapon.integrity.remaining,initial.integrity.maximum-2);assert.ok(view(s,'a','player').equipment.weapon.capacity<initial.capacity);
 const second=act(s,'attempt','secondStrike');assert.equal(second.result.success,true);s=second.state;validate(s);
 const remaining=view(s,'a','player').equipment.weapon.integrity.remaining;assert.equal(remaining,Math.max(0,initial.integrity.maximum-4));
 const o=author(s,{targets:{repairBlade:target('repair',{item:blade,dc:10,cost:2,repair:{profession:'smith',skill:'forging',minimumMastery:70,challenge:80,material:'riftMetal',quantity:1,restore:2,tool:'hammer'}})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'repair','repairBlade','materials-or-tools');s=step(s,'gather','metal');
 const novice=structuredClone(s);novice.actors.a.career.smith.mastery.forging=69;reject(novice,'repair','repairBlade','professional-capability');
 const q=req(s,'repair','repairBlade'),r=resolve(s,q,'player');assert.equal(r.result.success,true);validate(r.state);
 // The same repair law works away from the registration site with a
 // suitable carried tool, without a hardcoded toolkit or a workshop.
 const field=author(s,{targets:{fieldRepairBlade:{...structuredClone(s.targets.repairBlade),location:'deposit',portableItem:true}}});
 assert.equal(field.result.status,'committed',JSON.stringify(field.result));const f=field.state;
 assert.notEqual(f.actors.a.location,f.targets.fieldRepairBlade.location);
 assert.ok(view(f,'a','player').portableItems.some(x=>x.target==='fieldRepairBlade'));
 const noTool=structuredClone(f);delete noTool.goods.stocks.a.hammer;reject(noTool,'repair','fieldRepairBlade','materials-or-tools');
 const noSkill=structuredClone(f);noSkill.actors.a.career.smith.mastery.forging=69;reject(noSkill,'repair','fieldRepairBlade','professional-capability');
 const invalid=structuredClone(f);delete invalid.targets.fieldRepairBlade.goods.repair.tool;assert.throws(()=>validate(invalid),/invalid portable equipment action/);
 const fq=req(f,'repair','fieldRepairBlade'),fr=resolve(f,fq,'player');assert.equal(fr.result.status,'committed',JSON.stringify(fr.result));assert.equal(fr.result.success,true);validate(fr.state);
 assert.deepEqual(fr.result.inventory.repair,r.result.inventory.repair);assert.deepEqual(fr.state.goods.stocks.a,r.state.goods.stocks.a);assert.equal(fr.state.actors.a.location,f.actors.a.location);assert.equal(fr.state.time,f.time+5);assert.deepEqual(resolve(fr.state,fq,'player'),fr);
 assert.equal(r.result.inventory.repair.remaining,Math.min(initial.integrity.maximum,remaining+2));assert.equal(r.state.goods.stocks.a.riftMetal,1);assert.equal(r.state.goods.stocks.a.hammer,1);assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 s=step(r.state,'sell','sellBlade');assert.equal(s.goods.wear[blade],initial.integrity.maximum-r.result.inventory.repair.remaining);assert.equal(s.goods.stocks.shop[blade],1);validate(s);
});
test('repeatable weapon funding includes actual remaining integrity and a final partial wear payment',()=>{
 let {s,blade}=equipmentFixture();
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:20,wear:2};
 s=step(s,'equip','readyBlade');const maximum=view(s,'a','player').equipment.weapon.integrity.maximum;
 assert.ok(maximum>3);s.goods.wear={[blade]:maximum-3};
 s.targets.strike.combat.repeatable=true;s.targets.strike.combat.damage=1;s.actors.a.mana=100;
 const option=()=>view(s,'a','player').combatOptions.find(x=>x.targetId==='strike');
 validate(s);assert.deepEqual(option().funding,{scope:'owned-reserves-only',uses:2,limitedBy:[{resource:'equipment-integrity',site:blade}]});
 const request=req(s,'attempt','strike'),first=resolve(s,request,'player');assert.equal(first.result.status,'committed',JSON.stringify(first.result));s=first.state;validate(s);
 assert.equal(first.result.combat.weapon.integrity.remaining,1);
 assert.deepEqual(resolve(s,request,'player'),first);
 assert.deepEqual(option().funding,{scope:'owned-reserves-only',uses:1,limitedBy:[{resource:'equipment-integrity',site:blade}]});
 const last=act(s,'attempt','strike');assert.equal(last.result.status,'committed',JSON.stringify(last.result));s=last.state;validate(s);
 assert.equal(last.result.combat.weapon.integrity.wear,1);assert.equal(last.result.combat.weapon.integrity.broken,true);
 assert.equal(option().ready,false);reject(s,'attempt','strike','equipment-capability');
});

test('a missed weapon attempt still wears the object; broken weapons cannot provide further delivery',()=>{
 let {s,blade}=equipmentFixture();s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:1000,wear:1};
 s=step(s,'equip','readyBlade');s.actors.a.attribute=10;s.actors.a.proficiency=0;s.actors.b.attribute=100;
 s.targets.secondStrike=structuredClone(s.targets.strike);
 const r=act(s,'attempt','strike');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,false);validate(r.state);
 assert.equal(r.result.combat.weapon.integrity.broken,true);assert.equal(r.state.goods.stocks.a[blade],1);reject(r.state,'attempt','secondStrike','equipment-capability');
 const forged=structuredClone(r.state);forged.goods.wear[blade]=2;assert.throws(()=>validate(forged),/equipment wear/);
});

test('an individually forged active technique requires known instruction, shared mana and object-bound cooldown',()=>{
 let {s,blade}=equipmentFixture();
 const o=author(s,{facts:{'fact-resonant-edge':{entityId:'deposit',text:'The resonant edge can be activated by mana.',kind:'fact',discovery:'narrative'}}});assert.equal(o.result.status,'committed');s=o.state;
 s.goods.recipes.design.creation.equipment.activation={name:'Resonant Edge',fact:'fact-resonant-edge',mana:7,property:'spatial',divisor:10,maximum:20,cooldown:30};
 s.targets.strike.combat.weaponPower=true;s.targets.secondStrike=structuredClone(s.targets.strike);delete s.targets.secondStrike.combat.weaponPower;
 s.targets.powerAgain=structuredClone(s.targets.strike);
 s=step(s,'equip','readyBlade');reject(s,'attempt','strike','equipment-technique');assert.equal(view(s,'a','player').equipment.weapon.technique,undefined);
 const learned=resolve(s,{requestId:'learn-edge',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-resonant-edge']}},'gm');assert.equal(learned.result.status,'committed');s=learned.state;
 const dry=structuredClone(s);dry.actors.a.mana=9;reject(dry,'attempt','strike','resource');
 const plain=act(s,'attempt','secondStrike'),q=req(s,'attempt','strike'),r=resolve(s,q,'player');assert.equal(r.result.success,true);validate(r.state);
 assert.equal(r.result.manaDelta,plain.result.manaDelta-7);assert.equal(r.result.combat.damage,plain.result.combat.damage+r.result.combat.weapon.activation.bonus);
 assert.equal(view(r.state,'a','player').equipment.weapon.technique.remainingCooldown,30);assert.equal(r.state.goods.activationUntil[blade],r.state.time+30);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);reject(r.state,'attempt','powerAgain','equipment-cooldown');
 const ordinary=act(r.state,'attempt','secondStrike');assert.equal(ordinary.result.status,'committed');s=ordinary.state;
 s=step(s,'sell','sellBlade');assert.equal(s.goods.activationUntil[blade],r.state.goods.activationUntil[blade]);validate(s);
});
test('a tactical owner replenishes the actual mana needed for a known powered weapon with zero authored mana cost',()=>{
 let {s,blade}=equipmentFixture(true);s.actors.a.attribute=220;
 const registration=author(s,{facts:{'fact-resonant-edge':{entityId:'deposit',text:'The resonant edge can be activated by mana.',kind:'fact',discovery:'narrative'}}});
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));s=registration.state;
 s.goods.recipes.design.creation.equipment.activation={name:'Resonant Edge',fact:'fact-resonant-edge',mana:7,property:'spatial',divisor:10,maximum:20,cooldown:30};
 s=step(s,'equip','readyBlade');s.actors.a.knowledge.push('fact-resonant-edge');
 registerArcane(s,{arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 s.targets.ignite={location:'yard',progress:0,arcane:{law:'ac',kind:'ignite',seconds:2,dc:1}};
 s=step(s,'cultivate-arcane','ignite');delete s.targets.ignite;
 s.targets.circulate={location:'yard',progress:0,arcane:{law:'ac',kind:'circulate',effort:100,seconds:2,dc:1}};
 Object.assign(s.targets.strike.context,{cost:0});
 Object.assign(s.targets.strike.combat,{weaponPower:true,repeatable:true,damage:1});
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.a.controller='world';s.actors.a.mana=0;
 // The owner deliberately intends to answer the assault with the known powered blade.
 // Without an objective a cautious actor can reasonably choose a brace instead.
 s.actors.a.agency={personality:{ambition:20,diligence:20,caution:80,compassion:20,sociability:20},relationships:{},goals:[{id:'answer-assault',intent:'attempt',targetId:'strike',motive:'survival',priority:60,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'trusted',combatTactics:true,routine:{interval:1,nextAt:0}};
 s.targets.assault={location:'yard',progress:0,context:{actorId:'b',description:'Observed assault',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
 validate(s);
 assert.equal(view(s,'a','world').combatOptions.find(x=>x.targetId==='strike').ready,false);
 const opening=act(s,'attempt','assault','b','defender');assert.equal(opening.result.status,'committed');s=opening.state;
 const before=structuredClone(s),request=req(s,'npc-turn','a'),out=resolve(s,request,'world');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'circulate');
 assert.ok(out.state.actors.a.mana>=7);assert.equal(out.state.time,before.time+2);assert.deepEqual(out.state.goods.wear,before.goods.wear);
 assert.deepEqual(resolve(out.state,request,'world'),out);validate(out.state);
 const waiting=act(out.state,'wait','wait-1','b','defender');assert.equal(waiting.result.status,'committed',JSON.stringify(waiting.result));
 const attack=act(waiting.state,'npc-turn','a','a','world');assert.equal(attack.result.status,'committed',JSON.stringify(attack.result));
 assert.equal(attack.result.manaDelta,-7);assert.equal(attack.result.combat.weapon.item,blade);assert.equal(attack.result.npcAction.targetId,'strike');assert.ok(attack.result.combat.weapon.activation);validate(attack.state);
});
test('poor restoration attempt consumes actual replacement material and never increases integrity or mastery',()=>{
 let {s,blade}=equipmentFixture();s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:20,wear:2};
 s=step(s,'equip','readyBlade');s=act(s,'attempt','strike').state;s=step(s,'gather','metal');
 const o=author(s,{targets:{repairBlade:target('repair',{item:blade,dc:12,cost:2,repair:{profession:'smith',skill:'forging',minimumMastery:10,challenge:80,material:'riftMetal',quantity:1,restore:2,tool:'hammer'}})}});assert.equal(o.result.status,'committed');s=o.state;
 s.actors.a.attribute=10;s.actors.a.proficiency=0;s.actors.a.career.smith.mastery.forging=40;
 let failed;for(let seed=1;seed<=50&&!failed;seed++){const x=structuredClone(s);x.rng=seed;const r=act(x,'repair','repairBlade');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total>5)failed=r;}
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.goods.wear[blade],s.goods.wear[blade]);assert.equal(failed.state.goods.stocks.a.riftMetal,1);assert.equal(failed.state.actors.a.mana,s.actors.a.mana-2);assert.equal(failed.state.actors.a.career.smith.mastery.forging,40);
});

import {candidateRunicLaw} from './runic.mjs';
import {withRunicIdentity} from './runic-identity.mjs';
import {withRunicRefinement} from './runic-refinement.mjs';
test('native inscription consumes a genuinely refined lot and retains native law, mastery, provenance and paid activation',()=>{
 let s=processFixture(95,true);s.goods.items.raw.material.traits.push('runic-family-thermal');
 const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;const lot=refined.result.inventory.creation.item,n=s.goods.stocks.a[lot];
 const baseLaw=withRunicIdentity(candidateRunicLaw(2));baseLaw.materials={plate:{tolerance:20,durability:20,families:['thermal']}};const law=withRunicRefinement(baseLaw);
 const rune=(kind,subject)=>({location:'yard',progress:0,runic:{law:'ra',kind,subject,seconds:2,dc:1}});
 const use={location:'yard',progress:0,context:{actorId:'a',description:'Prove the inscription',cost:0,dc:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},runicUse:{site:'refinedRune',application:'warm'}};
 const o=author(s,{entities:{refinedRune:{kind:'object',name:'Refined inscription',summary:'An inscription',links:[]}},items:{plate:{name:'Standard plate',kind:'material'}},runicLaws:{ra:law},runicPatterns:{warm:{law:'ra',name:'Warmth',glyphs:['thermal-warm'],material:'plate'}},runicSites:{refinedRune:{location:'yard',pattern:'warm',components:{substrate:{item:lot,unit:'gram',quantity:20,properties:{tolerance:'hardness',durability:'spatial'}}}}},runicEnroll:{a:{law:'ra',talent:'F',focus:'glyph-comprehension'}},targets:{studyWarm:rune('study-glyph','thermal-warm'),draftWarm:rune('draft-pattern','warm'),practiceWarm:rune('practice-pattern','warm'),inscribeWarm:rune('inscribe','refinedRune'),useWarm:use,orderWarm:rune('advance-order',1)}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'cultivate-runic','inscribeWarm','runic-capability');while((s.runic.a.study['thermal-warm']??0)<law.glyphs['thermal-warm'].study)s=step(s,'cultivate-runic','studyWarm');s=step(s,'cultivate-runic','draftWarm');while(s.runic.a.patterns.warm<law.mastery)s=step(s,'cultivate-runic','practiceWarm');
 const empty=structuredClone(s);empty.goods.stocks.a[lot]=19;reject(empty,'cultivate-runic','inscribeWarm','materials-or-tools');
 const invalid=structuredClone(s);invalid.runicSites.refinedRune.components.substrate.properties.durability='missing';assert.throws(()=>validate(invalid),/invalid runic site/);
 const q=req(s,'cultivate-runic','inscribeWarm'),made=resolve(s,q,'player');assert.equal(made.result.success,true);s=made.state;validate(s);assert.equal(s.goods.stocks.a[lot],n-20);assert.deepEqual(s.runicArtifacts.refinedRune.components,{[lot]:20});assert.equal(s.runicArtifacts.refinedRune.integrity,law.materials.plate.durability);assert.equal(s.runicArtifacts.refinedRune.proven,false);
 assert.deepEqual(resolve(s,q,'player').result,made.result);
 const used=act(s,'attempt','useWarm');assert.equal(used.result.success,true);assert.equal(used.result.manaDelta,-3);assert.equal(used.state.runicArtifacts.refinedRune.integrity,law.materials.plate.durability-1);
 s=step(used.state,'cultivate-runic','orderWarm');validate(s);assert.equal(s.runic.a.order,1);
 const forged=structuredClone(s);forged.runicArtifacts.refinedRune.components[lot]++;assert.throws(()=>validate(forged),/invalid runic artifact/);
 const projected=view(s,'a','player');projected.runic.artifacts.refinedRune.components[lot]=999;assert.equal(s.runicArtifacts.refinedRune.components[lot],20);
 const workshop=author(s,{recipes:{warmed:{inputs:{[lot]:10},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:[lot]},native:[{system:'runic',subject:'warm',minimum:1,application:'warm'}]}}},targets:{warmForge:target('craft',{recipe:'warmed',cost:2,dc:10,seconds:2})}});
 assert.equal(workshop.result.status,'committed',JSON.stringify(workshop.result));s=workshop.state;
 const exhausted=structuredClone(s);exhausted.runicArtifacts.refinedRune.integrity=0;reject(exhausted,'craft','warmForge','creation-runic-workshop');
 const drained=structuredClone(s);drained.actors.a.mana=0;reject(drained,'craft','warmForge','resource');
 const craft=req(s,'craft','warmForge'),done=resolve(s,craft,'player');assert.equal(done.result.success,true,JSON.stringify(done.result));
 assert.equal(done.result.manaDelta,-5);assert.equal(done.state.runicArtifacts.refinedRune.integrity,s.runicArtifacts.refinedRune.integrity-1);assert.equal(done.state.goods.stocks.a[lot],s.goods.stocks.a[lot]-10);
 const record=done.result.inventory.creation;assert.deepEqual(record.nativeWork,{receipt:craft.requestId,site:'refinedRune',application:'warm',mana:3,charge:0,wear:1});
 assert.deepEqual(resolve(done.state,craft,'player').result,done.result);validate(done.state);
 const fake=structuredClone(done.state);fake.goods.items[record.item].creationRecord.nativeWork.wear++;assert.throws(()=>validate(fake),/crafted item provenance/);
 // The same actual inscription and independently learned spell can now
 // converge in one manufacturing operation without duplicate resources.
 s=done.state;const spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneSpells:{flame:spell},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};const r=act(s,'cultivate-arcane','train');assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;};
 train('ignite');for(const subject of spell.components)train('study-principle',{subject,effort:100});
 for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 delete s.targets.train;
 const combined=author(s,{recipes:{combined:{inputs:{[lot]:5},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:[lot]},native:[{system:'arcane',subject:'flame',minimum:0,application:'heat'},{system:'runic',subject:'warm',minimum:1,application:'warm'}]}}},targets:{bothForge:target('craft',{recipe:'combined',cost:2,seconds:2,dc:10})}});
 assert.equal(combined.result.status,'committed',JSON.stringify(combined.result));s=combined.state;
 const quote=inspectWorkshop({text:JSON.stringify(s)},s.campaignId,'player','a','bothForge');
 assert.equal(quote.ready,true,JSON.stringify(quote));assert.equal(quote.nativeWork.runicMana,3);assert.equal(quote.nativeWork.wear,1);assert.equal(quote.nativeWork.charge,0);
 const request=req(s,'craft','bothForge'),both=resolve(s,request,'player');assert.equal(both.result.success,true,JSON.stringify(both.result));
 const cost=-both.result.spellUse.manaDelta;assert.ok(cost>0);assert.equal(quote.nativeWork.arcaneMana,cost);assert.equal(quote.mana,-both.result.manaDelta);assert.equal(both.result.manaDelta,-(2+3+cost));assert.equal(both.state.runicArtifacts.refinedRune.integrity,s.runicArtifacts.refinedRune.integrity-1);
 const actual=actionWindows(both.result).windows.find(x=>x.kind==='action');
 assert.equal(actual.rows.find(x=>x.label==='Runic integrity').value,'-1');assert.equal(actual.rows.find(x=>x.label==='Mana').value,String(both.result.manaDelta));assert.ok(!actual.rows.some(x=>x.label==='Runic charge'));
 const madeBoth=both.result.inventory.creation;assert.equal(madeBoth.nativeWork.length,2);assert.equal(madeBoth.nativeWork[0].spell,'flame');assert.equal(madeBoth.nativeWork[1].site,'refinedRune');assert.equal(both.state.goods.stocks.a[lot],s.goods.stocks.a[lot]-5);
 const short=structuredClone(s);short.actors.a.mana=2+3+cost-1;reject(short,'craft','bothForge','resource');
 const failed=structuredClone(s);failed.rng=1;// SS Arcane aptitude adds 12; the simple warmth glyph has no modifier.
 const actor=failed.actors.a;failed.targets.bothForge.goods.dc=Math.floor((actor.attribute-10)/2)+actor.proficiency+12+Math.floor((actor.career.smith.mastery.forging-40)/10)+20;
 const miss=act(failed,'craft','bothForge');assert.equal(miss.result.status,'committed',JSON.stringify(miss.result));assert.equal(miss.result.success,false);assert.equal(miss.result.inventory.creation,undefined);assert.equal(miss.result.manaDelta,both.result.manaDelta);assert.equal(miss.state.runicArtifacts.refinedRune.integrity,failed.runicArtifacts.refinedRune.integrity-1);assert.equal(miss.state.goods.stocks.a[lot],failed.goods.stocks.a[lot]-5);
 assert.deepEqual(resolve(both.state,request,'player').result,both.result);validate(both.state);assert.deepEqual(decode(JSON.stringify(both.state),s.campaignId),both.state);
 const forgedBoth=structuredClone(both.state);forgedBoth.goods.items[madeBoth.item].creationRecord.nativeWork.pop();assert.throws(()=>validate(forgedBoth),/crafted item provenance/);
 // A character can now devise this kind of convergence themselves,
 // rather than needing the GM to register a separate combined recipe.
 let inventor=step(s,'craft','createSword');
 inventor=step(step(inventor,'gather','metal'),'gather','channel');
 const native=[{system:'arcane',subject:'flame',minimum:0,application:'heat'},{system:'runic',subject:'warm',minimum:1,application:'warm'}];
 const design={workshop:'createSword',name:'Hybrid forging process',native};
 const inspect=(state,spec)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',spec);
 // A prototype takes three times the base duration with two native
 // processes. The elementary inscription cannot sustain it, even though
 // the same two disciplines already succeeded on a two-second workshop.
 assert.equal(inspect(inventor,design).reason,'creation-runic-workshop');
 const shortWorkshop=author(inventor,{targets:{quickForge:{...structuredClone(inventor.targets.createSword),progress:0,goods:{...inventor.targets.createSword.goods,seconds:1}}}});
 assert.equal(shortWorkshop.result.status,'committed',JSON.stringify(shortWorkshop.result));inventor=shortWorkshop.state;design.workshop='quickForge';
 const snapshot=JSON.stringify(inventor);
 assert.equal(inspect(inventor,design).reason,'creation-runic-workshop');
 assert.equal(inspect(inventor,{...design,native:[native[0],native[0]]}).ready,false);
 assert.equal(inspect(inventor,{...design,native:[native[0],{...native[1],application:'cool'}]}).ready,false);
 // Each independently feasible design is still a real prototype, with
 // its own actual native price and the same finite physical inputs.
 for(const process of native){
  const spec={...design,name:process.system+' forging process',native:[process]},preview=inspect(inventor,spec);
  assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(inventor),snapshot);
  assert.equal(preview.seconds,2);
  const price=preview.nativeWork.arcaneMana??preview.nativeWork.runicMana;
  assert.ok(price>0);assert.equal(preview.manaCost,price);
  const dry=structuredClone(inventor);dry.actors.a.mana=preview.manaCost-1;assert.equal(inspect(dry,spec).reason,'resource');
  const protoRequest={...req(inventor,'craft',preview.targetId),inputs:preview.inputs},proto=resolve(inventor,protoRequest,'player');
  assert.equal(proto.result.success,true,JSON.stringify(proto.result));validate(proto.state);
  const prototype=proto.result.inventory.creation;
  assert.deepEqual(prototype.components,{riftMetal:2,channel:1});
  assert.equal(proto.state.actors.a.mana,inventor.actors.a.mana-preview.manaCost);
  assert.equal(proto.state.runicArtifacts.refinedRune.integrity,inventor.runicArtifacts.refinedRune.integrity-(preview.nativeWork.wear??0));
  assert.equal(proto.state.goods.stocks.a.riftMetal,undefined);assert.equal(proto.state.goods.stocks.a.channel,undefined);
  assert.deepEqual(resolve(proto.state,protoRequest,'player'),proto);
 }

});

test('proven cooling inscription can support manufacturing without a hardcoded thermal application list',()=>{
 let s=processFixture();s.goods.items.raw.material.traits.push('runic-family-thermal');
 const refined=act(s,'craft','refineOre');assert.equal(refined.result.success,true);s=refined.state;const lot=refined.result.inventory.creation.item,n=s.goods.stocks.a[lot];
 const law=candidateRunicLaw();law.materials={plate:{tolerance:20,durability:20,families:['thermal']}};
 const rune=(kind,subject)=>({location:'yard',progress:0,runic:{law:'ra',kind,subject,seconds:2,dc:1}});
 const use={location:'yard',progress:0,context:{actorId:'a',description:'Prove the inscription',cost:0,dc:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},runicUse:{site:'refinedRune',application:'cool'}};
 const o=author(s,{entities:{refinedRune:{kind:'object',name:'Refined inscription',summary:'An inscription',links:[]}},items:{plate:{name:'Standard plate',kind:'material'}},runicLaws:{ra:law},runicPatterns:{warm:{law:'ra',name:'Cooling',glyphs:['thermal-cool'],material:'plate'}},runicSites:{refinedRune:{location:'yard',pattern:'warm',components:{substrate:{item:lot,unit:'gram',quantity:20,properties:{tolerance:'hardness',durability:'spatial'}}}}},runicEnroll:{a:{law:'ra'}},targets:{studyWarm:rune('study-glyph','thermal-cool'),draftWarm:rune('draft-pattern','warm'),practiceWarm:rune('practice-pattern','warm'),inscribeWarm:rune('inscribe','refinedRune'),useWarm:use,orderWarm:rune('advance-order',1)}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'cultivate-runic','inscribeWarm','runic-capability');for(let i=0;i<2;i++)s=step(s,'cultivate-runic','studyWarm');s=step(s,'cultivate-runic','draftWarm');for(let i=0;i<4;i++)s=step(s,'cultivate-runic','practiceWarm');
 const empty=structuredClone(s);empty.goods.stocks.a[lot]=19;reject(empty,'cultivate-runic','inscribeWarm','materials-or-tools');
 const invalid=structuredClone(s);invalid.runicSites.refinedRune.components.substrate.properties.durability='missing';assert.throws(()=>validate(invalid),/invalid runic site/);
 const q=req(s,'cultivate-runic','inscribeWarm'),made=resolve(s,q,'player');assert.equal(made.result.success,true);s=made.state;validate(s);assert.equal(s.goods.stocks.a[lot],n-20);assert.deepEqual(s.runicArtifacts.refinedRune.components,{[lot]:20});assert.equal(s.runicArtifacts.refinedRune.integrity,20);assert.equal(s.runicArtifacts.refinedRune.proven,false);
 assert.deepEqual(resolve(s,q,'player').result,made.result);
 const used=act(s,'attempt','useWarm');assert.equal(used.result.success,true);assert.equal(used.result.manaDelta,-4);assert.equal(used.state.runicArtifacts.refinedRune.integrity,19);
 s=step(used.state,'cultivate-runic','orderWarm');validate(s);assert.equal(s.runic.a.order,1);
 const forged=structuredClone(s);forged.runicArtifacts.refinedRune.components[lot]++;assert.throws(()=>validate(forged),/invalid runic artifact/);
 const projected=view(s,'a','player');projected.runic.artifacts.refinedRune.components[lot]=999;assert.equal(s.runicArtifacts.refinedRune.components[lot],20);
 const workshop=author(s,{recipes:{warmed:{inputs:{[lot]:10},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:40,properties:{hardness:[lot]},native:[{system:'runic',subject:'warm',minimum:1,application:'cool'}]}}},targets:{warmForge:target('craft',{recipe:'warmed',cost:2,dc:10,seconds:2})}});
 assert.equal(workshop.result.status,'committed',JSON.stringify(workshop.result));s=workshop.state;
 const exhausted=structuredClone(s);exhausted.runicArtifacts.refinedRune.integrity=0;reject(exhausted,'craft','warmForge','creation-runic-workshop');
 const drained=structuredClone(s);drained.actors.a.mana=0;reject(drained,'craft','warmForge','resource');
 const craft=req(s,'craft','warmForge'),done=resolve(s,craft,'player');assert.equal(done.result.success,true,JSON.stringify(done.result));
 assert.equal(done.result.manaDelta,-6);assert.equal(done.state.runicArtifacts.refinedRune.integrity,s.runicArtifacts.refinedRune.integrity-1);assert.equal(done.state.goods.stocks.a[lot],s.goods.stocks.a[lot]-10);
 const record=done.result.inventory.creation;assert.deepEqual(record.nativeWork,{receipt:craft.requestId,site:'refinedRune',application:'cool',mana:4,charge:0,wear:1});
 assert.deepEqual(resolve(done.state,craft,'player').result,done.result);validate(done.state);
 const fake=structuredClone(done.state);fake.goods.items[record.item].creationRecord.nativeWork.wear++;assert.throws(()=>validate(fake),/crafted item provenance/);

 // Apply the same actually proven cooling inscription to an explicitly
 // authored metallurgical treatment, not merely a generic craft bonus.
 const treatment={system:'runic',subject:'warm',application:'cool',property:'hardness',target:200};
 const recipe={inputs:{[lot]:10},outputs:{refined:10},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:30,native:[{system:'runic',subject:'warm',minimum:1,application:'cool'}],process:{purity:99,recovery:100,treatment}}};
 const definition=author(s,{recipes:{tempered:recipe},targets:{temper:target('craft',{recipe:'tempered',cost:2,dc:1,seconds:2})}});
 assert.equal(definition.result.status,'committed',JSON.stringify(definition.result));const before=definition.state;
 const noNative=structuredClone(recipe);delete noNative.creation.native;
 assert.equal(author(before,{recipes:{freeTreatment:noNative}}).result.status,'rejected');
 const badProperty=structuredClone(recipe);badProperty.creation.process.treatment.property='unrealised-property';
 assert.equal(author(before,{recipes:{inventedProperty:badProperty}}).result.status,'rejected');
 const spent=structuredClone(before);spent.runicArtifacts.refinedRune.integrity=0;reject(spent,'craft','temper','creation-runic-workshop');
 const request=req(before,'craft','temper'),treated=resolve(before,request,'player');
 assert.equal(treated.result.status,'committed',JSON.stringify(treated.result));assert.equal(treated.result.success,true);
 const output=treated.result.inventory.creation,profile=treated.state.goods.items[output.item].material,original=before.goods.items[lot].material;
 assert.equal(profile.properties.hardness,original.properties.hardness+Math.floor((200-original.properties.hardness)*output.quality/100));
 assert.ok(profile.properties.hardness>original.properties.hardness&&profile.properties.hardness<=200);
 assert.equal(profile.properties.spatial,original.properties.spatial);
 assert.ok(output.quantity*profile.purity<=10*original.purity);
 assert.equal(treated.state.goods.stocks.a[lot],before.goods.stocks.a[lot]-10);
 assert.equal(treated.state.runicArtifacts.refinedRune.integrity,before.runicArtifacts.refinedRune.integrity-1);
 assert.equal(treated.result.manaDelta,-6);
 assert.deepEqual(output.nativeWork,{receipt:request.requestId,site:'refinedRune',application:'cool',mana:4,charge:0,wear:1});
 validate(treated.state);assert.deepEqual(resolve(treated.state,request,'player'),treated);
 const altered=structuredClone(treated.state);altered.goods.items[output.item].material.properties.hardness++;
 assert.throws(()=>validate(altered),/processed material provenance/);
 // The transformed lot enters ordinary commerce and a property-driven
 // equipment design without a second runic activation or bespoke handler.
 const retail=author(treated.state,{recipes:{temperedBlade:{inputs:{metal:2},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:20,alternatives:{metal:{unit:'gram',properties:{hardness:161}}},properties:{hardness:['metal']},equipment:{slot:'weapon',channel:'kinetic',property:'hardness',divisor:10}}}},targets:{sellTreated:target('sell',{item:output.item,vendor:'shop',quantity:2,price:3}),buyTreated:target('buy',{item:'refined',vendor:'shop',quantity:2,price:3,creationSupply:{design:'tempered',minimumQuality:1}}),forgeTreated:target('craft',{recipe:'temperedBlade',dc:1})}});
 assert.equal(retail.result.status,'committed',JSON.stringify(retail.result));
 let traded=retail.state;const untreatedRequest={...req(traded,'craft','forgeTreated'),inputs:{materials:{metal:lot}}};
 assert.equal(resolve(traded,untreatedRequest,'player').result.reason,'material-selection');
 const coins=traded.economy.balances.a;
 traded=step(traded,'sell','sellTreated');assert.equal(traded.goods.stocks.shop[output.item],2);
 traded=step(traded,'buy','buyTreated');assert.equal(traded.economy.balances.a,coins);
 assert.equal(traded.goods.stocks.a[output.item],output.quantity);
 const weaponRequest={...req(traded,'craft','forgeTreated'),inputs:{materials:{metal:output.item}}},weapon=resolve(traded,weaponRequest,'player');
 assert.equal(weapon.result.status,'committed',JSON.stringify(weapon.result));assert.equal(weapon.result.success,true);validate(weapon.state);
 const blade=weapon.result.inventory.creation;
 assert.deepEqual(blade.components,{[output.item]:2});assert.equal(blade.properties.hardness,Math.floor(Math.floor(profile.properties.hardness*profile.purity*profile.condition/10000)*blade.quality/100));
 assert.equal(weapon.state.runicArtifacts.refinedRune.integrity,traded.runicArtifacts.refinedRune.integrity);assert.equal(blade.nativeWork,undefined);
 assert.equal(weapon.state.goods.stocks.a[output.item],output.quantity-2);assert.deepEqual(resolve(weapon.state,weaponRequest,'player'),weapon);
 assert.deepEqual(decode(JSON.stringify(weapon.state),weapon.state.campaignId),weapon.state);
});

test('cross-discipline manufacture consumes a real independently refined component and requires an earned native spell',()=>{
 let s=processFixture(95,true);
 const self=act(s,'craft','refineOre');assert.equal(self.result.success,true);s=self.state;const ownLot=self.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'refiner',living:ordinaryHuman('Independent metallurgist'),knowledge:[],career:{}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.a=20;
 const registered=author(s,{professions:{metallurgist:{skills:['refining'],qualifications:[],levels:[{cp:0,title:'Metallurgist'}]}},recipes:{independentRefine:{inputs:{raw:100},outputs:{refined:100},tools:{hammer:1},failure:{scrap:1},creation:{profession:'metallurgist',skills:['refining'],challenge:80,process:{purity:99,recovery:100}}}},targets:{specialRefine:target('craft',{recipe:'independentRefine',dc:10})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;s.actors.b.career={metallurgist:{cp:0,skills:['refining'],qualifications:[],reputation:0,mastery:{refining:95}}};
 const other=(state,intent,targetId)=>{const r=act(state,intent,targetId,'b','refiner');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);return r;};
 s=other(s,'gather','rawOre').state;s=other(s,'buy','hammer').state;const made=other(s,'craft','specialRefine');s=made.state;const lot=made.result.inventory.creation.item;
 const spell={law:'ac',name:'Flame lance',components:['flame','lance'],seconds:2};
 registerArcane(s,{arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneSpells:{flame:spell},arcaneEnroll:{a:{law:'ac',talent:{group:'magic',disciplines:['arcane'],profile:'SS'}}}});
 const o=author(s,{recipes:{converged:{inputs:{[ownLot]:20},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,properties:{hardness:[ownLot],spatial:[ownLot]},alternatives:{[ownLot]:{form:'ingot'}},contributors:{[ownLot]:{design:'independentRefine',minimumQuality:80}},native:[{system:'arcane',subject:'flame',minimum:0,application:'heat'}]}}},targets:{converge:target('craft',{recipe:'converged',dc:10,cost:2}),sellComponent:target('sell',{item:lot,vendor:'shop',quantity:40,price:2}),buyComponent:target('buy',{item:lot,vendor:'shop',quantity:40,price:3})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 reject(s,'craft','converge','creation-native-capability');
 const train=(kind,extra={})=>{s.targets.train={location:'yard',progress:0,arcane:{law:'ac',kind,seconds:2,dc:1,...extra}};const r=act(s,'cultivate-arcane','train');assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;};
 train('ignite');for(const subject of spell.components)train('study-principle',{subject,effort:100});
 for(const kind of ['weave-spell','practice-spell','prove-spell'])train(kind,{subject:'flame',...(kind==='practice-spell'?{effort:100}:{})});
 delete s.targets.train;reject(s,'craft','converge','creation-contributor');
 s=other(s,'sell','sellComponent').state;s=step(s,'buy','buyComponent');
 const q={...req(s,'craft','converge'),inputs:{materials:{[ownLot]:lot}}};
 const drained=structuredClone(s);drained.actors.a.mana=0;const refused=resolve(drained,q,'player');assert.equal(refused.result.reason,'resource');assert.equal(refused.state,drained);
 const r=resolve(s,q,'player');assert.equal(r.result.success,true,JSON.stringify(r.result));
 const x=r.result.inventory.creation;assert.equal(r.result.spellUse?.spell,'flame',JSON.stringify(r.result));assert.ok(r.result.spellUse.manaDelta<0);assert.equal(r.state.actors.a.mana,s.actors.a.mana-2+r.result.spellUse.manaDelta);assert.deepEqual(x.nativeWork,{receipt:q.requestId,spell:'flame',application:'heat',mana:-r.result.spellUse.manaDelta});assert.deepEqual(r.state.history[q.requestId].result,r.result);assert.deepEqual(r.state.goods.items[x.item].creationRecord.nativeWork,x.nativeWork);validate(r.state);const forged=structuredClone(r.state);forged.goods.items[x.item].creationRecord.nativeWork.mana++;assert.throws(()=>validate(forged),/crafted item provenance/);assert.deepEqual(x.contributors,{[ownLot]:{item:lot,maker:'b'}});assert.equal(r.state.goods.stocks.a[lot],20);assert.equal(r.state.goods.stocks.a[ownLot],s.goods.stocks.a[ownLot]);assert.equal(r.state.actors.b.career.metallurgist.mastery.refining,s.actors.b.career.metallurgist.mastery.refining);
 assert.deepEqual(resolve(r.state,q,'player').result,r.result);const bad=structuredClone(r.state);bad.goods.items[x.item].creationRecord.contributors[ownLot].maker='a';assert.throws(()=>validate(bad),/crafted item provenance/);
 // Adapt a proven design with an independent refined component and real
 // native heat; the flexible input remains a selection, not a new identity.
 const supply=author(r.state,{entities:{lensSupply:{kind:'site',name:'Lens supply',summary:'Finite lens crystal.',links:[]}},items:{lens:{name:'Luminous crystal',kind:'material',material:{grade:4,rarity:'rare',purity:100,condition:100,origin:'Lens seam',form:'crystal',properties:{light:120},traits:[]}}},stocks:{lensSupply:{lens:1}},targets:{gatherLens:target('gather',{item:'lens',vendor:'lensSupply',quantity:1,price:0})}});
 assert.equal(supply.result.status,'committed',JSON.stringify(supply.result));s=step(supply.state,'gather','gatherLens');
 const design={workshop:'converge',name:'Luminous spatial blade',material:'lens',property:'light',quantity:1},selection={[ownLot]:lot};
 const inspect=(state,materials)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design,materials);
 assert.equal(inspect(s,{[ownLot]:ownLot}).reason,'creation-contributor');
 const exhausted=structuredClone(s);exhausted.actors.a.mana=0;assert.equal(inspect(exhausted,selection).reason,'resource');
 const plan=inspect(s,selection);assert.equal(plan.ready,true,JSON.stringify(plan));
 const designRequest={...req(s,'craft',plan.targetId),inputs:plan.inputs},adapted=resolve(s,designRequest,'player');
 assert.equal(adapted.result.success,true,JSON.stringify(adapted.result));const item=adapted.result.inventory.creation;
 assert.deepEqual(item.contributors,{[ownLot]:{item:lot,maker:'b'}});assert.deepEqual(item.selection,selection);assert.equal(item.nativeWork.spell,'flame');assert.equal(item.properties.light,Math.floor(120*item.quality/100));
 assert.equal(adapted.state.goods.stocks.a[lot],undefined);assert.equal(adapted.state.goods.stocks.a.lens,undefined);assert.deepEqual(adapted.state.goods.recipes[item.design].creation.native,s.goods.recipes.converged.creation.native);
 assert.deepEqual(resolve(adapted.state,designRequest,'player').result,adapted.result);validate(adapted.state);
});

function distinctionFixture(){
 let s=creationFixture(95);
 s.goods.recipes.design.creation.distinction={title:'Spatial Masterwork',minimumQuality:80,minimumGrade:5,reputation:25};
 s.economy.professions.smith.levels.push({cp:0,title:'Recognised master',recognition:{mastery:{forging:90},distinctions:1,reputation:25}});
 const r=act(s,'craft','createSword');assert.equal(r.result.success,true);s=r.state;const item=r.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'examiner',living:ordinaryHuman('Examiner'),knowledge:[],career:{smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.shop=20;
 const o=author(s,{targets:{certify:target('certify',{item,dc:10,cost:2,certification:{profession:'smith',skill:'forging',minimumMastery:60,challenge:80}}),sellMasterwork:target('sell',{item,vendor:'shop',quantity:1,price:5}),buyMasterwork:target('buy',{item,vendor:'shop',quantity:1,price:5})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));return {s:o.state,item};
}
test('independent examination of a real masterwork grants career reputation and recognition once without transferring the item',()=>{
 let {s,item}=distinctionFixture();assert.equal(view(s,'a','player').career[0].title,'Smith');reject(s,'certify','certify','certification-access');
 const examiner=(state,intent,target)=>act(state,intent,target,'b','examiner');
 assert.equal(examiner(s,'certify','certify').result.reason,'certification-access');
 s=step(s,'sell','sellMasterwork');const bought=examiner(s,'buy','buyMasterwork');assert.equal(bought.result.success,true);s=bought.state;
 const unskilled=structuredClone(s);unskilled.actors.b.career.smith.mastery.forging=59;assert.equal(examiner(unskilled,'certify','certify').result.reason,'professional-capability');
 const q=req(s,'certify','certify','b'),r=resolve(s,q,'examiner');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.equal(r.state.goods.stocks.b[item],1);assert.equal(r.state.actors.a.career.smith.reputation,25);assert.equal(r.state.actors.b.career.smith.reputation,0);assert.equal(r.state.actors.b.career.smith.mastery.forging,71);assert.equal(r.state.actors.b.mana,s.actors.b.mana-2);
 assert.equal(view(r.state,'a','player').career[0].title,'Recognised master');assert.equal(view(r.state,'a','player').career[0].distinctions[0].item,item);assert.equal(view(r.state,'b','examiner').inventory.find(i=>i.item===item).distinction.title,'Spatial Masterwork');
 assert.deepEqual(resolve(r.state,q,'examiner').result,r.result);assert.equal(examiner(r.state,'certify','certify').result.reason,'already-distinguished');
 const bad=structuredClone(r.state);bad.goods.distinctions[item].assessor='a';assert.throws(()=>validate(bad),/invalid artisan distinction/);
});
test('poor independent examination spends the examiner action but awards no reputation, mastery or distinction',()=>{
 let {s,item}=distinctionFixture();s=step(s,'sell','sellMasterwork');s=act(s,'buy','buyMasterwork','b','examiner').state;
 s.actors.b.attribute=10;s.actors.b.proficiency=0;s.targets.certify.goods.dc=15;
 let failed;for(let seed=1;seed<=50&&!failed;seed++){const x=structuredClone(s);x.rng=seed;const r=act(x,'certify','certify','b','examiner');if(r.result.status==='committed'&&!r.result.success&&r.result.dc-r.result.total>5)failed=r;}
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.goods.distinctions,undefined);assert.equal(failed.state.actors.a.career.smith.reputation,0);assert.equal(failed.state.actors.b.career.smith.mastery.forging,70);assert.equal(failed.state.actors.b.mana,s.actors.b.mana-2);assert.equal(failed.state.goods.stocks.b[item],1);
});

test('prestigious designs and professional work require independent earned recognition, not just high mastery',()=>{
 let {s,item}=distinctionFixture();
 const recognition={distinctions:1,reputation:25,mastery:{forging:90}};
 const o=author(s,{recipes:{prestige:{inputs:{riftMetal:2,channel:1},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging','metallurgy'],challenge:90,properties:{hardness:['riftMetal'],spatial:['riftMetal','channel']},recognition}}},targets:{prestige:target('craft',{recipe:'prestige',dc:10}),prestigeWork:{location:'yard',progress:0,profession:{kind:'work',profession:'smith',minimumCP:0,cost:1,seconds:5,dc:1,cp:1,uses:1,requiresSkills:['forging'],requiresQualifications:[],wage:1,fee:0,employer:'shop',reputation:1,recognition}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s=step(s,'gather','metal');s=step(s,'gather','channel');
 reject(s,'craft','prestige','professional-recognition');reject(s,'work','prestigeWork','professional-recognition');
 s=step(s,'sell','sellMasterwork');s=act(s,'buy','buyMasterwork','b','examiner').state;s=act(s,'certify','certify','b','examiner').state;validate(s);
 const r=act(s,'craft','prestige');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);assert.equal(r.result.inventory.creation.design,'prestige');
 const w=act(r.state,'work','prestigeWork');assert.equal(w.result.success,true);validate(w.state);assert.equal(w.result.occupation.coinDelta,1);
 const bad=structuredClone(s);bad.goods.recipes.prestige.creation.recognition.distinctions=0;assert.throws(()=>validate(bad),/invalid creation recognition/);
});

test('local rift industry uses site knowledge, reusable tools, finite stock and real environmental protection without native traversal proof',async()=>{
 const {candidateDimensionalLaw,withIntermediateDimensional}=await import('./dimensional.mjs');
 const {mortalBody}=await import('./species.mjs');
 let s=setup();
 const entity=(kind,name)=>({kind,name,summary:'A surveyed resource site.',links:[]});
 const fact=id=>({entityId:id,text:'Surveyed '+id,kind:'fact',discovery:'narrative'});
 const material={name:'Pressure quartz',kind:'material',material:{grade:4,rarity:'uncommon',purity:80,condition:100,origin:'Test higher-realm deposit',form:'crystal',unit:'piece',properties:{hardness:35},traits:[]}};
 const local=target('gather',{item:'pressure-quartz',vendor:'deposit',quantity:2,price:0,rift:'passage',riftAccess:'local',requiresKnowledge:['fact-local-anchor'],tools:{hammer:1}});
 local.physical={requires:['grip'],onSuccess:{damage:20,damageKind:'environment'}};
 const expedition=target('gather',{item:'pressure-quartz',vendor:'deposit',quantity:2,price:0,rift:'passage',requiresKnowledge:['fact-local-anchor']});
 const inputs={entities:{deposit:entity('site','Pressure quartz deposit'),passage:entity('rift','Seasonal passage'),'local-anchor':entity('object','Local landmark'),'distant-anchor':entity('object','Distant landmark')},facts:{'fact-passage':fact('passage'),'fact-local-anchor':fact('local-anchor'),'fact-distant-anchor':fact('distant-anchor')},dimensionalLaws:{da:withIntermediateDimensional(candidateDimensionalLaw())},dimensionalAnchors:{'local-anchor':{law:'da',location:'yard',fact:'fact-local-anchor'},'distant-anchor':{law:'da',location:'elsewhere',fact:'fact-distant-anchor'}},dimensionalRifts:{passage:{law:'da',from:'distant-anchor',to:'local-anchor',fact:'fact-passage',opensAt:0,closesAt:1,requires:['walk'],mana:5}},items:{'pressure-quartz':material},stocks:{deposit:{'pressure-quartz':4}},targets:{localQuartz:local,expeditionQuartz:expedition,sellQuartz:target('sell',{item:'pressure-quartz',vendor:'shop',quantity:2,price:8})}};
 const invalid=structuredClone(inputs);invalid.targets.localQuartz.goods.requiresKnowledge=['fact-passage'];assert.equal(author(s,invalid).result.status,'rejected');
 const invalidTools=structuredClone(inputs);invalidTools.targets.localQuartz.goods.tools={ore:1};assert.equal(author(s,invalidTools).result.status,'rejected');
 const built=author(s,inputs);assert.equal(built.result.status,'committed',JSON.stringify(built.result));s=built.state;
 reject(s,'gather','localQuartz','goods-knowledge');
 const q={requestId:'learn-local-site',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-local-anchor','fact-passage']}};
 const learned=resolve(s,q,'gm');assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));s=learned.state;
 reject(s,'gather','localQuartz','materials-or-tools');reject(s,'gather','expeditionQuartz','rift-resource-access');
 s=step(s,'buy','hammer');assert.ok(s.time>=s.dimensionalRifts.passage.closesAt);
 const dwarf=structuredClone(s);dwarf.actors.a.living=mortalBody('Worker','dwarf');validate(dwarf);
 const gather=req(s,'gather','localQuartz'),out=resolve(s,gather,'player'),adapted=resolve(dwarf,gather,'player');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);
 assert.equal(adapted.result.status,'committed',JSON.stringify(adapted.result));assert.equal(adapted.result.success,true);
 assert.equal(s.actors.a.living.health.hp-out.state.actors.a.living.health.hp,20);
 assert.ok(dwarf.actors.a.living.health.hp-adapted.state.actors.a.living.health.hp<20);
 assert.equal(out.result.inventory.coinDelta,0);assert.equal(adapted.result.inventory.coinDelta,0);
 s=out.state;assert.equal(s.goods.stocks.deposit['pressure-quartz'],2);assert.equal(s.goods.stocks.a['pressure-quartz'],2);assert.equal(s.goods.stocks.a.hammer,1);assert.equal(s.dimensional?.a,undefined);
 assert.deepEqual(resolve(s,gather,'player').result,out.result);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 s=step(s,'sell','sellQuartz');assert.equal(s.economy.balances.a,15);assert.equal(s.goods.stocks.shop['pressure-quartz'],2);assert.equal(s.goods.stocks.a['pressure-quartz'],undefined);
 s=step(s,'gather','localQuartz');assert.equal(s.goods.stocks.deposit['pressure-quartz'],undefined);reject(s,'gather','localQuartz','stock');validate(s);
});


test('contextual disarm removes actual equipped readiness without transferring the unique crafted weapon',async()=>{
 const {inspectComposition}=await import('./gameplay.mjs');
 let {s,blade}=equipmentFixture(true);s=step(s,'equip','readyBlade');
 s.actors.b.attribute=200;s.actors.b.combatCoordinates={location:'yard',x:1,y:0};s.actors.a.combatCoordinates={location:'yard',x:0,y:0};
 Object.assign(s.actors.b.living.health,{stamina:30,maxStamina:100});
 s.world.entities['known-fighter']={kind:'person',name:'Fighter',summary:'A recognised fighter',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.world.facts['fact-known-fighter']={entityId:'known-fighter',text:'Recognised fighter',kind:'fact',discovery:'narrative',revision:s.revision};s.actors.b.knowledge.push('fact-known-fighter');
 const p=inspectComposition({text:JSON.stringify(s)},s.campaignId,'defender','b',{control:{mode:'disarm',opponent:'a'}});assert.ok(p.ready,JSON.stringify(p));
 const q={...req(s,'attempt',p.targetId,'b'),inputs:p.inputs},out=resolve(s,q,'defender');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);
 assert.equal(out.result.combat.disarmed,blade);assert.equal(s.goods.stocks.a[blade],1);assert.equal(s.goods.stocks.b[blade],undefined);assert.equal(s.goods.equipment.a,undefined);assert.equal(out.result.staminaDelta,-5);
 reject(s,'attempt','strike','equipment-capability');assert.deepEqual(resolve(s,q,'defender'),{state:s,result:out.result});
 s=step(s,'equip','readyBlade');assert.equal(s.goods.equipment.a.weapon,blade);
});


for(const powered of [false,true])test('earlier independent disarm interrupts a real forged '+(powered?'powered':'ordinary')+' weapon preparation without contact wear or transfer',()=>{
 let {s,blade}=equipmentFixture();s=step(s,'equip','readyBlade');
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s.actors.a.attribute=50;s.actors.b.attribute=200;s.actors.b.controller='world';
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 Object.assign(s.actors.b.living.health,{stamina:30,maxStamina:100});
 s.world.entities['known-fighter']={kind:'person',name:'Fighter',summary:'A recognised fighter',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.world.facts['fact-known-fighter']={entityId:'known-fighter',text:'Recognised fighter',kind:'fact',discovery:'narrative',revision:s.revision};s.actors.b.knowledge.push('fact-known-fighter');
 if(powered){
  const learned=author(s,{facts:{'fact-resonant-edge':{entityId:'deposit',text:'The resonant edge can be activated by mana.',kind:'fact',discovery:'narrative'}}});assert.equal(learned.result.status,'committed');s=learned.state;
  s.goods.recipes.design.creation.equipment.activation={name:'Resonant Edge',fact:'fact-resonant-edge',mana:7,property:'spatial',divisor:10,maximum:20,cooldown:30};
  s.actors.a.knowledge.push('fact-resonant-edge');s.targets.strike.combat.weaponPower=true;
 }
 s.targets.strike.combat.repeatable=true;s.targets.strike.context.seconds=8;
 s.targets.disarm={location:'yard',progress:0,context:{actorId:'b',description:'Disarm the attacker',cost:1,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'disarm',opponent:'a',requires:['grip','movement'],repeatable:true}};
 s.actors.b.agency={personality:{ambition:80,diligence:60,caution:60,compassion:20,sociability:20},relationships:{},goals:[{id:'disarm',intent:'attempt',targetId:'disarm',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 validate(s);
 const request=req(s,'attempt','strike'),out=resolveEncounter(s,request,'player'),after=out.state;
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(after);
 assert.equal(out.result.combat.exchange?.reaction.disarmed,blade,JSON.stringify(out.result));
 assert.equal(out.result.combat.interrupted,'equipment-capability');assert.equal(out.result.combat.damage,0);
 assert.equal(after.time,s.time+5);assert.equal(after.actors.a.mana,s.actors.a.mana-(powered?10:3));
 assert.equal(after.actors.b.living.health.stamina,25);
 assert.equal(after.goods.stocks.a[blade],1);assert.equal(after.goods.stocks.b[blade],undefined);assert.equal(after.goods.equipment.a,undefined);
 assert.equal(after.goods.activationUntil?.[blade],s.goods.activationUntil?.[blade]);
 assert.ok(!out.result.combat.execution.expenditure.some(x=>x.resource==='equipment-integrity'));
 assert.equal(after.goods.wear?.[blade],s.goods.wear?.[blade]);assert.equal(after.actors.b.living.health.hp,s.actors.b.living.health.hp);
 assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 assert.deepEqual(decode(JSON.stringify(after),after.campaignId),after);
 const tooFar=structuredClone(s);tooFar.actors.b.combatCoordinates.x=3;tooFar.targets.strike.combat.reach=4;
 const full=resolveEncounter(tooFar,req(tooFar,'attempt','strike'),'player');assert.equal(full.result.status,'committed');validate(full.state);
 assert.equal(full.result.combat.exchange,undefined);assert.equal(full.state.goods.wear[blade],1);assert.equal(full.state.goods.equipment.a.weapon,blade);
 if(powered)assert.equal(full.state.goods.activationUntil[blade],full.state.time+30);
 // Already observed ordinary reciprocal contact can finish at the same
 // instant; actual weapon contact pays wear/activation exactly once.
 let tie=structuredClone(s);tie.targets.probe={location:'yard',progress:0,context:{...tie.targets.strike.context,seconds:1},combat:{kind:'strike',opponent:'b',damage:1,damageKind:'kinetic',repeatable:true}};
 const observed=act(tie,'attempt','probe');assert.equal(observed.result.status,'committed');tie=observed.state;
 tie.targets.reply={location:'yard',progress:0,context:{...tie.targets.strike.context,actorId:'b',cost:1},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
 tie.actors.b.agency.goals=[{id:'reply',intent:'attempt',targetId:'reply',motive:'survival',priority:100,repeat:true,done:false}];delete tie.targets.disarm;
 const joint=resolveEncounter(tie,req(tie,'attempt','strike'),'player');assert.equal(joint.result.status,'committed',JSON.stringify(joint.result));validate(joint.state);
 assert.equal(joint.result.combat.exchange?.simultaneous,true);assert.equal(joint.state.time,tie.time+8);assert.equal(joint.state.goods.wear[blade],1);
 assert.equal(joint.state.actors.a.mana,tie.actors.a.mana-(powered?10:3));
 if(powered)assert.equal(joint.state.goods.activationUntil[blade],joint.state.time+30);
});


test('natural equipped weapon intent uses real crafted properties through the persistent gameplay host without authored attacks',async()=>{
 const {inspectComposition,executeGameplay}=await import('./gameplay.mjs');
 let {s,blade}=equipmentFixture(true);s=step(s,'equip','readyBlade');
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 Object.assign(s.actors.a.living.health,{stamina:40,maxStamina:100});
 s.actors.a.attribute=100;s.actors.b.attribute=14;
 s.world.entities['local-opponent']={kind:'person',name:'Defender',summary:'A recognised opponent',links:[{kind:'actor',id:'b'}],revision:s.revision};
 s.world.facts['fact-local-opponent']={entityId:'local-opponent',text:'The opponent is recognised.',kind:'fact',discovery:'narrative',revision:s.revision};s.actors.a.knowledge.push('fact-local-opponent');
 delete s.targets.strike;
 let state=s,revision=0,writes=0;
 const provider={read:async()=>({revision:String(revision),text:JSON.stringify(state)}),replace:async(r,b,a)=>{assert.equal(r,String(revision));assert.equal(b,JSON.stringify(state));state=decode(a,state.campaignId);revision++;writes++;}};
 const composition={weapon:{opponent:'b',tempo:'committed'}},inspect=(n,x=composition)=>inspectComposition({text:JSON.stringify(n)},n.campaignId,'player','a',x);
 const plan=inspect(s);assert.ok(plan.ready,JSON.stringify(plan));assert.equal(plan.seconds,5);
 assert.ok(plan.expenditure.some(x=>x.resource==='equipment-integrity'&&x.owner===blade));
 const stowed=structuredClone(s);delete stowed.goods.equipment.a;assert.equal(inspect(stowed).reason,'equipment-capability');
 assert.equal(inspect(s,{weapon:{opponent:'b',tempo:'committed',powered:true}}).reason,'equipment-technique');
 assert.equal(inspect(s,{weapon:{opponent:'b',tempo:'committed',damage:999}}).ready,false);
 const request={...req(s,'attempt',plan.targetId),inputs:plan.inputs};
 const out=await executeGameplay(provider,request,'player',{worldTurns:0});
 assert.equal(out.status,'committed');assert.equal(out.success,true);
 assert.equal(state.goods.wear[blade],1);assert.equal(state.goods.stocks.a[blade],1);assert.equal(state.actors.a.living.health.stamina,35);
 assert.ok(state.actors.b.living.health.hp<s.actors.b.living.health.hp);
 assert.deepEqual(await executeGameplay(provider,request,'player',{worldTurns:0}),out);assert.equal(writes,1);
});


test('independent workshop demand acquires compatible frontier material and retains its protected reserve',()=>{
 let s=creationFixture(70);const r=s.goods.recipes.design;
 r.creation.alternatives={channel:{minimumGrade:4,properties:{spatial:90}}};
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},livelihood:{coinReserve:0,stock:{riftMetal:1,sword:1},opportunities:{metal:'notice',createSword:'notice'}}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:2,hammer:1};delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.hammer;
 const initial=s.goods.stocks.deposit.riftMetal;validate(s);
 const take=n=>{n.time=Math.max(n.time,n.actors.b.agency.routine.nextAt);const request=nextNpcTurn(n,'world');assert.ok(request);const o=resolve(n,request,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);validate(o.state);return o;};
 let acquired=take(s);assert.equal(acquired.result.npcAction.targetId,'metal');assert.equal(acquired.state.goods.stocks.b.riftMetal,4);assert.equal(acquired.state.goods.stocks.deposit.riftMetal??0,initial-2);
 const forged=take(acquired.state);assert.equal(forged.result.npcAction.targetId,'createSword');
 const c=forged.result.inventory.creation;assert.deepEqual(c.selection,{channel:'riftMetal'});assert.deepEqual(c.components,{riftMetal:3});assert.equal(forged.state.goods.stocks.b.riftMetal,1);assert.equal(forged.state.goods.stocks.b[c.item],1);assert.equal(forged.state.goods.stocks.b.hammer,1);
 assert.ok(forged.state.actors.b.career.smith.mastery.forging>s.actors.b.career.smith.mastery.forging);assert.equal(forged.state.goods.stocks.a.channel,1);
 forged.state.time=forged.state.actors.b.agency.routine.nextAt;assert.equal(nextNpcTurn(forged.state,'world'),null);validate(forged.state);
 assert.deepEqual(decode(JSON.stringify(forged.state),forged.state.campaignId),forged.state);
});


test('research and alchemical creation produce a portable medicine with actual material potency and conserved commercial ownership',()=>{
 let s=prepared(true);
 const material=(name,purity,medicine)=>({name,kind:'material',material:{grade:3,rarity:'uncommon',purity,condition:100,origin:'Frontier herb garden',form:'herb',unit:'piece',properties:{medicine},traits:[]}});
 const register=inputs=>{const out=author(s,inputs);assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);};
 register({entities:{garden:{kind:'site',name:'Frontier garden',summary:'A finite medicinal herb supply.',links:[]}},facts:{'fact-herb-potency':{entityId:'garden',text:'The herb contains restorative essence.',kind:'fact',discovery:'resolved'},'fact-draught-insight':{entityId:'garden',text:'The preparation preserves restorative essence.',kind:'fact',discovery:'resolved'}},professions:{alchemy:{skills:['preparation'],qualifications:[],levels:[{cp:0,title:'Alchemist'}]}},items:{herb:{...material('Frontier herb',80,100),appraisal:{'property-medicine':'fact-herb-potency'}},draught:{name:'Frontier restorative',kind:'medicine'}},stocks:{garden:{herb:4}},recipes:{draught:{inputs:{herb:2},outputs:{draught:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'alchemy',skills:['preparation'],challenge:50,knowledge:['fact-herb-potency'],insight:'fact-draught-insight',properties:{medicine:['herb']},medicine:{property:'medicine',divisor:2,maximum:40,seconds:30}}}},targets:{gatherHerb:target('gather',{item:'herb',vendor:'garden',quantity:2,price:0}),assayHerb:target('appraise',{item:'herb',dc:8,appraisal:{profession:'alchemy',skill:'preparation',minimumMastery:20,challenge:50,fact:'fact-herb-potency',tool:'hammer'}}),makeDraught:target('craft',{recipe:'draught',dc:10})}});
 s.actors.a.career={alchemy:{cp:0,skills:['preparation'],qualifications:[],reputation:0,mastery:{preparation:40}}};
 s=step(s,'gather','gatherHerb');assert.equal(view(s,'a','player').inventory.find(x=>x.item==='herb').material.properties.medicine,undefined);
 reject(s,'craft','makeDraught','professional-capability');
 s=step(s,'appraise','assayHerb');assert.ok(s.actors.a.knowledge.includes('fact-herb-potency'));
 assert.equal(s.goods.stocks.a.herb,2);const created=act(s,'craft','makeDraught');assert.equal(created.result.success,true,JSON.stringify(created.result));s=created.state;validate(s);
 const c=created.result.inventory.creation,item=c.item,use='use-'+item,hp=Math.floor(c.properties.medicine/2);
 assert.deepEqual(c.components,{herb:2});assert.equal(s.goods.stocks.a.herb,undefined);assert.equal(s.goods.stocks.a[item],1);assert.ok(s.actors.a.knowledge.includes('fact-draught-insight'));
 assert.equal(s.targets[use].healthCare.hp,hp);assert.ok(hp>0&&hp<=40);
 // The earned formulation can be adapted to an independently available
 // botanical material, not an arbitrary healing amount or new effect.
 {
  let b=structuredClone(s);
  const source=author(b,{entities:{localGarden:{kind:'site',name:'Local medicinal garden',summary:'Finite alternative restorative plants',links:[]}},items:{localHerb:material('Local restorative herb',90,120)},stocks:{localGarden:{localHerb:2}},targets:{localHerb:target('gather',{item:'localHerb',vendor:'localGarden',quantity:2,price:0})}});
  assert.equal(source.result.status,'committed',JSON.stringify(source.result));b=step(source.state,'gather','localHerb');
  const design={workshop:'makeDraught',name:'Local restorative formulation',substitutions:[{slot:'herb',requirements:{unit:'piece',form:'herb',properties:{medicine:100}}}]};
  const inspect=(state,spec=design)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',spec);
  const hidden=structuredClone(b);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(k=>k!=='fact-draught-insight');assert.equal(inspect(hidden).ready,false);
  const before=JSON.stringify(b),plan=inspect(b);assert.equal(plan.ready,true,JSON.stringify(plan));assert.equal(JSON.stringify(b),before);
  assert.deepEqual(plan.inputs.materials,{herb:'localHerb'});
  const request={...req(b,'craft',plan.targetId),inputs:plan.inputs},made=resolve(b,request,'player');
  assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.equal(made.result.success,true,JSON.stringify(made.result));validate(made.state);
  const x=made.result.inventory.creation,formula=made.state.goods.recipes[plan.designId].creation;
  assert.deepEqual(x.components,{localHerb:2});assert.equal(made.state.goods.stocks.a.localHerb,undefined);
  assert.deepEqual(formula.medicine,b.goods.recipes.draught.creation.medicine);assert.ok(formula.knowledge.includes('fact-draught-insight'));assert.equal(formula.insight,undefined);
  assert.deepEqual(made.state.goods.recipes.draught,b.goods.recipes.draught);assert.deepEqual(resolve(made.state,request,'player'),made);
  const dose=made.state.targets['use-'+x.item].healthCare.hp;assert.equal(dose,Math.min(40,Math.floor(x.properties.medicine/2)));
  const patient=structuredClone(made.state);patient.actors.a.living.health.hp=20;patient.actors.a.location='field';
  const treatment=req(patient,'treat','use-'+x.item),healed=resolve(patient,treatment,'player');
  assert.equal(healed.result.status,'committed',JSON.stringify(healed.result));assert.equal(healed.result.health.hpDelta,dose);
  assert.equal(healed.state.goods.stocks.a[x.item],undefined);validate(healed.state);assert.deepEqual(resolve(healed.state,treatment,'player'),healed);
 }

 const forged=structuredClone(s);forged.goods.items[item].creationRecord.properties.medicine++;assert.throws(()=>validate(forged),/invalid crafted item provenance|invalid portable medicine action/);
 register({targets:{sellDraught:target('sell',{item:'draught',vendor:'shop',quantity:1,price:3,medicineSupply:{design:'draught',minimumPotency:hp}}),buyDraught:target('buy',{item:'draught',vendor:'shop',quantity:1,price:4,medicineSupply:{design:'draught',minimumPotency:hp}})}});
 const before=s.economy.balances.a;
 const sellOffer=inspectLocalGameplay({text:JSON.stringify(s)},s.campaignId,'player','a').options.find(x=>x.targetId==='sellDraught');
 assert.equal(sellOffer.lot.item,item);assert.equal(sellOffer.lot.medicine.hp,hp);
 s=step(s,'sell','sellDraught');assert.equal(s.goods.stocks.shop[item],1);assert.equal(s.goods.stocks.a[item],undefined);reject(s,'treat',use,'medicine-stock');
 const snapshot=JSON.stringify(s),offer=inspectLocalGameplay({text:snapshot},s.campaignId,'player','a').options.find(x=>x.targetId==='buyDraught');
 assert.equal(offer.lot.item,item);assert.deepEqual(offer.lot.medicine,{hp,seconds:30});assert.equal(offer.price,4);assert.equal(JSON.stringify(s),snapshot);
 // An independent buyer maintains a real reserve, paying the same offer.
 const npc=structuredClone(s);npc.actors.b={...structuredClone(npc.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:30,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},livelihood:{coinReserve:1,stock:{draught:1},opportunities:{buyDraught:'notice'}}}};
 npc.goods.stocks.b={};npc.economy.balances.b=5;validate(npc);
 const unaware=structuredClone(npc);unaware.actors.b.knowledge=[];assert.equal(nextNpcTurn(unaware,'world'),null);
 const poor=structuredClone(npc);poor.economy.balances.b=4;assert.equal(nextNpcTurn(poor,'world'),null);
 const turn=nextNpcTurn(npc,'world');assert.ok(turn);const purchased=resolve(npc,turn,'world');assert.equal(purchased.result.success,true,JSON.stringify(purchased.result));assert.equal(purchased.result.npcAction.targetId,'buyDraught');assert.deepEqual(purchased.result.inventory.items,{[item]:1});assert.equal(purchased.state.goods.stocks.shop[item],undefined);assert.equal(purchased.state.goods.stocks.b[item],1);assert.equal(purchased.state.economy.balances.b,1);
 assert.deepEqual(resolve(purchased.state,turn,'world'),purchased);purchased.state.time=purchased.state.actors.b.agency.routine.nextAt;assert.equal(nextNpcTurn(purchased.state,'world'),null);validate(purchased.state);
 s=step(s,'buy','buyDraught');assert.equal(s.goods.stocks.shop[item],undefined);assert.equal(s.economy.balances.a,before-1);
 s.actors.a.living.health.hp=20;s.actors.a.location='field';
 const request=req(s,'treat',use),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(out.state);
 assert.equal(out.result.health.hpDelta,hp);assert.equal(out.state.actors.a.living.health.hp,20+hp);assert.equal(out.state.goods.stocks.a[item],undefined);assert.equal(out.state.targets[use].healthCare.uses,0);
 assert.deepEqual(resolve(out.state,request,'player'),out);assert.deepEqual(decode(JSON.stringify(out.state),out.state.campaignId),out.state);
});

test('a property-only design refines and uses a newly discovered lot without an exemplar and preserves measured provenance',()=>{
 let s=processFixture();
 const r=author(s,{recipes:{openRefine:{inputs:{feedstock:100},outputs:{refined:100},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:80,process:{purity:99,recovery:100},alternatives:{feedstock:{unit:'gram',form:'ore',minimumGrade:5,minimumPurity:60,traits:['spatial-resonance']}}}},openBlade:{inputs:{core:20},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:80,properties:{hardness:['core'],spatial:['core']},alternatives:{core:{unit:'gram',form:'ingot',minimumCondition:90,properties:{hardness:100,spatial:80}}}}}},targets:{openRefine:target('craft',{recipe:'openRefine',dc:10}),openBlade:target('craft',{recipe:'openBlade',dc:10})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);
 assert.equal(s.goods.items.feedstock,undefined);assert.equal(s.goods.items.core,undefined);
 reject(s,'craft','openRefine','material-selection');
 const q1={...req(s,'craft','openRefine'),inputs:{materials:{feedstock:'raw'}}},made=resolve(s,q1,'player');
 assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;validate(s);
 const x=made.result.inventory.creation,key=x.item,material=s.goods.items[key].material;
 assert.equal(s.goods.stocks.a.raw,undefined);assert.ok(x.quantity*material.purity<=7300);assert.equal(material.origin,'Rift seam');assert.deepEqual(x.components,{raw:100});assert.deepEqual(x.selection,{feedstock:'raw'});
 assert.deepEqual(resolve(s,q1,'player').result,made.result);
 const bad=resolve(s,{...req(s,'craft','openBlade'),inputs:{materials:{core:'riftMetal'}}},'player');assert.equal(bad.result.reason,'material-selection');
 const q2={...req(s,'craft','openBlade'),inputs:{materials:{core:key}}},forged=resolve(s,q2,'player');assert.equal(forged.result.success,true,JSON.stringify(forged.result));validate(forged.state);
 assert.equal(forged.state.goods.stocks.a[key],x.quantity-20);assert.deepEqual(forged.result.inventory.creation.components,{[key]:20});
 assert.deepEqual(resolve(forged.state,q2,'player').result,forged.result);
 const invalid=structuredClone(s);delete invalid.goods.recipes.openBlade.creation.alternatives.core.properties.spatial;assert.throws(()=>validate(invalid),/invalid creation property sources/);
});
test('independent artisan can select an actual compatible lot for an exemplar-free design',()=>{
 let s=creationFixture(70),design=s.goods.recipes.design;
 design.inputs={riftMetal:2,conductor:1};design.creation.properties.spatial=['riftMetal','conductor'];design.creation.alternatives={conductor:{unit:'gram',properties:{spatial:90}}};
 // Authored unit belongs to the actual materials, never to a dummy ingredient.
 s.goods.items.riftMetal.material.unit='gram';s.goods.items.channel.material.unit='gram';
 s=step(s,'gather','metal');
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:4,hammer:1};delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.hammer;
 s.targets.createSword.opportunity={intent:'craft',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};validate(s);
 const q=nextNpcTurn(s,'world');assert.ok(q);const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(r.result.inventory.creation.selection,{conductor:'riftMetal'});assert.deepEqual(r.result.inventory.creation.components,{riftMetal:3});assert.equal(r.state.goods.stocks.b.riftMetal,1);
});

test('independent artisan preserves specialised material for the restrictive slot',()=>{
 let s=creationFixture(70),design=s.goods.recipes.design;
 design.inputs={general:1,pure:1};
 design.creation.properties={spatial:['general','pure']};
 design.creation.alternatives={general:{unit:'gram',properties:{spatial:90}},pure:{unit:'gram',minimumPurity:100,properties:{spatial:90}}};
 s.goods.items.riftMetal.material.unit='gram';s.goods.items.channel.material.unit='gram';
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:1,channel:1,hammer:1};
 delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.channel;delete s.goods.stocks.a.hammer;
 s.targets.createSword.opportunity={intent:'craft',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};
 validate(s);
 const q=nextNpcTurn(s,'world');assert.ok(q);
 const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(r.result.inventory.creation.selection,{general:'riftMetal',pure:'channel'});
 assert.deepEqual(r.result.inventory.creation.components,{riftMetal:1,channel:1});
 assert.equal(r.state.goods.stocks.b.riftMetal,undefined);assert.equal(r.state.goods.stocks.b.channel,undefined);
 assert.equal(r.state.goods.stocks.b.hammer,1);
 assert.deepEqual(resolve(r.state,q,'world').result,r.result);
});

test('independent artisan backtracks overlapping whole-lot allocations without consuming retained tools or hidden materials',()=>{
 let s=creationFixture(70),design=s.goods.recipes.design;
 design.inputs={general:1,fineA:1,fineB:1};
 design.creation.properties={spatial:['general','fineA','fineB']};
 design.creation.alternatives={general:{unit:'gram',traits:['frame'],properties:{spatial:90}},fineA:{unit:'gram',traits:['precision'],properties:{spatial:90}},fineB:{unit:'gram',traits:['precision'],properties:{spatial:90}}};
 s.goods.items.riftMetal.material.unit='gram';s.goods.items.riftMetal.material.traits=['frame'];
 s.goods.items.channel.material.unit='gram';s.goods.items.channel.material.traits=['frame','precision'];
 s.goods.items.zPrecision={...structuredClone(s.goods.items.channel),name:'Precision alloy'};
 s.goods.items.zPrecision.material.traits=['precision'];
 s.actors.b={...structuredClone(s.actors.a),controller:'world',knowledge:['notice'],agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 s.economy.balances.b=0;s.goods.stocks.b={riftMetal:1,channel:1,zPrecision:1,hammer:1};
 delete s.goods.stocks.a.riftMetal;delete s.goods.stocks.a.channel;delete s.goods.stocks.a.hammer;
 s.targets.createSword.opportunity={intent:'craft',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};
 validate(s);
 const impossible=structuredClone(s);delete impossible.goods.stocks.b.riftMetal;
 assert.equal(nextNpcTurn(impossible,'world'),null);
 const before=JSON.stringify(s),q=nextNpcTurn(s,'world');assert.ok(q);assert.equal(JSON.stringify(s),before);
 const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(r.result.inventory.creation.selection,{general:'riftMetal',fineA:'channel',fineB:'zPrecision'});
 assert.deepEqual(r.result.inventory.creation.components,{riftMetal:1,channel:1,zPrecision:1});
 for(const id of ['riftMetal','channel','zPrecision'])assert.equal(r.state.goods.stocks.b[id],undefined);
 assert.equal(r.state.goods.stocks.b.hammer,1);
 assert.deepEqual(resolve(r.state,q,'world'),r);
});

test('material classification and sealed appraisal govern an open design without disclosing compatibility prematurely',()=>{
 let s=appraisalFixture();
 const definitions=author(s,{facts:{'fact-metal-class':{entityId:'deposit',text:'The sample is a metallic mineral.',kind:'fact',discovery:'resolved'}},recipes:{classified:{inputs:{core:2},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:50,properties:{spatial:['core']},alternatives:{core:{unit:'gram',category:'metallic-mineral',properties:{spatial:100}}}}}},targets:{classified:target('craft',{recipe:'classified',dc:10})}});
 assert.equal(definitions.result.status,'committed',JSON.stringify(definitions.result));s=definitions.state;
 s.goods.items.riftMetal.material.category='metallic-mineral';s.goods.items.riftMetal.material.unit='gram';
 s.goods.items.riftMetal.appraisal.category='fact-metal-class';
 const assay=author(s,{targets:{classify:target('appraise',{item:'riftMetal',dc:10,appraisal:{profession:'smith',skill:'metallurgy',minimumMastery:30,challenge:50,fact:'fact-metal-class'}})}});
 assert.equal(assay.result.status,'committed',JSON.stringify(assay.result));s=assay.state;validate(s);
 const sample=n=>view(n,'a','player').inventory.find(x=>x.item==='riftMetal').material;
 assert.equal(sample(s).category,undefined);
 const craft=n=>({...req(n,'craft','classified'),inputs:{materials:{core:'riftMetal'}}});
 assert.equal(resolve(s,craft(s),'player').result.reason,'material-unappraised');
 // Exemplar-based substitutions must not expose the same sealed fields
 // through a successful compatibility check or an incompatibility error.
 const exemplar={name:'Known metal exemplar',kind:'material',material:{...s.goods.items.riftMetal.material,origin:'Reference sample'}};
 const ref=author(s,{items:{example:exemplar},recipes:{referenceDesign:{inputs:{example:2},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:50,properties:{spatial:['example']},alternatives:{example:{category:'metallic-mineral',properties:{spatial:100}}}}}},targets:{referenceForge:target('craft',{recipe:'referenceDesign',dc:10})}});
 assert.equal(ref.result.status,'committed',JSON.stringify(ref.result));s=ref.state;
 const substitute=n=>({...req(n,'craft','referenceForge'),inputs:{materials:{example:'riftMetal'}}});
 const blocked=resolve(s,substitute(s),'player');assert.equal(blocked.result.reason,'material-unappraised');assert.equal(blocked.state,s);
 const wrong=structuredClone(s);wrong.goods.items.riftMetal.material.category='organic';validate(wrong);
 assert.equal(resolve(wrong,substitute(wrong),'player').result.reason,'material-unappraised');
 assert.equal(resolve(wrong,craft(wrong),'player').result.reason,'material-unappraised');
 for(const targetId of ['assay','traceOrigin','classify']){const r=act(s,'appraise',targetId);assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);}
 assert.equal(sample(s).category,'metallic-mineral');
 const alternative=resolve(s,substitute(s),'player');assert.equal(alternative.result.status,'committed',JSON.stringify(alternative.result));assert.equal(alternative.result.success,true);assert.deepEqual(alternative.result.inventory.creation.components,{riftMetal:2});validate(alternative.state);assert.deepEqual(resolve(alternative.state,substitute(s),'player'),alternative);
 const incompatible=structuredClone(s);incompatible.goods.items.riftMetal.material.category='organic';assert.equal(resolve(incompatible,craft(incompatible),'player').result.reason,'material-selection');assert.equal(resolve(incompatible,substitute(incompatible),'player').result.reason,'material-selection');
 const q=craft(s),r=resolve(s,q,'player');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.deepEqual(r.result.inventory.creation.components,{riftMetal:2});assert.equal(r.state.goods.stocks.a.riftMetal,undefined);assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 const bad=structuredClone(r.state);bad.goods.items[r.result.inventory.creation.item].creationRecord.grade++;assert.throws(()=>validate(bad),/crafted item provenance/);
});

test('workshop inspection exposes known local designs and appraised stock, then commits the chosen creation once through gameplay',async()=>{
 let s=creationFixture(70,true);
 const design=structuredClone(s.goods.recipes.design);
 s.goods.items.riftMetal.material.unit='gram';s.goods.items.channel.material.unit='gram';
 design.inputs={core:2,conductor:1};design.creation.properties={hardness:['core'],spatial:['core','conductor']};
 design.creation.alternatives={core:{unit:'gram',properties:{hardness:100,spatial:80}},conductor:{unit:'gram',properties:{spatial:80}}};
 const r=author(s,{recipes:{openDesign:design},targets:{openWorkshop:target('craft',{recipe:'openDesign',dc:10}),concealedWorkshop:{...target('craft',{recipe:'openDesign',dc:10}),secret:'undisclosed workshop'}}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);
 let state=s,revision=0,writes=0;
 const provider={read:async()=>({revision:String(revision),text:JSON.stringify(state)}),replace:async(v,b,n)=>{assert.equal(v,String(revision));assert.equal(b,JSON.stringify(state));state=JSON.parse(n);validate(state);revision++;writes++;}};
 const snap=await provider.read(),inspect=(targetId,materials)=>inspectWorkshop(snap,s.campaignId,'player','a',targetId,materials);
 const options=inspect().options;assert.ok(options.some(x=>x.targetId==='openWorkshop'));assert.ok(!options.some(x=>x.targetId==='concealedWorkshop'));assert.equal(inspect('concealedWorkshop').reason,'workshop-access');
 assert.throws(()=>inspectWorkshop(snap,s.campaignId,'other','a'),/unauthorized/);
 const suggested=inspect('openWorkshop');assert.equal(suggested.ready,true,JSON.stringify(suggested));assert.equal(suggested.design.slots[0].requirements.unit,'gram');assert.deepEqual(suggested.inputs.materials,{core:'riftMetal',conductor:'channel'});
 assert.equal(inspect('openWorkshop',{core:'nonexistent'}).reason,'material-selection');
 assert.equal(inspect('openWorkshop',{core:'channel'}).reason,'material-selection');
 const short=structuredClone(s);delete short.goods.stocks.a.channel;assert.equal(inspectWorkshop({text:JSON.stringify(short)},short.campaignId,'player','a','openWorkshop').ready,false);
 const plan=inspect('openWorkshop',{core:'riftMetal'});assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs,suggested.inputs);assert.equal(plan.seconds,5);assert.ok(plan.materials.some(x=>x.item==='riftMetal'&&x.material.properties.hardness===160));
 assert.deepEqual(await provider.read(),snap);
 const request={...req(s,plan.intent,plan.targetId),inputs:plan.inputs},done=await executeGameplay(provider,request,'player',{worldTurns:0});
 assert.equal(done.status,'committed');assert.equal(done.success,true);assert.equal(writes,1);
 const made=state.history[request.requestId].result.inventory.creation;
 assert.deepEqual(made.components,{riftMetal:2,channel:1});assert.equal(state.goods.stocks.a[made.item],1);
 const panel=done.action.windows.find(x=>x.kind==='inventory-change');assert.equal(panel.title,'Creation completed');assert.ok(panel.rows.some(x=>x.label==='Workmanship'&&x.value===made.quality));assert.ok(panel.rows.some(x=>x.label==='hardness'&&x.value===made.properties.hardness));
 assert.deepEqual(await executeGameplay(provider,request,'player',{worldTurns:0}),done);assert.equal(writes,1);
});

for(const linguistic of [false,true])test('graded manuscripts transfer earned facts to a new owner through ordinary paid-time study without granting mastery'+(linguistic?' (script comprehension)':''),()=>{
 let s=prepared(true);
 const inputs={entities:{archive:{kind:'site',name:'Archive',summary:'Recovered agricultural records.',links:[]}},facts:{'fact-language':{entityId:'archive',kind:'fact',discovery:'narrative',text:'The archive language.'},'fact-irrigation':{entityId:'archive',kind:'fact',discovery:'resolved',text:'A demonstrated irrigation principle.'},'fact-drainage':{entityId:'archive',kind:'fact',discovery:'resolved',text:'A demonstrated drainage principle.'}},professions:{scribal:{skills:['writing'],qualifications:[],levels:[{cp:0,title:'Scribe'}]}},items:{paper:{name:'Paper',kind:'material',material:{grade:1,rarity:'common',purity:100,condition:100,origin:'Workshop',form:'sheet',properties:{},traits:[]}},manual:{name:'Irrigation manual',kind:'book'}},stocks:{archive:{paper:2}},recipes:{write:{inputs:{paper:1},outputs:{manual:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'scribal',skills:['writing'],challenge:10,properties:{},manuscript:{facts:['fact-irrigation'],requiresKnowledge:['fact-language'],subjectGrade:6,seconds:60}}}},targets:{paper:target('gather',{item:'paper',vendor:'archive',quantity:1,price:0}),write:target('craft',{recipe:'write',dc:1})}};
 if(linguistic){inputs.professions.linguistics={skills:['archive-script'],qualifications:[],levels:[{cp:0,title:'Linguist'}]};inputs.recipes.write.creation.manuscript.language={profession:'linguistics',mastery:{'archive-script':10}};}
 let o=author(s,inputs);assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 s.actors.a.career={scribal:{cp:0,skills:['writing'],qualifications:[],reputation:0,mastery:{writing:90}}};
 s=step(s,'gather','paper');reject(s,'craft','write','manuscript-knowledge');
 // Earn the content through a real contextual investigation, not GM reveal.
 o=author(s,{targets:{study:{location:'yard',progress:0,context:{actorId:'a',description:'Interpret the irrigation evidence.',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[],successFacts:['fact-language','fact-irrigation','fact-drainage']}}}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(o.state,'attempt','study');
 if(linguistic){reject(s,'craft','write','manuscript-comprehension');s.actors.a.career.linguistics={cp:0,skills:['archive-script'],qualifications:[],reputation:0};}
 o=act(s,'craft','write');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);s=o.state;
 const book=o.result.inventory.creation.item,record=s.goods.items[book].creationRecord;
 assert.equal(record.grade,Math.max(1,Math.floor(6*record.quality/100)));assert.ok(record.grade>1);assert.equal(s.goods.stocks.a.paper,undefined);
 reject(s,'read','read-'+book,'already-read');
 // Compile newly earned content into an original physical written work.
 const design={workshop:'write',name:'Irrigation and Drainage',facts:['fact-irrigation','fact-drainage']},inspect=x=>inspectManuscriptDesign({text:JSON.stringify(s)},s.campaignId,'player','a',x);
 assert.equal(inspect(design).reason,'materials-or-tools');
 s=step(s,'gather','paper');
 assert.equal(inspect({...design,facts:['fact-irrigation']}).ready,false);
 assert.equal(inspect({...design,facts:['fact-irrigation','fact-unknown']}).ready,false);
 const plan=inspect(design);assert.equal(plan.ready,true,JSON.stringify(plan));assert.equal(plan.subjectGrade,6);
 const beforeDesign=structuredClone(s),prototype={...req(s,'craft',plan.targetId),inputs:plan.inputs};
 assert.equal(s.goods.recipes[plan.designId],undefined);
 const rejected=resolve(s,{...prototype,targetId:'write'},'player');assert.equal(rejected.result.status,'rejected');assert.equal(rejected.state,s);
 o=resolve(s,prototype,'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);s=o.state;
 const original=o.result.inventory.creation.item;assert.equal(s.goods.items[original].name,design.name);assert.equal(s.goods.items[original].creationRecord.design,plan.designId);
 assert.deepEqual(s.goods.recipes[plan.designId].creation.manuscript.facts,['fact-drainage','fact-irrigation']);assert.equal(s.targets.write.goods.uses,beforeDesign.targets.write.goods.uses-1);assert.equal(s.goods.stocks.a.paper,undefined);
 assert.equal(s.time,beforeDesign.time+plan.seconds);assert.deepEqual(resolve(s,prototype,'player').result,o.result);
 reject(s,'craft',plan.targetId,'manuscript-design-capability');
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);

 s.actors.b={...structuredClone(s.actors.a),controller:'reader',knowledge:[],location:'field'};delete s.actors.b.career;s.goods.stocks.b={};
 const request=()=>req(s,'read','read-'+book,'b');
 assert.equal(resolve(s,request(),'reader').result.reason,'manuscript-stock');
 o=author(s,{targets:{sellBook:target('sell',{item:book,vendor:'shop',quantity:1,price:3}),buyBook:target('buy',{item:book,vendor:'shop',quantity:1,price:4})}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(o.state,'sell','sellBook');
 s.actors.b.location='yard';s.economy.balances.b=10;
 o=act(s,'buy','buyBook','b','reader');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;s.actors.b.location='field';
 assert.equal(resolve(s,request(),'reader').result.reason,'manuscript-comprehension');
 o=resolve(s,{requestId:'reader-language',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'b',facts:['fact-language']}},'gm');assert.equal(o.result.status,'committed');s=o.state;
 if(linguistic){assert.equal(resolve(s,request(),'reader').result.reason,'manuscript-comprehension');s.actors.b.career={linguistics:{cp:0,skills:['archive-script'],qualifications:[],reputation:0}};}
 const q=request(),before=s.time;assert.ok(view(s,'b','reader').portableItems.some(x=>x.intent==='read'&&x.item===book));
 o=resolve(s,q,'reader');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);assert.equal(o.state.time,before+60);assert.deepEqual(o.result.inventory.learned,['fact-irrigation']);assert.equal(o.state.goods.stocks.b[book],1);assert.deepEqual(o.state.actors.b.career,s.actors.b.career);assert.deepEqual(resolve(o.state,q,'reader').result,o.result);
 s=o.state;assert.equal(resolve(s,request(),'reader').result.reason,'already-read');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 const forged=structuredClone(s);forged.goods.items[book].creationRecord.grade++;assert.throws(()=>validate(forged),/crafted item provenance/);
});

test('a demonstrated physical tool can be adapted into a functional original workshop instrument',()=>{
 let s=creationFixture(95,true);s.actors.a.attribute=100;
 const material=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Test seam',form:'refined',properties,traits:[]}});
 const o=author(s,{entities:{inventionStock:{kind:'site',name:'Workshop supply',summary:'Finite material lots.',links:[]}},items:{frame:material('Frame alloy',{hardness:100}),lensMaterial:material('Resonance crystal',{resonance:120}),instrument:{name:'Frame instrument',kind:'tool'},calibrated:{name:'Calibrated instrument',kind:'tool'}},stocks:{inventionStock:{frame:3,lensMaterial:1}},recipes:{frameDesign:{inputs:{frame:1},tools:{hammer:1},outputs:{instrument:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']}}},calibratedDesign:{inputs:{frame:1},tools:{hammer:1},outputs:{calibrated:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']},capabilities:{resonance:40}}}},targets:{getFrames:target('gather',{vendor:'inventionStock',item:'frame',quantity:3,price:0}),getCrystal:target('gather',{vendor:'inventionStock',item:'lensMaterial',quantity:1,price:0}),makeFrame:target('craft',{recipe:'frameDesign',dc:10}),calibrate:target('craft',{recipe:'calibratedDesign',dc:10})}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(step(o.state,'gather','getFrames'),'gather','getCrystal');
 const autonomous=structuredClone(s);
 // The independent artisan's workshop uses an abstract slot rather than
 // an exemplar item. Its paid original design must retain the selection.
 autonomous.goods.items.frame.material.unit='piece';
 const base=autonomous.goods.recipes.frameDesign;
 base.inputs={blank:1};
 base.creation.properties={hardness:['blank']};
 base.creation.alternatives={blank:{unit:'piece',properties:{hardness:80}}};
 autonomous.actors.b={...structuredClone(autonomous.actors.a),controller:'world',agency:{personality:{ambition:90,diligence:90,caution:20,compassion:30,sociability:30},relationships:{},goals:[{id:'base',targetId:'makeFrame',intent:'craft',motive:'duty',priority:90,repeat:false,done:false},{id:'production',targetId:'calibrate',intent:'craft',motive:'duty',priority:80,repeat:false,done:false}],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 // The independent artisan needs an ordinary economic account, just as
 // every other character with a career does. Transfer the opening balance
 // and supplies in the fixture; neither actor receives additional wealth.
 autonomous.economy.balances.b=autonomous.economy.balances.a;autonomous.economy.balances.a=0;
 autonomous.goods.stocks.b=autonomous.goods.stocks.a;autonomous.goods.stocks.a={};
 let independent=autonomous;
 for(let i=0;i<3;i++){independent.time=Math.max(independent.time,independent.actors.b.agency.routine.nextAt);const q=nextNpcTurn(independent,'world');assert.equal(q.actorId,'b');const o=resolve(independent,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);if(i===0||i===1)assert.deepEqual(o.result.inventory.creation.selection,{blank:'frame'});if(i===1){assert.deepEqual(o.result.inventory.creation.components,{frame:1,lensMaterial:1});assert.ok(o.result.inventory.creation.design.startsWith('original-physical-'));assert.equal(o.result.inventory.creation.maker,'b');assert.deepEqual(resolve(o.state,q,'world').result,o.result);}if(i===2){assert.equal(o.result.npcAction.targetId,'calibrate');assert.ok(o.result.inventory.workshop.resonance.value>=40);}independent=o.state;}
 assert.equal(independent.goods.stocks.b.lensMaterial,undefined);assert.equal(independent.goods.stocks.b.frame,undefined);assert.deepEqual(decode(JSON.stringify(independent),independent.campaignId),independent);
 const design={workshop:'makeFrame',name:'Resonant measuring instrument',material:'lensMaterial',property:'resonance',quantity:1};
 const inspect=x=>inspectPhysicalDesign({text:JSON.stringify(s)},s.campaignId,'player','a',x);
 assert.equal(inspect(design).ready,false);reject(s,'craft','calibrate','workshop-capability');
 s=step(s,'craft','makeFrame');
 assert.equal(inspect({...design,property:'imaginary'}).ready,false);
 assert.equal(inspect({...design,quantity:2}).reason,'materials-or-tools');
 const plan=inspect(design);assert.equal(plan.ready,true,JSON.stringify(plan));const before=structuredClone(s),q={...req(s,'craft',plan.targetId),inputs:plan.inputs};
 const made=resolve(s,q,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));assert.equal(made.result.success,true);s=made.state;
 const x=made.result.inventory.creation;assert.equal(x.properties.resonance,Math.floor(120*x.quality/100));assert.equal(x.properties.hardness,Math.floor(100*x.quality/100));assert.equal(s.goods.stocks.a.lensMaterial,undefined);assert.equal(s.goods.stocks.a.frame,1);assert.equal(s.targets.makeFrame.goods.uses,before.targets.makeFrame.goods.uses-1);
 assert.deepEqual(resolve(s,q,'player').result,made.result);reject(s,'craft',plan.targetId,'physical-design-capability');
 const use=act(s,'craft','calibrate');assert.equal(use.result.success,true);assert.equal(use.result.inventory.workshop.resonance.item,x.item);assert.equal(use.state.goods.stocks.a[x.item],1);
 assert.deepEqual(decode(JSON.stringify(use.state),use.state.campaignId),use.state);
});

test('constructed facilities are fixed, graded and provide actual local workshop capabilities',()=>{
 let s=creationFixture(95);s.actors.a.attribute=100;
 const material=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Local supply',form:'refined',properties,traits:[]}});
 const o=author(s,{entities:{buildingSupply:{kind:'site',name:'Construction supply',summary:'Finite materials',links:[]}},items:{stonework:material('Heat-resistant masonry',{heat:120}),building:{name:'Fixed kiln',kind:'building'},ceramic:{name:'Fired ceramic',kind:'goods'}},stocks:{buildingSupply:{stonework:5}},recipes:{buildKiln:{inputs:{stonework:2},tools:{hammer:1},outputs:{building:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{heat:['stonework']},facility:{access:'private',durability:{property:'heat',divisor:1,wear:70}}}},fireCeramic:{inputs:{stonework:1},tools:{hammer:1},outputs:{ceramic:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{heat:['stonework']},capabilities:{heat:60}}}},targets:{masonry:target('gather',{vendor:'buildingSupply',item:'stonework',quantity:5,price:0}),construct:target('craft',{recipe:'buildKiln',dc:10,seconds:600}),fire:target('craft',{recipe:'fireCeramic',dc:10}),remoteFire:{...target('craft',{recipe:'fireCeramic',dc:10}),location:'field'},leave:{location:'yard',progress:0,travel:{to:'field',cost:0,seconds:5}},return:{location:'field',progress:0,travel:{to:'yard',cost:0,seconds:5}}}});
 assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(o.state,'gather','masonry');reject(s,'craft','fire','workshop-capability');
 const q=req(s,'craft','construct'),built=resolve(s,q,'player');assert.equal(built.result.status,'committed',JSON.stringify(built.result));assert.equal(built.result.success,true);assert.equal(built.state.time,s.time+600);s=built.state;
 const x=built.result.inventory.creation;assert.deepEqual(x.facility,{target:'construct',location:'yard'});assert.equal(x.grade,Math.max(1,Math.floor(4*x.quality/100)));assert.equal(s.goods.stocks.a.stonework,3);assert.equal(s.goods.stocks.a[x.item],undefined);assert.equal(built.result.inventory.items[x.item],undefined);assert.deepEqual(resolve(s,q,'player').result,built.result);
 const viewLocal=view(s,'a','player');assert.equal(viewLocal.facilities[0].item,x.item);assert.equal(viewLocal.facilities[0].gradeName,x.gradeName);assert.equal(x.gradeName,'Rare');assert.equal(viewLocal.facilities[0].properties.heat,x.properties.heat);
 const forged=structuredClone(s);forged.goods.stocks.a[x.item]=1;assert.throws(()=>validate(forged),/duplicate crafted item/);
 s=step(s,'move','leave');assert.equal(view(s,'a','player').facilities,undefined);reject(s,'craft','remoteFire','workshop-capability');
 s=step(s,'move','return');const fired=act(s,'craft','fire');assert.equal(fired.result.status,'committed',JSON.stringify(fired.result));assert.equal(fired.result.success,true);assert.equal(fired.result.inventory.workshop.heat.item,x.item);assert.equal(fired.state.goods.stocks.a.stonework,2);
 s=fired.state;assert.equal(fired.result.inventory.facilityWear[0].wear,70);
 assert.equal(view(s,'a','player').facilities[0].integrity.remaining,x.properties.heat-70);
 reject(s,'craft','fire','workshop-capability');
 const maintenance=author(s,{targets:{maintainKiln:target('repair',{item:x.item,dc:10,seconds:300,repair:{profession:'smith',skill:'forging',minimumMastery:10,challenge:30,material:'stonework',quantity:1,restore:70,tool:'hammer'}})}});
 assert.equal(maintenance.result.status,'committed',JSON.stringify(maintenance.result));s=maintenance.state;
 const repaired=act(s,'repair','maintainKiln');assert.equal(repaired.result.success,true);assert.equal(repaired.result.inventory.repair.restored,70);s=repaired.state;
 assert.equal(s.goods.stocks.a.stonework,1);assert.equal(s.goods.items[x.item].creationRecord.grade,x.grade);
 const again=act(s,'craft','fire');assert.equal(again.result.success,true);assert.equal(again.state.goods.stocks.a.stonework,undefined);
 assert.deepEqual(decode(JSON.stringify(again.state),again.state.campaignId),again.state);
});

test('a proven original design can be published, purchased, studied and independently reproduced at a compatible workshop',()=>{
 let s=creationFixture(95,true);s.actors.a.attribute=100;
 const mat=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Supply',form:'refined',unit:'piece',properties,traits:[]}});
 const setup=author(s,{entities:{supply:{kind:'site',name:'Materials',summary:'Finite supplies',links:[]}},facts:{'fact-script':{entityId:'supply',text:'Familiar technical script.',kind:'fact',discovery:'narrative'},'fact-method':{entityId:'supply',text:'An ordinary writing method.',kind:'fact',discovery:'narrative'}},professions:{scribe:{skills:['writing'],qualifications:[],levels:[{cp:0,title:'Scribe'}]}},items:{frame:mat('Frame',{hardness:100}),lens:mat('Lens',{resonance:120}),localCrystal:mat('Local crystal',{resonance:80}),paper:mat('Paper',{}),instrument:{name:'Instrument',kind:'tool'},book:{name:'Workshop manual',kind:'book'}},stocks:{supply:{frame:4,lens:2,localCrystal:1,paper:1}},recipes:{frameDesign:{inputs:{frame:1},outputs:{instrument:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']}}},writing:{inputs:{paper:1},outputs:{book:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'scribe',skills:['writing'],challenge:10,properties:{},manuscript:{facts:['fact-method'],requiresKnowledge:['fact-script'],subjectGrade:2,seconds:30}}}},targets:{frames:target('gather',{vendor:'supply',item:'frame',quantity:2,price:0}),lens:target('gather',{vendor:'supply',item:'lens',quantity:1,price:0}),paper:target('gather',{vendor:'supply',item:'paper',quantity:1,price:0}),frameCraft:target('craft',{recipe:'frameDesign',dc:10}),writeManual:target('craft',{recipe:'writing',dc:1}),otherWorkshop:{...target('craft',{recipe:'frameDesign',dc:10}),location:'field'},otherFrames:{...target('gather',{vendor:'supply',item:'frame',quantity:2,price:0}),location:'field'},otherLens:{...target('gather',{vendor:'supply',item:'localCrystal',quantity:1,price:0}),location:'field'},road:{location:'yard',progress:0,travel:{to:'field',cost:0,seconds:5}}}});
 assert.equal(setup.result.status,'committed',JSON.stringify(setup.result));s=setup.state;s.actors.a.knowledge.push('fact-script','fact-method');s.actors.a.career.scribe={cp:0,skills:['writing'],qualifications:[],reputation:0,mastery:{writing:90}};
 s=step(step(step(s,'gather','frames'),'gather','lens'),'craft','frameCraft');
 const original=inspectPhysicalDesign({text:JSON.stringify(s)},s.campaignId,'player','a',{workshop:'frameCraft',name:'Resonant instrument',components:[{slot:'resonator',property:'resonance',quantity:1,requirements:{unit:'piece',form:'refined',properties:{resonance:60}}}]});
 assert.equal(original.ready,true,JSON.stringify(original));assert.deepEqual(original.inputs.materials,{resonator:'lens'});const prototype=resolve(s,{...req(s,'craft',original.targetId),inputs:original.inputs},'player');assert.equal(prototype.result.success,true,JSON.stringify(prototype.result));s=prototype.state;
 const manual='fact-'+original.designId;s=step(s,'gather','paper');
 const publication=inspectManuscriptDesign({text:JSON.stringify(s)},s.campaignId,'player','a',{workshop:'writeManual',name:'Resonant instrument instructions',facts:[manual]});
 assert.equal(publication.ready,true,JSON.stringify(publication));const written=resolve(s,{...req(s,'craft',publication.targetId),inputs:publication.inputs},'player');assert.equal(written.result.success,true,JSON.stringify(written.result));s=written.state;const book=written.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'reader',knowledge:['fact-script'],career:{},living:ordinaryHuman('Independent artisan')};s.goods.stocks.b={};s.economy.balances.b=20;
 const listed=author(s,{targets:{sellManual:target('sell',{item:book,vendor:'shop',quantity:1,price:2}),buyManual:target('buy',{item:book,vendor:'shop',quantity:1,price:3})}});assert.equal(listed.result.status,'committed',JSON.stringify(listed.result));s=step(listed.state,'sell','sellManual');
 const other=(state,intent,targetId)=>{const r=act(state,intent,targetId,'b','reader');assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r.state;};
 const inspect=(state,id,materials)=>inspectWorkshop({text:JSON.stringify(state)},state.campaignId,'reader','b',id,materials);
 assert.ok(!inspect(s).options.some(x=>x.inputs?.reproduceDesign));
 s=other(s,'buy','buyManual');s=other(s,'buy','hammer');s=other(s,'read','read-'+book);
 assert.ok(s.actors.b.knowledge.includes(manual));assert.deepEqual(s.actors.b.career,{});s=other(s,'move','road');s=other(other(s,'gather','otherFrames'),'gather','otherLens');
 const option=inspect(s).options.find(x=>x.inputs?.reproduceDesign?.design===original.designId);assert.ok(option);assert.equal(option.inputs.reproduceDesign.workshop,'otherWorkshop');assert.equal(inspect(s,option.targetId).reason,'professional-capability');
 s.actors.b.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:80}}};
 const plan=inspect(s,option.targetId);assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{resonator:'localCrystal'});assert.deepEqual(inspect(s,option.targetId,{resonator:'localCrystal'}).inputs,plan.inputs);const request={...req(s,'craft',plan.targetId,'b'),inputs:plan.inputs};
 const hidden=structuredClone(s);hidden.actors.b.knowledge=hidden.actors.b.knowledge.filter(k=>k!==manual);assert.equal(resolve(hidden,request,'reader').result.reason,'design-reproduction');
 const concealed=structuredClone(s);concealed.targets.otherWorkshop.secret=true;assert.ok(!inspect(concealed).options.some(x=>x.targetId===plan.targetId));assert.equal(resolve(concealed,request,'reader').result.reason,'design-reproduction');
 const autonomous=structuredClone(s);autonomous.actors.b.controller='world';autonomous.actors.b.agency={personality:{ambition:90,diligence:90,caution:20,compassion:30,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 const need=author(autonomous,{items:{calibrated:{name:'Calibrated tool',kind:'tool'}},recipes:{calibrated:{inputs:{frame:1},outputs:{calibrated:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['frame']},capabilities:{resonance:40}}}},targets:{calibrate:{...target('craft',{recipe:'calibrated',dc:10}),location:'field'}}});assert.equal(need.result.status,'committed',JSON.stringify(need.result));const npc=nextNpcTurn(need.state,'world');assert.equal(npc.actorId,'b');const copy=resolve(need.state,npc,'world');assert.equal(copy.result.success,true,JSON.stringify(copy.result));assert.equal(copy.result.inventory.creation.design,original.designId);assert.equal(copy.result.inventory.creation.maker,'b');validate(copy.state);
 const before=s.targets.otherWorkshop.goods.uses;const made=resolve(s,request,'reader');assert.equal(made.result.success,true,JSON.stringify(made.result));const item=made.result.inventory.creation;
 assert.equal(item.design,original.designId);assert.equal(item.maker,'b');assert.equal(item.properties.resonance,Math.floor(80*item.quality/100));assert.deepEqual(item.selection,{resonator:'localCrystal'});assert.equal(made.state.goods.stocks.b.localCrystal,undefined);assert.equal(made.state.targets.otherWorkshop.goods.uses,before-1);assert.deepEqual(resolve(made.state,request,'reader').result,made.result);
 assert.equal(resolve(made.state,req(made.state,'craft',plan.targetId,'b'),'reader').result.reason,'design-reproduction');assert.deepEqual(decode(JSON.stringify(made.state),s.campaignId),made.state);
});

test('iterative physical invention preserves the proven parent design and uses the original compatible workshop',()=>{
 let s=creationFixture(95,true);s.actors.a.attribute=100;
 // Supply finite additional components for the two new prototypes and a reproduction.
 const material=(name,properties)=>({name,kind:'material',material:{grade:4,rarity:'rare',purity:100,condition:100,origin:'Local seam',form:'crystal',properties,traits:[]}});
 const reg=author(s,{entities:{supply:{kind:'site',name:'Additional seam',summary:'Finite workshop supplies',links:[]}},items:{lens:material('Lens',{light:120}),grip:material('Grip',{flexibility:100})},stocks:{supply:{lens:3,grip:2,riftMetal:8,channel:4}},targets:{lens:target('gather',{vendor:'supply',item:'lens',quantity:1,price:0}),grip:target('gather',{vendor:'supply',item:'grip',quantity:1,price:0}),extraMetal:target('gather',{vendor:'supply',item:'riftMetal',quantity:2,price:0}),extraChannel:target('gather',{vendor:'supply',item:'channel',quantity:1,price:0})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const inspect=(design,state=s)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design);
 const first={workshop:'createSword',name:'Luminous blade',material:'lens',property:'light',quantity:1};
 assert.equal(inspect(first).ready,false);
 s=step(s,'craft','createSword');
 const gather=()=>{for(const k of ['extraMetal','extraChannel','lens'])s=step(s,'gather',k);};
 gather();
 // A disposable branch uses the same design with an alternative component.
 // Both materials are real finite lots with different measured properties.
 let flexible=structuredClone(s);
 flexible.goods.items.lens.material.unit='piece';
 flexible.goods.items.grip.material.unit='piece';
 flexible.goods.items.grip.material.properties.light=60;
 flexible=step(flexible,'gather','grip');
 const flexibleSpec={...first,interchangeable:true};
 const preview=inspectOriginalFlexible(flexible,flexibleSpec,{lens:'grip'});
 function inspectOriginalFlexible(state,design,materials){return inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design,materials);}
 assert.equal(preview.ready,true,JSON.stringify(preview));
 assert.equal(inspectOriginalFlexible(flexible,flexibleSpec,{lens:'riftMetal'}).reason,'material-selection');
 const flexRequest={...req(flexible,'craft',preview.targetId),inputs:preview.inputs},flexResult=resolve(flexible,flexRequest,'player');
 assert.equal(flexResult.result.success,true,JSON.stringify(flexResult.result));validate(flexResult.state);
 const flexibleItem=flexResult.result.inventory.creation;
 assert.deepEqual(flexibleItem.selection,{lens:'grip'});
 assert.deepEqual(flexibleItem.components,{riftMetal:2,channel:1,grip:1});
 assert.equal(flexibleItem.properties.light,Math.floor(60*flexibleItem.quality/100));
 assert.equal(flexResult.state.goods.stocks.a.lens,1);
 assert.deepEqual(resolve(flexResult.state,flexRequest,'player'),flexResult);
 assert.equal(inspectOriginalFlexible(flexible,flexibleSpec).designId,preview.designId);
 // Describe two new components by their requirements rather than a named
 // material exemplar. Both slots are funded from existing appraised stock.
 const abstract={workshop:first.workshop,name:'Specification-built luminous blade',components:[
  {slot:'optical',property:'light',quantity:1,requirements:{unit:'piece',form:'crystal',properties:{light:50}}},
  {slot:'handle',property:'flexibility',quantity:1,requirements:{unit:'piece',form:'crystal',properties:{flexibility:80}}}
 ]};
 const beforeAbstract=JSON.stringify(flexible),auto=inspectOriginalFlexible(flexible,abstract);
 assert.equal(auto.ready,true,JSON.stringify(auto));assert.equal(JSON.stringify(flexible),beforeAbstract);
 assert.deepEqual(auto.inputs.materials,{handle:'grip',optical:'lens'});
 const constrained=inspectOriginalFlexible(flexible,abstract,{handle:'grip'});
 assert.equal(constrained.ready,true,JSON.stringify(constrained));assert.equal(constrained.designId,auto.designId);
 assert.deepEqual(constrained.inputs.materials,auto.inputs.materials);
 assert.equal(inspectOriginalFlexible(flexible,abstract,{optical:'grip'}).ready,false);
 assert.equal(inspectOriginalFlexible(flexible,{...abstract,components:[{...abstract.components[0],requirements:{unit:'piece',properties:{light:200}}},abstract.components[1]]}).ready,false);
 const unavailable=structuredClone(flexible);delete unavailable.goods.stocks.a.lens;
 assert.equal(inspectOriginalFlexible(unavailable,abstract).ready,false);
 const ar={...req(flexible,'craft',auto.targetId),inputs:auto.inputs},made=resolve(flexible,ar,'player');
 assert.equal(made.result.success,true,JSON.stringify(made.result));validate(made.state);
 const crafted=made.result.inventory.creation,design=made.state.goods.recipes[auto.designId];
 assert.deepEqual(crafted.selection,{optical:'lens',handle:'grip'});
 assert.deepEqual(crafted.components,{riftMetal:2,channel:1,lens:1,grip:1});
 assert.equal(crafted.properties.light,Math.floor(120*crafted.quality/100));
 assert.equal(crafted.properties.flexibility,Math.floor(100*crafted.quality/100));
 assert.deepEqual(design.creation.alternatives.optical,abstract.components[0].requirements);
 assert.equal(made.state.goods.stocks.a.hammer,1);
 assert.deepEqual(resolve(made.state,ar,'player'),made);

 // Adapt the existing structural component rather than adding a new
 // function. The proven base remains immutable, and the replacement
 // must satisfy every property that depended on the original material.
 let adapted=structuredClone(s);
 adapted.goods.items.riftMetal.material.unit='gram';
 const source=author(adapted,{entities:{localSeam:{kind:'site',name:'Local alloy seam',summary:'Finite local alloy',links:[]}},items:{localAlloy:{name:'Local structural alloy',kind:'material',material:{...structuredClone(adapted.goods.items.riftMetal.material),properties:{hardness:130,spatial:110}}}},stocks:{localSeam:{localAlloy:2}},targets:{localAlloy:target('gather',{vendor:'localSeam',item:'localAlloy',quantity:2,price:0})}});
 assert.equal(source.result.status,'committed',JSON.stringify(source.result));adapted=step(source.state,'gather','localAlloy');
 const substitution={workshop:'createSword',name:'Locally sourced blade',substitutions:[{slot:'riftMetal',requirements:{unit:'gram',form:'refined',properties:{hardness:100,spatial:100}}}]};
 const snapshotAdapt=JSON.stringify(adapted),sub=inspectOriginalFlexible(adapted,substitution,{riftMetal:'localAlloy'});
 assert.equal(sub.ready,true,JSON.stringify(sub));assert.equal(JSON.stringify(adapted),snapshotAdapt);
 assert.equal(inspectOriginalFlexible(adapted,{...substitution,substitutions:[{slot:'riftMetal',requirements:{unit:'gram',form:'refined',properties:{hardness:100}}}]}).ready,false);
 assert.equal(inspectOriginalFlexible(adapted,{...substitution,substitutions:[{slot:'riftMetal',requirements:{unit:'piece',form:'refined',properties:{hardness:100,spatial:100}}}]}).ready,false);
 const subReq={...req(adapted,'craft',sub.targetId),inputs:sub.inputs},subResult=resolve(adapted,subReq,'player');
 assert.equal(subResult.result.success,true,JSON.stringify(subResult.result));validate(subResult.state);
 const subItem=subResult.result.inventory.creation;
 assert.deepEqual(subItem.components,{localAlloy:2,channel:1});
 assert.deepEqual(subItem.selection,{riftMetal:'localAlloy'});
 assert.equal(subResult.state.goods.stocks.a.riftMetal,2);
 assert.equal(subResult.state.goods.stocks.a.localAlloy,undefined);
 assert.deepEqual(subResult.state.goods.recipes.design,adapted.goods.recipes.design);
 assert.deepEqual(resolve(subResult.state,subReq,'player'),subResult);
 // A separately branched experienced artisan exhausts the original lot
 // through ordinary production before independently adapting the design.
 let autonomous=structuredClone(adapted);
 autonomous.goods.items.localAlloy.material.properties={hardness:160,spatial:140};
 autonomous=step(autonomous,'craft','createSword');
 autonomous=step(autonomous,'gather','extraChannel');
 assert.equal(autonomous.goods.stocks.a.riftMetal,undefined);
 autonomous.actors.a.controller='world';autonomous.actors.a.agency={personality:{ambition:90,diligence:90,caution:20,compassion:30,sociability:30},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}};
 validate(autonomous);
 const npcBefore=JSON.stringify(autonomous),turn=nextNpcTurn(autonomous,'world');assert.equal(turn?.actorId,'a');assert.equal(JSON.stringify(autonomous),npcBefore);
 const independent=resolve(autonomous,turn,'world');assert.equal(independent.result.status,'committed',JSON.stringify(independent.result));assert.equal(independent.result.success,true);
 const item=independent.result.inventory.creation;
 assert.ok(item.design.startsWith('original-physical-'));assert.deepEqual(item.selection,{riftMetal:'localAlloy'});assert.deepEqual(item.components,{localAlloy:2,channel:1});
 assert.equal(independent.state.goods.stocks.a.localAlloy,undefined);assert.deepEqual(independent.state.goods.recipes.design,autonomous.goods.recipes.design);
 validate(independent.state);assert.deepEqual(resolve(independent.state,turn,'world'),independent);


 // Compose the two new functions in one paid prototype instead of
 // requiring a separate invention for each property.
 let composite=step(structuredClone(s),'gather','grip');
 const multi={workshop:first.workshop,name:'Flexible luminous blade',components:[{material:'lens',property:'light',quantity:1},{material:'grip',property:'flexibility',quantity:1}]};
 const snapshot=JSON.stringify(composite),multiPlan=inspect(multi,composite);
 assert.equal(multiPlan.ready,true,JSON.stringify(multiPlan));assert.equal(JSON.stringify(composite),snapshot);
 assert.equal(multiPlan.seconds,3*composite.targets.createSword.goods.seconds);
 assert.equal(inspect({...multi,components:[multi.components[0],multi.components[0]]},composite).ready,false);
 assert.equal(inspect({...multi,material:'lens',property:'light',quantity:1},composite).ready,false);
 const multiRequest={...req(composite,'craft',multiPlan.targetId),inputs:multiPlan.inputs},multiResult=resolve(composite,multiRequest,'player');
 assert.equal(multiResult.result.success,true,JSON.stringify(multiResult.result));validate(multiResult.state);
 const combined=multiResult.result.inventory.creation;
 assert.deepEqual(combined.components,{riftMetal:2,channel:1,lens:1,grip:1});
 assert.ok(combined.properties.hardness>0&&combined.properties.light>0&&combined.properties.flexibility>0);
 assert.equal(multiResult.state.goods.stocks.a.lens,undefined);assert.equal(multiResult.state.goods.stocks.a.grip,undefined);
 assert.deepEqual(resolve(multiResult.state,multiRequest,'player'),multiResult);
 const prototype=design=>{const before=structuredClone(s),p=inspect(design);assert.deepEqual(s,before);assert.equal(p.ready,true,JSON.stringify(p));const q={...req(s,'craft',p.targetId),inputs:p.inputs},r=resolve(s,q,'player');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.deepEqual(resolve(r.state,q,'player'),r);s=r.state;validate(s);return {p,item:r.result.inventory.creation};};
 const a=prototype(first);
 gather();s=step(s,'gather','grip');
 const next={workshop:'createSword',parent:a.p.designId,name:'Flexible luminous blade',material:'grip',property:'flexibility',quantity:1};
 const hidden=structuredClone(s);hidden.actors.a.knowledge=hidden.actors.a.knowledge.filter(k=>k!=='fact-'+a.p.designId);assert.equal(inspect(next,hidden).ready,false);
 assert.equal(inspect({...next,property:'light',material:'lens'}).ready,false);
 const b=prototype(next);
 assert.equal(b.p.seconds,2*a.p.seconds);
 assert.ok(b.item.properties.light>0&&b.item.properties.flexibility>0&&b.item.properties.hardness>0);
 assert.deepEqual(b.item.components,{riftMetal:2,channel:1,lens:1,grip:1});
 const recipe=s.goods.recipes[b.p.designId];assert.ok(recipe.creation.knowledge.includes('fact-'+a.p.designId));assert.ok(s.world.entities[b.p.designId].links.some(x=>x.kind==='entity'&&x.id===a.p.designId));assert.equal(s.goods.recipes[a.p.designId].creation.properties.flexibility,undefined);
  assert.equal(s.world.entities[b.p.designId].links.find(x=>x.kind==='target').id,'createSword');
});


test('independent equipped defender selects its own crafted weapon without an authored reply',()=>{
 let {s,blade}=equipmentFixture();s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};s=step(s,'equip','readyBlade');delete s.targets.strike;
 Object.assign(s.actors.a.living.health,{stamina:40,maxStamina:100});s.actors.a.attribute=100;s.actors.a.controller='world';s.actors.a.agency={personality:{ambition:100,diligence:70,caution:0,compassion:10,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0},combatTactics:true};
 s.targets.assault={location:'yard',progress:0,context:{actorId:'b',description:'Observed assault',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'a',damage:1,damageKind:'kinetic',repeatable:true}};
 const opening=act(s,'attempt','assault','b','defender');assert.equal(opening.result.status,'committed');s=opening.state;
 const request=req(s,'npc-turn','a'),reply=resolve(s,request,'world');assert.equal(reply.result.status,'committed',JSON.stringify(reply.result));assert.equal(reply.result.combat.kind,'strike');assert.equal(reply.result.combat.weapon.item,blade);assert.equal(reply.state.goods.wear[blade],1);assert.ok(reply.result.staminaDelta<0);assert.equal(reply.state.goods.stocks.a[blade],1);validate(reply.state);assert.deepEqual(resolve(reply.state,request,'world'),reply);
});


test('refinement can recover a separate measured residue without duplicating mass, pure content or primary shop supply',()=>{
 let s=processFixture();
 const template=structuredClone(s.goods.items.refined);template.name='Refining residue';template.material.form='slag';template.material.rarity='common';
 const recipe=structuredClone(s.goods.recipes.refine);recipe.creation.process.residue={item:'slag-template',maximum:100};
 const registered=author(s,{items:{'slag-template':template},recipes:{'refine-with-residue':recipe},targets:{'refine-residue':target('craft',{recipe:'refine-with-residue',dc:10})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const request=req(s,'craft','refine-residue'),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);
 const primary=out.result.inventory.creation.item,residue=out.result.inventory.residue.item,a=s.goods.items[primary],b=s.goods.items[residue];
 assert.equal(residue,primary+'-residue');assert.equal(b.creationRecord.residue,true);assert.equal(b.material.form,'slag');assert.equal(b.material.origin,a.material.origin);assert.equal(b.material.unit,a.material.unit);
 assert.ok(a.creationRecord.quantity+b.creationRecord.quantity<=100);assert.ok(a.creationRecord.quantity*a.material.purity+b.creationRecord.quantity*b.material.purity<=7300);
 assert.equal(s.goods.stocks.a[residue],b.creationRecord.quantity);assert.equal(s.goods.stocks.a['slag-template'],undefined);assert.equal(s.goods.stocks.a.raw,undefined);assert.deepEqual(resolve(s,request,'player').result,out.result);
 const forged=structuredClone(s);forged.goods.items[residue].material.purity++;assert.throws(()=>validate(forged),/processed material provenance/);
 const duplicate=structuredClone(s);duplicate.goods.stocks.shop[residue]=1;assert.throws(()=>validate(duplicate),/duplicate crafted item/);
 const offered=author(s,{targets:{sellResidue:target('sell',{item:residue,vendor:'shop',quantity:1,price:2}),buyPrimary:target('buy',{item:'refined',vendor:'shop',quantity:1,price:2,creationSupply:{design:'refine-with-residue',minimumQuality:1}})}});
 assert.equal(offered.result.status,'committed',JSON.stringify(offered.result));s=step(offered.state,'sell','sellResidue');assert.equal(s.goods.stocks.shop[residue],1);reject(s,'buy','buyPrimary','stock');validate(s);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('material markets value the actual appraised property and preserve bounded scarcity, knowledge and coin conservation',async()=>{
 const {marketPrice}=await import('./goods.mjs');let s=appraisalFixture();
 const market={stockTarget:4,minPercent:25,maxPercent:250,materialValue:{property:'spatial',reference:100}};
 const offer={item:'riftMetal',vendor:'shop',quantity:1,price:10,market};
 assert.equal(author(s,{targets:{unsealedQuote:target('sell',offer)}}).result.status,'rejected');
 const registered=author(s,{targets:{sale:target('sell',{...offer,requiresKnowledge:['fact-resonance']}),purchase:target('buy',{...offer,requiresKnowledge:['fact-resonance']})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;validate(s);
 reject(s,'sell','sale','goods-knowledge');
 s=step(s,'appraise','assay');
 const p=s.targets.sale.goods,price=marketPrice(s,p);
 // Stock after delivery is one against target four: 175%, then 126%
 // intrinsic effective value, giving a bounded and rounded total price.
 assert.equal(price,22);
 assert.equal(marketPrice(s,p,'lower'),3);assert.equal(marketPrice(s,p,'upper'),25);
 const poor=structuredClone(s);poor.economy.balances.shop=price-1;reject(poor,'sell','sale','funds');
 s.economy.balances.shop=100;
 const q=req(s,'sell','sale'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.inventory.price,price);
 assert.equal(r.state.economy.balances.a,s.economy.balances.a+price);assert.equal(r.state.economy.balances.shop,s.economy.balances.shop-price);
 assert.equal(r.state.goods.stocks.shop.riftMetal,1);assert.equal(r.state.goods.stocks.a.riftMetal,1);
 assert.deepEqual(resolve(r.state,q,'player'),r);
 const purchase=act(r.state,'buy','purchase');assert.equal(purchase.result.status,'committed',JSON.stringify(purchase.result));assert.equal(purchase.result.inventory.price,price);
 assert.deepEqual(purchase.state.economy.balances,s.economy.balances);assert.deepEqual(purchase.state.goods.stocks,s.goods.stocks);validate(purchase.state);
 const bad=structuredClone(s);bad.targets.sale.goods.market.materialValue.reference=0;assert.throws(()=>validate(bad),/invalid market pricing/);
});
test('processed material offer values the actual lot rather than its template and agrees with gameplay inspection',async()=>{
 const {marketPrice}=await import('./goods.mjs');let s=processFixture(95,true);
 const r=act(s,'craft','refineOre');assert.equal(r.result.success,true);s=r.state;
 const item=r.result.inventory.creation.item,m=s.goods.items[item].material;
 const offer={item:'refined',vendor:'shop',quantity:10,price:20,creationSupply:{design:'refine',minimumQuality:1},market:{stockTarget:20,minPercent:25,maxPercent:250,materialValue:{property:'hardness',reference:100}}};
 const registered=author(s,{targets:{supplyValued:target('sell',{item,vendor:'shop',quantity:20,price:2}),valuedLot:target('buy',offer)}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 s=step(s,'sell','supplyValued');s.economy.balances.a=100;
 const expected=Math.ceil(20*Math.floor(m.properties.hardness*m.purity*m.condition/10000)/100);
 const p=s.targets.valuedLot.goods;assert.equal(marketPrice(s,p),expected);assert.ok(expected>20);
 const quote=inspectLocalGameplay({text:JSON.stringify(s)},s.campaignId,'player','a').options.find(x=>x.targetId==='valuedLot');
 assert.equal(quote.price,expected);assert.equal(quote.lot.item,item);
 const bought=act(s,'buy','valuedLot');assert.equal(bought.result.status,'committed',JSON.stringify(bought.result));assert.equal(bought.result.inventory.price,expected);assert.equal(bought.state.economy.balances.a,100-expected);assert.equal(bought.state.goods.stocks.shop[item],10);validate(bought.state);
});

test('measured flexible processing conserves physical mass and pure content across different stock units',()=>{
 let s=processFixture();
 const material=(name,unit,unitMass,purity,properties,form)=>({name,kind:'material',material:{grade:4,rarity:'uncommon',purity,condition:100,origin:'Measured source',form,unit,...(unitMass!==undefined?{unitMass}:{}),properties,traits:[]}});
 const items={chunk:material('Ore chunk','piece',40,80,{hardness:100},'ore'),powder:material('Metal powder','gram',1,100,{hardness:20},'powder'),bar:material('Metal ingot','ingot',25,100,{},'ingot'),tailings:material('Tailings','gram',1,100,{},'powder'),unknownMass:material('Unweighed chunk','piece',undefined,80,{hardness:100},'ore')};
 const recipe={inputs:{core:2,powder:20},outputs:{bar:4},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['metallurgy'],challenge:30,alternatives:{core:{unit:'piece',form:'ore',properties:{hardness:10}}},process:{measured:true,purity:100,recovery:100,residue:{item:'tailings',maximum:100}}}};
 const registered=author(s,{entities:{measuredSeam:{kind:'site',name:'Measured seam',summary:'Finite measured stock',links:[]}},items,stocks:{measuredSeam:{chunk:2,powder:20,unknownMass:2}},recipes:{measuredBlend:recipe},targets:{chunks:target('gather',{item:'chunk',vendor:'measuredSeam',quantity:2,price:0}),powder:target('gather',{item:'powder',vendor:'measuredSeam',quantity:20,price:0}),unweighed:target('gather',{item:'unknownMass',vendor:'measuredSeam',quantity:2,price:0}),measuredBlend:target('craft',{recipe:'measuredBlend',dc:1})}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;validate(s);
 const invalid=structuredClone(s);delete invalid.goods.recipes.measuredBlend.creation.process.measured;assert.throws(()=>validate(invalid),/invalid material process/);
 for(const id of ['chunks','powder','unweighed'])s=step(s,'gather',id);
 const request=(item)=>({...req(s,'craft','measuredBlend'),inputs:{materials:{core:item}}});
 assert.equal(resolve(s,request('unknownMass'),'player').result.reason,'material-selection');
 const q=request('chunk'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);validate(r.state);
 const x=r.result.inventory.creation,y=r.result.inventory.residue,a=r.state.goods.items[x.item].material,b=r.state.goods.items[y.item].material;
 assert.equal(a.unit,'ingot');assert.equal(a.unitMass,25);assert.equal(b.unit,'gram');assert.equal(b.unitMass,1);
 assert.equal(a.properties.hardness,Math.floor((64*100+20*20)/84));assert.equal(a.purity,84+Math.floor(16*x.quality/100));
 assert.ok(x.quantity*25+y.quantity<=100);assert.ok(x.quantity*25*a.purity+y.quantity*b.purity<=8400);
 assert.equal(r.state.goods.stocks.a.chunk,undefined);assert.equal(r.state.goods.stocks.a.powder,undefined);assert.equal(r.state.goods.stocks.a.unknownMass,2);
 assert.deepEqual(x.components,{chunk:2,powder:20});assert.deepEqual(resolve(r.state,q,'player'),r);assert.deepEqual(decode(JSON.stringify(r.state),r.state.campaignId),r.state);
 const forged=structuredClone(r.state);forged.goods.items[x.item].material.unitMass=24;assert.throws(()=>validate(forged),/processed material provenance/);
});

test('advanced crafting rewards genuine design differences but repeated difficult training can establish mastery',()=>{
 let s=creationFixture(99);s.actors.a.attribute=100;s.actors.a.mana=100;
 s.goods.stocks.a.riftMetal=12;s.goods.stocks.a.channel=6;
 const base=structuredClone(s.goods.recipes.design);base.creation.challenge=100;
 const alternative=structuredClone(base);alternative.creation.properties.spatial=['channel'];
 const authored=author(s,{recipes:{advanced:base,alias:structuredClone(base),adapted:alternative},targets:{advanced:target('craft',{recipe:'advanced',dc:1}),alias:target('craft',{recipe:'alias',dc:1}),adapted:target('craft',{recipe:'adapted',dc:1})}});
 assert.equal(authored.result.status,'committed',JSON.stringify(authored.result));s=authored.state;
 const first=act(s,'craft','advanced');assert.equal(first.result.success,true);s=first.state;
 const alias=act(s,'craft','alias'),adapted=act(s,'craft','adapted');
 assert.equal(alias.result.success,true);assert.equal(adapted.result.success,true);
 assert.equal(alias.state.actors.a.career.smith.masteryApplications.forging.length,1);
 assert.equal(adapted.state.actors.a.career.smith.masteryApplications.forging.length,2);
 assert.ok(adapted.result.inventory.mastery.forging.experience.earned>alias.result.inventory.mastery.forging.experience.earned);
 s=alias.state;
 for(const name of ['advanced','alias','advanced','alias']){
  const r=act(s,'craft',name);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;validate(s);
 }
 assert.equal(s.actors.a.career.smith.mastery.forging,100);assert.equal(s.actors.a.career.smith.mastery.metallurgy,100);
 assert.equal(s.actors.a.career.smith.masteryApplications,undefined);assert.equal(s.actors.a.career.smith.masteryExperience,undefined);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('actual personal market exchanges reinforce learned commerce without creating skill, money, reputation or duplicate practice',()=>{
 const s=setup();s.economy.professions.commerce={skills:['accounting'],qualifications:[],levels:[{cp:0,title:'Commercial apprentice'}]};
 s.targets.hammer.goods.tradeStudy={profession:'commerce',skill:'accounting',challenge:30};
 validate(s);
 const ordinary=act(s,'buy','hammer');assert.equal(ordinary.result.success,true);assert.equal(ordinary.state.actors.a.career,undefined);assert.equal(ordinary.result.inventory.mastery,undefined);
 s.actors.a.career={commerce:{cp:0,skills:['accounting'],qualifications:[],reputation:0}};
 const request=req(s,'buy','hammer'),paid=resolve(s,request,'player');assert.equal(paid.result.success,true);assert.equal(paid.result.roll,null);
 assert.equal(paid.state.economy.balances.a,7);assert.equal(paid.state.economy.balances.shop,23);
 assert.equal(paid.state.goods.stocks.a.hammer,1);assert.equal(paid.state.actors.a.career.commerce.mastery.accounting,13);
 assert.equal(paid.state.actors.a.career.commerce.cp,0);assert.equal(paid.state.actors.a.career.commerce.reputation,0);
 assert.ok(actionWindows(paid.result).windows.some(x=>x.rows.some(y=>y.label==='accounting mastery'&&y.value==='+3')));
 assert.deepEqual(resolve(paid.state,request,'player'),paid);validate(paid.state);
 const unaffordable=structuredClone(s);unaffordable.economy.balances.a=0;reject(unaffordable,'buy','hammer','funds');
 const familiar=structuredClone(s);familiar.actors.a.career.commerce.mastery={accounting:80};
 const routine=act(familiar,'buy','hammer');assert.equal(routine.state.actors.a.career.commerce.mastery.accounting,80);assert.ok(routine.state.actors.a.career.commerce.masteryExperience.accounting>0);
 const bad=structuredClone(s);bad.targets.hammer.goods.tradeStudy.skill='unknown';assert.throws(()=>validate(bad),/invalid trade study/);
 const free=structuredClone(s);free.targets.ore.goods.tradeStudy=structuredClone(s.targets.hammer.goods.tradeStudy);assert.throws(()=>validate(free),/invalid trade study/);
});


test('contextual road confrontation: established arcanist and armed Martial escort choose from owned capabilities',async(ctx)=>{
 const {resolveScheduledNpcTurn}=await import('./engine.mjs');
 const {martialProductionFoundation}=await import('./world-martial-law.mjs');
 const {meridians}=await import('./martial-mc01.mjs');
 const {mortalBody}=await import('./species.mjs');
 let {s,blade}=equipmentFixture(true);
 // Use a genuinely manufactured weapon and an ordinary sale, not a seeded
 // creation record or a free item granted during the confrontation.
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s=step(s,'sell','sellBlade');
 const register=inputs=>{const r=author(s,inputs);assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);};
 const foundation=martialProductionFoundation(),law='foundation-martial';
 register(foundation);
 const YEAR=31536000;
 const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
 const actor=(name,species,attribute,traits,x,knowledge)=>({controller:'world',location:'yard',mana:100,attribute,proficiency:4,knowledge,living:mortalBody(name,species),combatCoordinates:{location:'yard',x,y:0},agency:{personality:{...traits,sociability:45},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',combatTactics:true,routine:{interval:1,nextAt:0}}});
 const mage=actor('Maelin Voss','human',32,{ambition:67,diligence:82,caution:65,compassion:30},0,['fact-maelin','fact-orrik','fact-road']);
 const escort=actor('Orrik Stoneward','dwarf',35,{ambition:80,diligence:72,caution:35,compassion:55},2,['fact-maelin','fact-orrik','fact-road']);
 for(const a of [mage,escort])Object.assign(a.living.health,{stamina:100,maxStamina:100});
 register({actors:{mage,escort},entities:{maelin:{kind:'person',name:mage.living.name,summary:'An experienced licensed arcane practitioner',links:[{kind:'actor',id:'mage'}]},orrik:{kind:'person',name:escort.living.name,summary:'A veteran independent caravan escort',links:[{kind:'actor',id:'escort'}]},'road-bend':{kind:'site',name:'Stonecut road bend',summary:'Narrow road with a stone abutment on one side and a retreat corridor',links:[]}},
  facts:{'fact-maelin':fact('maelin','A former workshop heating specialist with two proven combat-capable heat formulas, now intent on intercepting the escort.'),'fact-orrik':fact('orrik','A veteran escort who learnt vital reinforcement in a martial hall and intends to protect his own passage.'),'fact-road':fact('road-bend','Both see the road bend, each other and the open retreat corridor; this is a hostile encounter, not a consensual exhibition.')},
  lifecycles:{mage:{ageSeconds:38*YEAR},escort:{ageSeconds:59*YEAR}},
  accounts:['mage','escort'],stocks:{mage:{},escort:{}},
  arcaneLaws:{ac:withArcaneRefinement(candidateArcaneLaw(3))},arcaneEnroll:{mage:{law:'ac',talent:{group:'arcane',disciplines:['arcane'],profile:'C'}}},
  arcaneSpells:{'road-lance':{law:'ac',name:'Road Lance',components:['flame','lance'],seconds:2,manual:'fact-maelin'},'road-thread':{law:'ac',name:'Focused Ember Thread',components:['flame','lance','focus'],seconds:2,manual:'fact-maelin'}},
  martialEnroll:{escort:{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}},
  martialTechniques:{'road-rooting':{law,name:'Road Guard Rooting',pathways:[meridians[0]],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['reinforcement'],knowledge:'fact-orrik'}},
  historicalAttainment:{mage:{fact:'fact-maelin',mana:120,coins:15,native:{arcane:{circle:1,learnedSpells:['road-lance','road-thread']}}},escort:{fact:'fact-orrik',coins:38,native:{martial:{realm:6,meridians:1,learnedTechniques:['road-rooting'],vital:45}}}},
  targets:{'buy-road-blade':target('buy',{item:blade,vendor:'shop',quantity:1,price:8}),'equip-road-blade':target('equip',{item:blade})}});
 const goal=(id,intent='attempt',priority=45,motive='survival',repeat=true)=>({id,targetId:id,intent,motive,priority,repeat,done:false});
 const buyOrEquip=id=>{s.actors.escort.agency.goals=[goal(id,id.startsWith('buy')?'buy':'equip',90,'duty',false)];for(let i=0;i<5;i++){const out=resolveScheduledNpcTurn(s,'world',{focusActor:'a'});if(out){assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);if(out.result.npcAction.targetId===id)return;}else s=step(s,'wait','wait-1');}assert.fail('escort did not acquire and ready his owned blade: '+id);};
 buyOrEquip('buy-road-blade');buyOrEquip('equip-road-blade');
 assert.equal(s.goods.stocks.escort[blade],1);assert.equal(s.goods.equipment.escort.weapon,blade);
 const targets={},goals={mage:[],escort:[]};
 const add=(id,a,combat,seconds,cost,extra={},priority=45,motive='survival')=>{
  targets[id]={location:'yard',progress:0,context:{actorId:a,description:id,dc:1,cost,seconds,uses:1,requiresKnowledge:['fact-road'],successFacts:[]},combat:{repeatable:true,...combat},...extra};
  goals[a].push(goal(id,'attempt',priority,motive));
 };
 for(const [spell,seconds] of [['road-lance',3],['road-thread',5]])add('cast-'+spell,'mage',{kind:'strike',opponent:'escort',damage:1,damageKind:'magical',scaling:'native',tempo:seconds===3?'quick':'committed'},seconds,0,{arcaneUse:{spell,application:'heat'}},46);
 add('sword-quick','escort',{kind:'strike',opponent:'mage',damage:12,damageKind:'kinetic',weapon:true,tempo:'quick',reach:2},2,0,{},48);
 add('sword-committed','escort',{kind:'strike',opponent:'mage',damage:18,damageKind:'kinetic',weapon:true,tempo:'committed',reach:2},5,0,{},45);
 add('rooting','escort',{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement']},2,1,{martialUse:{law,technique:'road-rooting',application:'reinforcement'}},39);
 add('grapple-road','escort',{kind:'control',mode:'grapple',opponent:'mage',requires:['grip','movement']},5,1,{},37);
 for(const [id,who,from,to] of [['escort-close','escort',2,1],['escort-follow','escort',1,0],['mage-back','mage',0,-1],['mage-retreat','mage',-1,-2],['escort-pursue','escort',0,-1]])add(id,who,{kind:'reposition',from:{x:from,y:0},to:{x:to,y:0},requires:['movement']},1,1,{},40);
 for(const who of ['mage','escort']){
  const opponent=who==='mage'?'escort':'mage';
  add(who+'-evade',who,{kind:'guard',mode:'evade'},2,1,{},25);
  add(who+'-brace',who,{kind:'guard',mode:'brace'},2,1,{},25);
  add(who+'-unarmed',who,{kind:'strike',opponent,damage:8,damageKind:'kinetic',tempo:'quick'},2,0,{},31);
 }
 register({targets});for(const id of ['mage','escort'])s.actors[id].agency.goals=goals[id];validate(s);
 const initial=s,start=s.time,deadline=start+120,receipts=[];
 const record=(n,id)=>({hp:n.actors[id].living.health.hp,stamina:n.actors[id].living.health.stamina,mana:n.actors[id].mana,vital:n.martial?.[id]?.vital,position:n.actors[id].combatCoordinates,surrender:n.actors[id].combatSurrender,hold:n.actors[id].combatHold});
 const ended=()=>['mage','escort'].find(id=>!s.actors[id].living.health.hp||s.actors[id].combatSurrender||s.actors[id].location!=='yard');
 for(let i=0;i<200&&s.time<deadline&&!ended();i++){
  const before=s,out=resolveScheduledNpcTurn(s,'world',{focusActor:'a',completeBy:deadline});
  if(!out){s=step(s,'wait','wait-1');continue;}
  assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);
  assert.ok(s.time>before.time&&s.time<=deadline);
  receipts.push({from:before.time-start,to:s.time-start,action:out.result.npcAction,combat:out.result.combat,mana:out.result.manaDelta,stamina:out.result.staminaDelta,spell:out.result.spellUse});
 }
 assert.ok(receipts.length);assert.ok(ended()||s.time===deadline);
 assert.equal(s.goods.stocks.escort[blade],1);assert.deepEqual(s.actors.a.living,initial.actors.a.living);
 // No expected winner or chosen action sequence: retain the actual receipts,
 // including exchanges and any unexercised capabilities, for GM assessment.
 ctx.diagnostic(JSON.stringify({encounter:'stonecut-road',elapsed:s.time-start,endpoint:ended()??'time-limit',initial:Object.fromEntries(['mage','escort'].map(id=>[id,record(initial,id)])),receipts,final:Object.fromEntries(['mage','escort'].map(id=>[id,record(s,id)])),weapon:{item:blade,wear:s.goods.wear?.[blade]??0}}));
});

test('original cooperative invention can require a newly specified independently made material, with real selection, trade and provenance',()=>{
 let s=processFixture(95,true);const self=act(s,'craft','refineOre');assert.equal(self.result.success,true);s=self.state;const ownLot=self.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'refiner',living:ordinaryHuman('Independent refiner'),knowledge:[],career:{smith:{cp:0,skills:['forging','metallurgy'],qualifications:[],reputation:0,mastery:{metallurgy:95}}}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.a=20;
 const o=author(s,{recipes:{plainFrame:{inputs:{riftMetal:1},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['riftMetal']}}}},targets:{plainFrame:target('craft',{recipe:'plainFrame',dc:1})}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=step(o.state,'craft','plainFrame');
 const other=(state,intent,targetId)=>{const r=act(state,intent,targetId,'b','refiner');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);return r.state;};
 s=other(s,'gather','rawOre');s=other(s,'buy','hammer');const made=act(s,'craft','refineOre','b','refiner');assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;const lot=made.result.inventory.creation.item;
 const trade=author(s,{targets:{sellIndependent:target('sell',{item:lot,vendor:'shop',quantity:20,price:2}),buyIndependent:target('buy',{item:lot,vendor:'shop',quantity:20,price:3})}});assert.equal(trade.result.status,'committed',JSON.stringify(trade.result));s=trade.state;
 const design={workshop:'plainFrame',name:'Cooperative spatial frame',components:[{slot:'spatial-insert',property:'spatial',quantity:10,requirements:{unit:'gram',form:'ingot',properties:{spatial:80}},contributor:{design:'refine',minimumQuality:50}}]};
 const inspect=(state,x=design,materials)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',x,materials);
 assert.equal(inspect(s).ready,false);assert.equal(inspect(s,design,{'spatial-insert':ownLot}).reason,'creation-contributor');
 s=other(s,'sell','sellIndependent');s=step(s,'buy','buyIndependent');
 const invalid=structuredClone(design);invalid.components[0].contributor.design='plainFrame';assert.equal(inspect(s,invalid).ready,false);
 const plan=inspect(s);assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{'spatial-insert':lot});
 const independent=structuredClone(design);delete independent.components[0].contributor;const plain=inspect(s,independent);assert.equal(plain.ready,true,JSON.stringify(plain));assert.notEqual(plan.designId,plain.designId);
 const request={...req(s,'craft',plan.targetId),inputs:plan.inputs},built=resolve(s,request,'player');assert.equal(built.result.success,true,JSON.stringify(built.result));const x=built.result.inventory.creation;
 assert.deepEqual(x.contributors,{'spatial-insert':{item:lot,maker:'b'}});assert.equal(built.state.goods.stocks.a[lot],10);assert.equal(built.state.goods.stocks.a[ownLot],s.goods.stocks.a[ownLot]);assert.ok(x.properties.spatial>0);assert.deepEqual(resolve(built.state,request,'player').result,built.result);validate(built.state);
});

test('cooperative subassemblies preserve finished workmanship and nested maker provenance without borrowing native powers',()=>{
 let s=creationFixture(95,true);s.actors.a.attribute=100;
 const mat={name:'Core crystal',kind:'material',material:{grade:5,rarity:'rare',purity:100,condition:100,origin:'Finite supply',form:'crystal',unit:'piece',properties:{resonance:120},traits:[]}};
 const o=author(s,{entities:{coreSupply:{kind:'site',name:'Core supply',summary:'Finite crystals',links:[]}},items:{coreCrystal:mat,coreTemplate:{name:'Resonant core',kind:'component'},fakeCore:{name:'Unworked core',kind:'component'}},stocks:{coreSupply:{coreCrystal:2,fakeCore:1}},recipes:{makeCore:{inputs:{coreCrystal:1},outputs:{coreTemplate:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{resonance:['coreCrystal']}}}},targets:{gatherCore:target('gather',{vendor:'coreSupply',item:'coreCrystal',quantity:1,price:0}),gatherFake:target('gather',{vendor:'coreSupply',item:'fakeCore',quantity:1,price:0}),makeCore:target('craft',{recipe:'makeCore',dc:1})}});assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;
 s=step(s,'craft','createSword');s=step(step(s,'gather','metal'),'gather','channel');
 s=step(s,'gather','gatherCore');const self=act(s,'craft','makeCore');assert.equal(self.result.success,true);s=self.state;const ownCore=self.result.inventory.creation.item;
 s.actors.b={...structuredClone(s.actors.a),controller:'specialist',living:ordinaryHuman('Independent core maker'),knowledge:[],career:{smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:95}}}};
 s.goods.stocks.b={};s.economy.balances.b=10;s.economy.balances.a=20;
 const other=(state,intent,targetId)=>{const result=act(state,intent,targetId,'b','specialist');assert.equal(result.result.status,'committed',JSON.stringify(result.result));assert.equal(result.result.success,true);return result.state;};
 s=other(s,'gather','gatherCore');s=other(s,'buy','hammer');const made=act(s,'craft','makeCore','b','specialist');assert.equal(made.result.success,true,JSON.stringify(made.result));s=made.state;const core=made.result.inventory.creation.item;
 const trade=author(s,{targets:{sellCore:target('sell',{item:core,vendor:'shop',quantity:1,price:2}),buyCore:target('buy',{item:core,vendor:'shop',quantity:1,price:3})}});assert.equal(trade.result.status,'committed',JSON.stringify(trade.result));s=step(trade.state,'gather','gatherFake');
 const design={workshop:'createSword',name:'Composite resonant blade',components:[{slot:'resonant-core',property:'resonance',quantity:1,requirements:{component:true,minimumGrade:1,properties:{resonance:60}},contributor:{design:'makeCore',minimumQuality:50}}]};
 const inspect=(state,materials)=>inspectPhysicalDesign({text:JSON.stringify(state)},state.campaignId,'player','a',design,materials);
 assert.equal(inspect(s).ready,false);assert.equal(inspect(s,{'resonant-core':ownCore}).reason,'creation-contributor');assert.equal(inspect(s,{'resonant-core':'fakeCore'}).reason,'material-selection');
 s=other(s,'sell','sellCore');s=step(s,'buy','buyCore');
 const plan=inspect(s);assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{'resonant-core':core});
 const q={...req(s,'craft',plan.targetId),inputs:plan.inputs},built=resolve(s,q,'player');assert.equal(built.result.success,true,JSON.stringify(built.result));const x=built.result.inventory.creation;
 assert.deepEqual(x.contributors,{'resonant-core':{item:core,maker:'b'}});assert.equal(x.properties.resonance,Math.floor(made.result.inventory.creation.properties.resonance*x.quality/100));assert.equal(built.state.goods.stocks.a[core],undefined);assert.equal(built.state.goods.stocks.a[ownCore],1);assert.equal(built.state.goods.items[core].creationRecord.maker,'b');assert.equal(x.nativeWork,undefined);
 assert.deepEqual(resolve(built.state,q,'player').result,built.result);validate(built.state);assert.deepEqual(decode(JSON.stringify(built.state),built.state.campaignId),built.state);
});

test('attained close weapon delivery pays material wear and bodily exertion without multiplying the crafted bonus',async()=>{
 const {martialProductionFoundation}=await import('./world-martial-law.mjs');
 const {historicalMC01}=await import('./martial-mc01.mjs');
 const {embodiedCapability}=await import('./native-durability.mjs');
 let {s,blade}=equipmentFixture(true);
 const foundation=martialProductionFoundation(),law='foundation-martial';
 const registration=author(s,{...foundation,martialEnroll:{a:{law,talent:{group:'martial',disciplines:['martial'],profile:'C'}}}});
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));s=registration.state;
 s.embodiedAscension=true;
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:6,meridians:1,vital:0}));
 Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});
 s.actors.a.attribute=100;s.actors.b.attribute=10;
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s=step(s,'equip','readyBlade');
 s.targets.strike.combat.damage=2;s.targets.strike.combat.repeatable=true;
 const e=view(s,'a','player').equipment.weapon,force=Math.min(embodiedCapability(s,'a').force,e.capacity+1,e.integrity.remaining);
 assert.ok(force>1);validate(s);
 const q=req(s,'attempt','strike'),hit=resolve(s,q,'player');
 assert.equal(hit.result.status,'committed',JSON.stringify(hit.result));assert.equal(hit.result.success,true);
 assert.equal(hit.result.combat.weapon.bodilyForce,force);
 assert.equal(hit.result.combat.damage,Math.min(s.actors.b.living.health.hp,2*force+e.capacity));
 assert.equal(hit.result.combat.weapon.bonus,e.capacity);
 assert.equal(hit.result.combat.weapon.integrity.wear,force);
 assert.equal(hit.result.staminaDelta,-Math.ceil(5*(force+9)/10));
 assert.equal(hit.state.martial.a.vital,0);validate(hit.state);
 assert.deepEqual(resolve(hit.state,q,'player'),hit);
 const broken=structuredClone(s);broken.goods.wear={[blade]:e.integrity.maximum};reject(broken,'attempt','strike','equipment-capability');
 const exhausted=structuredClone(s);exhausted.actors.a.living.health.stamina=1;reject(exhausted,'attempt','strike','stamina');
});

test('visible native blade contact allows an independently chosen peer disarm before impact without spending weapon wear',async()=>{
 const {martialProductionFoundation}=await import('./world-martial-law.mjs');
 const {historicalMC01,meridians}=await import('./martial-mc01.mjs');
 let {s,blade}=equipmentFixture(true);
 const foundation=martialProductionFoundation(),law='foundation-martial',technique='peer-blade-art';
 const talent={group:'martial',disciplines:['martial'],profile:'C'};
 const registration=author(s,{...foundation,martialEnroll:{a:{law,talent},b:{law,talent}},martialTechniques:{...foundation.martialTechniques,[technique]:{law,name:'Peer blade art',pathways:[meridians[0]],sea:false,benchmark:12,vitalCost:3,modifier:2,applications:['cut']}}});
 assert.equal(registration.result.status,'committed',JSON.stringify(registration.result));s=registration.state;
 s.embodiedAscension=true;
 Object.assign(s.martial.a,historicalMC01(s,'a',{realm:6,meridians:1,learnedTechniques:[technique],vital:45}));
 Object.assign(s.martial.b,historicalMC01(s,'b',{realm:6,meridians:1,vital:0}));
 for(const id of ['a','b'])Object.assign(s.actors[id].living.health,{stamina:100,maxStamina:100});
 s.actors.a.attribute=30;s.actors.b.attribute=200;s.actors.b.controller='world';
 s.goods.recipes.design.creation.equipment.system='martial';
 s.goods.recipes.design.creation.equipment.durability={property:'hardness',divisor:10,wear:1};
 s=step(s,'equip','readyBlade');
 s.actors.a.combatCoordinates={location:'yard',x:0,y:0};s.actors.b.combatCoordinates={location:'yard',x:1,y:0};
 s.world.entities['known-native-blade']={kind:'person',name:'Known fighter',summary:'A recognised local opponent',links:[{kind:'actor',id:'a'}],revision:s.revision};
 s.world.facts['fact-known-native-blade']={entityId:'known-native-blade',text:'Recognised fighter',kind:'fact',discovery:'narrative',revision:s.revision};
 s.actors.b.knowledge.push('fact-known-native-blade');
 s.targets.strike.context.seconds=8;s.targets.strike.context.cost=0;
 Object.assign(s.targets.strike.combat,{scaling:'native',repeatable:true,tempo:'heavy',reach:2,damage:1});
 s.targets.strike.martialUse={law,technique,application:'cut'};
 s.targets.disarm={location:'yard',progress:0,context:{actorId:'b',description:'Disarm the attacker',cost:1,seconds:5,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode:'disarm',opponent:'a',requires:['grip','movement'],repeatable:true}};
 s.actors.b.agency={personality:{ambition:80,diligence:60,caution:60,compassion:20,sociability:20},relationships:{},goals:[{id:'disarm',intent:'attempt',targetId:'disarm',motive:'survival',priority:100,repeat:true,done:false}],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:1,nextAt:0},combatTactics:true};
 validate(s);
 const request=req(s,'attempt','strike'),out=resolveEncounter(s,request,'player'),after=out.state;
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));validate(after);
 assert.equal(out.result.combat.exchange?.reaction.disarmed,blade,JSON.stringify(out.result));
 assert.equal(out.result.combat.exchange.reaction.awareness,'visible-preparation');
 assert.equal(out.result.combat.interrupted,'equipment-capability');assert.equal(out.result.combat.damage,0);
 assert.equal(after.time,s.time+5);assert.equal(after.martial.a.vital,s.martial.a.vital-3);
 assert.equal(after.martial.b.vital,0);assert.equal(after.goods.stocks.a[blade],1);assert.equal(after.goods.equipment.a,undefined);
 assert.equal(after.goods.wear?.[blade],s.goods.wear?.[blade]);
 assert.ok(!out.result.combat.execution.expenditure.some(x=>x.resource==='equipment-integrity'));
 assert.deepEqual(resolveEncounter(after,request,'player'),{state:after,result:out.result});
 // Knowledge and ordinary visibility are still independent requirements.
 const unseen=structuredClone(s);unseen.actors.b.knowledge=[];
 const full=resolveEncounter(unseen,request,'player');assert.equal(full.result.status,'committed',JSON.stringify(full.result));validate(full.state);
 assert.equal(full.result.combat.exchange,undefined);assert.ok(full.state.goods.wear[blade]>0);assert.equal(full.state.martial.a.vital,s.martial.a.vital-3);
});

test('LC-01 held material record reveals appraised attributes only after the ordinary paid action',async()=>{
 const {inspectGameplay}=await import('./gameplay.mjs');
 const {renderGameplay}=await import('./gameplay-renderer.mjs');
 const opening=appraisalFixture(true),snapshot=JSON.stringify(opening),inspect=n=>inspectGameplay({text:JSON.stringify(n)},n.campaignId,'player','a',{records:['inventory','career']}),ore=n=>inspect(n).status.windows.find(x=>x.kind==='inventory').sections.find(x=>x.title==='Rift metal').rows;
 assert.ok(ore(opening).some(r=>r.label==='hardness'&&r.value===160));assert.ok(!ore(opening).some(r=>r.label==='spatial'||r.label==='Origin'));
 const html=renderGameplay(inspect(opening)),detail=html.split('<summary>Rift metal</summary>')[1].split('</details>')[0];assert.match(detail,/hardness/);assert.doesNotMatch(detail,/Test rift deposit|<dt>spatial<\/dt>/);assert.equal(JSON.stringify(opening),snapshot);
 const out=act(opening,'appraise','assay');assert.equal(out.result.success,true);assert.ok(ore(out.state).some(r=>r.label==='spatial'&&r.value===140));assert.ok(!ore(out.state).some(r=>r.label==='Origin'));
 const origin=act(out.state,'appraise','traceOrigin');assert.equal(origin.result.success,true);assert.ok(ore(origin.state).some(r=>r.label==='Origin'&&r.value==='Test rift deposit'));assert.deepEqual(origin.state.goods.stocks.a,opening.goods.stocks.a);
});

test('WG-03 independent NPC invention pays real workshop costs and consumes another maker’s actual component',()=>{
 let s=processFixture(95,true);
 const material=act(s,'craft','refineOre');assert.equal(material.result.success,true);s=material.state;
 const lot=material.result.inventory.creation.item;
 const b={...structuredClone(s.actors.a),controller:'world',living:ordinaryHuman('Independent artisan'),knowledge:[],agency:{personality:{ambition:80,diligence:80,caution:30,compassion:30,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:10,nextAt:0}}};
 // Opening fixture stock is ordinary raw material and tools, never a
 // duplicated processed lot or a pre-completed design.
 s.actors.b=b;s.goods.stocks.b={riftMetal:2,hammer:1};s.economy.balances.b=100;s.economy.balances.a=20;
 const reg=author(s,{recipes:{frame:{inputs:{riftMetal:1},outputs:{sword:1},tools:{hammer:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['riftMetal']}}}},targets:{frame:target('craft',{recipe:'frame',dc:1}),sellLot:target('sell',{item:lot,vendor:'shop',quantity:20,price:2}),buyLot:target('buy',{item:lot,vendor:'shop',quantity:20,price:3})}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const protoReq=req(s,'craft','frame','b');
 for(const principal of ['player','world']){const bad=resolve(s,protoReq,principal);assert.equal(bad.result.status,'rejected');assert.equal(bad.state,s);}
 const proto=resolve(s,protoReq,'gm');assert.equal(proto.result.success,true,JSON.stringify(proto.result));assert.equal(proto.result.inventory.creation.maker,'b');assert.equal(proto.state.goods.stocks.b.riftMetal,1);s=proto.state;
 const design={workshop:'frame',name:'Independent cooperative frame',components:[{slot:'insert',property:'spatial',quantity:10,requirements:{unit:'gram',form:'ingot',properties:{spatial:80}},contributor:{design:'refine',minimumQuality:50}}]};
 assert.throws(()=>inspectOriginalPhysical(s,'b','player',design),/unauthorized/);
 assert.equal(inspectOriginalPhysical(s,'b','gm',design).ready,false);
 s=step(s,'sell','sellLot');
 // The independent buyer chooses its own ordinary trade goal; the GM
 // cannot substitute a component in their stock by declaring cooperation.
 s.actors.b.agency.goals.push({id:'buy-component',targetId:'buyLot',intent:'buy',motive:'growth',priority:100,repeat:false,done:false});
 s.actors.b.agency.routine.nextAt=s.time;
 const purchase=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(purchase.result.success,true,JSON.stringify(purchase.result));assert.equal(purchase.result.npcAction.targetId,'buyLot');s=purchase.state;
 const plan=inspectOriginalPhysical(s,'b','gm',design);assert.equal(plan.ready,true,JSON.stringify(plan));assert.deepEqual(plan.inputs.materials,{insert:lot});
 const q={...req(s,'craft',plan.targetId,'b'),inputs:plan.inputs},before=structuredClone(s);
 const denied=resolve(s,q,'player');assert.equal(denied.result.status,'rejected');assert.equal(denied.state,s);
 const wrong=resolve(s,{...q,targetId:'frame'},'gm');assert.equal(wrong.result.status,'rejected');assert.equal(wrong.state,s);
 const built=resolve(s,q,'gm');assert.equal(built.result.success,true,JSON.stringify(built.result));assert.equal(built.result.npcAction.targetId,plan.targetId);
 const x=built.result.inventory.creation;assert.equal(x.maker,'b');assert.deepEqual(x.contributors,{insert:{item:lot,maker:'a'}});
 assert.equal(built.state.goods.stocks.b[lot],10);assert.equal(built.state.goods.stocks.b.riftMetal,undefined);
 assert.equal(built.state.goods.stocks.b.hammer,1);assert.deepEqual(built.state.goods.stocks.a,before.goods.stocks.a);
 assert.deepEqual(built.state.economy.balances,before.economy.balances);assert.equal(built.state.time,before.time+built.result.elapsed);
 assert.equal(built.state.targets.frame.goods.uses,before.targets.frame.goods.uses-1);
 assert.deepEqual(resolve(built.state,q,'gm'),built);validate(built.state);
});

test('DA-01 copper denominations preserve exact balances and render paid receipts without migration',()=>{
 const s=setup(true);const old=act(s,'buy','hammer');assert.equal(old.result.currencyUnit,undefined);assert.equal(old.state.economy.balances.a,7);
 s.economy.currencyUnit='copper';s.economy.balances.a=1010103;s.targets.hammer.goods.price=101;
 const q=req(s,'buy','hammer'),o=resolve(s,q,'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.currencyUnit,'copper');assert.equal(o.state.economy.balances.a,1010002);assert.equal(o.state.economy.balances.shop,121);
 assert.equal(moneyText(1010103,'copper'),'1 platinum · 1 gold · 1 silver · 3 copper');assert.equal(moneyText(7,undefined),7);
 assert.ok(JSON.stringify(actionWindows(o.result)).includes('−1 silver · 1 copper'));assert.deepEqual(resolve(o.state,q,'player').result,o.result);validate(o.state);
});

test('DA-02 local market pressure changes actual finite quote within remote bounds',async()=>{
 const {marketPrice}=await import('./goods.mjs');const s=setup(true),p=s.targets.hammer.goods;p.market={stockTarget:2,minPercent:50,maxPercent:200,location:'yard'};assert.equal(marketPrice(s,p),3);
 s.goods.stocks.shop.hammer=1;assert.equal(marketPrice(s,p),5);const r=act(s,'buy','hammer');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.economy.balances.a,5);assert.equal(r.state.economy.balances.shop,25);
});

 test('copper projection formats nested monetary rows without changing numeric action data',async()=>{
 const {monetaryRows}=await import('./currency.mjs');const raw=[{rows:[{label:'Coins',value:15000,unit:'coins'}],sections:[{title:'Quote',rows:[{label:'Price',value:15000,unit:'coins'},{label:'Quantity',value:2}]}]}];
 const shown=monetaryRows(raw,'copper');assert.equal(shown[0].rows[0].value,'1 gold · 50 silver');assert.equal(shown[0].sections[0].rows[0].value,'1 gold · 50 silver');assert.equal(shown[0].sections[0].rows[1].value,2);assert.equal(raw[0].sections[0].rows[0].value,15000);assert.deepEqual(monetaryRows(raw,undefined),raw);assert.deepEqual(monetaryRows(shown,'copper'),shown);
 });

 test('DA-02 seasonal market quotations use the actual local calendar and bounded ordinary trade settlement',async()=>{
 const {marketPrice}=await import('./goods.mjs');const s=setup(true),p=s.targets.hammer.goods;
 s.calendars={common:{name:'Local calendar',era:'Test Era',year:1,day:0,second:0,weekday:0,weekdays:['Firstday'],months:[{name:'Harvest',days:1,season:'autumn'},{name:'Frost',days:1,season:'winter'}]}};
 p.price=4;p.market={stockTarget:2,minPercent:50,maxPercent:150,location:'yard',seasonPercent:{autumn:75,winter:200}};validate(s);
 assert.equal(marketPrice(s,p),3);assert.equal(marketPrice(s,p,'upper'),6);assert.equal(marketPrice(s,p,'lower'),2);
 const harvest=act(s,'buy','hammer');assert.equal(harvest.result.success,true);assert.equal(harvest.state.economy.balances.a,7);assert.equal(harvest.state.economy.balances.shop,23);
 const winter=structuredClone(s);winter.time=86400;assert.equal(marketPrice(winter,winter.targets.hammer.goods),6);const purchased=act(winter,'buy','hammer');assert.equal(purchased.result.success,true);assert.equal(purchased.state.economy.balances.a,4);assert.equal(purchased.state.economy.balances.shop,26);assert.deepEqual(resolve(purchased.state,req(winter,'buy','hammer'),'player'),purchased);
 const fixed=structuredClone(winter);delete fixed.targets.hammer.goods.market;assert.equal(marketPrice(fixed,fixed.targets.hammer.goods),4);
 const invalid=structuredClone(s);invalid.targets.hammer.goods.market.seasonPercent.winter=201;assert.throws(()=>validate(invalid),/invalid market pricing/);
 });
