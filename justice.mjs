// Regional justice uses committed evidence, not narration or assumed guilt.
import {activeControl} from './combat.mjs';
import {prepareTrade,applyTrade} from './goods.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const officer=(s,a,o,permission)=>live(s,a)&&s.organisations[o]?.roles[s.organisations[o].members[a]?.role]?.permissions.includes(permission);
// Optional statutory mitigation: a separate competent authority reviews a
// petition without erasing the established offense or altering its receipt.
const reviewKinds=['petition-relief','grant-relief','deny-relief'];
export const sharedJusticeKinds=Object.freeze(['investigate','adjudicate','pardon','pay','collect-fine','admit-custody','return-property','report-crime',...reviewKinds]);
const reviewOfficer=(s,a,l)=>!!l.review&&officer(s,a,l.review.jurisdiction,'appoint');
const fineDue=(l,c)=>c.relief===true?(l.review.fine??l.fine):l.fine;
const restitutionRequired=l=>l.restitutionOnly===true||l.restitutionRequired===true;
// Another jurisdiction may recognise a sentence at a specifically authored
// admission site. This grants no global jurisdiction or remote tracking.
const admissionSite=(l,loc)=>loc===l.location?{jurisdiction:l.jurisdiction,fact:l.fact}:own(l.custody?.admissions,loc)?l.custody.admissions[loc]:null;
function validAdmissions(s,l){
 const sites=l.custody.admissions;
 return rec(sites)&&Object.keys(sites).length>0&&Object.entries(sites).every(([loc,x])=>id(loc)&&loc!==l.location&&only(x,['jurisdiction','fact'])&&id(x.jurisdiction)&&own(s.organisations,x.jurisdiction)&&id(x.fact)&&s.world?.facts[x.fact]?.entityId===x.jurisdiction&&s.world.facts[x.fact].kind==='fact');
}
function knowsCurrentJudgment(s,who,key){
 const c=s.justiceCases[key];
 return s.actors[who].knowledge.some(k=>{const x=judicialNotice(s,s.world?.facts[k]);return x?.caseId===key&&x.revision===(c.reviewedAt??c.judgedAt)&&['adjudicate','grant-relief','deny-relief'].includes(x.procedure);});
}
function bountyEligible(s,who,l,key,loc){
 const x=l.custody?.bounty,c=s.justiceCases[key],a=s.actors[who],site=admissionSite(l,loc);
 return !!x&&!!site&&live(s,who)&&own(s.organisations[x.guild]?.members,who)&&![c.suspect,c.judge,c.reviewer,caseVictim(s,key)].includes(who)&&a.knowledge.includes(l.fact)&&a.knowledge.includes(site.fact)&&a.knowledge.includes(x.fact)&&knowsCurrentJudgment(s,who,key);
}
function bountyAmount(s,who,l,key,loc){
 if(!bountyEligible(s,who,l,key,loc))return 0;
 const amount=l.custody.bounty.reward,b=s.economy.balances,reserve=s.organisations[l.jurisdiction].livelihood?.coinReserve??0;
 return own(b,who)&&b[l.jurisdiction]-reserve>=amount&&Number.isSafeInteger(b[who]+amount)?amount:0;
}
function admissionOfficer(s,who,l,key,loc){
 const site=admissionSite(l,loc),a=s.actors[who],c=s.justiceCases[key];
 if(!site||!a||!officer(s,who,site.jurisdiction,'command')||!a.knowledge.includes(l.fact)||!a.knowledge.includes(site.fact))return false;
 if(loc===l.location)return true;
 // The local officer must have received the current judgment, not just
 // know a law or an obsolete sentence. Facts remain historical snapshots.
 return knowsCurrentJudgment(s,who,key);
}
const custodyDue=(l,c)=>c.relief===true?(l.review?.custodySeconds??l.custody.seconds):l.custody.seconds;
function validReview(s,l){
 const r=l.review;
 return only(r,['jurisdiction','fine','custodySeconds'])&&own(s.organisations,r.jurisdiction)&&r.jurisdiction!==l.jurisdiction&&(own(r,'fine')||own(r,'custodySeconds'))&&(!own(r,'fine')||int(r.fine,1,l.fine-1))&&(!own(r,'custodySeconds')||int(r.custodySeconds,60,(l.custody?.seconds??0)-1));
}
// Optional statutory collection is limited to an assessed, overdue fine.
// It never creates money, seizes possessions or overrides an active appeal.
const dueAt=(s,l)=>s.time+l.enforcement.graceSeconds;
const collectible=(s,l,c)=>Math.max(0,(s.economy.balances[c.suspect]??0)-Math.max(l.enforcement.reserveCoins,s.actors[c.suspect].agency?.livelihood?.coinReserve??0));
const enforceable=(s,l,c)=>!!l.enforcement&&c.status==='assessed'&&int(c.dueAt,0,s.time);
// The law attaches to an existing, finite action, not a new crime resolver.
// Legacy commerce retains its established receipt contract. New non-trade
// offenses require a local investigative lead and actual ordinary effects.
function offenseIntent(t){
 const g=t?.goods,c=t?.context;
 if(['buy','sell'].includes(g?.kind)&&!g.institution&&g.price>0&&g.uses<=1)return g.kind;
 if(g?.kind==='gather'&&!g.institution&&id(g.item)&&int(g.quantity,1,Number.MAX_SAFE_INTEGER)&&(g.harvest||g.uses<=1&&g.price===0&&id(g.vendor)))return 'gather';
 // A specific unlawful personal attack is authored under local law; lawful
 // combat and reusable fighting techniques are not crimes by default.
 if(c&&id(c.actorId)&&[0,1].includes(c.uses)&&t.combat?.kind==='strike'&&!t.combat.repeatable&&id(t.combat.opponent))return 'attempt';
 if(c&&id(c.actorId)&&[0,1].includes(c.uses)&&t.combat?.kind==='battlefield'&&['disrupt','breach'].includes(t.combat.mode)&&t.combat.independent===true&&!t.combat.repeatable)return 'attempt';
 if(c&&id(c.actorId)&&[0,1].includes(c.uses)&&only(t,['location','progress','context','physical','secret'])&&only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts']))return 'attempt';
 return null;
}
const offenseTarget=(s,key)=>s.justiceCases?.[key]?.offenseTarget??key;
const caseLaw=(s,key)=>s.justiceActions?.[offenseTarget(s,key)]?.law;
// The sentence lives on the existing case. Expiry uses the shared clock;
// no permanent immobilisation or separate prison simulation.
export function activeJudicialCustody(s,a){
 for(const [key,c] of Object.entries(s.justiceCases??{})){
  const x=c.custody;
  if(c.suspect===a&&x&&!x.departure&&x.until>s.time&&live(s,a)&&s.actors[a].location===x.location)return {caseId:key,...x};
 }
 return null;
}
// A real local escape route (for example a damaged wall or concealed
// passage) is established by the GM. Knowledge and travel feasibility
// are still enforced by the existing route owner.
export function custodyRouteAllowed(s,a,targetId){
 const x=activeJudicialCustody(s,a);
 return !x||s.justiceLaws[caseLaw(s,x.caseId)].custody.escapeRoutes?.includes(targetId)===true;
}
export function recordCustodyDeparture(s,q,result){
 const movement=result.movement;if(!movement||movement.from===movement.to)return;
 for(const [key,c] of Object.entries(s.justiceCases??{})){
  const x=c.custody;
  if(c.suspect===q.actorId&&x&&!x.departure&&x.until>s.time&&x.location===movement.from){
   x.departure={receipt:q.requestId,time:s.time};
   return {caseId:key,kind:'departed-custody',location:movement.to};
  }
 }
}
function restitutionPlan(s,key){
 const c=s.justiceCases[key],g=s.targets[offenseTarget(s,key)]?.goods;
 if(!g?.theft||c.restitution||!['assessed','paid'].includes(c.status)||!own(s.goods?.stocks,c.suspect)||!own(s.goods.stocks,g.vendor))return {reason:'justice-capability'};
 return prepareTrade(s,c.suspect,{kind:'sell',vendor:g.vendor,item:g.item,quantity:g.quantity,price:0});
}
const caseVictim=(s,key)=>{const c=s.targets[offenseTarget(s,key)]?.combat;return c?.kind==='strike'?c.opponent:undefined;};
function attemptedInjury(t,result,actor,a){
 const b=result?.combat;
 return a.attempts===true&&t.combat?.kind==='strike'&&t.context.actorId===actor&&t.context.uses===0&&b?.kind==='strike'&&b.opponent===t.combat.opponent&&!b.interrupted&&typeof b.hit==='boolean'&&b.damage===0&&typeof result.success==='boolean'&&t.progress===Number(result.success);
}
function offenseEvidence(t,result,actor,a){
 if(attemptedInjury(t,result,actor,a))return true;
 if(result?.success!==true)return false;
 const kind=offenseIntent(t);
 if(kind==='attempt'&&t.combat?.kind==='strike'){const b=result.combat;return t.context.actorId===actor&&t.context.uses===0&&t.progress===1&&b?.kind==='strike'&&b.opponent===t.combat.opponent&&b.hit===true&&!b.interrupted&&int(b.damage,1,Number.MAX_SAFE_INTEGER);}
 if(kind==='attempt'&&t.combat?.independent===true){const b=result.combat;return t.context.actorId===actor&&t.context.uses===0&&t.progress===1&&b?.kind==='battlefield'&&b.independent===true&&b.actorId===actor&&b.mode===t.combat.mode&&b.unit===t.combat.unit&&b.front===t.combat.front&&b.hit===true&&(b.mode==='breach'?int(-b.change,1,Number.MAX_SAFE_INTEGER):b.mode==='disrupt'&&int(b.disrupted,1,Number.MAX_SAFE_INTEGER));}
 if(kind==='attempt')return t.context.actorId===actor&&t.context.uses===0&&t.progress===1&&Array.isArray(result.discovery?.learned)&&result.discovery.learned.every(k=>t.context.successFacts.includes(k));
 if(kind==='gather'&&t.goods.theft){const g=t.goods,b=result.inventory?.theft;return g.theft.actor===actor&&g.uses===0&&t.progress===1&&result.inventory?.kind==='gather'&&result.inventory.items?.[g.item]===g.quantity&&result.inventory.coinDelta===0&&b?.source===g.vendor&&b.item===g.item&&b.quantity===g.quantity;}
 if(kind==='gather'){const g=t.goods,h=result.inventory?.harvest;return result.inventory?.kind===kind&&result.inventory.items?.[g.item]===g.quantity&&(g.harvest?h?.species===g.harvest.species&&h.individuals===g.harvest.individuals&&(!a.reserveOnly||h.conservation?.reserve===g.harvest.reserve&&h.conservation.remaining<g.harvest.reserve):g.uses===0&&t.progress===1);}
 return !!kind&&t.goods.uses===0&&result.inventory?.kind===kind;
}
export function registerJustice(s,inputs){
 for(const k of ['justiceLaws','justiceActions'])for(const [i,v] of Object.entries(inputs[k]??{})){const m=s[k]??={};if(!id(i)||own(m,i)||k==='justiceActions'&&(s.targets[i]?.progress!==0||s.targets[i]?.goods&&(s.targets[i].goods.harvest?!int(s.targets[i].goods.uses,1,Number.MAX_SAFE_INTEGER):s.targets[i].goods.uses!==1)||s.targets[i]?.context&&s.targets[i].context.uses!==1))throw Error('invalid justice registration');m[i]=structuredClone(v);}
}
export function validateJustice(s){
 for(const k of ['justiceLaws','justiceActions','justiceCases'])if(own(s,k)&&!rec(s[k]))throw Error('invalid justice registry');
 for(const [i,l] of Object.entries(s.justiceLaws??{}))if(!id(i)||!only(l,['jurisdiction','location','fact','fine','review','enforcement','custody','restitutionOnly','restitutionRequired','discretionaryPardon'])||!own(s.organisations,l.jurisdiction)||!own(s.economy?.balances,l.jurisdiction)||!id(l.location)||s.world?.facts[l.fact]?.entityId!==l.jurisdiction||!int(l.fine,0,1000000)||own(l,'discretionaryPardon')&&l.discretionaryPardon!==true||l.fine===0&&(!l.custody&&l.restitutionOnly!==true||own(l,'enforcement'))||own(l,'restitutionOnly')&&(l.restitutionOnly!==true||l.fine!==0||own(l,'custody'))||own(l,'restitutionRequired')&&(l.restitutionRequired!==true||l.restitutionOnly===true)||own(l,'review')&&!validReview(s,l)||own(l,'enforcement')&&(!only(l.enforcement,['graceSeconds','reserveCoins'])||!int(l.enforcement.graceSeconds,60,30*86400)||!int(l.enforcement.reserveCoins,0,1000000)))throw Error('invalid justice law');
 for(const l of Object.values(s.justiceLaws??{}))if(own(l,'custody')&&(!only(l.custody,['seconds','escapeRoutes','admissions','bounty'])||!int(l.custody.seconds,60,30*86400)||own(l.custody,'admissions')&&!validAdmissions(s,l)||own(l.custody,'bounty')&&(!only(l.custody.bounty,['guild','fact','reward'])||!own(s.organisations,l.custody.bounty.guild)||s.world?.facts[l.custody.bounty.fact]?.entityId!==l.jurisdiction||s.world.facts[l.custody.bounty.fact].kind!=='fact'||!int(l.custody.bounty.reward,1,1000000))||own(l.custody,'escapeRoutes')&&(!Array.isArray(l.custody.escapeRoutes)||new Set(l.custody.escapeRoutes).size!==l.custody.escapeRoutes.length||l.custody.escapeRoutes.some(k=>!id(k)||!admissionSite(l,s.targets[k]?.location)||!s.targets[k]?.travel?.knowledge||s.targets[k].travel.to===s.targets[k].location))))throw Error('invalid custody term');
 for(const [i,a] of Object.entries(s.justiceActions??{})){
  const t=s.targets[i],l=s.justiceLaws?.[a?.law];if(!t||!l||(a.kind==='admit-custody'?!admissionSite(l,t.location):t.location!==l.location)||!only(a,['law','kind','offense','lead','reserveOnly','attempts','witnesses','recipient','publicSettlement'])||!(a.kind==='offense'||sharedJusticeKinds.includes(a.kind))||reviewKinds.includes(a.kind)&&(!l.review||!t.context?.sharedJustice)||a.kind==='collect-fine'&&(!l.enforcement||!t.context?.sharedJustice)||a.kind==='admit-custody'&&(!l.custody||!t.context?.sharedJustice||!t.context.requiresKnowledge.includes(admissionSite(l,t.location)?.fact))||a.kind==='return-property'&&!t.context?.sharedJustice||l.fine===0&&a.kind==='pay'||a.kind==='pardon'&&(!l.discretionaryPardon||!t.context?.sharedJustice))throw Error('invalid justice action');
  if(a.kind==='offense'){
   const kind=offenseIntent(t);
   if(!kind||restitutionRequired(l)&&!t.goods?.theft||own(a,'publicSettlement')&&(!a.lead||!s.civilianSettlements?.[a.publicSettlement]?.governance||s.civilianSettlements[a.publicSettlement].location!==l.location)||own(a,'recipient')||own(a,'offense')||own(a,'witnesses')&&(!a.lead||!Array.isArray(a.witnesses)||!a.witnesses.length||new Set(a.witnesses).size!==a.witnesses.length||a.witnesses.some(w=>!id(w)||!s.actors[w]?.living))||own(a,'attempts')&&(a.attempts!==true||t.combat?.kind!=='strike')||own(a,'reserveOnly')&&(a.reserveOnly!==true||!t.goods?.harvest?.reserve)||(['gather','attempt'].includes(kind)&&!own(a,'lead'))||own(a,'lead')&&(!id(a.lead)||s.world?.facts[a.lead]?.entityId!==l.jurisdiction))throw Error('invalid justice offense');
  }
  else if(!t.context||own(a,'publicSettlement')||(a.kind==='report-crime'?(!t.context.sharedJustice||!id(a.recipient)||!s.actors[a.recipient]?.living):own(a,'recipient'))||own(a,'witnesses')||own(a,'lead')||own(a,'reserveOnly')||own(a,'attempts')||!t.context.requiresKnowledge.includes(l.fact)||(t.context.sharedJustice===true?own(a,'offense')||t.context.uses!==1: s.justiceActions[a.offense]?.kind!=='offense'||s.justiceActions[a.offense]?.law!==a.law||!!s.targets[a.offense]?.goods?.harvest))throw Error('invalid justice procedure');
 }
 for(const [law,l] of Object.entries(s.justiceLaws??{}))if(restitutionRequired(l)&&!Object.values(s.justiceActions??{}).some(a=>a.law===law&&a.kind==='return-property'))throw Error('missing restitution procedure');
 for(const [i,c] of Object.entries(s.justiceCases??{})){
  const target=offenseTarget(s,i),a=s.justiceActions?.[target],l=s.justiceLaws?.[a?.law],harvest=!!s.targets[target]?.goods?.harvest;if(a?.kind!=='offense'||!l||harvest!==own(c,'offenseTarget')||harvest&&(!id(i)||!id(c.offenseTarget)||i===target)||!only(c,['offenseTarget','suspect','revision','time','status','receipt','investigator','investigatedAt','judge','judgedAt','paidAt','appealedAt','reviewer','reviewedAt','relief','dueAt','assessmentReceipt','collection','custody','restitution','pardonReceipt','reviewReceipt'])||!own(s.actors,c.suspect)||!int(c.revision,1,s.revision)||!int(c.time,0,s.time)||!['uninvestigated','investigated','assessed','appealed','paid','pardoned'].includes(c.status))throw Error('invalid justice case');
  const receipt=s.history?.[c.receipt]?.result;if(!id(c.receipt)||receipt?.revision!==c.revision||receipt.justice?.caseId!==i||receipt.justice?.suspect!==c.suspect||receipt.justice?.kind!=='offense'||!offenseEvidence(s.targets[target],receipt,c.suspect,a)||harvest&&receipt.justice.offenseTarget!==target)throw Error('invalid offense receipt');
  if(c.status==='uninvestigated'){if(Object.keys(c).length!==5+Number(harvest))throw Error('invalid undiscovered case');continue;}
  if(!own(s.actors,c.investigator)||[c.suspect,caseVictim(s,i)].includes(c.investigator)||!int(c.investigatedAt,c.revision+1,s.revision))throw Error('invalid investigation');
  if(c.status==='investigated'){if(Object.keys(c).length!==7+Number(harvest))throw Error('invalid investigation state');continue;}
  if(!own(s.actors,c.judge)||[c.suspect,c.investigator,caseVictim(s,i)].includes(c.judge)||!int(c.judgedAt,c.investigatedAt+1,s.revision))throw Error('invalid independent judgment');
  if(c.status==='pardoned'){
   const r=s.history?.[c.pardonReceipt]?.result;
   if(!l.discretionaryPardon||!id(c.pardonReceipt)||Object.keys(c).length!==10+Number(harvest)||r?.success!==true||r.revision!==c.judgedAt||r.justice?.caseId!==i||r.justice.kind!=='pardon'||r.justice.status!=='pardoned'||r.justice.judge!==c.judge)throw Error('invalid judicial pardon');
   continue;
  }
  if(own(c,'pardonReceipt'))throw Error('invalid judicial pardon');
  const appealed=own(c,'appealedAt'),reviewed=own(c,'reviewedAt');
  if(appealed&&(!l.review||!int(c.appealedAt,c.judgedAt+1,s.revision))||c.status==='appealed'!== (appealed&&!reviewed)||reviewed&&(!appealed||!own(s.actors,c.reviewer)||[c.suspect,c.investigator,c.judge,caseVictim(s,i)].includes(c.reviewer)||!int(c.reviewedAt,c.appealedAt+1,s.revision)||typeof c.relief!=='boolean')||!reviewed&&(own(c,'reviewer')||own(c,'relief')))throw Error('invalid judicial review');
  if(l.review?.custodySeconds!==undefined&&reviewed){
   const r=s.history?.[c.reviewReceipt]?.result;
   if(!id(c.reviewReceipt)||r?.success!==true||r.revision!==c.reviewedAt||r.justice?.caseId!==i||r.justice.kind!==(c.relief?'grant-relief':'deny-relief')||r.justice.reviewer!==c.reviewer||r.justice.custodySeconds!==custodyDue(l,c))throw Error('invalid custody review receipt');
  }else if(own(c,'reviewReceipt'))throw Error('invalid custody review receipt');
  if(c.status==='paid'?(l.fine===0||!int(c.paidAt,(c.reviewedAt??c.judgedAt)+1,s.revision)):own(c,'paidAt'))throw Error('invalid fine settlement');
  if(own(c,'restitution')){
   const x=c.restitution,g=s.targets[target].goods,z=s.history?.[x?.receipt]?.result;
   if(!g?.theft||!only(x,['receipt','revision'])||!int(x.revision,c.judgedAt+1,s.revision)||z?.revision!==x.revision||z.success!==true||z.justice?.caseId!==i||z.justice.kind!=='return-property'||z.justice.item!==g.item||z.justice.quantity!==g.quantity||z.justice.recipient!==g.vendor)throw Error('invalid property restitution');
  }
  if(c.custody){
   const x=c.custody,z=s.history?.[x.receipt]?.result,h=s.history?.[x.capture]?.result?.combat;
   if(!l.custody||!only(x,['officer','receipt','capture','location','start','until','departure','bounty'])||!own(s.actors,x.officer)||[c.suspect,c.judge,caseVictim(s,i)].includes(x.officer)||!admissionSite(l,x.location)||x.location!==l.location&&z?.justice?.location!==x.location||!int(x.start,c.time,s.time)||x.until!==x.start+custodyDue(l,c)||!Number.isSafeInteger(x.until)||z?.success!==true||z.revision<=c.judgedAt||z.justice?.kind!=='admit-custody'||z.justice.caseId!==i||z.justice.custodyUntil!==x.until||z.justice.officer!==x.officer||z.justice.capture!==x.capture||h?.kind!=='control'||!['capture','maintain'].includes(h.mode)||h.phase!=='captured'||h.established!==true||h.actorId!==x.officer||h.opponent!==c.suspect||h.until<=x.start)throw Error('invalid judicial custody evidence');
   if(own(x,'bounty')&&(!l.custody.bounty||x.bounty!==l.custody.bounty.reward||z.justice.bounty!==x.bounty||z.justice.bountyRecipient!==x.officer)||!own(x,'bounty')&&own(z.justice,'bounty'))throw Error('invalid custody bounty receipt');
   if(own(x,'departure')){
    const d=x.departure,r=s.history?.[d?.receipt]?.result;
    if(!only(d,['receipt','time'])||!int(d.time,x.start,x.until-1)||d.time>s.time||r?.justiceCustody?.caseId!==i||r.justiceCustody.kind!=='departed-custody'||r.movement?.from!==x.location||r.movement.to===x.location)throw Error('invalid custody departure');
   }
  }
  if(l.enforcement){
   const a=s.history?.[c.assessmentReceipt]?.result,expected=c.reviewedAt===undefined?'adjudicate':c.relief?'grant-relief':'deny-relief';
   if(!int(c.dueAt,l.enforcement.graceSeconds,Number.MAX_SAFE_INTEGER)||c.dueAt-l.enforcement.graceSeconds<c.time||c.dueAt-l.enforcement.graceSeconds>s.time||!id(c.assessmentReceipt)||a?.success!==true||a.revision!==(c.reviewedAt??c.judgedAt)||a.justice?.caseId!==i||a.justice.kind!==expected||a.justice.dueAt!==c.dueAt)throw Error('invalid fine deadline');
   if(own(c,'collection')){
    const v=c.collection,z=s.history?.[v?.receipt]?.result;
    if(c.status!=='paid'||!only(v,['actor','receipt','time'])||!own(s.actors,v.actor)||[c.suspect,c.judge,c.reviewer].includes(v.actor)||!int(v.time,c.dueAt,s.time)||!id(v.receipt)||z?.success!==true||z.revision!==c.paidAt||z.justice?.kind!=='collect-fine'||z.justice.caseId!==i||z.justice.collector!==v.actor||z.justice.collectedFrom!==c.suspect||z.justice.fine!==fineDue(l,c)||z.justice.collectedAt!==v.time)throw Error('invalid fine collection receipt');
   }
  }else if(['dueAt','assessmentReceipt','collection'].some(k=>own(c,k)))throw Error('invalid fine enforcement state');
 }
}
const caseKey=(s,q,a)=>s.targets[q.targetId].context?.sharedJustice===true?q.inputs?.justiceCase:a.offense;
export function prepareJustice(s,q){
 const a=s.justiceActions?.[q.targetId],shared=s.targets[q.targetId]?.context?.sharedJustice===true,bad={reason:'justice-capability'};
 if(q.inputs?.justiceCase!==undefined&&!shared)return bad;
 if(!a)return shared?bad:null;
 if(a.kind==='offense')return shared||q.intent!==offenseIntent(s.targets[q.targetId])||!s.targets[q.targetId].goods?.harvest&&own(s.justiceCases,q.targetId)?bad:null;
 const key=caseKey(s,q,a),target=offenseTarget(s,key),offense=s.justiceActions?.[target],l=s.justiceLaws[a.law],c=s.justiceCases?.[key],who=q.actorId;
 if(!id(key)||offense?.kind!=='offense'||offense.law!==a.law||!c||!s.actors[who].knowledge.includes(l.fact)||q.intent!=='attempt')return bad;
 if(a.kind==='report-crime'){
  const recipient=a.recipient,receiver=s.actors[recipient],reporter=s.actors[who];
  return c.status==='uninvestigated'&&who!==c.suspect&&who!==recipient&&recipient!==c.suspect&&recipient!==caseVictim(s,key)&&live(s,who)&&officer(s,recipient,l.jurisdiction,'command')&&reporter.location===l.location&&receiver.location===l.location&&offense.lead&&reporter.knowledge.includes(offense.lead)&&receiver.knowledge.includes(l.fact)&&!receiver.knowledge.includes(offense.lead)?null:bad;
 }
 if(a.kind==='investigate')return c.status==='uninvestigated'&&![c.suspect,caseVictim(s,key)].includes(who)&&officer(s,who,l.jurisdiction,'command')&&(!shared&&!['gather','attempt'].includes(offenseIntent(s.targets[target]))||offense.lead&&s.actors[who].knowledge.includes(offense.lead))?null:bad;
 if(a.kind==='pardon')return l.discretionaryPardon&&c.status==='investigated'&&![c.suspect,c.investigator,caseVictim(s,key)].includes(who)&&officer(s,who,l.jurisdiction,'appoint')?null:bad;
 if(a.kind==='adjudicate')return c.status==='investigated'&&![c.suspect,c.investigator,caseVictim(s,key)].includes(who)&&officer(s,who,l.jurisdiction,'appoint')&&(!l.enforcement||Number.isSafeInteger(dueAt(s,l)+s.targets[q.targetId].context.seconds))?null:bad;
 if(a.kind==='petition-relief')return l.review&&c.status==='assessed'&&!own(c,'appealedAt')&&who===c.suspect&&!(l.review.custodySeconds!==undefined&&c.custody)?null:bad;
 if(['grant-relief','deny-relief'].includes(a.kind))return c.status==='appealed'&&reviewOfficer(s,who,l)&&![c.suspect,c.investigator,c.judge,caseVictim(s,key)].includes(who)&&(!l.enforcement||Number.isSafeInteger(dueAt(s,l)+s.targets[q.targetId].context.seconds))?null:bad;
 if(a.kind==='return-property'){
  if(who!==c.suspect)return bad;
  const p=restitutionPlan(s,key);return p.reason?{reason:p.reason}:null;
 }
 if(a.kind==='admit-custody'){
  const loc=s.targets[q.targetId].location;
  if(!l.custody||!['assessed','paid'].includes(c.status)||c.custody||[c.suspect,c.judge,caseVictim(s,key)].includes(who)||!admissionOfficer(s,who,l,key,loc)&&!bountyAmount(s,who,l,key,loc)||activeJudicialCustody(s,c.suspect)||s.actors[who].location!==loc||s.actors[c.suspect].location!==loc)return bad;
  const h=activeControl(s,who),end=s.time+s.targets[q.targetId].context.seconds;
  return h?.role==='holder'&&h.phase==='captured'&&h.victim===c.suspect&&h.until>end&&Number.isSafeInteger(end+custodyDue(l,c))?null:bad;
 }
 if(a.kind==='collect-fine'){
  if(!enforceable(s,l,c)||[c.suspect,c.judge,c.reviewer].includes(who)||!officer(s,who,l.jurisdiction,'command')||!live(s,c.suspect)||s.actors[c.suspect].location!==l.location||s.actors[who].location!==l.location)return bad;
  const fine=fineDue(l,c);return collectible(s,l,c)>=fine&&Number.isSafeInteger(s.economy.balances[l.jurisdiction]+fine)?null:{reason:'justice-funds'};
 }
 if(c.status!=='assessed'||who!==c.suspect||l.fine===0)return bad;
 const b=s.economy.balances,fine=fineDue(l,c);return (b[who]??0)>=fine&&Number.isSafeInteger(b[l.jurisdiction]+fine)?null:{reason:'justice-funds'};
}
export function applyJustice(s,q,result){
 const a=s.justiceActions?.[q.targetId];if(!a||a.kind!=='offense'&&!result.success)return;
 const l=s.justiceLaws[a.law],who=q.actorId;
 if(a.kind==='offense'){
  const t=s.targets[q.targetId],harvest=!!t.goods?.harvest;
  if(!offenseEvidence(t,result,who,a))return;
  let key=q.targetId;
  if(harvest){key='harvest-case-'+s.revision;let i=0;while(own(s.justiceActions,key)||own(s.justiceCases,key))key='harvest-case-'+s.revision+'-'+(++i);}
  if(own(s.justiceCases,key))return;
  const source=harvest?{offenseTarget:q.targetId}:{};
  (s.justiceCases??={})[key]={...source,suspect:who,revision:s.revision,time:s.time,status:'uninvestigated',receipt:q.requestId};
  // The GM establishes actual possible observers for this particular event.
  // Only living, present observers gain the lead; no global police alert or
  // disclosure of witnesses to the offender through the action receipt.
  for(const w of a.witnesses??[])if(w!==who&&live(s,w)&&s.actors[w].location===t.location&&!s.actors[w].knowledge.includes(a.lead))s.actors[w].knowledge.push(a.lead);
  return {kind:'offense',law:a.law,caseId:key,...source,suspect:who,...(caseVictim(s,key)?{victim:caseVictim(s,key)}:{}),...(attemptedInjury(t,result,who,a)?{attempted:true}:{}),status:'uninvestigated'};
 }
 const key=caseKey(s,q,a),c=s.justiceCases[key];
 if(a.kind==='report-crime'){
  const lead=s.justiceActions[offenseTarget(s,key)].lead,receiver=s.actors[a.recipient];
  if(!receiver.knowledge.includes(lead))receiver.knowledge.push(lead);
  return {kind:a.kind,caseId:key,status:c.status,reporter:who,recipient:a.recipient};
 }
 if(a.kind==='return-property'){
  const p=restitutionPlan(s,key);if(p.reason)return;
  const g=s.targets[offenseTarget(s,key)].goods;
  applyTrade(s,who,p);c.restitution={receipt:q.requestId,revision:s.revision};
  return {kind:a.kind,caseId:key,status:c.status,item:g.item,quantity:g.quantity,recipient:g.vendor};
 }
 if(a.kind==='admit-custody'){
  const h=activeControl(s,who);if(h?.role!=='holder'||h.phase!=='captured'||h.victim!==c.suspect)return;
  const location=s.targets[q.targetId].location,bounty=bountyAmount(s,who,l,key,location);
  c.custody={officer:who,receipt:q.requestId,capture:h.receipt,location,start:s.time,until:s.time+custodyDue(l,c)};delete s.actors[c.suspect].combatHold;
  if(bounty){s.economy.balances[l.jurisdiction]-=bounty;s.economy.balances[who]+=bounty;c.custody.bounty=bounty;}
  return {kind:a.kind,caseId:key,status:c.status,officer:who,capture:h.receipt,custodyUntil:c.custody.until,...(location!==l.location?{location}:{}),...(bounty?{bounty,bountyRecipient:who}:{})};
 }
 if(a.kind==='investigate'){c.status='investigated';c.investigator=who;c.investigatedAt=s.revision;}
 if(a.kind==='pardon'){c.status='pardoned';c.judge=who;c.judgedAt=s.revision;c.pardonReceipt=q.requestId;return {kind:a.kind,caseId:key,status:c.status,judge:who};}
 if(a.kind==='adjudicate'){c.status='assessed';c.judge=who;c.judgedAt=s.revision;}
 if(a.kind==='petition-relief'){c.status='appealed';c.appealedAt=s.revision;}
 if(['grant-relief','deny-relief'].includes(a.kind)){c.status='assessed';c.reviewer=who;c.reviewedAt=s.revision;c.relief=a.kind==='grant-relief';if(l.review.custodySeconds!==undefined)c.reviewReceipt=q.requestId;}
 if(l.enforcement&&['adjudicate','grant-relief','deny-relief'].includes(a.kind)){c.dueAt=dueAt(s,l);c.assessmentReceipt=q.requestId;}
 if(a.kind==='pay'||a.kind==='collect-fine'){
  const fine=fineDue(l,c),debtor=c.suspect;s.economy.balances[debtor]-=fine;s.economy.balances[l.jurisdiction]+=fine;c.status='paid';c.paidAt=s.revision;
  if(a.kind==='collect-fine')c.collection={actor:who,receipt:q.requestId,time:s.time};
 }
 return {kind:a.kind,caseId:key,status:c.status,...(l.custody&&['adjudicate','grant-relief','deny-relief'].includes(a.kind)?{custodySeconds:custodyDue(l,c)}:{}),...(l.review?.custodySeconds!==undefined&&['grant-relief','deny-relief'].includes(a.kind)?{reviewer:who}:{}),...(l.fine>0&&['adjudicate','pay','collect-fine',...reviewKinds].includes(a.kind)?{fine:fineDue(l,c)}:{}),...(a.kind==='adjudicate'&&restitutionRequired(l)?{restitutionRequired:true}:{}),...(own(c,'dueAt')?{dueAt:c.dueAt}:{}),...(a.kind==='collect-fine'?{collector:who,collectedFrom:c.suspect,collectedAt:s.time}:{})};
}
// A publicly disclosed judgment is a dated snapshot of an actual court
// receipt. Reading it does not reveal later proceedings or private leads.
export function judicialNotice(s,f){
 const x=f?.judicialNotice;if(!only(x,['receipt'])||!id(x.receipt))return null;
 const r=s.history?.[x.receipt]?.result,p=r?.justice,c=s.justiceCases?.[p?.caseId],l=c&&s.justiceLaws[caseLaw(s,p.caseId)];
 if(!r||r.success!==true||!l||!['adjudicate','pardon','grant-relief','deny-relief','pay','collect-fine','admit-custody','return-property'].includes(p.kind)||!int(r.revision,0,f.revision-1)||f.entityId!==l.jurisdiction)return null;
 return {caseId:p.caseId,law:caseLaw(s,p.caseId),jurisdiction:l.jurisdiction,suspect:c.suspect,status:p.status,procedure:p.kind,revision:r.revision,...(p.fine!==undefined?{fine:p.fine}:{}),...(p.custodySeconds!==undefined?{custodySeconds:p.custodySeconds}:{})};
}
export function justiceView(s,who){
 const cases=Object.entries(s.justiceCases??{}).flatMap(([key,c])=>{const l=s.justiceLaws[caseLaw(s,key)],official=officer(s,who,l.jurisdiction,'command')||officer(s,who,l.jurisdiction,'appoint');if(c.suspect!==who&&(!official||c.status==='uninvestigated')&&!(own(c,'appealedAt')&&reviewOfficer(s,who,l)&&s.actors[who].knowledge.includes(l.fact)))return [];return [{id:key,law:caseLaw(s,key),suspect:c.suspect,...(caseVictim(s,key)?{victim:caseVictim(s,key)}:{}),...(s.history?.[c.receipt]?.result?.justice?.attempted?{attempted:true}:{}),status:c.status,...(l.fine>0&&['assessed','appealed','paid'].includes(c.status)?{fine:fineDue(l,c)}:{}),...(restitutionRequired(l)&&['assessed','appealed','paid'].includes(c.status)?{restitutionRequired:!c.restitution}:{}),...(own(c,'relief')?{relief:c.relief}:{}),...(own(c,'dueAt')?{dueAt:c.dueAt,overdue:enforceable(s,l,c)}:{}),...(c.collection?{collected:true}:{}),...(c.restitution?{propertyReturned:true}:{}),...(c.custody?{custodyUntil:c.custody.until,custodyStatus:c.custody.departure?'departed':c.custody.until<=s.time?'served':'confined'}:l.custody&&['assessed','appealed','paid'].includes(c.status)?{custodySeconds:custodyDue(l,c)}:{})}];});
 const notices=(s.actors[who]?.knowledge??[]).flatMap(fact=>{const x=judicialNotice(s,s.world?.facts[fact]);return x?[{fact,...x}]:[];});
 const bounties=Object.entries(s.justiceCases??{}).flatMap(([key,c])=>{
  const l=s.justiceLaws[caseLaw(s,key)],loc=s.actors[who].location;
  if(c.custody||!['assessed','paid'].includes(c.status)||!bountyEligible(s,who,l,key,loc))return [];
  return [{caseId:key,suspect:c.suspect,jurisdiction:l.jurisdiction,reward:l.custody.bounty.reward,funded:!!bountyAmount(s,who,l,key,loc)}];
 });
 return {...(cases.length?{justiceCases:cases}:{}),...(notices.length?{judicialNotices:notices}:{}),...(bounties.length?{judicialBounties:bounties}:{})};
}

// Shared local court procedures are reusable across disclosed cases under the
// same law. Readiness is rechecked by the ordinary action planner at execution.
export function justiceOptions(s,who,ready=()=>true){
 const actor=s.actors[who];if(!actor?.living?.health.hp)return [];
 const options=[];
 for(const [targetId,p] of Object.entries(s.justiceActions??{})){
  const t=s.targets[targetId],ctx=t.context;
  if(!ctx?.sharedJustice||t.location!==actor.location||!ctx.requiresKnowledge.every(k=>actor.knowledge.includes(k)))continue;
  for(const caseId of Object.keys(s.justiceCases??{})){
   const q={actorId:who,targetId,intent:'attempt',inputs:{justiceCase:caseId}};
   if(prepareJustice(s,q)||!ready(q))continue;
   options.push({targetId,intent:q.intent,inputs:q.inputs,kind:p.kind,description:ctx.description,seconds:ctx.seconds});
  }
 }
 return options;
}
// A disclosed sentence is a reason to attempt apprehension, never a
// substitute for contact, successful control, consent or prison admission.
// A dated report may be mistaken. It is a lead, not a live location lookup.
// The GM authors and discloses it using the ordinary world fact owner.
export function validJudicialSighting(s,f){
 const x=f?.judicialSighting,c=s.justiceCases?.[x?.caseId],l=c&&s.justiceLaws[caseLaw(s,x.caseId)];
 return only(x,['caseId','location','observedAt','validUntil'])&&id(x.caseId)&&id(x.location)&&!!l?.custody&&int(x.observedAt,c.time,s.time)&&int(x.validUntil,x.observedAt+1,Number.MAX_SAFE_INTEGER)&&f.discovery==='narrative'&&['fact','rumour'].includes(f.kind)&&s.world?.entities[f.entityId]?.links.some(k=>k.kind==='actor'&&k.id===c.suspect)&&!!admissionSite(l,x.location);
}
export function judicialPursuitGoals(s,who,routeToward){
 const a=s.actors[who],p=a?.agency?.personality;
 if(!p||!live(s,who)||a.wildlife||activeControl(s,who)||activeJudicialCustody(s,who))return [];
 const latest=new Map();
 for(const k of a.knowledge){
  const f=s.world?.facts[k],x=f?.judicialSighting;if(!x)continue;
  const old=latest.get(x.caseId);
  if(!old||x.observedAt>old.observedAt||x.observedAt===old.observedAt&&f.revision>old.revision)latest.set(x.caseId,{...x,revision:f.revision,fact:k});
 }
 const out=[];
 // Removing secret routes from the preview prevents an undisclosed path
 // from directing the decision, even as a later leg of the journey.
 const knownRoutes={...s,targets:Object.fromEntries(Object.entries(s.targets).filter(([,t])=>!own(t,'secret')))};
 for(const [key,x] of latest){
  if(x.validUntil<=s.time||x.location===a.location)continue;
  const c=s.justiceCases?.[key],law=c&&caseLaw(s,key),l=law&&s.justiceLaws[law];
  if(!l?.custody||c.custody||!['assessed','paid'].includes(c.status)||[c.suspect,c.judge,c.reviewer,caseVictim(s,key)].includes(who)||!knowsCurrentJudgment(s,who,key))continue;
  const duty=p.diligence>=60&&admissionOfficer(s,who,l,key,x.location),paid=p.ambition>=p.caution+20&&bountyAmount(s,who,l,key,x.location);
  if(!duty&&!paid||!Object.entries(s.justiceActions).some(([k,v])=>v.law===law&&v.kind==='admit-custody'&&s.targets[k].location===x.location&&s.targets[k].context.requiresKnowledge.every(f=>a.knowledge.includes(f))))continue;
  // No read of the suspect's actual remote position, resources or health.
  for(const targetId of routeToward(knownRoutes,a,x.location))out.push({id:targetId+'-'+x.fact,source:'justice',targetId,intent:'move',motive:duty?'duty':'growth',priority:65,repeat:true,done:false});
 }
 return out;
}
export function judicialApprehension(s,who){
 const a=s.actors[who],p=a?.agency?.personality;
 if(!p||!live(s,who))return [];
 const out=new Set();
 for(const [key,c] of Object.entries(s.justiceCases??{})){
  const law=caseLaw(s,key),l=s.justiceLaws[law],suspect=c.suspect;
  if(!l.custody||c.custody||!['assessed','paid'].includes(c.status)||[suspect,c.judge,caseVictim(s,key)].includes(who)||!(p.diligence>=60&&admissionOfficer(s,who,l,key,a.location)||p.ambition>=p.caution+20&&bountyAmount(s,who,l,key,a.location))||!live(s,suspect)||s.actors[suspect].location!==a.location||activeJudicialCustody(s,suspect))continue;
  if(!Object.entries(s.justiceActions).some(([k,x])=>x.law===law&&x.kind==='admit-custody'&&s.targets[k].location===a.location&&s.targets[k].context.requiresKnowledge.every(f=>a.knowledge.includes(f))))continue;
  out.add(suspect);
 }
 return [...out];
}
export function justiceGoals(s,who){
 const actor=s.actors[who],p=actor.agency?.personality;
 if(!p)return [];
 // Voluntary debt settlement competes with the offender's own livelihood
 // plans as a personal interest, not an institutional duty. Preserve the
 // disposition gate and the existing planner's actual affordability check.
 const options=justiceOptions(s,who);
 const pardonCases=new Set(options.filter(x=>x.kind==='pardon').map(x=>x.inputs.justiceCase));
 return options.filter(x=>{
  const c=s.justiceCases[x.inputs.justiceCase],l=s.justiceLaws[caseLaw(s,x.inputs.justiceCase)],balance=s.economy.balances[c.suspect]??0;
  if(x.kind==='report-crime'){
   // The reporter knows this lead, not undiscovered offenses or private
   // motives. Familiarity, fear and loyalty can make reporting unattractive.
   const r=actor.agency.relationships[c.suspect];
   return p.compassion+p.diligence>=p.caution+Math.max(0,r?.fear??0)+Math.max(0,r?.loyalty??0)+40;
  }
  if(['adjudicate','pardon'].includes(x.kind)&&pardonCases.has(x.inputs.justiceCase)){
   const r=actor.agency.relationships?.[c.suspect],mercy=p.compassion+Math.floor((r?.loyalty??0)/2)>p.diligence+Math.floor(p.caution/2);
   return p.diligence>=60&&(x.kind==='pardon')===mercy;
  }
  if(['pay','return-property'].includes(x.kind))return p.caution+p.diligence>=100;
  if(x.kind==='petition-relief')return (balance<l.fine||l.review.custodySeconds!==undefined)&&p.caution+p.diligence>=100;
  if(['grant-relief','deny-relief'].includes(x.kind)){// The reviewer knows the submitted petition, not the private wallet.
   const grant=p.compassion>=p.caution;return p.diligence>=60&&(x.kind==='grant-relief')===grant;}
  return p.diligence>=60;
 }).map(x=>({id:x.targetId+'-'+x.inputs.justiceCase,source:'justice',targetId:x.targetId,inputs:x.inputs,intent:x.intent,motive:['pay','petition-relief','return-property'].includes(x.kind)?'growth':'duty',priority:['pay','petition-relief','return-property'].includes(x.kind)?100:95,repeat:true,done:false}));
}
