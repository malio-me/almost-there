import {applyRecipeBatch} from './goods.mjs';
import {applyPhysical} from './physical-health.mjs';
import {naturalAccess} from './species.mjs';
import {prepareSacredTraversal} from './mysticism-middle.mjs';
import {canCrossRift} from './rift-window.mjs';
import {regionAt,terrainCondition,annihilatedLocation} from './world-scope.mjs';
// Natural public passage is opt-in at the originating source. Bind the
// route to its real directed endpoints, disclosure, cost and duration.
// A route cannot turn a native-only or private spatial law into free travel.
export function validNaturalPassage(s,t){
 const p=t.travel,r=s?.dimensionalRifts?.[p?.rift];if(!r)return false;
 const x=s.dimensionalAnchors[r.from],y=s.dimensionalAnchors[r.to];if(!x||!y)return false;
 // Identify the source by its exact directed rift identity, even if both
 // endpoints independently have natural emergence policies.
 const out=x.emergence?.walkable&&p.rift==='natural-'+x.emergence.key+'-out',back=y.emergence?.walkable&&p.rift==='natural-'+y.emergence.key+'-back';
 if(!out&&!back)return false;
 const e=(out?x:y).emergence,destination=e.destination??('natural-'+e.key+'-anchor');
 return (out?r.to:r.from)===destination&&t.location===x.location&&p.to===y.location&&p.knowledge===r.fact&&p.cost===r.mana&&p.seconds===6&&JSON.stringify(p.requires)===JSON.stringify(r.requires)&&!p.natural&&!t.dimensionalGateAccess;
}
// Ordinary route access can depend on a real completed local task, such
// as clearing an obstruction. This is not a key, permission or native gate.
export function validRouteCompletion(s,t){
 const r=t.travel,source=s?.targets?.[r?.requiresCompletion],c=source?.context;
 return typeof r?.requiresCompletion==='string'&&!!c&&[t.location,r.to].includes(source.location)&&!r.rift&&!r.natural&&!t.dimensionalGateAccess&&!t.secret&&!source.secret&&!c.sharedSurvey&&!c.sharedJustice&&!c.research&&!c.publicNotice&&Object.keys(source).every(k=>['location','progress','context','physical','opportunity','affiliation'].includes(k));
}
// Opt-in expedition leg. Supplies belong to the traveller's ordinary stock;
// shelter is retained equipment, and exposure uses the existing health owner.
export function validJourney(s,t){
 const r=t.travel,j=r.journey,own=(o,k)=>!!o&&Object.hasOwn(o,k);
 const count=n=>Number.isSafeInteger(n)&&n>0&&n<=1000;
 return !!j&&typeof j==='object'&&!Array.isArray(j)&&Object.keys(j).every(k=>['supplies','shelter','exposure'].includes(k))&&
  !r.rift&&!r.natural&&!t.dimensionalGateAccess&&!t.beastUtility&&!t.wildlifeInstinct&&typeof r.knowledge==='string'&&s.world?.facts[r.knowledge]?.kind==='fact'&&
  !!j.supplies&&typeof j.supplies==='object'&&!Array.isArray(j.supplies)&&Object.keys(j.supplies).length>0&&Object.keys(j.supplies).length<=8&&Object.entries(j.supplies).every(([k,n])=>own(s.goods?.items,k)&&count(n)&&['food','material'].includes(s.goods.items[k].kind))&&
  (j.shelter===undefined?j.exposure===undefined:own(s.goods?.items,j.shelter)&&s.goods.items[j.shelter].kind==='tool'&&!own(j.supplies,j.shelter)&&count(j.exposure));
}
function journeyQuote(s,a,t){
 const j=t.travel.journey;if(!j)return null;
 const id=Object.keys(s.actors).find(k=>s.actors[k]===a),stock=s.goods?.stocks[id]??{};
 const missing=Object.fromEntries(Object.entries(j.supplies).flatMap(([k,n])=>(stock[k]??0)<n?[[k,n-(stock[k]??0)]]:[]));
 const sheltered=!j.shelter||(stock[j.shelter]??0)>0;
 return {supplies:{...j.supplies},missing,...(j.shelter?{shelter:j.shelter,sheltered,exposure:sheltered?0:j.exposure}:{exposure:0})};
}
export function journeyOptions(s,actorId){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).flatMap(([targetId,t])=>{
  const r=t.travel;if(!r?.journey||t.secret||t.location!==a.location||!a.knowledge.includes(r.knowledge))return [];
  const quote=journeyQuote(s,a,t),plan=prepareTravel(a,t,s);
  return [{targetId,to:r.to,seconds:r.seconds,...quote,available:!plan.reason,...(plan.reason?{reason:plan.reason}:{})}];
 });
}
export function applyJourney(s,actorId,journey){
 const delta=Object.fromEntries(Object.entries(journey.supplies).map(([k,n])=>[k,-n]));
 const supplies=applyRecipeBatch(s,actorId,{success:delta},true);
 const health=journey.exposure?applyPhysical(s.actors[actorId],{onSuccess:{damage:journey.exposure}},true):null;
 return {supplies,...(journey.shelter?{shelter:journey.shelter,sheltered:journey.sheltered}:{}),...(health?{health}:{})};
}
export function prepareTravel(a,t,s){
 const r=t.travel;if(!r)return {reason:'unsupported'};
 if(r.knowledge&&!a.knowledge.includes(r.knowledge))return {reason:'route-unknown'};
 if(r.requiresCompletion!==undefined&&(!validRouteCompletion(s,t)||s.targets[r.requiresCompletion].progress<1))return {reason:'route-obstructed'};
 if(s&&(annihilatedLocation(s,r.to)||annihilatedLocation(s,t.location)&&!r.rift&&!t.dimensionalGateAccess&&!r.natural?.includes('flight')))return {reason:'world-annihilated'};
 if(r.rift!==undefined&&(!validNaturalPassage(s,t)||!canCrossRift(s.dimensionalRifts[r.rift],s.time,r.seconds)))return {reason:'rift-closed'};
 if(s&&!r.rift&&!t.dimensionalGateAccess&&!r.natural?.includes('flight')&&[t.location,r.to].some(loc=>terrainCondition(s,regionAt(s,loc))===0))return {reason:'terrain-collapsed'};
 if(r.natural?.length&&!naturalAccess(a.living,r.natural,s))return {reason:'racial-capability'};
 if(a.living?.health.hp===0||r.requires?.length&&(!a.living||a.living.health.injuries.some(i=>i.blocks?.some(k=>r.requires.includes(k)))))return {reason:'physical-capability'};
 const journey=r.journey?journeyQuote(s,a,t):null;
 if(journey){if(!a.living?.health.hp)return {reason:'physical-capability'};if(Object.keys(journey.missing).length)return {reason:'journey-supplies'};if(journey.exposure>=a.living.health.hp)return {reason:'journey-exposure'};}
 return {to:r.to,action:{cost:r.cost,seconds:r.seconds,dc:0},...(journey?{journey}:{})};
}


