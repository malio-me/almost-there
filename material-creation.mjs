import {createHash} from 'node:crypto';
import {facilityOwner} from './facility-title.mjs';
import {advanceMastery,eligibleSpecialisation,validCreationSpecialisation,validRecognition,meetsRecognition,professionalPrecision,validLanguageRequirement,languageReady} from './professions.mjs';
import {validConvergence,nativeCreationReady,contributorMatches,creationContributors,validContributorRecord,validNativeWorkRecord} from './creation-convergence.mjs';
import {validDistinction} from './artisan-distinction.mjs';
import {validEquipmentDesign,equipmentCondition} from './crafted-equipment.mjs';
// Sparse material properties and component-driven personal creations.
// The goods ledger remains the sole owner of physical items.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const only=(x,keys)=>rec(x)&&Object.keys(x).every(k=>keys.includes(k));
const label=x=>typeof x==='string'&&x.trim().length>0;
const properties=x=>rec(x)&&Object.entries(x).every(([k,v])=>id(k)&&int(v));
export function validateMaterial(s,item){
 const m=item.material;
 if(m===undefined)return;
 if(!only(m,['grade','rarity','purity','condition','origin','properties','traits','form','unit','category','source','unitMass'])||m.category!==undefined&&!id(m.category)||m.source!==undefined&&(!id(m.source)||!own(s.world?.entities,m.source)||!own(s.world?.entities,m.origin)||item.creationRecord!==undefined)||!int(m.grade,1)||!label(m.rarity)||!int(m.purity,1,100)||!int(m.condition,1,100)||!label(m.origin)||!label(m.form)||m.unit!==undefined&&!id(m.unit)||m.unitMass!==undefined&&(!id(m.unit)||!int(m.unitMass,1))||!properties(m.properties)||!Array.isArray(m.traits)||!m.traits.every(label)||new Set(m.traits).size!==m.traits.length)throw Error('invalid material profile');
}
// An explicit unit defines a property-only slot independently of any item
// identity. Legacy exemplar slots keep their existing meaning.
const componentSlot=(r,slot)=>r.creation?.alternatives?.[slot]?.component===true;
const abstractSlot=(r,slot)=>own(r.creation?.alternatives?.[slot],'unit')||componentSlot(r,slot);
export function validRecipeInputs(s,r){
 return rec(r.inputs)&&Object.keys(r.inputs).length>0&&Object.entries(r.inputs).every(([slot,n])=>id(slot)&&int(n,1)&&(abstractSlot(r,slot)||own(s.goods.items,slot)));
}
function sourceProperty(s,r,slot,prop){
 return abstractSlot(r,slot)?own(r.creation.alternatives[slot].properties,prop):own(s.goods.items[slot]?.material?.properties,prop);
}
function compatibleMaterial(s,r,slot,key){
 if(!own(s.goods.items,key))return false;
 const exemplar=s.goods.items[slot],item=s.goods.items[key],m=item.material,rule=r.creation.alternatives?.[slot],process=r.creation.process;
 // Measured batches require explicit physical mass for every actual lot.
 // A legacy common-unit process must never silently discard such a measure.
 if(process&&(process.measured===true?!int(m?.unitMass,1):m?.unitMass!==undefined))return false;
 if(!rule)return slot===key;
 // A finished subassembly is a unique portable creation, not a mass lot.
 // Only realised workmanship properties are carried into assembly.
 if(componentSlot(r,slot)){
  const x=item.creationRecord;
  return !process&&item.kind==='component'&&!!x&&!x.facility&&!x.residue&&!m&&x.quantity===undefined&&(rule.minimumGrade===undefined||x.grade>=rule.minimumGrade)&&Object.entries(rule.properties??{}).every(([p,n])=>own(x.properties,p)&&x.properties[p]>=n)&&Object.entries(r.creation.properties??{}).every(([p,slots])=>!slots.includes(slot)||own(x.properties,p));
 }
 return !!m&&item.kind==='material'&&m.unit===(abstractSlot(r,slot)?rule.unit:exemplar?.material?.unit)&&(rule.category===undefined||m.category===rule.category)&&(rule.form===undefined||m.form===rule.form)&&(rule.minimumGrade===undefined||m.grade>=rule.minimumGrade)&&(rule.minimumPurity===undefined||m.purity>=rule.minimumPurity)&&(rule.minimumCondition===undefined||m.condition>=rule.minimumCondition)&&(rule.traits??[]).every(t=>m.traits.includes(t))&&Object.entries(rule.properties??{}).every(([p,n])=>own(m.properties,p)&&m.properties[p]>=n)&&Object.entries(r.creation.properties??{}).every(([p,slots])=>!slots.includes(slot)||own(m.properties,p));
}
function validAlternatives(s,r){
 const choices=r.creation.alternatives;
 return choices===undefined||rec(choices)&&Object.keys(choices).length>0&&Object.keys(choices).length<=32&&Object.entries(choices).every(([slot,v])=>own(r.inputs,slot)&&(componentSlot(r,slot)?!r.creation.process&&r.inputs[slot]===1&&only(v,['component','minimumGrade','properties'])&&(v.minimumGrade===undefined||int(v.minimumGrade,1))&&properties(v.properties)&&Object.keys(v.properties).length>0:only(v,['unit','form','category','minimumGrade','minimumPurity','minimumCondition','traits','properties'])&&(abstractSlot(r,slot)?id(v.unit):!!s.goods.items[slot]?.material&&s.goods.items[slot].kind==='material')&&(v.category===undefined||id(v.category))&&(v.form===undefined||label(v.form))&&(v.minimumGrade===undefined||int(v.minimumGrade,1))&&(v.minimumPurity===undefined||int(v.minimumPurity,1,100))&&(v.minimumCondition===undefined||int(v.minimumCondition,1,100))&&(v.traits===undefined||Array.isArray(v.traits)&&v.traits.every(label)&&new Set(v.traits).size===v.traits.length)&&(v.properties===undefined||properties(v.properties))&&(abstractSlot(r,slot)||compatibleMaterial(s,r,slot,slot))));
}
// Only the selected slot identities are variable, not quantity, design, tools
// or outputs. Aggregate same-lot allocations before any stock check.
export function resolveCreationMaterials(s,r,selection={}){
 if(!rec(selection)||Object.keys(selection).some(k=>!own(r.creation?.alternatives,k)||!id(selection[k])))return null;
 if(!r.creation)return Object.keys(selection).length?null:{recipe:r,selection:{}};
 const actual={},inputs={},chosen={};
 for(const [slot,n] of Object.entries(r.inputs)){
  if(abstractSlot(r,slot)&&!own(selection,slot))return null;
  const key=selection[slot]??slot;
  if(!compatibleMaterial(s,r,slot,key))return null;
  if(abstractSlot(r,slot)||key!==slot)chosen[slot]=key;
  actual[slot]=key;
  const total=(inputs[key]??0)+n;if(!int(total,1))return null;inputs[key]=total;
 }
 const d={...r.creation};
 if(d.properties)d.properties=Object.fromEntries(Object.entries(d.properties).map(([p,slots])=>[p,[...new Set(slots.map(k=>actual[k]))]]));
 return {recipe:{...r,inputs,creation:d},selection:chosen};
}
// Independent workers select a compatible owned lot. Reserve fixed inputs
// and named retained tools first; prefer the authored exemplar, then stable IDs.
export function chooseNpcCreationMaterials(s,r,stockOwner,a=stockOwner,{reserve={},supplies=[],fixed={}}={}){
 if(!rec(fixed)||Object.entries(fixed).some(([slot,key])=>!own(r.creation?.alternatives,slot)||!id(key)))return null;
 if(!r.creation?.alternatives)return {};
 const stock=s.goods.stocks[stockOwner],remaining={...stock},chosen={};
 for(const k of new Set([...Object.keys(r.tools),...Object.keys(reserve)]))remaining[k]=(remaining[k]??0)-Math.max(r.tools[k]??0,reserve[k]??0);
 for(const [k,n] of Object.entries(r.inputs))if(!own(r.creation.alternatives,k))remaining[k]=(remaining[k]??0)-n;
 // Resolve restrictive slots first, so an available specialised lot is
 // not consumed by a flexible slot merely because of authoring order.
 // Prefer owned stock over prospective suppliers; keep deterministic ties.
 const slots=Object.entries(r.inputs).filter(([slot])=>own(r.creation.alternatives,slot)).map(([slot,n])=>{
  const fits=k=>(!own(fixed,slot)||fixed[slot]===k)&&compatibleMaterial(s,r,slot,k)&&contributorMatches(s,r.creation,slot,k,a)&&(!abstractSlot(r,slot)&&k===slot||Object.values(s.goods.items[k].appraisal??{}).every(f=>s.actors[a].knowledge.includes(f)));
  const keys=[slot,...Object.keys(stock).filter(k=>k!==slot).sort()].filter(fits);
  const offered=[slot,...supplies.filter(k=>k!==slot).sort()].filter(k=>supplies.includes(k)&&fits(k));
  return {slot,n,keys,offered};
 });
 // A greedy assignment can strand a later slot even when the whole
 // design is affordable. Search alternate whole-lot assignments before
 // considering procurement. Keep a bounded deterministic search; no stock
 // is changed until the authoritative craft transaction commits.
 let visited=0;
 function allocate(pending,allowSupply){
  if(!pending.length)return true;
  if(++visited>20000)return false;
  const available=x=>x.keys.filter(k=>(remaining[k]??0)>=x.n);
  const ranked=pending.map(x=>({x,keys:available(x)})).sort((a,b)=>
   (allowSupply?(a.keys.length||Infinity)-(b.keys.length||Infinity):a.keys.length-b.keys.length)||b.x.n-a.x.n);
  const {x,keys}=ranked[0],{slot,n,offered}=x;
  const rest=pending.filter(v=>v!==x);
  const candidates=allowSupply?[...keys,...offered.filter(k=>!keys.includes(k))]:keys;
  for(const key of candidates){
   const prior=remaining[key]??0;
   remaining[key]=prior-n;
   if(abstractSlot(r,slot)||key!==slot)chosen[slot]=key;
   if(allocate(rest,allowSupply))return true;
   remaining[key]=prior;delete chosen[slot];
   if(visited>20000)break;
  }
  return false;
 }
 if(!allocate(slots,false)){
  if(!supplies.length)return null;
  visited=0;
  if(!allocate(slots,true))return null;
 }
 return chosen;
}
// Canonical artifact-grade vocabulary. Numeric material/subject grade and
// workmanship remain intact. The trusted design's functional classification
// limits the named result: rare ingredients alone cannot make a divine relic.
export const creationGradeNames=Object.freeze(['Common','Uncommon','Rare','Epic','Legendary','Mythic','Divine','Primordial']);
export function creationGradeName(s,record){
 const d=s.goods.recipes[record.design].creation;
 const ceiling=d.gradeCeiling??(d.manuscript||d.equipment||d.medicine||d.facility?'Rare':'Common');
 return creationGradeNames[Math.min(record.grade-1,creationGradeNames.indexOf(ceiling))];
}
export function validateCreation(s,r){
 const d=r.creation;if(d===undefined)return;
 const profession=s.economy?.professions[d?.profession],out=Object.entries(r.outputs),process=d?.process;
 if(!only(d,['profession','skills','properties','knowledge','challenge','process','insight','capabilities','specialisation','alternatives','equipment','medicine','native','contributors','distinction','recognition','manuscript','facility','gradeCeiling'])||!profession||!Array.isArray(d.skills)||!d.skills.length||new Set(d.skills).size!==d.skills.length||!d.skills.every(k=>profession.skills.includes(k))||!int(d.challenge,1,100)||d.knowledge!==undefined&&(!Array.isArray(d.knowledge)||!d.knowledge.every(k=>id(k)&&own(s.world?.facts,k)))||d.capabilities!==undefined&&(!properties(d.capabilities)||Object.values(d.capabilities).some(v=>v<1))||d.insight!==undefined&&(!label(d.insight)||s.world?.facts[d.insight]?.discovery!=='resolved'||s.world.facts[d.insight].kind!=='fact')||out.length!==1||(!process&&(!rec(d.properties)||!d.manuscript&&!Object.keys(d.properties).length||out[0][1]!==1))||s.goods.items[out[0][0]].creationRecord||Object.keys(r.failure).some(k=>s.goods.items[k].creationRecord))throw Error('invalid creation design');
 if(d.gradeCeiling!==undefined&&!creationGradeNames.includes(d.gradeCeiling))throw Error('invalid creation grade classification');
 if(d.facility!==undefined){
  const x=d.facility,kind=s.goods.items[out[0][0]].kind;
  if(x?.production!==undefined&&(!only(x.production,['property','divisor'])||!own(d.properties,x.production.property)||!int(x.production.divisor,1)||!x.durability))throw Error('invalid facility production design');
  if(process||d.manuscript||d.equipment||d.medicine||!['building','facility','structure','infrastructure'].includes(kind)||!only(x,['access','durability','production'])||!['private','public'].includes(x.access)||x.durability!==undefined&&(!only(x.durability,['property','divisor','wear'])||!own(d.properties,x.durability.property)||!int(x.durability.divisor,1)||!int(x.durability.wear,1)))throw Error('invalid fixed facility design');
 }
 if(d.manuscript!==undefined){
  const b=d.manuscript,kind=s.goods.items[out[0][0]].kind;
  // Content is existing world knowledge, not a player-supplied truth or a
  // grant of native mastery. The subject grade is authored independently
  // of the physical substrate; workmanship limits the realised grade.
  const facts=x=>Array.isArray(x)&&x.length<=32&&new Set(x).size===x.length&&x.every(k=>own(s.world?.facts,k));
  if(process||d.equipment||d.medicine||!['book','manuscript','manual'].includes(kind)||!only(b,['facts','requiresKnowledge','subjectGrade','seconds','language'])||b.language!==undefined&&!validLanguageRequirement(s,b.language)||!facts(b.facts)||!b.facts.length||!facts(b.requiresKnowledge)||b.facts.some(k=>b.requiresKnowledge.includes(k))||!int(b.subjectGrade,1)||!int(b.seconds,1,86400))throw Error('invalid manuscript design');
 }
 if(d.recognition!==undefined&&!validRecognition(profession,d.recognition))throw Error('invalid creation recognition');
 if(!validDistinction(d))throw Error('invalid creation distinction');
 if(!validConvergence(s,r))throw Error('invalid creation convergence');
 if(!validEquipmentDesign(s,d,s.goods.items[out[0][0]].kind))throw Error('invalid creation equipment design');
 if(d.medicine!==undefined){
  const m=d.medicine;
  if(process||d.equipment||s.goods.items[out[0][0]].kind!=='medicine'||!only(m,['property','divisor','maximum','seconds'])||!id(m.property)||!own(d.properties,m.property)||!int(m.divisor,1,1000000)||!int(m.maximum,1,1000)||!int(m.seconds,1,3600))throw Error('invalid medicinal creation design');
 }
 if(!validAlternatives(s,r))throw Error('invalid creation material alternatives');
 if(d.specialisation!==undefined&&(!id(d.specialisation)||!validCreationSpecialisation(profession,d.specialisation,d.skills)))throw Error('invalid creation specialisation');
 if(process!==undefined){
  const units=Object.keys(r.inputs).map(k=>abstractSlot(r,k)?d.alternatives[k].unit:s.goods.items[k]?.material?.unit),template=s.goods.items[out[0][0]];
  const measured=process.measured===true,validMass=m=>measured?int(m?.unitMass,1):m?.unitMass===undefined;
  if(!only(process,['purity','recovery','residue','measured','treatment'])||own(process,'measured')&&!measured||!int(process.purity,1,100)||!int(process.recovery,1,100)||d.properties!==undefined||template.kind!=='material'||!template.material||!validMass(template.material)||units.some(unit=>!unit||!measured&&unit!==template.material.unit)||Object.keys(r.inputs).some(k=>!abstractSlot(r,k)&&!validMass(s.goods.items[k]?.material))||Object.keys(r.failure).some(k=>s.goods.items[k].material))throw Error('invalid material process');
  if(process.residue!==undefined){const x=process.residue,m=s.goods.items[x?.item];if(!only(x,['item','maximum'])||!id(x.item)||own(r.outputs,x.item)||!int(x.maximum,1)||m?.kind!=='material'||!m.material||!m.material.unit||!validMass(m.material)||!measured&&m.material.unit!==template.material.unit||m.creationRecord)throw Error('invalid material residue');}
  if(process.treatment!==undefined){
   const x=process.treatment;
   // A treatment is an authored physical outcome of one actually paid
   // native application, not an independent ability or a free property.
   if(!only(x,['system','subject','application','property','target'])||!id(x.property)||!int(x.target,1)||!d.native?.some(v=>v.system===x.system&&v.subject===x.subject&&v.application===x.application&&typeof v.application==='string')||!Object.keys(r.inputs).some(slot=>sourceProperty(s,r,slot,x.property)))throw Error('invalid native material treatment');
  }
  return;
 }
 for(const [prop,sources] of Object.entries(d.properties??{})){
  if(!id(prop)||!Array.isArray(sources)||!sources.length||new Set(sources).size!==sources.length||sources.some(k=>!own(r.inputs,k)||!sourceProperty(s,r,k,prop)))throw Error('invalid creation property sources');
 }
}
function finishedGrade(s,r,quality){
 const ceiling=r.creation.manuscript?.subjectGrade??Math.max(1,...Object.keys(r.inputs).map(k=>s.goods.items[k].material?.grade??(s.goods.items[k].kind==='component'?s.goods.items[k].creationRecord?.grade:undefined)??1));
 return Math.max(1,Number(BigInt(ceiling)*BigInt(quality)/100n));
}
export function validateCreatedItem(s,k,item){
 const x=item.creationRecord;if(x===undefined)return;
 if(!only(x,['design','maker','revision','quality','properties','components','grade','quantity','selection','contributors','institution','facility','nativeWork','residue'])||x.residue!==undefined&&x.residue!==true||x.institution!==undefined&&!own(s.organisations,x.institution)||!own(s.actors,x.maker)||!own(s.goods.recipes,x.design)||!int(x.revision,1,s.revision)||k!==`crafted-${x.revision}${x.residue?'-residue':''}`||!int(x.quality,1,100)||!int(x.grade,1)||!properties(x.properties)||!rec(x.components))throw Error('invalid crafted item');
 const design=s.goods.recipes[x.design],selected=resolveCreationMaterials(s,design,x.selection??{});
 if(!selected||x.selection!==undefined&&(!Object.keys(selected.selection).length||JSON.stringify(x.selection)!==JSON.stringify(selected.selection)))throw Error('invalid crafted material selection');
 const r=selected.recipe,d=r.creation;
 if(!d||!validContributorRecord(s,design,x)||!validNativeWorkRecord(s,design,x.residue?`crafted-${x.revision}`:k,x)||JSON.stringify(x.components)!==JSON.stringify(r.inputs)||item.kind!==s.goods.items[Object.keys(r.outputs)[0]].kind||Object.keys(r.inputs).some(key=>s.goods.items[key].creationRecord?.revision>=x.revision))throw Error('invalid crafted item provenance');
 if(d.facility){
  const p=x.facility,t=s.targets[p?.target];
  if(!only(p,['target','location'])||!id(p.location)||t?.location!==p.location||t.goods?.kind!=='craft'||t.goods.recipe!==x.design||(t.goods.institution?.id??null)!==(x.institution??null))throw Error('invalid fixed facility provenance');
 }else if(x.facility!==undefined)throw Error('invalid fixed facility provenance');
 if(x.residue){
  const primary=s.goods.items[`crafted-${x.revision}`]?.creationRecord;
  if(!d.process?.residue||!primary||primary.residue||['design','maker','revision','quality','grade'].some(k=>primary[k]!==x[k])||['components','selection','contributors','institution','nativeWork'].some(k=>JSON.stringify(primary[k])!==JSON.stringify(x[k])))throw Error('invalid material residue provenance');
 }
 if(d.process){
  const process=processedProfile(s,r,x.quality),expected=x.residue?process.residue:process;
  if(!expected)throw Error('invalid material residue provenance');
  if(!expected.quantity||x.quantity!==expected.quantity||JSON.stringify(item.material)!==JSON.stringify(expected.material)||JSON.stringify(x.properties)!==JSON.stringify(expected.material.properties)||x.grade!==expected.material.grade)throw Error('invalid processed material provenance');
 }else if(x.quantity!==undefined||item.material!==undefined||Object.keys(x.properties).length!==Object.keys(d.properties).length||Object.keys(x.properties).some(p=>!own(d.properties,p))||(x.selection!==undefined||d.equipment!==undefined||d.medicine!==undefined||d.manuscript!==undefined||d.facility!==undefined)&&JSON.stringify(x.properties)!==JSON.stringify(derivedProperties(s,r,x.quality))||(x.selection!==undefined||d.equipment!==undefined||d.medicine!==undefined||d.manuscript!==undefined||d.facility!==undefined)&&x.grade!==finishedGrade(s,r,x.quality))throw Error('invalid crafted item provenance');
 let count=0n;for(const stock of Object.values(s.goods.stocks)){count+=BigInt(stock[k]??0);if(count>BigInt(d.facility?0:x.quantity??1))throw Error('duplicate crafted item');}
}
// Fixed infrastructure remains in the goods creation registry, not a
// duplicate building ledger. Access is determined by site and stock owner.
export function facilitiesAt(s,location){
 return Object.entries(s.goods?.items??{}).filter(([,item])=>item.creationRecord?.facility?.location===location&&!!item.creationRecord?.facility);
}
export function effectiveFacilityProperty(s,key,property){
 const raw=s.goods.items[key].creationRecord.properties[property]??0,condition=equipmentCondition(s,key);
 return condition?Number(BigInt(raw)*BigInt(condition.remaining)/BigInt(condition.maximum)):raw;
}
export function localFacilities(s,a,stockOwner=a){
 const location=s.actors[a]?.location;
 return facilitiesAt(s,location).filter(([,item])=>{
  const x=item.creationRecord,p=x?.facility;
  if(!p||p.location!==location)return false;
  const access=s.goods.recipes[x.design]?.creation?.facility?.access;
  return access==='public'||facilityOwner(item)===stockOwner;
 });
}
export function facilityView(s,a){
 const owners=[a,...Object.entries(s.organisations??{}).filter(([,o])=>own(o.members,a)).map(([id])=>id)],seen=new Map();
 for(const owner of owners)for(const [item,v] of localFacilities(s,a,owner)){const x=v.creationRecord;seen.set(item,{item,name:v.name,location:x.facility.location,owner:facilityOwner(v),access:s.goods.recipes[x.design].creation.facility.access,grade:x.grade,gradeName:creationGradeName(s,x),quality:x.quality,properties:{...x.properties},...(equipmentCondition(s,item)?{integrity:equipmentCondition(s,item)}:{})});}
 return seen.size?{facilities:[...seen.values()]}:{};
}
// A retained tool's realised property is shared by crafting and field
// work. Its actual quality, purity and condition are authoritative.
export function retainedToolCapability(s,stockOwner,property,consumed={}){
 let value=0,item;
 for(const [key,n] of Object.entries(s.goods?.stocks?.[stockOwner]??{})){
  const t=s.goods.items[key];
  if(t.kind!=='tool'||n<=(consumed[key]??0))continue;
  const m=t.material,x=t.creationRecord;
  const effective=x?x.properties[property]??0:m?Number(BigInt(m.properties[property]??0)*BigInt(m.purity)*BigInt(m.condition)/10000n):0;
  if(effective>value){value=effective;item=key;}
 }
 return {item,value};
}
export function prepareCreation(s,a,recipe,stockOwner=a,selected=resolveCreationMaterials(s,s.goods.recipes[recipe]),institutionOwner=stockOwner){
 if(!selected)return {reason:'material-selection'};
 const r=selected.recipe,d=r.creation;if(!d)return null;
 const actor=s.actors[a],career=actor.career?.[d.profession],mastery=career?.mastery??{};
 const design=s.goods.recipes[recipe];
 if(Object.entries(selected.selection).some(([slot,k])=>(abstractSlot(design,slot)||slot!==k)&&Object.values(s.goods.items[k].appraisal??{}).some(f=>!actor.knowledge.includes(f))))return {reason:'material-unappraised'};
 if(d.knowledge?.some(k=>!actor.knowledge.includes(k))||d.skills.some(k=>!career?.skills.includes(k)))return {reason:'professional-capability'};
 if(d.manuscript&&[...d.manuscript.facts,...d.manuscript.requiresKnowledge].some(k=>!actor.knowledge.includes(k)))return {reason:'manuscript-knowledge'};
 if(d.manuscript&&!languageReady(actor,d.manuscript.language))return {reason:'manuscript-comprehension'};
 if(!Number.isSafeInteger(s.revision+1)||own(s.goods.items,`crafted-${s.revision+1}`)||d.process?.residue&&own(s.goods.items,`crafted-${s.revision+1}-residue`))return {reason:'creation-identity'};
 const profession=s.economy.professions[d.profession],specialisation=d.specialisation===undefined?null:eligibleSpecialisation(actor,profession,career,d.specialisation);
 if(d.specialisation!==undefined&&!specialisation)return {reason:'professional-capability'};
 if(!meetsRecognition(s,a,d.profession,d.recognition))return {reason:'professional-recognition'};
 if(!nativeCreationReady(s,a,d))return {reason:'creation-native-capability'};
 const contributors=creationContributors(s,s.goods.recipes[recipe],selected.selection,a);if(!contributors)return {reason:'creation-contributor'};
 const competency=Math.floor(d.skills.reduce((sum,k)=>sum+(mastery[k]??10),0)/d.skills.length);
 // Challenge is technique complexity, not an elapsed-time requirement.
 // Ordinary generic attribute and proficiency still contribute to the roll.
 const tools={};
 let support=0;
 // A facility condition is a measurable capability of any available retained
 // tool, not a workstation name or recipe-specific item requirement.
 for(const [property,minimum] of Object.entries(d.capabilities??{})){
  let {item:chosen,value:best}=retainedToolCapability(s,stockOwner,property,r.inputs);
  for(const [key,item] of localFacilities(s,a,institutionOwner)){const value=effectiveFacilityProperty(s,key,property);if(value>best){best=value;chosen=key;}}
  if(best<minimum)return {reason:'workshop-capability'};
  tools[property]={item:chosen,value:best};
  support=Math.max(support,Number((BigInt(best)-BigInt(minimum))*4n/BigInt(minimum)>4n?4n:(BigInt(best)-BigInt(minimum))*4n/BigInt(minimum)));
 }
 const adjustment=Math.floor((competency-d.challenge)/10)+support+(specialisation?.precision??0)+professionalPrecision(actor,profession,career,d.skills);
 return {recipe,competency,adjustment,tools,workmanship:specialisation?.workmanship??0,selection:selected.selection,contributors,...(institutionOwner!==a&&own(s.organisations,institutionOwner)?{institution:institutionOwner}:{})};
}
// Legacy batches use a common registered unit. Explicit measured batches
// use grams per stock unit; different stock forms then share real mass.
// Recoverable pure content is conserved; missing properties dilute blends.
function processedProfile(s,r,quality){
 const d=r.creation,template=s.goods.items[Object.keys(r.outputs)[0]].material,measured=d.process.measured===true;
 const unitMass=m=>measured?BigInt(m.unitMass):1n,outputMass=unitMass(template);
 const inputs=Object.entries(r.inputs).map(([k,v])=>({m:s.goods.items[k].material,n:BigInt(v)*unitMass(s.goods.items[k].material)}));
 const mass=inputs.reduce((n,x)=>n+x.n,0n),pure=inputs.reduce((n,x)=>n+x.n*BigInt(x.m.purity),0n);
 const base=Number(pure/mass),purity=Math.max(1,base+Math.trunc((d.process.purity-base)*quality/100));
 const recovery=BigInt(d.process.recovery)*BigInt(100+quality);
 const recovered=pure*recovery/20000n;
 const cap=BigInt(Object.values(r.outputs)[0]),available=recovered/(BigInt(purity)*outputMass);
 const quantity=Number([mass/outputMass,cap,available].reduce((a,b)=>a<b?a:b));
 const props={};
 for(const k of new Set(inputs.flatMap(x=>Object.keys(x.m.properties)))){
  const weighted=inputs.reduce((n,x)=>n+x.n*BigInt(x.m.purity)*BigInt(x.m.properties[k]??0),0n);
  props[k]=Number(weighted/pure);
 }
 // A treatment changes the primary material toward an authored absolute
 // property target by realised workmanship. Reprocessing cannot exceed
 // the target, and untreated residue retains the original composition.
 const untreated={...props},treatment=d.process.treatment;
 if(treatment&&own(props,treatment.property)){
  const p=treatment.property,original=BigInt(props[p]),target=BigInt(treatment.target);
  if(target>original)props[p]=Number(original+(target-original)*BigInt(quality)/100n);
 }
 const traits=inputs[0].m.traits.filter(t=>inputs.every(x=>x.m.traits.includes(t)));
 const grade=Number(inputs.reduce((n,x)=>n+x.n*BigInt(x.m.purity)*BigInt(x.m.grade),0n)/pure);
 const condition=Math.min(...inputs.map(x=>x.m.condition));
 const origin=[...new Set(inputs.map(x=>x.m.origin))].join(' + '),material={grade,rarity:template.rarity,purity,condition,origin,form:template.form,unit:template.unit,properties:props,traits,...(template.category?{category:template.category}:{}),...(measured?{unitMass:template.unitMass}:{})};
 // Recover a bounded portion of the residual measured mass. Its remaining
 // pure content cannot exceed what the primary output did not consume.
 let residue;
 if(d.process.residue&&quantity){
  const delivered=BigInt(quantity)*outputMass,rest=mass-delivered,remaining=pure-delivered*BigInt(purity),spec=d.process.residue,form=s.goods.items[spec.item].material;
  if(rest>0n&&remaining>0n){const fraction=remaining/rest,cap=BigInt(spec.maximum),available=rest/unitMass(form),amount=available<cap?available:cap;
   if(fraction>0n&&amount>0n)residue={quantity:Number(amount),material:{...material,properties:untreated,rarity:form.rarity,purity:Number(fraction>100n?100n:fraction),form:form.form,...(measured?{unit:form.unit,unitMass:form.unitMass}:{}),...(form.category?{category:form.category}:{})}};
   if(residue&&!form.category)delete residue.material.category;
  }
 }
 return {quantity,material,...(residue?{residue}:{})};
}
function derivedProperties(s,r,quality){
 const derived={};
 for(const [prop,sources] of Object.entries(r.creation.properties??{})){
  const effective=sources.map(k=>{const item=s.goods.items[k],m=item.material;return m?BigInt(m.properties[prop])*BigInt(m.purity)*BigInt(m.condition)/10000n:BigInt(item.creationRecord.properties[prop]);});
  const base=effective.reduce((a,b)=>a<b?a:b);derived[prop]=Number(base*BigInt(quality)/100n);
 }
 return derived;
}
// The design's material, tool and functional structure defines a learning
// application, not the workshop target, item name or recipe identifier.
export function creationLearningApplication(s,recipe){
 const r=s.goods.recipes[recipe],d=r.creation;
 const canonical=x=>Array.isArray(x)?x.map(canonical):rec(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
 const {challenge,recognition,distinction,gradeCeiling,...method}=d;
 const output=Object.keys(r.outputs)[0],item=s.goods.items[output];
 const structure=canonical({inputs:r.inputs,tools:r.tools,output:{kind:item.kind,quantity:r.outputs[output],material:item.material??null},method});
 return 'craft:'+createHash('sha256').update(JSON.stringify(structure)).digest('hex');
}
export function finishCreation(s,a,plan,total,dc,modifier,nativeWork,seconds){
 const selected=resolveCreationMaterials(s,s.goods.recipes[plan.recipe],plan.selection??{});if(!selected)throw Error('invalid resolved material selection');
 const r=selected.recipe,d=r.creation,template=s.goods.items[Object.keys(r.outputs)[0]];
 const margin=Math.max(0,(total??(modifier+1))-dc);
 const quality=Math.min(100,Math.max(1,50+Math.floor(plan.competency/2)+Math.min(20,margin)-Math.floor(d.challenge/4)+(plan.workmanship??0)));
 const processed=d.process?processedProfile(s,r,quality):null;
 if(processed&&!processed.quantity)return {quantity:0,quality,growth:{}};
 const derived=processed?processed.material.properties:derivedProperties(s,r,quality);
 // A high-grade constituent or subject does not guarantee a high-grade result.
 const grade=processed?processed.material.grade:finishedGrade(s,r,quality);
 const key=`crafted-${s.revision}`;
 const creationRecord={design:plan.recipe,maker:a,revision:s.revision,quality,properties:derived,components:{...r.inputs},grade,...(plan.facility?{facility:{...plan.facility}}:{}),...(plan.institution?{institution:plan.institution}:{}),...(processed?{quantity:processed.quantity}:{}),...(Object.keys(selected.selection).length?{selection:{...selected.selection}}:{}),...(Object.keys(plan.contributors??{}).length?{contributors:structuredClone(plan.contributors)}:{}),...(nativeWork?{nativeWork:structuredClone(nativeWork)}:{})};
 s.goods.items[key]={name:template.name,kind:template.kind,creationRecord,...(processed?{material:processed.material}:{})};
 let residue;
 if(processed?.residue){const v=processed.residue,lot=key+'-residue',record={...creationRecord,residue:true,quantity:v.quantity,properties:v.material.properties};s.goods.items[lot]={name:s.goods.items[d.process.residue.item].name,kind:'material',creationRecord:record,material:v.material};residue={item:lot,quantity:v.quantity};}
 const career=s.actors[a].career[d.profession],growth=advanceMastery(career,d.skills,d.challenge,s.actors[a],s.economy.professions[d.profession],s,{application:creationLearningApplication(s,plan.recipe),seconds});
 const learned=d.insight&&!s.actors[a].knowledge.includes(d.insight)?[d.insight]:[];
 s.actors[a].knowledge.push(...learned);
 return {key,record:creationRecord,growth,quantity:processed?.quantity??1,learned,...(residue?{residue}:{})};
}
