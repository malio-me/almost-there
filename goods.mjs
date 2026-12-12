import {localCalendarDate} from './immersion.mjs';
import {protectedFreightStock,institutionalStockAt,localInstitutionalStorage} from './institutional-freight.mjs';
import {validateFacilityTitle} from './facility-title.mjs';
import {validateMaterial,validRecipeInputs,validateCreation,validateCreatedItem,prepareCreation,finishCreation,resolveCreationMaterials,chooseNpcCreationMaterials,facilityView,creationGradeName,retainedToolCapability} from './material-creation.mjs';
import {validateCommissions,prepareCommission,prepareCommissionSale,applyCommissionAction,settleCommission,commissionView} from './workshop-commissions.mjs';
import {validCertification,validateDistinctions,prepareCertification,applyCertification,distinctionView} from './artisan-distinction.mjs';
import {hostInventoryView} from './runic-host.mjs';
import {validateEquipment,validEquipmentTarget,prepareEquipment,applyEquipment,equipmentView,equipmentCondition,validRepair,prepareRepair,restoreEquipment,spendEquipmentWear} from './crafted-equipment.mjs';
import {ecologyDepleted,regionAt,untrackedPopulation} from './world-scope.mjs';
import {validateCredential,hasCredential,advanceMastery,professionalPrecision,languageReady} from './professions.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const positive=x=>uint(x)&&x>0;
const kinds=['craft','buy','sell','gather','appraise','equip','unequip','repair','commission','cancel-commission','certify','read'];
const count=(m,k)=>own(m,k)?m[k]:0;
const empty=()=>({items:{},recipes:{},stocks:{}});
function quantities(g,m){return rec(m)&&Object.entries(m).every(([k,v])=>own(g.items,k)&&positive(v));}
// A shop offer may refer to a design rather than one immutable specimen.
 // Select only existing, qualifying portable creations in the actual vendor
 // stock. The same selection informs scarcity and the ordinary trade plan.
function creationSupplyItems(s,p,stockOwner=p.vendor){
 const x=p.creationSupply;
 return Object.keys(s.goods.stocks[stockOwner]??{}).filter(k=>{
  const c=s.goods.items[k]?.creationRecord;
  return c?.design===x.design&&!c.facility&&!c.residue&&c.quality>=x.minimumQuality;
 }).sort((a,b)=>s.goods.items[a].creationRecord.quality-s.goods.items[b].creationRecord.quality||a.localeCompare(b));
}
// Use the same concrete lot for local procurement and the actual trade.
export function creationSupplyItem(s,p,stockOwner=p.kind==='sell'?undefined:p.vendor){
 if(!stockOwner)return undefined;
 const equipped=new Set(Object.values(s.goods.equipment?.[stockOwner]??{}));
 return creationSupplyItems(s,p,stockOwner).find(k=>!equipped.has(k)&&count(s.goods.stocks[stockOwner],k)>=p.quantity);
}
// Prices are total lot prices. Only registered trade targets can opt in.
 // Exact integer arithmetic prevents price overflow. A sale values the stock
 // after delivery, so immediately reversing a purchase cannot mint profit.
