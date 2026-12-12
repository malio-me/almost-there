import {artifactSpiritActive} from './runic-host.mjs';
import {regionAt,untrackedPopulation} from './world-scope.mjs';
import {wildlifeWitnesses} from './wildlife-instincts.mjs';
import {populationAdult,populationCanConverse} from './population.mjs';
import {prepareFamilyDialogue,prepareOwnBondExit,familyBondGoals,prepareDirectChildSupport} from './families.mjs';
import {careMedicine} from './physical-health.mjs';
import {sovereignConsentRelevant} from './covenant-apex.mjs';
import {territoryConsent} from './creature-territory.mjs';
import {ordinaryDialogue,dialogueDecision,prepareLoanDialogue,applyLoanDialogue,applyHouseholdSupport,prepareExchangeDialogue,applyExchangeDialogue,prepareServiceDialogue,fulfilledService,obligationGoals} from './dialogue.mjs';
import {expeditionDecision,expeditionWithdrawalWilling,expeditionGoals,preparePartyDialogue,partyWitnesses} from './adventurer-contracts.mjs';
import {circleCompetitionGoals} from './academy-circle-contests.mjs';
import {arenaGoals} from './academy-arena.mjs';
import {sponsorshipGoals} from './academy-sponsorship.mjs';
import {divineIntents} from './divine-identity.mjs';
import {estateIntents} from './lifecycle.mjs';
import {politicalIntents,politicalGoalAdjustment,politicalOpportunityAllowed} from './politics.mjs';
import {justiceGoals} from './justice.mjs';
import {audienceImpression} from './audience-reputation.mjs';
import {hasCredential,prepareMentorshipDialogue,mentorshipGoals,validLanguageRequirement,languageReady} from './professions.mjs';
import {validateStewardship,civilianGoals} from './civilian-economy.mjs';
import {validateLivelihood,livelihoodGoals} from './npc-livelihood.mjs';
import {eventGoals} from './world-events.mjs';
import {academicGoals} from './academy-assessments.mjs';
import {surveyGoals,frontierProvisionGoals} from './rift-emergence.mjs';
import {validateRoutine,opportunityGoals,achieved,advanceRoutine} from './world-routines.mjs';
import {validateMilitaryStrategy,militaryGoals} from './military-strategy.mjs';
import {tacticalOutcome,reactiveCombatGoals} from './npc-combat.mjs';
// Private NPC state. Trusted campaign setup defines motives, goals and boundaries.
// Scoring and thresholds are provisional; they are not setting-wide personality laws.
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const label=x=>typeof x==='string'&&x.trim().length>0;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const bounded=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const unique=xs=>Array.isArray(xs)&&xs.every(label)&&new Set(xs).size===xs.length;
const traits=['ambition','diligence','caution','compassion','sociability'];
const dimensions=['trust','respect','affection','fear','resentment','loyalty','dependence','compatibility'];
const motives=['growth','survival','duty','aid','social'];
const intents=()=>['practice','demonstrate','awaken','rest','treat','interact','request-care','move','work','qualify','apprentice','attempt','craft','buy','sell','gather','appraise','equip','unequip','repair','commission','cancel-commission','certify','read','join','leave','appoint','contribute','withdraw','allocate-military','release-military','found','invite-member','accept-recruitment','decline-recruitment','revoke-recruitment','create-role','set-recruitment','configure-policy','brief-member','end-employment','establish-office','premises-sale','acquire-premises','dispatch-freight','issue-stock','store-stock','deliver-freight','offer-freight','recover-freight','accept-freight','decline-freight','configure-supply',...politicalIntents(),...estateIntents,...divineIntents,'cultivate-martial','cultivate-soul','cultivate-arcane','cultivate-runic','cultivate-dimensional','cultivate-transmutation','cultivate-covenant','cultivate-mysticism','cultivate-godhood','patronage'];
const pair=(actorId,targetId)=>JSON.stringify([actorId,targetId]);
export function validateAgencies(s){
 const nonNpcControllers=new Set(Object.values(s.actors).filter(a=>!Object.hasOwn(a,'agency')).map(a=>a.controller));
 const allowedIntents=new Set(intents());
 for(const [actorId,a] of Object.entries(s.actors))if(Object.hasOwn(a,'agency'))validateAgencyRecord(s,actorId,nonNpcControllers,allowedIntents);
}
export function validateAgency(s,actorId){
 const nonNpcControllers=new Set(Object.values(s.actors).filter(a=>!Object.hasOwn(a,'agency')).map(a=>a.controller));
 validateAgencyRecord(s,actorId,nonNpcControllers,new Set(intents()));
}
function validateAgencyRecord(s,actorId,nonNpcControllers,allowedIntents){
 const a=s.actors[actorId],n=a.agency;
 if(!a.living||!rec(n)||!rec(n.personality)||!traits.every(k=>bounded(n.personality[k],0,100))||!rec(n.relationships)||!Array.isArray(n.goals)||!Array.isArray(n.memory)||!Array.isArray(n.consents)||!unique(n.shareable)||!['never','trusted','open'].includes(n.carePolicy))throw Error('invalid NPC agency');
 if(nonNpcControllers.has(a.controller))throw Error('NPC controller shared with non-NPC');
 for(const [other,r] of Object.entries(n.relationships))if(!id(other)||other===actorId||!Object.hasOwn(s.actors,other)||!rec(r)||!dimensions.every(k=>bounded(r[k],-100,100)))throw Error('invalid NPC relationship');
 if(Object.hasOwn(n,'politicalStrategy')&&typeof n.politicalStrategy!=='boolean')throw Error('invalid NPC political strategy');
 if(Object.hasOwn(n,'combatTactics')&&typeof n.combatTactics!=='boolean')throw Error('invalid NPC combat tactics');
 if(Object.hasOwn(n,'combatStyle')){
  const style=n.combatStyle,weights=x=>rec(x)&&Object.entries(x).every(([k,v])=>label(k)&&k.length<=240&&!['__proto__','constructor','prototype'].includes(k)&&bounded(v,-40,40));
  if(n.combatTactics!==true||!rec(style)||!label(style.name)||Object.keys(style).some(k=>!['name','methods','actions'].includes(k))||!weights(style.methods)||!weights(style.actions))throw Error('invalid NPC combat style');
 }
 validateRoutine(n);validateMilitaryStrategy(s,actorId);validateLivelihood(s,actorId);validateStewardship(s,actorId);
 const goals=new Set();
 for(const g of n.goals){if(!rec(g)||!id(g.id)||goals.has(g.id)||!allowedIntents.has(g.intent)||!id(g.targetId)||!Object.hasOwn(s.targets,g.targetId)||!motives.includes(g.motive)||!bounded(g.priority,0,100)||typeof g.repeat!=='boolean'||typeof g.done!=='boolean'||g.repeat&&g.done||g.requiresKnowledge!==undefined&&!label(g.requiresKnowledge))throw Error('invalid NPC goal');if(Object.hasOwn(g,'tactic')&&(n.combatTactics!==true||g.tactic!=='retreat'||g.intent!=='move'||!s.targets[g.targetId].travel||g.motive!=='survival'))throw Error('invalid NPC retreat goal');goals.add(g.id);}
 for(const e of n.memory)if(!rec(e)||!uint(e.revision)||e.revision===0||e.revision>s.revision||!uint(e.time)||e.time>s.time||!id(e.actorId)||!Object.hasOwn(s.actors,e.actorId)||!id(e.targetId)||!allowedIntents.has(e.intent)||!label(e.outcome)||e.defence!==undefined&&(!rec(e.defence)||!['brace','evade','counter'].includes(e.defence.mode)||!uint(e.defence.damage)||!['attacked-hit','attacked-miss'].includes(e.outcome)||e.outcome==='attacked-miss'&&e.defence.damage!==0))throw Error('invalid NPC memory');
 // An exact projected contact is optional observation evidence, not
 // knowledge of the assailant's spellbook or private reserve.
 for(const e of n.memory)if(e.projectionContact!==undefined){
  const x=e.projectionContact,t=s.targets[e.targetId],u=t?.arcaneUse;
  if(!rec(x)||Object.keys(x).length!==3||!rec(x.point)||Object.keys(x.point).length!==2||!bounded(x.point.x,-1000000,1000000)||!bounded(x.point.y,-1000000,1000000)||!id(x.spell)||![0,1].includes(x.index)||!['attacked-hit','attacked-miss'].includes(e.outcome)||t?.context?.actorId!==e.actorId||!(t?.combat?.kind==='area'?t.combat.opponents.includes(actorId):t?.combat?.kind==='strike'&&t.combat.opponent===actorId)||!u?.projection||x.spell!==(u.projection===true?u.spell:u.projection)||x.index!==(u.outlet??0))throw Error('invalid observed projection contact');
 }
 const grants=new Set();
 for(const c of n.consents){if(!rec(c)||!id(c.actorId)||c.actorId===actorId||!Object.hasOwn(s.actors,c.actorId)||!id(c.targetId)||s.targets[c.targetId]?.healthCare?.patient!==actorId||!uint(c.expiresAt)||!uint(c.revision)||c.revision===0||c.revision>s.revision||grants.has(pair(c.actorId,c.targetId)))throw Error('invalid NPC consent');grants.add(pair(c.actorId,c.targetId));}
}
export function validateSocial(s,t){
 const p=t.social;
 if(!rec(p)||!id(p.npc)||!s.actors[p.npc]?.agency||!['greet','request-knowledge','expedition-agreement'].includes(p.kind)||!uint(p.seconds)||p.seconds===0||p.kind==='request-knowledge'&&!label(p.topic)||p.kind==='greet'&&Object.hasOwn(p,'topic')||t.healthCare||t.nativePractice||t.nativeChallenge||t.physical)throw Error('invalid social target');
 if(p.language!==undefined&&(!['greet','request-knowledge'].includes(p.kind)||!validLanguageRequirement(s,p.language)))throw Error('invalid social language');
 if(p.interpreter!==undefined){const x=p.interpreter;if(p.kind!=='request-knowledge'||!p.language||!rec(x)||Object.keys(x).some(k=>!['actor','notice','bridge'].includes(k))||!id(x.actor)||x.actor===p.npc||!s.actors[x.actor]?.agency||!id(x.notice)||s.world?.facts[x.notice]?.kind!=='fact'||!validLanguageRequirement(s,x.bridge))throw Error('invalid interpreter service');}
 if(p.kind==='expedition-agreement'){
  const job=s.targets[p.report],r=job?.profession?.surveyReport;
  if(Object.keys(p).some(k=>!['npc','kind','seconds','leader','report'].includes(k))||!s.actors[p.leader]?.living||p.leader===p.npc||r?.companion!==p.npc||s.targets[r.agreement]!==t||job.location!==t.location)throw Error('invalid expedition agreement');
 }
}
function relation(n,other){return n.relationships[other]??Object.fromEntries(dimensions.map(k=>[k,0]));}
function adjust(n,other,delta){const r=n.relationships[other]??=relation(n,other);for(const [k,v] of Object.entries(delta))r[k]=Math.max(-100,Math.min(100,r[k]+v));}
function remember(s,n,actorId,targetId,intent,outcome,defence,projectionContact){n.memory.push({revision:s.revision,time:s.time,actorId,targetId,intent,outcome,...(defence?{defence}:{}),...(projectionContact?{projectionContact:structuredClone(projectionContact)}:{})});}
// Actual successful handling uses the existing relationship and memory owner.
export function recordBeastTraining(s,q,training){
 const n=s.actors[training.actor].agency;
 const provision=training.material&&!training.trial,r=relation(n,q.actorId);
 adjust(n,q.actorId,training.feeding?{trust:1}:{trust:6,respect:1,...(provision?{fear:-Math.min(4,Math.max(0,r.fear))}:{})});
 remember(s,n,q.actorId,q.targetId,q.intent,'trained');
 return {actor:training.actor,trainer:q.actorId,...(training.trial?{trial:training.trial}:{}),...(training.material?{material:training.material}:{}),...(training.feeding?{feeding:true}:{})};
}
export function goalScore(s,actorId,g){
 const a=s.actors[actorId],p=a.agency.personality,h=a.living.health;
 const score={growth:p.ambition+p.diligence,survival:p.caution+Math.floor(100*(h.maxHp-h.hp)/h.maxHp),duty:p.diligence,aid:p.compassion,social:p.sociability};
 // Optional study competes with duties rather than requiring a personality cutoff.
 // Existing commitments and urgent survival retain their independently scored motives.
 const voluntary=g.motive==='growth'&&['research','native-development'].includes(g.source);
 // Uncommitted development has a bounded attraction: two growth traits
 // should not automatically outweigh every other motive or existing duty.
 // Small secondary motives still support curiosity without a trait gate.
 const motivation=voluntary?Math.min(100,Math.max(score.growth,Math.floor((p.diligence+p.caution)/4),Math.floor((p.diligence+p.compassion)/4))):score[g.motive];
 const opportunityCost=voluntary?Math.max(0,100-score.growth):0;
 // Known conservation risk and laws influence preference, not permission.
 const t=s.targets[g.targetId],harvest=t?.goods?.harvest,law=s.justiceLaws?.[s.justiceActions?.[g.targetId]?.law];
 const region=harvest&&t.location===a.location?regionAt(s,t.location):undefined;
 const depleted=region&&harvest.reserve!==undefined&&a.knowledge.includes(s.wildSpecies?.[harvest.species]?.fact)&&untrackedPopulation(s,region,harvest.species)-harvest.individuals<harvest.reserve;
 const legalAction=s.justiceActions?.[g.targetId],knownOffense=legalAction?.kind==='offense'&&a.knowledge.includes(law?.fact)&&(!legalAction.reserveOnly||depleted);
 const risk=(depleted?Math.floor((p.caution+p.compassion)/2):0)+(knownOffense?Math.floor((p.caution+p.diligence)/2):0);
 // Only an already chosen response to a real pending pact competes with
 // personal practice as an urgent social commitment. This does not create
 // a goal, decide acceptance, or bypass the native pact planner.
 const covenant=t?.covenant,pact=s.covenantPacts?.[covenant?.subject],pending=pact?.state;
 const response=g.intent==='cultivate-covenant'&&pact&&pending?.status==='fulfilled'&&pending.channeled&&pending.until>s.time&&[pact.initiator,pact.spirit].includes(actorId)&&a.knowledge.includes(pact.fact)&&t.location===a.location&&s.actors[actorId===pact.spirit?pact.initiator:pact.spirit]?.location===a.location;
 const amendment=response&&['accept-amendment','reject-amendment'].includes(covenant.kind)&&pending.amendment&&!pending.amendment.accepted&&pending.amendment.proposer!==actorId;
 const renewal=response&&['accept-renewal','reject-renewal'].includes(covenant.kind)&&pending.renewal&&!pending.renewal.accepted&&pending.renewal.proposer!==actorId&&pending.renewal.until>s.time;
 const commitment=amendment||renewal?100:0;
 return g.priority+motivation-opportunityCost+pactRecoveryPriority(s,actorId,g)+commitment-risk+politicalGoalAdjustment(s,actorId,g);
}
// A spirit with a live local agreement can prepare its own reserves without
// borrowing the other participant's mana or granting permission. Prefer a
// small, affordable recovery action instead of emptying mana on full efforts.
export function pactRecoveryPriority(s,a,g){
 const actor=s.actors[a],m=s.covenant?.[a],t=s.targets[g.targetId],p=t?.covenant,c=t?.healthCare;
 if(!s.spirits?.[a]||!m||!actor?.living.health.hp||t?.location!==actor.location)return 0;
 const agreements=Object.values(s.covenantPacts??{}).filter(b=>b.spirit===a&&actor.knowledge.includes(b.fact)&&b.state?.status==='fulfilled'&&b.state.channeled&&b.state.until>s.time&&s.actors[b.initiator]?.location===actor.location);
 if(!agreements.length)return 0;
 const deadline=Math.min(...agreements.map(b=>b.state.until));
 // When a renewal is already offered and feasible, leave the normal
 // acceptance/refusal ordering in charge. Recovery never authorizes anything.
 if(agreements.some(b=>b.state.renewal?.until>s.time&&!b.state.renewal.accepted&&b.state.renewal.proposer!==a)&&m.cru>=4&&m.strain<=20&&actor.mana>=2)return 0;
 const needRelief=m.strain>18,needResonance=m.cru<8,needMana=actor.mana<4;
 if(p?.law===m.law&&p.amount===1&&s.time+p.seconds<deadline){
  if(p.kind==='regulate'&&needRelief&&actor.mana>=1)return 120;
  if(p.kind==='resonate'&&!needRelief&&needResonance&&actor.mana>=2)return 120;
 }
 if(g.intent==='rest'&&c?.manaRecovery&&c.seconds===360&&c.manaRecovery.amount===5&&s.time+c.seconds+32<deadline&&(needMana||needResonance&&actor.mana<2||needRelief&&actor.mana<1))return 120;
 return 0;
}
// Self-care uses known, local authored treatments. This does not invent a
// physician's consent, prescriptions, stock, or remote safety.
function rehabilitationGoals(s,a){
 const actor=s.actors[a],h=actor.living.health,n=actor.agency;
 if(!h.hp||h.hp===h.maxHp&&!h.injuries.length||n.personality.caution<40)return [];
 return Object.entries(s.targets).filter(([id,t])=>{
  const c=t.healthCare;
  return c&&!t.secret&&!t.opportunity&&t.location===actor.location&&c.knowledge&&actor.knowledge.includes(c.knowledge)&&c.uses>0&&(!c.patient||c.patient===a)&&(!c.injuryId||h.injuries.some(i=>i.id===c.injuryId))&&(c.injuryId||c.hp>0&&h.hp<h.maxHp)&&!n.goals.some(g=>!g.done&&g.targetId===id&&g.intent===c.kind);
 }).map(([targetId,t])=>({id:targetId,source:'rehabilitation',targetId,intent:t.healthCare.kind,motive:'survival',priority:t.healthCare.injuryId?35:15,repeat:true,done:false}));
}
// A known patient-specific care target represents an established clinical
// opportunity. No private patient condition is queried for goal generation.
// Independent consent and the normal care planner remain authoritative.
function healerGoals(s,a){
 const actor=s.actors[a],n=actor.agency;
 if(!actor.living.health.hp||n.personality.compassion<60)return [];
 return Object.entries(s.targets).filter(([id,t])=>{
  const c=t.healthCare,p=s.actors[c?.patient];
  if(!c||c.kind!=='treat'||!c.patient||c.patient===a||!p?.agency||t.secret||t.opportunity||t.location!==actor.location||p.location!==actor.location||!c.knowledge||!actor.knowledge.includes(c.knowledge)||!c.credential||!hasCredential(actor,c.credential)||!c.uses||!c.consentWindow||n.goals.some(g=>!g.done&&g.targetId===id&&g.intent==='treat'))return false;
  if(c.medicine&&!careMedicine(s,a,t))return false;
  if(actor.mana<c.cost)return false;
  // Do not badger a patient who refused, or repeat a completed one-shot
  // clinical offer. A new authored care opportunity can be considered.
  return !n.memory.some(e=>e.actorId===a&&e.targetId===id&&(e.intent==='treat'&&e.outcome==='success'||e.intent==='request-care'&&e.outcome==='declined'));
 }).map(([targetId])=>({id:targetId,source:'rehabilitation',targetId,intent:'treat',motive:'aid',priority:30,repeat:false,done:false}));
}
// Reuse the ordinary clinical care preference for real incoming sacred
// treatments. Native planners still own exact consent, funding and costs.
function sacredResponseGoals(s,a){
 const actor=s.actors[a],n=actor.agency;if(!actor.living.health.hp)return [];
 const candidates=[],add=(targetId,motive,priority,intent='cultivate-mysticism')=>{if(!n.goals.some(g=>!g.done&&g.targetId===targetId))candidates.push({id:targetId,source:'rehabilitation',targetId,intent,motive,priority,repeat:false,done:false});};
 for(const [id,t] of Object.entries(s.targets)){
  if(t.location!==actor.location)continue;
  const p=t.mysticism;
  if(t.context?.actorId===a&&id.startsWith('sacred-service-')&&t.context.uses===1){
   const z=Object.values(s.mysticismServices??{}).find(z=>t.context.successFacts.includes(z.fact));
   // Only a named party or a local treasury manager reads the proposed terms.
   if(z&&(!z.state||['offered','accepted'].includes(z.state.status)&&z.state.until>s.time)&&!actor.knowledge.includes(z.fact))add(id,'duty',85,'attempt');
  }
  if(!p)continue;
  if(id.startsWith('sacred-restore-')&&['accept-restoration','refuse-restoration'].includes(p.kind)){
   const x=s.targets[p.mission]?.mysticism,o=s.mysticism?.[x?.subject]?.restorationOffer;
   if(x?.patient===a&&o?.mission===p.mission&&o.status==='offered'&&o.until>s.time&&actor.location===s.actors[x.subject]?.location){
    const willing=willingCare(actor,x.subject);
    if((p.kind==='accept-restoration')===willing)add(id,'survival',95);
   }
  }
  if(id.startsWith('sacred-service-')&&['accept-temple-service','fund-temple-service','cancel-temple-service'].includes(p.kind)){
   const z=s.mysticismServices?.[p.subject],o=z?.state,d=s.mysticismTemples?.[p.site];
   if(!o||!['offered','accepted'].includes(o.status)||o.until<=s.time||!actor.knowledge.includes(z.fact))continue;
   if(a===z.patient&&o.status==='offered'){
    if((p.kind==='accept-temple-service'&&willingCare(actor,z.provider))||(p.kind==='cancel-temple-service'&&!willingCare(actor,z.provider)))add(id,'survival',95);
   }
   if(p.kind==='fund-temple-service'&&a!==z.provider&&a!==z.patient&&!o.funder&&o.status==='accepted'&&d&&s.organisations[d.organisation]?.roles[s.organisations[d.organisation]?.members[a]?.role]?.permissions.includes('treasury')&&n.personality.compassion>=40)add(id,'duty',90);
  }
 }
 return candidates;
}
function nativeGoalRelevant(s,a,g){
 const t=s.targets[g.targetId],p=t?.covenant,rite=t?.mysticism,m=s.mysticism?.[a],rank=m?.proofs.length??0;
 // Authored paired alternatives describe a pending independent decision,
 // not two instructions to accept and refuse the same offer. Apply the
 // existing political preference only when the opposite choice is also
 // available. A single explicitly authored goal remains a valid motive.
 const political=t?.political,actor=s.actors[a],agency=actor.agency;
 const opposite={'accept-succession':'reject-succession','reject-succession':'accept-succession','ratify-treaty':'reject-treaty','reject-treaty':'ratify-treaty'}[political?.kind];
 if(agency.politicalStrategy===true&&opposite&&g.intent===political.kind&&t.location===actor.location&&agency.goals.some(other=>{
  const choice=s.targets[other.targetId],q=choice?.political;
  return !other.done&&(other.nextAt??0)<=s.time&&other.intent===opposite&&q?.kind===opposite&&q.uses>0&&q.org===political.org&&q.treaty===political.treaty&&q.vacancy===political.vacancy&&choice.location===t.location&&(!other.requiresKnowledge||actor.knowledge.includes(other.requiresKnowledge));
 })&&!politicalOpportunityAllowed(s,actor,t))return false;

 if(g.id.startsWith('firmament-')&&t?.godhood?.kind==='manifest-authority'){
  const f=s.divineFirmaments?.[a],r=f?.proofs.length??0;
  if(r>=7){const contest=Object.values(s.targets).find(x=>x.godhood?.kind==='oppose-manifestation'&&x.godhood.subject===f.domain);const other=s.divineFirmaments?.[contest?.godhood.rival];if(!other||other.proofs.length<7||r>=8&&other.proofs.length>=8)return false;}
 }
 if(t?.godhood?.kind==='draw-essence'&&t.location!==s.actors[a].location&&Object.values(s.divineEssenceSources??{}).some(z=>z.location===s.actors[a].location&&z.law===t.godhood.law&&z.remaining>0&&s.actors[a].knowledge.includes(z.fact)))return false;
 if(g.id.endsWith('-pilgrim-chapel-visit')){const source=s.mysticism?.a;return rank>=2&&m.charge>=12&&source?.proofs.length>=16&&source.patron===m.patron&&source.sanctum?.destination&&s.mysticismSites[source.sanctum.destination]?.location===t?.travel?.to&&source.domain?.until>s.time&&!source.sanctum.revoked;}
 // Explicit initiation curricula stop petitioning for completed proofs.
 // Renewable fields can still be requested when a later rite needs them.
 if(g.id.includes('-initiate-')&&m&&rite){
  const k=rite.kind,purpose=rite.purpose;
  if((k==='offer-intercession'||k==='petition'&&purpose==='intercession')&&rank>=4)return false;
  if(k==='petition'&&purpose==='benediction'&&rank>=3)return false;
  if(k==='petition'&&purpose==='vessel'&&rank>=5)return false;
  if(k==='petition'&&purpose==='legate'&&rank>=7)return false;
  if(k==='petition'&&purpose==='sanctification'&&rank>=8)return false;
  if((k==='manifest'||k==='petition'&&purpose==='manifestation')&&rank>=8)return false;
 }
 // A reunion is already satisfied while the two parties are together.
 // Remote goal planning must not move a spirit to the route's origin
 // merely to make its own return trip appear feasible.
 if(p?.kind==='embody-spirit'){
  const pact=s.covenantPacts?.[p.subject];
  if(pact?.spirit===a&&s.actors[pact.initiator]?.location===s.actors[a].location)return false;
 }
 if(p?.kind==='authorize-sovereignty')return sovereignConsentRelevant(s,t);
 if(p?.kind==='offer-communion'&&(s.covenant?.[p.subject]?.proofs.length??0)!==1)return false;
 if(s.spirits?.[a]&&t?.location!==s.actors[a].location&&(['resonate','regulate'].includes(p?.kind)||g.intent==='rest')){
  const local=Object.values(s.targets).some(x=>x.location===s.actors[a].location&&(g.intent==='rest'?x.healthCare?.kind==='rest'&&x.healthCare.manaRecovery:x.covenant?.kind===p.kind&&x.covenant.law===p.law));
  if(local)return false;
 }
 return true;
}
export function rankedGoals(s,actorId,awareness){
 const a=s.actors[actorId],n=a.agency,frontier=frontierProvisionGoals(s,actorId);
 // The expedition owner has already assessed the return budget. Do not
 // re-offer generic surveys that contradict its decision to withdraw.
 const surveys=frontier.some(g=>g.intent==='move'&&g.motive==='survival')?[]:surveyGoals(s,actorId);
 return [...n.goals.filter(g=>!g.done&&(g.nextAt??0)<=s.time&&(!g.requiresKnowledge||a.knowledge.includes(g.requiresKnowledge))&&nativeGoalRelevant(s,actorId,g)),...opportunityGoals(s,a),...eventGoals(s,a),...academicGoals(s,actorId),...justiceGoals(s,actorId),...obligationGoals(s,actorId),...familyBondGoals(s,actorId),...mentorshipGoals(s,actorId),...expeditionGoals(s,actorId,!frontier.some(g=>g.intent==='move'&&g.motive==='survival')),...surveys,...frontier,...militaryGoals(s,actorId),...reactiveCombatGoals(s,actorId,awareness),...rehabilitationGoals(s,actorId),...healerGoals(s,actorId),...sacredResponseGoals(s,actorId),...livelihoodGoals(s,actorId),...civilianGoals(s,actorId),...sponsorshipGoals(s,actorId),...circleCompetitionGoals(s,actorId),...arenaGoals(s,actorId)].map(g=>({g,score:goalScore(s,actorId,g)})).sort((a,b)=>b.score-a.score||(a.g.id<b.g.id?-1:a.g.id>b.g.id?1:0)).map(x=>x.g);
}
export function finishGoal(s,actorId,goal,targetId,intent,result,traveling=false){
 const a=s.actors[actorId],n=a.agency,g=['opportunity','military','voluntary-aid','combat','rehabilitation','livelihood','commerce','civilian','sponsorship','circle-competition','arena-competition','event','native-development','research','rift-survey','frontier-provision','patronage-strategy','estate-continuity','sea-continuity','justice','expedition','social-obligation','recruitment','employment','house-succession','freight','recognition','institutional-contract','institutional-duty','academic-assessment'].includes(goal.source)?goal:n.goals.find(g=>g.id===goal.id);
 if(!traveling&&achieved(result)&&!g.repeat)g.done=true;
 advanceRoutine(a,g,s.time,traveling);
 remember(s,n,actorId,targetId,intent,(n.combatTactics&&!traveling?tacticalOutcome(result,s.embodiedAscension===true):null)??result.social?.outcome??(result.success?'success':'failure'));
}
function carePossible(patient){const n=patient.agency,h=patient.living.health;return h.hp>0&&n.carePolicy!=='never'&&(h.hp<h.maxHp||h.injuries.length>0);}
function willingCare(patient,actorId){
 const n=patient.agency,r=relation(n,actorId);
 if(!carePossible(patient))return false;
 const disposition=r.trust-r.resentment;
 return disposition>=(n.carePolicy==='trusted'?20+Math.floor(n.personality.caution/4):-20);
}
export function hasCareConsent(s,patientId,actorId,targetId){
 const p=s.actors[patientId];return carePossible(p)&&p.agency.consents.some(c=>c.actorId===actorId&&c.targetId===targetId&&c.expiresAt>=s.time);
}
export function completeCare(s,patientId,actorId,targetId){
 if(patientId===actorId)return;
 const n=s.actors[patientId].agency;if(!n)return;
 n.consents=n.consents.filter(c=>c.actorId!==actorId||c.targetId!==targetId);
 adjust(n,actorId,{trust:3,respect:1});remember(s,n,actorId,targetId,'treat','treated');
}
export function prepareInteraction(s,a,t,q){
 const consent=q.intent==='request-care',p=consent?t.healthCare:t.social;
 if(!p||consent&&(p.kind!=='treat'||!p.consentWindow))return {reason:'unsupported'};
 if(consent&&p.knowledge&&!a.knowledge.includes(p.knowledge))return {reason:'care-unknown'};
 if(consent&&p.credential&&!hasCredential(a,p.credential))return {reason:'professional-capability'};
 const npcId=consent?p.patient:p.npc,npc=s.actors[npcId];
 if(!consent){const provision=prepareDirectChildSupport(s,q,t);if(provision)return provision;}
 if(!npc?.agency)return {reason:'unsupported'};
 // A companion may independently end their own accepted commitment when
 // speaking to the present leader; this never moves either actor or takes funds.
 if(npcId===q.actorId){
  if(!consent){const exit=prepareOwnBondExit(s,q,t);if(exit)return exit;if(p.kind==='greet'&&['leave-party','share-party-expense'].includes(q.inputs?.purpose)){const d=preparePartyDialogue(s,q,npcId,0,p.seconds);return d.reason?d:{npcId,...d,window:0,action:{cost:0,seconds:p.seconds,dc:0}};}}
  if(!consent&&p.kind==='expedition-agreement'&&!q.inputs&&expeditionWithdrawalWilling(s,q.targetId))return {npcId,outcome:'withdrawn',expedition:true,decisionActor:p.leader,window:0,action:{cost:0,seconds:p.seconds,dc:0}};
  return {reason:'unsupported'};
 }
 if(!consent&&!populationAdult(s,npcId)&&!(p.kind==='greet'&&ordinaryDialogue(q.inputs)&&populationCanConverse(s,npcId)))return {reason:'population-minor'};
 if(npc.location!==a.location||!artifactSpiritActive(s,npcId))return {reason:'access'};
 if(npc.living.health.hp===0)return {reason:'patient-unresponsive'};
 if(!consent&&p.interpreter){
  const x=p.interpreter,i=s.actors[x.actor];
  if(q.inputs||q.actorId===x.actor||!a.knowledge.includes(x.notice))return {reason:'interpreter-unknown'};
  if(i.location!==a.location||!i.living.health.hp||!populationAdult(s,x.actor)||!artifactSpiritActive(s,x.actor))return {reason:'interpreter-unavailable'};
  if(!languageReady(npc,p.language)||!languageReady(i,p.language)||!languageReady(i,x.bridge)||!languageReady(a,x.bridge))return {reason:'language-comprehension'};
  const n=i.agency,r=relation(n,q.actorId),speaker=npc.agency,sr=relation(speaker,x.actor);
  // Each NPC decides independently. A refusal does not disclose the fact.
  const willing=r.trust-r.resentment+Math.floor((n.personality.compassion+n.personality.sociability)/2)>=40+Math.floor(n.personality.caution/4);
  const shared=willing&&speaker.shareable.includes(p.topic)&&npc.knowledge.includes(p.topic)&&sr.trust-sr.resentment>=-10;
  return {npcId,outcome:shared?'shared':'declined',...(shared?{topic:p.topic}:{}),interpreter:{actor:x.actor,accepted:willing},window:0,action:{cost:0,seconds:p.seconds,dc:0}};
 }
 if(!consent&&(!languageReady(a,p.language)||!languageReady(npc,p.language)))return {reason:'language-comprehension'};
 const seconds=consent?p.consentSeconds:p.seconds;
 if(consent&&(!p.uses||s.time>Number.MAX_SAFE_INTEGER-seconds-p.consentWindow))return {reason:!p.uses?'supplies':'overflow'};
 const n=npc.agency,r=relation(n,q.actorId),disposition=r.trust-r.resentment;
 const impression=!consent&&p.kind==='greet'&&(!q.inputs||q.inputs.purpose==='converse')?audienceImpression(s,npcId,q.actorId):0;
 const contextualExpedition=!consent&&p.kind==='expedition-agreement'&&q.inputs?.purpose==='request-expedition';
 if(q.inputs&&!contextualExpedition&&!consent){
  if(!consent&&p.kind==='expedition-agreement'&&q.inputs.purpose==='withdraw-expedition'){
   if(q.actorId!==p.leader||!s.targets[p.report].profession.uses||expeditionDecision(s,q.targetId)?.outcome!=='accepted')return {reason:'expedition-agreement'};
   return {npcId,outcome:'withdrawn',expedition:true,window:0,action:{cost:0,seconds,dc:0}};
  }
  if(consent||p.kind!=='greet'||['withdraw-expedition','request-expedition'].includes(q.inputs.purpose))return {reason:'unsupported'};const d=prepareLoanDialogue(s,q,npcId,disposition,seconds)??prepareExchangeDialogue(s,q,npcId,disposition)??prepareServiceDialogue(s,q,npcId,disposition,seconds)??prepareFamilyDialogue(s,q,npcId,disposition,seconds)??prepareMentorshipDialogue(s,q,npcId,disposition,seconds)??preparePartyDialogue(s,q,npcId,disposition,seconds)??dialogueDecision(s,q,npcId,disposition+impression);if(d.reason)return d;return {npcId,...d,window:0,action:{cost:0,seconds,dc:0}};
 }
 let outcome,topic;
 if(consent)outcome=carePossible(npc)&&(q.inputs?.npcDecision??willingCare(npc,q.actorId))?'accepted':'declined';
 else if(p.kind==='expedition-agreement'){
  const job=s.targets[p.report],r=job.profession.surveyReport;
  if(q.actorId!==p.leader||a.location!==job.location||!job.profession.uses)return {reason:'expedition-agreement'};
  // Terms are known when offered; the companion decides independently.
  // A refusal does not create an obligation or move either participant.
  const prior=expeditionDecision(s,r.agreement);
  if(prior)return {reason:'expedition-already-decided'};
  outcome=(q.inputs?.npcDecision??(disposition>=25+Math.floor(n.personality.caution/4)&&n.personality.ambition+n.personality.diligence>=110))&&npc.career?.adventuring?.skills.includes('fieldcraft')&&npc.living.health.hp>=Math.ceil(npc.living.health.maxHp/2)&&s.economy.balances[p.npc]>=r.feeShare?'accepted':'declined';
 }
 else if(p.kind==='greet')outcome=disposition+impression+n.personality.sociability>=25?'welcomed':'reserved';
 else if(territoryConsent(s,q,npcId)){outcome=territoryConsent(s,q,npcId).allowed?'shared':'declined';if(outcome==='shared')topic=p.topic;}
 else {outcome=n.shareable.includes(p.topic)&&npc.knowledge.includes(p.topic)?'shared':'declined';if(outcome==='shared')topic=p.topic;}
 return {npcId,outcome,topic,...(contextualExpedition?{dialogue:{speaker:q.actorId,npc:npcId,utterance:q.inputs.utterance,purpose:q.inputs.purpose}}:{}),...(!consent&&p.kind==='expedition-agreement'?{expedition:true}:{}),window:consent?p.consentWindow:0,action:{cost:0,seconds,dc:0}};
}
export function applyInteraction(s,q,p){
 const n=s.actors[p.npcId].agency;
 if(q.intent==='request-care'){
  n.consents=n.consents.filter(c=>c.actorId!==q.actorId||c.targetId!==q.targetId);
  if(p.outcome==='accepted')n.consents.push({actorId:q.actorId,targetId:q.targetId,expiresAt:s.time+p.window,revision:s.revision});
 }else if(p.outcome==='welcomed'&&!n.memory.some(e=>e.actorId===q.actorId&&e.intent==='interact'&&e.outcome==='welcomed'))adjust(n,q.actorId,{trust:1});
 else if(p.outcome==='shared'&&!s.actors[q.actorId].knowledge.includes(p.topic))s.actors[q.actorId].knowledge.push(p.topic);
 if(p.loan)applyLoanDialogue(s,p.loan);
 if(p.support)applyHouseholdSupport(s,p.support);
 if(p.exchange)applyExchangeDialogue(s,p.exchange);
 if(p.marriage?.fee){s.economy.balances[p.marriage.payer]-=p.marriage.fee;s.economy.balances[p.marriage.recipient]+=p.marriage.fee;}
 if(p.delta)adjust(n,q.actorId,p.delta);
 if(p.interpreter){const i=s.actors[p.interpreter.actor];remember(s,i.agency,q.actorId,q.targetId,q.intent,p.interpreter.accepted?(p.outcome==='shared'?'interpreted':'interpretation-declined-by-speaker'):'interpreter-declined');if(p.topic&&!i.knowledge.includes(p.topic))i.knowledge.push(p.topic);}
 if(!p.directProvision&&(!p.interpreter||p.interpreter.accepted))remember(s,n,p.decisionActor??q.actorId,q.targetId,q.intent,p.outcome);
 return {npcId:p.npcId,outcome:p.outcome,...(p.interpreter?{interpreter:p.interpreter}:{}),...(p.expedition?{expedition:true,expeditionRecord:{agreement:q.targetId,leader:s.targets[q.targetId].social.leader,companion:p.npcId,time:s.time}}:{}) ,...(p.topic?{topic:p.topic}:{}),...(p.dialogue?{dialogue:p.dialogue}:{}),...(p.loan?{loan:p.loan}:{}),...(p.commitment?{commitment:p.commitment}:{}),...(p.bond?{bond:p.bond}:{}),...(p.support?{support:p.support}:{}),...(p.exchange?{exchange:p.exchange}:{}),...(p.marriage?{marriage:p.marriage}:{}),...(p.familyPlan?{familyPlan:p.familyPlan}:{}),...(p.mentorship?{mentorship:p.mentorship}:{}),...(p.party?{party:p.party}:{}),...(p.mount?{mount:p.mount}:{}),...(p.beastBreeding?{beastBreeding:p.beastBreeding}:{})};
}

