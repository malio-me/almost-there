import {localCalendarDate} from './immersion.mjs';
import {applyRecipeBatch,marketPrice} from './goods.mjs';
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
// Weather is an explicitly authored local condition, resolved by the
// common clock. Finite intervals override normal seasonal conditions.
const whole=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function validWeather(xs){
 if(!Array.isArray(xs)||!xs.length||xs.length>16)return false;
 const seasons=new Set(),intervals=[];
 for(const x of xs){
  if(!record(x)||Object.keys(x).some(k=>!['season','from','until','condition','visibility','durationPercent','extraExposure','closed'].includes(k))||
   typeof x.condition!=='string'||!x.condition.trim()||x.condition.length>80||!['clear','reduced','poor','none'].includes(x.visibility)||!whole(x.durationPercent,100,300)||!whole(x.extraExposure,0,1000)||typeof x.closed!=='boolean')return false;
  if(x.season!==undefined){if(typeof x.season!=='string'||!x.season.trim()||x.season.length>80||seasons.has(x.season)||x.from!==undefined||x.until!==undefined)return false;seasons.add(x.season);}
  else{if(!whole(x.from,0,Number.MAX_SAFE_INTEGER)||!whole(x.until,x.from+1,Number.MAX_SAFE_INTEGER)||intervals.some(y=>x.from<y.until&&y.from<x.until))return false;intervals.push(x);}
 }
 return true;
}
function journeyWeather(s,t){
 const xs=t.travel.journey?.weather;if(!xs)return null;
 const x=xs.find(x=>x.season===undefined&&x.from<=s.time&&s.time<x.until)??xs.find(x=>x.season!==undefined&&x.season===localCalendarDate(s,t.location)?.season);
 return x?{condition:x.condition,visibility:x.visibility,durationPercent:x.durationPercent,extraExposure:x.extraExposure,closed:x.closed,...(x.until!==undefined?{until:x.until}:{})}:null;
}
// Opt-in expedition leg. Supplies belong to the traveller's ordinary stock;
// shelter is retained equipment, and exposure uses the existing health owner.
export function validJourney(s,t){
 const r=t.travel,j=r.journey,own=(o,k)=>!!o&&Object.hasOwn(o,k);
 const count=n=>Number.isSafeInteger(n)&&n>0&&n<=1000;
 return !!j&&typeof j==='object'&&!Array.isArray(j)&&Object.keys(j).every(k=>['supplies','shelter','exposure','fatigue','weather'].includes(k))&&
  !r.rift&&!r.natural&&!t.dimensionalGateAccess&&!t.beastUtility&&!t.wildlifeInstinct&&typeof r.knowledge==='string'&&s.world?.facts[r.knowledge]?.kind==='fact'&&
  !!j.supplies&&typeof j.supplies==='object'&&!Array.isArray(j.supplies)&&Object.keys(j.supplies).length>0&&Object.keys(j.supplies).length<=8&&Object.entries(j.supplies).every(([k,n])=>own(s.goods?.items,k)&&count(n)&&['food','material'].includes(s.goods.items[k].kind))&&
  (j.fatigue===undefined||count(j.fatigue))&&(j.weather===undefined||validWeather(j.weather))&&
  (j.shelter===undefined?j.exposure===undefined:own(s.goods?.items,j.shelter)&&s.goods.items[j.shelter].kind==='tool'&&!own(j.supplies,j.shelter)&&count(j.exposure));
}
function journeyQuote(s,a,t){
 const j=t.travel.journey;if(!j)return null;
 const id=Object.keys(s.actors).find(k=>s.actors[k]===a),stock=s.goods?.stocks[id]??{};
 const missing=Object.fromEntries(Object.entries(j.supplies).flatMap(([k,n])=>(stock[k]??0)<n?[[k,n-(stock[k]??0)]]:[]));
 const sheltered=!j.shelter||(stock[j.shelter]??0)>0,weather=journeyWeather(s,t);
 const scaled=(BigInt(t.travel.seconds)*BigInt(weather?.durationPercent??100)+99n)/100n;
 const seconds=scaled<=BigInt(Number.MAX_SAFE_INTEGER)?Number(scaled):null;
 const exposure=j.shelter&&sheltered?0:(j.exposure??0)+(weather?.extraExposure??0);
 const fatigue=Number.isSafeInteger(a.living?.health.stamina)?j.fatigue??0:0;
 return {supplies:{...j.supplies},missing,seconds,exposure,fatigue,...(j.shelter?{shelter:j.shelter,sheltered}:{}),...(weather?{weather}:{})};
}
export function journeyOptions(s,actorId,ready){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).flatMap(([targetId,t])=>{
  const r=t.travel;if(!r?.journey||t.secret||t.location!==a.location||!a.knowledge.includes(r.knowledge))return [];
  const quote=journeyQuote(s,a,t),plan=prepareTravel(a,t,s),reason=plan.reason??ready?.(targetId);
  return [{targetId,to:r.to,...quote,available:!reason,...(reason?{reason}:{})}];
 });
}
export function applyJourney(s,actorId,journey){
 const delta=Object.fromEntries(Object.entries(journey.supplies).map(([k,n])=>[k,-n]));
 const supplies=applyRecipeBatch(s,actorId,{success:delta},true);
 const health=journey.exposure?applyPhysical(s.actors[actorId],{onSuccess:{damage:journey.exposure}},true):null;
 return {supplies,...(journey.weather?{weather:journey.weather}:{}),...(journey.fatigue?{fatigue:journey.fatigue}:{}),...(journey.shelter?{shelter:journey.shelter,sheltered:journey.sheltered}:{}),...(health?{health}:{})};
}
export function prepareTravel(a,t,s,{provisionPreview=false}={}){
 const r=t.travel;if(!r)return {reason:'unsupported'};
 if(r.knowledge&&!a.knowledge.includes(r.knowledge))return {reason:'route-unknown'};
 if(r.requiresCompletion!==undefined&&(!validRouteCompletion(s,t)||s.targets[r.requiresCompletion].progress<1))return {reason:'route-obstructed'};
 if(s&&(annihilatedLocation(s,r.to)||annihilatedLocation(s,t.location)&&!r.rift&&!t.dimensionalGateAccess&&!r.natural?.includes('flight')))return {reason:'world-annihilated'};
 if(r.rift!==undefined&&(!validNaturalPassage(s,t)||!canCrossRift(s.dimensionalRifts[r.rift],s.time,r.seconds)))return {reason:'rift-closed'};
 if(s&&!r.rift&&!t.dimensionalGateAccess&&!r.natural?.includes('flight')&&[t.location,r.to].some(loc=>terrainCondition(s,regionAt(s,loc))===0))return {reason:'terrain-collapsed'};
 if(r.natural?.length&&!naturalAccess(a.living,r.natural,s))return {reason:'racial-capability'};
 if(a.living?.health.hp===0||r.requires?.length&&(!a.living||a.living.health.injuries.some(i=>i.blocks?.some(k=>r.requires.includes(k)))))return {reason:'physical-capability'};
 const journey=r.journey?journeyQuote(s,a,t):null;
 if(journey){if(!a.living?.health.hp)return {reason:'physical-capability'};if(journey.weather?.closed)return {reason:'weather-closed'};if(journey.seconds===null)return {reason:'overflow'};if(!provisionPreview&&Object.keys(journey.missing).length)return {reason:'journey-supplies'};if(journey.exposure>=a.living.health.hp)return {reason:'journey-exposure'};if(journey.fatigue>(a.living.health.stamina??0))return {reason:'stamina'};}
 return {to:r.to,action:{cost:r.cost,seconds:journey?.seconds??r.seconds,dc:0},...(journey?{journey}:{})};
}


