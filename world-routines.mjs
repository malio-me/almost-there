import {validNaturalRequirement} from './species.mjs';
import {prepareGateTravel} from './dimensional-infrastructure.mjs';
import {estateIntents} from './lifecycle.mjs';
import {politicalIntents,politicalOpportunityAllowed,prepareTreatyAccess} from './politics.mjs';
// Trusted world definitions. Movement, opportunity consumption and routine time
// are consequences of the existing transaction, not a second simulation.
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const label=x=>typeof x==='string'&&x.trim().length>0;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const tags=x=>Array.isArray(x)&&x.every(label)&&new Set(x).size===x.length;
const motives=['growth','survival','duty','aid','social'];
const intents=()=>['attempt','practice','demonstrate','awaken','rest','treat','interact','work','qualify','apprentice','craft','buy','sell','gather','appraise','equip','unequip','repair','commission','cancel-commission','certify','join','leave','appoint','contribute','withdraw',...politicalIntents(),...estateIntents,'cultivate-martial','cultivate-soul','cultivate-arcane','cultivate-runic','cultivate-dimensional','cultivate-transmutation','cultivate-covenant','cultivate-mysticism','cultivate-godhood','patronage'];
export function validateWorldTarget(t,s){
 if(Object.hasOwn(t,'travel')){
  const r=t.travel;
  if(!rec(r)||!id(r.to)||r.to===t.location||!uint(r.cost)||!uint(r.seconds)||!r.seconds||r.concealed!==undefined&&typeof r.concealed!=='boolean'||r.journey!==undefined&&!validJourney(s,t)||r.requiresCompletion!==undefined&&(!id(r.requiresCompletion)||!validRouteCompletion(s,t))||r.knowledge!==undefined&&!label(r.knowledge)||r.rift!==undefined&&(!id(r.rift)||!validNaturalPassage(s,t))||r.requires!==undefined&&!tags(r.requires)||r.natural!==undefined&&(!tags(r.natural)||!r.natural.length||!r.natural.every(validNaturalRequirement))||['physical','healthCare','nativePractice','nativeChallenge','social','opportunity','profession','goods','organisation','political'].some(k=>Object.hasOwn(t,k)))throw Error('invalid travel route');
 }
 if(Object.hasOwn(t,'opportunity')){
  const o=t.opportunity;
  if(!rec(o)||!intents().includes(o.intent)||!motives.includes(o.motive)||!uint(o.priority)||o.priority>100||!label(o.knowledge)||!uint(o.opensAt)||!uint(o.closesAt)||o.closesAt<=o.opensAt||!uint(o.uses))throw Error('invalid opportunity');
  const compatible=t.patronage?o.intent==='patronage':t.godhood?o.intent==='cultivate-godhood':t.mysticism?o.intent==='cultivate-mysticism':t.covenant?o.intent==='cultivate-covenant':t.transmutation?o.intent==='cultivate-transmutation':t.dimensional?o.intent==='cultivate-dimensional':t.runic?o.intent==='cultivate-runic':t.arcane?o.intent==='cultivate-arcane':t.soul?o.intent==='cultivate-soul':t.martial?o.intent==='cultivate-martial':t.estate?t.estate.kind===o.intent:t.political?t.political.kind===o.intent:t.organisation?t.organisation.kind===o.intent:t.goods?t.goods.kind===o.intent:t.profession?t.profession.kind===o.intent:t.context?o.intent==='attempt':o.intent==='practice'?!t.healthCare&&!t.social&&(!t.nativeChallenge||!!t.nativePractice):['demonstrate','awaken'].includes(o.intent)?t.nativeChallenge?.kind===o.intent:['rest','treat'].includes(o.intent)?t.healthCare?.kind===o.intent:!!t.social;
  if(!compatible)throw Error('opportunity action mismatch');
 }
}
export function validateRoutine(n){
 if(Object.hasOwn(n,'routine')){const r=n.routine;if(!rec(r)||!uint(r.interval)||!r.interval||!uint(r.nextAt))throw Error('invalid NPC routine');const p=r.pending;if(p!==undefined&&(!rec(p)||!uint(p.startedAt)||!uint(p.through)||p.startedAt>=p.through||p.startedAt<r.nextAt||typeof p.signature!=='string'||! /^[a-f0-9]{64}$/.test(p.signature)))throw Error('invalid pending routine');}
 for(const g of n.goals){if(!rec(g)||Object.hasOwn(g,'source'))throw Error('invalid NPC goal');if(g.cooldown!==undefined&&(!uint(g.cooldown)||!g.cooldown)||g.nextAt!==undefined&&(!uint(g.nextAt)||!g.cooldown))throw Error('invalid goal cooldown');}
}
export function targetLocation(s,t){return t.social?s.actors[t.social.npc].location:t.location;}
export function opportunityIntent(t,intent){return t.opportunity.intent===intent||t.opportunity.intent==='treat'&&intent==='request-care';}
export function opportunityAvailable(s,a,t){const o=t.opportunity;return !!o&&o.uses>0&&s.time>=o.opensAt&&s.time<o.closesAt&&a.knowledge.includes(o.knowledge);}
// Optional unlawful work competes with legitimate occupations. A chosen
// explicit goal remains possible; this is only autonomous opportunity uptake.
function unlawfulOpportunityAllowed(s,a,id,t){
 if(!t.goods?.theft)return true;
 const p=a.agency.personality,law=s.justiceLaws?.[s.justiceActions?.[id]?.law];
 const known=!!law&&a.knowledge.includes(law.fact);
 // Do not infer loyalty to an arbitrary organisation leader.
 return s.actors[t.goods.theft.actor]===a&&p.ambition>=p.compassion+Math.floor(p.caution*(known?1:0.5));
}
export function opportunityGoals(s,a){return Object.entries(s.targets).filter(([id,t])=>opportunityAvailable(s,a,t)&&politicalOpportunityAllowed(s,a,t)&&unlawfulOpportunityAllowed(s,a,id,t)&&!a.agency.goals.some(g=>g.targetId===id&&g.intent===t.opportunity.intent)).map(([targetId,t])=>({id:targetId,source:'opportunity',targetId,intent:t.opportunity.intent,motive:t.opportunity.motive,priority:t.opportunity.priority,repeat:true,done:false}));}
import {prepareTravel,prepareManifestedTravel,validNaturalPassage,validRouteCompletion,validJourney} from './travel-law.mjs';
export {prepareTravel};
// Reverse shortest-time distances over known, presently affordable routes.
// Every executed leg is independently checked again; no speculative movement.
export function routeToward(s,a,destination,{provisionPreview=false}={}){
 if(a.location===destination)return [];
 const actorId=Object.keys(s.actors).find(k=>s.actors[k]===a),durations=new Map();
 const routes=Object.entries(s.targets).filter(([,t])=>{
  if(!t.travel||provisionPreview&&t.secret||t.treatyAccess&&(!actorId||prepareTreatyAccess(s,t,actorId)?.reason)||t.beastUtility&&t.beastUtility.actor!==actorId||t.wildlifeInstinct&&t.wildlifeInstinct.actor!==actorId||t.travel.cost>a.mana||t.dimensionalGateAccess&&(!actorId||a.location!==t.location||prepareGateTravel(s,actorId,t)?.reason))return false;
  const p=prepareManifestedTravel(a,t,s,{provisionPreview});if(p.reason)return false;
  durations.set(t,p.action.seconds);return true;
 });
 const duration=t=>durations.get(t);
 const dist=new Map([[destination,0]]);
 for(let i=0;i<routes.length;i++){
  let changed=false;
  for(const [,t] of routes){const d=dist.get(t.travel.to);if(d===undefined||d>Number.MAX_SAFE_INTEGER-duration(t))continue;const v=d+duration(t);if(v<(dist.get(t.location)??Infinity)){dist.set(t.location,v);changed=true;}}
  if(!changed)break;
 }
 return routes.filter(([,t])=>t.location===a.location&&dist.has(t.travel.to)&&dist.get(t.travel.to)<dist.get(a.location)).sort(([i,x],[j,y])=>duration(x)+dist.get(x.travel.to)-(duration(y)+dist.get(y.travel.to))||(i<j?-1:i>j?1:0)).map(([id])=>id);
}
export function achieved(result){return result.success&&(!result.social||['welcomed','shared','accepted'].includes(result.social.outcome));}
export function due(a,time){return !a.agency.routine||a.agency.routine.nextAt<=time;}
export function routineFits(a,g,end,traveling){return end<=Number.MAX_SAFE_INTEGER-(a.agency.routine?.interval??0)&&end<=Number.MAX_SAFE_INTEGER-(traveling?0:g.cooldown??0);}
export function advanceRoutine(a,g,time,traveling){if(a.agency.routine){delete a.agency.routine.pending;a.agency.routine.nextAt=time+a.agency.routine.interval;}if(!traveling&&g.source!=='opportunity'&&g.cooldown)g.nextAt=time+g.cooldown;}