// An observed assault changes the defender's own disposition, not its decisions.
export function observePartyDeparture(s,n,leader,targetId){for(const a of partyWitnesses(s,leader))remember(n,n.actors[a].agency,leader,targetId,'move','party-departure');}
export function observeCombat(s,defender,attacker,targetId,hit,health,guard,projectionContact){for(const a of partyWitnesses(s,defender))if(a!==attacker)remember(s,s.actors[a].agency,attacker,targetId,'attempt',hit?'party-witness-hit':'party-witness-miss');const n=s.actors[defender]?.agency;if(!n)return;n.consents=n.consents.filter(c=>c.actorId!==attacker);adjust(n,attacker,{trust:-5,resentment:hit?8:3,...(health?.hpDelta<0?{fear:3}:{})});remember(s,n,attacker,targetId,'attempt',hit?'attacked-hit':'attacked-miss',n.combatTactics&&['brace','evade','counter'].includes(guard)?{mode:guard,damage:Math.max(0,-(health?.hpDelta??0))}:undefined,n.combatTactics?projectionContact:undefined);for(const witness of wildlifeWitnesses(s,defender,attacker))remember(s,s.actors[witness].agency,attacker,targetId,'attempt',hit?'wildlife-witness-hit':'wildlife-witness-miss');}

