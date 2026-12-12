import {territorySurveyAllowed} from './creature-territory.mjs';
import {createHash} from 'node:crypto';
import {validRiftWindow,canCrossRift,riftWindow} from './rift-window.mjs';
import {prepareTravel} from './travel-law.mjs';
import {prepareGateTravel} from './dimensional-infrastructure.mjs';
import {validRealmProfile,advanceNaturalEcology,untrackedPopulation,hasWorldScopeCapacity,annihilatedLocation} from './world-scope.mjs';
import {fieldProfile} from './wildlife-field-guide.mjs';
import {installWildlifeInstinct} from './wildlife-instinct-authoring.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {advanceCivilians} from './civilian-economy.mjs';
// A natural source is an optional law on an existing anchor. Its directed
// connections may reach a generated frontier or an already existing anchor.
// The existing registration transaction materialises them at the due time.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const key=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,29}$/.test(x);
const label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=80;
const validResourceAppraisal=x=>rec(x)&&Object.keys(x).every(k=>['profession','skill','support'].includes(k))&&label(x.profession)&&label(x.skill)&&(!own(x,'support')||rec(x.support)&&Object.keys(x.support).length===2&&key(x.support.property)&&Number.isSafeInteger(x.support.minimum)&&x.support.minimum>0);
const validFibre=x=>rec(x)&&Object.keys(x).every(k=>['name','appraisal'].includes(k))&&label(x.name)&&(!own(x,'appraisal')||validResourceAppraisal(x.appraisal));
const validEcology=e=>rec(e)&&Object.keys(e).every(k=>['producer','grazer','exposure','embodied','fibre'].includes(k))&&(!own(e,'fibre')||validFibre(e.fibre))&&(!own(e,'embodied')||e.embodied===true)&&label(e.producer)&&label(e.grazer)&&Number.isSafeInteger(e.exposure)&&e.exposure>=1&&e.exposure<=100;
// Technical upper bound only; the combined existing registration budget
// also constrains each actual generated package.
const MAX_CHAMBERS=8;
const exposure=n=>Number.isSafeInteger(n)&&n>=1&&n<=100;
const validRuin=x=>rec(x)&&Object.keys(x).every(k=>['name','exposure','chambers','generatedChambers','resident'].includes(k))&&label(x.name)&&exposure(x.exposure)&&(!own(x,'chambers')||Array.isArray(x.chambers)&&x.chambers.length>=1&&x.chambers.length<=MAX_CHAMBERS&&x.chambers.every((c,i)=>rec(c)&&Object.keys(c).every(k=>['name','parent','exposure','dc'].includes(k))&&label(c.name)&&Number.isSafeInteger(c.parent)&&c.parent>=-1&&c.parent<i&&exposure(c.exposure)&&Number.isSafeInteger(c.dc)&&c.dc>=1&&c.dc<=100))&&(!own(x,'generatedChambers')||!own(x,'chambers')&&Number.isSafeInteger(x.generatedChambers)&&x.generatedChambers>=1&&x.generatedChambers<=MAX_CHAMBERS)&&(!own(x,'resident')||x.resident===true&&!!(x.chambers?.length||x.generatedChambers));
const chamberId=(base,index)=>index<0?base+'-ruin':base+'-chamber-'+(index+1);
// Stable, connected, acyclic room layout from the existing frontier digest.
// The campaign RNG is untouched; authored layouts retain their exact form.
function ruinChambers(x,digest,profile){
 if(!x)return [];
 if(x.chambers)return x.chambers;
 const rooms=[],depths=[],forms=['Gallery','Vault','Passage','Hall','Archive','Chamber'];
 for(let i=0;i<(x.generatedChambers??0);i++){
  const byte=digest[16+i],other=digest[24+i];
  const parent=i===0?-1:byte%3===0?byte%(i+1)-1:i-1;
  const depth=parent<0?1:depths[parent]+1;depths.push(depth);
  const hazard=Math.max(1,Math.min(100,x.exposure+other%5-2+(profile.fabric==='variable'?1:0)));
  rooms.push({name:forms[byte%forms.length]+' '+(i+1),parent,exposure:hazard,dc:Math.min(100,5+depth*2+other%4)});
 }
 return rooms;
}
const validCommunity=x=>rec(x)&&Object.keys(x).every(k=>['name','steward','population','productivity','civic','workshop','artisan','commerce'].includes(k))&&(!own(x,'civic')||x.civic===true)&&(!own(x,'workshop')||x.workshop===true&&x.civic===true)&&(!own(x,'artisan')||x.workshop===true&&label(x.artisan))&&(!own(x,'commerce')||x.workshop===true&&x.commerce===true)&&label(x.name)&&label(x.steward)&&Number.isSafeInteger(x.population)&&x.population>=10&&x.population<=1000000&&Number.isSafeInteger(x.productivity)&&x.productivity>=1&&x.productivity<=100;
export function validEmergence(e){
 return rec(e)&&Object.keys(e).every(k=>['key','opensAt','closesAt','period','stability','profile','ecology','walkable','destination','ruin','community','secondaryVein','mineralAppraisal','measuredMinerals','seed','name'].includes(k))&&(!own(e,'seed')||Number.isSafeInteger(e.seed)&&e.seed>=0&&e.seed<=0xffffffff)&&(!own(e,'name')||label(e.name))&&(!own(e,'walkable')||e.walkable===true)&&key(e.key)&&validRiftWindow(e)&&(own(e,'destination')?typeof e.destination==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(e.destination)&&!own(e,'profile')&&!own(e,'ecology')&&!own(e,'ruin')&&!own(e,'community')&&!own(e,'secondaryVein')&&!own(e,'mineralAppraisal')&&!own(e,'measuredMinerals'):validRealmProfile(e.profile)&&(!own(e,'ecology')||validEcology(e.ecology))&&(!own(e,'ruin')||validRuin(e.ruin)&&(!e.ruin.resident||e.ecology?.embodied===true))&&(!own(e,'community')||validCommunity(e.community))&&(!own(e,'secondaryVein')||label(e.secondaryVein))&&(!own(e,'mineralAppraisal')||validResourceAppraisal(e.mineralAppraisal))&&(!own(e,'measuredMinerals')||e.measuredMinerals===true));
}
// Build the same passage actions for new and existing destinations. A link
// adds no ecology, stock, region or automatic knowledge of its destination.
function connectionBatch(origin,a,anchor,destination,base,name,b,add){
 const e=a.emergence,out=base+'-out',back=base+'-back',landing=destination.location;
 const of=add(out,'rift',name+' Outward Aperture','A natural directed connection from a surveyed local source.');
 const bf=add(back,'rift',name+' Return Aperture',e.destination?'A distinct return connection at the destination.':'A distinct return connection at the frontier landing.');
 const schedule={opensAt:e.opensAt,closesAt:e.closesAt,...(e.period!==undefined?{period:e.period}:{}),...(e.stability?{stability:structuredClone(e.stability)}:{})};
 for(const [id,from,to,fact] of [[out,origin,anchor,of],[back,anchor,origin,bf]])b.dimensionalRifts[id]={law:a.law,from,to,fact,...schedule,requires:['walk'],mana:5};
 const survey=(id,location,description,facts,subject)=>{b.targets[id]={location,progress:0,context:{description,dc:8,cost:1,seconds:6,uses:1,requiresKnowledge:[],successFacts:[...new Set(facts)],sharedSurvey:true,riftSurvey:subject},physical:{requires:['grip'],onSuccess:{damage:6,damageKind:'environment'},onFailure:{damage:10,damageKind:'environment'}}};};
 survey(base+'-survey-out',a.location,'Survey the local natural aperture and its distant landmark.',[of,a.fact,destination.fact],out);
 survey(base+'-survey-back',landing,'Survey the local return aperture.',[bf,destination.fact,a.fact],back);
 for(const [suffix,location,subject] of [['out',a.location,out],['back',landing,back]])b.targets[base+'-cross-'+suffix]={location,progress:0,dimensional:{law:a.law,kind:'cross-rift',subject,seconds:6,dc:10}};
 if(e.walkable)for(const [suffix,location,to,subject,fact] of [['out',a.location,landing,out,of],['back',landing,a.location,back,bf]])b.targets[base+'-pass-'+suffix]={location,progress:0,travel:{to,cost:5,seconds:6,requires:['walk'],knowledge:fact,rift:subject}};
 for(const [suffix,location,subject] of [['origin',a.location,origin],['landing',landing,anchor]])b.targets[base+'-attune-'+suffix]={location,progress:0,dimensional:{law:a.law,kind:'attune-anchor',subject,seconds:4,dc:10}};
}
// Same sample, profession, knowledge and finite action law for any generated
// resource. Separate facts are essential: assaying one lot is not assaying another.
function installResourceAppraisal(b,add,base,location,{item,suffix,finding,name,summary,fields,knowledge,appraisal}){
 const fact=add(finding,'object',name,summary);
 b.items[item].appraisal=Object.fromEntries(fields.map(field=>[field,fact]));
 b.targets[base+'-appraise-'+suffix]={location,progress:0,goods:{kind:'appraise',item,cost:1,seconds:60,dc:8,uses:1000,requiresKnowledge:[knowledge],appraisal:{...appraisal,minimumMastery:10,challenge:30,fact}}};
}
function batchFor(s,origin,a){
 const e=a.emergence,base='natural-'+e.key,realm=base+'-realm',world=base+'-world',region=base+'-region',landing=base+'-landing',anchor=base+'-anchor',out=base+'-out',back=base+'-back',deposit=base+'-deposit',ore=base+'-ore';
 const digest=createHash('sha256').update(JSON.stringify([e.seed??s.campaignId,origin,e.key])).digest(),layout=ruinChambers(e.ruin,digest,e.profile);
 const name=e.name??e.key.split('-').filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
 const b={entities:{},facts:{},targets:{},dimensionalAnchors:{},dimensionalRifts:{},worldScopes:{},biospheres:{},items:{},stocks:{}};
 const add=(id,kind,n,summary)=>{b.entities[id]={kind,name:n,summary,links:[]};b.facts['fact-'+id]={entityId:id,text:summary,kind:'fact',discovery:'resolved'};return 'fact-'+id;};
 if(e.destination){
  const destination=s.dimensionalAnchors?.[e.destination];
  if(!destination||destination.law!==a.law||e.destination===origin||destination.location===a.location)throw Error('invalid natural rift destination');
  connectionBatch(origin,a,e.destination,destination,base,name,b,add);
  return {base,out,b};
 }
 const quantity=8+2*(digest[0]%9),purity=60+digest[1]%31,grade=2+digest[2]%3;
 // Scarcity classification is independent of the grade draw. Aether and
 // fabric shape separate material properties without changing saved lots.
 const rarity=digest[11]<8?'rare':digest[11]<80?'uncommon':'common',resonance=20+digest[3]%31+(['rich','extreme'].includes(e.profile.aether)?10:0),hardness=15+digest[4]%26+(e.profile.fabric==='dense'?10:0);
 const rf=add(realm,'realm',name+' Realm','A distinct persistent realm with '+e.profile.category+' conditions.');
 const wf=add(world,'world',name+' World','A world within the '+name+' Realm.');
 const rg=add(region,'region',name+' Frontier','A newly charted mineral frontier of the '+name+' World.');
 add(landing,'wilderness',name+' Landing','The local arrival site of a natural spatial connection.');
 const af=add(anchor,'object',name+' Landmark','A local landmark that may be personally attuned.');
 const df=add(deposit,'object',name+' Mineral Deposit','A finite mineral deposit at the frontier landing.');
 b.worldScopes[realm]={kind:'realm',fact:rf,resistance:3,realmProfile:structuredClone(e.profile)};
 b.worldScopes[world]={kind:'world',parent:realm,fact:wf,resistance:3};
 b.worldScopes[region]={kind:'region',parent:world,fact:rg,resistance:2,locations:[landing]};
 b.biospheres[region]={capacity:100,populations:{},abstract:true};
 b.dimensionalAnchors[anchor]={law:a.law,location:landing,fact:af};
 connectionBatch(origin,a,anchor,b.dimensionalAnchors[anchor],base,name,b,add);
 b.targets[base+'-survey-site']={location:landing,progress:0,context:{description:'Survey the local frontier, realm and mineral deposit.',dc:8,cost:1,seconds:6,uses:1,requiresKnowledge:[],successFacts:[rf,wf,rg,'fact-'+landing,af,df],sharedSurvey:true,siteSurvey:region},physical:{requires:['grip'],onSuccess:{damage:6,damageKind:'environment'},onFailure:{damage:10,damageKind:'environment'}}};
 b.items[ore]={name:name+' Resonant Mineral',kind:'material',material:{grade,rarity,purity,condition:100,origin:landing,properties:{resonance,hardness},traits:['spatially resonant'],form:'crystal',unit:'piece',category:'mineral',source:deposit,...(e.measuredMinerals?{unitMass:20+digest[24]%31}: {})}};
 if(e.mineralAppraisal)installResourceAppraisal(b,add,base,landing,{item:ore,suffix:'mineral',finding:base+'-mineral-properties',name:name+' Mineral Analysis',summary:'Professional analysis identifies this deposit’s intrinsic mineral quality and performance.',fields:['grade','purity','properties'],knowledge:df,appraisal:e.mineralAppraisal});
 b.stocks[deposit]={[ore]:quantity};
 b.targets[base+'-gather']={location:landing,progress:0,goods:{kind:'gather',item:ore,vendor:deposit,quantity:2,price:0,cost:1,seconds:120,dc:0,uses:quantity/2,rift:out,riftAccess:'local',requiresKnowledge:[af,df]},physical:{requires:['grip'],onSuccess:{damage:8,damageKind:'environment'}}};
 // A secondary seam is a distinct finite deposit, not a reroll of the
 // primary mineral or a second copy of its stock.
 if(e.secondaryVein){
  const vein=base+'-secondary-vein',lot=base+'-secondary-mineral',finding=add(vein,'object',e.secondaryVein,'A distinct finite mineral seam at the frontier landing.');
  const n=2+2*(digest[18]%5),material={grade:1+digest[19]%5,rarity:digest[20]<12?'rare':digest[20]<100?'uncommon':'common',purity:55+digest[21]%41,condition:100,origin:landing,properties:{hardness:35+digest[22]%36+(e.profile.fabric==='dense'?10:0),resonance:10+digest[23]%26},traits:['secondary mineral seam'],form:'crystal',unit:'piece',category:'mineral',source:vein,...(e.measuredMinerals?{unitMass:15+digest[25]%36}: {})};
  b.items[lot]={name:e.secondaryVein+' mineral',kind:'material',material};b.stocks[vein]={[lot]:n};
  if(e.mineralAppraisal)installResourceAppraisal(b,add,base,landing,{item:lot,suffix:'secondary',finding:base+'-secondary-properties',name:e.secondaryVein+' Mineral Analysis',summary:'Professional analysis identifies this distinct seam’s intrinsic mineral quality and performance.',fields:['grade','purity','properties'],knowledge:finding,appraisal:e.mineralAppraisal});
  b.targets[base+'-survey-secondary']={location:landing,progress:0,context:{description:'Inspect the distinct secondary mineral seam.',dc:8,cost:1,seconds:30,uses:1,requiresKnowledge:[df],successFacts:[rg,finding],sharedSurvey:true,siteSurvey:region},physical:{requires:['grip'],onSuccess:{damage:4,damageKind:'environment'}}};
  b.targets[base+'-gather-secondary']={location:landing,progress:0,goods:{kind:'gather',item:lot,vendor:vein,quantity:2,price:0,cost:1,seconds:120,dc:0,uses:n/2,requiresKnowledge:[finding]},physical:{requires:['grip'],onSuccess:{damage:8,damageKind:'environment'}}};
 }
 // Optional persistent archaeological interior. Discovery, entry, evidence
 // and finite recovery use existing survey, travel and goods transactions.
 // No new encounter engine, independent clock, or rerolled treasure.
 if(e.ruin){
  const ruin=base+'-ruin',cache=base+'-cache',relic=base+'-fragment',evidence=base+'-evidence',x=e.ruin;
  const entryFact=add(ruin,'site',x.name,'A ruin entrance reachable from the frontier landing.');
  const cacheFact=add(cache,'object',x.name+' Sealed Cache','A finite deposit of recoverable worked fragments.');
  const evidenceFact=add(evidence,'object',x.name+' Inscription','A surviving inscription establishes that worked material was stored at this site before its present discovery.');
  b.worldScopes[region].locations.push(ruin);
  b.targets[base+'-survey-site'].context.successFacts.push(entryFact);
  b.targets[base+'-enter-ruin']={location:landing,progress:0,travel:{to:ruin,cost:2,seconds:12,requires:['walk'],knowledge:entryFact}};
  b.targets[base+'-leave-ruin']={location:ruin,progress:0,travel:{to:landing,cost:2,seconds:12,requires:['walk']}};
  b.targets[base+'-survey-ruin']={location:ruin,progress:0,context:{description:'Examine the interior, inscription and surviving cache.',dc:10,cost:2,seconds:24,uses:1,requiresKnowledge:[entryFact],successFacts:[rg,cacheFact,evidenceFact],sharedSurvey:true,siteSurvey:region},physical:{requires:['grip'],onSuccess:{damage:x.exposure,damageKind:'environment'},onFailure:{damage:x.exposure+4,damageKind:'environment'}}};
  // A bounded tree of connected chambers. A survey reveals only its
  // own findings and immediate passages, never the whole dungeon.
  const chambers=layout,last=chambers.length-1,cacheLocation=chamberId(base,last);
  if(chambers.length)b.targets[base+'-survey-ruin'].context.successFacts=[rg];
  for(const [i,c] of chambers.entries()){
   const room=chamberId(base,i),parent=chamberId(base,c.parent),suffix='chamber-'+(i+1);
   const roomFact=add(room,'site',c.name,'A distinct chamber of '+x.name+'.');
   const finding=add(room+'-trace','object',c.name+' Traces','Surviving worked surfaces and deposits record former activity in this chamber.');
   b.worldScopes[region].locations.push(room);
   const parentSurvey=c.parent<0?base+'-survey-ruin':base+'-survey-chamber-'+(c.parent+1);
   b.targets[parentSurvey].context.successFacts.push(roomFact);
   b.targets[base+'-enter-'+suffix]={location:parent,progress:0,travel:{to:room,cost:2,seconds:12,requires:['walk'],knowledge:roomFact}};
   b.targets[base+'-leave-'+suffix]={location:room,progress:0,travel:{to:parent,cost:2,seconds:12,requires:['walk']}};
   b.targets[base+'-survey-'+suffix]={location:room,progress:0,context:{description:'Investigate '+c.name+'.',dc:c.dc,cost:2,seconds:24,uses:1,requiresKnowledge:[roomFact],successFacts:[rg,finding,...(i===last?[cacheFact,evidenceFact]:[])],sharedSurvey:true,siteSurvey:region},physical:{requires:['grip'],onSuccess:{damage:c.exposure,damageKind:'environment'},onFailure:{damage:c.exposure+4,damageKind:'environment'}}};
  }
  b.items[relic]={name:x.name+' Worked Fragment',kind:'material',material:{grade,rarity,purity,condition:80,origin:cacheLocation,properties:{resonance,hardness},traits:['ancient worked material'],form:'fragment',unit:'piece',category:'mineral',source:cache}};
  const count=2+digest[12]%5;
  b.stocks[cache]={[relic]:count};
  b.targets[base+'-recover-fragment']={location:cacheLocation,progress:0,goods:{kind:'gather',item:relic,vendor:cache,quantity:1,price:0,cost:1,seconds:60,dc:0,uses:count,requiresKnowledge:[cacheFact,evidenceFact]},physical:{requires:['grip'],onSuccess:{damage:Math.ceil((chambers[last]?.exposure??x.exposure)/2),damageKind:'environment'}}};
 }
 // An inhabited frontier opens onto an established community, not a
 // newly spawned player-owned town. The real civilian economy, governing
 // institution, independent resident and market share normal world owners.
 if(e.community){
  const x=e.community,town=base+'-town',council=base+'-council',steward=base+'-steward',food=base+'-grain';
  const townFact=add(town,'settlement',x.name,'An inhabited settlement reachable from the frontier landing.');
  const councilFact=add(council,'organisation',x.name+' Council','The local governing institution maintains a finite market supply.');
  const stewardFact=add(steward,'person',x.steward,'A resident steward of the local council.');
  b.worldScopes[region].locations.push(town);
  b.targets[base+'-survey-site'].context.successFacts.push(townFact);
  b.targets[base+'-enter-town']={location:landing,progress:0,travel:{to:town,cost:2,seconds:20,requires:['walk'],knowledge:townFact}};
  b.targets[base+'-leave-town']={location:town,progress:0,travel:{to:landing,cost:2,seconds:20,requires:['walk']}};
  b.targets[base+'-survey-town']={location:town,progress:0,context:{description:'Learn about the settlement, governing council and local steward.',dc:5,cost:0,seconds:12,uses:1,requiresKnowledge:[townFact],successFacts:[rg,councilFact,stewardFact],sharedSurvey:true,siteSurvey:region}};
  b.actors??={};b.actors[steward]={controller:'world',location:town,mana:100,attribute:30,proficiency:3,knowledge:[rg,townFact,councilFact,stewardFact],living:ordinaryHuman(x.steward),agency:{personality:{ambition:35+digest[13]%31,diligence:65,caution:60,compassion:55,sociability:65},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:60,nextAt:e.opensAt}}};
  b.lifecycles??={};b.lifecycles[steward]={ageSeconds:30*365*86400};

  b.accounts=[council,steward];
  b.organisations={[council]:{entryRole:'resident',open:false,entryFact:councilFact,roles:{resident:{title:'Resident',rank:0,permissions:[]},steward:{title:'Steward',rank:1,permissions:['appoint','treasury']}},members:{[steward]:{role:'steward'}},objectives:{}}};
  b.items[food]={name:x.name+' grain',kind:'food'};
  const need=Math.ceil(x.population/10),marketStock=6+digest[14]%7;
  b.stocks[town]={[food]:need*3};b.stocks[council]={[food]:marketStock};b.stocks[steward]={};
  b.civilianSettlements={[town]:{name:x.name,location:town,founder:council,food,population:x.population,storage:need*30,productivity:x.productivity,governance:true}};
  b.targets[base+'-buy-grain']={location:town,progress:0,goods:{kind:'buy',item:food,vendor:council,quantity:1,price:2,cost:0,seconds:5,dc:0,uses:marketStock,requiresKnowledge:[councilFact]}};
  b.targets[base+'-sell-mineral']={location:town,progress:0,goods:{kind:'sell',item:ore,vendor:council,quantity:1,price:2,cost:0,seconds:5,dc:0,uses:quantity,requiresKnowledge:[councilFact,df]}};
  // Explicit authoring opt-in preserves the reserved identities of older
  // sources, including already formed settlements in existing campaigns.
  if(x.civic){
   b.entities[steward].links.push({kind:'actor',id:steward},{kind:'entity',id:town},{kind:'entity',id:council});
   const agency=b.actors[steward].agency;
   agency.civilianStewardship=[town];agency.shareable=[rg,townFact,councilFact,stewardFact];
   b.targets[base+'-greet-steward']={location:town,progress:0,social:{npc:steward,kind:'greet',seconds:10}};
   const order=(kind,fields,description)=>({location:town,progress:0,militaryRoutine:true,context:{description,seconds:300,cost:0,dc:1,uses:1,requiresKnowledge:[councilFact],successFacts:[]},warfare:{kind,settlement:town,org:council,...fields}});
   b.targets[base+'-release-surplus']=order('release-surplus',{amount:4},'Release surplus grain to the council market without breaching the public reserve.');
   b.targets[base+'-relief']=order('relief',{amount:2},'Transfer council grain to the public granary when local provisions are low.');
   b.targets[base+'-resettle']=order('resettle',{count:2},'Help displaced households return when conditions permit.');
   // Actual harvest replenishes finite stock. No coins are created by
   // releasing grain, nor can the council spend more than it has earned.
   b.targets[base+'-buy-grain'].goods.uses=1000;
   b.targets[base+'-buy-grain'].goods.tradeStudy={profession:'commerce',skill:'accounting',challenge:30};
   b.targets[base+'-sell-mineral'].goods.tradeStudy={profession:'commerce',skill:'accounting',challenge:40};
   const bio=base+'-steward-history',bioFact=add(bio,'archive',x.steward+' Service Record',x.steward+' learned local administration through years of public granary service.');
   b.facts[bioFact].discovery='narrative';b.entities[bio].links.push({kind:'actor',id:steward},{kind:'entity',id:town});
   b.actors[steward].knowledge.push(bioFact);agency.shareable.push(bioFact);
   b.backgrounds={[steward]:{events:[{fact:bioFact,ageSeconds:26*365*86400}],careers:{governance:{fact:bioFact,record:{cp:12,skills:['administration'],qualifications:[],reputation:8}}},proofs:[]}};
   b.targets[base+'-granary-work']={location:town,progress:0,profession:{kind:'apprentice',profession:'governance',minimumCP:0,cost:1,seconds:1800,dc:1,cp:1,uses:60,requiresSkills:[],requiresQualifications:[],skill:'administration',requiresKnowledge:[councilFact],wage:1,fee:0,employer:council,reputation:0,development:{skills:['administration'],challenge:40}}};
  }
  if(x.workshop){
   const refined=base+'-refined-template',tool=base+'-tool-template',refine=base+'-refine',fabricate=base+'-fabricate',appraise=base+'-appraise-mineral',analysis=base+'-appraise-town',appraisalFact=b.targets[appraise].goods.appraisal.fact;
   // A local training and workshop opportunity uses the same profession
   // and material owners as the mainland. No free ore, mastery or tools.
   const training=(profession,skill)=>({location:town,progress:0,profession:{kind:'apprentice',profession,minimumCP:0,cost:1,seconds:1800,dc:1,cp:1,uses:60,requiresSkills:[],requiresQualifications:[],skill,requiresKnowledge:[councilFact],wage:0,fee:0,employer:council,reputation:0,development:{skills:[skill],challenge:35}}});
   b.targets[base+'-survey-training']=training(e.mineralAppraisal.profession,e.mineralAppraisal.skill);
   b.targets[base+'-smith-training']=training('smithing','forging');
   b.targets[analysis]={...structuredClone(b.targets[appraise]),location:town};
   const m=b.items[ore].material;
   b.items[refined]={name:name+' Refined Crystal',kind:'material',material:{grade:m.grade,rarity:m.rarity,purity:95,condition:100,origin:town,properties:{...m.properties},traits:['spatially resonant'],form:'refined crystal',unit:'piece',category:'mineral',unitMass:5}};
   b.items[tool]={name:name+' Resonant Engraving Tool',kind:'tool'};
   b.recipes??={};
   b.recipes[refine]={inputs:{[ore]:2},outputs:{[refined]:20},tools:{},failure:{},creation:{profession:'smithing',skills:['forging'],challenge:30,knowledge:[appraisalFact],process:{measured:true,purity:95,recovery:90}}};
   // The actual refined lot is selected by the ordinary workshop planner,
   // not the unowned output template; its measured properties determine
   // the tool's realised quality and capabilities.
   b.recipes[fabricate]={inputs:{crystal:2},outputs:{[tool]:1},tools:{},failure:{},creation:{profession:'smithing',skills:['forging'],challenge:35,knowledge:[appraisalFact],alternatives:{crystal:{unit:'piece',category:'mineral',form:'refined crystal',minimumPurity:60,properties:{hardness:10,resonance:10}}},properties:{hardness:['crystal'],resonance:['crystal']}}};
   for(const recipe of [refine,fabricate])b.targets[recipe]={location:town,progress:0,goods:{kind:'craft',recipe,cost:2,seconds:600,dc:8,uses:60,requiresKnowledge:[councilFact,appraisalFact]}};
   if(x.commerce){
    // The council trades real crafted stock, never the output templates.
    // Reciprocal quotations share a scarcity curve but retain a spread.
    const quote=(kind,item,design,quantity,price,stockTarget)=>({location:town,progress:0,goods:{kind,item,vendor:council,quantity,price,cost:0,seconds:60,dc:0,uses:1000,requiresKnowledge:[councilFact],creationSupply:{design,minimumQuality:1},market:{stockTarget,minPercent:70,maxPercent:140},tradeStudy:{profession:'commerce',skill:'accounting',challenge:35}}});
    b.targets[base+'-buy-refined']=quote('buy',refined,refine,2,4,8);
    b.targets[base+'-sell-refined']=quote('sell',refined,refine,2,2,8);
    b.targets[base+'-buy-tool']=quote('buy',tool,fabricate,1,7,2);
    b.targets[base+'-sell-tool']=quote('sell',tool,fabricate,1,4,2);
   }
   if(x.artisan){
    const artisan=base+'-artisan',bio=add(artisan,'person',x.artisan,x.artisan+' is a resident mineral worker with experience in surveying, crystal refinement and toolmaking.');
    b.facts[bio].discovery='narrative';b.entities[artisan].links.push({kind:'actor',id:artisan},{kind:'entity',id:town});
    b.actors[artisan]={controller:'world',location:town,mana:100,attribute:26,proficiency:3,knowledge:[bio,rg,townFact,councilFact,af,df],living:ordinaryHuman(x.artisan),agency:{personality:{ambition:55+digest[15]%26,diligence:75,caution:60,compassion:45,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[bio,townFact,councilFact,df],carePolicy:'open',routine:{interval:1800,nextAt:e.opensAt+600},livelihood:{coinReserve:0,stock:{[ore]:2,[refined]:2,[tool]:1},opportunities:{[base+'-gather']:df,[analysis]:df,[refine]:councilFact,[fabricate]:councilFact}}}};
    // The finished tool is the artisan's intended product, not a
    // permanent personal reserve. His independent recurring sale can
    // execute only when the existing market has funds for a real lot.
    if(x.commerce)b.actors[artisan].agency.goals.push({id:'sell-workshop-output',intent:'sell',targetId:base+'-sell-tool',motive:'growth',priority:70,repeat:true,done:false,cooldown:1800});
    b.lifecycles[artisan]={ageSeconds:39*365*86400};b.accounts.push(artisan);b.stocks[artisan]={};
    b.backgrounds[artisan]={events:[{fact:bio,ageSeconds:33*365*86400}],careers:{smithing:{fact:bio,record:{cp:14,skills:['forging'],qualifications:[],reputation:10}},[e.mineralAppraisal.profession]:{fact:bio,record:{cp:7,skills:[e.mineralAppraisal.skill],qualifications:[],reputation:5}}},proofs:[]};
    b.targets[base+'-greet-artisan']={location:town,progress:0,social:{npc:artisan,kind:'greet',seconds:10}};
   }
  }
 }
 if(e.ecology){
  const {producer,grazer,exposure}=e.ecology,plant=base+'-flora',animal=base+'-grazer',food=base+'-food',shelter=base+'-shelter';
  const pf=add(plant,'species',producer,'An edible native producer adapted to this realm; harvesting removes living population.');
  const gf=add(animal,'species',grazer,'A native grazer dependent on the local producer population.');
  const sf=add(shelter,'site',name+' Sheltered Refuge','A sheltered local resting site, away from direct frontier exposure.');
  // Residents know their established local refuge; visitors still survey it.
  if(e.community?.artisan&&b.actors?.[base+'-artisan'])b.actors[base+'-artisan'].knowledge.push(sf);
  // Adaptation uses the already stable frontier digest and its actual
  // environment, not a fresh roll when an individual is encountered.
  const resonant=['rich','extreme'].includes(e.profile.aether)&&digest[7]%3!==0;
  const naturalAbility={name:resonant?grazer+' Resonant Horn Pulse':grazer+' Horn Ram',damage:14+digest[8]%7,channel:resonant?'magical':'kinetic',cost:3+digest[9]%3,recovery:25+digest[10]%11,part:'horns'};
  b.wildSpecies={[plant]:{fact:pf,family:'frontier-producer',fieldProfile:fieldProfile('producer','colony',0,0,1,0,0)},[animal]:{fact:gf,family:'frontier-grazer',fieldProfile:fieldProfile('grazer','herd',2,3,resonant?2:1,1,1),naturalAbility}};
  // Real cohort ecology: producer and grazer compete for finite capacity;
  // shortage and starvation use the existing daily pressure law.
  b.biospheres[region]={capacity:100,populations:{[plant]:40+digest[5]%11,[animal]:8+digest[6]%5},reproduction:{[plant]:3,[animal]:1},diet:{[animal]:{prey:plant,daily:2}},pressure:{cohorts:{[animal]:4},starveAfter:3,loss:2,migration:[]}};
  b.items[food]={name:producer+' provisions',kind:'food'};
  b.targets[base+'-survey-site'].context.successFacts.push(pf,gf,sf);
  b.targets[base+'-survey-site'].physical.onSuccess.damage=exposure;
  b.targets[base+'-survey-site'].physical.onFailure.damage=exposure+4;
  b.targets[base+'-gather'].physical.onSuccess.damage=exposure;
  b.targets[base+'-forage']={location:landing,progress:0,goods:{kind:'gather',item:food,quantity:2,harvest:{species:plant,individuals:2},cost:1,seconds:300,dc:8,uses:1000,requiresKnowledge:[pf]},physical:{requires:['grip'],onSuccess:{damage:Math.ceil(exposure/2),damageKind:'environment'},onFailure:{damage:exposure,damageKind:'environment'}}};
  // Optional renewable material from the SAME finite producer cohort.
  // Material traits are formed once from environment and stable digest.
  if(e.ecology.fibre){
   const x=e.ecology.fibre,item=base+'-fibre',reserve=12+digest[13]%5;
   const material={grade:1+digest[14]%3,rarity:digest[15]<24?'rare':digest[15]<100?'uncommon':'common',purity:60+digest[16]%31,condition:85+digest[17]%16,origin:landing,properties:{tensile:20+digest[18]%41+(e.profile.fabric==='dense'?10:0),resonance:10+digest[19]%31+(['rich','extreme'].includes(e.profile.aether)?15:0)},traits:['native botanical fibre'],form:'fibre',unit:'piece',category:'botanical',source:plant};
   b.items[item]={name:x.name,kind:'material',material};
   // Both edible and craft harvests respect the shared reserve.
   b.targets[base+'-forage'].goods.harvest.reserve=reserve;
   b.targets[base+'-harvest-fibre']={location:landing,progress:0,goods:{kind:'gather',item,quantity:2,harvest:{species:plant,individuals:2,reserve},cost:1,seconds:120,dc:8,uses:1000,requiresKnowledge:[pf]},physical:{requires:['grip'],onSuccess:{damage:Math.ceil(exposure/2),damageKind:'environment'},onFailure:{damage:exposure,damageKind:'environment'}}};
   if(x.appraisal)installResourceAppraisal(b,add,base,landing,{item,suffix:'fibre',finding:base+'-fibre-properties',name:x.name+' Material Analysis',summary:'Professional analysis identifies the fibre’s intrinsic quality and material performance.',fields:['grade','purity','properties'],knowledge:pf,appraisal:x.appraisal});
  }
  b.targets[base+'-rest']={location:landing,progress:0,healthCare:{kind:'rest',cost:0,seconds:1800,hp:12,uses:24,knowledge:sf}};
  b.targets[base+'-recover-mana']={location:landing,progress:0,healthCare:{kind:'rest',cost:0,seconds:1800,hp:0,uses:1,manaRecovery:{amount:25,ceiling:100}}};
  if(e.ecology.embodied){
   const creature=base+'-resident',ruinResident=e.ruin?.resident,last=layout.length-1,range=ruinResident?chamberId(base,last):landing,refuge=ruinResident?chamberId(base,layout[last].parent):base+'-den',trophy=base+'-hide';
   const cf=add(creature,'creature',grazer+' of '+name,'An independent individual of the local grazing population.');
   if(!ruinResident){add(refuge,'wilderness',name+' Grazing Refuge','A protected native feeding and resting site.');b.worldScopes[region].locations.push(refuge);}
   b.actors??={};Object.assign(b.actors,{[creature]:{controller:'world',location:range,mana:80,attribute:18,proficiency:3,knowledge:[pf,gf,cf],living:{...ordinaryHuman(grazer+' of '+name),origin:'wildlife',health:{hp:60,maxHp:60,injuries:[]}},wildlife:{species:animal,region,anatomy:['head','torso','legs','horns'],aggressive:false},agency:{personality:{ambition:15,diligence:65,caution:80,compassion:20,sociability:10},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'never',routine:{interval:60,nextAt:e.opensAt}}}});
   b.lifecycles??={};b.lifecycles[creature]={ageSeconds:3*365*86400};
   installWildlifeInstinct(b,creature,base+'-instinct',range,refuge,(from,to,seconds)=>({location:from,progress:0,travel:{to,cost:0,seconds,requires:['walk']}}),{mealInterval:43200,mealSize:1,feedCost:1,feedSeconds:300,retreatBelow:40,returnAbove:80,warningSeconds:60,restHp:15,restSeconds:1200,travelSeconds:90,feedDescription:'Browse available native producers in the sheltered refuge.'});
   // One actual carcass recovery, tied to the killer's resolved fatal strike.
   b.items[trophy]={name:grazer+' hide',kind:'material',material:{grade:2,rarity:'uncommon',purity:75,condition:100,origin:landing,properties:{hardness:18,resonance:25},traits:['native hide'],form:'hide'}};
   b.targets[base+'-recover-hide']={location:range,progress:0,goods:{kind:'gather',cost:0,seconds:60,dc:0,uses:1,item:trophy,quantity:1,carcass:{actor:creature,species:animal},requiresKnowledge:[gf]}};
  }
 }
 return {base,out,b};
}
const existing=(s,k)=>k==='entities'||k==='facts'?s.world?.[k]:['items','recipes','stocks'].includes(k)?s.goods?.[k]:k==='accounts'?s.economy?.balances:s[k];
// Reserve generated identities while a source is latent. Existing output
// is never replaced: stocks, progress, facts and ecological history persist.
export function validateEmergences(s){
 const keys=new Set();
 for(const [origin,a] of Object.entries(s.dimensionalAnchors??{})){
  if(!own(a,'emergence'))continue;
  if(!validEmergence(a.emergence)||(s.dimensionalLaws?.[a.law]?.maxAttainment??0)<10||keys.has(a.emergence.key))throw Error('invalid natural rift emergence');
  if(a.emergence.community?.workshop&&(!a.emergence.measuredMinerals||!a.emergence.mineralAppraisal||!s.economy?.professions?.smithing?.skills.includes('forging')))throw Error('invalid frontier workshop');
  if(a.emergence.community?.civic&&(!s.economy?.professions?.commerce?.skills.includes('accounting')||!s.economy?.professions?.governance?.skills.includes('administration')))throw Error('invalid frontier civic professions');
  const appraisal=a.emergence.ecology?.fibre?.appraisal;
  if(appraisal&&!s.economy?.professions?.[appraisal.profession]?.skills.includes(appraisal.skill))throw Error('invalid frontier fibre appraisal profession');
  const mineralAppraisal=a.emergence.mineralAppraisal;
  if(mineralAppraisal&&!s.economy?.professions?.[mineralAppraisal.profession]?.skills.includes(mineralAppraisal.skill))throw Error('invalid frontier mineral appraisal profession');
  keys.add(a.emergence.key);
  const {out,b}=batchFor(s,origin,a),formed=own(s.dimensionalRifts,out);
  // The combined authoring package must fit the existing atomic registration
  // limit before a latent source can be accepted.
  if(Object.values(b).reduce((n,v)=>n+Object.keys(v).length,0)>100)throw Error('natural frontier exceeds registration capacity');
  if(formed&&s.time<a.emergence.opensAt)throw Error('premature natural rift emergence');
  for(const [k,entries] of Object.entries(b))for(const id of k==='accounts'?entries:Object.keys(entries))if(own(existing(s,k),id)!==formed)throw Error('natural rift identity conflict');
  if(formed)for(const suffix of [...(a.emergence.secondaryVein?['secondary-mineral']:[]),...(mineralAppraisal||a.emergence.measuredMinerals?['ore']:[])]){
   const id='natural-'+a.emergence.key+'-'+suffix;if(JSON.stringify(s.goods.items[id])!==JSON.stringify(b.items[id]))throw Error('invalid generated mineral provenance');
  }
  if(formed)for(const [id,r] of Object.entries(b.dimensionalRifts)){
   const actual=s.dimensionalRifts[id];if(actual.law!==r.law||actual.from!==r.from||actual.to!==r.to||actual.fact!==r.fact||actual.opensAt!==r.opensAt)throw Error('invalid natural rift provenance');
  }
 }
}
export function advanceRiftEmergence(s,register){
 for(const [origin,a] of Object.entries(s.dimensionalAnchors??{}).sort(([x],[y])=>x.localeCompare(y))){
  const e=a.emergence;if(!e||s.time<e.opensAt||own(s.dimensionalRifts,'natural-'+e.key+'-out')||annihilatedLocation(s,a.location)||e.destination&&annihilatedLocation(s,s.dimensionalAnchors[e.destination]?.location))continue;
  // Respect the existing technical scope limit rather than crashing an
  // otherwise valid action. The source remains latent if capacity is full.
  if(!e.destination&&!hasWorldScopeCapacity(s,3,e.ecology?2:0))continue;
  const {base,b}=batchFor(s,origin,a);register(s,b);
  // This isolated new habitat did not participate in the preceding global
  // daily update. Catch up only its own elapsed days since actual formation.
  if(!e.destination&&e.ecology)advanceNaturalEcology(s,e.opensAt,new Set([base+'-region']));
  if(e.community)advanceCivilians({...s,time:e.opensAt},s,new Set([base+'-town']));
 }
}
export function localSurveyOptions(s,actorId){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).filter(([targetId,t])=>{const c=t.context;return c?.sharedSurvey===true&&!t.secret&&!t.opportunity&&territorySurveyAllowed(s,actorId,targetId,c.seconds)&&t.location===a.location&&c.uses&&c.successFacts.some(k=>!a.knowledge.includes(k))&&c.requiresKnowledge.every(k=>a.knowledge.includes(k))&&a.mana>=c.cost&&(!c.riftSurvey||canCrossRift(s.dimensionalRifts[c.riftSurvey],s.time,c.seconds));}).map(([targetId,t])=>({targetId,description:t.context.description,seconds:t.context.seconds,cost:t.context.cost}));
}
export function surveyGoals(s,actorId){
 const a=s.actors[actorId],p=a.agency.personality;
 if(p.ambition<p.caution||a.living.health.hp<=20)return [];
 return localSurveyOptions(s,actorId).map(({targetId})=>({id:targetId,source:'rift-survey',targetId,intent:'attempt',motive:'growth',priority:5,repeat:false,done:false}));
}