// Ordinary movement remains authoritative. Only the particular temporary
// granted function may substitute for the missing anatomical function.
export function prepareManifestedTravel(a,t,s){
 const ordinary=prepareTravel(a,t,s);
 if(!['racial-capability','route-obstructed'].includes(ordinary.reason)||!s)return ordinary;
 const actorId=Object.keys(s.actors).find(k=>s.actors[k]===a),form=actorId&&prepareSacredTraversal(s,actorId,t);
 if(!form)return ordinary;
 const {requiresCompletion,...unblocked}=t.travel;
 if(form.capability==='bridge'&&!validRouteCompletion(s,t))return ordinary;
 const route=prepareTravel(a,{...t,travel:form.capability==='bridge'?unblocked:{...t.travel,natural:t.travel.natural.filter(k=>k!==form.capability)}},s);
 return route.reason?route:{...route,sacredTraversal:form};
}
// Known alternative physical passages use the ordinary movement planner.
// Do not disclose secret routes, unfamiliar maps or another actor's body.
export function localNaturalRoutes(s,actorId,ready=()=>true){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).flatMap(([targetId,t])=>{
  const p=t.travel;if(!p?.natural?.length||t.location!==a.location||t.secret||t.opportunity||!p.knowledge||!a.knowledge.includes(p.knowledge))return [];
  const plan=prepareManifestedTravel(a,t,s),reason=plan.reason??(a.mana<p.cost?'mana':null);
  const available=!reason&&ready({actorId,targetId,intent:'move'});
  return [{targetId,to:p.to,seconds:p.seconds,cost:p.cost,natural:[...p.natural],...(plan.sacredTraversal?{sacredTraversal:plan.sacredTraversal}:{}),available,...(!available?{reason:reason??'unavailable'}:{})}];
 });
}
