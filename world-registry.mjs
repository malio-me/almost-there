import {registerPresentations,validatePresentations,presentationView} from './character-presentation.mjs';
import {registerCreatureTerritories} from './creature-territory.mjs';
import {registerWarfare} from './warfare.mjs';
import {nativeAchievement} from './military-strategy.mjs';
import {sharedCivicOrder,finiteCivicConvoy} from './civilian-economy.mjs';
import {registerPatronage} from './patronage.mjs';
import {registerGodhood,godhoodView} from './godhood.mjs';
import {registerMysticism,mysticismView} from './mysticism.mjs';
import {registerCovenant,covenantView} from './covenant.mjs';
import {repeatableGuardian} from './covenant-middle.mjs';
import {registerTransmutation,transmutationView} from './transmutation.mjs';
import {registerDimensional,dimensionalView} from './dimensional.mjs';
import {canCrossRift} from './rift-window.mjs';
import {validateEmergences} from './rift-emergence.mjs';
import {registerRunic,runicView} from './runic.mjs';
import {registerArcane,arcaneView} from './arcane.mjs';
import {registerSoul,soulView} from './soul.mjs';
import {registerInheritance,validateInheritance} from './inheritance.mjs';
import {inheritanceTrainingTargets} from './inheritance-training.mjs';
import {registerSupremeBirths,validateSupremeBirths} from './supreme-birth.mjs';
import {registerHigh} from './martial-high.mjs';
import {registerTechniques} from './martial-depth.mjs';
import {registerMartial,martialView} from './martial.mjs';
import {registerImmersion,localCalendarDate} from './immersion.mjs';
import {registerBackgrounds} from './character-history.mjs';
import {registerDivinities} from './divine-identity.mjs';
import {registerLifecycles,deceased} from './lifecycle.mjs';
import {raceOf} from './species.mjs';
import {registerFamilies} from './families.mjs';
import {expandHistoricalHousehold} from './contextual-household.mjs';
import {registerOrganisations} from './organisations.mjs';
import {registerCircleContests} from './academy-circle-contests.mjs';
import {registerSponsorships} from './academy-sponsorship.mjs';
import {registerArenaMatches} from './academy-arena.mjs';
import {registerEvents} from './world-events.mjs';
import {registerJustice,sharedJusticeKinds,judicialNotice} from './justice.mjs';
import {registerGoods,applyRecipeBatch} from './goods.mjs';
import {masteryPoints} from './martial-mastery.mjs';
import {skillDegree,validateCredential,hasCredential,validLanguageRequirement,languageReady} from './professions.mjs';
import {repeatableBeastManifestation} from './beast-utility.mjs';
import {registerRegionalLocations,regionAt} from './world-scope.mjs';
// GM authors world definitions; only the shared resolver commits consequential actions.
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const factId=x=>id(x)&&x.startsWith('fact-')&&x.length>5;
const text=x=>typeof x==='string'&&x.trim().length>0;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const list=(xs,check)=>Array.isArray(xs)&&xs.every(check)&&new Set(xs).size===xs.length;
const json=(x,d=0)=>d<=30&&(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x)||Array.isArray(x)&&x.every(v=>json(v,d+1))||rec(x)&&Object.entries(x).every(([k,v])=>!['__proto__','constructor','prototype'].includes(k)&&json(v,d+1)));
export const emptyWorld=gm=>({gm,entities:{},facts:{}});
export const gmAuthorized=(s,principal)=>id(principal)&&s.world?.gm===principal;
const catalog=(s,kind)=>({entity:s.world?.entities,actor:s.actors,target:s.targets,profession:s.economy?.professions})[kind];
function linkExists(s,l){return only(l,['kind','id'])&&['entity','actor','target','profession'].includes(l.kind)&&id(l.id)&&own(catalog(s,l.kind),l.id);}
// Exceptional skill attainment is a resolved world fact tied to an actual
// personal feat. Cultural recognition is a separate narrative world fact.
function skillReady(s,x){
 const a=s.actors[x.actor];
 if(x.profession!==undefined)return a?.career?.[x.profession]?.skills.includes(x.skill)&&skillDegree(a.career[x.profession].mastery?.[x.skill]??10)?.name==='Pinnacle';
 return masteryPoints(s.martial?.[x.actor]?.appliedMastery?.[x.technique]?.[x.application])>=60;
}
function earnedSkill(s,id){
 const x=s.world?.facts[id]?.skillAttainment;
 if(!x||s.targets[x.target]?.progress!==1)return false;
 return Object.values(s.history).some(h=>{const r=h.result,v=r?.discovery?.skillAttainment;return r?.success===true&&v?.fact===id&&v.actor===x.actor&&v.target===x.target;});
}
function validateSkillFact(s,k,f){
 if(own(f,'skillAttainment')){
  const x=f.skillAttainment,t=s.targets[x?.target],c=t?.context;
  const ordinary=own(x,'profession'),native=own(x,'technique');
  if(f.kind!=='fact'||f.discovery!=='resolved'||own(f,'epithet')||!only(x,['actor','target','skill','profession','technique','application','witnesses'])||!id(x.actor)||!s.actors[x.actor]?.living||!id(x.target)||!id(x.skill)||ordinary===native||c?.actorId!==x.actor||!c.successFacts.includes(k)||c.sharedSurvey||c.sharedJustice||c.publicNotice||t.combat?.repeatable||Object.values(s.targets).some(v=>v!==t&&v.context?.successFacts.includes(k))||Object.keys(s.world.facts).some(id=>id!==k&&s.world.facts[id].skillAttainment?.target===x.target)||x.witnesses!==undefined&&(!list(x.witnesses,id)||x.witnesses.length>16||x.witnesses.some(a=>a===x.actor||!s.actors[a]?.agency)))throw Error('invalid exceptional skill feat');
  if(ordinary?(!s.economy?.professions[x.profession]?.skills.includes(x.skill)||own(x,'application')):(!s.martialTechniques?.[x.technique]?.applications.includes(x.application)||t.martialUse?.technique!==x.technique||t.martialUse.application!==x.application||x.skill!==x.technique))throw Error('invalid exceptional skill discipline');
  if(t.progress>0&&!earnedSkill(s,k))throw Error('invalid exceptional skill evidence');
 }
 if(own(f,'epithet')){
  const x=f.epithet,achievement=s.world.facts[x?.attainment]?.skillAttainment;
  if(f.kind!=='fact'||f.discovery!=='narrative'||!only(x,['attainment','title','community','recognizer'])||!achievement||!earnedSkill(s,x.attainment)||!text(x.title)||x.title.length>120||!own(s.world.entities,x.community)||x.recognizer===achievement.actor||!s.actors[x.recognizer]?.agency||!s.actors[x.recognizer].knowledge.includes(x.attainment)||!s.world.entities[f.entityId].links.some(l=>l.kind==='actor'&&l.id===achievement.actor))throw Error('invalid cultural skill recognition');
 }
}
function skillFeat(s,t){
 return t.context?.successFacts.map(k=>[k,s.world.facts[k]?.skillAttainment]).find(([,x])=>x);
}
export function skillRecognitionView(s,actorId){
 const a=s.actors[actorId],attainments=[],epithets=[];
 for(const k of a.knowledge){
  const f=s.world?.facts[k],x=f?.skillAttainment,y=f?.epithet;
  if(x?.actor===actorId&&earnedSkill(s,k))attainments.push({fact:k,skill:x.skill,...(x.profession?{profession:x.profession}:{technique:x.technique,application:x.application})});
  if(y){const achievement=s.world.facts[y.attainment].skillAttainment;epithets.push({fact:k,actor:achievement.actor,skill:achievement.skill,title:y.title,community:s.world.entities[y.community].name});}
 }
 return {...(attainments.length?{skillAttainments:attainments}:{}),...(epithets.length?{skillEpithets:epithets}:{})};
}
// Disclosed contextual opinion, not a universal actor score.
const attitudes={esteemed:20,trusted:12,neutral:0,disputed:0,distrusted:-20,feared:-12};
function knownReputation(s,observer,subject){
 const latest=new Map();
 for(const k of s.actors[observer]?.knowledge??[]){
  const f=s.world?.facts[k],x=f?.audienceReputation;
  if(!x||subject!==undefined&&x.actor!==subject)continue;
  const key=x.actor+'|'+x.audience,prior=latest.get(key);
  if(!prior||f.revision>prior.revision||f.revision===prior.revision&&k>prior.fact)latest.set(key,{fact:k,...x,kind:f.kind,revision:f.revision,text:f.text});
 }
 return [...latest.values()];
}
export function audienceReputationView(s,a){
 const rows=knownReputation(s,a).map(x=>({...x,audienceName:s.world.entities[x.audience].name,subject:s.actors[x.actor].living?.name??x.actor}));
 return rows.length?{audienceReputation:rows}:{};
}
export function audienceImpression(s,observer,subject){
 const a=s.actors[observer];if(!a?.agency||a.wildlife)return 0;
 let score=0;
 for(const x of knownReputation(s,observer,subject)){
  if(!own(s.organisations?.[x.audience]?.members,observer)&&a.location!==x.audience)continue;
  const weight=attitudes[x.attitude];score+=x.kind==='rumour'?Math.trunc(weight/2):weight;
 }
 return Math.max(-20,Math.min(20,score));
}
export function validateRegistry(s){
 validateSupremeBirths(s);validateInheritance(s);validatePresentations(s);
 if(!own(s,'world')){if(Object.values(s.targets).some(t=>own(t,'context')))throw Error('context requires GM world');return;}
 const w=s.world;
 if(!only(w,['gm','entities','facts'])||!id(w.gm)||!rec(w.entities)||!rec(w.facts)||Object.values(s.actors).some(a=>a.controller===w.gm))throw Error('invalid GM world authority');
 for(const [k,e] of Object.entries(w.entities)){
  if(!id(k)||!only(e,['kind','name','summary','links','revision'])||!id(e.kind)||!text(e.name)||!text(e.summary)||!uint(e.revision)||e.revision>s.revision||!Array.isArray(e.links)||!e.links.every(l=>linkExists(s,l))||new Set(e.links.map(l=>JSON.stringify([l.kind,l.id]))).size!==e.links.length)throw Error('invalid world entity');
 }
 for(const [k,f] of Object.entries(w.facts)){
  if(!factId(k)||!only(f,['entityId','text','kind','discovery','revision','skillAttainment','epithet','nativeAchievement','audienceReputation','judicialNotice'])||!id(f.entityId)||!own(w.entities,f.entityId)||!text(f.text)||!['fact','rumour','belief'].includes(f.kind)||!['narrative','resolved'].includes(f.discovery)||!uint(f.revision)||f.revision>s.revision)throw Error('invalid world fact');
  if(own(f,'audienceReputation')){
   const x=f.audienceReputation;
   if(!only(x,['actor','audience','attitude'])||!id(x.actor)||!own(s.actors,x.actor)||!id(x.audience)||!own(w.entities,x.audience)||!own(attitudes,x.attitude)||!w.entities[f.entityId].links.some(l=>l.kind==='actor'&&l.id===x.actor)||f.discovery!=='narrative'||own(f,'skillAttainment')||own(f,'epithet')||own(f,'nativeAchievement')||own(f,'judicialNotice'))throw Error('invalid audience reputation');
  }
  if(own(f,'judicialNotice')){
   if(!judicialNotice(s,f)||f.kind!=='fact'||f.discovery!=='narrative'||own(f,'skillAttainment')||own(f,'epithet')||own(f,'nativeAchievement')||own(f,'audienceReputation'))throw Error('invalid judicial notice');
  }
  if(own(f,'skillAttainment')||own(f,'epithet'))validateSkillFact(s,k,f);
  if(own(f,'nativeAchievement')){
   const x=nativeAchievement(s,f);
   if(f.kind!=='fact'||f.discovery!=='narrative'||own(f,'skillAttainment')||own(f,'epithet')||!only(f.nativeAchievement,['receipt'])||!id(f.nativeAchievement.receipt)||!x||!w.entities[f.entityId].links.some(l=>l.kind==='actor'&&l.id===x.actor)||s.history[f.nativeAchievement.receipt].result.revision>=f.revision)throw Error('invalid native achievement evidence');
  }
 }
 validateEmergences(s);
 for(const t of Object.values(s.targets))if(own(t,'context'))validateContext(s,t);
}
// Additive, atomic registration. Existing mechanical values are never patched here.
export function applyRegistration(s,inputs){
 if(own(inputs,'household')||own(inputs,'characters')){if(!json(inputs))throw Error('invalid household registration');inputs=expandHistoricalHousehold(s,inputs);}
 if(!only(inputs,['entities','facts','actors','targets','professions','accounts','accountEndowments','items','recipes','stocks','organisations','families','kinship','kinshipParents','kinshipCaregivers','lifecycles','divinities','backgrounds','calendars','calendarSuccessions','personas','appearanceProfiles','martialLaws','martialEnroll','martialTechniques','martialHigh','supremeInheritances','birthRegions','inheritanceCatalog','inheritancePools','inheritanceGenerate','soulLaws','soulEnroll','arcaneLaws','arcaneSpells','arcaneEnroll','runicLaws','runicPatterns','runicSites','runicEnroll','dimensionalLaws','dimensionalAnchors','dimensionalEnroll','dimensionalPockets','dimensionalRifts','dimensionalWorldSeeds','dimensionalGates','transmutationLaws','transmutationEnroll','genesisSites','worldScopes','regionalLocations','wildSpecies','biospheres','mortalSpecies','mortalSubtypes','covenantLaws','covenantEnroll','spirits','covenantPacts','covenantNetworks','covenantSites','covenantServices','mysticismLaws','mysticismSites','mysticismEnroll','mysticismTemples','mysticismServices','divineFirmamentLaws','divineFirmamentEnroll','divineEssenceSources','divineDomains','patronages','patronageShrines','patronageAchievements','patronageInvestments','patronageSanctuaries','patronageCare','seaRegions','seaEntries','seaBodies','seaCandidates','divineTerritorialPolicies','divineTerritories','divinePantheons','divineWorlds','militaryUnits','militaryCampaigns','militaryFronts','militaryDepots','civilianSettlements','arenaMatches','academySponsorships','circleContests','justiceLaws','justiceActions','worldEventLaws','creatureTerritories'])||!json(inputs))throw Error('invalid registration');
 const maps=['entities','facts','actors','targets','professions','accountEndowments','items','recipes','stocks','organisations','families','kinship','kinshipParents','kinshipCaregivers','lifecycles','divinities','backgrounds','calendars','calendarSuccessions','personas','appearanceProfiles','martialLaws','martialEnroll','martialTechniques','martialHigh','supremeInheritances','birthRegions','inheritanceCatalog','inheritancePools','inheritanceGenerate','soulLaws','soulEnroll','arcaneLaws','arcaneSpells','arcaneEnroll','runicLaws','runicPatterns','runicSites','runicEnroll','dimensionalLaws','dimensionalAnchors','dimensionalEnroll','dimensionalPockets','dimensionalRifts','dimensionalWorldSeeds','dimensionalGates','transmutationLaws','transmutationEnroll','genesisSites','worldScopes','regionalLocations','wildSpecies','biospheres','mortalSpecies','mortalSubtypes','covenantLaws','covenantEnroll','spirits','covenantPacts','covenantNetworks','covenantSites','covenantServices','mysticismLaws','mysticismSites','mysticismEnroll','mysticismTemples','mysticismServices','divineFirmamentLaws','divineFirmamentEnroll','divineEssenceSources','divineDomains','patronages','patronageShrines','patronageAchievements','patronageInvestments','patronageSanctuaries','patronageCare','seaRegions','seaEntries','seaBodies','seaCandidates','divineTerritorialPolicies','divineTerritories','divinePantheons','divineWorlds','militaryUnits','militaryCampaigns','militaryFronts','militaryDepots','civilianSettlements','arenaMatches','academySponsorships','circleContests','justiceLaws','justiceActions','worldEventLaws','creatureTerritories'];
 let count=0;
 for(const k of maps)if(own(inputs,k)){if(!rec(inputs[k]))throw Error('invalid registration map');count+=Object.keys(inputs[k]).length;}
 if(own(inputs,'accounts')){if(!list(inputs.accounts,id))throw Error('invalid accounts');count+=inputs.accounts.length;}
 if(!count||count>100)throw Error('invalid registration size');
 const add=(dest,entries,transform)=>{for(const [k,v] of Object.entries(entries??{})){if(!id(k)||own(dest,k))throw Error('duplicate or invalid identity');dest[k]=transform(v,k);}};
 const copy=v=>structuredClone(v);
 add(s.world.entities,inputs.entities,(v)=>{if(!rec(v)||own(v,'revision'))throw Error('invalid new entity');return {...copy(v),revision:s.revision};});
 registerRegionalLocations(s,inputs);
 // Registration's existing actor knowledge cannot change until after all
 // facts are added. Index it once for this batch, not once per new fact.
 if(inputs.facts&&Object.keys(inputs.facts).length){
  const known=new Set(Object.values(s.actors).flatMap(a=>a.knowledge));
  add(s.world.facts,inputs.facts,(v,k)=>{if(!factId(k)||!rec(v)||own(v,'revision')||known.has(k))throw Error('invalid new fact');return {...copy(v),revision:s.revision};});
 }
 if(own(inputs,'professions')||own(inputs,'accounts'))s.economy??={balances:{},professions:{}};
 if(inputs.professions)add(s.economy.professions,inputs.professions,copy);
 for(const k of ['mortalSpecies','mortalSubtypes'])if(own(inputs,k))add(s[k]??={},inputs[k],copy);
 add(s.actors,inputs.actors,v=>{
  if(!rec(v)||!v.agency||!v.living||own(v,'career')||own(v,'combatGuard')||own(v,'combatRecovery')||own(v,'combatTeam')||own(v,'combatPosition')||v.living.evidence?.length||v.living.practiceRewards?.length||v.agency.memory?.length||v.agency.consents?.length||v.agency.goals?.some(g=>g.done)||v.knowledge?.some(k=>factId(k)&&!own(s.world.facts,k)))throw Error('invalid new NPC');
  return copy(v);
 });
 add(s.targets,inputs.targets,v=>{if(!rec(v)||v.progress!==0||v.context&&(finiteCivicConvoy(v)?!uint(v.context.uses)||v.context.uses<1||v.context.uses>100:v.context.uses!==1)||v.healthCare?.patient!==undefined&&!own(s.actors,v.healthCare.patient))throw Error('invalid new target');return copy(v);});
 for(const k of inputs.accounts??[]){if(own(s.economy.balances,k)||!own(s.actors,k)&&!own(s.world.entities,k))throw Error('invalid new account');s.economy.balances[k]=0;}
 // Historical capital is authored once, not earned or transferred during play.
 // An immediately preceding unfunded registration can be completed only
 // before any subsequent gameplay resolution; the original receipt proves
 // the identity and the normal history prevents repeated capitalization.
 for(const [k,e] of Object.entries(inputs.accountEndowments??{})){
  const f=inputs.facts?.[e?.fact];
  if(!id(k)||!only(e,['coins','fact'])||!uint(e.coins)||e.coins===0||!factId(e.fact)||f?.entityId!==k||f.kind!=='fact'||f.discovery!=='narrative'||!own(s.world.entities,k)||own(s.actors,k)||s.economy?.balances[k]!==0)throw Error('invalid historical account endowment');
  if(!(inputs.accounts??[]).includes(k)){
   const history=Object.values(s.history).map(h=>h.result),creation=history.find(r=>r.world?.accounts?.includes(k)&&r.world.registered?.entities?.includes(k));
   if(!creation||history.some(r=>r.world?.accountEndowments?.[k]||r.revision>creation.revision&&(!r.world||r.elapsed!==0)))throw Error('historical account no longer open for authoring');
  }
  s.economy.balances[k]=e.coins;
 }

 registerGoods(s,inputs);registerOrganisations(s,inputs);const wildlifeBirths=registerFamilies(s,inputs);registerInheritance(s,inputs);registerLifecycles(s,inputs);registerDivinities(s,inputs);registerBackgrounds(s,inputs);registerImmersion(s,inputs);registerMartial(s,inputs);registerTechniques(s,inputs);registerHigh(s,inputs);registerSoul(s,inputs);registerArcane(s,inputs);registerRunic(s,inputs);registerDimensional(s,inputs);registerTransmutation(s,inputs);registerCovenant(s,inputs);registerMysticism(s,inputs);registerGodhood(s,inputs);registerPatronage(s,inputs);registerWarfare(s,inputs);registerJustice(s,inputs);registerEvents(s,inputs);registerCreatureTerritories(s,inputs);
 registerArenaMatches(s,inputs);registerSponsorships(s,inputs);registerCircleContests(s,inputs);registerPresentations(s,inputs);
 const births=registerSupremeBirths(s,inputs);
 const training=inheritanceTrainingTargets(s,Object.keys(inputs.actors??{}));
 add(s.targets,training,copy);
 return {...(births.length?{births}:{}),...(wildlifeBirths.length?{wildlifeBirths}:{}),registered:Object.fromEntries(maps.map(k=>[k,(k==='targets'?[...Object.keys(inputs[k]??{}),...Object.keys(training)]:Object.keys(inputs[k]??{}))])),accounts:[...(inputs.accounts??[])],...(own(inputs,'accountEndowments')?{accountEndowments:copy(inputs.accountEndowments)}:{})};
}
// Narratively established observations only; not an alternative to resolving uncertainty.
export function applyReveal(s,inputs){
 if(deceased(s,inputs.actorId)||!only(inputs,['actorId','facts'])||!id(inputs.actorId)||!own(s.actors,inputs.actorId)||!list(inputs.facts,factId)||!inputs.facts.length||inputs.facts.some(k=>!own(s.world.facts,k)||s.world.facts[k].discovery!=='narrative'))throw Error('invalid revelation');
 const a=s.actors[inputs.actorId],learned=inputs.facts.filter(k=>!a.knowledge.includes(k));
 if(!learned.length)throw Error('already known');a.knowledge.push(...learned);return {actorId:inputs.actorId,learned};
}
export function registryView(s,principal,actorId){
 if(gmAuthorized(s,principal)&&actorId===undefined)return structuredClone({revision:s.revision,time:s.time,world:s.world,actors:s.actors,targets:s.targets,economy:s.economy,goods:s.goods,organisations:s.organisations,politics:s.politics,militaryUnits:s.militaryUnits,militaryCampaigns:s.militaryCampaigns,militaryFronts:s.militaryFronts,militaryDepots:s.militaryDepots,civilianSettlements:s.civilianSettlements,families:s.families,kinship:s.kinship,lifecycles:s.lifecycles,populationOrigins:s.populationOrigins,mortalSpecies:s.mortalSpecies,mortalSubtypes:s.mortalSubtypes,biologicalForms:s.biologicalForms,evolvedAbilities:s.evolvedAbilities,creatureTerritories:s.creatureTerritories,creaturePassages:s.creaturePassages,creatureBreaths:s.creatureBreaths,expandedSettlements:s.expandedSettlements,divinities:s.divinities,backgrounds:s.backgrounds,academicAssessments:s.academicAssessments,arenaMatches:s.arenaMatches,academySponsorships:s.academySponsorships,circleContests:s.circleContests,justiceLaws:s.justiceLaws,justiceActions:s.justiceActions,justiceCases:s.justiceCases,worldEventLaws:s.worldEventLaws,worldEvents:s.worldEvents,calendars:s.calendars,personas:s.personas,martialLaws:s.martialLaws,martial:s.martial,martialTechniques:s.martialTechniques,martialHigh:s.martialHigh,supremeInheritances:s.supremeInheritances,birthRegions:s.birthRegions,supremeBirths:s.supremeBirths,inheritanceCatalog:s.inheritanceCatalog,inheritancePools:s.inheritancePools,inheritanceDraws:s.inheritanceDraws,soulLaws:s.soulLaws,souls:s.souls,arcaneLaws:s.arcaneLaws,arcaneSpells:s.arcaneSpells,arcane:s.arcane,runicLaws:s.runicLaws,runicPatterns:s.runicPatterns,runicSites:s.runicSites,runic:s.runic,runicArtifacts:s.runicArtifacts,dimensionalLaws:s.dimensionalLaws,dimensionalAnchors:s.dimensionalAnchors,dimensional:s.dimensional,dimensionalPockets:s.dimensionalPockets,dimensionalRifts:s.dimensionalRifts,dimensionalWorldSeeds:s.dimensionalWorldSeeds,dimensionalGates:s.dimensionalGates,transmutationLaws:s.transmutationLaws,transmutation:s.transmutation,genesisSites:s.genesisSites,worldScopes:s.worldScopes,wildSpecies:s.wildSpecies,biospheres:s.biospheres,lifeDominions:s.lifeDominions,genesisCare:s.genesisCare,genesisSanctuaries:s.genesisSanctuaries,genesisEnterprises:s.genesisEnterprises,covenantLaws:s.covenantLaws,covenant:s.covenant,spirits:s.spirits,covenantPacts:s.covenantPacts,spiritMessages:s.spiritMessages,covenantNetworks:s.covenantNetworks,covenantFields:s.covenantFields,covenantSovereignPermissions:s.covenantSovereignPermissions,covenantContinuity:s.covenantContinuity,covenantEchoes:s.covenantEchoes,covenantSites:s.covenantSites,covenantServices:s.covenantServices,mysticismLaws:s.mysticismLaws,mysticismSites:s.mysticismSites,mysticism:s.mysticism,mysticismRequests:s.mysticismRequests,mysticismBlessings:s.mysticismBlessings,mysticismTemples:s.mysticismTemples,mysticismServices:s.mysticismServices,divineFirmamentLaws:s.divineFirmamentLaws,divineFirmaments:s.divineFirmaments,divineEssenceSources:s.divineEssenceSources,divineDomains:s.divineDomains,patronages:s.patronages,patronageShrines:s.patronageShrines,patronageAchievements:s.patronageAchievements,patronageFaith:s.patronageFaith,patronageAwards:s.patronageAwards,patronageWarnings:s.patronageWarnings,patronageBlessings:s.patronageBlessings,patronageInvestments:s.patronageInvestments,patronageSanctuaries:s.patronageSanctuaries,patronageCare:s.patronageCare,patronageSmites:s.patronageSmites,seaRegions:s.seaRegions,seaEntries:s.seaEntries,seaSearches:s.seaSearches,seaTransitions:s.seaTransitions,seaMaterialMoves:s.seaMaterialMoves,seaBodies:s.seaBodies,reincarnations:s.reincarnations,seaCandidates:s.seaCandidates,seaMentorships:s.seaMentorships,seaPreservationOffers:s.seaPreservationOffers,seaPreservations:s.seaPreservations,divineTerritorialPolicies:s.divineTerritorialPolicies,divineTerritories:s.divineTerritories,divinePantheons:s.divinePantheons,divineInvitations:s.divineInvitations,divineAidOffers:s.divineAidOffers,divineWorlds:s.divineWorlds,divineResidenceOffers:s.divineResidenceOffers,divineWorldSupplies:s.divineWorldSupplies});
 if(!id(actorId)||!own(s.actors,actorId)||s.actors[actorId].controller!==principal)throw Error('unauthorized');
 const facts=s.actors[actorId].knowledge.filter(k=>own(s.world?.facts,k)).map(k=>({id:k,...s.world.facts[k]}));
 return structuredClone({revision:s.revision,time:s.time,facts,...(s.calendars?{date:localCalendarDate(s,s.actors[actorId]?.location)}:{})});
}
// Private working context for the narrative GM. Read the existing owners;
// this is neither a player scene nor a second world or generation system.
// Compact, private GM reference to the native owners. No universal rank or
// power score: enrolment, proof and potential remain distinct.
function gmNativeAttainments(s,a){
 const result={};
 for(const [system,registry,project,field] of [
  ['martial','martial',martialView,'realm'],['arcane','arcane',arcaneView,'circle'],
  ['soul','souls',soulView,'transformation'],['runic','runic',runicView,'order'],
  ['dimensional','dimensional',dimensionalView,'attainment'],['transmutation','transmutation',transmutationView,'stage'],
  ['covenant','covenant',covenantView,'grade'],['mysticism','mysticism',mysticismView,'consecration'],
  ['godhood','divineFirmaments',godhoodView,'rank']
 ]){
  const state=s[registry]?.[a];if(!state)continue;
  const v=project(s,a)[system],attainment=v?.[field];
  result[system]={law:state.law,...(attainment?{[field]:attainment}:{}),...(state.proofs?{proofs:[...state.proofs]}:{}),...(system==='martial'&&!attainment?{awake:state.awake===true}:{}),...(system==='arcane'?{provenSpells:Object.keys(state.spells).filter(k=>state.spells[k].proven)}:{})};
 }
 return result;
}
export function gmContext(s,principal,actorId,selection={}){
 if(!gmAuthorized(s,principal)||!id(actorId)||!own(s.actors,actorId))throw Error('unauthorized');
 if(!only(selection,['location','actorIds','entityIds','contextual'])||selection.contextual!==undefined&&typeof selection.contextual!=='boolean'||selection.location!==undefined&&(!id(selection.location)||!own(s.world.entities,selection.location))||!list(selection.actorIds??[],k=>id(k)&&own(s.actors,k))||!list(selection.entityIds??[],k=>id(k)&&own(s.world.entities,k))||(selection.actorIds??[]).length>20||(selection.entityIds??[]).length>20)throw Error('invalid GM context selection');
 const player=s.actors[actorId],location=selection.location??player.location,region=regionAt(s,location),known=new Set(player.knowledge);
 const localIds=Object.keys(s.actors).filter(k=>s.actors[k].location===location&&!deceased(s,k));
 const actors=[...new Set([actorId,...localIds,...(selection.actorIds??[])])],actorSet=new Set(actors),entities=new Set([location,...(selection.entityIds??[])]);
 for(let k=region;k;k=s.worldScopes[k]?.parent)entities.add(k);
 // Local and explicitly requested people, their institutions and actual
 // households. Other distant people remain available by explicit selection.
 const organisations=Object.fromEntries(Object.entries(s.organisations??{}).filter(([k,o])=>entities.has(k)||s.world.entities[k]?.links.some(l=>l.kind==='entity'&&l.id===location)||Object.keys(o.members).some(a=>actorSet.has(a))));
 for(const k of Object.keys(organisations))entities.add(k);
 const familyIds=new Set(actors.flatMap(k=>s.kinship?.[k]?.houses??[]));for(const k of familyIds)entities.add(k);
 for(const [k,e] of Object.entries(s.world.entities))if(e.links.some(l=>l.kind==='entity'&&l.id===location||l.kind==='actor'&&actorSet.has(l.id)))entities.add(k);
 const tasks=selection.contextual?Object.entries(s.targets).filter(([,t])=>t.location===location&&t.context&&only(t,['location','progress','context','physical','opportunity','affiliation','secret'])).map(([id,t])=>({id,...t})):undefined;
 const factIds=new Set(actors.flatMap(k=>[...(s.backgrounds?.[k]?.events??[]).map(e=>e.fact),...(s.kinship?.[k]?.fact?[s.kinship[k].fact]:[]),...Object.values(s.kinship?.[k]?.parentFacts??{}),...Object.values(s.kinship?.[k]?.caregivers??{}).map(r=>r.fact)]));
 // Contextual dialogue needs the information a present speaker can
 // actually share, including knowledge acquired outside the local region.
 // Keep these private GM records distinct from player-visible facts.
 for(const id of actors)for(const k of s.actors[id].agency?.shareable??[])if(s.actors[id].knowledge.includes(k))factIds.add(k);
 const dialogue=Object.values(s.history??{}).flatMap(h=>{
  const r=h.result,d=r?.social?.dialogue;
  return d&&actorSet.has(d.speaker)&&actorSet.has(d.npc)?[{revision:r.revision,...d,outcome:r.social.outcome}]:[];
 }).sort((x,y)=>x.revision-y.revision).slice(-24);
 if(tasks)for(const t of tasks)for(const k of [...t.context.requiresKnowledge,...t.context.successFacts])factIds.add(k);
 const facts=Object.entries(s.world.facts).filter(([k,f])=>entities.has(f.entityId)||factIds.has(k)).map(([id,f])=>({id,...f,knownToPlayer:known.has(id)}));
 const people=actors.map(id=>{
  const a=s.actors[id],n=a.agency;
  return {id,name:a.living?.name,...presentationView(a.living),...(a.living?.presentation?{presentationBasis:a.living.presentation.profile.basis}:{}),location:a.location,gender:a.living?.gender,race:raceOf(a.living),ageSeconds:s.lifecycles?.[id]?s.lifecycles[id].ageSeconds+((s.lifecycles[id].death?.time??s.time)-s.lifecycles[id].registeredAt):undefined,deceased:deceased(s,id),knowledge:a.knowledge,career:a.career,background:s.backgrounds?.[id],kinship:s.kinship?.[id],native:gmNativeAttainments(s,id),...(a.living?.development?{development:a.living.development}:{}),...(s.divinities?.[id]?{divinity:s.divinities[id]}:{}),...(s.economy?.balances&&own(s.economy.balances,id)?{coins:s.economy.balances[id]}:{}),...(n?{personality:n.personality,relationships:n.relationships,goals:n.goals,shareable:n.shareable,carePolicy:n.carePolicy,recentMemory:n.memory.filter(m=>actorSet.has(m.actorId)).slice(-12)}:{}),memberships:Object.entries(organisations).filter(([,o])=>own(o.members,id)).map(([org,o])=>({org,...o.members[id]}))};
 });
 const routes=Object.entries(s.targets).filter(([,t])=>t.travel&&(t.location===location||t.travel.to===location)).map(([id,t])=>({id,from:t.location,...t.travel}));
 const civic=Object.fromEntries(Object.entries(s.civilianSettlements??{}).filter(([,c])=>c.location===location));
 const relatedPolitics={treaties:Object.fromEntries(Object.entries(s.politics?.treaties??{}).filter(([,t])=>own(organisations,t.from)||own(organisations,t.to))),rivalries:(s.politics?.rivalries??[]).filter(t=>own(organisations,t.from)||own(organisations,t.to))};
 return structuredClone({campaignId:s.campaignId,actorId,revision:s.revision,time:s.time,rulesVersion:s.rulesVersion,location,region,entities:Object.fromEntries([...entities].filter(k=>own(s.world.entities,k)).map(k=>[k,s.world.entities[k]])),facts,people,organisations,treasuries:Object.fromEntries(Object.keys(organisations).filter(k=>own(s.economy?.balances,k)).map(k=>[k,s.economy.balances[k]])),families:Object.fromEntries([...familyIds].filter(k=>own(s.families,k)).map(k=>[k,s.families[k]])),civic,politics:relatedPolitics,routes,recentDialogue:dialogue,...(tasks?{contextualTasks:tasks}:{}),...(s.calendars?{date:localCalendarDate(s,location)}:{})});
}
// Context-specific attempts use the original hybrid d20 owner, not a generic power law.
// Finite contextual work uses the ordinary opportunity capacity rather than
// a second completion counter. A personal attempt keeps its original limit.
// Ordinary local work can depend on another completed task. Follow the
// existing target references at authoring time to reject circular dependencies.
function validContextCompletion(s,t){
 const seen=new Set([t]);let next=t;
 while(own(next.context,'requiresCompletion')){
  const k=next.context.requiresCompletion,source=s.targets[k],c=source?.context;
  if(!id(k)||!c||seen.has(source)||source.location!==t.location||source.secret||c.sharedSurvey||c.sharedJustice||c.research||c.publicNotice||!only(source,['location','progress','context','physical','opportunity','affiliation']))return false;
  seen.add(source);next=source;
 }
 return true;
}
const sharedContextWork=t=>!!t.opportunity&&!own(t.context,'actorId')&&!!(t.context.requirements||t.context.reward||t.context.requiresCompletion||t.affiliation);
export function validateContext(s,t){
 const c=t.context;
 if(!only(c,['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts','riftSurvey','sharedSurvey','siteSurvey','sharedJustice','research','publicNotice','requirements','reward','requiresCompletion'])||(!((sharedContextWork(t)||c.sharedSurvey===true||c.sharedJustice===true||c.publicNotice===true||own(c,'research')||sharedCivicOrder(t))&&!own(c,'actorId'))&&(!id(c.actorId)||!own(s.actors,c.actorId)))||!text(c.description)||!uint(c.dc)||!c.dc||!uint(c.cost)||!uint(c.seconds)||!c.seconds||(finiteCivicConvoy(t)?!uint(c.uses)||c.uses>100:![0,1].includes(c.uses))||!list(c.requiresKnowledge,factId)||!list(c.successFacts,factId)||[...c.requiresKnowledge,...c.successFacts].some(k=>!own(s.world.facts,k))||c.minimumAttribute!==undefined&&!uint(c.minimumAttribute)||['profession','travel','social','healthCare','nativePractice','nativeChallenge','goods','organisation','political'].some(k=>own(t,k)))throw Error('invalid contextual attempt');
 if(own(t,'opportunity')&&(!only(t,['location','progress','context','physical','opportunity','affiliation'])||t.opportunity.intent!=='attempt'||!own(s.world.facts,t.opportunity.knowledge)||!c.requiresKnowledge.includes(t.opportunity.knowledge)||c.publicNotice||c.sharedJustice||c.research||c.riftSurvey||c.siteSurvey))throw Error('invalid contextual opportunity');
 if(own(c,'requiresCompletion')&&(!only(t,['location','progress','context','physical','opportunity','affiliation'])||c.publicNotice||c.sharedJustice||c.sharedSurvey||c.research||c.riftSurvey||c.siteSurvey||!validContextCompletion(s,t)))throw Error('invalid contextual dependency');
 if(own(c,'reward')){
  const x=c.reward;
  if(!t.opportunity||t.opportunity.uses>1||!only(x,['payer','coins'])||!id(x.payer)||own(s.actors,x.payer)||!own(s.economy?.balances,x.payer)||!uint(x.coins)||!x.coins||t.affiliation&&t.affiliation.id!==x.payer||c.successFacts.some(k=>s.world.facts[k].discovery!=='resolved'||c.requiresKnowledge.includes(k)))throw Error('invalid contextual reward');
 }
 if(t.opportunity&&t.affiliation&&t.opportunity.uses>1)throw Error('invalid contextual institutional contribution');
 // Ordinary contextual work may require real equipment, consumables and
 // existing professional credentials. Shared work requires a finite offer.
 if(own(c,'requirements')){
  const x=c.requirements,stockMap=m=>rec(m)&&Object.keys(m).length<=16&&Object.entries(m).every(([k,n])=>own(s.goods?.items,k)&&Number.isSafeInteger(n)&&n>0&&!s.goods.items[k].creationRecord);
  if(!only(x,['tools','supplies','credential'])||!stockMap(x.tools)||!stockMap(x.supplies)||!Object.keys(x.tools).length&&!Object.keys(x.supplies).length&&!own(x,'credential')||!only(t,['location','progress','context','physical','opportunity','affiliation'])||c.publicNotice||c.sharedJustice||c.research||c.siteSurvey||c.riftSurvey||!own(c,'actorId')&&!t.opportunity||c.successFacts.some(k=>s.world.facts[k].discovery!=='resolved'||c.requiresKnowledge.includes(k)))throw Error('invalid contextual requirements');
  if(own(x,'credential'))validateCredential(s,x.credential);
 }
 if(own(c,'publicNotice')&&(c.publicNotice!==true||!only(t,['location','progress','context'])||!only(c,['publicNotice','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'])||c.dc!==1||c.cost!==0||c.uses!==1||c.requiresKnowledge.length||!c.successFacts.length||c.successFacts.some(k=>s.world.facts[k].discovery!=='narrative'||s.world.facts[k].kind!=='fact')))throw Error('invalid public notice');
 if(own(c,'research')){
  const x=c.research,stockMap=m=>rec(m)&&Object.keys(m).length<=16&&Object.entries(m).every(([k,n])=>own(s.goods?.items,k)&&Number.isSafeInteger(n)&&n>0);
  // Research can require one ordinary personal native application. The
  // native owner still checks mastery, materials/charge and paid output;
  // the research owner retains samples, tools and private discoveries.
  const nativeKeys=['arcaneUse','martialUse','runicUse','soulAccess','dimensionalUse','transmutationUse','mysticismUse','godhoodUse','covenantUse'],native=nativeKeys.filter(k=>own(t,k));
  const personal=native.length===1&&own(c,'actorId')&&(
   native[0]==='arcaneUse'?only(t.arcaneUse,['spell','application'])&&!s.arcaneSpells?.[t.arcaneUse.spell]?.sustained:
   native[0]==='martialUse'?only(t.martialUse,['law','technique','application']):
   native[0]==='runicUse'?only(t.runicUse,['site','application'])&&!s.runicSites?.[t.runicUse.site]?.host:
   native[0]==='soulAccess'?only(t.soulAccess,['law','minimum','su','focus']):
   native[0]==='dimensionalUse'?only(t.dimensionalUse,['law','application','anchor','routing'])&&['weave','fold'].includes(t.dimensionalUse.application):
   native[0]==='transmutationUse'?only(t.transmutationUse,['law','application','coupling'])&&t.transmutationUse.application==='cellular':
   native[0]==='mysticismUse'?only(t.mysticismUse,['law','site','mode','focus'])&&t.mysticismUse.mode==='manifestation':
   native[0]==='covenantUse'?only(t.covenantUse,['law','pact','mode','method','focus'])&&t.covenantUse.mode==='cooperative':
   only(t.godhoodUse,['law','domain','mode','shaping'])&&t.godhoodUse.mode==='anchor'
  );
  if(!only(x,['tools','samples','language'])||x.language!==undefined&&!validLanguageRequirement(s,x.language)||!stockMap(x.tools)||!stockMap(x.samples)||c.uses!==1||!c.successFacts.length||!c.requiresKnowledge.length||c.successFacts.some(k=>s.world.facts[k].discovery!=='resolved'||c.requiresKnowledge.includes(k))||own(c,'sharedSurvey')||own(c,'sharedJustice')||own(c,'siteSurvey')||own(c,'riftSurvey')||!only(t,['location','progress','context','physical',...(personal?native:[])]))throw Error('invalid contextual research');
 }
 if(own(c,'sharedJustice')&&(c.sharedJustice!==true||own(c,'actorId')||c.uses!==1||c.successFacts.length||!only(t,['location','progress','context'])||own(c,'sharedSurvey')||own(c,'siteSurvey')||own(c,'riftSurvey')||!Object.entries(s.justiceActions??{}).some(([k,p])=>s.targets[k]===t&&sharedJusticeKinds.includes(p.kind)&&!own(p,'offense'))))throw Error('invalid shared justice procedure');
 // A shared observation can concern an ordinary local mystery, not only a
 // formally mapped region or a spatial aperture. The GM establishes the
 // facts first; only a successful, personally funded survey discloses them.
 if(own(c,'sharedSurvey')&&(c.sharedSurvey!==true||own(c,'actorId')||c.uses!==1||own(c,'riftSurvey')&&own(c,'siteSurvey')||!only(t,['location','progress','context','physical','opportunity'])||!c.successFacts.length||!own(c,'riftSurvey')&&!own(c,'siteSurvey')&&c.successFacts.some(k=>s.world.facts[k].discovery!=='resolved'||c.requiresKnowledge.includes(k))))throw Error('invalid shared survey');
 if(own(c,'siteSurvey')){const region=s.worldScopes?.[c.siteSurvey];if(c.sharedSurvey!==true||region?.kind!=='region'||!region.locations.includes(t.location)||!c.successFacts.includes(region.fact))throw Error('invalid site survey');}
 // A survey must be tied to an actual directed aperture at its origin and
 // reveal its resolved-only fact, rather than handing out native proof.
 if(own(c,'riftSurvey')){const r=s.dimensionalRifts?.[c.riftSurvey];if(!id(c.riftSurvey)||!r||s.dimensionalAnchors?.[r.from]?.location!==t.location||!c.successFacts.includes(r.fact)||s.world.facts[r.fact]?.discovery!=='resolved')throw Error('invalid rift survey');}
}
export function prepareContext(a,t,q,s){
 const c=t.context;if(!c||(c.research?own(c,'actorId')&&c.actorId!==q.actorId:c.sharedSurvey!==true&&c.sharedJustice!==true&&c.publicNotice!==true&&!sharedContextWork(t)&&!sharedCivicOrder(t)&&c.actorId!==q.actorId))return {reason:'unsupported'};
 if(c.publicNotice===true&&c.successFacts.every(k=>a.knowledge.includes(k)))return {reason:'already-known'};
 if(c.sharedSurvey===true&&c.successFacts.every(k=>a.knowledge.includes(k)))return {reason:'already-surveyed'};
 if(c.research&&c.successFacts.every(k=>a.knowledge.includes(k)))return {reason:'already-researched'};
 if(!c.uses)return {reason:'attempt-exhausted'};
 if(c.riftSurvey!==undefined&&!canCrossRift(s.dimensionalRifts[c.riftSurvey],s.time,c.seconds))return {reason:'rift-unavailable'};
 if(c.requiresKnowledge.some(k=>!a.knowledge.includes(k))||a.attribute<(c.minimumAttribute??0))return {reason:'capability'};
 if(c.requiresCompletion&&s.targets[c.requiresCompletion].progress<1)return {reason:'contextual-prerequisite'};
 const feat=skillFeat(s,t);
 if(feat&&!skillReady(s,feat[1]))return {reason:'skill-mastery'};
 const reward=c.reward;
 if(reward){const balances=s.economy?.balances;if(!own(balances,q.actorId)||balances[reward.payer]<reward.coins)return {reason:'funds'};if(balances[q.actorId]>Number.MAX_SAFE_INTEGER-reward.coins)return {reason:'overflow'};}
 const requirements=c.requirements;
 if(requirements?.credential&&!hasCredential(a,requirements.credential))return {reason:'professional-capability'};
 if(requirements){const stock=s.goods?.stocks[q.actorId]??{};for(const k of new Set([...Object.keys(requirements.tools),...Object.keys(requirements.supplies)]))if((stock[k]??0)-(requirements.supplies[k]??0)<(requirements.tools[k]??0))return {reason:'contextual-materials'};}
 const x=c.research;
 if(x&&!languageReady(a,x.language))return {reason:'language-comprehension'};
 if(x){const stock=s.goods?.stocks[q.actorId]??{};for(const k of new Set([...Object.keys(x.tools),...Object.keys(x.samples)]))if((stock[k]??0)-(x.samples[k]??0)<(x.tools[k]??0))return {reason:'research-materials'};}
 return {action:{cost:c.cost,seconds:c.seconds,dc:c.dc},successFacts:c.successFacts,...(x?{samples:Object.fromEntries(Object.entries(x.samples).map(([k,n])=>[k,-n]))}:{}),...(requirements?{supplies:Object.fromEntries(Object.entries(requirements.supplies).map(([k,n])=>[k,-n]))}:{}),...(reward?{reward}:{})};
}
export function applyContext(s,q,plan,success){
 if(!sharedContextWork(s.targets[q.targetId])&&!s.targets[q.targetId].context.research&&s.targets[q.targetId].context.sharedSurvey!==true&&s.targets[q.targetId].context.sharedJustice!==true&&s.targets[q.targetId].context.publicNotice!==true&&!(s.targets[q.targetId].warfare&&s.targets[q.targetId].militaryRoutine===true)&&s.targets[q.targetId].combat?.repeatable!==true&&!repeatableBeastManifestation(s.targets[q.targetId],s)&&!repeatableGuardian(s,s.targets[q.targetId])&&s.targets[q.targetId].martialTrial?.training!==true&&s.targets[q.targetId].wildlifeInstinct?.kind!=='feed'&&(!s.targets[q.targetId].biologicalEvolution||success))s.targets[q.targetId].context.uses--;
 const source=s.targets[q.targetId].covenantUse?.source;
 if(source){const original=s.targets[source];if(!original?.context.uses)throw Error('cooperative source exhausted');original.context.uses--;if(success)original.progress++;}
 const a=s.actors[q.actorId],learned=success?plan.successFacts.filter(k=>!a.knowledge.includes(k)):[];
 a.knowledge.push(...learned);
 const samples=plan.samples&&Object.keys(plan.samples).length?applyRecipeBatch(s,q.actorId,{success:plan.samples,failure:plan.samples},success):null;
 const supplies=plan.supplies&&Object.keys(plan.supplies).length?applyRecipeBatch(s,q.actorId,{success:plan.supplies,failure:plan.supplies},success):null;
 const reward=success&&plan.reward?{...plan.reward}:null;
 if(reward){s.economy.balances[reward.payer]-=reward.coins;s.economy.balances[q.actorId]+=reward.coins;}
 const feat=skillFeat(s,s.targets[q.targetId]);
 let skillAttainment;
 if(success&&feat){
  const [fact,x]=feat;
  const witnesses=(x.witnesses??[]).filter(id=>{const b=s.actors[id];return b.location===a.location&&b.living.health.hp>0&&!deceased(s,id);});
  for(const id of witnesses)if(!s.actors[id].knowledge.includes(fact))s.actors[id].knowledge.push(fact);
  skillAttainment={fact,actor:q.actorId,target:q.targetId,witnesses};
 }
 return {learned,...(samples?{samples}:{}),...(supplies?{supplies}:{}),...(reward?{reward}:{}),...(skillAttainment?{skillAttainment}:{}),...(success&&s.targets[q.targetId].context.sharedSurvey===true?{survey:{actor:q.actorId,target:q.targetId}}:{})};
}
// Local known methods only: outcome facts remain private until resolved.
export function researchOptions(s,actorId){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).filter(([,t])=>t.context?.research&&t.location===a.location&&(!own(t.context,'actorId')||t.context.actorId===actorId)&&t.context.requiresKnowledge.every(k=>a.knowledge.includes(k))&&t.context.successFacts.some(k=>!a.knowledge.includes(k))).map(([targetId,t])=>{const c=t.context;return {targetId,intent:'attempt',description:c.description,seconds:c.seconds,cost:c.cost,tools:{...c.research.tools},samples:{...c.research.samples},...(c.research.language?{language:structuredClone(c.research.language),languageReady:languageReady(a,c.research.language)}:{})};});
}
