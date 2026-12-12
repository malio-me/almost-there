import {createHash} from 'node:crypto';
import {preparePersonalTrade,applyPersonalTrade} from './goods.mjs';
import {mobileArtifact,artifactSpiritActive} from './runic-host.mjs';
import {populationAdult,populationCanConverse} from './population.mjs';
import {householdPartners} from './families.mjs';
// Natural-language utterances are recorded verbatim, never executed as instructions.
import {localExpeditionOptions,partyView,partyExpenseOptions} from './adventurer-contracts.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const bounded=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
// A contextual judgement is accepted only from the authenticated GM by the shared resolver.
const contextualPurposes=new Set(['converse','ask','apologise','offer-friendship','request-loan','request-household-aid','offer-exchange','request-service','promise-service','request-mentorship','invite-party','share-party-expense','request-expedition','propose-household','confirm-household','marry','plan-family']);
export function validContextualCare(q){return q?.intent==='request-care'&&rec(q.inputs)&&Object.keys(q.inputs).length===1&&typeof q.inputs.npcDecision==='boolean';}
export function contextualDialogue(s,q,principal){return (validContextualCare(q)||q?.intent==='interact'&&typeof q.inputs?.npcDecision==='boolean'&&contextualPurposes.has(q.inputs.purpose))&&id(principal)&&s.world?.gm===principal&&!!s.actors[q.actorId]&&!s.actors[q.actorId].agency;}
export function ordinaryDialogue(p){return !p||['converse','ask','thank','apologise','offer-friendship','end-friendship'].includes(p.purpose);}
export function validDialogue(p){
 if(!rec(p)||typeof p.utterance!=='string'||!p.utterance.trim()||p.utterance.length>1000)return false;
 const fields=p.purpose==='offer-exchange'?['item','quantity','direction','price']:p.purpose==='invite-party'?['rewardShare','expenseShare']:p.purpose==='share-party-expense'?['agreement','receipt']:p.purpose==='plan-beast-breeding'?['partner']:['request-mount','request-combat-mount'].includes(p.purpose)?['route']:p.purpose==='request-mentorship'?['target']:['withdraw-mentorship','leave-party'].includes(p.purpose)?['agreement']:p.purpose==='support-child'?['child','amount']:['marry','plan-family'].includes(p.purpose)?['house']:p.purpose==='withdraw-family-plan'?['plan']:p.purpose==='request-household-aid'?['amount']:['confirm-household','cancel-household','leave-household','end-friendship'].includes(p.purpose)?['bond']:p.purpose==='request-loan'?['amount','days']:p.purpose==='repay-loan'?['loan']:['promise-service','request-service'].includes(p.purpose)?['target','fact','days']:['withdraw-promise','release-promise'].includes(p.purpose)?['promise']:p.purpose==='ask'?['topic','withhold']:[];
 if(!Object.keys(p).every(k=>['utterance','purpose',...fields,'npcDecision'].includes(k))||own(p,'npcDecision')&&((!contextualPurposes.has(p.purpose)&&!(['leave-household','withdraw-family-plan'].includes(p.purpose)&&p.npcDecision===true))||typeof p.npcDecision!=='boolean'))return false;
 if(p.purpose==='offer-exchange')return id(p.item)&&bounded(p.quantity,1,Number.MAX_SAFE_INTEGER)&&['give','receive'].includes(p.direction)&&bounded(p.price,0,Number.MAX_SAFE_INTEGER);
 if(p.purpose==='invite-party')return ['rewardShare','expenseShare'].every(k=>!own(p,k)||bounded(p[k],0,100));
 if(p.purpose==='share-party-expense')return id(p.agreement)&&id(p.receipt);
 if(p.purpose==='plan-beast-breeding')return id(p.partner);
 if(['request-mount','request-combat-mount'].includes(p.purpose))return id(p.route);
 if(p.purpose==='request-mentorship')return id(p.target);
 if(['withdraw-mentorship','leave-party'].includes(p.purpose))return id(p.agreement);
 if(p.purpose==='support-child')return id(p.child)&&bounded(p.amount,1,1000);
 if(['marry','plan-family'].includes(p.purpose))return id(p.house);
 if(p.purpose==='withdraw-family-plan')return id(p.plan);
 if(p.purpose==='request-household-aid')return bounded(p.amount,1,1000);
 if(['confirm-household','cancel-household','leave-household','end-friendship'].includes(p.purpose))return id(p.bond);
 if(p.purpose==='request-loan')return bounded(p.amount,1,1000)&&bounded(p.days,1,30);
 if(p.purpose==='repay-loan')return id(p.loan);
 if(['promise-service','request-service'].includes(p.purpose))return id(p.target)&&id(p.fact)&&bounded(p.days,1,30);
 if(['withdraw-promise','release-promise'].includes(p.purpose))return id(p.promise);
 if(p.purpose==='ask')return id(p.topic)&&(!own(p,'withhold')||typeof p.withhold==='boolean');
 return ['converse','thank','apologise','withdraw-expedition','request-expedition','offer-friendship','propose-household','invite-party','bond-beast','read-beast-signals'].includes(p.purpose);
}
// The already committed conversation receipts are the obligation record.
// No separately mutable debt balance, currency or scheduler is introduced.
function loans(s,a){
 const records=Object.values(s.history).filter(h=>h.result.success===true&&h.result.social?.loan);
 const paid=new Set(records.filter(h=>h.result.social.loan.kind==='repaid').map(h=>h.result.social.loan.id));
 return records.flatMap(h=>{const l=h.result.social.loan;return l.kind==='issued'&&(l.borrower===a||l.lender===a)&&!paid.has(l.id)?[{...l,status:s.time>l.due?'overdue':'outstanding'}]:[];});
}
const account=(s,a)=>own(s.economy?.balances,a)&&!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death;
function canTransfer(s,from,to,amount,reserve=0){
 return account(s,from)&&account(s,to)&&s.economy.balances[from]-amount>=reserve&&Number.isSafeInteger(s.economy.balances[to]+amount);
}
export function prepareLoanDialogue(s,q,npcId,disposition,seconds){
 const p=q.inputs,a=q.actorId,n=s.actors[npcId].agency,person=n.personality;
 if(!['request-loan','repay-loan','request-household-aid'].includes(p.purpose))return null;
 if(!account(s,a)||!account(s,npcId))return {reason:'loan-account'};
 const outstanding=loans(s,a);
 const dialogue=(outcome,reply,loan,delta)=>({outcome,dialogue:{speaker:a,npc:npcId,utterance:p.utterance,purpose:p.purpose,reply},...(loan?{loan}:{}),...(delta?{delta}:{})});
 if(p.purpose==='request-household-aid'){
  if(!householdPartners(s,a,npcId))return {reason:'household-capability'};
  if(!(p.npcDecision??(disposition>=35&&person.compassion>=50))||!canTransfer(s,npcId,a,p.amount,n.livelihood?.coinReserve??0))return dialogue('declined','I cannot spare that amount.');
  return {...dialogue('accepted','I can spare that. You need not repay me.'),support:{from:npcId,to:a,amount:p.amount}};
 }
 if(p.purpose==='request-loan'){
  const due=s.time+seconds+p.days*86400;
  if(!Number.isSafeInteger(due))return {reason:'overflow'};
  if(outstanding.some(l=>l.borrower===a&&l.lender===npcId))return dialogue('declined','We still have an outstanding agreement. Settle that first.');
  const reserve=n.livelihood?.coinReserve??0;
  if(!(p.npcDecision??(disposition>=25+Math.floor(person.caution/4)&&person.compassion+person.sociability>=70))||!canTransfer(s,npcId,a,p.amount,reserve))return dialogue('declined','I cannot agree to those terms.');
  return dialogue('accepted','Agreed. Return the full amount by the agreed day.',{kind:'issued',id:q.requestId,borrower:a,lender:npcId,amount:p.amount,due});
 }
 const l=outstanding.find(x=>x.id===p.loan&&x.borrower===a&&x.lender===npcId);
 if(!l)return {reason:'loan-unavailable'};
 if(!canTransfer(s,a,npcId,l.amount))return {reason:'loan-funds'};
 const late=s.time+seconds>l.due;
 // No repeatable trust farming: only the first on-time settlement earns
 // goodwill. Late payment has a bounded consequence on actual settlement.
 const previous=Object.values(s.history).some(h=>{const x=h.result.social?.loan;return x?.kind==='repaid'&&x.borrower===a&&x.lender===npcId&&!x.late;});
 return dialogue('repaid',late?'The debt is settled, though you missed our agreed day.':'Thank you. Our agreement is settled.',{kind:'repaid',id:l.id,borrower:a,lender:npcId,amount:l.amount,due:l.due,late},late?{trust:-3,resentment:2}:previous?undefined:{trust:2,respect:2});
}
export function applyHouseholdSupport(s,x){if(x){s.economy.balances[x.from]-=x.amount;s.economy.balances[x.to]+=x.amount;}}
export function applyLoanDialogue(s,l){
 if(!l)return;
 const from=l.kind==='issued'?l.lender:l.borrower,to=l.kind==='issued'?l.borrower:l.lender;
 s.economy.balances[from]-=l.amount;s.economy.balances[to]+=l.amount;
}
// Exact local personal exchanges use ordinary stock and currency. An offer
// does not disclose the counterparty's inventory or oblige acceptance.
export function prepareExchangeDialogue(s,q,npcId,disposition){
 const p=q.inputs;if(p.purpose!=='offer-exchange')return null;
 const a=q.actorId,npc=s.actors[npcId],n=npc.agency,person=n.personality;
 if(npc.wildlife&&!s.creatureTerritories?.[npcId])return {reason:'exchange-capability'};
 const giving=p.direction==='give',from=giving?a:npcId,to=giving?npcId:a;
 const reply=(outcome,text,exchange)=>({outcome,dialogue:{speaker:a,npc:npcId,utterance:p.utterance,purpose:p.purpose,reply:text},...(exchange?{exchange}:{})});
 // Default willingness is deliberately provisional; authenticated GM
 // interpretation can vary by individual, situation and local custom.
 const willing=p.npcDecision??(giving&&p.price===0?disposition>=-Math.floor(person.sociability/2):p.price===0?disposition+person.compassion>=100:disposition>=0);
 const terms={from,to,item:p.item,quantity:p.quantity,price:p.price};
 if(!willing||preparePersonalTrade(s,terms).reason)return reply('declined','I cannot agree to that exchange.');
 return reply('accepted','Agreed.',terms);
}
export function applyExchangeDialogue(s,x){if(x)applyPersonalTrade(s,x);}
// A service promise commits a person to an existing disclosed opportunity.
// It is neither an authorisation nor a substitute for the actual work.
function promises(s,a){
 const receipts=Object.values(s.history).flatMap(h=>h.result.success===true?[h.result.commitment??h.result.social?.commitment].filter(Boolean):[]);
 const ended=new Set(receipts.filter(x=>x.kind!=='promised').map(x=>x.id));
 return receipts.filter(x=>x.kind==='promised'&&(x.promisor===a||x.beneficiary===a)&&!ended.has(x.id)).map(x=>({...x,status:s.time>x.due?'overdue':'outstanding'}));
}
const living=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death;
// An independent construct can accept or request ordinary specialist work
// on its own body. A live, exact service agreement is the permission;
// neither the maker nor a Covenant partner has automatic bodily access.
function constructService(s,t,promisor,beneficiary,fact){
 const body=mobileArtifact(s,beneficiary),p=t?.runic,m=s.runic?.[promisor],pattern=body&&s.runicPatterns[body.site.pattern],l=s.runicLaws?.[pattern?.law];
 if(!body||!p||!['repair-artifact','calibrate-artifact','charge-core'].includes(p.kind)||p.subject!==body.id||p.law!==pattern.law||p.pact!==undefined||promisor===beneficiary||!living(s,beneficiary)||!living(s,promisor)||s.actors[promisor].location!==t.location||s.actors[beneficiary].location!==t.location||!s.world?.entities[s.world.facts[fact]?.entityId]?.links.some(x=>x.kind==='actor'&&x.id===beneficiary)||![promisor,beneficiary].every(a=>s.actors[a].knowledge.includes(fact))||m?.law!==p.law||m.order<5||m.patterns[body.site.pattern]!==l.mastery)return null;
 if(p.kind==='calibrate-artifact'&&(body.v.creator!==promisor||!body.v.integrity)||p.kind==='charge-core'&&(!body.v.integrity||!pattern.core))return null;
 return body;
}
export function constructServicePermission(s,q,t){
 const p=t?.runic,beneficiary=s.runicArtifacts?.[p?.subject]?.owner;
 if(!beneficiary||beneficiary===q.actorId||!q.targetId||t.secret||!s.history||!mobileArtifact(s,beneficiary))return null;
 return promises(s,q.actorId).find(x=>x.promisor===q.actorId&&x.beneficiary===beneficiary&&x.target===q.targetId&&x.intent==='cultivate-runic'&&x.body===p.subject&&x.due>=s.time+p.seconds&&constructService(s,t,q.actorId,beneficiary,x.fact))??null;
}
function serviceTerms(s,p,promisor,beneficiary){
 const t=s.targets[p.target],fact=s.world?.facts[p.fact];
 if(!t||t.secret||t.location!==s.actors[promisor].location||!fact||fact.kind!=='fact'||![promisor,beneficiary].every(a=>s.actors[a].knowledge.includes(p.fact)))return null;
 if(t.opportunity&&(!t.opportunity.uses||![promisor,beneficiary].every(a=>s.actors[a].knowledge.includes(t.opportunity.knowledge))))return null;
 const body=constructService(s,t,promisor,beneficiary,p.fact);
 if(body&&artifactSpiritActive(s,beneficiary))return {intent:'cultivate-runic',body:body.id};
 if(t.healthCare?.kind==='treat'&&t.healthCare.patient===beneficiary&&t.healthCare.knowledge===p.fact&&t.healthCare.uses)return {intent:'treat'};
 const work=t.profession?.kind==='work'&&t.profession.uses?t.profession:null;
 const goods=['craft','repair','gather'].includes(t.goods?.kind)&&t.goods.uses&&t.goods.institution?t.goods:null;
 const org=work?.employer??goods?.institution.id,o=s.organisations?.[org],role=o?.roles[o.members[beneficiary]?.role];
 if(!org||fact.entityId!==org||!role?.permissions.includes('appoint'))return null;
 return {intent:work?'work':goods.kind,organisation:org};
}
export function prepareServiceDialogue(s,q,npcId,disposition,seconds){
 const p=q.inputs,a=q.actorId,n=s.actors[npcId].agency,person=n.personality;
 if(!['promise-service','request-service','withdraw-promise','release-promise'].includes(p.purpose))return null;
 const reply=(outcome,text,commitment,delta)=>({outcome,dialogue:{speaker:a,npc:npcId,utterance:p.utterance,purpose:p.purpose,reply:text},...(commitment?{commitment}:{}),...(delta?{delta}:{})});
 const open=promises(s,a);
 if(['withdraw-promise','release-promise'].includes(p.purpose)){
  const withdrawing=p.purpose==='withdraw-promise',l=open.find(x=>x.id===p.promise&&(withdrawing?x.promisor===a&&x.beneficiary===npcId:x.beneficiary===a&&x.promisor===npcId));
  if(!l)return {reason:'promise-unavailable'};
  const {status,...record}=l;
  return reply(withdrawing?'withdrawn':'released',withdrawing?'I understand. I will make other arrangements.':'Then I am released from that commitment.',{...record,kind:withdrawing?'withdrawn':'released'},withdrawing?{trust:-2,resentment:1}:undefined);
 }
 const requesting=p.purpose==='request-service',promisor=requesting?npcId:a,beneficiary=requesting?a:npcId;
 const terms=serviceTerms(s,p,promisor,beneficiary);
 if(!terms||!living(s,promisor)||!living(s,beneficiary))return {reason:'promise-capability'};
 if(open.some(x=>x.promisor===promisor&&x.target===p.target))return reply('declined','There is already a commitment for that work.');
 if(!(p.npcDecision??(disposition>=15+Math.floor(person.caution/4)&&(!requesting||person.compassion+person.diligence>=80))))return reply('declined','I cannot agree to that commitment.');
 const due=s.time+seconds+p.days*86400;
 if(!Number.isSafeInteger(due))return {reason:'overflow'};
 return reply('accepted',requesting?'I will undertake the agreed work.':'I accept your offer of assistance.',{kind:'promised',id:q.requestId,promisor,beneficiary,target:p.target,fact:p.fact,due,...terms});
}
// Fulfilment consumes exactly one matching successful action, never merely
// a claim in speech. The existing native action owner has already resolved it.
export function fulfilledService(s,q,result){
 if(!result.success)return null;
 const l=promises(s,q.actorId).find(x=>x.promisor===q.actorId&&x.target===q.targetId&&x.intent===q.intent);
 if(!l)return null;
 if(l.intent==='cultivate-runic'&&(result.runicCultivation?.site!==l.body||result.runicCultivation?.patient!==l.beneficiary))return null;
 if(l.intent==='work'&&!result.occupation||l.intent==='treat'&&result.health?.patientId!==l.beneficiary||['craft','repair','gather'].includes(l.intent)&&result.inventory?.institution!==l.organisation)return null;
 const {status,...record}=l;
 const late=s.time>l.due;
 const prior=Object.values(s.history).some(h=>{const x=h.result.commitment;return x?.kind==='fulfilled'&&x.promisor===l.promisor&&x.beneficiary===l.beneficiary&&x.target===l.target&&!x.late;});
 return {record:{...record,kind:'fulfilled',late},delta:late?{trust:-2,resentment:1}:prior?null:{trust:2,respect:1}};
}
export function obligationGoals(s,a){
 const actor=s.actors[a],n=actor.agency;if(!n||n.personality.caution+n.personality.diligence<100)return [];
 const service=promises(s,a).flatMap(l=>{
  if(l.promisor!==a||!living(s,l.beneficiary)||!actor.knowledge.includes(l.fact)||s.targets[l.target]?.location!==actor.location)return [];
  return [{id:'service-'+l.id,source:'social-obligation',targetId:l.target,intent:l.intent,motive:'duty',priority:90,repeat:false,done:false}];
 });
 return [...service,...loans(s,a).flatMap(l=>{
  if(l.borrower!==a||s.actors[l.lender]?.location!==actor.location||!canTransfer(s,a,l.lender,l.amount,n.livelihood?.coinReserve??0))return [];
  const targetId=Object.keys(s.targets).find(k=>{const t=s.targets[k];return t.social?.kind==='greet'&&t.social.npc===l.lender&&!t.secret&&!t.opportunity;});
  return targetId?[{id:'repay-'+l.id,source:'social-obligation',targetId,intent:'interact',inputs:{purpose:'repay-loan',loan:l.id,utterance:'I have come to settle our agreement.'},motive:'duty',priority:90,repeat:false,done:false}]:[];
 })];
}
// Kinship is established fact, not inferred from a surname or an NPC's
// hidden ancestry. Both participants must actually know the relationship.
function knownParent(s,child,parent){
 const k=s.kinship?.[child];return k?.parents.includes(parent)&&[child,parent].every(a=>s.actors[a].knowledge.includes(k.fact));
}
export function dialogueDecision(s,q,npcId,disposition){
 const p=q.inputs,npc=s.actors[npcId],n=npc.agency,person=n.personality,mem=n.memory.filter(m=>m.actorId===q.actorId),career=Object.keys(npc.career??{}),familiar=mem.some(m=>['welcomed','shared','acknowledged','accepted-apology'].includes(m.outcome));
 let outcome,reply,topic,delta;
 // Ordinary wildlife has no authored speech. Registered intelligent
 // territorial creatures retain their independent conversation capability.
 if(npc.wildlife&&!s.creatureTerritories?.[npcId])return {outcome:p.purpose==='converse'?(disposition+person.sociability>=25?'welcomed':'reserved'):'declined',dialogue:{speaker:q.actorId,npc:npcId,utterance:p.utterance,purpose:p.purpose}};
 if(p.purpose==='ask'){
  // The GM interprets willingness in context; withhold can only restrict disclosure.
  if(p.npcDecision!==false&&!p.withhold&&n.shareable.includes(p.topic)&&npc.knowledge.includes(p.topic)&&own(s.world?.facts,p.topic)){
   outcome='shared';topic=p.topic;reply=(career.includes('scholarship')?'The records establish this: ':career.includes('governance')?'What I can tell you is this: ':'Here is what I know: ')+s.world.facts[topic].text;
  }else{outcome='declined';reply=person.caution>=60?'I cannot speak to that.':'I have nothing to tell you about that.';}
 }else if(p.purpose==='thank'){
  outcome='acknowledged';reply=person.sociability>=55?'You are welcome.':'Of course.';
  if(mem.some(m=>m.outcome==='shared')&&!mem.some(m=>m.outcome==='acknowledged'))delta={trust:1,respect:1};
 }else if(p.purpose==='apologise'){
  const last=mem.findLastIndex(m=>['attacked-hit','attacked-miss'].includes(m.outcome)),previous=mem.findLastIndex(m=>m.outcome==='accepted-apology');
  if(p.npcDecision??(last>previous&&person.compassion>=40&&disposition>=-40)){outcome='accepted-apology';reply='I hear your apology. What happens next matters more.';if(last>previous)delta={trust:2,resentment:-2};}
  else{outcome='declined';reply='I have nothing more to say about that.';}
 }else{
  outcome=(p.npcDecision??(disposition+person.sociability>=25))?'welcomed':'reserved';
  if(outcome==='reserved')reply='I would rather keep to myself.';
  else if(knownParent(s,q.actorId,npcId))reply=person.compassion>=55?'Come, '+s.actors[q.actorId].living.name+'. Tell me how you have been.':'What is on your mind, '+s.actors[q.actorId].living.name+'?';
  else if(knownParent(s,npcId,q.actorId))reply=person.sociability>=55?'I am glad to see you. How have you been?':'I am listening.';
  else if(familiar)reply=person.sociability>=55?'Good to see you again. What is on your mind?':'We have met before. What brings you here?';
  else if(career.includes('scholarship'))reply='Good day. What subject brings you here?';
  else if(career.includes('commerce'))reply='Good day. Are you here on business?';
  else if(career.includes('governance'))reply='Good day. What matter brings you before me?';
  else reply=person.sociability>=55?'Hello there. What brings you here?':'Greetings. What do you need?';
 }
 return {outcome,topic,delta,dialogue:{speaker:q.actorId,npc:npcId,utterance:p.utterance,purpose:p.purpose,reply}};
}
// Ordinary conversation is available with a disclosed local person, not
// dependent on a bespoke greeting definition for every GM-authored actor.
// Only an ordinary public authored greeting replaces contextual conversation.
// A private or scheduled meeting is a separate opportunity, not a ban on
// speaking to a disclosed, locally present person.
export function contextualConversations(s,a){
 const actor=s.actors[a];if(!actor?.living?.health.hp||actor.agency||!s.world)return [];
 const known=new Map();
 for(const k of actor.knowledge){
  const fact=s.world.facts[k],entity=s.world.entities[fact?.entityId];
  // A rumour, family or institutional record can reference private actors
  // without identifying them. Only a disclosed individual person record
  // is a basis for conversation; retain its disclosed name or alias.
  if(fact?.kind!=='fact'||entity?.kind!=='person')continue;
  const links=entity.links.filter(l=>l.kind==='actor');
  if(links.length===1&&!known.has(links[0].id))known.set(links[0].id,entity.name);
 }
 const authored=new Set(Object.entries(s.targets).filter(([id,t])=>!id.startsWith('contextual-greet-')&&t.social?.kind==='greet'&&!t.secret&&!t.opportunity).map(([,t])=>t.social.npc));
 return [...known.keys()].sort().flatMap(npcId=>{
  const npc=s.actors[npcId];
  if(npcId===a||authored.has(npcId)||!npc?.agency||!npc.living?.health.hp||npc.location!==actor.location||!populationCanConverse(s,npcId))return [];
  const targetId='contextual-greet-'+createHash('sha256').update(JSON.stringify([a,npcId])).digest('hex').slice(0,32);
  const existing=s.targets[targetId];
  if(existing&&(existing.social?.npc!==npcId||existing.social.kind!=='greet'||existing.secret||existing.opportunity))return [];
  return [{targetId,npcId,name:known.get(npcId),target:existing??{location:npc.location,progress:0,social:{npc:npcId,kind:'greet',seconds:10}}}];
 });
}
export function dialogueView(s,a){
 const recent=Object.values(s.history).flatMap(h=>{const d=h.result.social?.dialogue;return d&&(d.speaker===a||d.npc===a)?[{revision:h.result.revision,...d,outcome:h.result.social.outcome,...(h.result.social.support?.partyExpense&&[h.result.social.support.from,h.result.social.support.to].includes(a)?{partyExpense:{amount:h.result.social.support.amount,from:h.result.social.support.from,to:h.result.social.support.to}}:{})}]:[];}).sort((a,b)=>a.revision-b.revision).slice(-12);
 const local=Object.entries(s.targets).filter(([id,t])=>!id.startsWith('contextual-greet-')&&t.social?.kind==='greet'&&!t.secret&&!t.opportunity&&s.actors[t.social.npc]?.location===s.actors[a].location&&s.actors[t.social.npc].agency&&s.actors[t.social.npc].living?.health.hp>0&&t.social.npc!==a&&populationCanConverse(s,t.social.npc)).map(([targetId,t])=>({targetId,npcId:t.social.npc,name:s.actors[t.social.npc].living.name}));
 local.push(...contextualConversations(s,a).map(({targetId,npcId,name})=>({targetId,npcId,name})));
 const interpreters=Object.entries(s.targets).filter(([,t])=>!t.secret&&t.social?.interpreter&&t.location===s.actors[a].location&&s.actors[a].knowledge.includes(t.social.interpreter.notice)&&[t.social.npc,t.social.interpreter.actor].every(id=>id!==a&&s.actors[id]?.location===t.location&&s.actors[id]?.living.health.hp)).map(([targetId,t])=>({targetId,intent:'interact',speaker:s.actors[t.social.npc].living.name,interpreter:s.actors[t.social.interpreter.actor].living.name,seconds:t.social.seconds}));
 const expeditions=localExpeditionOptions(s,a),party=partyView(s,a),expenses=partyExpenseOptions(s,a),obligations=[...loans(s,a),...promises(s,a)];
 // A conversation opportunity is not a prediction of private willingness.
 const invitations=s.actors[a].living?.origin==='mortal'&&s.actors[a].living.health.hp>0&&populationAdult(s,a)&&!party.some(x=>x.role==='companion')?local.filter(x=>populationAdult(s,x.npcId)&&(s.actors[x.npcId].living.origin==='mortal'||s.actors[x.npcId].wildlife)).flatMap(x=>{const current=party.find(p=>p.other===x.npcId),bondable=s.actors[x.npcId].wildlife&&s.actors[a].career?.['beast-training']?.skills.includes('handling')&&(!current||current.role==='leader'&&!current.beastBond);return [...(!current?[{...x,intent:'interact',purpose:'invite-party'}]:[]),...(bondable?[{...x,intent:'interact',purpose:'bond-beast'}]:[])];}):[];
 return {...(interpreters.length?{interpreterOptions:interpreters}:{}),...(recent.length?{recentDialogue:recent}:{}),...(local.length?{localConversation:local}:{}),...(invitations.length?{partyInvitations:invitations}:{}),...(expeditions.length?{localExpeditions:expeditions}:{}),...(party.length?{party}:{}),...(expenses.length?{partyExpenses:expenses}:{}),...(obligations.length?{socialObligations:obligations}:{})};
}