export function marketPrice(s,p,estimate='local',stockOwner){
 if(!p.market)return p.price;
 const {stockTarget,minPercent,maxPercent}=p.market;
 let pct;
 if(estimate==='upper'||estimate==='lower')pct=estimate==='upper'?maxPercent:minPercent;
 else{
  // Measured processed lots contribute their actual remaining quantity,
  // while unique manufactured objects still contribute one each.
  const stock=(p.creationSupply?creationSupplyItems(s,p).reduce((sum,k)=>sum+BigInt(s.goods.stocks[p.vendor][k]),0n):BigInt(s.goods.stocks[p.vendor][p.item]??0))+(p.kind==='sell'?BigInt(p.quantity):0n),limit=2n*BigInt(stockTarget);
  pct=Number(200n-100n*(stock>limit?limit:stock)/BigInt(stockTarget));
 }
 // Value the actual selected specimen, not a generic recipe output.
 // The declared reference is a local commercial benchmark, not a grade ladder.
 // Bounds also constrain remote planning, even if no qualifying lot is offered.
 let adjusted=BigInt(pct);
 if(p.market.materialValue&&estimate==='local'){
  const item=p.creationSupply?creationSupplyItem(s,p,p.kind==='sell'?stockOwner:p.vendor):p.item,m=s.goods.items[item]?.material,v=p.market.materialValue;
  if(m)adjusted=adjusted*BigInt(m.properties[v.property]??0)*BigInt(m.purity)*BigInt(m.condition)/(BigInt(v.reference)*10000n);
  else adjusted=BigInt(maxPercent);
 }
 if((p.market.region||p.market.location)&&estimate==='local'){
  // Regional disruption affects opted-in quotations, not agreed fixed prices.
  const district=loc=>s.world?.entities[loc]?.links?.find(l=>l.kind==='entity'&&s.world.entities[l.id]?.kind==='kingdom')?.id;
  const kingdom=district(p.market.location),region=p.market.region??regionAt(s,p.market.location),local=loc=>loc===p.market.location||!!region&&regionAt(s,loc)===region||!!kingdom&&district(loc)===kingdom,settlements=Object.values(s.civilianSettlements??{}).filter(c=>local(c.location));
  const shortage=settlements.some(c=>c.shortageDays>0&&c.stability<70),damage=100-(s.worldScopes?.[region]?.terrainIntegrity??100);
  const war=Object.values(s.militaryFronts??{}).some(f=>local(f.location)&&s.militaryCampaigns?.[f.campaign]?.status==='active');
  const pressure=100+Math.floor(damage/2)+(shortage?15:0)+(war?20:0);
  adjusted=adjusted*BigInt(pressure)/100n;
 }
 // Seasonal supply is an authored property of this quotation, not a global
 // surcharge. Other seasons and calendars without a matching season are neutral.
 if(p.market.seasonPercent&&estimate==='local'){
  const season=localCalendarDate(s,p.market.location)?.season,percent=own(p.market.seasonPercent,season)?p.market.seasonPercent[season]:100;
  adjusted=adjusted*BigInt(percent)/100n;
 }
 adjusted=adjusted<BigInt(minPercent)?BigInt(minPercent):adjusted>BigInt(maxPercent)?BigInt(maxPercent):adjusted;
 return Number((BigInt(p.price)*adjusted+99n)/100n);
}
// Knowledge is owned by the actor, never by an inventory copy. Optional
// appraisal seals expose selected intrinsic fields only after the matching fact.
const fields=['grade','rarity','purity','condition','origin','traits','properties','category','source'];
function validateAppraisal(s,item){
 const seals=item.appraisal;
 if(seals===undefined)return;
 if(!item.material||item.creationRecord||!rec(seals)||!Object.keys(seals).length||Object.entries(seals).some(([field,fact])=>!(fields.includes(field)||field.startsWith('property-')&&own(item.material.properties,field.slice(9)))||!own(s.world?.facts,fact)||s.world.facts[fact].kind!=='fact'||s.world.facts[fact].discovery!=='resolved'))throw Error('invalid appraisal seals');
}
function visibleMaterial(item,knowledge){
 const m=structuredClone(item.material),seals=item.appraisal??{};
 for(const [field,fact] of Object.entries(seals))if(!knowledge.includes(fact)){
  if(field.startsWith('property-')){if(m.properties)delete m.properties[field.slice(9)];}
  else {delete m[field];if(field==='origin')delete m.source;}
 }
 return m;
}
// A market cannot reveal a sealed intrinsic attribute through its quote.
// Fixed-item offers must require every fact used by the valuation; processed
// creation supplies are immutable, unsealed specimens of the named design.
function validMaterialValue(s,p){
 const v=p.market.materialValue;if(v===undefined)return true;
 const item=s.goods?.items[p.item],m=item?.material;
 if(!rec(v)||Object.keys(v).some(k=>!['property','reference'].includes(k))||!id(v.property)||!positive(v.reference)||!m||item.kind!=='material'||p.huntContract)return false;
 if(p.creationSupply)return !!s.goods.recipes[p.creationSupply.design]?.creation?.process;
 if(!own(m.properties,v.property))return false;
 return ['properties','property-'+v.property,'purity','condition'].every(k=>!own(item.appraisal,k)||p.requiresKnowledge?.includes(item.appraisal[k]));
}
function appraisalDefinition(s,p){
 const a=p.appraisal,d=s.economy?.professions?.[a?.profession],item=s.goods?.items?.[p.item];
 return rec(a)&&Object.keys(a).every(k=>['profession','skill','minimumMastery','challenge','fact','tool','support'].includes(k))&&!!d&&d.skills.includes(a.skill)&&uint(a.minimumMastery)&&a.minimumMastery>=10&&a.minimumMastery<=100&&uint(a.challenge)&&a.challenge>=10&&a.challenge<=100&&!!item?.material&&Object.values(item.appraisal??{}).includes(a.fact)&&(a.tool===undefined||s.goods.items[a.tool]?.kind==='tool')&&(a.support===undefined||rec(a.support)&&Object.keys(a.support).length===2&&id(a.support.property)&&positive(a.support.minimum));
}
import {installHuntEquipmentTargets} from './hunt-crafting.mjs';
import {installCraftedMedicine,validMedicineSupply,selectMedicineDose,craftedManuscript,installCraftedManuscript,validManuscriptRead} from './field-items.mjs';
import {validateHuntContract,prepareHuntContract,cooperativeHunt} from './adventurer-contracts.mjs';
export function validateGoods(s){
 const g=s.goods;
 if(g!==undefined){
  if(!rec(g)||!rec(g.items)||!rec(g.recipes)||!rec(g.stocks))throw Error('invalid goods');
  for(const [k,v] of Object.entries(g.items)){if(!id(k)||!rec(v)||typeof v.name!=='string'||!v.name.trim()||!id(v.kind))throw Error('invalid item');validateMaterial(s,v);validateCreatedItem(s,k,v);validateFacilityTitle(s,k,v);validateAppraisal(s,v);}
  for(const [k,r] of Object.entries(g.recipes)){
   if(!id(k)||!rec(r)||!validRecipeInputs(s,r)||!quantities(g,r.outputs)||!Object.keys(r.outputs).length||!quantities(g,r.failure)||!quantities(g,r.tools))throw Error('invalid recipe');
   if(r.credential!==undefined)validateCredential(s,r.credential);
   if(r.manual!==undefined&&(!id(r.manual)||s.world?.facts[r.manual]?.kind!=='fact'))throw Error('invalid recipe manual');
   if([...Object.keys(r.outputs),...Object.keys(r.failure)].some(k=>g.items[k].creationRecord))throw Error('crafted identity cannot be reproduced');
   validateCreation(s,r);
  }
  for(const [k,m] of Object.entries(g.stocks))if(!id(k)||!quantities(g,m)||!own(s.actors,k)&&!own(s.world?.entities,k))throw Error('invalid stock');
 }
 validateEquipment(s);
 for(const t of Object.values(s.targets))if(own(t,'goods')){
  const p=t.goods;
  if(p)validateHuntContract(s,t);
  if(!rec(p)||!kinds.includes(p.kind)||!uint(p.cost)||!positive(p.seconds)||!uint(p.uses)||!uint(p.dc)||['travel','social','healthCare','nativePractice','nativeChallenge','profession','context'].some(k=>own(t,k)))throw Error('invalid goods target');
  // Finite authored theft transfers actual ordinary stock through the same
  // owner as trade. It is not a public gathering source or a new inventory.
  if(own(p,'theft')){
   const x=p.theft;
   if(p.kind!=='gather'||!rec(x)||Object.keys(x).length!==1||!id(x.actor)||!s.actors[x.actor]?.living||p.uses>1||!positive(p.dc)||!p.requiresKnowledge?.length||p.price!==0||!own(g?.items,p.item)||g.items[p.item].creationRecord||!positive(p.quantity)||!own(g.stocks,p.vendor)||own(s.actors,p.vendor)||['institution','market','rift','recipe','harvest','carcass','creationSupply','medicineSupply','tradeStudy'].some(k=>own(p,k))||!Object.entries(s.justiceActions??{}).some(([k,v])=>s.targets[k]===t&&v.kind==='offense'))throw Error('invalid theft target');
  }
  if(p.requiresKnowledge!==undefined&&(!Array.isArray(p.requiresKnowledge)||!p.requiresKnowledge.length||new Set(p.requiresKnowledge).size!==p.requiresKnowledge.length||p.requiresKnowledge.some(k=>!own(s.world?.facts,k))))throw Error('invalid goods knowledge requirement');
  // Authored practical commercial learning is optional, and never a
  // prerequisite for ordinary exchange or a source of automatic credentials.
  if(p.tradeStudy!==undefined){
   const x=p.tradeStudy,d=s.economy?.professions?.[x?.profession];
   if(!rec(x)||Object.keys(x).some(k=>!['profession','skill','challenge'].includes(k))||!['buy','sell'].includes(p.kind)||p.institution!==undefined||!id(x.profession)||!own(s.economy?.professions,x.profession)||!id(x.skill)||!d?.skills.includes(x.skill)||!uint(x.challenge)||x.challenge<10||x.challenge>100)throw Error('invalid trade study');
  }
  if(p.rift!==undefined){
   const d=s.dimensionalRifts?.[p.rift],endpoints=d?[s.dimensionalAnchors?.[d.from],s.dimensionalAnchors?.[d.to]]:[],site=endpoints.find(x=>x?.location===t.location);
   if(p.kind!=='gather'||!d||!site||!g.items[p.item]?.material)throw Error('invalid rift resource target');
   // Historical expedition access is the default. A separately authored
   // local claim needs genuine knowledge of the site and a real local route.
   if(own(p,'riftAccess')&&(p.riftAccess!=='local'||!p.requiresKnowledge?.includes(site.fact)))throw Error('invalid local rift resource access');
  }else if(own(p,'riftAccess'))throw Error('invalid local rift resource access');
  // Gathering equipment is reusable stock, not another progression system.
  if(own(p,'tools')&&(p.kind!=='gather'||!quantities(g,p.tools)||!Object.keys(p.tools).length||Object.keys(p.tools).some(k=>g.items[k].kind!=='tool')))throw Error('invalid gathering tools');
  if(p.kind!=='certify'&&own(p,'certification'))throw Error('invalid certification target');
  if(p.kind!=='repair'&&own(p,'repair'))throw Error('invalid repair target');
  if(p.kind!=='appraise'&&own(p,'appraisal'))throw Error('invalid appraisal target');
  if(p.creationSupply!==undefined){const x=p.creationSupply,r=g?.recipes[x?.design];if(!rec(x)||Object.keys(x).some(k=>!['design','minimumQuality'].includes(k))||!['buy','sell'].includes(p.kind)||!r?.creation||(r.creation.process?!positive(p.quantity)||p.quantity>(r.outputs[p.item]??0):p.quantity!==1)||p.medicineSupply||p.huntContract||r.creation.facility||r.creation.medicine||!own(r.outputs,p.item)||Object.keys(r.outputs).length!==1||!positive(x.minimumQuality)||x.minimumQuality>100)throw Error('invalid creation supply offer');}
  if(p.medicineSupply!==undefined){const m=p.medicineSupply;if(!rec(m)||Object.keys(m).some(k=>!['design','minimumPotency'].includes(k))||!['buy','sell'].includes(p.kind)||p.quantity!==1||p.market||p.huntContract||!validMedicineSupply(s,p.item,m.design,m.minimumPotency))throw Error('invalid medicinal supply offer');}
  if(p.market!==undefined){const m=p.market;if(!['buy','sell'].includes(p.kind)||!rec(m)||Object.keys(m).some(k=>!['stockTarget','minPercent','maxPercent','materialValue','region','location','seasonPercent'].includes(k))||m.seasonPercent!==undefined&&(!m.location||!rec(m.seasonPercent)||!Object.keys(m.seasonPercent).length||Object.entries(m.seasonPercent).some(([season,n])=>!season.trim()||season.length>80||!positive(n)||n<50||n>200))||m.location!==undefined&&(m.location!==t.location||!id(m.location))||m.region!==undefined&&(s.worldScopes?.[m.region]?.kind!=='region'||regionAt(s,t.location)!==m.region)||!validMaterialValue(s,p)||!positive(m.stockTarget)||m.stockTarget>Math.floor(Number.MAX_SAFE_INTEGER/2)||!positive(m.minPercent)||m.minPercent>100||!uint(m.maxPercent)||m.maxPercent<100||m.maxPercent>300||!positive(p.price)||BigInt(p.price)*BigInt(m.maxPercent)>BigInt(Number.MAX_SAFE_INTEGER)*100n)throw Error('invalid market pricing');}
  if(p.institution!==undefined){const i=p.institution;if(!rec(i)||Object.keys(i).some(k=>!['id','wage'].includes(k))||!own(s.organisations,i.id)||!own(g.stocks,i.id)||!own(s.economy?.balances,i.id)||t.affiliation?.id!==i.id||!uint(i.wage)||p.kind!=='craft'&&i.wage!==0||i.id===p.vendor||own(s.civilianSettlements,i.id)||own(s.militaryDepots,i.id)||own(s.genesisSites,i.id)||own(s.dimensionalPockets,i.id)||s.runicArtifacts?.[i.id]?.enterprise)throw Error('invalid institutional goods target');}
  if(p.carcass!==undefined){const c=p.carcass,animal=s.actors[c?.actor],w=animal?.wildlife;if(p.kind!=='gather'||!rec(c)||Object.keys(c).some(k=>!['actor','species'].includes(k))||!w||!own(s.wildSpecies,c.species)||!regionAt(s,t.location)||!own(g?.items,p.item)||g.items[p.item].creationRecord||p.quantity!==1||p.dc!==0||p.uses>1||['vendor','price','institution','market','rift','recipe','harvest'].some(k=>own(p,k)))throw Error('invalid carcass recovery');}
  else if(p.harvest!==undefined){const h=p.harvest,sp=s.wildSpecies?.[h?.species],region=regionAt(s,t.location);if(p.kind!=='gather'||!rec(h)||Object.keys(h).some(k=>!['species','individuals','reserve'].includes(k))||!sp||!region||h.reserve!==undefined&&(!positive(h.reserve)||h.reserve>1000000||s.biospheres[region]?.abstract)||!positive(h.individuals)||h.individuals>100||!own(g?.items,p.item)||g.items[p.item].creationRecord||!positive(p.quantity)||p.quantity>h.individuals*10||!positive(p.dc)||!p.requiresKnowledge?.includes(sp.fact)||['vendor','price','institution','market','rift','recipe'].some(k=>own(p,k)))throw Error('invalid ecological harvest');}
  else if(p.theft){/* validated above; ordinary stock protections still apply */}
  else if(p.kind==='craft'){if(!own(g?.recipes,p.recipe)||!positive(p.dc))throw Error('invalid craft target');}
  else if(['commission','cancel-commission'].includes(p.kind)){/* validated jointly with the work target below */}
  else if(p.kind==='certify'){if(!validCertification(s,p))throw Error('invalid certification target');}
  else if(p.kind==='repair'){if(!validRepair(s,p)||g.items[p.item]?.creationRecord?.facility&&g.items[p.item].creationRecord.facility.location!==t.location)throw Error('invalid repair target');}
  else if(['equip','unequip'].includes(p.kind)){if(!validEquipmentTarget(s,p))throw Error('invalid equipment target');}
  else if(p.kind==='read'){if(t.portableItem!==true||p.institution!==undefined||!validManuscriptRead(s,p))throw Error('invalid manuscript target');}
  else if(p.kind==='appraise'){if(!positive(p.dc)||p.institution!==undefined||!appraisalDefinition(s,p)||['quantity','vendor','price','recipe'].some(k=>own(p,k)))throw Error('invalid appraisal target');}
  else if(!own(g?.items,p.item)||!positive(p.quantity)||!own(g?.stocks,p.vendor)||own(s.dimensionalPockets,p.vendor)||own(s.genesisSites,p.vendor)||own(s.actors,p.vendor)||p.dc!==0||!uint(p.price)||p.kind==='gather'&&p.price!==0||p.kind!=='gather'&&(!positive(p.price)||!own(s.economy?.balances,p.vendor)))throw Error('invalid trade target');
 }
 validateCommissions(s);validateDistinctions(s);
}
// Only new non-actor entities may introduce opening stock; existing stock changes by actions.
export function registerGoods(s,inputs){
 if(!['items','recipes','stocks'].some(k=>own(inputs,k)))return;
 const g=s.goods??=empty();
 for(const k of ['items','recipes','stocks'])for(const [key,v] of Object.entries(inputs[k]??{})){
  if(!id(key)||own(g[k],key)||k==='items'&&(key.startsWith('crafted-')||own(v,'creationRecord')))throw Error('duplicate goods identity');
  if(k==='stocks'&&(!rec(v)||Object.keys(v).some(item=>item.startsWith('crafted-'))||Object.keys(v).length&&(!own(inputs.entities,key)||own(s.actors,key))))throw Error('opening stock requires new entity');
  g[k][key]=structuredClone(v);
 }
}
function fits(m,delta){return Object.entries(delta).every(([k,v])=>Number.isSafeInteger(v)&&Number.isSafeInteger(count(m,k)+v)&&count(m,k)+v>=0);}
function change(m,delta){for(const [k,v] of Object.entries(delta)){const n=count(m,k)+v;if(n)m[k]=n;else delete m[k];}}
// Ordinary consumable use shares the stock owner and its exact delta rules.
export function prepareOwnedMaterial(s,actor,item,amount=1){return positive(amount)&&s.goods?.items[item]?.kind==='material'&&count(s.goods?.stocks?.[actor],item)>=amount?{success:{[item]:-amount},failure:{[item]:-amount}}:{reason:'materials-or-tools'};}
function net(inputs,outputs){const d={};for(const [k,v] of Object.entries(inputs))d[k]=-v;for(const [k,v] of Object.entries(outputs))d[k]=count(d,k)+v;return d;}
// Shared recipe evaluation: each unit consumes inputs, reusable tools remain in stock.
export function prepareRecipeBatch(s,a,recipe,units=1,stockOwner=a,individualCreation=false,selectedInputs){
 const g=s.goods,r=g?.recipes[recipe],actor=s.actors[a],m=g?.stocks[stockOwner];
 if(!actor?.living||!own(g?.stocks,stockOwner))return {reason:'inventory-unavailable'};
 if(!r||!positive(units)||units>4||r.creation&&(!individualCreation||units!==1))return {reason:'unsupported'};
 if(r.manual&&!actor.knowledge.includes(r.manual))return {reason:'goods-knowledge'};
 if(r.credential&&!hasCredential(actor,r.credential))return {reason:'professional-capability'};
 const scale=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v*units]));
 const inputs=scale(selectedInputs??r.inputs),outputs=scale(r.outputs),failure=scale(r.failure);
 if([inputs,outputs,failure].some(o=>Object.values(o).some(v=>!positive(v))))return {reason:'overflow'};
 for(const k of new Set([...Object.keys(inputs),...Object.keys(r.tools)]))if(count(m,k)-count(inputs,k)<count(r.tools,k))return {reason:'materials-or-tools'};
 const yes=net(inputs,r.creation?{}:outputs),no=net(inputs,failure);
 if(!fits(m,yes)||!fits(m,no))return {reason:'overflow'};
 return {success:yes,failure:no};
}
export function applyRecipeBatch(s,a,plan,success,stockOwner=a){const delta=success?plan.success:plan.failure;change(s.goods.stocks[stockOwner],delta);return {...delta};}
export function prepareGoods(s,a,t,q){
 const p=t.goods,g=s.goods;if(!p||p.kind!==q.intent)return {reason:'unsupported'};
 const institution=p.institution,owner=institution?.id??q.actorId,stockOwner=institution?institutionalStockAt(s,owner,t.location):owner;
 if(!a.living||!own(g.stocks,stockOwner))return {reason:'inventory-unavailable'};
 if(institution&&!localInstitutionalStorage(s,owner,t.location))return {reason:'office-unavailable'};
 if(institution){const o=s.organisations[owner],role=o.roles[o.members[q.actorId]?.role];if(!role||!t.affiliation.roles.includes(o.members[q.actorId].role)||p.kind!=='craft'&&!role.permissions.includes('treasury'))return {reason:'organisation-authority'};}
 if(!p.uses)return {reason:'goods-unavailable'};
 if(p.theft&&p.theft.actor!==q.actorId)return {reason:'theft-capability'};
 if(p.requiresKnowledge?.some(k=>!a.knowledge.includes(k)))return {reason:'goods-knowledge'};
 if(p.rift!==undefined){
  const r=s.dimensionalRifts[p.rift];
  if(p.riftAccess==='local'){
   const site=[s.dimensionalAnchors[r.from],s.dimensionalAnchors[r.to]].find(x=>x.location===t.location);
   if(a.location!==t.location||!site||!a.knowledge.includes(site.fact))return {reason:'rift-resource-access'};
  }else if(!a.knowledge.includes(r.fact)||!s.dimensional?.[q.actorId]?.riftHistory?.includes(p.rift))return {reason:'rift-resource-access'};
 }
 // Check the actual owner of the work's stock (personal or institutional).
 // No item is consumed merely for being used as a gathering tool.
 if(p.tools&&Object.entries(p.tools).some(([k,n])=>count(g.stocks[stockOwner],k)<n))return {reason:'materials-or-tools'};
 if(p.kind==='gather'&&g.items[p.item]?.kind==='food'&&ecologyDepleted(s,t.location))return {reason:'biosphere-depleted'};
 const m=g.stocks[stockOwner],action={cost:p.cost,seconds:p.seconds,dc:p.dc};
 if(['commission','cancel-commission'].includes(p.kind)){const plan=prepareCommission(s,q,t);return plan.reason?plan:{action,success:{},failure:{},...plan};}
 if(p.kind==='certify'){const plan=prepareCertification(s,q.actorId,t);return plan.reason?plan:{action,success:{},failure:{},...plan};}
 if(p.kind==='repair'){const policy=a.agency&&(institution?s.organisations[owner]?.livelihood:a.agency.livelihood),reserve=policy?.opportunities[q.targetId]?policy.stock:{};if(count(m,p.repair.material)-p.repair.quantity<(reserve[p.repair.material]??0))return {reason:'materials-or-tools'};const plan=prepareRepair(s,q.actorId,p,stockOwner);return plan.reason?plan:{action,...plan,...(institution?{owner,stockOwner}:{})};}
 if(['equip','unequip'].includes(p.kind)){const plan=prepareEquipment(s,q.actorId,p);return plan.reason?plan:{action,success:{},failure:{},...plan};}
 if(p.kind==='read'){
  const b=craftedManuscript(s,p.item);
  if(!count(m,p.item))return {reason:'manuscript-stock'};
  if(b.requiresKnowledge.some(k=>!a.knowledge.includes(k))||!languageReady(a,b.language))return {reason:'manuscript-comprehension'};
  const learned=b.facts.filter(k=>!a.knowledge.includes(k));if(!learned.length)return {reason:'already-read'};
  return {action,success:{},failure:{},reading:{item:p.item,learned}};
 }
 if(p.kind==='appraise'){
  const x=p.appraisal,c=a.career?.[x.profession],mastery=c?.mastery?.[x.skill]??10;
  if(a.knowledge.includes(x.fact))return {reason:'already-appraised'};
  if(!count(m,p.item)||x.tool&&!count(m,x.tool))return {reason:'materials-or-tools'};
  if(!c?.skills.includes(x.skill)||mastery<x.minimumMastery)return {reason:'professional-capability'};
  const capability=x.support?retainedToolCapability(s,stockOwner,x.support.property):null;
  const support=capability&&capability.value>=x.support.minimum?Math.min(4,1+Number(BigInt(capability.value-x.support.minimum)*3n/BigInt(x.support.minimum))):0;
  return {action,success:{},failure:{},appraisal:{...x,adjustment:Math.floor((mastery-x.challenge)/10)+professionalPrecision(a,s.economy.professions[x.profession],c,[x.skill])+support,...(support?{instrument:{...capability,bonus:support}}:{})}};
 }
 if(p.kind==='craft'){
  const sale=prepareCommissionSale(s,q,t);if(sale?.reason)return sale;
  const recipe=g.recipes[p.recipe];
  const policy=a.agency&&(institution?s.organisations[owner]?.livelihood:a.agency.livelihood),reserve=policy&&(policy.opportunities[q.targetId]||q.targetId.startsWith('original-physical-')||q.targetId.startsWith('original-manuscript-')||q.targetId.startsWith('reproduce-'))?policy.stock:{};
  const selection=q.inputs?.materials??(a.agency?chooseNpcCreationMaterials(s,recipe,stockOwner,q.actorId,{reserve}):{});
  if(selection===null)return {reason:'materials-or-tools'};
  // Check sealed knowledge before allowing compatibility to reveal properties.
  if(Object.entries(selection).some(([slot,key])=>own(recipe.creation?.alternatives,slot)&&(slot!==key||own(recipe.creation.alternatives[slot],'unit'))&&count(m,key)>0&&Object.values(g.items[key]?.appraisal??{}).some(f=>!a.knowledge.includes(f))))return {reason:'material-unappraised'};
  const selected=resolveCreationMaterials(s,recipe,selection);
  if(!selected)return {reason:'material-selection'};
  // The shared batch planner checks professional credentials before stock.
  // Livelihood reserves are an additional restriction, not a replacement
  // for the ordinary recipe's capability and inventory gates.
  const batch=prepareRecipeBatch(s,q.actorId,p.recipe,1,stockOwner,true,selected.recipe.inputs);if(batch.reason)return batch;
  if(Object.entries(selected.recipe.inputs).some(([k,n])=>count(g.stocks[stockOwner],k)-n<(reserve[k]??0)))return {reason:'materials-or-tools'};
  const creation=prepareCreation(s,q.actorId,p.recipe,stockOwner,selected,owner);if(creation?.reason)return creation;
  if(recipe.creation?.facility){if(sale)return {reason:'fixed-facility'};creation.facility={target:q.targetId,location:t.location};}
  const wage=institution?.wage??0,b=s.economy?.balances;if(wage&&(!own(b,q.actorId)||b[owner]<wage||b[q.actorId]>Number.MAX_SAFE_INTEGER-wage))return {reason:'funds'};
  return {action,...batch,...(creation?{creation}:{}),...(institution?{owner,stockOwner,wage}:{}),...(sale?{commissionSale:sale}:{})};
 }
 if(p.carcass){const c=p.carcass,death=s.lifecycles[c.actor]?.death,animal=s.actors[c.actor],strike=s.targets[death?.targetId],delta={[p.item]:1};if(!death||animal.location!==t.location||animal.wildlife.species!==c.species||strike?.combat?.fatal!==true)return {reason:'carcass-access'};const cooperative=strike.context?.actorId!==q.actorId?cooperativeHunt(s,q.actorId,c.actor):undefined;if(strike.context?.actorId!==q.actorId&&!cooperative)return {reason:'carcass-access'};if(!fits(m,delta))return {reason:'stock'};return {action,success:delta,failure:{},carcass:c.actor,...(cooperative?{cooperativeHunt:cooperative}:{})};}
 if(p.harvest){const region=regionAt(s,t.location),h=p.harvest,b=s.biospheres[region],delta={[p.item]:p.quantity};if(b.abstract?!untrackedPopulation(s,region,h.species):untrackedPopulation(s,region,h.species)<h.individuals)return {reason:'wild-population'};if(!fits(m,delta))return {reason:'stock'};return {action,success:delta,failure:{},harvest:{region,species:h.species,individuals:h.individuals}};}
 const hunt=prepareHuntContract(s,q,t);if(hunt?.reason)return hunt;
 const trade=prepareTrade(s,owner,p,stockOwner);
 return trade.reason?trade:{action,...trade,...(hunt?{hunt}:{}),...(institution?{owner,stockOwner}:{})};
}
// Shared stock and coin planning; callers own location, authority and usage checks.
export function prepareTrade(s,owner,p,stockOwner=owner){
 if(protectedFreightStock(s,owner)||protectedFreightStock(s,p.vendor))return {reason:'freight-access'};
 if(own(s.genesisSites,p.vendor)||own(s.dimensionalPockets,p.vendor)||s.runicArtifacts?.[p.vendor]?.enterprise)return {reason:'enterprise-access'};
 if(own(s.civilianSettlements,p.vendor))return {reason:'civilian-stock-access'};
 if(own(s.militaryDepots,p.vendor))return {reason:'military-depot-access'};
 const g=s.goods,m=g.stocks[stockOwner],v=g.stocks[p.vendor];
 const item=p.creationSupply?creationSupplyItem(s,p,p.kind==='sell'?stockOwner:p.vendor):p.medicineSupply?selectMedicineDose(s,p.kind==='sell'?stockOwner:p.vendor,p.medicineSupply.design,p.medicineSupply.minimumPotency):p.item;
 if(!item)return {reason:'stock'};
 const d={[item]:p.kind==='sell'?-p.quantity:p.quantity},other={[item]:-d[item]};
 if(!fits(m,d)||!fits(v,other))return {reason:'stock'};
 // Free trades have canonical zero coin movement, including after JSON replay.
 const price=marketPrice(s,p,'local',stockOwner),coin=price===0?0:p.kind==='sell'?price:-price;
 if(coin){const b=s.economy?.balances;if(!own(b,owner)||!fits(b,{[owner]:coin,[p.vendor]:-coin}))return {reason:'funds'};}
 return {success:d,failure:{},vendor:p.vendor,other,coin,...(p.market?{quotedPrice:price}:{})};
}
// Exact private goods exchanged by two consenting local living actors.
 // The inventory and currency owners are the same ones used by market trade.