// Observable service outcomes affect only the beneficiary's own relationship.
export function completeSocialCommitment(s,q,result){
 const x=fulfilledService(s,q,result);if(!x)return null;
 const n=s.actors[x.record.beneficiary]?.agency;
 if(n){if(x.delta)adjust(n,q.actorId,x.delta);remember(s,n,q.actorId,q.targetId,q.intent,x.record.late?'late-promise':'fulfilled-promise');}
 return x.record;
}


// Private attitude and priorities may change independently of reciprocal
// agreements. Never alter memories, consents, duties, completed goals or
// another person's disposition to make a retrospective story convenient.
export function developNpcDisposition(s,a,plan){
 const n=s.actors[a]?.agency;
 if(!n||!rec(plan)||!Object.keys(plan).length||Object.keys(plan).some(k=>!['personality','relationships','priorities','newGoals','abandonGoals'].includes(k)))throw Error('invalid retrospective disposition');
 if(plan.personality!==undefined){
  if(!rec(plan.personality)||Object.entries(plan.personality).some(([k,v])=>!traits.includes(k)||!bounded(v,0,100)))throw Error('invalid retrospective personality');
  Object.assign(n.personality,plan.personality);
 }
 if(plan.relationships!==undefined){
  if(!rec(plan.relationships))throw Error('invalid retrospective relationships');
  for(const [other,r] of Object.entries(plan.relationships)){
   if(other===a||!s.actors[other]?.agency||!rec(r)||Object.entries(r).some(([k,v])=>!dimensions.includes(k)||!bounded(v,-100,100)))throw Error('invalid retrospective relationship');
   n.relationships[other]={...relation(n,other),...r};
  }
 }
 if(plan.priorities!==undefined){
  if(!rec(plan.priorities))throw Error('invalid retrospective priorities');
  for(const [id,priority] of Object.entries(plan.priorities)){
   const g=n.goals.find(x=>x.id===id);
   if(!g||g.done||!bounded(priority,0,100))throw Error('invalid retrospective goal priority');
   g.priority=priority;
  }
 }
 // Private intentions can change without completing a task, cancelling a
 // contract, creating a new opportunity or obtaining another actor's assent.
 const abandoned=plan.abandonGoals;
 if(abandoned!==undefined){
  if(!Array.isArray(abandoned)||!abandoned.length||!abandoned.every(id)||new Set(abandoned).size!==abandoned.length||abandoned.some(k=>!n.goals.some(g=>g.id===k&&!g.done)||Object.hasOwn(plan.priorities??{},k)))throw Error('invalid retrospective abandoned goals');
 }
 if(plan.newGoals!==undefined){
  const goals=plan.newGoals,known=new Set(s.actors[a].knowledge);
  if(!Array.isArray(goals)||!goals.length||goals.length>32)throw Error('invalid retrospective new goals');
  const ids=new Set(n.goals.map(g=>g.id));
  for(const g of goals){
   const t=s.targets[g?.targetId];
   if(!rec(g)||Object.keys(g).some(k=>!['id','targetId','intent','motive','priority','repeat','requiresKnowledge'].includes(k))||!id(g.id)||ids.has(g.id)||!id(g.targetId)||!t||Object.hasOwn(t,'secret')||t.context?.actorId&&t.context.actorId!==a||g.requiresKnowledge!==undefined&&(!id(g.requiresKnowledge)||!known.has(g.requiresKnowledge))||t.location!==s.actors[a].location&&!g.requiresKnowledge||[...(t.context?.requiresKnowledge??[]),...(t.opportunity?.knowledge?[t.opportunity.knowledge]:[]),...(t.travel?.knowledge?[t.travel.knowledge]:[])].some(k=>!known.has(k)))throw Error('invalid retrospective new goal');
   ids.add(g.id);n.goals.push({...structuredClone(g),done:false});
  }
 }
 if(abandoned)n.goals=n.goals.filter(g=>!abandoned.includes(g.id));
 validateAgency(s,a);
 return Object.keys(plan);
}