// Existing explicit NPC objectives create local purchase candidates only
// for disclosed expedition legs. No hidden remote stock inspection and
// no automatic provisioning for actors without such a goal.
export function journeyProvisionGoals(s,actorId,routeToward){
 const a=s.actors[actorId],stock=s.goods?.stocks?.[actorId],coins=s.economy?.balances?.[actorId];
 if(!a?.agency||a.wildlife||!stock||!Number.isSafeInteger(coins)||!a.living?.health.hp)return [];
 const goals=a.agency.goals.filter(g=>!g.done&&(g.nextAt??0)<=s.time&&(!g.requiresKnowledge||a.knowledge.includes(g.requiresKnowledge)));
 if(!goals.length)return [];
 // Find a known local expedition on the first leg of an explicit goal's
 // actual route, including a journey to an intermediate settlement. This
 // preview may overlook missing consumables only; it cannot execute movement.
 const localJourneys=Object.entries(s.targets).filter(([,t])=>t.location===a.location&&t.travel?.journey&&!t.secret&&a.knowledge.includes(t.travel.knowledge));
 if(!localJourneys.length)return [];
 const wanted={};
 for(const g of goals){
  const target=s.targets[g.targetId],destination=target?.location;
  if(!target||target.secret)continue;
  const first=destination!==a.location&&routeToward?routeToward(s,a,destination,{provisionPreview:true})[0]:null;
  for(const [key,t] of localJourneys){
   const r=t.travel;if(!(g.intent==='move'&&key===g.targetId||key===first||!routeToward&&r.to===destination))continue;
   for(const [item,n] of Object.entries(r.journey.supplies))wanted[item]=Math.max(wanted[item]??0,n);
   // An explicitly known return leg matters where the destination has no
   // disclosed local supply offer. Keep both legs' consumables in hand.
   const back=Object.values(s.targets).find(x=>x.location===r.to&&x.travel?.to===t.location&&x.travel.journey&&!x.secret&&a.knowledge.includes(x.travel.knowledge));
   if(back)for(const [item,n] of Object.entries(back.travel.journey.supplies))wanted[item]=Math.max(wanted[item]??0,(r.journey.supplies[item]??0)+n);
   if(r.journey.shelter)wanted[r.journey.shelter]=Math.max(wanted[r.journey.shelter]??0,1);
  }
 }
 if(!Object.keys(wanted).length)return [];
 const reserve=a.agency.livelihood?.coinReserve??0;
 return Object.entries(s.targets).flatMap(([targetId,t])=>{
  const p=t.goods;if(t.location!==a.location||t.secret||t.opportunity||p?.kind!=='buy'||p.institution||p.creationSupply||p.medicineSupply||!p.uses||p.requiresKnowledge?.some(f=>!a.knowledge.includes(f))||(stock[p.item]??0)>=(wanted[p.item]??0))return [];
  const price=marketPrice(s,p);if(coins-price<reserve)return [];
  return [{id:targetId,source:'livelihood',targetId,intent:'buy',motive:'duty',priority:90,repeat:true,done:false}];
 });
}
// Ordinary movement remains authoritative. Only the particular temporary
// granted function may substitute for the missing anatomical function.
export function prepareManifestedTravel(a,t,s,options){
 const ordinary=prepareTravel(a,t,s,options);
 if(!['racial-capability','route-obstructed'].includes(ordinary.reason)||!s)return ordinary;
 const actorId=Object.keys(s.actors).find(k=>s.actors[k]===a),form=actorId&&prepareSacredTraversal(s,actorId,t);
 if(!form)return ordinary;
 const {requiresCompletion,...unblocked}=t.travel;
 if(form.capability==='bridge'&&!validRouteCompletion(s,t))return ordinary;
 const route=prepareTravel(a,{...t,travel:form.capability==='bridge'?unblocked:{...t.travel,natural:t.travel.natural.filter(k=>k!==form.capability)}},s,options);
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