// Existing local survey knowledge reveals actionable resources and refuge,
// not exact hidden populations or an automatic right to cross the aperture.
export function localPassageOptions(s,actorId){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).filter(([,t])=>t.location===a.location&&t.travel?.rift&&a.knowledge.includes(t.travel.knowledge)).map(([targetId,t])=>{
  const r=s.dimensionalRifts[t.travel.rift],w=riftWindow(r,s.time),p=prepareTravel(a,t,s),reason=p.reason??(a.mana<t.travel.cost?'mana':null);
  return {targetId,intent:'move',rift:t.travel.rift,to:t.travel.to,seconds:t.travel.seconds,cost:t.travel.cost,...w,available:!reason,...(reason?{reason}:{})};
 });
}
export function frontierOptions(s,actorId){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 const options=[];
 for(const [id,region] of Object.entries(s.worldScopes??{})){
  if(region.kind!=='region'||!id.startsWith('natural-')||!id.endsWith('-region')||!region.locations.includes(a.location)||!a.knowledge.includes(region.fact))continue;
  const base=id.slice(0,-7);
  const ordinary=['gather','gather-secondary','appraise-mineral','appraise-secondary','forage','harvest-fibre','appraise-fibre','rest','recover-mana','recover-fragment','enter-ruin','leave-ruin','enter-town','leave-town','buy-grain','sell-mineral'].map(suffix=>base+'-'+suffix);
  // Later GM-authored rooms use the same persistent region and passage
  // owners. The initial procedural generation bound is not a dungeon limit.
  const additions=Object.entries(s.targets).filter(([id,t])=>t.location===a.location&&!t.secret&&(
   t.travel&&region.locations.includes(t.travel.to)&&(id.startsWith(base+'-enter-chamber-')||id.startsWith(base+'-leave-chamber-'))||
   t.goods?.kind==='gather'&&id.startsWith(base+'-recover-chamber-'))).map(([id])=>id);
  for(const targetId of new Set([...ordinary,...additions])){
   const t=s.targets[targetId],g=t?.goods,c=t?.healthCare;
   if(!t||t.secret||t.location!==a.location)continue;
   if(g&&g.uses&&g.requiresKnowledge.every(k=>a.knowledge.includes(k))&&(g.kind!=='appraise'||!!s.goods.stocks[actorId]?.[g.item]&&!a.knowledge.includes(g.appraisal.fact)))options.push({targetId,intent:g.kind,item:g.item,seconds:g.seconds,cost:g.cost,...(g.price?{price:g.price}: {})});
   if(c&&c.uses&&(!c.knowledge||a.knowledge.includes(c.knowledge)))options.push({targetId,intent:'rest',seconds:c.seconds,cost:c.cost});
   if(t.travel&&(!t.travel.knowledge||a.knowledge.includes(t.travel.knowledge)))options.push({targetId,intent:'move',to:t.travel.to,seconds:t.travel.seconds,cost:t.travel.cost});
  }
 }
 return options;
}
// An experienced explorer can undertake a small independent expedition
// using only local observations, carried supplies and the public window.
// No remote inventory inspection, automatic companions or quest tracker.
// A local return tree is derived from the actual authored passage actions.
// No saved quest cursor: discovery and location are the explorer's progress.
function interiorExpedition(s,actorId,base,region,anchor,goal){
 const a=s.actors[actorId],h=a.living.health,p=a.agency.personality,known=k=>a.knowledge.includes(k),location=a.location,landing=base+'-landing',root=base+'-ruin',town=base+'-town',interval=a.agency.routine?.interval??0;
 const back=s.targets[base+'-pass-back'],window=riftWindow(s.dimensionalRifts[back.travel.rift],s.time);
 const isRoom=loc=>region.locations.includes(loc)&&(loc===root||loc.startsWith(base+'-chamber-'));
 const suffix=loc=>loc===root?'ruin':loc.slice(base.length+1);
 const exit=loc=>base+'-leave-'+(loc===town?'town':suffix(loc));
 const enters=loc=>frontierRoutes.filter(([,t])=>t.location===loc&&isRoom(t.travel.to)&&known(t.travel.knowledge));
 const frontierRoutes=Object.entries(s.targets).filter(([id,t])=>id.startsWith(base+'-enter-')&&!t.secret&&t.travel&&region.locations.includes(t.travel.to));
 const surveys=loc=>Object.entries(s.targets).filter(([id,t])=>id.startsWith(base+'-survey-')&&!t.secret&&t.location===loc&&t.context?.sharedSurvey&&t.context.siteSurvey===base+'-region');
 // New local surveys can reveal later openings even after the original
 // survey is complete. Iterate only through disclosed connected rooms.
 function unfinished(loc){
  const seen=new Set(),pending=[loc];
  while(pending.length){
   const room=pending.pop();if(seen.has(room))continue;seen.add(room);
   if(surveys(room).some(([,t])=>t.context.uses&&t.context.requiresKnowledge.every(known)&&t.context.successFacts.some(k=>!known(k))))return true;
   for(const [,t] of enters(room))pending.push(t.travel.to);
  }
  return false;
 }
 function reserve(loc){
  let mana=back.travel.cost,seconds=back.travel.seconds+interval;
  const seen=new Set();
  while(loc!==landing){
   if(seen.has(loc)||!region.locations.includes(loc))return null;seen.add(loc);
   const t=s.targets[exit(loc)];if(!t?.travel||t.secret||t.location!==loc||t.travel.knowledge&&!known(t.travel.knowledge))return null;
   mana+=t.travel.cost;seconds+=t.travel.seconds+interval;loc=t.travel.to;
   if(!Number.isSafeInteger(mana)||!Number.isSafeInteger(seconds))return null;
  }
  return {mana,seconds};
 }
 const fits=(loc,cost,seconds)=>{const z=reserve(loc);return !!z&&window.schedule==='open'&&a.mana>=z.mana+cost+2&&window.windowClosesAt-s.time>=z.seconds+seconds+2*interval;};
 const healthy=h.hp>Math.ceil(h.maxHp/2);
 if(location===landing){
  if(p.ambition<85||!healthy)return [];
  const entry=s.targets[base+'-enter-ruin'];
  if(entry&&known(entry.travel.knowledge)&&unfinished(root)&&fits(root,entry.travel.cost+2,entry.travel.seconds+24))return goal(base+'-enter-ruin','move','growth',65);
  return [];
 }
 if(!isRoom(location)&&location!==town)return [];
 const leave=exit(location),route=s.targets[leave];
 if(!route||prepareTravel(a,route,s).reason||a.mana<route.travel.cost)return [];
 // Once inside, safe retreat applies even to a less ambitious explorer
 // who entered on another goal or whose access window has since closed.
 if(healthy&&p.ambition>=85&&isRoom(location)){
  const localIds=new Set(surveys(location).map(([id])=>id));
  const survey=localSurveyOptions(s,actorId).find(x=>localIds.has(x.targetId)&&fits(location,x.cost,x.seconds));
  if(survey)return goal(survey.targetId,'attempt','growth',75);
  for(const [targetId,t] of enters(location))if(unfinished(t.travel.to)&&fits(t.travel.to,t.travel.cost+2,t.travel.seconds+24))return goal(targetId,'move','growth',70);
  const stock=s.goods.stocks[actorId];
  for(const [id,t] of Object.entries(s.targets)){
   const g=t.goods;
   if((id===base+'-recover-fragment'||id.startsWith(base+'-recover-chamber-'))&&!t.secret&&t.location===location&&g?.kind==='gather'&&g.uses&&g.requiresKnowledge.every(known)&&!(stock[g.item]>0)&&(s.goods.stocks[g.vendor]?.[g.item]??0)>=g.quantity&&fits(location,g.cost,g.seconds))return goal(id,'gather','growth',70);
  }
 }
 return goal(leave,'move','survival',100);
}
function expeditionGoals(s,actorId){
 const a=s.actors[actorId],p=a.agency.personality,h=a.living.health,stock=s.goods?.stocks?.[actorId];
 if(!stock||!a.career?.adventuring?.skills.includes('fieldcraft')||!h.hp)return [];
 const goal=(targetId,intent,motive,priority)=>[{id:targetId,source:'frontier-provision',targetId,intent,motive,priority,repeat:false,done:false}];
 for(const [source,anchor] of Object.entries(s.dimensionalAnchors??{})){
  if(!anchor.emergence?.walkable)continue;
  const base='natural-'+anchor.emergence.key,landing=base+'-landing',region=s.worldScopes?.[base+'-region'];
  if(!region)continue;
  if(a.location===anchor.location){
   const t=s.targets[base+'-pass-out'],pass=localPassageOptions(s,actorId).find(x=>x.targetId===base+'-pass-out');
   if(p.ambition>=70&&p.diligence>=50&&h.hp>=Math.ceil(h.maxHp*0.8)&&!a.knowledge.includes(region.fact)&&pass?.available&&a.mana>=2*t.travel.cost+4&&pass.windowClosesAt-s.time>=Math.max(40,160+4*(a.agency.routine?.interval??0)))return goal(pass.targetId,'move','growth',45);
   continue;
  }
  if(a.location!==landing){if(region.locations.includes(a.location)){const interior=interiorExpedition(s,actorId,base,region,anchor,goal);if(interior.length)return interior;}continue;}
  const back=base+'-pass-back',route=s.targets[back],known=a.knowledge.includes(route.travel.knowledge),pass=known&&localPassageOptions(s,actorId).find(x=>x.targetId===back),surveys=localSurveyOptions(s,actorId),interval=a.agency.routine?.interval??0;
  // Discover the exit while it is locally observable. A lost window
  // leaves the actor in the actual realm until a real route reopens.
  if(!known&&surveys.some(x=>x.targetId===base+'-survey-back'))return goal(base+'-survey-back','attempt','growth',80);
  const surveyed=a.knowledge.includes(region.fact),gather=s.targets[base+'-gather'].goods;
  if(pass?.available&&(h.hp<=Math.ceil(h.maxHp/2)||a.mana<route.travel.cost+3||surveyed&&(stock[gather.item]??0)>=gather.quantity||pass.windowClosesAt-s.time<route.travel.seconds+interval+(surveyed?gather.seconds:6)))return goal(back,'move','survival',100);
  if(!surveyed&&surveys.some(x=>x.targetId===base+'-survey-site'))return goal(base+'-survey-site','attempt','growth',60);
  if(surveyed&&pass?.available){const interior=interiorExpedition(s,actorId,base,region,anchor,goal);if(interior.length)return interior;}
  if(surveyed&&pass?.available&&h.hp>Math.ceil(h.maxHp/2)&&a.mana>=route.travel.cost+gather.cost&&!(stock[gather.item]>0)&&pass.windowClosesAt-s.time>=gather.seconds+interval+route.travel.seconds)return goal(base+'-gather','gather','growth',60);
  if(pass?.available)return goal(back,'move','survival',90);
  // A separately funded, known engineered return service can evacuate
  // the traveller even while the natural passage is closed. No remote
  // activation, free fares, waived capacity or manufactured rescue.
  const rescue=Object.entries(s.targets).find(([,t])=>!t.secret&&t.location===a.location&&t.travel?.to===anchor.location&&t.dimensionalGateAccess&&!prepareGateTravel(s,actorId,t)?.reason);
  if(rescue)return goal(rescue[0],'move','survival',100);
  const options=frontierOptions(s,actorId),rest=options.find(x=>x.targetId===base+'-recover-mana'),shelter=options.find(x=>x.targetId===base+'-rest');
  if(rest&&a.mana<route.travel.cost+2)return goal(rest.targetId,'rest','survival',90);
  if(shelter&&h.hp<Math.ceil(h.maxHp*0.8))return goal(shelter.targetId,'rest','survival',85);
 }
 return [];
}
export function frontierProvisionGoals(s,actorId){
 const a=s.actors[actorId],p=a.agency.personality,stock=s.goods?.stocks?.[actorId],h=a.living.health;
 // Established local workers can recover between real paid operations.
 // Travel and care still resolve through the ordinary scheduler and owners.
 if(a.agency.livelihood&&actorId.startsWith('natural-')&&actorId.endsWith('-artisan')){
  const base=actorId.slice(0,-'-artisan'.length),region=s.worldScopes?.[base+'-region'];
  if(region?.locations.includes(a.location)&&h.hp){
   const candidates=[...(h.hp<Math.ceil(h.maxHp*0.75)?[base+'-rest']:[]),...(a.mana<25?[base+'-recover-mana']:[])];
   for(const targetId of candidates){
    const t=s.targets[targetId],care=t?.healthCare;
    if(care?.uses&&(!care.knowledge||a.knowledge.includes(care.knowledge)))return [{id:targetId,source:'frontier-provision',targetId,intent:'rest',motive:'survival',priority:95,repeat:false,done:false}];
   }
  }
 }
 const expedition=expeditionGoals(s,actorId);
 if(expedition.length)return expedition;
 if(!stock||h.hp<Math.ceil(h.maxHp*0.9)||a.mana<1)return [];
 return frontierOptions(s,actorId).filter(o=>{
  const g=s.targets[o.targetId].goods;
  // A small personal reserve, not a compulsory hunger track or endless
  // extraction. Cautious actors leave a living producer reserve.
  return g?.harvest&&p.diligence>=40&&(stock[g.item]??0)<2&&untrackedPopulation(s,Object.keys(s.biospheres).find(k=>s.worldScopes[k].locations.includes(a.location)),g.harvest.species)>=g.harvest.individuals+(p.caution>=50?4:0);
 }).map(({targetId})=>({id:targetId,source:'frontier-provision',targetId,intent:'gather',motive:'survival',priority:15,repeat:true,done:false}));
}