export function preparePersonalTrade(s,x){
 const {from,to,item,quantity,price}=x,g=s.goods,seller=s.actors[from],buyer=s.actors[to];
 if(from===to||!seller?.living?.health.hp||!buyer?.living?.health.hp||s.lifecycles?.[from]?.death||s.lifecycles?.[to]?.death||seller.location!==buyer.location||!own(g?.items,item)||g.items[item].creationRecord?.facility||!positive(quantity)||!uint(price)||!own(g.stocks,from))return {reason:'exchange-capability'};
 if(Object.values(g.equipment?.[from]??{}).includes(item))return {reason:'equipped'};
 if(count(g.stocks[from],item)-quantity<(seller.agency?.livelihood?.stock?.[item]??0))return {reason:'stock'};
 if(price&&(!own(s.economy?.balances,to)||s.economy.balances[to]-price<(buyer.agency?.livelihood?.coinReserve??0)))return {reason:'funds'};
 return prepareTrade(s,from,{kind:'sell',vendor:to,item,quantity,price});
}
export function applyPersonalTrade(s,x){
 const plan=preparePersonalTrade(s,x);if(plan.reason)throw Error('invalid personal exchange');
 s.goods.stocks[x.to]??={};
 applyTrade(s,x.from,plan);
}
export function applyTrade(s,owner,plan,stockOwner=owner){
 change(s.goods.stocks[stockOwner],plan.success);change(s.goods.stocks[plan.vendor],plan.other);
 if(plan.coin){s.economy.balances[owner]+=plan.coin;s.economy.balances[plan.vendor]-=plan.coin;}
}
// Reuse the same competence law for unsuccessful paid practical work.
function failedGoodsLearning(s,q,profession,skills,challenge,resolution){
 const a=s.actors[q.actorId],mastery=advanceMastery(a.career?.[profession],skills,challenge,a,s.economy.professions[profession],s,{...resolution,success:false});
 return Object.keys(mastery).length?{mastery,learningFromFailure:true}:{};
}
export function applyGoods(s,q,plan,success,resolution={}){
 const p=s.targets[q.targetId].goods;resolution={...resolution,seconds:p.seconds};
 const owner=plan.owner??q.actorId,stockOwner=plan.stockOwner??owner,m=s.goods.stocks[stockOwner],delta=success?plan.success:plan.failure;
 if(success&&plan.vendor)applyTrade(s,owner,plan,stockOwner);else change(m,delta);
 // Carried fitting is repeatable like reading: the object and equipped
 // state govern availability, not a finite allotment of dressing actions.
 if(!plan.reading&&!(plan.equipment&&s.targets[q.targetId].portableItem))p.uses--;
 // The actual completed transfer is the practice; no extra roll, action,
 // money, qualification or professional standing is created.
 const study=p.tradeStudy,a=s.actors[q.actorId],career=study&&a.career?.[study.profession];
 const tradeMastery=success&&plan.vendor&&study&&career?.skills.includes(study.skill)
  ?advanceMastery(career,[study.skill],study.challenge,a,s.economy.professions[study.profession],s,{seconds:p.seconds,application:'work:trade-'+p.kind+'-'+p.item}):null;
 if(plan.reading){const learned=success?plan.reading.learned:[];s.actors[q.actorId].knowledge.push(...learned);return {kind:p.kind,items:{},coinDelta:0,reading:{item:p.item},learned};}
 if(p.theft)return {kind:p.kind,items:{...delta},coinDelta:0,...(success?{theft:{source:p.vendor,item:p.item,quantity:p.quantity}}:{})};
 if(plan.carcass)return {kind:p.kind,items:{...delta},coinDelta:0,...(success?{carcass:plan.carcass,...(plan.cooperativeHunt?{cooperativeHunt:plan.cooperativeHunt}:{})}:{})};
 if(plan.harvest){const h=plan.harvest,b=s.biospheres[h.region];let conservation;if(success&&!b.abstract){const available=untrackedPopulation(s,h.region,h.species),remaining=b.populations[h.species]-h.individuals;if(remaining)b.populations[h.species]=remaining;else delete b.populations[h.species];const reserve=p.harvest.reserve;if(reserve!==undefined&&available-h.individuals<reserve)conservation={reserve,before:available,remaining:available-h.individuals};}return {kind:p.kind,items:{...delta},coinDelta:0,...(success?{harvest:{...h,...(b.abstract?{abstract:true}:{}),...(conservation?{conservation}:{})}}:{})};}
 if(plan.commissionAction)return {kind:p.kind,items:{},coinDelta:0,...(success?{commission:applyCommissionAction(s,plan.commissionAction)}:{})};
 if(plan.certification){const x=plan.certification,a=s.actors[q.actorId];if(!success)return {kind:p.kind,items:{},coinDelta:0,...failedGoodsLearning(s,q,x.profession,[x.skill],x.challenge,resolution)};const distinction=applyCertification(s,q,x),mastery=advanceMastery(a.career[x.profession],[x.skill],x.challenge,a,s.economy.professions[x.profession],s,{application:'certify:'+s.goods.items[p.item].creationRecord.design,seconds:p.seconds});return {kind:p.kind,items:{},coinDelta:0,distinction,mastery};}
 if(plan.repair){const x=plan.repair,a=s.actors[q.actorId];if(!success)return {kind:p.kind,items:{...delta},coinDelta:0,...failedGoodsLearning(s,q,x.profession,[x.skill],x.challenge,resolution)};const repair=restoreEquipment(s,x),mastery=advanceMastery(a.career[x.profession],[x.skill],x.challenge,a,s.economy.professions[x.profession],s,{application:'repair:'+s.goods.items[p.item].creationRecord.design,seconds:p.seconds});return {kind:p.kind,items:{...delta},coinDelta:0,repair,mastery,...(plan.owner?{institution:owner,...(stockOwner!==owner?{stockOwner}:{}),treasuryDelta:0}:{})};}
 if(plan.equipment)return {kind:p.kind,items:{},coinDelta:0,...(success?{equipment:applyEquipment(s,q.actorId,plan.equipment)}:{})};
 if(plan.appraisal){const x=plan.appraisal,a=s.actors[q.actorId];if(!success)return {kind:p.kind,items:{},coinDelta:0,...failedGoodsLearning(s,q,x.profession,[x.skill],x.challenge,resolution)};a.knowledge.push(x.fact);const growth=advanceMastery(a.career[x.profession],[x.skill],x.challenge,a,s.economy.professions[x.profession],s,{application:'appraise:'+x.fact,seconds:p.seconds});return {kind:p.kind,items:{},coinDelta:0,learned:[x.fact],mastery:growth,appraisal:{item:p.item,material:visibleMaterial(s.goods.items[p.item],a.knowledge),...(x.instrument?{instrument:x.instrument}:{})}};}
 // Wear each distinct retained fixed facility once per actual manufacturing
 // attempt, including a failed attempt; its immutable grade remains intact.
 const facilityWear=[];
 for(const item of new Set(Object.values(plan.creation?.tools??{}).map(x=>x.item))){
  const x=s.goods.items[item]?.creationRecord,d=x?.facility&&s.goods.recipes[x.design].creation.facility.durability;
  if(d)facilityWear.push(spendEquipmentWear(s,{item,wear:d.wear}));
 }
 const made=success&&plan.creation?finishCreation(s,q.actorId,plan.creation,resolution.total,resolution.dc,resolution.modifier,resolution.nativeWork,p.seconds):null;
 const failedDesign=!success&&plan.creation?s.goods.recipes[plan.creation.recipe].creation:null;
 const failedLearning=failedDesign?failedGoodsLearning(s,q,failedDesign.profession,failedDesign.skills,failedDesign.challenge,resolution):{};
 if(made?.key){installHuntEquipmentTargets(s,q,made,s.targets[q.targetId].location);installCraftedMedicine(s,made.key,s.targets[q.targetId].location);installCraftedManuscript(s,made.key,s.targets[q.targetId].location);}
 const wage=success?(plan.wage??0):0;if(wage){s.economy.balances[owner]-=wage;s.economy.balances[q.actorId]+=wage;}
 const commission=made?.key&&plan.commissionSale?settleCommission(s,q,plan.commissionSale,made,owner):null;
 if(made?.key&&!made.record.facility&&commission?.status!=='complete')m[made.key]=made.quantity;
 if(made?.residue)m[made.residue.item]=made.residue.quantity;
 return {kind:p.kind,...failedLearning,...(tradeMastery&&Object.keys(tradeMastery).length?{mastery:tradeMastery}:{}),...(facilityWear.length?{facilityWear}:{}),...(success&&plan.hunt?{huntContract:plan.hunt}:{}),items:{...delta,...(made?.key&&!made.record.facility&&commission?.status!=='complete'?{[made.key]:made.quantity}:{}),...(made?.residue?{[made.residue.item]:made.residue.quantity}:{})},...(made?.residue?{residue:made.residue}:{}),...(commission?{commission}:{}),...(made?.key?{creation:{item:made.key,...structuredClone(made.record),gradeName:creationGradeName(s,made.record)},mastery:made.growth,...(Object.keys(plan.creation.tools).length?{workshop:structuredClone(plan.creation.tools)}:{}),...(made.learned.length?{learned:[...made.learned]}:{})}:made?{processing:{quantity:0,quality:made.quality},mastery:{}}:{}),...(plan.quotedPrice!==undefined?{price:plan.quotedPrice}:{}),coinDelta:plan.owner?wage:success?(plan.coin??0):0,...(plan.owner?{institution:owner,...(stockOwner!==owner?{stockOwner}:{}),treasuryDelta:success?(plan.coin??0)-wage+(commission?.price??0):0}:{})};
}
export function goodsView(s,actorId){return own(s.goods?.stocks,actorId)?{...equipmentView(s,actorId),...commissionView(s,actorId),...facilityView(s,actorId),inventory:Object.entries(s.goods.stocks[actorId]).map(([item,quantity])=>({item,name:s.goods.items[item].name,quantity,...(distinctionView(s,item)?{distinction:distinctionView(s,item)}:{}),...(hostInventoryView(s,actorId,item).length?{inscriptions:hostInventoryView(s,actorId,item)}:{}),...(equipmentCondition(s,item)?{integrity:equipmentCondition(s,item)}:{}),...(s.goods.items[item].material?{material:visibleMaterial(s.goods.items[item],s.actors[actorId].knowledge)}:{}),...(s.goods.items[item].creationRecord?{creation:{...structuredClone(s.goods.items[item].creationRecord),gradeName:creationGradeName(s,s.goods.items[item].creationRecord)}}:{})}))}:{};}
