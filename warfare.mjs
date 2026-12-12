import {restrictedMilitary,militaryFunds,ensureMilitaryControls} from './economic-funding.mjs';
// Formation-level warfare owns anonymous personnel only. Named actors retain
// their original health, lifecycle, agency, inventory and action ownership.
import {prepareTravel} from './travel-law.mjs';
import {prepareTreatyAccess} from './politics.mjs';
import {registerLogistics,validateLogistics,projectedMilitary,prepareDepot,applyDepot,depotView,validConvoy,prepareConvoy,applyConvoy} from './military-logistics.mjs';
import {validateFormationSupport,prepareFormationBattle,applyFormationBattle,prepareSiege,applySiege} from './military-battle.mjs';
import {recurringOrders,validateMilitaryIntel,prepareRecon,applyRecon} from './military-strategy.mjs';
import {oppositionDC,impactBudget,moraleImpact} from './military-balance.mjs';
import {validateNativeField,nativeFormationBonus,consumeNativeSupport,clearNativeField,settleNativeField,formationPressure,protectFormationChannels} from './military-native.mjs';
import {settlementKinds,captiveCount,validSettlement,validateSettlement,activeSurrender,prepareSettlement,applySettlement,recordOccupation,archiveOccupation,validateOccupation,prisonerView} from './military-settlement.mjs';
import {registerCivilians,allocateRecruits,validateCivilians,civilianKinds,validCivilianOrder,prepareCivilian,applyCivilian,civilianPressure,civilianView,sharedCivicOrder} from './civilian-economy.mjs';
import {newFront,validateTerritorialContinuity,ownerAt,isCurrentFront,opposingSides,validCoalitions,militaryParticipant,militaryHostile,militaryEnemies,militaryAllied,militaryCanDeclare,militaryPeace} from './military-territory.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const MAX=1000000,STOCK=1000000000;
const kinds=['infantry','cavalry','ranged','arcane','guardian','mixed'];
const terrains=['plain','woodland','highland','fortified','urban'];
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const role=(s,o,a)=>s.organisations[o]?.roles[s.organisations[o]?.members[a]?.role];
const command=(s,o,a)=>role(s,o,a)?.permissions.some(x=>x==='command'||x==='appoint')??false;
const treasury=(s,o,a)=>role(s,o,a)?.permissions.includes('treasury')??false;
const sides=opposingSides;
const available=u=>u.active>0&&u.morale>=20;
const ration=u=>Math.max(1,Math.ceil(u.active/10));
const unitKeys=['org','commander','name','kind','location','capacity','training','supplyItem','reserve','active','wounded','dead','deserted','morale','supplies','revision','home','assembly','intel','nativeWard','nativeSupport','surrenderOffer','custody','sourceSettlement','released'];
export function registerWarfare(s,inputs){
 registerCivilians(s,inputs);
 for(const [key,map,fields] of [['militaryUnits','militaryUnits',['org','commander','name','kind','location','capacity','training','supplyItem']],['militaryCampaigns','militaryCampaigns',['sides','name']],['militaryFronts','militaryFronts',['campaign','location','terrain','owner']]]){
  if(!own(inputs,key))continue;
  const dest=s[map]??={};
  for(const [k,v] of Object.entries(inputs[key])){
   if(!id(k)||own(dest,k)||!only(v,key==='militaryUnits'?[...fields,'sourceSettlement']:key==='militaryFronts'?[...fields,'supersedes']:key==='militaryCampaigns'?[...fields,'coalitions']:fields)||fields.some(f=>!own(v,f)))throw Error('invalid military registration');
   if(key==='militaryUnits'){allocateRecruits(s,v);dest[k]={...structuredClone(v),home:v.location,reserve:v.capacity,active:0,wounded:0,dead:0,deserted:0,morale:70,supplies:0,revision:s.revision};ensureMilitaryControls(s,k,dest[k]);}
   else if(key==='militaryCampaigns')dest[k]={...structuredClone(v),status:'planned',revision:s.revision,...(v.coalitions?{joined:[]}:{})};
   else dest[k]=newFront(s,k,v);
  }
 }
 registerLogistics(s,inputs);
}
export function validateWarfare(s){
 for(const key of ['militaryUnits','militaryCampaigns','militaryFronts'])if(own(s,key)&&(!rec(s[key])||!s.world))throw Error('invalid military registry');
 validateLogistics(s);validateCivilians(s);
 const units=s.militaryUnits??{},wars=s.militaryCampaigns??{},fronts=s.militaryFronts??{},commanders=new Set(),places=new Set(),pairs=new Set();
 const stamp=x=>int(x,0,s.revision);
 for(const [k,u] of Object.entries(units)){
  if(!id(k)||!only(u,unitKeys)||!own(s.organisations,u.org)||!own(s.actors,u.commander)||!s.actors[u.commander].living||commanders.has(u.commander)||typeof u.name!=='string'||!u.name.trim()||!kinds.includes(u.kind)||!id(u.location)||u.home!==undefined&&!id(u.home)||!int(u.capacity,1,MAX)||!int(u.training,1,100)||s.goods?.items[u.supplyItem]?.kind!=='food'||!['reserve','active','wounded','dead','deserted'].every(f=>int(u[f],0,u.capacity))||u.reserve+u.active+u.wounded+u.dead+u.deserted+captiveCount(u)+(u.released??0)!==u.capacity||!int(u.morale,0,100)||!int(u.supplies,0,STOCK)||!stamp(u.revision))throw Error('invalid military unit');
  validateFormationSupport(s,k,u);validateMilitaryIntel(s,k,u);validateNativeField(s,k,u);validateSettlement(s,k,u);commanders.add(u.commander);
 }
 for(const [k,w] of Object.entries(wars)){
  if(!id(k)||!only(w,['sides','name','status','revision','coalitions','joined'])||!validCoalitions(w)||w.status==='planned'&&(w.joined??[]).length>0||!w.sides.every(o=>own(s.organisations,o))||typeof w.name!=='string'||!w.name.trim()||!['planned','active','ended'].includes(w.status)||!stamp(w.revision))throw Error('invalid military campaign');
  if(w.status!=='ended')for(const a of w.sides)for(const b of w.sides){if(a>=b||!opposingSides(w,a,b))continue;const pair=JSON.stringify([a,b]);if(pairs.has(pair))throw Error('duplicate military campaign');pairs.add(pair);}
 }
 for(const [k,f] of Object.entries(fronts)){
  if(!id(k)||!only(f,['campaign','location','terrain','owner','revision','fortification','occupations','supersedes'])||!own(wars,f.campaign)||!id(f.location)||!terrains.includes(f.terrain)||f.fortification!==undefined&&(f.terrain!=='fortified'||!int(f.fortification,0,100))||!wars[f.campaign].sides.includes(f.owner)||!stamp(f.revision))throw Error('invalid military front');validateOccupation(s,f);
 }
 validateTerritorialContinuity(s);
 for(const t of Object.values(s.targets)){
  if(!own(t,'warfare'))continue;
  const p=t.warfare,c=t.context;
  if(!only(t,['location','progress','context','warfare','militaryRoutine'])||!c||!int(c.seconds,1)||!int(c.cost)||!int(c.dc,1)||!Array.isArray(c.successFacts)||c.successFacts.length||(!own(s.actors,c.actorId)&&!sharedCivicOrder(t))||!rec(p)||(!civilianKinds.includes(p.kind)&&!own(wars,p.campaign)))throw Error('invalid military action');
  if(own(t,'militaryRoutine')&&(t.militaryRoutine!==true||!recurringOrders.includes(p.kind)||c.uses!==1))throw Error('invalid recurring military order');
  if(p.kind==='declare'){
   if(!only(p,['kind','campaign','org'])||!wars[p.campaign].sides.includes(p.org))throw Error('invalid military declaration');continue;
  }
  if(p.kind==='convoy'){if(!validConvoy(s,t))throw Error('invalid military convoy');continue;}
  if(civilianKinds.includes(p.kind)){if(!validCivilianOrder(s,t))throw Error('invalid civilian order');continue;}
  if(settlementKinds.includes(p.kind)){if(!validSettlement(s,t))throw Error('invalid military settlement order');continue;}
  const u=units[p.unit];if(!u||!wars[p.campaign].sides.includes(u.org)||u.commander!==c.actorId)throw Error('invalid military command');
  const base=['kind','campaign','unit'];
  if(p.kind==='muster'){if(!only(p,[...base,'count','coins'])||!int(p.count,1,MAX)||!int(p.coins,p.count))throw Error('invalid muster');}
  else if(['stock-depot','draw-depot'].includes(p.kind)){if(!only(p,[...base,'depot','amount'])||!own(s.militaryDepots,p.depot)||!int(p.amount,1,STOCK))throw Error('invalid military depot order');}
  else if(p.kind==='resupply'){if(!only(p,[...base,'amount'])||!int(p.amount,1,STOCK))throw Error('invalid military supply');}
  else if(['march','withdraw'].includes(p.kind)){const route=s.targets[p.route];if(!only(p,[...base,'route'])||!route?.travel||route.dimensionalGateAccess||route.location!==t.location||c.seconds<route.travel.seconds||c.cost<route.travel.cost)throw Error('invalid military march');}
  else if(p.kind==='engage'){const v=units[p.opponent],f=fronts[p.front];if(!only(p,[...base,'opponent','front'])||!v||!sides(wars[p.campaign],u.org,v.org)||f?.campaign!==p.campaign||f.location!==t.location)throw Error('invalid military engagement');}
  else if(['assemble','battle','breach','repair-wall','recon'].includes(p.kind)){const f=fronts[p.front];if(!only(p,[...base,'front'])||f?.campaign!==p.campaign||f.location!==t.location||['breach','repair-wall'].includes(p.kind)&&f.terrain!=='fortified')throw Error('invalid formation order');}
  else if(p.kind==='capture'){const f=fronts[p.front];if(!only(p,[...base,'front'])||f?.campaign!==p.campaign||f.location!==t.location)throw Error('invalid military capture');}
  else if(p.kind==='rally'||p.kind==='recover-wounded'){if(!only(p,base))throw Error('invalid military recovery');}
  else throw Error('unknown military action');
 }
}
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const strength=u=>Math.max(1,Math.floor(u.active*(50+u.training)*(50+u.morale)/10000));
export function prepareWarfare(s,q,t){
 const p=t.warfare;if(!p)return null;
 // Logistics must be affordable at arrival, but the directed passage
 // must actually be open at departure for the full crossing duration.
 const departure=s;s=projectedMilitary(s,t.context.seconds);
 const a=q.actorId,w=s.militaryCampaigns?.[p.campaign],u=s.militaryUnits?.[p.unit],bad={reason:'military-authority'};
 if(q.intent!=='attempt'||!live(s,a)||(!sharedCivicOrder(t)&&t.context.actorId!==a))return bad;
 if(p.kind==='declare'){
  if(!command(s,p.org,a))return bad;
  if(!militaryCanDeclare(s,w,p.org))return {reason:'military-diplomacy'};
  return {p,certain:true};
 }
 if(civilianKinds.includes(p.kind))return prepareCivilian(s,q,t,departure);
 if(settlementKinds.includes(p.kind))return prepareSettlement(s,q,t);
 if(p.kind==='convoy')return prepareConvoy(s,q,t,departure);
 if(u.commander!==a||!command(s,u.org,a)||u.location!==t.location)return bad;
 if(u.custody||activeSurrender(s,u))return {reason:'military-settlement-unavailable'};
 if(w.status==='ended'&&!['withdraw','rally','recover-wounded','resupply','stock-depot','draw-depot','repair-wall'].includes(p.kind))return {reason:'military-diplomacy'};
 if(['stock-depot','draw-depot'].includes(p.kind))return prepareDepot(s,q,t,u);
 if(p.kind==='muster'){
  if(u.home!==undefined&&u.location!==u.home)return {reason:'military-recruitment-location'};
  if(!restrictedMilitary(s,u.org)&&!treasury(s,u.org,a))return bad;
  if(u.reserve<p.count)return {reason:'military-recruits'};
  if((restrictedMilitary(s,u.org)?militaryFunds(s,u.org):s.economy.balances[u.org])<p.coins)return {reason:'funds'};
 }else if(p.kind==='resupply'){
  if(u.home!==undefined&&u.location!==u.home)return {reason:'military-supply-location'};
  if(!treasury(s,u.org,a))return bad;
  if((s.goods?.stocks[u.org]?.[u.supplyItem]??0)<p.amount||u.supplies>STOCK-p.amount)return {reason:'military-supply'};
 }else if(['march','withdraw'].includes(p.kind)){
  const route=s.targets[p.route],access=prepareTreatyAccess(s,route,a);if(access?.reason)return access;
  const travel=prepareTravel(s.actors[a],route,departure);
  if(travel.reason)return travel;
  if(p.kind==='withdraw'){
   const owner=ownerAt(s,travel.to);
   if(!(u.active||u.wounded)||owner&&owner!==u.org&&!militaryAllied(s,w,u.org,owner))return {reason:'military-withdrawal'};
  }else if(!u.active||u.supplies<ration(u))return {reason:'military-supply'};
  return {p,certain:true,travel};
 }else if(p.kind==='rally'){
  if(!u.active||u.morale===100||u.supplies<ration(u))return {reason:'military-recovery'};
 }else if(p.kind==='recover-wounded'){
  if(!u.wounded||u.supplies<Math.max(1,Math.ceil(u.wounded/10)))return {reason:'military-recovery'};
 }else{
  if(!militaryEnemies(s,w,u.org).length&&!(w.status==='ended'&&p.kind==='repair-wall')&&!(w.status==='planned'&&p.kind==='recon'&&militaryParticipant(w,u.org)))return {reason:'military-diplomacy'};
  if(!available(u)||u.supplies<ration(u))return {reason:'military-readiness'};
  const f=s.militaryFronts[p.front];
  if(!isCurrentFront(s,p.front))return {reason:'military-historical-front'};
  if(p.kind==='recon')return prepareRecon(s,p);
  if(p.kind==='assemble'){if(s.time>Number.MAX_SAFE_INTEGER-86400||u.assembly?.until>s.time)return {reason:'military-assembly'};return {p,certain:true};}
  if(p.kind==='battle')return prepareFormationBattle(s,p,t.context.seconds);
  if(['breach','repair-wall'].includes(p.kind))return prepareSiege(s,p);
  if(p.kind==='capture'){
   if((f.fortification??0)>0)return {reason:'military-fortification'};
   if(!militaryHostile(s,w,u.org,f.owner)||Object.values(s.militaryUnits).some(v=>militaryHostile(s,w,u.org,v.org)&&v.location===f.location&&available(v)))return {reason:'military-contested'};
  }else{
   const v=s.militaryUnits[p.opponent];
   if(v.location!==u.location||!available(v)||!militaryHostile(s,w,u.org,v.org))return {reason:'military-opponent-unavailable'};
   const combined=v=>Number((x=>x>BigInt(Number.MAX_SAFE_INTEGER)?BigInt(Number.MAX_SAFE_INTEGER):x)(BigInt(strength(v))+BigInt(nativeFormationBonus(s,v,p.front))));
   const attack=combined(u),defend=combined(v),terrain=f.owner===v.org?({fortified:5,highland:3,woodland:2,urban:3,plain:0})[f.terrain]:0;
   const readiness=v.supplies>=ration(v)?0:3;
   const dc=oppositionDC(attack,defend,terrain-readiness);
   return {p,certain:false,dc,modifier:Math.floor((u.training-50)/10)+Math.floor((u.morale-50)/20),attack,defend};
  }
 }
 return {p,certain:true};
}
function loss(u,amount){
 const casualties=Math.min(u.active,Math.max(0,amount)),dead=Math.floor(casualties/4),wounded=casualties-dead;
 u.active-=casualties;u.dead+=dead;u.wounded+=wounded;return {dead,wounded};
}
const spend=(u,x)=>{const paid=Math.min(u.supplies,x);u.supplies-=paid;return paid;};
export function applyWarfare(s,q,z,success){
 const p=z.p,w=s.militaryCampaigns?.[p.campaign],u=s.militaryUnits?.[p.unit];
 if(civilianKinds.includes(p.kind))return applyCivilian(s,z);
 if(settlementKinds.includes(p.kind))return applySettlement(s,q,z);
 if(p.kind==='convoy')return applyConvoy(s,p);
 if(p.kind==='declare'){const joining=w.status==='active';if(joining)w.joined.push(p.org);w.status='active';w.revision=s.revision;return {kind:p.kind,campaign:p.campaign,status:w.status,...(joining?{joined:p.org}:{})};}
 if(p.kind==='recon')return applyRecon(s,q,z);
 if(p.kind==='battle'){const r=applyFormationBattle(s,z,success),civilian=civilianPressure(s,p.front,2);return {...r,...(civilian?{civilian}:{})};}
 if(['breach','repair-wall'].includes(p.kind)){const r=applySiege(s,z,success),civilian=p.kind==='breach'&&r.change<0?civilianPressure(s,p.front,1):null;return {...r,...(civilian?{civilian}:{})};}
 const r={kind:p.kind,campaign:p.campaign,unit:p.unit};
 if(p.kind==='assemble'){u.assembly={target:q.targetId,front:p.front,until:s.time+86400,revision:s.revision};r.until=u.assembly.until;}
 else if(['stock-depot','draw-depot'].includes(p.kind))Object.assign(r,applyDepot(s,u,p));
 else if(p.kind==='muster'){u.reserve-=p.count;u.active+=p.count;if(restrictedMilitary(s,u.org)){s.economy.militaryFunds[u.org]-=p.coins;r.militaryFunds=militaryFunds(s,u.org);}else s.economy.balances[u.org]-=p.coins;r.recruited=p.count;r.coinsSpent=p.coins;}
 else if(p.kind==='resupply'){const stock=s.goods.stocks[u.org],n=stock[u.supplyItem]-p.amount;if(n)stock[u.supplyItem]=n;else delete stock[u.supplyItem];u.supplies+=p.amount;r.transferred=p.amount;}
 else if(['march','withdraw'].includes(p.kind)){r.suppliesSpent=spend(u,ration(u));u.location=z.travel.to;delete u.assembly;clearNativeField(u);if(p.kind==='withdraw')u.morale=Math.max(0,u.morale-5);r.location=u.location;}
 else if(p.kind==='rally'){r.suppliesSpent=spend(u,ration(u));u.morale=Math.min(100,u.morale+15);}
 else if(p.kind==='recover-wounded'){r.suppliesSpent=spend(u,Math.max(1,Math.ceil(u.wounded/10)));const healed=Math.max(1,Math.floor(u.wounded/4));u.wounded-=healed;u.active+=healed;r.recovered=healed;}
 else if(p.kind==='capture'){r.suppliesSpent=spend(u,ration(u));const f=s.militaryFronts[p.front];Object.assign(r,recordOccupation(s,f,u.org));r.front=p.front;const historicalFact=archiveOccupation(s,q,p.front,r);if(historicalFact)r.historicalFact=historicalFact;}
 else {
  const v=s.militaryUnits[p.opponent],a=u.active,b=v.active;
  r.suppliesSpent=spend(u,ration(u));r.defenderSuppliesSpent=spend(v,ration(v));
  // Abstract fantasy formation losses. No individually simulated soldiers.
  const pa=protectFormationChannels(s,u,p.front,impactBudget(z.defend,a,success?4:12),formationPressure(s,[v],p.front,strength)),pb=protectFormationChannels(s,v,p.front,impactBudget(z.attack,b,success?14:3),formationPressure(s,[u],p.front,strength));
  const attackLoss=pa.count,defendLoss=pb.count;if(pa.prevented)r.ownWardPrevented=pa.prevented;if(pb.prevented)r.opponentWardPrevented=pb.prevented;if(pa.channels)r.ownChannels=pa.channels;if(pb.channels)r.opponentChannels=pb.channels;
  r.ownLoss=loss(u,attackLoss);r.opponentLoss=loss(v,defendLoss);
  u.morale=clamp(u.morale+moraleImpact(success?5:-18,attackLoss,a),0,100);v.morale=clamp(v.morale+moraleImpact(success?-20:4,defendLoss,b),0,100);
  delete u.assembly;delete v.assembly;delete u.surrenderOffer;delete v.surrenderOffer;consumeNativeSupport(s,u,p.front);consumeNativeSupport(s,v,p.front);v.revision=s.revision;r.opponent=p.opponent;r.front=p.front;r.victory=success;r.opponentRouted=!available(v);const civilian=civilianPressure(s,p.front,1);if(civilian)r.civilian=civilian;
 }
 u.revision=s.revision;return {...r,active:u.active,morale:u.morale,supplies:u.supplies,routed:!available(u)};
}
export function settleMilitaryTruces(s){
 const ended=[];
 for(const [id,w] of Object.entries(s.militaryCampaigns??{}))if(w.status==='active'&&militaryPeace(s,w)){w.status='ended';w.revision=s.revision;for(const u of Object.values(s.militaryUnits??{})){if(u.assembly&&s.militaryFronts[u.assembly.front]?.campaign===id)delete u.assembly;if(u.surrenderOffer?.campaign===id)delete u.surrenderOffer;settleNativeField(s,u,id);}ended.push(id);}
 return ended;
}
export function warfareView(s,a){
 const member=o=>own(s.organisations[o]?.members,a);
 const units=Object.entries(s.militaryUnits??{}).filter(([,u])=>member(u.org)).map(([id,u])=>({id,...u}));
 const campaigns=Object.entries(s.militaryCampaigns??{}).filter(([,w])=>w.sides.some(member)).map(([id,w])=>({id,...w,fronts:Object.entries(s.militaryFronts??{}).filter(([,f])=>f.campaign===id).map(([id,f])=>({id,...f}))}));
 const civilians=civilianView(s,a);return {...(units.length||campaigns.length?{military:{units,campaigns,depots:depotView(s,a),prisoners:prisonerView(s,a)}}:{}),...(civilians.length?{civilianSettlements:civilians}:{})};
}