function encounterId(creature,visitor){return 'frontier-enc-'+createHash('sha256').update(JSON.stringify([creature,visitor])).digest('hex').slice(0,32);}
export function advanceFrontierEncounters(s,actorId,register){
 const a=s.actors[actorId];if(!a?.living?.health.hp||a.wildlife||s.lifecycles?.[actorId]?.death)return;
 for(const [creature,x] of Object.entries(s.actors)){
  if(!creature.startsWith('natural-')||!creature.endsWith('-resident')||!x.wildlife?.instinct||!x.living.health.hp||s.lifecycles?.[creature]?.death||x.location!==a.location||x.location!==x.wildlife.instinct.range)continue;
  const fact=s.wildSpecies[x.wildlife.species].fact;if(!a.knowledge.includes(fact))continue;
  const id=encounterId(creature,actorId),attack=id+'-strike',defend=id+'-defend';
  if(own(s.targets,attack)||own(s.targets,defend))continue;
  const strike=(who,opponent,damage,requiresKnowledge,fatal)=>({location:a.location,progress:0,context:{actorId:who,description:'A direct strike in a local wildlife encounter.',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge,successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',fatal,repeatable:true}});
  register(s,{targets:{[attack]:strike(actorId,creature,18,[fact],true),[defend]:strike(creature,actorId,12,[],!!s.lifecycles?.[actorId])}});
  x.agency.goals.push({id:defend,intent:'attempt',targetId:defend,motive:'survival',priority:95,repeat:true,done:false,cooldown:5});
 }
}
export function frontierEncounters(s,actorId){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 const result=[];
 for(const [creature,x] of Object.entries(s.actors)){
  if(!creature.startsWith('natural-')||!creature.endsWith('-resident')||!x.wildlife?.instinct||x.location!==a.location||!x.living.health.hp||s.lifecycles?.[creature]?.death||!a.knowledge.includes(s.wildSpecies[x.wildlife.species].fact))continue;
  const attack=encounterId(creature,actorId)+'-strike';
  result.push({creature,name:x.living.name,disposition:x.wildlife.aggressive?'territorial':'wary',...(s.targets[attack]?.context.actorId===actorId?{strike:attack}:{})});
 }
 return result;
}
