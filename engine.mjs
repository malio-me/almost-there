import {releaseExpiredProjects} from './economic-funding.mjs';
import {validCultivationAid,prepareCultivationAid,applyCultivationAid,cultivationAidCandidates} from './cultivation-aids.mjs';
import {historicalRunic,interruptedRunicUse,interruptedRunicPreparation} from './runic.mjs';
import {historicalDimensional,developHistoricalSpatialMark,developEstablishedDimensional} from './dimensional.mjs';
import {historicalRift,historicalSpatialAuthority} from './dimensional-advanced.mjs';
import {historicalGenesis,developEstablishedGenesis} from './transmutation.mjs';
import {developHistoricalGenesisForm} from './transmutation-advanced.mjs';
import {genesisMethodProven} from './transmutation-apex.mjs';
import {historicalCovenant,prepareHistoricalCovenant} from './covenant.mjs';
import {historicalMysticism,developHistoricalMysticism} from './mysticism.mjs';
import {historicalGodhood,developEstablishedGodhood} from './godhood.mjs';
import {developHistoricalEdict} from './godhood-advanced.mjs';
import {divineMethodProven} from './godhood-apex.mjs';
import {historicalMC01,mcCompletionCandidates,mcRealm} from './martial-mc01.mjs';
import {historicalArcane,developHistoricalArcane,matureHistoricalArcane,developHistoricalArcaneExpression} from './arcane.mjs';
import {historicalSoul,soulMethodProven,developHistoricalSoul,developHistoricalSoulVessel} from './soul.mjs';
import {developHistoricalChorus} from './soul-manifestation.mjs';
import {chorusEchoRecipients} from './soul-manifestation.mjs';
import {recordInstitutionalContract,contractContributionAllowed} from './institutional-contracts.mjs';
import {freightGoals} from './institutional-freight.mjs';
import {covenantMethodProven,naturalProjection} from './covenant-middle.mjs';
import {protectCovenantExposure,prepareCovenantPassage,consumeCovenantPassage} from './covenant-apex.mjs';
import {prepareCreationArcane,prepareCreationRunic,prepareCreationPrecision,validConvergence,nativeCreationReady,contributorDesign,covenantCalibrationTarget} from './creation-convergence.mjs';
import {localNaturalRoutes,prepareManifestedTravel,applyJourney,journeyOptions,journeyProvisionGoals} from './travel-law.mjs';
import {consumeSacredTraversal,sacredRadiance} from './mysticism-middle.mjs';
import {canCrossRift} from './rift-window.mjs';
import {tempoProfile} from './combat-timing.mjs';
import {validInvestment} from './combat-investment.mjs';
import {validateInstincts,prepareInstinct,applyInstinct,instinctView,wildlifeDefenceOpponents} from './wildlife-instincts.mjs';
import {validateCreatureTerritories,prepareCreatureTerritory,applyCreatureTerritory,creatureTerritoryView} from './creature-territory.mjs';
import {fieldGuideView} from './wildlife-field-guide.mjs';
import {beastTalent} from './beast-heritage.mjs';
import {validateEvolution,prepareEvolution,applyEvolution,evolutionView,applyEvolvedAbility,evolvedProtection,naturalEncounterAttacks} from './biological-evolution.mjs';
import {racialProtection,validateMortalSpecies,racialAdultYears} from './species.mjs';
import {validateAcademicAssessments,assessmentView} from './academy-assessments.mjs';
import {validateCircleContests,prepareCirclePrize,applyCirclePrize,recordCircleFinish,circleContestView} from './academy-circle-contests.mjs';
import {circleView} from './academy-circles.mjs';
import {validateSponsoredTraining,prepareSponsoredTraining,sponsoredTrainingUntil,validateSponsorships,prepareSponsorship,applySponsorship,sponsorshipView} from './academy-sponsorship.mjs';
import {validateArenaMatches,prepareArena,applyArena,arenaView} from './academy-arena.mjs';
import {publishedRegisters} from './starting-world-registers.mjs';
import {applyArchitectureTrauma,architectureWoundView,nativeWound} from './native-trauma.mjs';
import {strategicAdjustment} from './military-strategy.mjs';
import {applyBattlefield,unmakeMilitaryResidents} from './military-native.mjs';
import {advanceMilitary} from './military-logistics.mjs';
import {validateWarfare,prepareWarfare,applyWarfare,settleMilitaryTruces,warfareView} from './warfare.mjs';
import {civicOptions,civilianView,civilianPressureAt,unmakeCivilianResidents,civicJusticeImpact} from './civilian-economy.mjs';
import {applyIntrinsicDurability,intrinsicDurability,embodiedCapability} from './native-durability.mjs';
import {nativeEvasion} from './native-combat-delivery.mjs';
import {spiritualConcealment} from './combat-team.mjs';
import {inheritanceTrainingView,personalGiftCandidates,personalEvolutionCandidates} from './inheritance-training.mjs';
import {combatCatalogue,combatExpenditure} from './combat-options.mjs';
import {recoveryCatalogue,recoveryDefinition,recoveryUrgency,observedCombatApplication,fundingCeiling,isCombatFundingFailure} from './combat-endurance.mjs';
import {prepareInvestment} from './combat-investment.mjs';
import {manifestationResistance,validateCombat,prepareCombat,applyCombatGuard,incomingCombat,combatView,applyReposition,applySustainedReinforcement,activeControl,activeSurrender,surrenderOffers,controlProfile,applyControl,reconcileControl,applyMartialTerrain,activeCombatGuard,displacementPath} from './combat.mjs';
import {counterAbsorption} from './combat-defense.mjs';
import {commitTempo,activeRecovery} from './combat-timing.mjs';
import {applyGroup,clearGroupMovement,withdrawalSupport,interceptionSupport,expeditionCoverTargets} from './combat-team.mjs';
import {observeDeparture,observePursuitArrival,applyTracking} from './combat-pursuit.mjs';
import {observeCombat,observePartyDeparture} from './npc-agency.mjs';
import {prepareMountedTravel,prepareBondedRelocation,partyAgreements} from './adventurer-contracts.mjs';
import {firmamentTrainingOptions,godhoodIntent,validateGodhood,prepareGodhood,applyGodhood,godhoodView} from './godhood.mjs';
import {retainCovenantSpirit,disembodiedCovenantAction} from './covenant-infrastructure.mjs';
import {mysticismIntent,validateMysticism,prepareMysticism,applyMysticism,mysticismView} from './mysticism.mjs';
import {protectSacredExposure,protectVotiveContact} from './mysticism-apex.mjs';
import {protectDivineManifestation} from './godhood-middle.mjs';
import {covenantIntent,validateCovenant,prepareCovenant,applyCovenant,covenantView} from './covenant.mjs';
import {prepareBiologicalProtection,applyBiologicalProtection} from './transmutation-middle.mjs';
import {replaceInjuredOrgan} from './transmutation-advanced.mjs';
import {transmutationIntent,validateTransmutation,prepareTransmutation,applyTransmutation,transmutationView,genesisRestorationOptions} from './transmutation.mjs';
import {prepareGateTravel,applyGateTravel,gateView} from './dimensional-infrastructure.mjs';
import {spatialTravelAllowed} from './dimensional-apex.mjs';
import {prepareDimensionalWard,applyDimensionalWard,historicalPocket,historicalNavigation,developHistoricalPocketForm} from './dimensional-middle.mjs';
import {dimensionalIntent,validateDimensional,prepareDimensional,spatialMarkDestination,applyDimensional,dimensionalView} from './dimensional.mjs';
import {prepareNativeSupport,supportReport} from './runic-cross-support.mjs';
import {applyGrandAccess} from './runic-grand.mjs';
import {prepareUtilityAccess,applyUtilityAccess} from './runic-infrastructure.mjs';
import {prepareRunicTrial,applyRunicTrial} from './runic-refinement.mjs';
import {machineryView} from './runic-machinery.mjs';
import {runicIntent,validateRunic,prepareRunic,applyRunic,prepareRunicUse,applyRunicUse,runicView,prepareRunicFormationAccess,advanceRunicMachinery,originalRunicPattern,personalPortableRunic,personalLatticeAccess,runicRoutineRelevant,runicEvolutionCandidates,portableChargeCandidates,portableMaintenanceCandidates,contextualRunicOrder,prepareMobileRunicTravel,mobileChargeForTravel} from './runic.mjs';
import {remoteArcaneAction} from './arcane-apex.mjs';
import {activeSustainedCircuits,projectionLimits,seedFormula} from './arcane-middle.mjs';
import {arcaneLayer,arcaneLayerOverwriter} from './arcane-world-layer.mjs';
import {applyManaBarrier} from './arcane-refinement.mjs';
import {refractDomainContact,deployedRelayPoints} from './arcane-advanced.mjs';
import {prepareArcaneExperiment,applyExperiment} from './arcane.mjs';
import {arcaneIntent,validateArcane,prepareArcane,applyArcane,prepareArcaneUse,applyArcaneUse,arcaneView,originalFormula,contextualCircleTransition} from './arcane.mjs';
import {expressionRetainedAction} from './soul-expressions.mjs';
import {cycleRenewalAllowed} from './soul-origin.mjs';
import {engraveDiscovery} from './soul-architecture.mjs';
import {retainSoul,disembodiedAction,remoteSoulAction} from './soul-apex.mjs';
import {spatialMethodProven} from './dimensional-apex.mjs';
import {applySpiritualWard,soulWardChannel} from './soul-refinement.mjs';
import {latticeBatchLimit} from './dimensional-refinement.mjs';
import {genesisBatchLimit} from './transmutation-refinement.mjs';
import {nexusBatchLimit} from './covenant-refinement.mjs';
import {prepareAppliedSoulInsight,applySoulInsight} from './soul.mjs';
import {soulIntent,validateSoul,prepareSoul,applySoul,prepareSoulAccess,applySoulAccess,soulAfter,soulView,contextualSoulTransformation,soulTransformationKinds} from './soul.mjs';
import {inheritanceView} from './inheritance.mjs';
import {heritageProtection} from './martial-heritage.mjs';
import {supremeProtection,supremeAfter,prepareSupremeUse} from './martial-supreme.mjs';
import {integrityProtection} from './martial-identity.mjs';
import {apexProtection} from './martial-apex.mjs';
import {bodyProtection} from './martial-embodiment.mjs';
import {prepareHighUse,shieldPhysical} from './martial-high.mjs';
import {prepareTechniqueUse,applyTechniqueUse,bladeApplication,bladeConceptAllows,bladeConceptReady,witnessBladeConcept,validBodyForm,bodyEvolutionReady,turnBodyForm,bladeConceptEffects,bladeConceptCost,validBladeForm,captureBladeForce,bladeDeployment,bladeExpressions,bladeOccupied} from './martial-depth.mjs';
import {prepareMartialConditioning,applyMartialFeat,prepareMartialTrial,applyMasteryTrial} from './martial.mjs';
import {martialCapacity,devourVital,martialIntent,validateMartial,prepareMartial,martialLinkedCandidates,applyMartial,martialView,prepareMartialAccess,initializeHistoricalMartialHealth,martialAttainedHealth} from './martial.mjs';
import {validateImmersion,calendarAllows,reflect,immersionView} from './immersion.mjs';
import {validateBackgrounds,backgroundView,extendNpcBackground} from './character-history.mjs';
import {seaSoulAction,completeSeaAscension} from './sea-of-souls.mjs';
import {registerPatronage,patronageIntent,validatePatronage,preparePatronage,applyPatronage,advancePatronage,awardPatronage,patronageView,patronageGoals,seaContinuityGoals,preparePatronageEffect,applyPatronageEffect} from './patronage.mjs';
import {divineIntents,validateDivinities,prepareAscension,applyAscension,divineView} from './divine-identity.mjs';
import {deceased,estateIntents,validateLifecycles,prepareEstate,applyEstate,recordDeath,lifecycleView,estateGoals} from './lifecycle.mjs';
import {validateFamilies,prepareKinship,familyView} from './families.mjs';
import {politicalIntents,validatePolitics,preparePolitics,applyPolitics,prepareTreatyAccess,politicsView,publishHouseVacancies,houseSuccessionGoals,recognitionGoals,recognitionPetitionReady,institutionalContractGoals} from './politics.mjs';
import {validateOrganisations,prepareOrganisation,applyOrganisation,prepareAffiliation,applyAffiliation,organisationView,institutionalOptions,organisationAdministration,validOrganisationInputs,organisationIntents,recruitmentGoals,institutionalDutyGoals} from './organisations.mjs';
import {advanceNaturalEcology,removeWildDeath,reconcileWildScope,finishWildUnmaking,scopeContains,annihilatedLocation,scopeTotals,collapseHabitat,reservedWildlife,realmAtlasView,riftAtlasView,damageHabitatCapacity,applyWildlifeRelocation} from './world-scope.mjs';
import {advanceRiftEmergence,localSurveyOptions,localPassageOptions,frontierOptions,advanceFrontierEncounters,frontierEncounters} from './rift-emergence.mjs';
import {expandSettlement,validateSettlements,settlementView} from './settlement-expansion.mjs';
import {populationInputs,validatePopulation,populationAdult} from './population.mjs';
import {validateEvents,prepareEvent,advanceEvents,eventView,localEventBoundary} from './world-events.mjs';
import {validateJustice,prepareJustice,applyJustice,justiceView,justiceOptions,activeJudicialCustody,recordCustodyDeparture,custodyRouteAllowed,judicialApprehension,judicialPursuitGoals} from './justice.mjs';
import {validateGoods,prepareGoods,applyGoods,goodsView} from './goods.mjs';
import {chooseNpcCreationMaterials,resolveCreationMaterials} from './material-creation.mjs';
import {reconcileEquipment,spendEquipmentWear,spendEquipmentActivation,equipmentView,contextualFitting} from './crafted-equipment.mjs';
import {reconcileRunicHosts,hostSound,artifactSpiritActive,reconcileArtifactSpirits,portableSpiritUse,mobileArtifact,runicCombatApplication} from './runic-host.mjs';
import {validInscriptionMaterials} from './runic-materials.mjs';
import {validateRegistry,gmAuthorized,applyRegistration,applyReveal,registryView,prepareContext,applyContext,researchOptions,skillRecognitionView,audienceReputationView} from './world-registry.mjs';
import {validateProfessions,prepareProfession,applyProfession,careerView,validateCredential,mentorships,prepareNativeMentorship,nativeTransmissionPriority} from './professions.mjs';
import {validateWorldTarget,targetLocation,opportunityIntent,opportunityAvailable,prepareTravel,routeToward,achieved,due,routineFits} from './world-routines.mjs';
import {constructServicePermission,validDialogue,dialogueView,contextualDialogue,validContextualCare,contextualConversations} from './dialogue.mjs';
import {validateAgencies,validateSocial,rankedGoals,goalScore,finishGoal,prepareInteraction,applyInteraction,completeSocialCommitment,developNpcDisposition} from './npc-agency.mjs';
import {reactiveNativeGoal,combatAwareness,tacticalAllowed,tacticalAdjustment,arcaneTacticalForm} from './npc-combat.mjs';
import {validateFieldItem,portableFieldAction,fieldItemView,craftedMedicine} from './field-items.mjs';
import {validatePhysical,validateCare,preparePhysical,applyPhysical,prepareCare,applyCare,preparePhysicalExertion,prepareEmbodiedFeat,growEndurance,growEmbodiedHealth,naturalRecovery} from './physical-health.mjs';
import {validateChallenge,prepareChallenge,applyChallenge} from './development-challenge.mjs';
import {validateNativeTarget,prepareNative,applyNative} from './native-development.mjs';
import {validateLiving,livingView} from './living-actor.mjs';
import { spawnSync } from 'node:child_process';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, renameSync, openSync, closeSync, unlinkSync, fsyncSync } from 'node:fs';
const validId = x => typeof x==='string' && /^[a-zA-Z0-9_-]{1,80}$/.test(x) && !['__proto__','constructor','prototype'].includes(x);
const record = x => x !== null && typeof x === "object" && !Array.isArray(x);
const uint = x => Number.isSafeInteger(x) && x>=0;
const actions = Object.freeze({practice:{cost:10,seconds:6,dc:12}});
// Ordinary waiting shares the clock and receipt owner. A bounded interval
// is a transport/interaction limit, not an in-world limit on free time.
export function waitDuration(q){
 if(q.intent!=='wait'||q.inputs!==undefined||typeof q.targetId!=='string')return null;
 const m=/^wait-(period-)?([1-9][0-9]{0,6})$/.exec(q.targetId);if(!m)return null;
 const seconds=Number(m[2]);return m[1]?(seconds>3600&&seconds<=30*86400?seconds:null):seconds<=3600?seconds:null;
}
// Explicit quiet calendar intervals use the same waiting action. Bound a
// coarse interval at disclosed local opportunities and existing personal
// deadlines; hidden facts are never exposed by this query. Passive world
// owners still receive the actual elapsed duration, not fictional actions.
function quietPeriod(s,a,seconds,{encounter=false}={}){
 const actor=s.actors[a],known=new Set(actor.knowledge),end=s.time+seconds;
 // A live surrender is a pending encounter decision, not quiet passage.
 // Do not assume a response or let a calendar action erase the opportunity.
 // Concurrent encounter settlement retains its own contact checks.
 if(!encounter&&(activeSurrender(s,a)||surrenderOffers(s,a).length))return {reason:'period-not-quiet'};
 let boundary=Infinity;
 const consider=t=>{if(Number.isSafeInteger(t)&&t>s.time&&t<=end)boundary=Math.min(boundary,t);};
 // A known sentence ends at its own actual clock boundary.
 consider(activeJudicialCustody(s,a)?.until);
 for(const t of Object.values(s.targets))if(t.location===actor.location&&!t.secret&&t.opportunity?.uses&&known.has(t.opportunity.knowledge)){consider(t.opportunity.opensAt);consider(t.opportunity.closesAt);}
 for(const e of eventView(s,a).worldEvents??[])if(e.location===actor.location&&e.status==='open')consider(e.closesAt);
 consider(localEventBoundary(s,a,end));
 for(const o of dialogueView(s,a).socialObligations??[])if(o.status==='outstanding')consider(o.due+1);
 const family=familyView(s,a);
 for(const b of family.personalBonds??[])if(b.status==='proposed')consider(b.until+1);
 // The family owner's disclosed dependency records determine which
 // maturations matter. Use the same racial adulthood and lifecycle clock.
 for(const d of family.familyDependents??[]){const l=s.lifecycles[d.child],age=BigInt(racialAdultYears(s.actors[d.child].living,s))*31536000n+BigInt(l.registeredAt)-BigInt(l.ageSeconds);if(age<=BigInt(Number.MAX_SAFE_INTEGER))consider(Number(age));}
 for(const m of mentorships(s,a))if(m.status==='active')consider(m.until);
 // A disclosed machine cycle is a material local operational deadline;
 // do not jump past a player's own managed production/maintenance cycle.
 for(const m of machineryView(s,a).runicMachinery??[])if(m.location===actor.location){if(m.nextAt<=s.time)return {reason:'period-not-quiet'};consider(m.nextAt);}
 const petition=s.mysticismRequests?.[a];if(['pending','approved'].includes(petition?.status))consider(petition.until);
 // A registered, still-pending assault is not an uneventful interval.
 // Do not disclose the hidden attacker or assume their attack succeeds.
 const until=Math.min(end,boundary);
 if(!encounter)for(const [id,n] of Object.entries(s.actors))if(n.agency&&n.living?.health.hp&&n.location===actor.location&&populationAdult(s,id)){
  if(n.agency.combatTactics&&combatAwareness(s,id).threats.has(a))return {reason:'period-not-quiet'};
  if((n.agency.routine?.nextAt??s.time)>until)continue;
  for(const g of n.agency.goals){const t=s.targets[g.targetId],c=t?.combat;if(g.done||(g.nextAt??s.time)>until||t?.location!==actor.location||!c)continue;
   if(c.opponent===a||c.opponents?.includes(a))return {reason:'period-not-quiet'};
  }
 }
 return {seconds:until-s.time,boundary:Number.isFinite(boundary)};
}
// Explicit consolidated sessions use the original native preparation's
// gain, resource cost and cap. Only pure certain linear study is eligible.
// This is one coarse calendar action, not a claim of per-session NPC turns.
export function validSustained(q){
 return ['cultivate-martial','cultivate-arcane','cultivate-soul','cultivate-runic','cultivate-dimensional','cultivate-transmutation','cultivate-covenant','cultivate-mysticism','cultivate-godhood'].includes(q.intent)&&record(q.inputs)&&Object.keys(q.inputs).length===1&&Number.isSafeInteger(q.inputs.sustainedSessions)&&q.inputs.sustainedSessions>=2;
}
function sustainPrepared(s,q,p,completeBy,allowReaction){
 const key=q.intent.slice(10),native=p[key],requested=q.inputs.sustainedSessions,a=s.actors[q.actorId];
 const gainField=native?.sustainedGainField??(['transmutation','covenant'].includes(key)?'studyGain':'gain'),unitGain=native?.[gainField];
 if(completeBy===undefined||!allowReaction)return {reason:'sustained-budget'};
 // An academy study may aggregate only a nonnegative standing award, never
 // institutional objectives, finite opportunities or borrowed effects.
 const affiliation=p.affiliation,academy=affiliation&&s.organisations?.[affiliation.id]?.academy&&!affiliation.objective&&(affiliation.standing??0)>=0;
 const sponsorUntil=sponsoredTrainingUntil(s,q.actorId,p.t),sponsored=academy&&Number.isSafeInteger(sponsorUntil);
 const aid=p.cultivationAid;
 // Stable ordinary preparations may repeat using real inventory. A
 // changing facility, household privilege, lesson, or special absorption
 // retains its individual resolution; no discount or proof is repeated.
 const repeatableAid=aid&&!aid.mode&&!aid.intensive&&!aid.protection&&!aid.wear&&aid.owner===q.actorId&&['material','medicine','treasure'].includes(aid.kind)&&!p.t.cultivationAid?.lesson;
 if(p.trainingMentorship||aid&&!repeatableAid||!p.certain||!native?.sustainedRemaining||!Number.isSafeInteger(unitGain)||unitGain<=0||!Object.keys(p.t).every(k=>['location','progress',key].includes(k)||k==='affiliation'&&academy||k==='sponsorshipAccess'&&sponsored||k==='cultivationAid'&&repeatableAid)||p.exertion.cost&&!p.exertion.repeatablePractice||activeRecovery(s,q.actorId))return {reason:'sustained-not-safe'};
 // Use the same quiet-period boundaries and hostility checks as waiting.
 const unit=p.action.seconds,limit=Math.min(30*86400,completeBy-s.time,Number.MAX_SAFE_INTEGER-s.time),mana=p.action.cost,stamina=p.exertion.cost;
 // Each native owner supplies the ordinary prepared expenditure. Only
 // pure study with unchanged secondary strain/consumption is eligible.
 const costs={martial:['vital-force','vital',native.p.vitalCost],soul:['soul-units','su',native.p.su],dimensional:['spatial-resonance','sru',native.sru],transmutation:['genesis-charge','gcu',native.gcu],covenant:['covenant-resonance','cru',native.cru],godhood:['divine-essence','deu',native.deu]};
 const nativeCost=costs[key],cost=nativeCost?.[2]??0;
 const reserve=nativeCost?s[trainingOwners[key]][q.actorId][nativeCost[1]]:0;
 // Only the explicitly prepared native replenishment actions may accumulate
 // secondary strain or metabolic expenditure. No arbitrary action can use
 // these exceptions: the native planner supplies the bound on this state.
 const secondary=key==='transmutation'&&['generate-charge','regulate'].includes(native.p.kind)||key==='covenant'&&native.p.kind==='resonate';
 const extraBounds=[];
 if(repeatableAid&&aid.amount){
  const available=(s.goods?.stocks[aid.owner]?.[aid.item]??0)-(a.agency?.livelihood?.stock?.[aid.item]??0);
  extraBounds.push(['cultivation-material',Math.floor(available/aid.amount)]);
 }
 if(secondary){
  const m=s[trainingOwners[key]][q.actorId],l=s[key+'Laws'][m.law];
  if(native.strain)extraBounds.push([key==='transmutation'?'regulatory-strain':'covenant-strain',Math.floor(((key==='transmutation'?l.strain:l.maxStrain)-m.strain)/native.strain)]);
  if(native.metabolic)extraBounds.push(['metabolic-reserve',Math.floor(m.metabolic/native.metabolic)]);
 }
 if(!Number.isSafeInteger(cost)||cost<0||(!secondary&&(native.strain||native.metabolic))||native.consume?.length||native.consume?.amount||native.charge)return {reason:'sustained-not-safe'};
 const bounds=[['requested',requested],[native.sustainedStop??'benchmark-ready',Math.ceil(native.sustainedRemaining/unitGain)],...extraBounds,['resource',mana?Math.floor(a.mana/mana):Number.MAX_SAFE_INTEGER],...(cost?[[nativeCost[0],Math.floor(reserve/cost)]]:[]),...(stamina?[['stamina',Math.floor(a.living.health.stamina/stamina)]]:[]),...(sponsored?[['sponsorship-end',Math.floor((sponsorUntil-s.time)/unit)]]:[]),['time-limit',Math.floor(limit/unit)],['overflow',Number.MAX_SAFE_INTEGER-p.t.progress]];
 let sessions=Math.min(...bounds.map(x=>x[1]));if(sessions<1)return {reason:bounds.find(x=>x[1]===sessions)[0]};
 const period=quietPeriod(s,q.actorId,sessions*unit);if(period.reason)return period;
 const beforeBoundary=Math.floor(period.seconds/unit);if(beforeBoundary<1)return {reason:'period-boundary'};
 sessions=Math.min(sessions,beforeBoundary);
 const stop=period.boundary?'period-boundary':bounds.find(x=>x[1]===sessions)?.[0]??'time-limit';
 const gross=BigInt(sessions)*BigInt(unitGain),remaining=BigInt(native.sustainedRemaining),gain=Number(gross>remaining?remaining:gross);
 const action={...p.action,seconds:unit*sessions,cost:mana*sessions,sustained:{requested,sessions,stop}};
 const paid=key==='martial'?{p:{...native.p,vitalCost:cost*sessions}}:key==='soul'?{p:{...native.p,su:cost*sessions}}:nativeCost?{[nativeCost[1]]:cost*sessions}:{};
 return {...p,action,...(repeatableAid?{cultivationAid:{...aid,...(aid.amount?{amount:aid.amount*sessions}:{}),sessions}}:{}),exertion:{...p.exertion,cost:stamina*sessions,mana:action.cost},...(academy?{affiliation:{...affiliation,standing:Math.min(200,(affiliation.standing??0)*sessions)}}:{}),[key]:{...native,[gainField]:gain,...paid,...(secondary?{strain:(native.strain??0)*sessions,...(key==='transmutation'?{metabolic:(native.metabolic??0)*sessions}:{})}:{})}};
}
export function validate(s) {
 if(!s || s.schema!==2 || s.rulesVersion!=='b02b' || !validId(s.campaignId) || !uint(s.revision) || !uint(s.time) || !uint(s.rng) || s.rng>4294967295 || !record(s.actors) || !record(s.targets) || !record(s.history)) throw Error('invalid save');
 if(Object.hasOwn(s,'embodiedAscension')&&s.embodiedAscension!==true)throw Error('invalid embodied rule');
 for(const [id,a] of Object.entries(s.actors)) if(!record(a)||!validId(id)||!validId(a.controller)||!validId(a.location)||!uint(a.mana)||!uint(a.attribute)||!uint(a.proficiency)||!Array.isArray(a.knowledge)||!a.knowledge.every(x=>typeof x==='string')) throw Error('invalid actor');
 validateMortalSpecies(s);
 for(const a of Object.values(s.actors)) if(Object.hasOwn(a,"living")){validateLiving(a.living,s);if(a.living.evidence?.some(e=>e.revision>s.revision))throw Error('future developmental evidence');}
 for(const [id,t] of Object.entries(s.targets)) if(!record(t)||!validId(id)||!validId(t.location)||!uint(t.progress)) throw Error('invalid target');
 for(const t of Object.values(s.targets)){if(Object.hasOwn(t,"nativePractice"))validateNativeTarget(t);if(Object.hasOwn(t,"nativeChallenge"))validateChallenge(t);if(Object.hasOwn(t,"physical"))validatePhysical(t);if(Object.hasOwn(t,"healthCare"))validateCare(t,s);validateWorldTarget(t,s);validateFieldItem(s,t);if(t.cultivationAid!==undefined&&!validCultivationAid(s,t))throw Error('invalid cultivation aid');}
 validateProfessions(s);validateAcademicAssessments(s);validateGoods(s);validateJustice(s);validateEvents(s);validateOrganisations(s);validatePolitics(s);validateFamilies(s);validateLifecycles(s);validatePopulation(s);validateEvolution(s);validateCreatureTerritories(s);validateInstincts(s);validateSettlements(s);validateDivinities(s);validateBackgrounds(s);validateImmersion(s);validateMartial(s);validateSoul(s);validateArcane(s);validateRunic(s);validateDimensional(s);validateTransmutation(s);validateCovenant(s);validateMysticism(s);validateGodhood(s);validatePatronage(s);validateCombat(s);validateArenaMatches(s);validateSponsorships(s);validateSponsoredTraining(s);validateCircleContests(s);validateWarfare(s);
 for(const t of Object.values(s.targets))if(t.healthCare&&Object.hasOwn(t.healthCare,'credential')){if(t.healthCare.kind!=='treat')throw Error('invalid credential requirement');validateCredential(s,t.healthCare.credential);}
 validateAgencies(s);
 for(const t of Object.values(s.targets))if(Object.hasOwn(t,"social"))validateSocial(s,t);
 validateRegistry(s);
 for(const [id,h] of Object.entries(s.history)) if(!record(h)||!validId(id)||typeof h.fingerprint!=='string'||! /^[a-f0-9]{64}$/.test(h.fingerprint)||!h.result||h.result.status!=='committed'||!uint(h.result.revision)||h.result.revision>s.revision) throw Error('invalid history');
 for(const h of Object.values(s.history)){const r=h.result,p=r.gameplaySpan;if(p!==undefined&&(!record(p)||Object.keys(p).length!==2||!uint(p.worldTurns)||p.worldTurns>5||!uint(p.endRevision)||p.endRevision<r.revision||p.endRevision>s.revision||r.gameplayActivity!==undefined))throw Error('invalid gameplay receipt span');}
}
const hash = x => createHash('sha256').update(JSON.stringify(x)).digest('hex');
export function fixture(id='disposable') {
 return {schema:2,rulesVersion:'b02b',campaignId:id,revision:0,time:0,rng:123456789,actors:{a:{controller:'player',location:'yard',mana:100,attribute:14,proficiency:2,knowledge:[]}},targets:{stone:{location:'yard',progress:0,secret:'hidden'}},history:{}};
}
// Current construction never starts on the historical stamina-only rule.
// The old fixture remains only for explicit low-level compatibility tests.
export function currentFixture(id='disposable'){return {...fixture(id),embodiedAscension:true};}
// The live boundary accepts only current native laws, even if a legacy law
// is registered but not yet used. Never upgrade an existing save in place.
const nativeLawRegistries=['martialLaws','arcaneLaws','soulLaws','runicLaws','dimensionalLaws','transmutationLaws','covenantLaws','mysticismLaws','divineFirmamentLaws'];
function retiredNativeLaw(definitions){
 return nativeLawRegistries.some(key=>Object.values(definitions?.[key]??{}).some(l=>l?.refinementLaw?.version!==1));
}
export function currentRulesReason(s){
 if(s?.embodiedAscension!==true)return 'legacy-embodiment';
 return retiredNativeLaw(s)?'legacy-native-law':null;
}
// Only conventional self-training may be made available contextually.
// A registered local training opportunity establishes a suitable place.
// Do not copy finite essence sources, named opponents, gifts, consent,
// secret techniques, or world-specific advancement proofs between places.
const conventionalTraining={
 martial:new Set(['condition','prove','assess','awaken-vital','circulate','reinforce','open-pathway','open-gate','open-linked-pathways','refine-pathway','prove-network','form-chamber','form-dantian','condense-vital','form-vital-core','advance-embodiment','advance-apex','express-gift','study-technique','prove-technique','restore-meridian','evolve-constitution','raise-personal-blades','refine-personal-blades','develop-personal-blades','mature-personal-blades']),
 soul:new Set([...soulTransformationKinds,'assess','meditate','stabilize','open-structure','study-perception','study-resonance','study-refinement','perceive','fortify','resonate','condense','core','palace','refine','lotus-renewal','devour-essence','parallel-contemplation','engrave-memory','prepare-supreme-origin','attune-resonance-ward','discharge-resonance','raise-soul-ward','lower-soul-ward','release-soul-chorus','manifest-soul-vessel','restore-soul-vessel','restore-soul-anchor','evolve-soul-constitution']),
 arcane:new Set(['ignite','assess','open-structure','study-principle','circulate','stabilize','weave-spell','practice-spell','prove-spell','advance-circle','refine-spell','integrate-circuit','attune-field','sustain-spell','raise-release','raise-domain','develop-application','mature-manifestation','raise-world','dismiss-world','dismiss-release','dismiss-domain','dismiss-sustained','trace-astral','bind-realm','forge-personal-law','unify-law','form-mana-barrier','dismiss-mana-barrier','renew-manifestation','develop-projection','guide-projection','coordinate-projection','temper-projection','restore-projection-outlet','develop-domain-screen','restore-release-outlet','resist-world-layer','lower-domain-screen','release-world-layer','transmit-circuit','study-constellation','read-formula','reclaim-field','recenter-origin','flow-study','attune-essence','restore-circuit','evolve-arcane-trait']),
 runic:new Set(['advance-order','charge-core','assess-runic','study-glyph','draft-pattern','practice-pattern','evolve-runic-trait','study-manual-glyph','interpret-codex','imprint-pattern','bridge-charge','renew-authority','raise-foundry','foundry-repair','foundry-inscribe','raise-personal-lattice','develop-personal-lattice','evolve-personal-lattice','develop-lattice-reserve']),
 dimensional:new Set(['awaken','assess','open-position','open-lattice-batch','study','recover','stabilize','attune-anchor','harmonize-resonance','raise-boundary','release-boundary','establish-sanctuary','release-sanctuary','assert-spatial-authority','release-spatial-authority','establish-dominion','align-lattice-pair','renew-spatial-authority','replenish-sanctuary','echo-attune','restore-lattice','evolve-dimensional-trait','manifest-spatial-mark','dismiss-spatial-mark','shape-pocket-aperture','dismiss-pocket-aperture','store-pocket','retrieve-pocket']),
 transmutation:new Set(['assess','open-position','open-genesis-batch','study','attune','integrate-systems','nourish','generate-charge','convert-vital','regulate','reconstruct-tissue','renew-tissue','activate-adaptation','activate-metamorphosis','grow-renewal-form','shape-living-nursery','discard-genesis-reserve','dismiss-personal-form','replace-organ','regrow-organ','use-personal-form','align-genesis-pair','restore-genesis-core','evolve-genesis-trait']),
 covenant:new Set(['perceive-spirit','receive-communion','attune-spirit','assess','open-position','open-nexus-batch','study','resonate','regulate','propose-renewal','accept-renewal','reject-renewal','seal-renewal','align-nexus-pair','evolve-covenant-trait']),
 mysticism:new Set(['petition','commune','consecrate','benediction','offer-intercession','assess','prepare-rite','study-liturgy','discern-sanctum','manifest','sanctify','establish-domain','incarnate','dismiss-manifestation','dismiss-incarnation','evolve-mysticism-trait']),
 godhood:new Set(['assess','draw-essence','refine-firmament','ignite-spark','open-position','open-constellation','open-firmament-batch','stabilize-circulation','petition-domain','anchor-existence','open-inherited-anatomy','discern-jurisdiction','manifest-authority','fortify-manifestation','dismiss-authority','withdraw-domain','evolve-divine-trait','manifest-personal-edict','invoke-personal-edict','restore-edict-rule','dismiss-personal-edict'])
};
const trainingOwners={martial:'martial',soul:'souls',arcane:'arcane',runic:'runic',dimensional:'dimensional',transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism',godhood:'divineFirmaments'};
const plainTraining=(t,key)=>!!t?.[key]&&Object.keys(t).every(k=>['location','progress',key].includes(k))&&conventionalTraining[key].has(t[key].kind);
const manualPractice={
 arcane:{definitions:'arcaneSpells',fact:'manual',kinds:['weave-spell','practice-spell','prove-spell'],prefix:'original-spell-'},
 martial:{definitions:'martialTechniques',fact:'knowledge',kinds:['study-technique','prove-technique'],prefix:'original-technique-'},
 runic:{definitions:'runicPatterns',fact:'manual',kinds:['draft-pattern','practice-pattern']}
};
// The original formula's existing manual entity records its actual author.
// Personal preparation is not conferred by learning a borrowed formula.
function personalArcaneFormula(s,a,subject){
 const m=s.arcane?.[a],p=s.arcaneSpells?.[subject];
 return typeof subject==='string'&&subject.startsWith('original-spell-')&&m?.spells[subject]?.proven===true&&p?.law===m.law&&s.actors[a].knowledge.includes(p.manual)&&s.world?.entities?.[subject]?.links.some(x=>x.kind==='actor'&&x.id===a);
}
function knownManualPractice(s,a,key,t){
 const rule=manualPractice[key],m=s[trainingOwners[key]]?.[a],p=t[key],d=s[rule?.definitions]?.[p?.subject];
 return !!(rule&&m&&p?.law===m.law&&rule.kinds.includes(p.kind)&&plainTraining(t,key)&&d?.law===m.law&&d[rule.fact]&&s.actors[a].knowledge.includes(d[rule.fact])&&(s.embodiedAscension===true||rule.prefix&&p.subject.startsWith(rule.prefix)));
}
// A disclosed, time-limited local lesson uses the same conventional
// training definition and exact opportunity owner. Do not remove its
// restrictions from the real target, or copy it between locations.
function scheduledNativeTraining(s,a,key,t){
 if(!t?.opportunity||!opportunityAvailable(s,s.actors[a],t)||!opportunityIntent(t,'cultivate-'+key))return false;
 const {opportunity,...practice}=t;
 if(manualPractice[key]?.kinds.includes(practice[key]?.kind))return knownManualPractice(s,a,key,practice);
 return plainTraining(practice,key);
}
// Institution-bound training is not portable self-study. The academy must
// be disclosed and the actor must have a real local membership; the ordinary
// action planner still owns the specific affiliation and capability checks.
// Finite Soul sources and location-bound apex trials are discoverable
// only as existing local registered actions, never copied to a new site.
const soulPresenceKinds=['project-soul','incarnate-soul','split-soul','raise-soul-domain'];
const soulApexTrialKinds=['integrate-identity','anchor-existence','prove-sovereignty','bind-world','trace-astral','unify-origin'];
const registeredSoulKinds=new Set(['gather-essence',...soulPresenceKinds,...soulApexTrialKinds,'mend-identity']);
function registeredSoulTraining(s,a,t){
 const p=t.soul,m=s.souls?.[a],actor=s.actors[a];
 return !!(m&&p?.law===m.law&&t.location===actor.location&&registeredSoulKinds.has(p.kind)&&Object.keys(t).every(k=>['location','progress','soul'].includes(k))&&(p.kind!=='trace-astral'||actor.knowledge.includes(p.subject)));
}
// Later rites are existing local opportunities, not portable self-study.
const sacredProgressKinds=new Set(['form-vessel','offer-miracle','perform-miracle','establish-domain','offer-restoration','restore-injury','incarnate','link-sanctum','offer-concord']);
const firmamentProgressKinds=new Set(['form-reservoir','deposit-domain','withdraw-domain','oppose-manifestation','petition-jurisdiction','form-network','deposit-network','withdraw-network','route-essence','found-kingdom','bind-continuity','deposit-continuity','restore-continuity','restore-essence-source','offer-accord','deliver-accord','integrate-sovereignty']);
const sacredProgressModes=new Set(['legate','sanctified','domain','mandate','incarnation','sovereign','sanctum','concord','theophany']);
const firmamentProgressModes=new Set(['domain','authority','manifestation','jurisdiction','personal-law']);
function registeredDivineTraining(s,a,key,t){
 const actor=s.actors[a],p=t[key],m=s[trainingOwners[key]]?.[a];
 if(!m||p?.law!==m.law||t.location!==actor.location||!Object.keys(t).every(k=>['location','progress',key].includes(k)))return false;
 if(key==='mysticism'){
  const site=s.mysticismSites?.[p.site];
  return sacredProgressKinds.has(p.kind)&&site?.patron===m.patron&&actor.knowledge.includes(site.fact);
 }
 const d=s.divineDomains?.[p.subject];
 return firmamentProgressKinds.has(p.kind)&&d?.location===actor.location&&actor.knowledge.includes(d.fact);
}
function registeredDivineProof(s,a,t,key){
 const actor=s.actors[a],p=t[key+'Use'],m=s[trainingOwners[key]]?.[a],d=key==='mysticism'?s.mysticismSites?.[p?.site]:p?.mode==='spark'?s.divineEssenceSources?.[p.source]:s.divineDomains?.[p?.domain];
 return !!(m&&p?.law===m.law&&d&&actor.knowledge.includes(d.fact)&&t.location===actor.location&&t.context?.actorId===a&&t.context.uses>0&&!t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k))&&Object.keys(t).every(k=>['location','progress','context',key+'Use'].includes(k))&&(p.personal?.owner===a&&(key==='mysticism'?!p.mode:p.mode==='spark')||(key==='mysticism'?sacredProgressModes:firmamentProgressModes).has(p.mode)));
}
const registeredRunicKinds=new Set(['draft-pattern','practice-pattern','inscribe','charge-core','advance-order','repair-artifact','calibrate-artifact']);
function registeredRunicTraining(s,a,t,targetId){
 const p=t.runic,m=s.runic?.[a];if(!p||!m||m.law!==p.law||!registeredRunicKinds.has(p.kind)||Object.keys(t).some(k=>!['location','progress','runic','affiliation'].includes(k)))return false;
 if(t.affiliation){const o=s.organisations?.[t.affiliation.id];if(!o?.academy||!o.members[a]||!s.actors[a].knowledge.includes('fact-'+t.affiliation.id))return false;}
 if(p.kind==='advance-order')return true;
 const site=['inscribe','charge-core','repair-artifact','calibrate-artifact'].includes(p.kind)?s.runicSites?.[p.subject]:null;
 const pattern=s.runicPatterns?.[site?.pattern??p.subject];
 // Do not advertise a concealed manual, a foreign workpiece, or an
 // unowned hosted/portable inscription. Local public fixed benches use
 // the original native preparation and material checks.
 if(!pattern||pattern.manual&&!s.actors[a].knowledge.includes(pattern.manual))return false;
 if(p.kind==='inscribe'&&(site?.portable||site?.host))return false;
 if(['charge-core','repair-artifact','calibrate-artifact'].includes(p.kind)&&s.runicArtifacts?.[p.subject]?.owner!==a&&!constructServicePermission(s,{actorId:a,targetId},t))return false;
 return true;
}
function institutionalTraining(s,a,t,key){
 const f=t.affiliation,o=s.organisations?.[f?.id],actor=s.actors[a];
 return !!o&&!!t[key]&&conventionalTraining[key].has(t[key].kind)&&Object.keys(t).every(k=>['location','progress',key,'affiliation','opportunity','sponsorshipAccess'].includes(k))&&!prepareSponsoredTraining(s,a,t,t[key].seconds)?.reason&&actor.location===t.location&&actor.knowledge.includes(o.entryFact??'fact-'+f.id)&&(!t.opportunity||opportunityAvailable(s,actor,t)&&opportunityIntent(t,'cultivate-'+key))&&!prepareAffiliation(s,t,a)?.reason;
}
// First native study is an explicit action, not a new rank or a background
// edit. The ordinary native registration owner assigns any missing aptitude
// exactly once, on the committed copy, with the same action RNG and proof law.
// Genesis perception is already an actor-bound ordinary contextual proof.
function genesisIntroduction(t,a){
 return t?.transmutationUse?.application==='perceive'&&t.context?.actorId===a&&
 Object.keys(t).every(k=>['location','progress','context','transmutationUse'].includes(k))&&
 Object.keys(t.transmutationUse).every(k=>['law','application'].includes(k));
}
// A response opportunity can be offered only by a spirit/patron already
// authored to consider that kind of response. No approval is made here.
// Reuse its actual goal priority, motive and native action, not a new policy.
function nativeResponseOpportunities(s,a,t,key){
 const p=t[key],peer=key==='covenant'?p.subject:s.mysticismSites?.[p.site]?.patron;
 const agency=s.actors[peer]?.agency;
 if(!agency)return;
 const targets={},goals=[];
 for(const g of agency.goals){
  const source=s.targets[g.targetId],x=source?.[key];
  if(!x||x.law!==p.law||x.subject===a||source.secret||source.opportunity)continue;
  if(key==='covenant'?(x.kind!=='offer-communion'||source.location!==t.location):(!['answer','decline'].includes(x.kind)||x.site!==p.site))continue;
  if(Object.values(s.targets).some(y=>y[key]?.kind===x.kind&&y[key]?.subject===a&&y[key]?.law===x.law&&(key==='covenant'?y[key]?.fact===x.fact&&y.location===source.location:y[key]?.site===x.site)))continue;
  const id='native-response-'+hash([peer,a,key,x.kind,x.site??x.fact,source.location]).slice(0,32);
  if(s.targets[id]||targets[id])continue;
  targets[id]={location:source.location,progress:0,[key]:{...x,subject:a}};
  goals.push({id,targetId:id,intent:g.intent,motive:g.motive,priority:g.priority,repeat:g.repeat,done:false,...(g.cooldown!==undefined?{cooldown:g.cooldown}:{}),...(g.requiresKnowledge!==undefined?{requiresKnowledge:g.requiresKnowledge}:{})});
 }
 if(goals.length){applyRegistration(s,{targets});agency.goals.push(...goals);}
}
function nativeStudyEnrollment(s,a,t,key){
 const genesis=key==='transmutation'&&genesisIntroduction(t,a),p=genesis?t.transmutationUse:t?.[key];
 if(!p||s[trainingOwners[key]]?.[a]||p.law!=='foundation-'+key)return null;
 const actor=s.actors[a];
 if(actor?.living?.origin!=='mortal'||!actor.living.health.hp||!populationAdult(s,a)||actor.location!==t.location)return null;
 const institutional=institutionalTraining(s,a,t,key),academic=institutional&&!!s.organisations[t.affiliation.id].academy;
 if(key==='arcane'||key==='runic'){
  if(!institutional)return null;
  if(academic){
   const o=s.organisations[t.affiliation.id],c=actor.career?.scholarship;
   if(o.members[a].standing<3||!c?.skills.includes('research')||(c.mastery?.research??10)<20)return null;
  }
  if(key==='arcane'?p.kind!=='ignite':p.kind!=='study-glyph'||s.runicLaws?.[p.law]?.glyphs[p.subject]?.minimum!==0)return null;
 }else{
  // A known institutional curriculum and ordinary local introductions use
  // the same first proof. Neither grants access beyond its real target.
  if(!genesis&&(!(institutional||plainTraining(t,key)||scheduledNativeTraining(s,a,key,t))||!(key==='martial'?p.kind==='condition':key==='soul'||key==='dimensional'?p.kind==='awaken':key==='covenant'?p.kind==='perceive-spirit':key==='mysticism'&&p.kind==='petition'&&p.purpose==='communion')))return null;
 }
 const n=structuredClone(s),enroll={law:p.law};
 if(key!=='runic'&&!actor.living.development?.potential.some(x=>x.disciplines.includes(key)))enroll.talent={group:key,disciplines:[key]};
 try{applyRegistration(n,{[key+'Enroll']:{[a]:enroll}});if(key==='covenant'||key==='mysticism')nativeResponseOpportunities(n,a,t,key);validate(n);return {state:n,receipt:{discipline:key,...(academic?{academy:t.affiliation.id}:{location:t.location})},source:academic?'academic-enrollment':'local-enrollment'};}catch{return null;}
}
const internalTraining={
  martial:{recovery:'circulate',kinds:['open-pathway','open-gate','refine-pathway','open-linked-pathways']},
  soul:{recovery:'meditate',kinds:['open-structure']},
  arcane:{recovery:'circulate',kinds:['open-structure']},
  dimensional:{recovery:'recover',kinds:['open-position']},
  transmutation:{recovery:'generate-charge',kinds:['open-position']},
  covenant:{recovery:'resonate',kinds:['open-position']}
 };
function contextualTraining(s,actorId){
 const actor=s.actors[actorId],result={};
 if(!actor?.living?.health.hp)return result;
 const add=(key,target)=>{
  const id='native-training-'+hash([key,target]).slice(0,32);
  if(!Object.hasOwn(s.targets,id))result[id]={key,target};
 };
 // Basic personal recovery and ordinary Arcane barrier formation are
 // internal capabilities, not dependent on an authored practice venue.
 // Keep the candidate modest and time-consuming; existing native
 // planners own capacity, learned architecture, costs and conditions.
 if(s.embodiedAscension===true){
  // Recipient-owned anatomy can be discarded without cultivation or donor proximity.
  const implanted=s.genesisImplants?.[actorId],origin=s.targets[implanted?.target]?.transmutation;
  if(implanted?.status==='active'&&origin){
   const fields={law:origin.law,kind:'discard-genesis-reserve',subject:implanted.target,healer:implanted.healer,seconds:2,dc:0};
   if(!Object.values(s.targets).some(t=>t.location===actor.location&&t.transmutation?.kind===fields.kind&&t.transmutation.subject===fields.subject&&t.transmutation.healer===fields.healer))add('transmutation',{location:actor.location,progress:0,transmutation:fields});
  }
  const offer=(key,kind,fields,seconds=30)=>{
   const m=s[trainingOwners[key]]?.[actorId];if(!m)return;
   if(Object.values(s.targets).some(t=>t.location===actor.location&&plainTraining(t,key)&&t[key].law===m.law&&t[key].kind===kind&&(fields.subject===undefined||t[key].subject===fields.subject)&&(fields.site===undefined||t[key].site===fields.site)))return;
   add(key,{location:actor.location,progress:0,[key]:{law:m.law,kind,seconds,dc:8,...fields}});
  };
  // Contextual completion of a real local dependency. An existing
  // authored target (including its restrictions) always takes precedence.
  const established=(key,kind,fields,seconds)=>{
   const m=s[trainingOwners[key]]?.[actorId];if(!m)return;
   if(Object.entries(s.targets).some(([id,t])=>!id.startsWith('arcane-expression-')&&t.location===actor.location&&t[key]?.law===m.law&&t[key].kind===kind&&Object.entries(fields).every(([k,v])=>k==='expression'?!!t[key].expression&&hash(t[key].expression)===hash(v):t[key][k]===v)))return;
   add(key,{location:actor.location,progress:0,[key]:{law:m.law,kind,seconds,dc:8,...fields}});
  };
  // Reconstruction is a personal action on an existing exact wound.
  // Native planners still check all attained capabilities and costs.
  for(const injury of actor.living.health.injuries){
   for(const [key,kind,fields] of [
    ['martial','restore-meridian',{cost:4,vitalCost:12}],
    ['soul','restore-soul-anchor',{cost:4,su:12}],
    ['arcane','restore-circuit',{}],
    ['dimensional','restore-lattice',{}],
    ['transmutation','restore-genesis-core',{}]
   ]){
    if(nativeWound(s,actorId,key,injury.id))established(key,kind,{subject:injury.id,...fields},60);
   }
  }
  const arc=s.arcane?.[actorId],martial=s.martial?.[actorId],soul=s.souls?.[actorId];
  const order=contextualRunicOrder(s,actorId);if(order)add('runic',order);
  const rune=s.runic?.[actorId];
  if(rune&&personalLatticeAccess(s,actorId,s.runicLaws[rune.law])){
   const local=Object.entries(s.runicArtifacts??{}).filter(([id,v])=>{const z=s.runicSites[id],p=s.runicPatterns[z.pattern];return v.owner===actorId&&v.creator===actorId&&v.proven&&v.integrity>0&&z.location===actor.location&&!z.portable&&!z.host&&p.law===rune.law&&p.core;});
   for(const [subject,v] of local){
    if(s.runicPatterns[s.runicSites[subject].pattern].personal!==actorId)continue;
    const options=[{kind:'raise-personal-lattice',subject},...local.filter(([other])=>other!==subject&&!v.personalLattice?.members.includes(other)).map(([other])=>({kind:'develop-personal-lattice',subject,other})),...(v.personalLattice?.demonstrated?.length&&!v.personalLattice.conduit?[{kind:'evolve-personal-lattice',subject}]:[]),...(v.personalLattice?.conduit?Object.keys(v.personalLattice.witnessedApplications??{}).filter(other=>other!==v.personalLattice.reserve).map(other=>({kind:'develop-lattice-reserve',subject,other})):[])];
    for(const {kind,...fields} of options){
     const target={location:actor.location,progress:0,runic:{law:rune.law,kind,seconds:4,dc:8,...fields}};
     if(!prepareRunic(s,{actorId},target).reason)established('runic',kind,fields,4);
    }
   }
  }
  const breakthrough=contextualCircleTransition(s,actorId);if(breakthrough)add('arcane',breakthrough);
  if(arc?.circle>=0&&arc.open.includes('core')){
   offer('arcane','circulate',{effort:10});offer('arcane','stabilize',{effort:10});
   if(arc.circle>=2&&s.arcaneLaws[arc.law].refinementLaw)offer('arcane','form-mana-barrier',{},5);
   // Restore already learned ordinary sustained circuits in an open fight.
   // Do not replace a personal projection with a different expression.
   if(actor.agency?.combatTactics&&!actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))for(const [subject,proof] of Object.entries(arc.spells)){
    const spell=s.arcaneSpells[subject];if(!proof.proven||!spell?.sustained||arc.middle?.personalProjections?.[subject])continue;
    const seconds=Math.max(8,spell.seconds),target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'sustain-spell',subject,seconds,dc:8}};
    if(arcaneTacticalForm(s,actorId,target)&&!prepareArcane(s,{actorId},target).reason)established('arcane','sustain-spell',{subject},seconds);
   }
   // Restore conventional attained manifestations through their own
   // native rules; personal expressions retain their original identity.
   if(actor.agency?.combatTactics&&!actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))for(const [kind,proofs,personal] of [
    ['raise-release',arc.advanced?.releaseProofs,arc.advanced?.personalReleases],
    ['raise-domain',arc.advanced?.domainProofs,arc.advanced?.personalDomains],
    ['raise-world',arc.apex?.worldProofs,arc.apex?.personalWorlds]
   ])for(const subject of proofs??[]){
    if(personal?.[subject]||personalArcaneFormula(s,actorId,subject))continue;
    const seconds=3,target={location:actor.location,progress:0,arcane:{law:arc.law,kind,subject,seconds,dc:8}};
    if(arcaneTacticalForm(s,actorId,target)&&!prepareArcane(s,{actorId},target).reason)established('arcane',kind,{subject},seconds);
   }
   // A personal proven formula should not require a separately scripted
   // academy target to be refined, integrated and expressed. The existing
   // Arcane law still checks complexity, anatomy, time, costs and location.
   for(const [parent,x] of Object.entries(arc.middle?.personalProjections??{}))if(x.division){
    const expression={outlet:1},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'restore-projection-outlet',subject:parent,expression,seconds:6,dc:8}};
    if(!prepareArcane(s,{actorId},target).reason)established('arcane','restore-projection-outlet',{subject:parent,expression},6);
   }
   for(const [subject,x] of Object.entries(arc.middle?.personalProjections??{}))if(x.uses&&Object.values(x.applications??{}).some(n=>n>0))for(const focus of ['reach','guidance'])if(!x.tempering?.includes(focus)){
    const expression={focus},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'temper-projection',subject,expression,seconds:8,dc:8}};
    if(!prepareArcane(s,{actorId},target).reason)established('arcane','temper-projection',{subject,expression},8);
   }
   for(const [parent,x] of Object.entries(arc.middle?.personalProjections??{}))if(x.uses>0){
    for(const subject of Object.keys(arc.spells)){
     if(subject===parent||!arc.spells[subject].proven||Object.hasOwn(x.applications??{},subject))continue;
     const expression={parent},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'develop-projection',subject,expression,seconds:6,dc:8}};
     if(!prepareArcane(s,{actorId},target).reason)established('arcane','develop-projection',{subject,expression},6);
    }
   }
   for(const subject of Object.keys(arc.spells))if(personalArcaneFormula(s,actorId,subject)){
    const spell=s.arcaneSpells[subject],projection=arc.middle?.personalProjections?.[subject];
    // Previously acquired projected figures can be reconstructed without
    // the original venue. Independent tactical practitioners can also
    // propose a first expression of their own shaped sustained formula.
    const earlySeed=arc.circle>=2&&arc.circle<7&&seedFormula(subject,spell);
    if((projection?.mode==='seed'||earlySeed||arc.circle>=7&&spell.sustained&&spell.components.includes('shape')&&spell.components.includes('persist'))&&(projection||actor.agency?.combatTactics&&actor.combatCoordinates?.location===actor.location)){
     const seconds=Math.max(8,spell.seconds),expression=projection?{mode:projection.mode,name:projection.name,appearance:projection.appearance,...(projection.evolves?{evolves:projection.evolves}:{})}:{mode:earlySeed?'seed':'projection',name:spell.name.slice(0,80),appearance:'A shaped magical figure expressing '+spell.name.slice(0,160)};
     const target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'sustain-spell',subject,expression,seconds,dc:8}};
     if(!prepareArcane(s,{actorId},target).reason)established('arcane','sustain-spell',{subject,expression},seconds);
    }
    if(arc.circle>=8&&!arc.middle?.refined?.includes(subject))established('arcane','refine-spell',{subject},30);
    if(arc.circle>=10&&arc.middle?.refined?.includes(subject)&&!arc.advanced?.integrated?.includes(subject))established('arcane','integrate-circuit',{subject},30);
    if(arc.advanced?.integrated?.includes(subject)){
     if(arc.circle>=12)established('arcane','raise-release',{subject},3);
     if(arc.circle>=14)established('arcane','raise-domain',{subject},3);
     // An independent practitioner may choose a first personal expression
     // of their own proven grammar. A peaceful routine never activates it
     // simply to obtain a label; the tactical planner considers the cost.
     if(actor.agency?.combatTactics){
      const propose=(kind,expression)=>{
       const target={location:actor.location,progress:0,arcane:{law:arc.law,kind,subject,expression,seconds:3,dc:8}};
       if(!prepareArcane(s,{actorId},target).reason)established('arcane',kind,{subject,expression},3);
      };
      if(!arc.advanced.personalReleases?.[subject]){
       propose('raise-release',{mode:'mantle'});
       // A deliberate spatial style is an alternative, not a required
       // upgrade. The caster's own position and studied shape own it.
       if(actor.agency.personality.caution>actor.agency.personality.ambition&&actor.combatCoordinates?.location===actor.location&&s.arcaneSpells[subject].components.includes('shape')){
        const distance=Math.min(12,arc.circle),form=(s.arcaneSpells[subject].name+' · twin apertures').slice(0,160);
        propose('raise-release',{mode:'relay',form,anchors:[{x:distance,y:0},{x:-distance,y:0}]});
       }
      }
      if(!arc.advanced.personalDomains?.[subject]&&arc.circle>=14)for(const secondary of arc.advanced.integrated){
       if(secondary===subject||!personalArcaneFormula(s,actorId,secondary))continue;
       const expression={mode:'lattice',secondary},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'raise-domain',subject,expression,seconds:3,dc:8}};
       if(!prepareArcane(s,{actorId},target).reason){propose('raise-domain',expression);break;}
      }
     }
     for(const [form,records] of [['release',arc.advanced.personalReleases],['domain',arc.advanced.personalDomains]]){
      for(const [parent,x] of Object.entries(records??{})){
       if(parent===subject||x.secondary===subject||!x.witnessed.includes(parent)||x.applications?.includes(subject))continue;
       const expression={mode:'application',form,parent},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'develop-application',subject,expression,seconds:3,dc:8}};
       if(!prepareArcane(s,{actorId},target).reason)established('arcane','develop-application',{subject,expression},3);
      }
     }
     if(arc.circle>=15){
      const prior=arc.apex?.personalWorlds?.[subject],domain=arc.advanced?.domain?.signature;
      if(!prior)established('arcane','raise-world',{subject},3);
      if(prior||domain&&arc.advanced.personalDomains?.[domain]?.witnessed.includes(domain))established('arcane','raise-world',{subject,expression:{mode:'world',domain:prior?.domain??domain}},3);
      for(const [parent,x] of Object.entries(arc.apex?.personalWorlds??{}))if(parent!==subject&&x.witnessed.includes(parent)&&!x.applications?.includes(subject))established('arcane','develop-application',{subject,expression:{mode:'application',form:'world',parent}},3);
     }
    }
   }
  }
  if(arc)for(const [form,records] of [['release',arc.advanced?.personalReleases],['domain',arc.advanced?.personalDomains],['world',arc.apex?.personalWorlds]])for(const [subject,x] of Object.entries(records??{}))if(x.witnessed.includes(subject))for(const focus of ['endurance','efficiency'])if(!x.maturation?.includes(focus))established('arcane','mature-manifestation',{subject,expression:{form,focus}},8);
  // Previously learned defensive geometry and damaged relay outlets
  // are portable personal actions, not new authored practice venues.
  if(arc){
   const domain=arc.advanced?.domain,subject=domain?.signature,screen=arc.advanced?.personalDomains?.[subject]?.screen;
   if(domain?.screenOrigin&&subject)established('arcane','lower-domain-screen',{subject},3);
   if(arc.apex?.world?.overwritten&&arc.apex.world.signature)established('arcane','release-world-layer',{subject:arc.apex.world.signature},3);
   if(screen){
    const {name,appearance,from,to,enclosure}=screen,expression={name,appearance,from,to,...(enclosure?{enclosure}:{})},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'develop-domain-screen',subject,expression,seconds:6,dc:8}};
    if(!prepareArcane(s,{actorId},target).reason)established('arcane','develop-domain-screen',{subject,expression},6);
   }
   // Only a known World that is actually suppressing this practitioner's
   // own funded layer can furnish a portable resistance exercise.
   for(const [owner,other] of Object.entries(s.arcane??{})){
    const w=other.apex?.world,x=w?.overwritten,foundation=w?.signature;
    if(x?.owner!==actorId||!foundation||!actor.knowledge.includes(s.arcaneSpells[foundation]?.manual)||!knownCombatActor(s,actorId,owner))continue;
    const v=arcaneLayer(s,actorId,x.form,x.spell,7);
    if(!arcaneLayerOverwriter(s,actorId,x.form,v,owner,6))continue;
    for(const subject of arc.advanced?.integrated??[]){
     const expression={owner,foundation,form:x.form,spell:x.spell},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'resist-world-layer',subject,expression,seconds:6,dc:8}};
     if(!prepareArcane(s,{actorId},target).reason)established('arcane','resist-world-layer',{subject,expression},6);
    }
   }
   const release=arc.advanced?.release;
   for(const index of release?.disabledOutlets??[]){
    const subject=release.signature,expression={index},target={location:actor.location,progress:0,arcane:{law:arc.law,kind:'restore-release-outlet',subject,expression,seconds:6,dc:8}};
    if(!prepareArcane(s,{actorId},target).reason)established('arcane','restore-release-outlet',{subject,expression},6);
   }
  }
  if(arc?.apex?.world?.signature&&arc.apex.world.until>s.time)established('arcane','dismiss-world',{subject:arc.apex.world.signature},3);
  for(const form of ['release','domain']){const v=arc?.advanced?.[form];if(v?.signature&&v.until>s.time)established('arcane','dismiss-'+form,{subject:v.signature},3);}
  for(const v of [arc?.middle?.sustained,arc?.middle?.parallelSustained])if(v?.until>s.time)established('arcane','dismiss-sustained',{subject:v.spell},3);
  if(martial?.awake){
   offer('martial','circulate',{cost:0,vitalCost:0,effort:10});
   for(const [subject,proof] of Object.entries(martial.depth?.techniques??{}))if(proof.proven&&s.martialTechniques[subject]?.personalBlade===actorId){
    if(s.martialTechniques[subject].bladeConcept?.shared)continue;
    established('martial','raise-personal-blades',{subject,cost:0,vitalCost:10},3);
    if(s.martialTechniques[subject].bladeConcept)continue;
    if(!proof.bladeRefined)established('martial','refine-personal-blades',{subject,cost:0,vitalCost:6},12);
    if(!proof.bladeDevelopment)established('martial','develop-personal-blades',{subject,cost:0,vitalCost:200},60);
    if(proof.bladeDevelopment==='developed')established('martial','mature-personal-blades',{subject,cost:0,vitalCost:160},60);
   }
   for(const p of mcCompletionCandidates(s,actorId)){
    if(Object.values(s.targets).some(t=>t.location===actor.location&&t.martial?.law===martial.law&&t.martial.kind===p.kind&&t.martial.subject===p.subject))continue;
    const target={location:actor.location,progress:0,martial:{law:martial.law,seconds:30,dc:8,cost:0,...p}};
    if(!prepareMartial(s,{actorId},target).reason)add('martial',target);
   }
  }
  const transformation=contextualSoulTransformation(s,actorId);if(transformation)add('soul',transformation);
  if(soul?.proofs.length){
   offer('soul','meditate',{cost:0,su:0,effort:10});offer('soul','stabilize',{cost:0,su:2,effort:10});
   if(soul.proofs.length>=3&&s.soulLaws[soul.law].refinementLaw)offer('soul','raise-soul-ward',{cost:0,su:10},5);
   // Re-establish learned local Soul presences; never make a new stage
   // trial or an unowned anchor into a tactical shortcut.
   if(actor.agency?.combatTactics&&!actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
    const law=s.soulLaws[soul.law];
    for(const [i,kind] of soulPresenceKinds.entries()){
     if(soul.proofs.length<9+i)continue;
     const prior=soul.manifestations?.[['projection','incarnation','split','domain'][i]],subjects=i===3?[undefined]:[...new Set([prior?.anchor,...soul.open.filter(k=>k.startsWith('anchor-'))].filter(Boolean))];
     for(const subject of subjects){
      const fields={cost:0,su:law.manifestation.costs[i],...(subject?{subject}:{})},target={location:actor.location,progress:0,soul:{law:soul.law,kind,seconds:3,dc:8,...fields}};
      if(!prepareSoul(s,{actorId},target).reason){established('soul',kind,fields,3);break;}
     }
    }
   }
   for(const vessel of [soul.manifestations?.vessel,soul.manifestations?.parallelVessel])if(vessel?.remaining&&(vessel.embodied||vessel.location===actor.location)&&vessel.until>s.time){
    const fields={subject:vessel.method,cost:0,su:6},target={location:actor.location,progress:0,soul:{law:soul.law,kind:'restore-soul-vessel',seconds:6,dc:8,...fields}};
    if(!prepareSoul(s,{actorId},target).reason)established('soul','restore-soul-vessel',fields,6);
   }
   for(const [subject,x] of Object.entries(soul.manifestations?.personalVessels??{}))for(const mode of [undefined,'embodied']){
    const fields={subject,cost:0,su:mode?20:16,expression:{name:x.name,appearance:x.appearance,...(mode?{mode}:{})}},target={location:actor.location,progress:0,soul:{law:soul.law,kind:'manifest-soul-vessel',seconds:6,dc:8,...fields}};
    if(!prepareSoul(s,{actorId},target).reason)established('soul','manifest-soul-vessel',fields,6);
   }
   const chorus=soul.manifestations?.chorus;
   if(chorus?.location===actor.location&&chorus.until>s.time){
    for(const link of [undefined,...chorus.links]){
     const expression={id:chorus.id,owner:actorId,...(link?{link}:{})};
     if(Object.values(s.targets).some(t=>t.location===actor.location&&t.soul?.kind==='release-soul-chorus'&&t.soul.law===soul.law&&t.soul.expression?.id===chorus.id&&t.soul.expression?.owner===actorId&&t.soul.expression?.link===link))continue;
     const target={location:actor.location,progress:0,soul:{law:soul.law,kind:'release-soul-chorus',seconds:3,dc:1,cost:0,su:2,expression}};
     if(!prepareSoul(s,{actorId},target).reason)add('soul',target);
    }
   }
  }
  const space=s.dimensional?.[actorId];
  if(space?.proofs.length){offer('dimensional','recover',{effort:4});offer('dimensional','stabilize',{effort:4});
   if(space.proofs.length>=2)for(const [subject,anchor] of Object.entries(s.dimensionalAnchors??{}))if(anchor.law===space.law&&anchor.location===actor.location&&actor.knowledge.includes(anchor.fact)&&!space.anchors.includes(subject))established('dimensional','attune-anchor',{subject},8);
   if(space.personalMarks){
    for(const mark of [space.spatialMark,space.parallelSpatialMark])if(mark?.location===actor.location&&mark.remaining&&mark.until>s.time)established('dimensional','dismiss-spatial-mark',{subject:mark.anchor,mark:mark.id},4);
    for(const [id,design] of Object.entries(space.personalMarks))for(const subject of space.anchors){
     if(s.dimensionalAnchors[subject]?.location!==actor.location)continue;
     const expression={id,owner:actorId,name:design.name,appearance:design.appearance},target={location:actor.location,progress:0,dimensional:{law:space.law,kind:'manifest-spatial-mark',subject,expression,seconds:4,dc:8}};
     if(!prepareDimensional(s,{actorId},target).reason)established('dimensional','manifest-spatial-mark',{subject,expression},4);
    }
   }
   if(space.pocketForm){
    const f=space.pocketForm,base={name:f.name,appearance:f.appearance,method:f.method};
    const propose=(kind,fields,seconds)=>{
     const target={location:actor.location,progress:0,dimensional:{law:space.law,kind,seconds,dc:8,...fields}};
     if(!prepareDimensional(s,{actorId},target).reason)established('dimensional',kind,fields,seconds);
    };
    for(const anchor of space.anchors)if(s.dimensionalAnchors[anchor]?.location===actor.location)propose('shape-pocket-aperture',{subject:space.pocket,anchor,expression:{...base,mode:'mobile'}},4);
    propose('shape-pocket-aperture',{subject:space.pocket,expression:{...base,mode:'interior'}},4);
    propose('dismiss-pocket-aperture',{subject:space.pocket},2);
    if(space.pocketAperture?.remaining&&space.pocketAperture.until>s.time)for(const [kind,stock] of [['store-pocket',s.goods?.stocks[actorId]],['retrieve-pocket',s.goods?.stocks[space.pocket]]])for(const [item,amount] of Object.entries(stock??{})){
     if(amount>0)propose(kind,{subject:space.pocket,aperture:true,item,amount:1},2);
    }
   }
   if(space.proofs.includes('boundary')&&s.dimensionalLaws[space.law].refinementLaw){
    const localAnchors=space.anchors.filter(subject=>{const anchor=s.dimensionalAnchors[subject];return anchor?.location===actor.location&&actor.knowledge.includes(anchor.fact);});
    for(const subject of localAnchors){
     offer('dimensional','raise-boundary',{subject},5);
     if(space.boundary?.anchor===subject)offer('dimensional','release-boundary',{subject},2);
     if(space.proofs.includes('sanctuary')){
      offer('dimensional','establish-sanctuary',{subject},4);
      if(space.sanctuary?.anchor===subject){offer('dimensional','release-sanctuary',{subject},2);offer('dimensional','replenish-sanctuary',{subject,amount:1},4);}
     }
     if(space.proofs.includes('sovereign')){
      offer('dimensional','assert-spatial-authority',{subject},4);
      if(space.authority?.anchor===subject){offer('dimensional','release-spatial-authority',{subject},2);offer('dimensional','renew-spatial-authority',{subject},4);}
     }
     if(space.proofs.includes('dominion')&&space.sanctuary?.anchor===subject&&space.authority?.anchor===subject)for(const other of localAnchors.filter(id=>id!==subject))established('dimensional','establish-dominion',{subject,other},6);
    }
   }
  }
  const genesis=s.transmutation?.[actorId];
  if(genesis?.proofs.length){offer('transmutation','generate-charge',{amount:2});offer('transmutation','regulate',{amount:2});
   if(genesis.proofs.length===1)established('transmutation','attune',{},8);
   if(genesis.proofs.length===6&&!genesis.integrated&&s.transmutationLaws[genesis.law].maxStage>=9){
    const organs=genesis.modifications??[];
    for(let i=0;i<organs.length;i++)for(let j=i+1;j<organs.length;j++)established('transmutation','integrate-systems',{subject:organs[i],other:organs[j]},12);
   }
   const law=s.transmutationLaws[genesis.law],nutrient=law.nutrient;
   // Tissue repair is an attained personal action; the existing native
   // planner decides actual healing, substrate and regulatory expenditure.
   if(actor.living.health.hp<actor.living.health.maxHp&&(s.goods?.stocks[actorId]?.[law.substrate]??0)>0){
    if(genesis.proofs.includes('tissue'))established('transmutation','reconstruct-tissue',{amount:1},8);
    if(law.identity?.traits['heart-of-unending-renewal']&&actor.living.development?.constitutions?.some(c=>c.id==='heart-of-unending-renewal'))established('transmutation','renew-tissue',{subject:'heart-of-unending-renewal',amount:1},8);
   }
   if((s.goods?.stocks[actorId]?.[nutrient]??0)>0)offer('transmutation','nourish',{amount:1});
   if(genesis.proofs.includes('adaptation'))offer('transmutation','activate-adaptation',{subject:genesis.adaptationProof},6);
   if(genesis.proofs.includes('metamorphosis'))offer('transmutation','activate-metamorphosis',{subject:genesis.refinement},6);
   for(const [subject,site] of Object.entries(s.genesisSites??{})){
    if(site.owner!==actorId||site.location!==actor.location||!site.nursery)continue;
    const {foundation,name,appearance}=site.nursery,fields={subject,expression:{foundation,name,appearance}},target={location:actor.location,progress:0,transmutation:{law:genesis.law,kind:'shape-living-nursery',seconds:8,dc:8,...fields}};
    if(!prepareTransmutation(s,{actorId},target).reason)established('transmutation','shape-living-nursery',fields,8);
   }
   const body=genesis.form;
   for(const [id,form] of Object.entries(genesis.personalForms??{})){
    const {owner,name,appearance,organs,evolves,response}=form,expression={id,owner,name,appearance,organs:[...organs],...(evolves?{evolves}:{}),...(response?{response}:{})};
    // Use the actual saved expression and native planner; do not invent
    // new organ anatomy, materials or a recipient's consent.
    const propose=(kind,fields,seconds=6)=>{
     const target={location:actor.location,progress:0,transmutation:{law:genesis.law,kind,seconds,dc:8,...fields}};
     if(!prepareTransmutation(s,{actorId},target).reason)established('transmutation',kind,fields,seconds);
    };
    if(genesis.proofs.length>=12)propose('activate-metamorphosis',{subject:genesis.refinement,expression});
    if(!evolves&&organs.length===1)propose('grow-renewal-form',{subject:'renewal-seed',expression});
    if(body?.signature!==id||body.until<=s.time)continue;
    propose('dismiss-personal-form',{subject:id});
    for(const organ of new Set(organs)){
     propose('replace-organ',{subject:id,organ});
     propose('regrow-organ',{subject:id,organ});
    }
    for(const method of Object.keys(form.applications??{}))propose('use-personal-form',{subject:id,method});
   }
  }
  const spiritLaw=s.covenant?.[actorId];
  if(spiritLaw?.proofs.length){
   offer('covenant','resonate',{amount:2});offer('covenant','regulate',{amount:2});
   // A known fulfilled pact supplies its own exact terms. Renewal never
   // synthesizes the other participant's acceptance or a technique grant.
   if(s.covenantLaws[spiritLaw.law].maxGrade>=9)for(const [subject,pact] of Object.entries(s.covenantPacts??{})){
    const peer=pact.initiator===actorId?pact.spirit:pact.spirit===actorId?pact.initiator:null,c=pact.state;
    if(!peer||pact.law!==spiritLaw.law||!actor.knowledge.includes(pact.fact)||s.actors[peer]?.location!==actor.location||c?.status!=='fulfilled'||!c.channeled||c.until<=s.time)continue;
    for(const kind of ['propose-renewal','accept-renewal','reject-renewal','seal-renewal'])established('covenant',kind,{subject},4);
   }
   // A guardian's partner may independently consider an exact proposal
   // or dismiss their existing expression even across projection distance.
   for(const [subject,b] of Object.entries(s.covenantPacts??{})){
    if(b.law!==spiritLaw.law||!actor.knowledge.includes(b.fact)||![b.initiator,b.spirit].includes(actorId))continue;
    if(b.state?.guardian)established('covenant','dismiss-guardian',{subject},4);
    if(b.spirit!==actorId)continue;
    for(const [target,t] of Object.entries(s.targets)){
     if(!t.covenantUse?.guardian||t.covenantUse.pact!==subject||!t.context.uses)continue;
     const kind=t.covenantUse.mode==='projection'?'project-spirit':'authorize-technique';
     established('covenant',kind,{subject,target},4);
    }
   }
   const subject=spiritLaw.perceived,peer=s.actors[subject],message=s.spiritMessages?.[actorId];
   if(peer?.location===actor.location&&peer.living?.health.hp&&actor.knowledge.includes(s.spirits?.[subject]?.fact)){
    if(spiritLaw.proofs.length===1&&message?.spirit===subject&&message.until>=s.time+8)established('covenant','receive-communion',{subject},8);
    if(spiritLaw.proofs.length===2)established('covenant','attune-spirit',{subject},8);
   }
  }
  const divine=s.divineFirmaments?.[actorId],domain=s.divineDomains?.[divine?.domain];
  if(divine?.proofs.length>=7&&domain?.location===actor.location&&actor.knowledge.includes(domain.fact)){
   offer('godhood','manifest-authority',{subject:divine.domain},5);offer('godhood','fortify-manifestation',{subject:divine.domain},3);
   if(divine.manifestation)established('godhood','dismiss-authority',{subject:divine.domain},3);
  }
  if(divine?.personalEdicts){
   const propose=(kind,fields)=>{
    const target={location:actor.location,progress:0,godhood:{law:divine.law,kind,seconds:4,dc:8,...fields}};
    if(!prepareGodhood(s,{actorId},target).reason)established('godhood',kind,fields,4);
   };
   for(const subject of new Set([divine.domain,divine.satellite].filter(Boolean))){
    if(s.divineDomains[subject]?.location!==actor.location)continue;
    for(const [id,x] of Object.entries(divine.personalEdicts)){
     propose('manifest-personal-edict',{subject,expression:{id,name:x.name,appearance:x.appearance,channels:[...x.channels]}});
    }
    if(divine.edict?.domain!==subject)continue;
    propose('dismiss-personal-edict',{subject});
    propose('restore-edict-rule',{subject});
    for(const expression of Object.keys(divine.personalEdicts[divine.edict.id]?.applications??{}))propose('invoke-personal-edict',{subject,expression});
   }
  }
  if(divine?.reservoir?.balance>0&&domain?.location===actor.location&&actor.knowledge.includes(domain.fact)&&divine.proofs.length>=5){
   const cap=godhoodView(s,actorId).godhood.essence.capacity,amount=Math.min(1000000,divine.reservoir.balance,cap-divine.deu);
   if(amount>0&&!Object.values(s.targets).some(t=>t.location===actor.location&&t.godhood?.law===divine.law&&t.godhood.kind==='withdraw-domain'&&t.godhood.subject===divine.domain))established('godhood','withdraw-domain',{subject:divine.domain,amount},5);
  }
  const sacred=s.mysticism?.[actorId],req=s.mysticismRequests?.[actorId],site=s.mysticismSites?.[req?.site];
  if(sacred)for(const [kind,field] of [['dismiss-manifestation','manifestation'],['dismiss-incarnation','incarnation']]){
   const subject=sacred[field]?.site,d=s.mysticismSites?.[subject];
   if(d?.location===actor.location&&d.patron===sacred.patron&&actor.knowledge.includes(d.fact))established('mysticism',kind,{site:subject},3);
  }
  if(s.mysticismLaws?.[sacred?.law]?.liturgyRequirements)for(const [site,d] of Object.entries(s.mysticismSites??{}))if(d.law===sacred.law&&(!sacred.patron||d.patron===sacred.patron)&&d.location===actor.location&&actor.knowledge.includes(d.fact))offer('mysticism','study-liturgy',{site,amount:6},300);
  if(sacred?.proofs.length>=2)for(const [site,d] of Object.entries(s.mysticismSites??{}))if(d.law===sacred.law&&d.patron===sacred.patron&&d.location===actor.location&&actor.knowledge.includes(d.fact))offer('mysticism','prepare-rite',{site,amount:2},10);
  if(sacred?.proofs.length===1)for(const [site,d] of Object.entries(s.mysticismSites??{}))if(d.law===sacred.law&&d.patron===sacred.patron&&d.location===actor.location&&actor.knowledge.includes(d.fact))established('mysticism','consecrate',{site},8);
  if(sacred&&req?.status==='approved'&&site?.law===sacred.law&&site.location===actor.location&&actor.knowledge.includes(site.fact)){
   if(!sacred.proofs.length&&req.purpose==='communion')established('mysticism','commune',{site:req.site},8);
   if(sacred.patron===site.patron&&req.purpose==='benediction')established('mysticism','benediction',{site:req.site},8);
   if(sacred.patron===site.patron&&req.purpose==='intercession')established('mysticism','offer-intercession',{site:req.site},8);
  }
  if(req?.status==='approved'&&site?.location===actor.location&&actor.knowledge.includes(site.fact)&&sacred?.patron===site.patron){
   if(sacred.proofs.length>=6&&req.purpose==='manifestation'&&!req.mission)offer('mysticism','manifest',{site:req.site},5);
   if(sacred.proofs.length>=8&&req.purpose==='sanctification')offer('mysticism','sanctify',{site:req.site},5);
   if(sacred.proofs.length>=10&&req.purpose==='domain')established('mysticism','establish-domain',{site:req.site},5);
   if(sacred.proofs.length>=14&&req.purpose==='incarnation')established('mysticism','incarnate',{site:req.site},5);
  }
 }
 // Only conventional internal anatomy travels with the practitioner.
 // A local native recovery exercise establishes a suitable practice site;
 // external proofs, anchors, partners and instructors stay where authored.

 for(const [key,{recovery,kinds}] of Object.entries(internalTraining)){
  const m=s[trainingOwners[key]]?.[actorId];if(!m)continue;
  if(m.law!=='foundation-'+key)continue;
  const local=Object.values(s.targets).filter(t=>plainTraining(t,key)&&t[key].law===m.law&&t.location===actor.location);
  if(!local.some(t=>t[key].kind===recovery))continue;
  const portable=new Set(kinds);
  const known=new Set(local.map(t=>JSON.stringify(t[key])));
  for(const t of Object.values(s.targets)){
   if(!plainTraining(t,key)||t[key].law!==m.law||!portable.has(t[key].kind)||known.has(JSON.stringify(t[key])))continue;
   // Conventional anatomy only. Inherited routes retain their own disclosure.
   const p=t[key];
   if(key==='martial'&&(!/^(meridian|gate)-[a-z]+-[0-9]+$/.test(p.subject)||s.martialLaws[m.law].pathways[p.subject]?.trait))continue;
   if(key==='soul'&&!/^(facet|channel|node|anchor|veil)-[0-9]+$/.test(p.subject))continue;
   if(key==='arcane'&&(!/^(channel|node|junction|affinity|formation)-[0-9]+$/.test(p.subject)||m.open.includes(p.subject)))continue;
   if(['dimensional','transmutation','covenant'].includes(key)){
    const d=s[key+'Laws'][m.law].positions[p.subject];
    if(!d||m.open.includes(p.subject)||d.minimum>m.proofs.length||!d.requires.every(k=>m.open.includes(k))||['sanctuary-seed','sovereignty'].includes(p.subject))continue;
   }
   const target={location:actor.location,progress:0,[key]:structuredClone(p)};
   add(key,target);known.add(JSON.stringify(p));
  }
 }
 // A genuinely known manual is portable personal knowledge. An ordinary
 // local self-practice definition avoids redundant generation; an academy
 // lesson, private invitation or restricted exercise is a separate option.
 // Never copy those restrictions or benefits to a personal exercise.
 for(const [key,{kinds}] of Object.entries(manualPractice)){
  const m=s[trainingOwners[key]]?.[actorId];if(!m)continue;
  const signature=p=>JSON.stringify([p.kind,p.subject]);
  const local=new Set(Object.values(s.targets).filter(t=>t.location===actor.location&&t[key]?.law===m.law&&kinds.includes(t[key].kind)&&plainTraining(t,key)).map(t=>signature(t[key])));
  for(const t of Object.values(s.targets)){
   if(!knownManualPractice(s,actorId,key,t)||local.has(signature(t[key])))continue;
   add(key,{location:actor.location,progress:0,[key]:structuredClone(t[key])});
   local.add(signature(t[key]));
  }
 }
 // Hybrid self-practice is a native conversion, not a shared reserve.
 // A local Genesis charge exercise establishes a suitable practice context.
 // Its existing duration, difficulty and amount also bound the conversion.
 const genesis=s.transmutation?.[actorId];
 if(genesis?.proofs.includes('perception')&&s.martial?.[actorId]?.awake){
  const local=Object.values(s.targets).filter(t=>t.location===actor.location&&plainTraining(t,'transmutation')&&t.transmutation.law===genesis.law);
  for(const t of local){
   const p=t.transmutation;
   if(p.kind!=='generate-charge'||local.some(x=>x.transmutation.kind==='convert-vital'&&x.transmutation.amount===p.amount))continue;
   add('transmutation',{location:actor.location,progress:0,transmutation:{...p,kind:'convert-vital'}});
  }
 }
 // Native independent batch discovery uses only already eligible anatomy.
 // Offer the largest payable same-family batch, never a future prerequisite.
 for(const [key,owner,registry,kind,group,prepare,batchLimit] of [
  ['dimensional','dimensional','dimensionalLaws','open-lattice-batch','group',prepareDimensional,latticeBatchLimit],
  ['transmutation','transmutation','transmutationLaws','open-genesis-batch','axis',prepareTransmutation,genesisBatchLimit],
  ['covenant','covenant','covenantLaws','open-nexus-batch','group',prepareCovenant,nexusBatchLimit]
 ]){
  const m=s[owner]?.[actorId],l=s[registry]?.[m?.law];if(!l?.groupedAptitude||!m.proofs.length)continue;
  const open=new Set(m.open),groups={};
  for(const [id,p] of Object.entries(l.positions))if(!open.has(id)&&p.minimum<=m.proofs.length&&p.requires.every(k=>open.has(k))&&!['core','nucleus','authority','sovereignty'].includes(p[group]))(groups[p[group]]??=[]).push(id);
  for(const positions of Object.values(groups))for(let n=Math.min(batchLimit(s,actorId,l,m),positions.length);n>=2;n--){
   const target={location:actor.location,progress:0,[key]:{law:m.law,kind,positions:positions.slice(0,n),seconds:Math.max(30,2*n),dc:8}};
   const plan=prepare(s,{actorId},target);if(plan.reason||plan.action.cost>actor.mana)continue;
   add(key,target);break;
  }
 }
 // Public intrinsic next-realm arts can be studied at a real local
 // circulation site. Never copy secret or knowledge-restricted manuals.
 const mc=s.martial?.[actorId],ml=s.martialLaws?.[mc?.law];
 if(mc?.awake&&ml?.mc01&&Object.values(s.targets).some(t=>t.location===actor.location&&plainTraining(t,'martial')&&t.martial.law===mc.law&&t.martial.kind==='circulate')){
  const next=mcCompletionCandidates(s,actorId).find(p=>p.kind==='advance-embodiment'||p.kind==='advance-apex');
  const art=next&&(ml.mc01.embodiment?.[next.subject]??ml.mc01.apex?.[next.subject])?.technique;
  if(art&&s.martialTechniques?.[art]&&!s.martialTechniques[art].knowledge){
   for(const kind of ['study-technique','prove-technique']){
    const matches=t=>plainTraining(t,'martial')&&t.martial.law===mc.law&&t.martial.kind===kind&&t.martial.subject===art;
    if(Object.values(s.targets).some(t=>t.location===actor.location&&matches(t)))continue;
    const source=Object.values(s.targets).find(matches);
    if(source)add('martial',{location:actor.location,progress:0,martial:structuredClone(source.martial)});
   }
  }
 }
 for(const target of martialLinkedCandidates(s,actorId))add('martial',target);
 for(const x of firmamentTrainingOptions(s,actorId))add('godhood',x.target);
 for(const x of runicEvolutionCandidates(s,actorId))add('runic',x);
 for(const x of portableChargeCandidates(s,actorId))add('runic',x);
 for(const x of portableMaintenanceCandidates(s,actorId))add('runic',x);
 for(const {key,target} of personalGiftCandidates(s,actorId))add(key,target);
 for(const {key,target} of personalEvolutionCandidates(s,actorId))add(key,target);
 for(const {key,target} of cultivationAidCandidates(s,actorId,Object.values(result).map(x=>x.target),mentorships(s,actorId)))add(key,target);
 return result;
}
// A trusted activity host may inspect the exact contextual training target
// without making a new target or bypassing the existing execution planner.
export function contextualRoutineTarget(s,q){
 if(typeof q.targetId!=='string'||!q.targetId.startsWith('native-training-')||typeof q.intent!=='string'||!q.intent.startsWith('cultivate-')||q.inputs!==undefined&&!validSustained(q))return null;
 const x=contextualTraining(s,q.actorId)[q.targetId];
 return x&&q.intent==='cultivate-'+x.key?x.target:null;
}
// A read-only, actor-authorized view of presently feasible self-training.
// Use the exact same planner as execution. No hidden traits, approvals,
// other actors' plans, raw definitions or speculative rolls are returned.
export function nativeProgressionOptions(s,actorId,principal){
 validate(s);return nativeProgressionOptionsPrepared(s,actorId,principal);
}
function nativeProgressionOptionsPrepared(s,actorId,principal){
if(!authorized(s,principal,actorId))throw Error('unauthorized');
 if(s.actors[actorId].agency)return [];
 const actor=s.actors[actorId],generated=contextualTraining(s,actorId),options=[],runicProofs=runicEvolutionCandidates(s,actorId);
 const inspect=(id,key,t,source)=>{
  const guardianAction=key==='covenant'&&(t.covenant?.kind==='dismiss-guardian'||['authorize-technique','project-spirit'].includes(t.covenant?.kind)&&s.targets[t.covenant.target]?.covenantUse?.guardian)&&Object.keys(t).every(k=>['location','progress','covenant'].includes(k));
  if(t.location!==actor.location||!guardianAction&&!t.cultivationAid&&!plainTraining(t,key)&&!institutionalTraining(s,actorId,t,key)&&!(key==='runic'&&registeredRunicTraining(s,actorId,t,id)||source==='registered'&&(key==='soul'&&registeredSoulTraining(s,actorId,t)||['mysticism','godhood'].includes(key)&&registeredDivineTraining(s,actorId,key,t)||scheduledNativeTraining(s,actorId,key,t))))return;
  if(source==='registered'&&key==='runic'&&t.runic.kind==='charge-core'&&!registeredRunicTraining(s,actorId,t,id))return;
  const m=s[trainingOwners[key]]?.[actorId],discard=key==='transmutation'&&t.transmutation.kind==='discard-genesis-reserve',enrollment=!m&&!discard&&source==='registered'?nativeStudyEnrollment(s,actorId,t,key):null;if(!discard&&(!m&&!enrollment||m&&t[key].law!==m.law))return;
  const p=t[key];
  if(key==='runic'&&p.kind==='evolve-runic-trait'&&!runicProofs.some(x=>x.runic.subject===p.subject&&x.runic.other===p.other&&x.runic.amount===p.amount))return;
  if(key==='martial'&&p.subject&&s.martialLaws[p.law].pathways[p.subject]?.trait)return;
  const state=enrollment?.state??(source==='contextual'?{...s,targets:{...s.targets,[id]:t}}:s);
  const intent='cultivate-'+key,plan=planAction(state,{actorId,targetId:id,intent},principal);
  if(plan.reason)return;
  const expenditure=combatExpenditure(plan);
  if(plan.cultivationAid?.amount)expenditure.push({resource:'material',amount:plan.cultivationAid.amount,owner:plan.cultivationAid.item});
  if(plan.cultivationAid?.protection)expenditure.push({resource:'medicine',amount:plan.cultivationAid.protection.amount,owner:plan.cultivationAid.protection.item});
  const addCost=(resource,amount,owner='actor')=>{if(Number.isSafeInteger(amount)&&amount>0)expenditure.push({resource,amount,owner});};
  // These two cultivation plans debit their native target parameters,
  // unlike the corresponding combat-use plans.
  if(key==='martial')addCost('vital',plan.martial.p.vitalCost);
  if(key==='soul')addCost('SU',plan.soul.p.su);
  if(key==='runic'&&plan.runic.latticeDebit){addCost('charge',plan.runic.latticeDebit.charge,p.subject);addCost('integrity',plan.runic.latticeDebit.wear,p.subject);}
  if(key==='transmutation'&&plan.transmutation.consume)addCost('material',plan.transmutation.consume.amount,plan.transmutation.consume.item);
  if(key==='runic'&&registeredRunicKinds.has(p.kind)&&Array.isArray(plan.runic.consume)){
   const counts={};for(const item of plan.runic.consume)counts[item]=(counts[item]??0)+1;
   for(const [item,amount] of Object.entries(counts))addCost('material',amount,item);
  }
  options.push({targetId:id,intent,kind:p.kind,...(key==='soul'&&p.kind==='release-soul-chorus'?{subject:p.expression.id,...(p.expression.link?{link:p.expression.link}:{})}:{}),...(key==='arcane'&&p.expression&&(['world','application'].includes(p.expression.mode)||['develop-projection','mature-manifestation','sustain-spell','restore-projection-outlet','temper-projection','develop-domain-screen','restore-release-outlet','guide-release-outlet','resist-world-layer'].includes(p.kind))||key==='dimensional'&&['manifest-spatial-mark','shape-pocket-aperture'].includes(p.kind)?{expression:structuredClone(p.expression)}:{}),...(key==='dimensional'&&p.kind==='dismiss-spatial-mark'?{mark:p.mark}:{}),...(key==='dimensional'&&p.aperture?{aperture:true,item:p.item}:{}),...(key==='transmutation'&&['activate-metamorphosis','grow-renewal-form'].includes(p.kind)&&p.expression?{expression:structuredClone(p.expression)}:{}),...(key==='transmutation'&&p.organ?{organ:p.organ}:{}),...(key==='transmutation'&&p.method?{method:p.method}:{}),...(key==='godhood'&&['manifest-personal-edict','invoke-personal-edict'].includes(p.kind)?{expression:structuredClone(p.expression)}:{}),...(p.subject!==undefined&&!['perceive-spirit','discern-jurisdiction'].includes(p.kind)?{subject:p.subject}:{}),...(['mysticism','godhood'].includes(key)&&p.site?{site:p.site}:{}),...(p.purpose!==undefined?{purpose:p.purpose}:{}),...(p.mission!==undefined?{mission:p.mission}:{}),...(key==='mysticism'&&p.kind==='manifest'&&p.expression?{expression:structuredClone(p.expression)}:{}),...(p.amount!==undefined?{amount:p.amount}:{}),...(p.group!==undefined?{group:p.group}:{}),...(p.kind.startsWith('evolve-')&&p.step!==undefined?{step:p.step}:{}),...(p.kind.startsWith('evolve-')&&p.stage!==undefined?{stage:p.stage}:{}),...(Array.isArray(p.positions)?{positions:[...p.positions]}:{}),...(key==='martial'&&Array.isArray(p.pathways)?{pathways:[...p.pathways]}:{}),...(p.fact!==undefined&&actor.knowledge.includes(p.fact)?{fact:p.fact}:{}),...(key==='runic'&&p.kind==='evolve-runic-trait'?{artifact:p.other}:{}),...(['integrate-systems','establish-dominion','align-lattice-pair','align-genesis-pair','align-nexus-pair','echo-attune','study-manual-glyph','imprint-pattern','bridge-charge','foundry-repair','foundry-inscribe','develop-personal-lattice','develop-lattice-reserve'].includes(p.kind)?{other:p.other}:{}),...((['transmit-circuit','flow-study'].includes(p.kind)||p.kind==='renew-manifestation'&&p.source)?{from:p.source}:{}),seconds:plan.action.seconds,manaCost:plan.action.cost,source:enrollment?.source??source,...(plan.cultivationAid?{cultivationAid:plan.cultivationAid}:{}),...(plan.trainingMentorship?{trainingMentorship:plan.trainingMentorship}:{}),...(t.opportunity?{closesAt:t.opportunity.closesAt,uses:t.opportunity.uses}:{}),...(expenditure.length?{expenditure}:{}),...(key==='godhood'?{deuCost:plan.godhood.deu,...(plan.godhood.gain?{deuGain:plan.godhood.gain}:{})}:{}),...(key==='transmutation'&&p.kind==='convert-vital'?{possibleChargeGain:plan.transmutation.chargeGain}:{}),...(enrollment?{discipline:key}:{})});
 };
 for(const [id,t] of Object.entries(s.targets)){
  for(const key of Object.keys(conventionalTraining))if(t[key])inspect(id,key,t,'registered');
  for(const key of ['mysticism','godhood'])if(registeredDivineProof(s,actorId,t,key)){
   const plan=planAction(s,{actorId,targetId:id,intent:'attempt'},principal);
   if(plan.reason)continue;
   const p=t[key+'Use'],expenditure=combatExpenditure(plan);
   options.push({targetId:id,intent:'attempt',discipline:key,kind:plan[key].kind,source:'registered',...(key==='mysticism'?{site:p.site}:{subject:p.source??p.domain,deuCost:plan.godhood.deu}),...(p.personal?{label:p.personal.name}:{}),seconds:plan.action.seconds,manaCost:plan.action.cost,...(expenditure.length?{expenditure}:{})});
  }
  if(!s.transmutation?.[actorId]&&t.location===actor.location&&genesisIntroduction(t,actorId)){
   const enrollment=nativeStudyEnrollment(s,actorId,t,'transmutation');
   if(!enrollment)continue;
   const plan=planAction(enrollment.state,{actorId,targetId:id,intent:'attempt'},principal);
   if(!plan.reason)options.push({targetId:id,intent:'attempt',kind:'perceive',discipline:'transmutation',source:enrollment.source,seconds:plan.action.seconds,manaCost:plan.action.cost});
  }
 }
 for(const [id,{key,target}] of Object.entries(generated))inspect(id,key,target,'contextual');
 for(const x of inheritanceTrainingView(s,actorId,(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal)))options.push({targetId:x.targetId,intent:x.intent,kind:x.kind,label:x.label,source:'inheritance'});
 return options;
}

// Original formulae and reusable contextual combat applications keep
// native grammar, proven capabilities and ordinary action ownership.
// Original manuscripts compile genuinely known facts using an available
// ordinary writing method. A prototype is an ordinary paid craft, not
// a free registration of an item or an assertion of new world truth.
function validManuscriptDesign(x){
 return record(x)&&Object.keys(x).length===3&&validId(x.workshop)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&Array.isArray(x.facts)&&x.facts.length>=1&&x.facts.length<=32&&x.facts.every(validId)&&new Set(x.facts).size===x.facts.length;
}
function validDesignMaterials(x){
 return record(x)&&Object.keys(x).length>0&&Object.keys(x).length<=32&&Object.entries(x).every(([k,v])=>validId(k)&&validId(v));
}
// Both written and physical inventions use the same persistent workshop
// registration and paid prototype route. No standalone invention ledger.
function registerOriginalWorkshop(s,a,workshop,id,name,recipe,seconds,parent){
 const actor=s.actors[a],source=s.targets[workshop],p=source.goods,manual='fact-'+id,targetId=id+'-write',n=structuredClone(s),template=s.goods.items[Object.keys(s.goods.recipes[p.recipe].outputs)[0]];
 if(!Object.hasOwn(n.goods.recipes,id)){
  const target={...structuredClone(source),progress:0,goods:{...p,recipe:id,seconds,uses:1,...(parent?{dc:Math.max(p.dc,parent.target.goods.dc),cost:Math.max(p.cost,parent.target.goods.cost),requiresKnowledge:[...new Set([...(p.requiresKnowledge??[]),...(parent.target.goods.requiresKnowledge??[]),'fact-'+parent.id])]}:{})}};
  recipe.outputs={[id]:1};recipe.creation.knowledge=[...new Set([...(recipe.creation.knowledge??[]),manual])];
  try{
   applyRegistration(n,{entities:{[id]:{kind:'manual',name,summary:'Original workshop design by '+actor.living.name+'.',links:[{kind:'actor',id:a},{kind:'target',id:workshop},...(parent?[{kind:'entity',id:parent.id}]:[])]}},facts:{[manual]:{entityId:id,kind:'fact',discovery:'narrative',text:'Original workshop design: '+name+'.'}},items:{[id]:{name,kind:template.kind}},recipes:{[id]:recipe},targets:{[targetId]:target}});
   applyReveal(n,{actorId:a,facts:[manual]});
  }catch{return null;}
 }else{
  if(!actor.knowledge.includes(manual)||!n.targets[targetId]||n.targets[targetId].goods.recipe!==id)return null;
  n.targets[targetId].goods.uses=1;
 }
 n.targets[workshop].goods.uses--;
 try{validate(n);}catch{return null;}
 return {id,targetId,state:n};
}
function originalManuscriptPlan(s,a,x){
 if(!validManuscriptDesign(x)||!s.world)return null;
 const actor=s.actors[a],source=s.targets[x.workshop],p=source?.goods,r=s.goods?.recipes[p?.recipe],d=r?.creation,b=d?.manuscript;
 if(!actor?.living?.health.hp||!b||p.kind!=='craft'||!p.uses||x.workshop.startsWith('original-manuscript-')||source.location!==actor.location||Object.keys(source).some(k=>!['location','progress','goods','physical'].includes(k))||Object.keys(p).some(k=>!['kind','recipe','cost','seconds','dc','uses','requiresKnowledge'].includes(k))||d.native||d.contributors||d.distinction||d.insight)return null;
 const known=k=>actor.knowledge.includes(k),facts=[...x.facts].sort(),name=x.name.trim();
 if([...facts,...b.requiresKnowledge,...(d.knowledge??[]),...(p.requiresKnowledge??[]),...b.facts].some(k=>!known(k))||facts.some(k=>!Object.hasOwn(s.world.facts,k)||b.requiresKnowledge.includes(k)))return null;
 // A different title alone is not an original compilation.
 if(JSON.stringify(facts)===JSON.stringify([...b.facts].sort()))return null;
 const id='original-manuscript-'+hash([a,x.workshop,name,facts]).slice(0,32);
 // An advanced subject grade can be preserved only when all of its
 // classified content is included; extra unclassified facts never raise it.
 const subjectGrade=b.facts.every(k=>facts.includes(k))?b.subjectGrade:1;
 const scale=Math.max(1,Math.ceil(facts.length/b.facts.length)),seconds=p.seconds*scale,reading=b.seconds*scale;
 if(!Number.isSafeInteger(seconds)||reading>86400)return null;
 const recipe=structuredClone(r);recipe.creation.manuscript={...b,facts,subjectGrade,seconds:reading};
 return registerOriginalWorkshop(s,a,x.workshop,id,name,recipe,seconds);
}
function validPhysicalComponent(x){
 if(record(x)&&Object.hasOwn(x,'slot')){
  const r=x.requirements;
  return Object.keys(x).every(k=>['slot','property','quantity','requirements','contributor'].includes(k))&&['slot','property','quantity','requirements'].every(k=>Object.hasOwn(x,k))&&(!Object.hasOwn(x,'contributor')||record(x.contributor)&&Object.keys(x.contributor).length===2&&validId(x.contributor.design)&&Number.isSafeInteger(x.contributor.minimumQuality)&&x.contributor.minimumQuality>=1&&x.contributor.minimumQuality<=100)&&validId(x.slot)&&validId(x.property)&&Number.isSafeInteger(x.quantity)&&x.quantity>=1&&record(r)&&(r.component===true?x.quantity===1&&Object.keys(r).every(k=>['component','minimumGrade','properties'].includes(k)):Object.keys(r).every(k=>['unit','category','form','minimumGrade','minimumPurity','minimumCondition','traits','properties'].includes(k))&&validId(r.unit))&&record(r.properties)&&Object.hasOwn(r.properties,x.property)&&Number.isSafeInteger(r.properties[x.property])&&r.properties[x.property]>=1;
 }
 return record(x)&&Object.keys(x).every(k=>['material','property','quantity','interchangeable'].includes(k))&&validId(x.material)&&validId(x.property)&&Number.isSafeInteger(x.quantity)&&x.quantity>=1&&(!Object.hasOwn(x,'interchangeable')||x.interchangeable===true);
}
function physicalComponents(x){
 return x.components??(Object.hasOwn(x,'material')?[{material:x.material,property:x.property,quantity:x.quantity,...(x.interchangeable?{interchangeable:true}:{})}]:[]);
}
function validPhysicalNative(n){
 return record(n)&&Object.keys(n).every(k=>['system','subject','minimum','application','manifestation'].includes(k))&&(!Object.hasOwn(n,'manifestation')||validId(n.manifestation))&&['system','subject','minimum','application'].every(k=>Object.hasOwn(n,k))&&validId(n.system)&&validId(n.subject)&&validId(n.application)&&Number.isSafeInteger(n.minimum)&&n.minimum>=0;
}
function physicalNative(x){return x.native===undefined?[]:Array.isArray(x.native)?x.native:[x.native];}
function validPhysicalDesign(x){
 if(!record(x)||!Object.keys(x).every(k=>['workshop','name','material','property','quantity','parent','native','interchangeable','components','substitutions'].includes(k)))return false;
 const single=['material','property','quantity','interchangeable'].some(k=>Object.hasOwn(x,k));
 if(Object.hasOwn(x,'components')){
  if(single||!Array.isArray(x.components)||!x.components.length||x.components.length>8||!x.components.every(validPhysicalComponent)||new Set(x.components.map(c=>c.property)).size!==x.components.length)return false;
 }else if(single&&!validPhysicalComponent({material:x.material,property:x.property,quantity:x.quantity,...(Object.hasOwn(x,'interchangeable')?{interchangeable:x.interchangeable}:{})}))return false;
 const native=physicalNative(x);
 if(Object.hasOwn(x,'native')&&(!native.length||native.length>8||!native.every(validPhysicalNative)||new Set(native.map(n=>n.system)).size!==native.length))return false;
 const substitutions=x.substitutions??[];
 if(Object.hasOwn(x,'substitutions')&&(!Array.isArray(substitutions)||!substitutions.length||substitutions.length>8||!substitutions.every(v=>record(v)&&Object.keys(v).length===2&&validId(v.slot)&&record(v.requirements)&&Object.keys(v.requirements).every(k=>['unit','category','form','minimumGrade','minimumPurity','minimumCondition','traits','properties'].includes(k))&&validId(v.requirements.unit)&&record(v.requirements.properties))||new Set(substitutions.map(v=>v.slot)).size!==substitutions.length))return false;
 if(!physicalComponents(x).length&&!native.length&&!substitutions.length)return false;
 return (!Object.hasOwn(x,'parent')||typeof x.parent==='string'&&/^original-physical-[a-f0-9]{32}$/.test(x.parent))&&validId(x.workshop)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80;
}
function originalPhysicalPlan(s,a,x){
 if(!validPhysicalDesign(x)||!s.world)return null;
 const actor=s.actors[a],source=s.targets[x.workshop],p=source?.goods,base=s.goods?.recipes[p?.recipe];
 let parent;
 if(x.parent){
  const entity=s.world.entities[x.parent],root=s.targets[entity?.links?.find(l=>l.kind==='target')?.id],target=s.targets[x.parent+'-write'];
  if(!actor?.knowledge.includes('fact-'+x.parent)||entity?.kind!=='manual'||root?.goods?.recipe!==p?.recipe||target?.goods?.recipe!==x.parent||JSON.stringify(target.physical??null)!==JSON.stringify(source?.physical??null))return null;
  parent={id:x.parent,target};
 }
 const r=parent?s.goods?.recipes[parent.id]:base,d=r?.creation,kind=s.goods?.items[Object.keys(r?.outputs??{})[0]]?.kind;
 // Preserve the demonstrated design. A new process can stand on its own;
 // new material properties derive only from actual compatible stock.
 if(!actor?.living?.health.hp||!d||!(['tool','weapon','armor','armour','component'].includes(kind)||d.facility||kind==='medicine'&&d.medicine)||d.process||d.manuscript||d.distinction||d.insight&&!d.medicine||p.kind!=='craft'||!p.uses||x.workshop.startsWith('original-')||source.location!==actor.location||Object.keys(source).some(k=>!['location','progress','goods','physical'].includes(k))||Object.keys(p).some(k=>!['kind','recipe','cost','seconds','dc','uses','requiresKnowledge'].includes(k)))return null;
 const known=k=>actor.knowledge.includes(k);
 if([...(d.knowledge??[]),...(p.requiresKnowledge??[]),...(d.insight?[d.insight]:[])].some(k=>!known(k)))return null;
 if(!Object.values(s.goods.items).some(i=>i.creationRecord?.maker===a&&i.creationRecord.design===(parent?.id??p.recipe)))return null;
 // A medicinal formulation may be adapted or undergo compatible paid
 // native processing, but an unrelated material property does not
 // invent a new healing effect. The original dose law stays intact.
 if(d.medicine&&physicalComponents(x).length)return null;
 const recipe=structuredClone(r);
 if(d.medicine&&d.insight){
  recipe.creation.knowledge=[...new Set([...(d.knowledge??[]),d.insight])];
  delete recipe.creation.insight;
 }
 for(const {slot,requirements} of x.substitutions??[]){
  // Refactor an existing fixed material into a property-defined slot.
  // Preserve quantity, unit, material class, form and every functional
  // dependency; never relax a named contributor or an existing rule.
  const item=s.goods.items[slot],m=item?.material;
  if(!Object.hasOwn(r.inputs,slot)||Object.hasOwn(d.alternatives??{},slot)||Object.hasOwn(d.contributors??{},slot)||!m||item.kind!=='material'||!m.unit||requirements.unit!==m.unit||requirements.form!==m.form||m.category&&requirements.category!==m.category||Object.values(item.appraisal??{}).some(k=>!known(k)))return null;
  const properties=Object.entries(d.properties??{}).filter(([,slots])=>slots.includes(slot)).map(([property])=>property);
  if(!properties.length||properties.some(k=>!Number.isSafeInteger(requirements.properties[k])||requirements.properties[k]<1))return null;
  recipe.creation.alternatives={...(recipe.creation.alternatives??{}),[slot]:structuredClone(requirements)};
 }
 for(const component of physicalComponents(x)){
  if(Object.hasOwn(component,'slot')){
   const {slot,property,quantity,requirements}=component;
   // Property-defined additions need no named exemplar. Their actual
   // qualifying lot, knowledge and expenditure are resolved by crafting.
   if(Object.hasOwn(recipe.inputs,slot)||Object.hasOwn(recipe.creation.properties,property))return null;
   recipe.inputs[slot]=quantity;
   recipe.creation.alternatives={...(recipe.creation.alternatives??{}),[slot]:structuredClone(requirements)};
   recipe.creation.properties[property]=[slot];
   if(component.contributor){
    const c=component.contributor,process=s.goods.recipes[c.design]?.creation;
    // A contributed material is not another actor's borrowed attainment.
    // Require actual independent workmanship through the existing selector
    // and provenance owner. Do not disclose a private process's knowledge.
    if(!contributorDesign(s,c.design,requirements.component===true)||(process.knowledge??[]).some(k=>!known(k)))return null;
    recipe.creation.contributors={...(recipe.creation.contributors??{}),[slot]:structuredClone(c)};
   }
   continue;
  }
  const {material,property,quantity:amount,interchangeable}=component,item=s.goods.items[material],m=item?.material;
  if(!m||item.kind!=='material'||Object.hasOwn(recipe.creation.properties,property)||!Object.hasOwn(m.properties,property)||m.properties[property]<=0||Object.values(item.appraisal??{}).some(k=>!known(k)))return null;
  if(Object.hasOwn(recipe.creation.alternatives??{},material))return null;
  const quantity=(recipe.inputs[material]??0)+amount;
  if(!Number.isSafeInteger(quantity))return null;
  if(interchangeable){
   if(!m.unit||Object.hasOwn(recipe.inputs,material))return null;
   recipe.creation.alternatives={...(recipe.creation.alternatives??{}),[material]:{unit:m.unit,form:m.form,...(m.category?{category:m.category}:{}),properties:{[property]:1}}};
  }
  recipe.inputs[material]=quantity;recipe.creation.properties[property]=[material];
 }
 // Multiple independent native processes can be combined in one paid
 // prototype. The existing convergence owner validates each requirement
 // and settles each resource exactly once through the ordinary craft.
 const native=physicalNative(x);
 if(native.length){
  if(native.some(p=>(d.native??[]).some(n=>n.system===p.system&&(n.subject===p.subject||n.application))))return null;
  recipe.creation.native=[...(d.native??[]),...structuredClone(native)];
  if(!validConvergence(s,recipe)||!nativeCreationReady(s,a,recipe.creation))return null;
 }
 if(!validConvergence(s,recipe))return null;
 const complexity=Math.max(1,physicalComponents(x).length+(x.substitutions?.length??0),native.length);
 recipe.creation.challenge=Math.min(100,d.challenge+10*complexity);
 const seconds=Math.max(p.seconds,parent?.target.goods.seconds??0)*(1+complexity);if(!Number.isSafeInteger(seconds))return null;
 const nativeIdentity=native.map(n=>[n.system,n.subject,n.minimum,n.application,...(n.manifestation?['manifestation',n.manifestation]:[])]);
 const id='original-physical-'+hash([a,x.workshop,x.name.trim(),x.material,x.property,x.quantity,...(parent?[parent.id]:[]),...(native.length>1?['native-processes',nativeIdentity]:nativeIdentity),...(x.interchangeable?['interchangeable']:[]),...(x.components?['components',x.components.map(c=>Object.hasOwn(c,'slot')?['slot',c.slot,c.property,c.quantity,c.requirements,...(c.contributor?['contributor',c.contributor.design,c.contributor.minimumQuality]:[])]:[c.material,c.property,c.quantity,!!c.interchangeable])]:[]),...(x.substitutions?['substitutions',x.substitutions.map(v=>[v.slot,v.requirements])]:[])]).slice(0,32);
 return registerOriginalWorkshop(s,a,x.workshop,id,x.name.trim(),recipe,seconds,parent);
}
// Both established workshops and original designs report the same native
// expenditures from the authoritative craft plan; this is inspection only.
function workshopNativeQuote(recipe,p){
 return recipe?.creation?.native?.some(n=>n.application)?{nativeWork:{...(p.technique?{vital:p.technique.cost}:{}),...(p.soulAccess?{su:p.soulAccess.su}:{}),...(p.arcaneUse?{arcaneMana:p.arcaneUse.cost}:{}),...(p.runicUse?{runicMana:p.runicUse.cost,charge:p.runicUse.charge,wear:p.runicUse.wear}:{}),...(p.dimensional?{sru:p.dimensional.sru,spatialStrain:p.dimensional.strain}:{}),...(p.transmutation?{gcu:p.transmutation.gcu,metabolic:p.transmutation.metabolic,regulatoryStrain:p.transmutation.strain}:{}),...(p.covenant?{cru:p.covenant.cru,covenantStrain:p.covenant.strain}:{}),...(p.mysticism?{sacredCharge:p.mysticism.charge,manifestationUses:1}:{}),...(p.godhood?{deu:p.godhood.deu}:{})}}:{};
}
export function inspectOriginalPhysical(s,actorId,principal,design,materials){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(materials!==undefined&&!validDesignMaterials(materials))return {ready:false,reason:'material-selection'};
 const x=originalPhysicalPlan(s,actorId,design);if(!x)return {ready:false,reason:'physical-design-capability'};
 const recipe=x.state.goods.recipes[x.id];
 // Complete unselected abstract slots from the actor's known owned stock,
 // while retaining explicitly chosen lots. The returned inputs are the
 // exact selection that the ordinary crafting transaction will consume.
 if(Object.entries(recipe.creation.alternatives??{}).some(([slot,r])=>(Object.hasOwn(r,'unit')||r.component===true)&&!Object.hasOwn(materials??{},slot))){
  const selected=chooseNpcCreationMaterials(x.state,recipe,actorId,actorId,{fixed:materials??{}});
  if(selected===null)return {ready:false,reason:'materials-or-tools'};
  materials={...(materials??{}),...selected};
 }
 const inputs={physicalDesign:structuredClone(design),...(materials===undefined?{}:{materials:structuredClone(materials)})},q={actorId,targetId:x.targetId,intent:'craft',inputs},p=planAction(x.state,q,principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,designId:x.id,targetId:x.targetId,intent:'craft',inputs,seconds:p.action.seconds,manaCost:p.action.cost,...workshopNativeQuote(recipe,p)};
}

export function inspectOriginalManuscript(s,actorId,principal,design,materials){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(materials!==undefined&&!validDesignMaterials(materials))return {ready:false,reason:'material-selection'};
 const x=originalManuscriptPlan(s,actorId,design);if(!x)return {ready:false,reason:'manuscript-design-capability'};
 const inputs={manuscriptDesign:structuredClone(design),...(materials===undefined?{}:{materials:structuredClone(materials)})},q={actorId,targetId:x.targetId,intent:'craft',inputs},p=planAction(x.state,q,principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,designId:x.id,targetId:x.targetId,intent:'craft',inputs,seconds:p.action.seconds,manaCost:p.action.cost,subjectGrade:x.state.goods.recipes[x.id].creation.manuscript.subjectGrade};
}
// Reproduction is a paid ordinary craft at a compatible local workshop.
// The inventor's registered manual and successful prototype are authoritative;
// the recipient does not need to invent it again or know a hidden design.
function validReproduction(x){return record(x)&&Object.keys(x).length===2&&validId(x.design)&&validId(x.workshop);}
function reproductionPlan(s,a,x,preview=false){
 if(!validReproduction(x)||!/^original-(physical|manuscript)-[a-f0-9]{32}$/.test(x.design))return null;
 const actor=s.actors[a],manual='fact-'+x.design,entity=s.world?.entities[x.design],recipe=s.goods?.recipes[x.design],original=s.targets[x.design+'-write'],origin=s.targets[entity?.links?.find(l=>l.kind==='target')?.id],source=s.targets[x.workshop],p=source?.goods;
 if(!actor?.living?.health.hp||!actor.knowledge.includes(manual)||entity?.kind!=='manual'||s.world.facts[manual]?.entityId!==x.design||!recipe?.creation?.knowledge?.includes(manual)||original?.goods?.recipe!==x.design||!origin?.goods||!p||p.kind!=='craft'||!p.uses||p.recipe!==origin.goods.recipe||source.secret||source.location!==actor.location||[...(p.requiresKnowledge??[]),...(original.goods.requiresKnowledge??[]),...(recipe.creation.knowledge??[])].some(k=>!actor.knowledge.includes(k))||x.workshop.startsWith('original-')||x.workshop.startsWith('reproduce-')||Object.keys(source).some(k=>!['location','progress','goods','physical'].includes(k))||Object.keys(p).some(k=>!['kind','recipe','cost','seconds','dc','uses','requiresKnowledge'].includes(k)))return null;
 if(!Object.values(s.goods.items).some(i=>i.creationRecord?.design===x.design))return null;
 // Do not replace a physical restriction with a less demanding workshop.
 if(JSON.stringify(original.physical??null)!==JSON.stringify(source.physical??null))return null;
 const targetId='reproduce-'+hash([x.design,x.workshop]).slice(0,32);if(preview)return {id:x.design,targetId};
 const n=structuredClone(s),target={...structuredClone(source),progress:0,goods:{...p,recipe:x.design,uses:1,seconds:Math.max(p.seconds,original.goods.seconds),dc:Math.max(p.dc,original.goods.dc),cost:Math.max(p.cost,original.goods.cost),requiresKnowledge:[...new Set([manual,...(p.requiresKnowledge??[]),...(original.goods.requiresKnowledge??[])])]}};
 if(n.targets[targetId]){
  if(n.targets[targetId].goods.recipe!==x.design||n.targets[targetId].location!==source.location)return null;
  target.progress=n.targets[targetId].progress;n.targets[targetId]=target;
 }else try{applyRegistration(n,{targets:{[targetId]:target}});}catch{return null;}
 n.targets[x.workshop].goods.uses--;
 try{validate(n);}catch{return null;}
 return {id:x.design,targetId,state:n};
}
function localReproductions(s,a){
 const known=s.actors[a].knowledge.filter(k=>/^fact-original-(physical|manuscript)-[a-f0-9]{32}$/.test(k));
 return known.flatMap(k=>{
  const design=k.slice(5),entity=s.world?.entities[design],source=s.targets[entity?.links?.find(l=>l.kind==='target')?.id],recipe=source?.goods?.recipe;
  if(!recipe)return [];
  return Object.entries(s.targets).filter(([id,t])=>!id.startsWith('original-')&&!id.startsWith('reproduce-')&&t.goods?.recipe===recipe&&t.location===s.actors[a].location&&t.goods.uses).flatMap(([workshop])=>{
   const x={design,workshop},p=reproductionPlan(s,a,x,true);return p?[{...p,inputs:{reproduceDesign:x}}]:[];
  });
 });
}
function validOriginalFormula(x){return record(x)&&Object.keys(x).every(k=>['name','components','evolves','sustained'].includes(k))&&(!Object.hasOwn(x,'sustained')||x.sustained===true)&&(!Object.hasOwn(x,'evolves')||validId(x.evolves)&&x.evolves.startsWith('original-spell-'))&&typeof x.name==='string'&&x.name.length<=80&&Array.isArray(x.components)&&x.components.length>=2&&x.components.length<=24&&x.components.every(validId);}
function originalFormulaPlan(s,actorId,x){
 if(!validOriginalFormula(x)||!s.world||!s.actors[actorId]?.living?.health.hp)return null;
 const formula=originalFormula(s,actorId,x.name,x.components,x.sustained===true);if(!formula)return null;
 // Evolve personally proven and actually used grammar into a new native application or sustained circuit.
 if(x.evolves){const parent=s.arcaneSpells?.[x.evolves],entity=s.world.entities[x.evolves];if(!parent||parent.law!==formula.law||!entity?.links.some(k=>k.kind==='actor'&&k.id===actorId)||!s.arcane[actorId].spells[x.evolves]?.proven||!Object.values(s.history).some(({result:r})=>r.success&&r.spellUse?.spell===x.evolves&&r.spellUse.actorId===actorId))return null;formula.evolves=x.evolves;}
 const id='original-spell-'+hash([actorId,formula.law,formula.name,formula.components,...(formula.sustained?['sustained']:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,targetId=id+'-weave';
 if(s.arcaneSpells?.[id]){
  if(!s.actors[actorId].knowledge.includes(manual)||!s.targets[targetId])return null;
  return {id,targetId,state:s};
 }
 // A new name alone is not new magic. Independent rediscovery of an
 // unknown formulation remains possible; already known grammar does not.
 const m=s.arcane[actorId],known=s.actors[actorId].knowledge;
 if(Object.entries(s.arcaneSpells??{}).some(([k,p])=>p.law===formula.law&&(m.spells[k]||p.manual&&known.includes(p.manual))&&!!p.sustained===!!formula.sustained&&JSON.stringify([...p.components].sort())===JSON.stringify(formula.components)))return null;
 const n=structuredClone(s),targets={};formula.manual=manual;
 for(const kind of ['weave','practice','prove'])targets[id+'-'+kind]={location:s.actors[actorId].location,progress:0,arcane:{law:formula.law,kind:kind+'-spell',subject:id,seconds:Math.max(formula.seconds,8),dc:8,...(kind==='practice'?{effort:6}:{})}};
 if(formula.sustained)targets[id+'-sustain']={location:s.actors[actorId].location,progress:0,arcane:{law:formula.law,kind:'sustain-spell',subject:id,seconds:Math.max(formula.seconds,8),dc:8}};
 try{applyRegistration(n,{entities:{[id]:{kind:'manual',name:formula.name,summary:'Original Arcane formula devised by '+s.actors[actorId].living.name+'.',links:[{kind:'actor',id:actorId},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}},facts:{[manual]:{entityId:id,kind:'fact',discovery:'narrative',text:'Original formula '+formula.name+': '+formula.components.join(', ')+'.'}},arcaneSpells:{[id]:formula},targets});applyReveal(n,{actorId,facts:[manual]});validateArcane(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectOriginalFormula(s,actorId,principal,formula){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalFormulaPlan(s,actorId,formula);if(!x)return {ready:false,reason:'formula-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'cultivate-arcane'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,spellId:x.id,targetId:x.targetId,intent:'cultivate-arcane',inputs:{formula:structuredClone(formula)},seconds:p.action.seconds,manaCost:p.action.cost};
}
// A manifestation design is a proposed native action, not a registered
// power grant. The player/GM chooses only the identity and geometry;
// the existing native validators and transaction derive all mechanics.
const arcaneExpressionSeconds={'sustain-spell':8,'guide-projection':3,'coordinate-projection':4,'temper-projection':8,'divide-projection':8,'develop-projection':6,'sever-projection':3,'restore-projection-outlet':6,'raise-release':3,'evolve-release':8,'raise-domain':3,'evolve-domain':8,'raise-world':3,'evolve-world-horizon':8,'develop-application':3,'develop-domain-screen':6,'sever-domain-screen':6,'sever-release-outlet':6,'restore-release-outlet':6,'guide-release-outlet':6,'inscribe-world-layer':6,'overwrite-world-layer':6,'resist-world-layer':6,'forge-personal-law':8,'fracture-terrain':12,'reconstruct-terrain':12,'annihilate-world':12,'mature-manifestation':8};
function validArcaneExpression(x){
 return record(x)&&Object.keys(x).length===3&&Object.keys(x).every(k=>['kind','subject','expression'].includes(k))&&Object.hasOwn(arcaneExpressionSeconds,x.kind)&&validId(x.subject)&&record(x.expression)&&JSON.stringify(x.expression).length<=1500;
}
// Apex expressions reuse the exact existing native target fields. Do
// not accept proposed costs, output, resistance, geography or duration.
function arcaneExpressionFields(x){
 const v=x.expression;
 if(x.kind==='forge-personal-law'){
  if(!Object.keys(v).every(k=>['application','condition'].includes(k))||!validId(v.application)||Object.hasOwn(v,'condition')&&!record(v.condition))return null;
  return {application:v.application,...(v.condition?{condition:structuredClone(v.condition)}:{})};
 }
 if(['fracture-terrain','reconstruct-terrain','annihilate-world'].includes(x.kind)){
  if(!Object.keys(v).every(k=>['scope','application','manifestation'].includes(k))||!validId(v.scope)||!validId(v.application)||Object.hasOwn(v,'manifestation')&&!['domain','world'].includes(v.manifestation))return null;
  return {scope:v.scope,application:v.application,...(v.manifestation?{manifestation:v.manifestation}:{})};
 }
 return {expression:structuredClone(v)};
}
function arcaneExpressionPlan(s,actorId,x){
 const a=s.actors[actorId],m=s.arcane?.[actorId],spell=s.arcaneSpells?.[x?.subject];
 if(!validArcaneExpression(x)||s.embodiedAscension!==true||!a?.living?.health.hp||!m||!s.arcaneLaws[m.law]?.refinementLaw||spell?.law!==m.law)return null;
 const fields=arcaneExpressionFields(x);if(!fields)return null;
 const target={location:a.location,progress:0,arcane:{law:m.law,kind:x.kind,subject:x.subject,...fields,seconds:x.kind==='sustain-spell'?Math.max(arcaneExpressionSeconds[x.kind],spell.seconds):arcaneExpressionSeconds[x.kind],dc:8}};
 const targetId='arcane-expression-'+hash([actorId,target]).slice(0,32);
 const existing=s.targets[targetId];
 if(existing&&hash({...existing,progress:0})!==hash(target))return null;
 const state=existing?s:{...s,targets:{...s.targets,[targetId]:target}};
 try{validateArcane(state);}catch{return null;}
 return {targetId,state};
}
export function inspectArcaneManifestation(s,actorId,principal,expression){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=arcaneExpressionPlan(s,actorId,expression);if(!x)return {ready:false,reason:'manifestation-design-capability'};
 const inputs={arcaneExpression:structuredClone(expression)};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'cultivate-arcane',inputs},principal);
 if(p.reason)return {ready:false,reason:p.reason};
 // The scope list contains only actual surveyed eligible regions. This
 // is a planned release, not guaranteed terrain change or enemy damage.
 const g=p.arcane?.geography;
 return {ready:true,targetId:x.targetId,intent:'cultivate-arcane',inputs,seconds:p.action.seconds,manaCost:p.action.cost,dc:p.action.dc,...(g?{geography:{scope:g.scope,regions:[...g.regions],repair:g.repair,annihilation:g.annihilation===true,preparedOutputPerRegion:g.output,...(g.manifestation?{manifestation:g.manifestation}:{}),...(g.personalWorld?{personalWorld:g.personalWorld}:{}),...(g.horizon?{horizon:g.horizon}:{}),...(g.personalDomain?{personalDomain:g.personalDomain}:{}),...(g.presence?{presence:structuredClone(g.presence)}:{})}}:{})};
}
// Personal Martial adaptations use the same technique definition and
// native study/proof owner. Extend a genuinely known routing through one's
// own completely refined additional pathways; no user-authored damage,
// arbitrary modifier, free mastery or reserved advancement technique.
function validTechniqueDesign(x){
 if(!record(x)||typeof x.name!=='string'||!x.name.trim()||x.name.length>80||!validId(x.application))return false;
 if(x.manifestation==='application')return (Object.keys(x).length===4&&!Object.hasOwn(x,'appearance')||Object.keys(x).length===5&&typeof x.appearance==='string'&&x.appearance.trim().length>0&&x.appearance.length<=240)&&validId(x.template)&&bladeConceptEffects.includes(x.application);
 if(x.manifestation==='concept')return Object.keys(x).length===4&&validId(x.template)&&bladeConceptEffects.includes(x.application);
 if(x.manifestation==='fusion')return (Object.keys(x).length===5&&!Object.hasOwn(x,'form')||Object.keys(x).length===6&&record(x.form)&&Object.keys(x.form).length===2&&x.form.kind==='reliquary'&&typeof x.form.appearance==='string'&&x.form.appearance.trim().length>0&&x.form.appearance.length<=240)&&validId(x.template)&&x.application==='concord'&&Array.isArray(x.components)&&x.components.length>=2&&x.components.length<=bladeConceptEffects.length&&x.components.every(validId)&&new Set(x.components).size===x.components.length;
 if(x.manifestation==='body')return Object.keys(x).length===5&&x.application==='strike'&&Array.isArray(x.pathways)&&x.pathways.length===0&&validBodyForm(x.bodyForm);
 if(Object.hasOwn(x,'manifestation'))return Object.keys(x).length===4&&x.manifestation==='blade'&&x.application==='strike'&&Array.isArray(x.pathways)&&x.pathways.length===0;
 const routing=Object.hasOwn(x,'pathways'),p=routing?x.pathways:x.additionalPathways;
 return (routing?Object.keys(x).length===3&&['reinforcement','projection','focus'].includes(x.application):Object.keys(x).length===4&&validId(x.template))&&Array.isArray(p)&&p.length>=1&&p.length<=4&&p.every(validId)&&new Set(p).size===p.length;
}
function originalTechniquePlan(s,a,x){
 if(!validTechniqueDesign(x)||!s.world||!s.actors[a]?.living?.health.hp)return null;
 const actor=s.actors[a],m=s.martial?.[a],l=s.martialLaws?.[m?.law],source=s.martialTechniques?.[x.template];
 const conceptual=['concept','fusion','application'].includes(x.manifestation),personal=['blade','body'].includes(x.manifestation)||conceptual;
 if(!l?.depth||!m.awake||(!m.depth&&!personal)||personal&&(!s.embodiedAscension||!l.refinementLaw||!m.mc01))return null;
 const independent=Object.hasOwn(x,'pathways'),routed=conceptual?[]:independent?x.pathways:x.additionalPathways;
 if(routed.some(k=>!m.open.includes(k)||!Object.hasOwn(l.depth.refinement,k)||m.depth.refined[k]!==l.depth.refinement[k]))return null;
 let technique,pathways;
 if(conceptual){
  if(source?.personalBlade!==a||source.bladeConcept||m.depth?.techniques[x.template]?.bladeDevelopment!=='mature'||!Object.values(s.history).some(({result:r})=>r.techniqueUse?.technique===x.template&&r.techniqueUse.personalManifestation?.stage==='Mature'&&r.techniqueUse.personalManifestation.application==='intent'&&r.combat?.hit===true))return null;
  const bladeConcept={parent:x.template,effect:x.application,...(x.manifestation==='application'?{shared:true,...(x.appearance?{appearance:x.appearance.trim()}:{})}:{}),...(x.components?{components:[...x.components].sort()}: {}),...(x.form?{form:structuredClone(x.form)}:{})};
  pathways=[];technique={law:m.law,name:x.name.trim(),pathways,sea:false,benchmark:8,vitalCost:12,modifier:1,applications:['projection','intent'],personalBlade:a,bladeConcept};technique.vitalCost=bladeConceptCost(s,technique);
  if(!bladeConceptReady(s,a,technique)||x.form&&!validBladeForm(s,bladeConcept)||x.components&&(!x.components.every(k=>s.martialTechniques[k]?.personalBlade===a&&s.martialTechniques[k].bladeConcept?.parent===x.template&&bladeConceptEffects.includes(s.martialTechniques[k].bladeConcept.effect))||new Set(x.components.map(k=>s.martialTechniques[k].bladeConcept.effect)).size!==x.components.length))return null;
 }else if(personal){
  // Vital Awakening permits shaping force at the body, not independent flight.
  // The personal expression must be separately proven, raised and funded.
  if(x.bodyForm?.evolves&&(!bodyEvolutionReady(s,a,x.bodyForm)||!Object.values(s.history).some(({result:r})=>r.combat?.hit===true&&r.combat.opponent===a&&r.combat.intrinsicProtection?.manifestation?.foundation===x.bodyForm.evolves&&r.combat.intrinsicProtection.absorbed>0)))return null;
  pathways=[];technique={law:m.law,name:x.name.trim(),pathways,sea:false,benchmark:4,vitalCost:2,modifier:1,applications:['strike'],personalBlade:a,...(x.bodyForm?{bodyForm:structuredClone(x.bodyForm)}:{})};
 }else if(independent){
  // Foundational techniques arise from integrated anatomy and intended
  // application, not obligatory possession of someone else's technique.
  // These conservative candidate costs use the same native mastery law.
  if(x.application==='projection'&&!m.depth.sea)return null;
  pathways=[...routed].sort();
  technique={law:m.law,name:x.name.trim(),pathways,sea:x.application==='projection',benchmark:2+2*pathways.length,vitalCost:2+pathways.length,modifier:1+pathways.length,applications:[x.application]};
 }else{
  if(source?.personalBlade||!m.depth.techniques[x.template]?.proven||source?.law!==m.law||!source.applications.includes(x.application)||source.knowledge&&!actor.knowledge.includes(source.knowledge))return null;
  if([...Object.values(l.mc01?.embodiment??{}),...Object.values(l.mc01?.apex??{})].some(z=>z.technique===x.template)||routed.some(k=>source.pathways.includes(k)))return null;
  pathways=[...source.pathways,...routed].sort();
  const extra=routed.length;
  technique={law:m.law,name:x.name.trim(),pathways,sea:source.sea,benchmark:source.benchmark+2*extra,vitalCost:source.vitalCost+extra,modifier:Math.min(100,source.modifier+extra),applications:[x.application]};
 }
 const id='original-technique-'+hash([a,technique.law,technique.name,pathways,x.application,...(x.bodyForm?[x.bodyForm]:[]),...(x.form?[x.form]:[]),...(x.manifestation==='application'?['shared',x.template]:[])]).slice(0,32),manual='fact-'+id,targetId=id+'-study';
 if(s.martialTechniques?.[id])return actor.knowledge.includes(manual)&&s.targets[targetId]&&(!conceptual||JSON.stringify(s.martialTechniques[id].bladeConcept)===JSON.stringify(technique.bladeConcept))?{id,targetId,state:s}:null;
 if(Object.entries(s.martialTechniques??{}).some(([k,p])=>conceptual?p.personalBlade===a&&p.bladeConcept?.parent===x.template&&p.bladeConcept.effect===x.application&&!!p.bladeConcept.shared===(x.manifestation==='application')&&(x.application!=='concord'||JSON.stringify(p.bladeConcept.components)===JSON.stringify([...x.components].sort())&&p.bladeConcept.form?.kind===x.form?.kind):personal?p.personalBlade===a&&!p.bladeConcept&&p.bodyForm?.focus===x.bodyForm?.focus&&p.bodyForm?.evolves===x.bodyForm?.evolves:p.law===m.law&&(m.depth?.techniques[k]||p.knowledge&&actor.knowledge.includes(p.knowledge))&&p.applications.includes(x.application)&&JSON.stringify([...p.pathways].sort())===JSON.stringify(pathways)))return null;
 const n=structuredClone(s),targets={};technique.knowledge=manual;
 for(const kind of ['study','prove'])targets[id+'-'+kind]={location:actor.location,progress:0,martial:{law:m.law,kind:kind+'-technique',subject:id,seconds:8,cost:0,dc:8,vitalCost:technique.vitalCost,...(kind==='study'?{effort:2}:{})}};
 try{
  applyRegistration(n,{entities:{[id]:{kind:'manual',name:technique.name,summary:(personal?'Personal Martial manifestation foundation developed by ':'Personal Martial routing developed by ')+actor.living.name+'.',links:[{kind:'actor',id:a}]}},facts:{[manual]:{entityId:id,kind:'fact',discovery:'narrative',text:(personal?'Personal blade manifestation foundation ':'Personal technique ')+technique.name+': '+(conceptual?(x.manifestation==='application'?'developed application ':'conceptual ')+x.application+' of '+source.name:personal?'contact-bound Vital Force shaping':pathways.join(', '))+'; '+x.application+'.'}},martialTechniques:{[id]:technique},targets});
  applyReveal(n,{actorId:a,facts:[manual]});validateMartial(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
function gmPersonalBladeDesign(s,a,principal,design){return gmAuthorized(s,principal)&&s.actors[a]?.controller==='world'&&!!s.actors[a].agency&&validTechniqueDesign(design)&&['blade','body','concept','fusion','application'].includes(design.manifestation);}
export function inspectOriginalTechnique(s,actorId,principal,design){
 validate(s);if(!gmPersonalBladeDesign(s,actorId,principal,design)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalTechniquePlan(s,actorId,design);if(!x)return {ready:false,reason:'technique-design-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'cultivate-martial'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,techniqueId:x.id,targetId:x.targetId,intent:'cultivate-martial',inputs:{techniqueDesign:structuredClone(design)},seconds:p.action.seconds,vitalCost:p.martial.p.vitalCost};
}
// A Soul practitioner can devise a focused perception method from an
// observation they actually resolved. The method routes two additional
// opened facets for finer control, paying extra SU through the Soul owner.
const soulPresenceMinimum={projection:9,incarnation:10,split:11,domain:12,astral:17};
function validSoulMethod(x){return record(x)&&Object.keys(x).every(k=>['name','template','facets','personal','evolves','form'].includes(k))&&(!Object.hasOwn(x,'form')||x.personal===true&&Object.hasOwn(soulPresenceMinimum,x.form))&&(!Object.hasOwn(x,'evolves')||x.personal===true&&validId(x.evolves)&&x.evolves.startsWith('original-soul-'))&&(!Object.hasOwn(x,'personal')||x.personal===true)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&Array.isArray(x.facets)&&(x.personal?x.facets.length>=1&&x.facets.length<=4:x.facets.length===2)&&new Set(x.facets).size===x.facets.length&&x.facets.every(k=>typeof k==='string'&&(x.personal?/^facet-(?:[1-9]|1[012])$/:/^facet-(?:[3-9]|1[012])$/).test(k));}
function ordinarySoulObservation(t,astral=false){return !!t?.context&&!!t.soulAccess&&Object.keys(t).every(k=>['location','progress','context','soulAccess'].includes(k))&&Object.keys(t.soulAccess).every(k=>['law','minimum','su',...(astral?['form']:[])].includes(k))&&(astral?t.soulAccess.form==='astral'&&!t.context.cost:!t.soulAccess.form)&&t.context.requiresKnowledge.length>0&&t.context.successFacts.length>0;}
function soulSignatureEvolution(s,a,parent,focus,form){
 const t=s.targets[parent+'-prove'],old=t?.soulAccess?.focus;
 return t?.soulAccess?.personal===a&&!!old&&old.every(k=>focus.includes(k))&&(focus.length>old.length&&form===t.soulAccess.form||!!form&&!t.soulAccess.form||form==='astral'&&t.soulAccess.form!=='astral'||({incarnation:'projection',split:'incarnation',domain:'split'})[form]===t.soulAccess.form&&!!t.soulAccess.form)&&soulMethodProven(s,a,parent)&&Object.values(s.history).some(({result:r})=>r.success&&r.personalExpression?.actorId===a&&r.personalExpression.method===parent&&r.personalExpression.practical);
}
function originalSoulMethodPlan(s,a,x){
 if(!validSoulMethod(x)||!s.world)return null;
 const actor=s.actors[a],m=s.souls?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||m.proofs.length<(x.personal?2:3)||!ordinarySoulObservation(source,x.form==='astral')||source.context.actorId!==a||(x.form==='astral'?!remoteSoulAction(s,{actorId:a,intent:'attempt'},source):source.location!==actor.location)||source.soulAccess.law!==m.law||source.progress<1||source.context.uses!==0||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k))||x.facets.some(k=>!m.open.includes(k)))return null;
 const focus=[...x.facets].sort();
 if(x.evolves&&(!soulSignatureEvolution(s,a,x.evolves,focus,x.form)||!source.context.successFacts.some(k=>!s.targets[x.evolves+'-prove'].context.requiresKnowledge.includes(k))))return null;
 const id='original-soul-'+hash([a,m.law,x.name.trim(),focus,...(x.form?['presence',x.form]:[]),...(x.personal?['personal']:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof='fact-'+id+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-soul-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.soulAccess?.law===m.law&&!!t.soulAccess.personal===!!x.personal&&t.soulAccess.form===x.form&&JSON.stringify(t.soulAccess.focus)===JSON.stringify(focus)))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target=existing?{...structuredClone(existing),progress:0,context:{...existing.context,uses:1}}:{location:source.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' through a focused spiritual observation',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},soulAccess:{...source.soulAccess,minimum:Math.max(x.personal?2:3,source.soulAccess.minimum,soulPresenceMinimum[x.form]??0),focus,...(x.personal?{personal:a}:{}),...(x.form?{form:x.form}:{})}};
 const n=structuredClone(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal Soul perception method devised by '+actor.living.name+'.',links:[{kind:'actor',id:a},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}},facts:{[manual]:{entityId:id,text:'Focus spiritual perception through '+focus.join(' and ')+'.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The focused perception method has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateSoul(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
function gmNativePractitioner(s,a,principal){return gmAuthorized(s,principal)&&s.actors[a]?.controller==='world'&&!!s.actors[a].agency;}
function gmPersonalMethod(s,a,principal,design){return design?.personal===true&&gmNativePractitioner(s,a,principal);}
export function inspectSoulMethod(s,actorId,principal,design){
 validate(s);if(!gmPersonalMethod(s,actorId,principal,design)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalSoulMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'soul-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{soulMethod:structuredClone(design)},seconds:p.action.seconds,suCost:p.soulAccess.su};
}
// A received manual describes the method; only a successful personal
// demonstration establishes capability. A fact alone is not a proof.

function validSoulStudy(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-soul-')&&validId(x.template);}
function soulStudyPlan(s,a,x){
 if(!validSoulStudy(x))return null;
 const actor=s.actors[a],m=s.souls?.[a],source=s.targets[x.template],id=x.method,method=s.targets[id+'-prove'],manual='fact-'+id,proof='fact-'+id+'-proven';
 if(!actor?.living?.health.hp||!m||!method?.soulAccess?.focus||method.soulAccess.personal||!soulMethodProven(s,method.context.actorId,id)||!actor.knowledge.includes(manual)||soulMethodProven(s,a,id)||!ordinarySoulObservation(source)||source.context.actorId!==a||source.location!==actor.location||source.soulAccess.law!==m.law||method.soulAccess.law!==m.law||source.progress<1||source.context.uses!==0||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k))||m.proofs.length<method.soulAccess.minimum||method.soulAccess.focus.some(k=>!m.open.includes(k)))return null;
 const targetId=id+'-learn-'+hash([a,s.revision]).slice(0,20);
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Personally demonstrate the received Soul method',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},soulAccess:{...source.soulAccess,minimum:Math.max(source.soulAccess.minimum,method.soulAccess.minimum),focus:[...method.soulAccess.focus]}};
 const n=structuredClone(s);
 try{applyRegistration(n,{targets:{[targetId]:target}});validateSoul(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectSoulStudy(s,actorId,principal,study){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const x=soulStudyPlan(s,actorId,study);if(!x)return {ready:false,reason:'soul-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{soulStudy:structuredClone(study)},seconds:p.action.seconds,suCost:p.soulAccess.su};
}
function planSoulMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.soulMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'soul-method-capability'};
 if(!validId(id)||!id.startsWith('original-soul-')||!actor?.living?.health.hp||!practicalNativeTask(t,x=>ordinarySoulObservation(x,method?.soulAccess?.form==='astral'))||t.context.actorId!==a||(method?.soulAccess?.form==='astral'?!remoteSoulAction(s,{actorId:a,intent:'attempt'},t):t.location!==actor.location)||!method?.soulAccess?.focus||method.soulAccess.law!==t.soulAccess.law||!soulMethodProven(s,a,id))return bad;
 const target={...t,soulAccess:{...t.soulAccess,minimum:Math.max(t.soulAccess.minimum,method.soulAccess.minimum),focus:[...method.soulAccess.focus],...(method.soulAccess.personal?{personal:method.soulAccess.personal}:{}),...(method.soulAccess.form?{form:method.soulAccess.form}:{})}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateSoul(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectSoulMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'soul-method-capability'};
 const inputs={soulMethodApplication:methodId},p=planSoulMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,suCost:p.soulAccess.su};
}
// An evolved signature must carry forward a personally demonstrated,
 // practically applied expression. Native proof and anatomy still gate the
 // new operation. A change of name or additional numerical output is not evolution.
function signatureParent(s,a,id,field,from){
 const t=s.targets[id+'-prove'];
 return !!t&&t[field]?.personal===a&&t[field].application===from&&
 (field==='dimensionalUse'?spatialMethodProven(s,a,id):genesisMethodProven(s,a,id))&&
 Object.values(s.history).some(({result:r})=>r.success&&r.personalExpression?.actorId===a&&r.personalExpression.method===id&&r.personalExpression.practical);
}
// Personal spatial routing is an adaptation of an already mastered
// anchored application. The native lattice and anchor own feasibility.
function validSpatialMethod(x){return record(x)&&Object.keys(x).every(k=>['name','template','junctions','personal','evolves'].includes(k))&&(!Object.hasOwn(x,'evolves')||x.personal===true&&validId(x.evolves)&&x.evolves.startsWith('original-spatial-'))&&(!Object.hasOwn(x,'personal')||x.personal===true)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&Array.isArray(x.junctions)&&(x.junctions.length===2||x.personal===true&&x.junctions.length===3)&&new Set(x.junctions).size===x.junctions.length&&x.junctions.every(k=>typeof k==='string'&&(/^junction-[0-9]+$/.test(k)||x.personal&&/^axis-[1-6]$/.test(k)));}
function ordinarySpatialApplication(t,personal=false){return !!t?.context&&!!t.dimensionalUse&&Object.keys(t).every(k=>['location','progress','context','dimensionalUse'].includes(k))&&Object.keys(t.dimensionalUse).every(k=>['law','application','anchor'].includes(k))&&(personal?['orient','weave','fold']:['weave','fold']).includes(t.dimensionalUse.application);}
// Evolving the same operation into a redundant route is a distinct control
// capability: the native owner must fund it and actually buffer strain/wear.
function spatialSignatureEvolution(s,a,parent,application,routing){
 const previous=s.targets[parent+'-prove']?.dimensionalUse;
 if(previous?.application===application)return routing.length>previous.routing?.length&&previous.routing.every(k=>routing.includes(k))&&signatureParent(s,a,parent,'dimensionalUse',application);
 return signatureParent(s,a,parent,'dimensionalUse',application==='weave'?'orient':application==='fold'?'weave':null);
}
function originalSpatialMethodPlan(s,a,x){
 if(!validSpatialMethod(x)||!s.world)return null;
 const actor=s.actors[a],m=s.dimensional?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||!ordinarySpatialApplication(source,x.personal===true)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.dimensionalUse.law!==m.law||!m.proofs.includes(source.dimensionalUse.application)||x.junctions.some(k=>!m.open.includes(k))||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const routing=[...x.junctions].sort(),application=source.dimensionalUse.application;if(routing.some(k=>!(application==='orient'?/^axis-[1-6]$/:/^junction-[0-9]+$/).test(k)))return null;
 if(x.evolves&&!spatialSignatureEvolution(s,a,x.evolves,application,routing))return null;
 const id='original-spatial-'+hash([a,m.law,application,x.name.trim(),routing,...(x.personal?['personal']:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-spatial-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.dimensionalUse?.law===m.law&&t.dimensionalUse.application===application&&!!t.dimensionalUse.personal===!!x.personal&&JSON.stringify(t.dimensionalUse.routing)===JSON.stringify(routing)))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' through an attuned spatial anchor',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},dimensionalUse:{...source.dimensionalUse,routing,...(x.personal?{personal:a}:{})}};
 const n=structuredClone(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal spatial routing devised by '+actor.living.name+'.',links:[{kind:'actor',id:a},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}},facts:{[manual]:{entityId:id,text:'Route '+application+' through '+routing.join(' and ')+'.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The spatial routing method has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateDimensional(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
export function inspectSpatialMethod(s,actorId,principal,design){
 validate(s);if(!gmPersonalMethod(s,actorId,principal,design)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalSpatialMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'spatial-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{spatialMethod:structuredClone(design)},seconds:p.action.seconds,sruCost:p.dimensional.sru,strain:p.dimensional.strain};
}

function validSpatialStudy(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-spatial-')&&validId(x.template);}
function spatialStudyPlan(s,a,x){
 if(!validSpatialStudy(x))return null;
 const actor=s.actors[a],m=s.dimensional?.[a],source=s.targets[x.template],id=x.method,method=s.targets[id+'-prove'],manual='fact-'+id,proof=manual+'-proven';
 if(!actor?.living?.health.hp||!m||!method?.dimensionalUse?.routing||method.dimensionalUse.personal||!spatialMethodProven(s,method.context.actorId,id)||!actor.knowledge.includes(manual)||spatialMethodProven(s,a,id)||!ordinarySpatialApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.dimensionalUse.law!==m.law||method.dimensionalUse.law!==m.law||source.dimensionalUse.application!==method.dimensionalUse.application||!m.proofs.includes(source.dimensionalUse.application)||method.dimensionalUse.routing.some(k=>!m.open.includes(k))||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const targetId=id+'-learn-'+hash([a,s.revision]).slice(0,20);
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Personally demonstrate the received spatial routing',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},dimensionalUse:{...source.dimensionalUse,routing:[...method.dimensionalUse.routing]}};
 const n=structuredClone(s);
 try{applyRegistration(n,{targets:{[targetId]:target}});validateDimensional(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectSpatialStudy(s,actorId,principal,study){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const x=spatialStudyPlan(s,actorId,study);if(!x)return {ready:false,reason:'spatial-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{spatialStudy:structuredClone(study)},seconds:p.action.seconds,sruCost:p.dimensional.sru,strain:p.dimensional.strain};
}
function planSpatialMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.spatialMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'spatial-method-capability'};
 if(!validId(id)||!id.startsWith('original-spatial-')||!actor?.living?.health.hp||!practicalNativeTask(t,x=>ordinarySpatialApplication(x,!!method?.dimensionalUse?.personal))||t.context.actorId!==a||t.location!==actor.location||!method?.dimensionalUse?.routing||method.dimensionalUse.law!==t.dimensionalUse.law||method.dimensionalUse.application!==t.dimensionalUse.application||!spatialMethodProven(s,a,id))return bad;
 const target={...t,dimensionalUse:{...t.dimensionalUse,routing:[...method.dimensionalUse.routing],...(method.dimensionalUse.personal?{personal:method.dimensionalUse.personal}:{})}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateDimensional(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectSpatialMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'spatial-method-capability'};
 const inputs={spatialMethodApplication:methodId},p=planSpatialMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,sruCost:p.dimensional.sru,strain:p.dimensional.strain};
}
// Genesis methods couple independently opened biological structures rather
// than borrowing a spell grammar or spatial lattice.
function validGenesisMethod(x){return record(x)&&Object.keys(x).every(k=>['name','template','node','channel','personal','evolves'].includes(k))&&(!Object.hasOwn(x,'evolves')||x.personal===true&&validId(x.evolves)&&x.evolves.startsWith('original-genesis-'))&&(!Object.hasOwn(x,'personal')||x.personal===true)&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&typeof x.node==='string'&&/^cellular-node-[0-9]+$/.test(x.node)&&typeof x.channel==='string'&&/^metabolic-channel-[0-9]+$/.test(x.channel);}
function ordinaryGenesisApplication(t,personal=false){return !!t?.context&&(personal?['perceive','cellular','metamorphic'].includes(t.transmutationUse?.application):t.transmutationUse?.application==='cellular')&&Object.keys(t).every(k=>['location','progress','context','transmutationUse'].includes(k))&&Object.keys(t.transmutationUse).every(k=>['law','application'].includes(k));}
function originalGenesisMethodPlan(s,a,x){
 if(!validGenesisMethod(x)||!s.world)return null;
 const actor=s.actors[a],m=s.transmutation?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||!ordinaryGenesisApplication(source,x.personal===true)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.transmutationUse.law!==m.law||!m.proofs.includes({perceive:'attunement',cellular:'cellular',metamorphic:'metamorphosis'}[source.transmutationUse.application])||![x.node,x.channel].every(k=>m.open.includes(k))||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const application=source.transmutationUse.application,previous=application==='cellular'?'perceive':application==='metamorphic'?'cellular':null;
 if(application==='metamorphic'&&!x.evolves)return null;
 if(x.evolves&&(!previous||!signatureParent(s,a,x.evolves,'transmutationUse',previous)))return null;
 // Transform the already demonstrated personal coupling into a controlled
 // expression of the actual, separately activated metamorphic form.
 if(application==='metamorphic'){const parent=s.targets[x.evolves+'-prove'].transmutationUse.coupling;if(parent.node!==x.node||parent.channel!==x.channel)return null;}
 const coupling={node:x.node,channel:x.channel},id='original-genesis-'+hash([a,m.law,x.name.trim(),coupling,...(x.personal?['personal',source.transmutationUse.application]:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-genesis-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.transmutationUse?.law===m.law&&t.transmutationUse.application===source.transmutationUse.application&&!!t.transmutationUse.personal===!!x.personal&&t.transmutationUse.coupling?.node===x.node&&t.transmutationUse.coupling?.channel===x.channel))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+(source.transmutationUse.application==='perceive'?' through focused vital perception':source.transmutationUse.application==='metamorphic'?' through active metamorphic regulation':' through controlled cellular manipulation'),dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},transmutationUse:{...source.transmutationUse,coupling,...(x.personal?{personal:a}:{})}};
 const n=structuredClone(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal cellular method devised by '+actor.living.name+'.',links:[{kind:'actor',id:a},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}},facts:{[manual]:{entityId:id,text:'Couple '+x.node+' with '+x.channel+'.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The cellular coupling has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateTransmutation(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
export function inspectGenesisMethod(s,actorId,principal,design){
 validate(s);if(!gmPersonalMethod(s,actorId,principal,design)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalGenesisMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'genesis-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{genesisMethod:structuredClone(design)},seconds:p.action.seconds,gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain};
}

function validGenesisStudy(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-genesis-')&&validId(x.template);}
function genesisStudyPlan(s,a,x){
 if(!validGenesisStudy(x))return null;
 const actor=s.actors[a],m=s.transmutation?.[a],source=s.targets[x.template],id=x.method,method=s.targets[id+'-prove'],manual='fact-'+id,proof=manual+'-proven',coupling=method?.transmutationUse?.coupling;
 if(!actor?.living?.health.hp||!m||!coupling||method.transmutationUse.personal||!genesisMethodProven(s,method.context.actorId,id)||!actor.knowledge.includes(manual)||genesisMethodProven(s,a,id)||!ordinaryGenesisApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.transmutationUse.law!==m.law||method.transmutationUse.law!==m.law||!m.proofs.includes('cellular')||![coupling.node,coupling.channel].every(k=>m.open.includes(k))||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const targetId=id+'-learn-'+hash([a,s.revision]).slice(0,20);
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Personally demonstrate the received cellular coupling',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},transmutationUse:{...source.transmutationUse,coupling:{...coupling}}};
 const n=structuredClone(s);
 try{applyRegistration(n,{targets:{[targetId]:target}});validateTransmutation(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectGenesisStudy(s,actorId,principal,study){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const x=genesisStudyPlan(s,actorId,study);if(!x)return {ready:false,reason:'genesis-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{genesisStudy:structuredClone(study)},seconds:p.action.seconds,gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain};
}
function planGenesisMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.genesisMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'genesis-method-capability'};
 if(!validId(id)||!id.startsWith('original-genesis-')||!actor?.living?.health.hp||!practicalNativeTask(t,x=>ordinaryGenesisApplication(x,!!method?.transmutationUse?.personal))||t.context.actorId!==a||t.location!==actor.location||!method?.transmutationUse?.coupling||method.transmutationUse.law!==t.transmutationUse.law||method.transmutationUse.application!==t.transmutationUse.application||!genesisMethodProven(s,a,id))return bad;
 const target={...t,transmutationUse:{...t.transmutationUse,coupling:{...method.transmutationUse.coupling},...(method.transmutationUse.personal?{personal:method.transmutationUse.personal}:{})}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateTransmutation(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectGenesisMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'genesis-method-capability'};
 const inputs={genesisMethodApplication:methodId},p=planGenesisMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain};
}
// A personal sacred manifestation shapes already granted authority. It never
// manufactures a new patron grant, advances Consecration, or targets another actor.
function validMysticMethod(x){return record(x)&&Object.keys(x).length===3&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&Number.isSafeInteger(x.focus)&&x.focus>=1&&x.focus<=3;}
function ordinaryMysticApplication(t){return !!t?.context&&t.mysticismUse?.mode==='manifestation'&&Object.keys(t).every(k=>['location','progress','context','mysticismUse'].includes(k))&&Object.keys(t.mysticismUse).every(k=>['law','site','mode'].includes(k));}
function validMysticEvolution(x){return validMysticMethod(x)||record(x)&&Object.keys(x).length===4&&validId(x.evolves)&&validMysticMethod({name:x.name,template:x.template,focus:x.focus});}
function originalMysticMethodPlan(s,a,x){
 if(!validMysticEvolution(x)||!s.world)return null;
 const actor=s.actors[a],m=s.mysticism?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||!ordinaryMysticApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.mysticismUse.law!==m.law||!m.proofs.includes('Divine Manifestation')||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const h=x.evolves?s.history[x.evolves]?.result:null,early=h?.mysticism?.personalBenediction;
 if(x.evolves&&(!h?.success||early?.owner!==a||early.patron!==m.patron||early.site!==source.mysticismUse.site||early.focus!==x.focus))return null;
 const id='original-mystic-'+hash([a,m.law,source.mysticismUse.site,x.name.trim(),x.focus,...(x.evolves?[x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-mystic-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.mysticismUse?.law===m.law&&t.mysticismUse.site===source.mysticismUse.site&&t.mysticismUse.focus===x.focus))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' by concentrating an active sacred manifestation',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},mysticismUse:{...source.mysticismUse,focus:x.focus}};
 const n=structuredClone(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal sacred manifestation devised by '+actor.living.name+'.'+(early?' Evolved from the demonstrated benediction '+early.name+' under the same patron.':''),links:[{kind:'actor',id:a}]}},facts:{[manual]:{entityId:id,text:'Concentrate '+x.focus+' units of sacred charge into an independently granted manifestation.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The personal sacred manifestation has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateMysticism(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
export function inspectMysticMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalMysticMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'mystic-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{mysticMethod:structuredClone(design)},seconds:p.action.seconds,chargeCost:p.mysticism.charge};
}
function mysticMethodProven(s,a,id){
 const actor=s.actors[a],proof='fact-'+id+'-proven',method=s.targets[id+'-prove'],focus=method?.mysticismUse?.focus;
 return Number.isSafeInteger(focus)&&!!actor?.knowledge.includes('fact-'+id)&&actor.knowledge.includes(proof)&&Object.entries(s.targets).some(([k,t])=>k.startsWith(id+'-')&&t.context?.actorId===a&&t.progress>0&&t.context.successFacts.includes(proof)&&t.mysticismUse?.law===method.mysticismUse.law&&t.mysticismUse.site===method.mysticismUse.site&&t.mysticismUse.mode==='manifestation'&&t.mysticismUse.focus===focus);
}
function validMysticStudy(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-mystic-')&&validId(x.template);}
function mysticStudyPlan(s,a,x){
 if(!validMysticStudy(x))return null;
 const actor=s.actors[a],m=s.mysticism?.[a],source=s.targets[x.template],id=x.method,method=s.targets[id+'-prove'],manual='fact-'+id,proof=manual+'-proven',focus=method?.mysticismUse?.focus;
 if(!actor?.living?.health.hp||!m||!Number.isSafeInteger(focus)||!mysticMethodProven(s,method.context.actorId,id)||!actor.knowledge.includes(manual)||mysticMethodProven(s,a,id)||!ordinaryMysticApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.mysticismUse.law!==m.law||method.mysticismUse.law!==m.law||source.mysticismUse.site!==method.mysticismUse.site||!m.proofs.includes('Divine Manifestation')||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 const targetId=id+'-learn-'+hash([a,s.revision]).slice(0,20);
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Personally demonstrate the received sacred concentration',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual])],successFacts:[proof]},mysticismUse:{...source.mysticismUse,focus}};
 const n=structuredClone(s);
 try{applyRegistration(n,{targets:{[targetId]:target}});validateMysticism(n);validateRegistry(n);}catch{return null;}
 return {id,targetId,state:n};
}
export function inspectMysticStudy(s,actorId,principal,study){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const x=mysticStudyPlan(s,actorId,study);if(!x)return {ready:false,reason:'mystic-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{mysticStudy:structuredClone(study)},seconds:p.action.seconds,chargeCost:p.mysticism.charge};
}
function planMysticMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.mysticMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'mystic-method-capability'};
 if(!validId(id)||!id.startsWith('original-mystic-')||!actor?.living?.health.hp||!practicalNativeTask(t,x=>ordinaryMysticApplication(x)||x.mysticismUse?.mode==='incarnation'&&Object.keys(x).every(k=>['location','progress','context','mysticismUse'].includes(k))&&Object.keys(x.mysticismUse).every(k=>['law','site','mode'].includes(k)))||t.context.actorId!==a||t.location!==actor.location||!method?.mysticismUse?.focus||method.mysticismUse.law!==t.mysticismUse.law||method.mysticismUse.site!==t.mysticismUse.site||!mysticMethodProven(s,a,id))return bad;
 const target={...t,mysticismUse:{...t.mysticismUse,focus:method.mysticismUse.focus}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateMysticism(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectMysticMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'mystic-method-capability'};
 const inputs={mysticMethodApplication:methodId},p=planMysticMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,chargeCost:p.mysticism.charge};
}
// Cooperative invention has a paid ordinary drafting action followed by a
// separate spirit-owned authorization and native demonstration. No approval
// or proof is issued by registering the draft.
function ordinaryCovenantApplication(t){return !!t?.context&&['cooperative','projection','embodiment'].includes(t.covenantUse?.mode)&&Object.keys(t).every(k=>['location','progress','context','covenantUse'].includes(k))&&Object.keys(t.covenantUse).every(k=>['law','pact','mode'].includes(k));}
function validCovenantDesign(x){
 return validMysticMethod(x)||record(x)&&Object.keys(x).length===4&&((validId(x.source)&&x.source.startsWith('original-covenant-'))||(validId(x.evolves)&&x.evolves.startsWith('original-covenant-')))&&!(Object.hasOwn(x,'source')&&Object.hasOwn(x,'evolves'))&&Object.keys(x).every(k=>['name','template','focus','source','evolves'].includes(k))&&validMysticMethod({name:x.name,template:x.template,focus:x.focus});
}
// Conventional delivery requires its actual attained proof; congenital
// projection may be developed after a real earlier inherited application.
function covenantMethodDelivery(s,a,m,p,b){
 if(!m||!p||!b||!s.actors[b.spirit]?.living?.health.hp)return false;
 const local=s.actors[a].location===s.actors[b.spirit].location;
 const proof={cooperative:'coordination',projection:'projection',embodiment:'embodiment'}[p.mode];
 return (p.mode==='projection'?!local:local)&&(m.proofs.includes(proof)||p.mode==='projection'&&naturalProjection(s,a,s.covenantLaws[m.law],m))&&(p.mode!=='embodiment'||b.state?.embodied);
}
function originalCovenantMethodPlan(s,a,x){
 if(!validCovenantDesign(x)||!s.world)return null;
 const actor=s.actors[a],m=s.covenant?.[a],source=s.targets[x.template],p=source?.covenantUse,b=s.covenantPacts?.[p?.pact];
 if(!actor?.living?.health.hp||!covenantMethodDelivery(s,a,m,p,b)||!ordinaryCovenantApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||p.law!==m.law||b?.initiator!==a||b.state?.status!=='fulfilled'||!b.state.channeled||!b.state.extended||b.state.until<=s.time||[b.fact,...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 // A transmitted design is an intellectual precedent only. Adapt it
 // to the learner's own demonstrated pact, and earn a separate proof.
 const parent=x.source?s.targets[x.source+'-prove']:null;
 if(x.source&&(!parent||parent.context.actorId===a||parent.covenantUse.law!==p.law||parent.covenantUse.mode!==p.mode||parent.covenantUse.focus!==x.focus||!actor.knowledge.includes('fact-'+x.source)||!covenantMethodProven(s,parent.context.actorId,x.source)))return null;
 const earlier=x.evolves?s.targets[x.evolves+'-prove']:null;
 if(x.evolves&&(!earlier||earlier.context.actorId!==a||earlier.covenantUse.pact!==p.pact||earlier.covenantUse.focus!==x.focus||earlier.covenantUse.mode!==({projection:'cooperative',embodiment:'projection'})[p.mode]||!covenantMethodProven(s,a,x.evolves)))return null;
 const id='original-covenant-'+hash([a,p.law,p.pact,x.name.trim(),x.focus,...(p.mode==='cooperative'?[]:[p.mode]),...(x.source?[x.source]:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first],pending=Object.entries(s.targets).find(([k,t])=>k.startsWith(id+'-')&&t.covenantUse?.method===id&&t.context.uses===1);
 if(existing&&pending&&actor.knowledge.includes(manual))return null;
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-covenant-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.covenantUse?.pact===p.pact&&t.covenantUse.mode===p.mode&&t.covenantUse.focus===x.focus))return null;
 const suffix=existing?'-'+s.revision:'',targetId=id+'-draft'+suffix,prototypeId=pending?.[0]??(existing?id+'-retry'+suffix:first),authorizationId=prototypeId+'-authorize';
 const requirements=[...new Set([b.fact,...source.context.requiresKnowledge,...source.context.successFacts,...(x.source?['fact-'+x.source]:[]),...(x.evolves?['fact-'+x.evolves,'fact-'+x.evolves+'-proven']:[])])];
 const draft={location:actor.location,progress:0,context:{actorId:a,description:'Design '+x.name.trim()+' for '+p.mode+' manifestation',dc:8,cost:2,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:requirements,successFacts:[manual]}};
 const targets={[targetId]:draft};
 if(!pending){
  targets[prototypeId]={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' with independent spirit permission',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...requirements,manual],successFacts:[proof]},covenantUse:{...p,method:id,focus:x.focus}};
  targets[authorizationId]={location:s.actors[b.spirit].location,progress:0,covenant:{law:p.law,kind:p.mode==='projection'?'project-spirit':'authorize-technique',subject:p.pact,target:prototypeId,seconds:4,dc:8}};
 }
 const n=structuredClone(s);
 try{
  const additions={targets};
  if(!existing){additions.entities={[id]:{kind:'manual',name:x.name.trim(),summary:'Cooperative manifestation design by '+actor.living.name+'. Requires independent agreement from '+s.actors[b.spirit].living.name+'.',links:[{kind:'actor',id:a},{kind:'actor',id:b.spirit},...(x.source?[{kind:'entity',id:x.source}]:[]),...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]}};additions.facts={[manual]:{entityId:id,text:'A cooperative concentration of '+x.focus+' investments; each use requires specific spirit consent.',kind:'fact',discovery:'resolved'},[proof]:{entityId:id,text:'The cooperative design has been successfully demonstrated.',kind:'fact',discovery:'resolved'}};}
  applyRegistration(n,additions);validateCovenant(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,prototypeId,authorizationId,state:n};
}
export function inspectCovenantMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalCovenantMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'covenant-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,prototypeId:x.prototypeId,authorizationId:x.authorizationId,intent:'attempt',inputs:{covenantMethod:structuredClone(design)},seconds:p.action.seconds,manaCost:p.action.cost,requiresIndependentPermission:true};
}
// A proven cooperative method is prepared against a genuine unused
// ordinary application. The preparation consumes only the practitioner's
// time and mana; the spirit must independently authorize the exact alias.
function validCovenantReuse(x){return record(x)&&Object.keys(x).length===2&&validId(x.method)&&x.method.startsWith('original-covenant-')&&validId(x.template);}
function covenantReusePlan(s,a,x){
 if(!validCovenantReuse(x))return null;
 const actor=s.actors[a],m=s.covenant?.[a],source=s.targets[x.template],root=s.targets[x.method+'-prove'],p=root?.covenantUse,b=s.covenantPacts?.[p?.pact],manual='fact-'+x.method,proof=manual+'-proven';
 if(!actor?.living?.health.hp||!covenantMethodDelivery(s,a,m,p,b)||!ordinaryCovenantApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.context.uses!==1||!Object.keys(source.context).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts'].includes(k))||p?.method!==x.method||root.context.actorId!==a||source.covenantUse.law!==p.law||source.covenantUse.pact!==p.pact||source.covenantUse.mode!==p.mode||b?.initiator!==a||b.state?.status!=='fulfilled'||b.state.until<=s.time||[b.fact,manual,proof,...source.context.requiresKnowledge].some(k=>!actor.knowledge.includes(k))||!Object.entries(s.targets).some(([id,t])=>id.startsWith(x.method+'-')&&t.covenantUse?.method===x.method&&t.context.actorId===a&&t.context.successFacts.includes(proof)&&t.progress>0&&t.context.uses===0))return null;
 const prior=Object.entries(s.targets).find(([id,t])=>t.covenantUse?.source===x.template&&t.context.uses&&s.targets[id+'-prepare']?.progress>0);
 if(prior)return null;
 const applicationId='cooperative-use-'+hash([a,x.method,x.template,s.revision]).slice(0,32),targetId=applicationId+'-prepare',authorizationId=applicationId+'-authorize';
 const requirements=[...new Set([...source.context.requiresKnowledge,manual,proof])];
 const target={...structuredClone(source),context:{...source.context,requiresKnowledge:requirements},covenantUse:{...source.covenantUse,method:x.method,focus:p.focus,source:x.template}};
 const draft={location:actor.location,progress:0,context:{actorId:a,description:'Prepare '+s.world.entities[x.method].name+' for '+source.context.description,dc:1,cost:2,seconds:4,uses:1,requiresKnowledge:requirements,successFacts:[]}};
 const n=structuredClone(s);
 try{applyRegistration(n,{targets:{[applicationId]:target,[targetId]:draft,[authorizationId]:{location:s.actors[b.spirit].location,progress:0,covenant:{law:p.law,kind:p.mode==='projection'?'project-spirit':'authorize-technique',subject:p.pact,target:applicationId,seconds:4,dc:8}}}});validateCovenant(n);validateRegistry(n);}catch{return null;}
 return {state:n,targetId,applicationId,authorizationId};
}
export function inspectCovenantReuse(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=covenantReusePlan(s,actorId,design);if(!x)return {ready:false,reason:'covenant-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId:x.targetId,applicationId:x.applicationId,authorizationId:x.authorizationId,intent:'attempt',inputs:{covenantReuse:structuredClone(design)},seconds:p.action.seconds,manaCost:p.action.cost,requiresIndependentPermission:true};
}
// Original divine expressions are bound to the god's own earned existence anchor.
function validDivineMethod(x){return record(x)&&Object.keys(x).every(k=>['name','template','shaping','source','evolves'].includes(k))&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&validId(x.template)&&Number.isSafeInteger(x.shaping)&&x.shaping>=1&&x.shaping<=3&&(!Object.hasOwn(x,'source')||validId(x.source)&&x.source.startsWith('original-divine-'))&&(!Object.hasOwn(x,'evolves')||validId(x.evolves)&&!Object.hasOwn(x,'source'));}
function ordinaryDivineApplication(t){return !!t?.context&&t.godhoodUse?.mode==='anchor'&&Object.keys(t).every(k=>['location','progress','context','godhoodUse'].includes(k))&&Object.keys(t.godhoodUse).every(k=>['law','domain','mode'].includes(k));}
function originalDivineMethodPlan(s,a,x){
 if(!validDivineMethod(x)||!s.world)return null;
 const actor=s.actors[a],m=s.divineFirmaments?.[a],source=s.targets[x.template];
 if(!actor?.living?.health.hp||!m||!ordinaryDivineApplication(source)||source.context.actorId!==a||source.location!==actor.location||source.progress<1||source.context.uses!==0||source.godhoodUse.law!==m.law||!m.proofs.includes('Established Divinity')||m.domain!==source.godhoodUse.domain||m.anchor?.domain!==m.domain||[...source.context.requiresKnowledge,...source.context.successFacts].some(k=>!actor.knowledge.includes(k)))return null;
 // An offered manuscript describes a shaping investment, never its
 // creator's jurisdiction or permission. A learner proves a new expression
 // under their own actual anchor and the same native law.
 const parent=x.source?s.targets[x.source+'-prove']:null;
 if(x.source&&(!parent?.godhoodUse||parent.context.actorId===a||parent.godhoodUse.law!==m.law||parent.godhoodUse.shaping!==x.shaping||!actor.knowledge.includes('fact-'+x.source)||!divineMethodProven(s,parent.context.actorId,x.source)))return null;
 const h=x.evolves?s.history[x.evolves]?.result:null,early=h?.godhood?.personalResonance;
 if(x.evolves&&(!h?.success||early?.owner!==a||early.investment!==x.shaping||s.divineEssenceSources[early.source]?.law!==m.law))return null;
 const id='original-divine-'+hash([a,m.law,source.godhoodUse.domain,x.name.trim(),x.shaping,...(x.source?[x.source]:[]),...(x.evolves?[x.evolves]:[])]).slice(0,32),manual='fact-'+id,proof=manual+'-proven',first=id+'-prove';
 if(actor.knowledge.includes(proof))return null;
 const existing=s.targets[first];
 if(!existing&&Object.entries(s.targets).some(([k,t])=>k.startsWith('original-divine-')&&k.endsWith('-prove')&&t.context?.actorId===a&&t.godhoodUse?.law===m.law&&t.godhoodUse.domain===source.godhoodUse.domain&&t.godhoodUse.shaping===x.shaping))return null;
 const targetId=existing?(existing.context.uses?first:id+'-retry-'+s.revision):first;
 if(s.targets[targetId])return {id,targetId,state:s};
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Demonstrate '+x.name.trim()+' through an attained existence anchor',dc:Math.max(8,source.context.dc),cost:source.context.cost,seconds:Math.max(8,source.context.seconds),uses:1,requiresKnowledge:[...new Set([...source.context.requiresKnowledge,...source.context.successFacts,manual,...(x.source?['fact-'+x.source]:[])])],successFacts:[proof]},godhoodUse:{...source.godhoodUse,shaping:x.shaping}};
 const n=structuredClone(s);
 try{
  if(!existing){applyRegistration(n,{entities:{[id]:{kind:'manual',name:x.name.trim(),summary:'Personal anchored divine expression devised by '+actor.living.name+'.'+(early?' Evolved from the demonstrated resonance '+early.name+' through an independently attained anchor.':''),links:[{kind:'actor',id:a},...(x.source?[{kind:'entity',id:x.source}]:[])]}},facts:{[manual]:{entityId:id,text:'Shape an owned existence anchor with investment '+x.shaping+'; extra divine essence is required.',kind:'fact',discovery:'narrative'},[proof]:{entityId:id,text:'The personal anchored divine expression has been demonstrated.',kind:'fact',discovery:'resolved'}},targets:{[targetId]:target}});applyReveal(n,{actorId:a,facts:[manual]});}
  else applyRegistration(n,{targets:{[targetId]:target}});
  validateGodhood(n);validateRegistry(n);
 }catch{return null;}
 return {id,targetId,state:n};
}
export function inspectDivineMethod(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalDivineMethodPlan(s,actorId,design);if(!x)return {ready:false,reason:'divine-method-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,methodId:x.id,targetId:x.targetId,intent:'attempt',inputs:{divineMethod:structuredClone(design)},seconds:p.action.seconds,deuCost:p.godhood.deu};
}

function planDivineMethodApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.divineMethodApplication,actor=s.actors[a],t=s.targets[q.targetId],method=s.targets[id+'-prove'],bad={reason:'divine-method-capability'};
 if(!validId(id)||!id.startsWith('original-divine-')||!actor?.living?.health.hp||!practicalNativeTask(t,ordinaryDivineApplication)||t.context.actorId!==a||t.location!==actor.location||!method?.godhoodUse?.shaping||method.godhoodUse.law!==t.godhoodUse.law||method.godhoodUse.domain!==t.godhoodUse.domain||!divineMethodProven(s,a,id))return bad;
 const target={...t,godhoodUse:{...t.godhoodUse,shaping:method.godhoodUse.shaping}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateGodhood(planning);}catch{return bad;}
 const p=planAction(planning,q,principal);if(p.reason)return p;
 return p.utility||p.support||p.grand||p.patronageEffect||p.sponsorship||p.circlePrize||p.arena?bad:p;
}
export function inspectDivineMethodApplication(s,actorId,principal,targetId,methodId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(methodId))return {ready:false,reason:'divine-method-capability'};
 const inputs={divineMethodApplication:methodId},p=planDivineMethodApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,deuCost:p.godhood.deu};
}
// A new inscription design is an actual native pattern and local workpiece.
// Draft, practice, material expenditure, charge and proof remain ordinary
// Runic actions. No fabricated artifact or new invention resource.
function validRunicDesign(x){
 return record(x)&&Object.keys(x).every(k=>['name','glyphs','material','core','host','components','portable','personal','adapted','evolves'].includes(k))&&typeof x.name==='string'&&!!x.name.trim()&&x.name.length<=80&&Array.isArray(x.glyphs)&&x.glyphs.length>=1&&x.glyphs.length<=12&&x.glyphs.every(validId)&&new Set(x.glyphs).size===x.glyphs.length&&validId(x.material)&&(!Object.hasOwn(x,'personal')||x.personal===true&&!x.host)&&(!Object.hasOwn(x,'evolves')||x.personal===true&&validId(x.evolves))&&(!Object.hasOwn(x,'adapted')||x.adapted===true||x.adapted===2)&&(!Object.hasOwn(x,'core')||validId(x.core))&&(!Object.hasOwn(x,'portable')||x.portable===true&&!Object.hasOwn(x,'host')&&(Object.hasOwn(x,'core')||x.personal===true))&&(!Object.hasOwn(x,'host')||record(x.host)&&Object.keys(x.host).length===3&&validId(x.host.item)&&validId(x.host.property)&&Number.isSafeInteger(x.host.minimum)&&x.host.minimum>0);
}
function originalRunicPlan(s,a,x){
 if(!validRunicDesign(x)||!s.world||!s.actors[a]?.living?.health.hp)return null;
 const actor=s.actors[a],m=s.runic?.[a],design=originalRunicPattern(s,a,x);if(!design)return null;
 const {pattern,applications,charge}=design;
 if(x.evolves&&!s.world.entities[x.evolves])return null;
 if(s.goods?.items[pattern.material]?.kind!=='material'||pattern.core&&!['core','material'].includes(s.goods?.items[pattern.core]?.kind))return null;
 if(x.host&&(m.order<6||!hostSound(s,a,{host:x.host})))return null;
 if(x.portable&&!(m.order>=6&&pattern.core)&&!personalPortableRunic(s,a,s.runicLaws[m.law],m,pattern))return null;
 // The grammar is still native; the workpiece can specify compatible measured lots.
 const components=Object.hasOwn(x,'components')?x.components:undefined;
 if(Object.hasOwn(x,'components')&&(!record(components)||!validInscriptionMaterials({...s,runicPatterns:{preview:pattern}},{pattern:'preview',components})))return null;
 const materialIdentity=components?['components',...['substrate','core'].filter(k=>Object.hasOwn(components,k)).map(k=>{const b=components[k];return [k,b.item,b.quantity,b.unit,Object.entries(b.properties).sort(([a],[b])=>a.localeCompare(b))];})]:[];
 const id='original-pattern-'+hash([a,pattern.law,pattern.name,pattern.glyphs,pattern.material,pattern.core??null,...(x.host?['host',x.host.item,x.host.property,x.host.minimum]:x.portable?['portable']:[]),...materialIdentity,...(x.personal?['personal']:[]),...(x.adapted?['adapted',x.adapted]:[]),...(x.evolves?['evolves',x.evolves]:[])]).slice(0,32),site=id+'-site',manual='fact-'+id,targetId=id+'-draft';
 if(s.runicPatterns?.[id])return actor.knowledge.includes(manual)&&s.targets[targetId]?{id,site,targetId,state:s}:null;
 if(Object.entries(s.runicPatterns??{}).some(([k,p])=>p.law===m.law&&(Object.hasOwn(m.patterns,k)||p.manual&&actor.knowledge.includes(p.manual))&&p.material===pattern.material&&p.core===pattern.core&&p.personal===pattern.personal&&p.adapted===pattern.adapted&&JSON.stringify([...p.glyphs].sort())===JSON.stringify([...pattern.glyphs].sort())))return null;
 const n=structuredClone(s),targets={},location=actor.location;
 pattern.manual=manual;
 const native=(kind,subject,extra={})=>({location,progress:0,runic:{law:m.law,kind,subject,seconds:8,dc:8,...extra}});
 targets[targetId]=native('draft-pattern',id);targets[id+'-practice']=native('practice-pattern',id);
 targets[id+'-inscribe']=native('inscribe',site);
 if(x.personal&&s.runicLaws[m.law].refinementLaw)targets[id+'-calibrate']=native('calibrate-artifact',site);
 if(charge)targets[id+'-charge']=native('charge-core',site,{amount:charge});
 // Each actual root application is separately demonstrated on the local
 // workpiece, not a claim of new remote targets or unlimited utility.
 for(let i=0;i<applications.length;i++)targets[id+'-use-'+i]={location,progress:0,context:{actorId:a,description:'Demonstrate '+applications[i]+' using '+pattern.name,dc:8,cost:0,seconds:2,uses:1,requiresKnowledge:[manual],successFacts:[]},runicUse:{site,application:applications[i]}};
 try{
  applyRegistration(n,{entities:{[id]:{kind:'manual',name:pattern.name,summary:'Original Runic design by '+actor.living.name+'.',links:[{kind:'actor',id:a},...(x.evolves?[{kind:'entity',id:x.evolves}]:[])]},[site]:{kind:'object',name:pattern.name+' workpiece',summary:'Local inscription workpiece; not yet constructed.',links:[]}},facts:{[manual]:{entityId:id,kind:'fact',discovery:'narrative',text:'Original pattern '+pattern.name+': '+pattern.glyphs.join(', ')+'.'}},runicPatterns:{[id]:pattern},runicSites:{[site]:{location,pattern:id,...(x.host?{portable:true,host:structuredClone(x.host)}:x.portable?{portable:true}:{}),...(components?{components:structuredClone(components)}:{})}},targets});
  applyReveal(n,{actorId:a,facts:[manual]});validateRunic(n);validateRegistry(n);
 }catch{return null;}
 return {id,site,targetId,state:n};
}
export function inspectOriginalRunic(s,actorId,principal,design){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const x=originalRunicPlan(s,actorId,design);if(!x)return {ready:false,reason:'pattern-design-capability'};
 const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'cultivate-runic'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,patternId:x.id,siteId:x.site,targetId:x.targetId,intent:'cultivate-runic',inputs:{runicDesign:structuredClone(design)},seconds:p.action.seconds,manaCost:p.action.cost};
}
// A manuscript offer and its independent reading are ordinary contextual
// actions. Neither knowledge nor a woven/proven circuit is transferred on
// the teacher's action. Only a proven, known original may be offered.
function validFormulaShare(x){return record(x)&&Object.keys(x).length===2&&validId(x.recipient)&&(validId(x.spell)||validId(x.pattern)||validId(x.technique)||validId(x.method));}
function formulaSharePlan(s,a,x){
 if(!validFormulaShare(x)||x.recipient===a)return null;
 const divine=Object.hasOwn(x,'method')&&x.method.startsWith('original-divine-'),cooperative=Object.hasOwn(x,'method')&&x.method.startsWith('original-covenant-'),mystic=Object.hasOwn(x,'method')&&x.method.startsWith('original-mystic-'),genesis=Object.hasOwn(x,'method')&&x.method.startsWith('original-genesis-'),spatial=Object.hasOwn(x,'method')&&x.method.startsWith('original-spatial-'),soul=Object.hasOwn(x,'method')&&!spatial&&!genesis&&!mystic&&!cooperative&&!divine,martial=Object.hasOwn(x,'technique'),runic=Object.hasOwn(x,'pattern'),subject=soul||spatial||genesis||mystic||cooperative||divine?x.method:martial?x.technique:runic?x.pattern:x.spell;
 if(!subject.startsWith(divine?'original-divine-':cooperative?'original-covenant-':mystic?'original-mystic-':genesis?'original-genesis-':spatial?'original-spatial-':soul?'original-soul-':martial?'original-technique-':runic?'original-pattern-':'original-spell-'))return null;
 const teacher=s.actors[a],learner=s.actors[x.recipient],spell=soul||spatial||genesis||mystic||cooperative||divine?s.world?.entities[subject]:martial?s.martialTechniques?.[subject]:runic?s.runicPatterns?.[subject]:s.arcaneSpells?.[subject],manual=soul||spatial||genesis||mystic||cooperative||divine?'fact-'+subject:martial?spell?.knowledge:spell?.manual;
 const proven=divine?divineMethodProven(s,a,subject):cooperative?covenantMethodProven(s,a,subject):mystic?mysticMethodProven(s,a,subject):genesis?genesisMethodProven(s,a,subject):spatial?spatialMethodProven(s,a,subject):soul?!!s.targets[subject+'-prove']&&soulMethodProven(s,a,subject):martial?s.martial?.[a]?.depth?.techniques[subject]?.proven:runic?Object.entries(s.runicArtifacts??{}).some(([site,v])=>s.runicSites[site]?.pattern===subject&&(v.creator??v.owner)===a&&v.proven):s.arcane?.[a]?.spells?.[subject]?.proven;
 if(martial&&spell?.personalBlade||runic&&spell?.personal||soul&&s.targets[subject+'-prove']?.soulAccess?.personal||spatial&&s.targets[subject+'-prove']?.dimensionalUse?.personal||genesis&&s.targets[subject+'-prove']?.transmutationUse?.personal)return null;
 if(!teacher?.living?.health.hp||!learner?.living?.health.hp||teacher.location!==learner.location||!manual||!teacher.knowledge.includes(manual)||!proven||learner.knowledge.includes(manual))return null;
 // Require an already disclosed local actor, rather than probing hidden IDs.
 const disclosed=teacher.controller===learner.controller&&!teacher.agency&&!learner.agency||Object.values(s.targets).some(t=>t.location===teacher.location&&!t.secret&&(t.social?.npc===x.recipient||t.context?.actorId===a&&t.combat?.opponent===x.recipient&&t.context.requiresKnowledge.every(k=>teacher.knowledge.includes(k))))||teacher.knowledge.some(k=>s.world?.entities[s.world.facts[k]?.entityId]?.links.some(z=>z.kind==='actor'&&z.id===x.recipient));
 if(!disclosed)return null;
 const key=hash([a,x.recipient,subject,teacher.location]).slice(0,32),readId='formula-read-'+key,id='formula-share-'+key;
 if(s.targets[readId]||s.targets[id])return null;
 const context=(actorId,description,seconds,requiresKnowledge,successFacts)=>({actorId,description,dc:1,cost:0,seconds,uses:1,requiresKnowledge,successFacts});
 return {id,readId,target:{location:teacher.location,progress:0,context:context(a,'Prepare a manuscript of '+spell.name,20,[manual],[])},readTarget:{location:teacher.location,progress:0,context:context(x.recipient,divine?'Study the offered anchored divine expression':cooperative?'Study the offered cooperative concentration':mystic?'Study the offered sacred concentration':genesis?'Study the offered cellular coupling':spatial?'Study the offered spatial routing':soul?'Study the offered Soul method':martial?'Study the offered Martial manual':runic?'Study the offered inscription design':'Study the offered formula manuscript',12,[],[manual])}};
}
export function inspectFormulaShare(s,actorId,principal,share){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const x=formulaSharePlan(s,actorId,share);if(!x)return {ready:false,reason:'formula-share-capability'};
 const planning={...s,targets:{...s.targets,[x.id]:x.target}},p=planAction(planning,{actorId,targetId:x.id,intent:'attempt'},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId:x.id,intent:'attempt',inputs:{formulaShare:structuredClone(share)},seconds:p.action.seconds};
}
export function inspectFormulaOffers(s,actorId,principal){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const actor=s.actors[actorId],options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(!targetId.startsWith('formula-read-')||t.context?.actorId!==actorId||t.location!==actor.location||!t.context.uses||t.context.successFacts.every(k=>actor.knowledge.includes(k)))continue;
  const p=planAction(s,{actorId,targetId,intent:'attempt'},principal);
  if(!p.reason)options.push({targetId,intent:'attempt',description:t.context.description,seconds:p.action.seconds});
 }
 return options;
}
// Use a different personally mastered formula for an established local
// noncombat application. The original target owns the difficulty, effects
// and finite use; no duplicate quest, permission or learned fact is minted.
// Practical substitution changes only the native method, never the
// task's physical requirements, hazard, result facts or ownership.
// Invention templates remain ordinary nonhazardous demonstrations.
function practicalNativeTask(t,ordinary){
 if(!t||Object.hasOwn(t,'secret')||t.physical?.feat)return false;
 const {physical,...task}=t;return ordinary(task);
}
// A manifestation is a way to perform an existing task, not another
// task or a new source of permissions. Keep the legacy spell-id input.
const validSpellApplication=x=>validId(x)||record(x)&&validId(x.spell)&&(
 ['release','domain','world'].includes(x.manifestation)&&Object.keys(x).every(k=>['spell','manifestation','relay'].includes(k))&&(!Object.hasOwn(x,'relay')||x.manifestation==='release'&&Number.isInteger(x.relay)&&x.relay>=0&&x.relay<=5)||
 Object.keys(x).every(k=>['spell','projection','outlet'].includes(k))&&(x.projection===true||validId(x.projection))&&(!Object.hasOwn(x,'outlet')||x.outlet===1)
);
const applicationSpell=x=>typeof x==='string'?x:x.spell;
function spellApplicationMethods(s,a,id){
 const m=s.arcane?.[a],options=[id];
 for(const manifestation of ['release','domain','world']){
  const v=manifestation==='world'?m?.apex?.world:m?.advanced?.[manifestation],records=manifestation==='world'?m?.apex?.personalWorlds:manifestation==='release'?m?.advanced?.personalReleases:m?.advanced?.personalDomains,x=records?.[v?.signature];
  if(x&&v.until>s.time&&(v.signature===id||x.secondary===id||x.applications?.includes(id))){
   options.push({spell:id,manifestation});
   if(manifestation==='release'&&x.mode==='relay')for(let relay=0;relay<x.anchors.length;relay++)if(!v.disabledOutlets?.includes(relay))options.push({spell:id,manifestation,relay});
  }
 }
 for(const v of activeSustainedCircuits(s,a,m??{})){
  const x=m?.middle?.personalProjections?.[v.spell];
  if(!v.projection||!x||v.spell!==id&&!Object.hasOwn(x.applications??{},id))continue;
  const choice={spell:id,projection:v.spell===id?true:v.spell};options.push(choice);if(v.echo)options.push({...choice,outlet:1});
 }
 return options;
}
function planSpellApplication(s,q,principal){
 const selection=q.inputs?.spellApplication;
 if(!validSpellApplication(selection))return {reason:'spell-application-capability'};
 const a=q.actorId,spell=applicationSpell(selection),actor=s.actors[a],t=s.targets[q.targetId],m=s.arcane?.[a],p=s.arcaneSpells?.[spell],bad={reason:'spell-application-capability'};
 if(!validId(spell)||!actor?.living?.health.hp||!t?.context||t.context.actorId!==a||t.location!==actor.location||!t.arcaneUse||!practicalNativeTask(t,x=>Object.keys(x).every(k=>['location','progress','context','arcaneUse'].includes(k)))||!Object.keys(t.arcaneUse).every(k=>['spell','application','manifestation','point'].includes(k))||s.arcaneSpells[t.arcaneUse.spell]?.sustained&&!p?.sustained||p?.law!==m?.law||!m?.spells?.[spell]?.proven||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return bad;
 const manifestation=typeof selection==='string'?undefined:selection.manifestation,projection=typeof selection==='string'?undefined:selection.projection,relay=typeof selection==='string'?undefined:selection.relay,outlet=typeof selection==='string'?undefined:selection.outlet;
 if((projection||relay!==undefined)&&(!t.arcaneUse.point||t.physical||projection&&t.arcaneUse.manifestation))return bad;
 // An authored manifestation requirement is not optional. A chosen
 // personal mode may supplement an ordinary disclosed task only.
 if(manifestation){
  if(t.arcaneUse.manifestation&&t.arcaneUse.manifestation!==manifestation||!t.context.requiresKnowledge.length||t.physical)return bad;
  const v=manifestation==='world'?m.apex?.world:m.advanced?.[manifestation],records=manifestation==='world'?m.apex?.personalWorlds:manifestation==='release'?m.advanced?.personalReleases:m.advanced?.personalDomains;
  if(!v?.signature||!records?.[v.signature])return bad;
 }
 const target={...t,context:{...t.context,seconds:Math.max(t.context.seconds,p.seconds)},arcaneUse:{...t.arcaneUse,spell,...(manifestation?{manifestation}:{}),...(projection?{projection}:{}),...(relay!==undefined?{relay}:{}),...(outlet!==undefined?{outlet}:{})}};
 const planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateArcane(planning);}catch{return bad;}
 const planned=planAction(planning,q,principal);
 if(planned.reason)return planned;
 // Public utility, granted authority and grand formations can have
 // permissions tied to the original application. Leave those native routes
 // unchanged rather than accidentally replacing a promised performance.
 return planned.utility||planned.support||planned.grand||planned.patronageEffect||planned.sponsorship||planned.circlePrize||planned.arena?bad:planned;
}
export function inspectSpellApplication(s,actorId,principal,targetId,spell){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validSpellApplication(spell))return {ready:false,reason:'spell-application-capability'};
 const inputs={spellApplication:spell},p=planSpellApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,manaCost:p.action.cost};
}
// Discover ordinary local applications only when the actor has the contextual
// knowledge and the chosen spell is personally proven. Reuse the exact same
// planner as explicit application inspection and resolution.
export function inspectSpellApplications(s,actorId,principal){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const actor=s.actors[actorId],options=[];
 const spells=Object.entries(s.arcane?.[actorId]?.spells??{}).filter(([,v])=>v.proven).map(([id])=>id);
 for(const [targetId,t] of Object.entries(s.targets)){
  if(t.secret||!t.arcaneUse||t.context?.actorId!==actorId||t.location!==actor.location||!t.context.requiresKnowledge.length||!t.context.requiresKnowledge.every(k=>actor.knowledge.includes(k)))continue;
  for(const spell of spells)for(const selection of spellApplicationMethods(s,actorId,spell)){
   if(typeof selection!=='string'&&selection.manifestation&&t.arcaneUse.manifestation===selection.manifestation&&selection.relay===undefined)continue;
   const inputs={spellApplication:selection},p=planSpellApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
   if(p.reason)continue;
   options.push({targetId,intent:'attempt',inputs,description:t.context.description,spell:s.arcaneSpells[spell].name,application:t.arcaneUse.application,seconds:p.action.seconds,manaCost:p.action.cost,...(typeof selection!=='string'?{...(selection.manifestation?{manifestation:selection.manifestation}:{}),...(selection.projection?{projection:selection.projection}:{}),...(selection.relay!==undefined?{relay:selection.relay}:{}),...(selection.outlet!==undefined?{outlet:selection.outlet}:{})}:{})});
  }
 }
 return {revision:s.revision,time:s.time,options};
}
// A personally proven technique can perform a compatible known ordinary
// application without duplicating its registered mission or success fact.
function planTechniqueApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.techniqueApplication,actor=s.actors[a],t=s.targets[q.targetId],m=s.martial?.[a],tech=s.martialTechniques?.[id],bad={reason:'technique-application-capability'};
 if(!validId(id)||!actor?.living?.health.hp||!t?.context||t.context.actorId!==a||t.location!==actor.location||!t.martialUse||!practicalNativeTask(t,x=>Object.keys(x).every(k=>['location','progress','context','martialUse'].includes(k)))||!m?.depth?.techniques[id]?.proven||tech?.law!==m.law||tech.law!==t.martialUse.law||!tech.applications.includes(t.martialUse.application)||tech.knowledge&&!actor.knowledge.includes(tech.knowledge)||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return bad;
 const target={...t,martialUse:{...t.martialUse,technique:id}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateMartial(planning);}catch{return bad;}
 const planned=planAction(planning,q,principal);
 if(planned.reason)return planned;
 return planned.utility||planned.support||planned.grand||planned.patronageEffect||planned.sponsorship||planned.circlePrize||planned.arena?bad:planned;
}
export function inspectTechniqueApplication(s,actorId,principal,targetId,techniqueId){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 if(!validId(targetId)||!validId(techniqueId))return {ready:false,reason:'technique-application-capability'};
 const inputs={techniqueApplication:techniqueId},p=planTechniqueApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,manaCost:p.action.cost,vitalCost:p.technique.cost};
}
// A proven, actually held inscription may substitute for the original
// direct application, not for its mission, site access, or required facts.
function planRunicApplication(s,q,principal){
 const a=q.actorId,id=q.inputs?.runicApplication,actor=s.actors[a],t=s.targets[q.targetId],site=s.runicSites?.[id],v=s.runicArtifacts?.[id],p=site&&s.runicPatterns[site.pattern],bad={reason:'runic-application-capability'};
 if(!validId(id)||!actor?.living?.health.hp||!t?.context||t.context.actorId!==a||t.location!==actor.location||!t.runicUse||t.secret||!practicalNativeTask(t,x=>Object.keys(x).every(k=>['location','progress','context','runicUse'].includes(k)))||!Object.keys(t.runicUse).every(k=>['site','application','network'].includes(k))||!site||site.host||!p||!v?.proven||v.owner!==a||!site.portable&&site.location!==t.location||p.manual&&!actor.knowledge.includes(p.manual)||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return bad;
 const target={...t,runicUse:{...t.runicUse,site:id}},planning={...s,targets:{...s.targets,[q.targetId]:target}};
 try{validateRunic(planning);}catch{return bad;}
 const planned=planAction(planning,q,principal);
 if(planned.reason)return planned;
 return planned.utility||planned.support||planned.grand||planned.patronageEffect||planned.sponsorship||planned.circlePrize||planned.arena?bad:planned;
}
export function inspectRunicApplication(s,actorId,principal,targetId,siteId){
 validate(s);if(!gmNativePractitioner(s,actorId,principal)&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(!validId(targetId)||!validId(siteId))return {ready:false,reason:'runic-application-capability'};
 const inputs={runicApplication:siteId},p=planRunicApplication(s,{actorId,targetId,intent:'attempt',inputs},principal);
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId,intent:'attempt',inputs,seconds:p.action.seconds,manaCost:p.action.cost,chargeCost:p.runicUse.charge,integrityCost:p.runicUse.wear,...(p.runicUse.latticeSupply?{latticeSupply:{...p.runicUse.latticeSupply,wear:1}}:{})};
}
// A practitioner can discover personally mastered local alternatives without
// knowing a hidden target or guessing an internal method identifier. Every
// candidate still goes through the specific native planner and native costs.
export function inspectNativeApplications(s,actorId,principal){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const actor=s.actors[actorId],known=new Set(actor.knowledge),options=[];
 const manuals=prefix=>actor.knowledge.filter(k=>k.startsWith('fact-original-'+prefix+'-')&&k.endsWith('-proven')).map(k=>k.slice(5,-7));
 const definitions=[
  ['arcane','arcaneUse','spellApplication',Object.entries(s.arcane?.[actorId]?.spells??{}).filter(([,v])=>v.proven).map(([id])=>id),planSpellApplication,id=>s.arcaneSpells[id].name,p=>({manaCost:p.action.cost})],
  ['martial','martialUse','techniqueApplication',Object.entries(s.martial?.[actorId]?.depth?.techniques??{}).filter(([,v])=>v.proven).map(([id])=>id),planTechniqueApplication,id=>s.martialTechniques[id].name,p=>({manaCost:p.action.cost,vitalCost:p.technique.cost})],
  ['runic','runicUse','runicApplication',Object.entries(s.runicArtifacts??{}).filter(([,v])=>v.proven&&v.owner===actorId).map(([id])=>id),planRunicApplication,id=>s.runicPatterns[s.runicSites[id].pattern].name,p=>({manaCost:p.action.cost,chargeCost:p.runicUse.charge,integrityCost:p.runicUse.wear,...(p.runicUse.latticeSupply?{latticeSupply:{...p.runicUse.latticeSupply,wear:1}}:{})})],
  ['soul','soulAccess','soulMethodApplication',manuals('soul'),planSoulMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({suCost:p.soulAccess.su})],
  ['dimensional','dimensionalUse','spatialMethodApplication',manuals('spatial'),planSpatialMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({sruCost:p.dimensional.sru,strain:p.dimensional.strain})],
  ['transmutation','transmutationUse','genesisMethodApplication',manuals('genesis'),planGenesisMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({gcuCost:p.transmutation.gcu,metabolicCost:p.transmutation.metabolic,strain:p.transmutation.strain})],
  ['mysticism','mysticismUse','mysticMethodApplication',manuals('mystic'),planMysticMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({chargeCost:p.mysticism.charge})],
  ['godhood','godhoodUse','divineMethodApplication',manuals('divine'),planDivineMethodApplication,id=>s.world?.entities?.[id]?.name??id,p=>({deuCost:p.godhood.deu})]
 ];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(Object.hasOwn(t,'secret')||t.location!==actor.location||t.context?.actorId!==actorId||!t.context.uses||t.context.requiresKnowledge.some(k=>!known.has(k)))continue;
  // Exclude undisclosed, unmarked opportunities. A plain context with no
  // prerequisite is discoverable only if it actually has a local observation.
  if(!t.context.requiresKnowledge.length&&!t.context.successFacts.length)continue;
  for(const [discipline,key,input,ids,plan,name,cost] of definitions){
   if(!t[key])continue;
   for(const id of ids)for(const selection of discipline==='arcane'?spellApplicationMethods(s,actorId,id):[id]){
    if(discipline==='arcane'&&typeof selection!=='string'&&selection.manifestation&&t.arcaneUse.manifestation===selection.manifestation&&selection.relay===undefined)continue;
    const inputs={[input]:selection},p=plan(s,{actorId,targetId,intent:'attempt',inputs},principal);
    if(p.reason)continue;
    options.push({discipline,targetId,intent:'attempt',inputs,name:name(id)??id,description:t.context.description,seconds:p.action.seconds,...cost(p),...(discipline==='arcane'&&typeof selection!=='string'?{...(selection.manifestation?{manifestation:selection.manifestation}:{}),...(selection.projection?{projection:selection.projection}:{}),...(selection.relay!==undefined?{relay:selection.relay}:{}),...(selection.outlet!==undefined?{outlet:selection.outlet}:{})}:{})});
   }
  }
 }
 return {revision:s.revision,time:s.time,options};
}
function validCovenantCombat(x){return record(x)&&Object.keys(x).every(k=>['pact','mode','opponent','tempo','investment'].includes(k))&&validId(x.pact)&&['cooperative','projection','embodiment'].includes(x.mode)&&Number.isSafeInteger(x.investment)&&x.investment>=1&&x.investment<=4&&(Object.hasOwn(x,'opponent')||Object.hasOwn(x,'tempo')?validId(x.opponent)&&['quick','committed','heavy'].includes(x.tempo):true);}
function covenantCombatPlan(s,a,x){
 if(!validCovenantCombat(x))return null;
 const actor=s.actors[a],m=s.covenant?.[a],p=s.covenantPacts?.[x.pact],c=p?.state,spirit=s.actors[p?.spirit],minimum=({cooperative:'coordination',projection:'projection',embodiment:'embodiment'})[x.mode];
 if(!actor?.living?.health.hp||!m?.proofs.includes(minimum)||p?.initiator!==a||p.law!==m.law||c?.status!=='fulfilled'||!c.extended||c.until<=s.time||!actor.knowledge.includes(p.fact)||!spirit?.living?.health.hp||(x.mode==='projection')===(spirit.location===actor.location)||x.mode==='embodiment'&&!c.embodied)return null;
 const guard=x.opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,x.opponent))return null;
 const applicationId='covenant-combat-'+hash([a,x,s.revision]).slice(0,32),targetId=applicationId+'-prepare',authorizationId=applicationId+'-authorize';
 const target={location:actor.location,progress:0,context:{actorId:a,description:x.mode+' · '+(guard?'spiritual interception':x.tempo+' spiritual strike'),dc:1,cost:1,seconds:Math.max(4,guard?4:tempoProfile(x.tempo).seconds),uses:1,requiresKnowledge:[p.fact],successFacts:[]},covenantUse:{law:m.law,pact:x.pact,mode:x.mode},combat:{...(guard?{kind:'guard',mode:'counter',against:'spiritual'}:{kind:'strike',opponent:x.opponent,damage:1,damageKind:'spiritual',tempo:x.tempo}),scaling:'native',...(x.investment>1?{investment:x.investment}:{})}};
 if(!validInvestment(s,target))return null;
 const draft={location:actor.location,progress:0,context:{actorId:a,description:'Prepare a specific cooperative combat request',dc:1,cost:2,seconds:4,uses:1,requiresKnowledge:[p.fact],successFacts:[]}},n=structuredClone(s);
 try{applyRegistration(n,{targets:{[applicationId]:target,[targetId]:draft,[authorizationId]:{location:spirit.location,progress:0,covenant:{law:m.law,kind:x.mode==='projection'?'project-spirit':'authorize-technique',subject:x.pact,target:applicationId,seconds:4,dc:8}}}});validateCovenant(n);validateRegistry(n);validateCombat(n);}catch{return null;}
 return {state:n,targetId,applicationId,authorizationId};
}
function validComposition(x){
 if(record(x)&&Object.hasOwn(x,'covenantCombat'))return Object.keys(x).length===1&&validCovenantCombat(x.covenantCombat);
 if(record(x)&&Object.hasOwn(x,'control'))return Object.keys(x).length===1&&record(x.control)&&Object.keys(x.control).length===2&&validId(x.control.opponent)&&['grapple','escape','release','disarm','maintain','pin','capture','surrender'].includes(x.control.mode);
 if(record(x)&&Object.hasOwn(x,'weapon'))return Object.keys(x).length===1&&record(x.weapon)&&Object.keys(x.weapon).every(k=>['opponent','tempo','powered'].includes(k))&&validId(x.weapon.opponent)&&['quick','committed','heavy'].includes(x.weapon.tempo)&&(!Object.hasOwn(x.weapon,'powered')||x.weapon.powered===true);
 if(record(x)&&Object.hasOwn(x,'unarmed'))return Object.keys(x).length===1&&record(x.unarmed)&&Object.keys(x.unarmed).every(k=>['opponent','tempo','forceCap','technique','spell','nativeApplication'].includes(k))&&['technique','spell','nativeApplication','forceCap'].filter(k=>Object.hasOwn(x.unarmed,k)).length<=1&&['technique','spell','nativeApplication'].every(k=>!Object.hasOwn(x.unarmed,k)||validId(x.unarmed[k]))&&validId(x.unarmed.opponent)&&['quick','committed','heavy'].includes(x.unarmed.tempo)&&(!Object.hasOwn(x.unarmed,'forceCap')||Number.isSafeInteger(x.unarmed.forceCap)&&x.unarmed.forceCap>=1);
 // Direct proven Arcane formula: strike a disclosed opponent or prepare a
 // single magical interception. Never infer an application from its name.
 // Direct sacred or anchored divine delivery shares composition, not native law.
 if(record(x)&&(Object.hasOwn(x,'sacredCast')||Object.hasOwn(x,'divineCast'))){
  const sacred=Object.hasOwn(x,'sacredCast'),v=x[sacred?'sacredCast':'divineCast'],anchor=sacred?'site':'domain';
  return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>[anchor,'opponent','tempo','against','damageKind','investment','mode','method',...(sacred?['embodiment']:[])].includes(k))&&(!Object.hasOwn(v,'embodiment')||sacred&&validId(v.embodiment)&&validId(v.opponent)&&!v.method&&(!v.mode||v.mode==='manifestation'))&&(!Object.hasOwn(v,'method')||validId(v.method))&&(!Object.hasOwn(v,'mode')||(sacred?['manifestation','domain','incarnation']:['domain','anchor','authority','manifestation']).includes(v.mode))&&validId(v[anchor])&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&['magical','spiritual'].includes(v.damageKind)&&!Object.hasOwn(v,'against'):!Object.hasOwn(v,'damageKind')&&(sacred?['magical','spiritual']:['kinetic','magical','spiritual']).includes(v.against));
 }
 if(record(x)&&Object.hasOwn(x,'genesisCombat')){const v=x.genesisCombat;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['opponent','tempo','investment','method'].includes(k))&&(!Object.hasOwn(v,'method')||validId(v.method))&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo):true);}
 if(record(x)&&Object.hasOwn(x,'spatialCast')){const v=x.spatialCast;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['anchor','application','opponent','tempo','against','investment','authority','method'].includes(k))&&(!Object.hasOwn(v,'method')||validId(v.method)&&!v.authority)&&(!Object.hasOwn(v,'authority')||v.authority===true)&&validId(v.anchor)&&['weave','fold'].includes(v.application)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&!Object.hasOwn(v,'against'):['kinetic','magical'].includes(v.against));}
 if(record(x)&&Object.hasOwn(x,'soulCast')){const v=x.soulCast;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['form','opponent','tempo','investment','method','chorus','chorusApplication'].includes(k))&&(!Object.hasOwn(v,'chorusApplication')||validId(v.chorusApplication)&&validId(v.chorus))&&(!Object.hasOwn(v,'chorus')||validId(v.chorus)&&v.form==='domain'&&validId(v.opponent)&&v.investment===1&&!Object.hasOwn(v,'method'))&&(!Object.hasOwn(v,'method')||validId(v.method))&&['projection','incarnation','split','domain','world','primordial'].includes(v.form)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo):true);}
 if(record(x)&&Object.hasOwn(x,'runicCast')){const v=x.runicCast;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['site','application','opponent','tempo','against','investment'].includes(k))&&validId(v.site)&&validId(v.application)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&!Object.hasOwn(v,'against'):['kinetic','magical'].includes(v.against));}
 if(record(x)&&Object.hasOwn(x,'arcaneCast')){const v=x.arcaneCast;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['spell','application','opponent','tempo','investment','weapon','powered','manifestation','relay','projection','outlet'].includes(k))&&(!Object.hasOwn(v,'outlet')||Object.hasOwn(v,'projection')&&v.outlet===1)&&(!Object.hasOwn(v,'projection')||(v.projection===true||validId(v.projection))&&validId(v.opponent)&&v.investment===1&&!v.weapon&&!v.manifestation&&v.relay===undefined)&&(!Object.hasOwn(v,'relay')||Number.isSafeInteger(v.relay)&&v.relay>=0&&v.relay<6&&v.manifestation==='release'&&validId(v.opponent))&&(!Object.hasOwn(v,'manifestation')||['release','domain','world','personal'].includes(v.manifestation)&&v.investment===1&&!v.weapon)&&(!Object.hasOwn(v,'weapon')||v.weapon===true&&validId(v.opponent))&&(!Object.hasOwn(v,'powered')||v.powered===true&&v.weapon===true)&&validId(v.spell)&&['heat','move'].includes(v.application)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(Object.hasOwn(v,'opponent')||Object.hasOwn(v,'tempo')?validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo):true);}
 // Contact techniques use their own proven application, never a utility
 // technique relabelled as damage, an invented range or a free advancement.
 if(record(x)&&Object.hasOwn(x,'martialDisplace')){const v=x.martialDisplace;return Object.keys(x).length===1&&record(v)&&Object.keys(v).length===4&&validId(v.technique)&&validId(v.opponent)&&validId(v.route)&&['push','pull'].includes(v.direction);}
 if(record(x)&&(Object.hasOwn(x,'martialSever')||Object.hasOwn(x,'martialDevour')||Object.hasOwn(x,'martialBind'))){const v=x.martialSever??x.martialDevour??x.martialBind;return Object.keys(x).length===1&&record(v)&&Object.keys(v).length===2&&validId(v.technique)&&validId(v.opponent);}
 if(record(x)&&Object.hasOwn(x,'martialSweep')){const v=x.martialSweep;return Object.keys(x).length===1&&record(v)&&Object.keys(v).length===3&&validId(v.technique)&&Array.isArray(v.opponents)&&v.opponents.length>=2&&v.opponents.length<=3&&v.opponents.every(validId)&&new Set(v.opponents).size===v.opponents.length&&['committed','heavy'].includes(v.tempo);}
 if(record(x)&&Object.hasOwn(x,'martialStrike')){const v=x.martialStrike;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['technique','application','opponent','tempo','investment','weapon'].includes(k))&&(!Object.hasOwn(v,'weapon')||v.weapon===true&&['strike','cut','thrust'].includes(v.application))&&(!['cut','thrust'].includes(v.application)||v.weapon===true)&&validId(v.technique)&&['strike','punch','kick','cut','thrust','projection','intent','manifestation','worldborne','primordial'].includes(v.application)&&validId(v.opponent)&&['quick','committed','heavy'].includes(v.tempo)&&Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4;}
 // A mastered native bodily counter can be prepared directly, without a
 // separately authored defensive encounter. Its own law still owns power.
 if(record(x)&&Object.hasOwn(x,'martialCounter')){
  const v=x.martialCounter;return Object.keys(x).length===1&&record(v)&&Object.keys(v).every(k=>['technique','against','investment','redirect'].includes(k))&&(!Object.hasOwn(v,'redirect')||v.redirect===true&&v.against==='kinetic'&&(v.investment??1)===1)&&validId(v.technique)&&['kinetic','magical'].includes(v.against)&&(!Object.hasOwn(v,'investment')||Number.isSafeInteger(v.investment)&&v.investment>=1&&v.investment<=4&&(v.against==='kinetic'||v.investment===1));
 }
 // Ordinary bodily defence does not need a learned supernatural template.
 if(record(x)&&Object.hasOwn(x,'reinforce'))return Object.keys(x).length===1&&validId(x.reinforce);
 if(record(x)&&Object.hasOwn(x,'stance'))return Object.keys(x).length===1&&['brace','evade'].includes(x.stance);
 if(record(x)&&Object.hasOwn(x,'spatialExchange'))return Object.keys(x).length===1&&(validId(x.spatialExchange)||record(x.spatialExchange)&&Object.keys(x.spatialExchange).length===2&&validId(x.spatialExchange.mark)&&validId(x.spatialExchange.application));
 if(record(x)&&Object.hasOwn(x,'movement'))return Object.keys(x).length===1&&record(x.movement)&&Object.keys(x.movement).every(k=>['template','to','technique','spell','nativeApplication'].includes(k))&&['technique','spell','nativeApplication'].filter(k=>Object.hasOwn(x.movement,k)).length<=1&&['technique','spell','nativeApplication'].every(k=>!Object.hasOwn(x.movement,k)||validId(x.movement[k]))&&validId(x.movement.template)&&record(x.movement.to)&&Object.keys(x.movement.to).length===2&&['x','y'].every(k=>Number.isSafeInteger(x.movement.to[k])&&Math.abs(x.movement.to[k])<=1000000);
 return record(x)&&Object.keys(x).every(k=>['template','opponent','tempo','investment','spell','technique','inscription'].includes(k))&&['spell','technique','inscription'].filter(k=>Object.hasOwn(x,k)).length<=1&&['spell','technique','inscription'].every(k=>!Object.hasOwn(x,k)||validId(x[k]))&&validId(x.template)&&Number.isSafeInteger(x.investment)&&x.investment>=1&&x.investment<=4&&
  (Object.hasOwn(x,'opponent')||Object.hasOwn(x,'tempo')?validId(x.opponent)&&['quick','committed','heavy'].includes(x.tempo):true);
}
// Shared local disclosure, not an enumeration of private actor identities.
function knownCombatActor(s,a,opponent){
 return s.actors[a].knowledge.some(k=>s.world?.entities[s.world.facts[k]?.entityId]?.links.some(z=>z.kind==='actor'&&z.id===opponent));
}
function disclosedCombatOpponent(s,a,opponent,awareness){
 const actor=s.actors[a],b=s.actors[opponent];
 if(a===opponent||!b?.living?.health.hp||b.location!==actor.location)return false;
 return knownCombatActor(s,a,opponent)||
  Object.values(s.targets).some(t=>t.location===actor.location&&!t.secret&&(t.social?.npc===opponent||t.context?.actorId===a&&t.combat?.opponent===opponent&&!t.combat.fatal&&t.context.requiresKnowledge.every(k=>actor.knowledge.includes(k))))||
  actor.agency?.combatTactics===true&&(awareness??combatAwareness(s,a)).threats.has(opponent);
}
function knownMartialReinforcement(s,a,id){
 const m=s.martial?.[a],method=s.martialTechniques?.[id];
 return m?.depth?.techniques[id]?.proven&&method?.law===m.law&&method.applications.includes('reinforcement')&&(!method.knowledge||s.actors[a].knowledge.includes(method.knowledge))?{law:m.law,technique:id,application:'reinforcement'}:null;
}
function knownArcaneReinforcement(s,a,id){
 const m=s.arcane?.[a],p=s.arcaneSpells?.[id],law=s.arcaneLaws?.[m?.law];
 return m?.spells?.[id]?.proven&&p?.law===m.law&&law&&p.components.some(k=>law.principles[k]?.kind==='essence'&&law.principles[k].applications.includes('bodily-enchantment'))&&(!p.manual||s.actors[a].knowledge.includes(p.manual))?p:null;
}
function knownBodilyNative(s,a,id){
 const source=s.targets[id],actor=s.actors[a],sc=source?.context;
 if(id.startsWith('composed-combat-')||source?.secret||source?.location!==actor.location||sc?.actorId!==a||sc.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||source.combat&&(!['strike','reposition'].includes(source.combat.kind)||!source.combat.reinforcement||source.combat.fatal||source.combat.injury))return null;
 const key=source.transmutationUse?'transmutationUse':source.soulAccess?'soulAccess':null,use=source[key];
 if(!key||!Object.keys(source).every(k=>['location','progress','context','combat',key].includes(k)))return null;
 if(key==='transmutationUse'){
  if(!Object.keys(use).every(k=>['law','application'].includes(k))||use.application!=='metamorphic'||s.transmutation?.[a]?.law!==use.law||s.transmutation[a].proofs.length<12)return null;
 }else{
  // Incarnation is an individually established, paid consciousness
  // effect, not a transfer of spiritual authority or a first proof.
  if(!Object.keys(use).every(k=>['law','minimum','su','form'].includes(k))||use.form!=='incarnation'||s.souls?.[a]?.law!==use.law||!s.souls[a].manifestations?.incarnation)return null;
 }
 return {source,key};
}
const bodilyImpact=tempo=>({quick:6,committed:12,heavy:18})[tempo];
function composeCombat(s,a,x,awareness){
 if(!validComposition(x))return null;
 const actor=s.actors[a];
 if(x.control){
  const {opponent,mode}=x.control,hold=activeControl(s,a);
  if(!actor.living?.health.hp||!Object.hasOwn(actor.living.health,'stamina')||!s.actors[opponent]?.living?.health.hp||opponent===a||s.actors[opponent].location!==actor.location)return null;
  if(mode==='escape'||mode==='release'){if(!hold||(mode==='escape'?hold.role!=='held'||hold.holder!==opponent:hold.role!=='holder'||hold.victim!==opponent))return null;}
  else if(!disclosedCombatOpponent(s,a,opponent,awareness)&&!(hold?.role==='holder'&&hold.victim===opponent)&&!(mode==='surrender'&&hold?.role==='held'&&hold.holder===opponent)&&!(mode==='capture'&&activeSurrender(s,opponent)?.recipient===a))return null;
  const p=controlProfile(mode),target={location:actor.location,progress:0,context:{actorId:a,description:'Physical '+mode,dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'control',mode,opponent,requires:p.requires,repeatable:true}};
  return composedTarget(s,a,'ordinary-control',target);
 }
 if(x.unarmed||x.weapon){
  const armed=!!x.weapon,{opponent,tempo,forceCap,powered,technique,spell,nativeApplication}=x.weapon??x.unarmed,b=s.actors[opponent],h=actor.living?.health;
  if(!h?.hp||!Object.hasOwn(h,'stamina')||a===opponent||!b?.living?.health.hp||b.location!==actor.location||actor.wildlife)return null;
  // Same local disclosure boundary as other contextual interactions.
  // An independently observed attacker also becomes an eligible opponent
  // for tactical NPCs. Never search private targets to disclose an actor.
  if(!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  // Candidate ordinary impact values; attained force, actual opposing
  // protection and the shared exertion/tempo law determine delivered harm.
  const damage=bodilyImpact(tempo);
  const target={location:actor.location,progress:0,context:{actorId:a,description:(armed?'Equipped weapon ':'Unarmed ')+tempo+' strike',dc:1,cost:1,seconds:tempoProfile(tempo).seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',requires:['grip','movement'],tempo,repeatable:true,...(armed?{weapon:true,...(powered?{weaponPower:true}:{})}:{}),...(forceCap!==undefined?{forceCap}:{})}};
  if(technique){
   const use=knownMartialReinforcement(s,a,technique);if(!use)return null;
   target.context.description=s.martialTechniques[technique].name+' · '+tempo+' strike';
   target.martialUse=use;
   target.combat.reinforcement=true;
  }
  if(spell){
   const p=knownArcaneReinforcement(s,a,spell);if(!p)return null;
   target.arcaneUse={spell,application:'bodily-enchantment'};target.context.cost=0;
   target.context.seconds=Math.max(target.context.seconds,p.seconds);target.combat.reinforcement=true;
  }
  if(nativeApplication){
   const native=knownBodilyNative(s,a,nativeApplication);if(!native)return null;
   const {source,key}=native;target[key]=structuredClone(source[key]);target.combat.reinforcement=true;
   target.context.cost=Math.max(target.context.cost,source.context.cost);
   target.context.seconds=Math.max(target.context.seconds,source.context.seconds);
   target.context.requiresKnowledge=[...source.context.requiresKnowledge];
  }
  const composed=composedTarget(s,a,technique||spell||nativeApplication?'personal-reinforcement':armed?'ordinary-weapon':'ordinary-unarmed',target);
  if(composed&&nativeApplication)try{const proposal={...s,targets:{...s.targets,[composed.id]:composed.target}};validateCombat(proposal);validateSoul(proposal);validateTransmutation(proposal);}catch{return null;}
  return composed;
 }
 if(x.sacredCast||x.divineCast){
  const sacred=!!x.sacredCast,v=x.sacredCast??x.divineCast,{opponent,tempo,against,damageKind,investment}=v,guard=opponent===undefined;
  if(!actor.living?.health.hp||!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const m=sacred?s.mysticism?.[a]:s.divineFirmaments?.[a],def=sacred?s.mysticismSites?.[v.site]:s.divineDomains?.[v.domain];
  if(!m||!def||def.law!==m.law||!actor.knowledge.includes(def.fact))return null;
  const mode=v.mode??(sacred?'manifestation':'anchor');
  const radiance=sacred&&v.embodiment?sacredRadiance(s,a,v.embodiment):null;
  if(v.embodiment&&(!radiance||radiance.site!==v.site||radiance.channel!==damageKind||guard)||def.location!==actor.location&&!radiance)return null;
  if(sacred){
   // Only the practitioner's own established sacred capacity is composed.
   // The native planner rechecks duration, patron, and finite uses.
   if(def.patron!==m.patron||m.proofs.length<({manifestation:6,domain:10,incarnation:14}[mode])||m[mode]?.site!==v.site||m[mode].remaining<=0||m[mode].until<=s.time)return null;
  }else if(m.domain!==v.domain||m.proofs.length<({domain:3,anchor:4,authority:6,manifestation:7}[mode])||mode!=='domain'&&(m.anchor?.domain!==v.domain||m.anchor.location!==actor.location))return null;
  // Reuse the paid manifestation/anchor transaction. No petition, DP,
  // borrowed authority, free replenishment or advancement is supplied here.
  const target={location:actor.location,progress:0,context:{actorId:a,description:(radiance?radiance.name:sacred?'Sacred '+mode:mode==='anchor'?'Anchored divinity':'Divine '+mode)+' · '+(guard?against+' interception':damageKind+' '+tempo+' release'),dc:1,cost:2,seconds:Math.max(5,guard?5:tempoProfile(tempo).seconds),uses:1,requiresKnowledge:[def.fact],successFacts:[]},...(sacred?{mysticismUse:{law:m.law,site:v.site,mode,...(radiance?{embodiment:radiance.mission}:{})}}:{godhoodUse:{law:m.law,domain:v.domain,mode}}),combat:{...(guard?{kind:'guard',mode:'counter',against}:{kind:'strike',opponent,damage:1,damageKind,tempo,...(radiance?{reach:radiance.reach}:{})}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!combatMethod(s,a,target,v.method)||!validInvestment(s,target))return null;
  const composed=composedTarget(s,a,sacred?'direct-sacred-cast':'direct-divine-cast',target);
  if(composed)try{(sacred?validateMysticism:validateGodhood)({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}
  return composed;
 }
 if(x.genesisCombat){
  const {opponent,tempo,investment}=x.genesisCombat,m=s.transmutation?.[a];
  if(!actor.living?.health.hp||!m?.proofs.includes('metamorphosis')||!['resilience','endurance'].includes(m.form?.kind))return null;
  const guard=opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  // Only the practitioner's existing active body form is applied. No
  // alterations of the opponent's biology, free transformation or proof.
  const target={location:actor.location,progress:0,context:{actorId:a,description:m.form.kind+' · '+(guard?'kinetic interception':tempo+' metamorphic strike'),dc:1,cost:1,seconds:guard?2:Math.max(2,tempoProfile(tempo).seconds),uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:m.law,application:'metamorphic'},combat:{...(guard?{kind:'guard',mode:'counter',against:'kinetic'}:{kind:'strike',opponent,damage:bodilyImpact(tempo),damageKind:'kinetic',tempo}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!combatMethod(s,a,target,x.genesisCombat.method)||!validInvestment(s,target))return null;const composed=composedTarget(s,a,'direct-genesis-combat',target);if(composed)try{validateTransmutation({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}return composed;
 }
 if(x.spatialCast){
  const {anchor,application,opponent,tempo,against,investment,authority}=x.spatialCast,m=s.dimensional?.[a],def=s.dimensionalAnchors?.[anchor];
  if(!actor.living?.health.hp||!m?.proofs.includes(application)||!m.anchors.includes(anchor)||def?.law!==m.law||def.location!==actor.location||!actor.knowledge.includes(def.fact))return null;
  const guard=opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const minimum=application==='fold'?4:3,target={location:actor.location,progress:0,context:{actorId:a,description:'Spatial '+application+(authority?' · authority':'')+(guard?' · '+against+' interception':' · '+tempo+' release'),dc:1,cost:1,seconds:Math.max(minimum,guard?minimum:tempoProfile(tempo).seconds),uses:1,requiresKnowledge:[def.fact],successFacts:[]},dimensionalUse:{law:m.law,application,anchor,...(authority?{authority:true}:{})},combat:{...(guard?{kind:'guard',mode:'counter',against}:{kind:'strike',opponent,damage:1,damageKind:'magical',tempo}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!combatMethod(s,a,target,x.spatialCast.method)||!validInvestment(s,target))return null;const composed=composedTarget(s,a,'direct-spatial-cast',target);if(composed)try{validateDimensional({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}return composed;
 }
 if(x.soulCast){
  const {form,opponent,tempo,investment,chorus,chorusApplication}=x.soulCast,m=s.souls?.[a],l=s.soulLaws?.[m?.law],minimum={projection:9,incarnation:10,split:11,domain:12,world:16,primordial:18}[form];
  if(!actor.living?.health.hp||!m||!l||m.proofs.length<minimum)return null;
  // Use a bounded native-law-derived delivery cost, not arbitrary SU input.
  // The ordinary access planner still owns active presence, realm binding,
  // identity, coherence and funded amplification.
  const nativeCost=minimum<=12?l.manifestation?.costs[minimum-9]:l.apex?.costs[minimum-13];if(!Number.isSafeInteger(nativeCost)||nativeCost<=0)return null;
  const guard=opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:form+' · '+(guard?'spiritual interception':'spiritual release'),dc:1,cost:0,seconds:guard?2:tempoProfile(tempo).seconds,uses:1,requiresKnowledge:[],successFacts:[]},soulAccess:{law:m.law,minimum,su:Math.ceil(nativeCost/2),form,...(chorus?{chorus}:{}) ,...(chorusApplication?{chorusApplication}:{})},combat:{...(guard?{kind:'guard',mode:'counter',against:'spiritual'}:{kind:'strike',opponent,damage:1,damageKind:'spiritual',tempo}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!combatMethod(s,a,target,x.soulCast.method)||!validInvestment(s,target))return null;const composed=composedTarget(s,a,'direct-soul-cast',target);
  if(composed)try{validateSoul({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}return composed;
 }
 if(x.runicCast){
  const {site:id,application,opponent,tempo,against,investment}=x.runicCast,site=s.runicSites?.[id],v=s.runicArtifacts?.[id],p=site&&s.runicPatterns[site.pattern],l=p&&s.runicLaws[p.law];
  if(!actor.living?.health.hp||!site||!v?.proven||v.owner!==a||!site.portable&&site.location!==actor.location||!p||!l||p.manual&&!actor.knowledge.includes(p.manual))return null;
  // The native use planner owns operator qualification: a portable artifact
  // can be operated by its lawful recipient without personal Runic attainment.
  // A bound inscription is delivered only by its actual equipped host.
  // The shared weapon and Runic planners still check damage channel,
  // integrity, charge, grip, duration and all native expenditure.
  if(site.host&&(opponent===undefined||!hostSound(s,a,site)||s.goods.equipment?.[a]?.weapon!==site.host.item))return null;
  // Only roots whose actual application can deliver harm or an opposing
  // force. Utility, life and sensory inscriptions are not generic weapons.
  const guard=opponent===undefined,compatible=runicCombatApplication(p,l,application,guard,against);
  if(!compatible||!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:p.name+' · '+application+(guard?' interception':' discharge'),dc:1,cost:0,seconds:guard?2:tempoProfile(tempo).seconds,uses:1,requiresKnowledge:p.manual?[p.manual]:[],successFacts:[]},runicUse:{site:id,application},combat:{...(guard?{kind:'guard',mode:'counter',against}:{kind:'strike',opponent,damage:1,damageKind:'magical',tempo,...(site.host?{weapon:true,requires:['grip']}: {})}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!validInvestment(s,target))return null;return composedTarget(s,a,'direct-runic-cast',target);
 }
 if(x.arcaneCast){
  const {spell,application,opponent,tempo,investment,weapon,powered,manifestation,relay,projection,outlet}=x.arcaneCast,m=s.arcane?.[a],p=s.arcaneSpells?.[spell],l=s.arcaneLaws?.[m?.law];
  if(!actor.living?.health.hp||!m?.spells?.[spell]?.proven||p?.law!==m.law||!l||p.manual&&!actor.knowledge.includes(p.manual)||!p.components.some(k=>l.principles[k]?.kind==='essence'&&l.principles[k].applications.includes(application)))return null;
  const guard=opponent===undefined;if(!guard&&!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const seconds=Math.max(p.seconds,guard?2:tempoProfile(tempo).seconds),target={location:actor.location,progress:0,context:{actorId:a,description:p.name+(manifestation?' · '+manifestation:'')+(relay!==undefined?' · outlet '+(relay+1):'')+(projection?' · projected figure':'')+(guard?' · magical interception':' · '+tempo+' cast'),dc:1,cost:0,seconds,uses:1,requiresKnowledge:p.manual?[p.manual]:[],successFacts:[]},arcaneUse:{spell,application,...(manifestation?{manifestation}:{}),...(relay!==undefined?{relay}:{}),...(projection?{projection}:{}) ,...(outlet===1?{outlet}: {})},combat:{...(guard?{kind:'guard',mode:'counter',against:'magical'}:{kind:'strike',opponent,damage:1,damageKind:'magical',tempo,...(weapon?{weapon:true,requires:['grip'],...(powered?{weaponPower:true}:{})}:{})}),scaling:'native',repeatable:true,...(investment>1?{investment}:{})}};
  if(!validInvestment(s,target))return null;
  return composedTarget(s,a,'direct-arcane-cast',target);
 }
 if(x.martialDisplace){
  const {technique,opponent,route,direction}=x.martialDisplace,m=s.martial?.[a],method=s.martialTechniques?.[technique];
  if(!actor.living?.health.hp||method?.personalBlade!==a||!bladeConceptAllows(s,method,'displacement')||!bladeConceptReady(s,a,method)||!m.depth?.techniques[technique]?.proven||!actor.knowledge.includes(method.knowledge)||!disclosedCombatOpponent(s,a,opponent,awareness)||!displacementPath(s,a,opponent,route,direction))return null;
  const p=controlProfile('displace-intent'),target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · '+(direction==='push'?'repel':'draw')+' through manifested intent',dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[...new Set([method.knowledge,...s.targets[route].context.requiresKnowledge])],successFacts:[]},martialUse:{law:m.law,technique,application:'intent'},combat:{kind:'control',mode:'displace-intent',opponent,route,direction,requires:p.requires,repeatable:true}};return composedTarget(s,a,'personal-concept-displacement',target);
 }
 if(x.martialSever||x.martialDevour||x.martialBind){
  const {technique,opponent}=x.martialSever??x.martialDevour??x.martialBind,m=s.martial?.[a],method=s.martialTechniques?.[technique],sever=!!x.martialSever,bind=!!x.martialBind,mode=sever?'sever-guard':bind?'bind-intent':'devour-vital';
  if(!actor.living?.health.hp||method?.personalBlade!==a||!bladeConceptAllows(s,method,sever?'sever':bind?'binding':'hunger')||!bladeConceptReady(s,a,method)||!m.depth?.techniques[technique]?.proven||!actor.knowledge.includes(method.knowledge)||!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  const p=controlProfile(mode),target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · '+(sever?'sever the prepared guard':bind?'bind with sovereign intent':'devour manifested Vital Force'),dc:1,cost:p.cost,seconds:p.seconds,uses:1,requiresKnowledge:[method.knowledge],successFacts:[]},martialUse:{law:m.law,technique,application:'intent'},combat:{kind:'control',mode,opponent,requires:p.requires,repeatable:true}};return composedTarget(s,a,sever?'personal-concept-sever':bind?'personal-concept-binding':'personal-concept-hunger',target);
 }
 if(x.martialSweep){
  const {technique,opponents,tempo}=x.martialSweep,m=s.martial?.[a],method=s.martialTechniques?.[technique];
  if(!actor.living?.health.hp||method?.personalBlade!==a||!bladeConceptAllows(s,method,'sweep')||!bladeConceptReady(s,a,method)||!m.depth?.techniques[technique]?.proven||!actor.knowledge.includes(method.knowledge)||!opponents.every(b=>disclosedCombatOpponent(s,a,b,awareness)))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · sweeping release',dc:1,cost:0,seconds:Math.max(3,tempoProfile(tempo).seconds),uses:1,requiresKnowledge:[method.knowledge],successFacts:[]},martialUse:{law:m.law,technique,application:'intent'},combat:{kind:'area',opponents:[...opponents].sort(),damage:opponents.length,damageKind:'kinetic',scaling:'native',reach:15,tempo,repeatable:true,requires:['grip','movement']}};return composedTarget(s,a,'personal-concept-sweep',target);
 }
 if(x.martialStrike){
  const {technique,application,opponent,tempo,investment,weapon}=x.martialStrike,m=s.martial?.[a],method=s.martialTechniques?.[technique],l=s.martialLaws?.[m?.law];
  if(!actor.living?.health.hp||!m?.depth?.techniques[technique]?.proven||method?.law!==m.law||(!method.applications.includes(application)&&!bladeApplication(s,a,technique,application))||method.knowledge&&!actor.knowledge.includes(method.knowledge)||!disclosedCombatOpponent(s,a,opponent,awareness))return null;
  if(['worldborne','primordial'].includes(application)&&(l?.mc01?.apex?.[application]?.technique!==technique||!m.mc01?.apex?.completed.includes(application)))return null;
  if(method.personalBlade&&(!bladeApplication(s,a,technique,application)||weapon||investment!==1))return null;
  const projected=['projection','intent','manifestation'].includes(application);
  if(projected){
   const stage=application==='projection'?'external':application;
   // Attainment grants the capability to use any personally proven compatible
   // projection, not just the named breakthrough technique. Native use still
   // checks the method's pathways, knowledge and actual reserve.
   if(!l?.mc01?.embodiment||!m.mc01?.embodiment?.includes(stage))return null;
  }
  // A proven external-force release has a bounded local reach. It is
  // paid native output rather than the force of a physically landed blow.
  const target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · '+tempo+(projected?' projection':' contact'),dc:1,cost:0,seconds:Math.max(tempoProfile(tempo).seconds,['manifestation','worldborne','primordial'].includes(application)?5:2),uses:1,requiresKnowledge:method.knowledge?[method.knowledge]:[],successFacts:[]},martialUse:{law:m.law,technique,application},combat:{kind:'strike',opponent,damage:s.embodiedAscension===true&&!projected&&!weapon?bodilyImpact(tempo):1,damageKind:'kinetic',scaling:'native',reach:projected?(method.personalBlade&&application==='intent'?15:10):2,tempo,repeatable:true,...(weapon?{weapon:true}:{}),requires:application==='kick'?['movement']:['grip','movement'],...(investment>1?{investment}:{})}};
  if(!validInvestment(s,target))return null;
  return composedTarget(s,a,'direct-martial-strike',target);
 }
 if(x.martialCounter){
  const {technique,against,investment=1,redirect=false}=x.martialCounter,m=s.martial?.[a],l=s.martialLaws?.[m?.law],method=s.martialTechniques?.[technique],h=actor.living?.health;
  const apex=['worldborne','primordial'].find(k=>l?.mc01?.apex?.[k]?.technique===technique&&m.mc01?.apex?.completed.includes(k)&&method?.applications.includes(k));
  const personal=against==='kinetic'&&investment===1&&(m?.depth?.techniques[technique]?.bladeDevelopment&&bladeApplication(s,a,technique,'projection')||method?.personalBlade===a&&bladeConceptAllows(s,method,redirect?'redirection':'ward')&&bladeConceptReady(s,a,method));
  if(redirect&&!(method?.personalBlade===a&&personal&&bladeConceptAllows(s,method,'redirection')))return null;
  const stage=personal?'external':against==='kinetic'&&['external','intent','manifestation'].find(k=>l?.mc01?.embodiment?.[k]?.technique===technique&&m.mc01?.embodiment?.includes(k)&&method?.applications.includes(k==='external'?'projection':k));
  const application=apex||(stage==='external'?'projection':stage);
  if(s.embodiedAscension!==true||!h?.hp||!Number.isSafeInteger(h.stamina)||!application||!m.depth?.techniques[technique]?.proven||method.law!==m.law||method.knowledge&&!actor.knowledge.includes(method.knowledge))return null;
  // Interpose an already mastered local force/intent instead of preparing
  // a complete outward attack. Intact supernatural reflexes are required
  // for the short response; all native funding and guard gates still apply.
  if(stage&&(!l.refinementLaw||(embodiedCapability(s,a).reflexes??0)<8||h.injuries.some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)))))return null;
  const seconds=stage?(stage==='manifestation'?2:1)+(investment>=3?1:0):5;
  const target={location:actor.location,progress:0,context:{actorId:a,description:method.name+' · '+(redirect?'return intercepted force':against+' interception'),dc:1,cost:0,seconds,uses:1,requiresKnowledge:method.knowledge?[method.knowledge]:[],successFacts:[]},martialUse:{law:m.law,technique,application},combat:{kind:'guard',mode:'counter',against,scaling:'native',repeatable:true,...(redirect?{redirect:true}:{}),...(investment>1?{investment}:{}),...(against==='magical'?{embodiedWard:true}:{})}};
  if(!validInvestment(s,target))return null;
  return composedTarget(s,a,'personal-martial-counter',target);
 }
 if(x.reinforce){
  const use=knownMartialReinforcement(s,a,x.reinforce);if(!use)return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:'Sustain '+s.martialTechniques[x.reinforce].name,dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},martialUse:use,combat:{kind:'reinforce',reinforcement:true,requires:['movement','reinforcement'],repeatable:true}};
  return composedTarget(s,a,'personal-sustained-reinforcement',target);
 }
 if(x.stance){
  // The stamina-enabled bodily pilot owns the cost; no free legacy mana
  // conversion, special technique, coordinate write, or granted permission.
  if(!actor.living?.health.hp||!Object.hasOwn(actor.living.health,'stamina'))return null;
  const target={location:actor.location,progress:0,context:{actorId:a,description:x.stance==='brace'?'Brace for impact':'Ready an evasive stance',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'guard',mode:x.stance,requires:['movement'],repeatable:true}};
  return composedTarget(s,a,'ordinary-stance',target);
 }
 if(x.spatialExchange){const input=x.spatialExchange,mark=spatialMarkDestination(s,a,typeof input==='string'?input:input.mark,4,input.application),m=s.dimensional?.[a];if(!mark)return null;const target={location:actor.location,progress:0,context:{actorId:a,description:mark.name??('Exchange positions with '+m.personalMarks[mark.id].name),dc:1,cost:1,seconds:4,uses:1,requiresKnowledge:[s.dimensionalAnchors[mark.anchor].fact],successFacts:[]},dimensionalUse:{law:m.law,application:'fold',anchor:mark.anchor,returnMark:mark.id,...(mark.application?{markApplication:mark.application}:{})},combat:{kind:'reposition',from:mark.from,to:mark.to,requires:['movement','focus'],repeatable:true}};return composedTarget(s,a,'personal-spatial-exchange',target);}
 if(x.movement){
  // Compose a portion of a known, registered local movement corridor.
  // This is not permission to invent a passage through unknown terrain.
  const h=actor.living?.health,pos=actor.combatCoordinates,{template,to}=x.movement,t=s.targets[template],c=t?.combat,ctx=t?.context;
  if(!h?.hp||!Object.hasOwn(h,'stamina')||pos?.location!==actor.location||template.startsWith('composed-combat-')||t?.secret||t?.location!==actor.location||ctx?.actorId!==a||c?.kind!=='reposition'||!c.repeatable||ctx.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||ctx.successFacts.length||!Object.keys(t).every(k=>['location','progress','context','combat',...exchangeNative].includes(k)))return null;
  const native=exchangeNative.filter(k=>Object.hasOwn(t,k));
  if(native.length&&(native.length!==1||!c.reinforcement||x.movement.technique||x.movement.spell||x.movement.nativeApplication))return null;
  const dx=c.to.x-c.from.x,dy=c.to.y-c.from.y,length=Math.hypot(dx,dy);
  const onSegment=p=>{
   const px=p.x-c.from.x,py=p.y-c.from.y,dot=px*dx+py*dy;
   return px*dy===py*dx&&dot>=0&&dot<=dx*dx+dy*dy;
  };
  // Preserve the authored direction; a return route must be known too.
  const forward=(to.x-pos.x)*dx+(to.y-pos.y)*dy;
  if(!onSegment(pos)||!onSegment(to)||forward<=0)return null;
  const ratio=Math.hypot(to.x-pos.x,to.y-pos.y)/length;
  const target={location:actor.location,progress:0,context:{...ctx,description:'Move along known local route',seconds:native.length?ctx.seconds:Math.max(1,Math.ceil(ctx.seconds*ratio)),cost:native.length?ctx.cost:Math.max(1,Math.ceil(ctx.cost*ratio)),uses:1},combat:{kind:'reposition',from:{x:pos.x,y:pos.y},to:{...to},requires:[...new Set([...(c.requires??[]),'movement'])],repeatable:true}};
  // A shortened powered route still activates the original technique in
  // full. A native-only corridor cannot become a free ordinary route.
  if(native.length){target[native[0]]=structuredClone(t[native[0]]);target.combat.reinforcement=true;}
  if(x.movement.technique){
   const use=knownMartialReinforcement(s,a,x.movement.technique);
   if(!use||exchangeNative.some(k=>Object.hasOwn(t,k)))return null;
   target.martialUse=use;target.combat.reinforcement=true;
  }
  if(x.movement.spell){
   const id=x.movement.spell,p=knownArcaneReinforcement(s,a,id);
   if(native.length||!p)return null;
   target.arcaneUse={spell:id,application:'bodily-enchantment'};target.combat.reinforcement=true;
   // Arcane owns the activation expenditure. Preserve the route's
   // geometrical travel time and the spell's minimum casting duration.
   target.context.cost=0;target.context.seconds=Math.max(target.context.seconds,p.seconds);
  }
  if(x.movement.nativeApplication){
   // Reuse a known local application of the practitioner's own discipline.
   // The route supplies geometry; the native example supplies only the
   // application, minimum action duration and access requirements.
   const id=x.movement.nativeApplication,source=s.targets[id],sc=source?.context;
   if(native.length||id.startsWith('composed-combat-')||source?.secret||source?.location!==actor.location||sc?.actorId!==a||sc.requiresKnowledge.some(k=>!actor.knowledge.includes(k)))return null;
   const key=source.dimensionalUse?'dimensionalUse':source.transmutationUse?'transmutationUse':null;
   if(!key||!Object.keys(source).every(k=>['location','progress','context','combat',key].includes(k))||source.combat&&(source.combat.kind!=='reposition'||!source.combat.reinforcement))return null;
   const use=source[key],valid=key==='dimensionalUse'?Object.keys(use).every(k=>['law','application','anchor'].includes(k))&&['weave','fold'].includes(use.application)&&s.dimensional?.[a]?.law===use.law&&s.dimensional[a].proofs.includes(use.application):Object.keys(use).every(k=>['law','application'].includes(k))&&use.application==='metamorphic'&&s.transmutation?.[a]?.law===use.law&&s.transmutation[a].proofs.length>=12;
   if(!valid)return null;
   target[key]=structuredClone(use);target.combat.reinforcement=true;
   target.context.seconds=Math.max(target.context.seconds,sc.seconds);
   target.context.cost=Math.max(target.context.cost,sc.cost);
   target.context.requiresKnowledge=[...new Set([...target.context.requiresKnowledge,...sc.requiresKnowledge])];
  }
  const composed=composedTarget(s,a,template,target);
  if(composed&&(native.length||x.movement.nativeApplication))try{const proposal={...s,targets:{...s.targets,[composed.id]:composed.target}};validateCombat(proposal);validateDimensional(proposal);validateTransmutation(proposal);validateArcane(proposal);validateMartial(proposal);}catch{return null;}
  return composed;
 }
 if(x.template.startsWith('composed-combat-'))return null;
 const t=s.targets[x.template],p=t?.combat,context=t?.context;
 const known=t=>t?.location===actor.location&&!t.secret&&t.context?.actorId===a&&t.context.requiresKnowledge.every(k=>actor.knowledge.includes(k));
 if(!actor.living?.health.hp||!known(t)||p?.repeatable!==true||context.successFacts.length)return null;
 const guard=!Object.hasOwn(x,'opponent');
 if(guard){
  // A known native counter establishes how a formula may intercept an
  // actual channel. A new spell must pass that same native application.
  if(p.kind!=='guard'||p.mode!=='counter'||p.scaling!=='native')return null;
 }else{
  const b=s.actors[x.opponent];
  if(p.kind!=='strike'||!b?.living?.health.hp||b.location!==actor.location||x.opponent===a)return null;
 }
 if(t.beastUtility||p.hunterKit||p.naturalForm||p.scaling==='patronage'||t.covenantUse||t.mysticismUse||t.godhoodUse||t.arcaneUse?.origin||t.soulAccess?.trait||t.dimensionalUse?.authority||t.runicUse&&['network','array','construct','relay','authority'].some(k=>Object.hasOwn(t.runicUse,k)))return null;
 // A target must already be locally disclosed by a known encounter; never
 // enumerate hidden actors or grant lethal authority against another foe.
 if(!guard&&x.opponent!==p.opponent&&(p.fatal||p.injury||!disclosedCombatOpponent(s,a,x.opponent,awareness)))return null;
 const target=structuredClone(t);target.progress=0;target.context.uses=1;
 if(!guard)target.context.seconds=Math.max(context.seconds,tempoProfile(x.tempo).seconds);
 if(x.spell){const m=s.arcane?.[a],spell=s.arcaneSpells?.[x.spell];if(!t.arcaneUse||Object.keys(t.arcaneUse).some(k=>!['spell','application'].includes(k))||!m?.spells?.[x.spell]?.proven||spell?.law!==m.law)return null;target.arcaneUse.spell=x.spell;target.context.seconds=Math.max(target.context.seconds,spell.seconds);}
 if(x.technique){
  const m=s.martial?.[a],tech=s.martialTechniques?.[x.technique];
  if(!target.martialUse||!m?.depth?.techniques[x.technique]?.proven||tech?.law!==m.law||!tech.applications.includes(target.martialUse.application))return null;
  target.martialUse.technique=x.technique;
 }
 if(x.inscription){
  // A replacement is a personally owned, demonstrated local instrument.
  // The source supplies the already established offensive/counter use;
  // the actual replacement supplies its own grammar, cost, wear and charge.
  const id=x.inscription,site=s.runicSites?.[id],v=s.runicArtifacts?.[id],pattern=site&&s.runicPatterns[site.pattern],law=pattern&&s.runicLaws[pattern.law];
  if(!target.runicUse||!Object.keys(target.runicUse).every(k=>['site','application'].includes(k))||!site||site.host||!v?.proven||v.owner!==a||!site.portable&&site.location!==actor.location||!pattern||!law||s.runic?.[a]?.law!==pattern.law||pattern.manual&&!actor.knowledge.includes(pattern.manual)||!pattern.glyphs.some(k=>law.glyphs[k]?.kind==='root'&&law.glyphs[k].application===target.runicUse.application))return null;
  target.runicUse.site=id;
 }
 if(!guard){target.combat.opponent=x.opponent;target.combat.tempo=x.tempo;}
 if(x.investment===1)delete target.combat.investment;else target.combat.investment=x.investment;
 if(!validInvestment(s,target))return null;
 const composed=composedTarget(s,a,x.template,target);
 if(composed&&x.inscription)try{validateRunic({...s,targets:{...s.targets,[composed.id]:composed.target}});}catch{return null;}
 return composed;
}
// Bind a proven native expression to its compatible ordinary combat delivery.
function combatMethod(s,a,target,method){
 if(method===undefined)return true;
 const root=s.targets[method+'-prove'],actor=s.actors[a];
 if(!root||!actor?.knowledge.includes('fact-'+method)||!actor.knowledge.includes('fact-'+method+'-proven'))return false;
 if(target.soulAccess){
  const p=root.soulAccess,r=target.soulAccess;
  if(!method.startsWith('original-soul-')||p?.personal!==a||!p.form||p.form!==r.form||p.law!==r.law||!soulMethodProven(s,a,method))return false;
  Object.assign(r,{focus:[...p.focus],personal:a,minimum:Math.max(r.minimum,p.minimum)});
 }else if(target.dimensionalUse){
  const p=root.dimensionalUse,r=target.dimensionalUse;
  if(!method.startsWith('original-spatial-')||p?.personal!==a||p.law!==r.law||p.application!==r.application||r.authority||!spatialMethodProven(s,a,method))return false;
  Object.assign(r,{routing:[...p.routing],personal:a});
 }else if(target.transmutationUse){
  const p=root.transmutationUse,r=target.transmutationUse;
  if(!method.startsWith('original-genesis-')||p?.personal!==a||p.law!==r.law||p.application!==r.application||!genesisMethodProven(s,a,method))return false;
  Object.assign(r,{coupling:{...p.coupling},personal:a});
 }else if(target.mysticismUse){
  const p=root.mysticismUse,r=target.mysticismUse;
  if(!method.startsWith('original-mystic-')||p?.law!==r.law||p.site!==r.site||r.mode!=='manifestation'||!mysticMethodProven(s,a,method))return false;
  r.focus=p.focus;
 }else if(target.godhoodUse){
  const p=root.godhoodUse,r=target.godhoodUse;
  if(!method.startsWith('original-divine-')||p?.law!==r.law||p.domain!==r.domain||r.mode!=='anchor'||!divineMethodProven(s,a,method))return false;
  r.shaping=p.shaping;
 }else return false;
 target.context.requiresKnowledge=[...new Set([...target.context.requiresKnowledge,'fact-'+method,'fact-'+method+'-proven'])];
 target.context.description=s.world.entities[method].name+' · '+target.context.description;
 return true;
}
function composedTarget(s,a,template,target){
 const id='composed-combat-'+hash([a,template,target]).slice(0,32);
 if(s.targets[id]){
  const original=structuredClone(s.targets[id]);original.progress=0;
  if(hash(original)!==hash(target))return null;
  return {id,target:s.targets[id]};
 }
 return {id,target};
}
// Offer personally known direct applications to the same tactical planner.
// No permission is generated, and no opponent's private reserves or
// capabilities enter the choices. Composition still validates each use.
function nativeCombatChoices(s,a,awareness){
 const actor=s.actors[a],choices=[],channels=new Set([...awareness.threats.values()].map(x=>x.kind)),retaliate=actor.agency.personality.ambition>actor.agency.personality.caution;
 const offer=(key,fields,against,explicit=false,damageKinds=[undefined])=>{
  for(const channel of against)if(channels.has(channel))choices.push({[key]:{...fields,investment:1,...(explicit?{against:channel}:{})}});
  if(retaliate)for(const opponent of awareness.threats.keys())for(const damageKind of damageKinds)for(const tempo of s.embodiedAscension===true&&key!=='divineCast'?['quick','committed','heavy']:['quick'])choices.push({[key]:{...fields,investment:1,opponent,tempo,...(damageKind?{damageKind}:{})}});
 };
 // The same attained bodily counter available to the player is also
 // available to an independent practitioner. Composition checks the
 // completed technique, actual force, stamina and typed opposition.
 const martial=s.martial?.[a],ml=s.martialLaws?.[martial?.law];
 for(const application of ['worldborne','primordial']){
  const technique=ml?.mc01?.apex?.[application]?.technique;
  if(!technique||!martial.mc01?.apex?.completed.includes(application)||!martial.depth?.techniques[technique]?.proven)continue;
  for(const against of ['kinetic','magical'])if(channels.has(against))choices.push({martialCounter:{technique,against}});
 }
 // A readied projected interception is a deliberate response to visible
 // native pressure, not an unsolicited permanent guard or generic shield.
 const cues=[...awareness.threats.values()].filter(x=>x.martialPreparation);
 if(s.embodiedAscension===true&&cues.length)for(const stage of ['external','intent','manifestation']){
  const technique=ml?.mc01?.embodiment?.[stage]?.technique;
  if(!technique||!martial.mc01?.embodiment?.includes(stage)||!martial.depth?.techniques[technique]?.proven)continue;
  choices.push({martialCounter:{technique,against:'kinetic'}});
  if(cues.some(x=>x.concentrated))for(const investment of [2,3,4])choices.push({martialCounter:{technique,against:'kinetic',investment}});
 }
 if(retaliate)for(const [technique,proof] of Object.entries(martial?.depth?.techniques??{})){
  const method=s.martialTechniques[technique];if(!proof.proven||!method)continue;
  if(method.bladeConcept){const opponents=[...awareness.threats.keys()].slice(0,3);if(opponents.length>=2&&bladeConceptAllows(s,method,'sweep'))choices.push({martialSweep:{technique,opponents,tempo:'committed'}});if(bladeConceptAllows(s,method,'sever'))for(const opponent of awareness.threats.keys())if(activeCombatGuard(s,opponent))choices.push({martialSever:{technique,opponent}});if(bladeConceptAllows(s,method,'hunger'))for(const [opponent,cue] of awareness.threats)if(cue.martial||cue.martialPreparation)choices.push({martialDevour:{technique,opponent}});if(bladeConceptAllows(s,method,'binding'))for(const opponent of awareness.threats.keys())choices.push({martialBind:{technique,opponent}});if(bladeConceptAllows(s,method,'displacement'))for(const opponent of awareness.threats.keys())for(const route of Object.keys(s.targets))if(displacementPath(s,a,opponent,route,'push'))choices.push({martialDisplace:{technique,opponent,route,direction:'push'}});continue;}
  for(const application of [...method.applications,...(method.personalBlade?['projection','intent'].filter(k=>bladeApplication(s,a,technique,k)):[])])if(['strike','punch','kick','projection','intent','manifestation','worldborne','primordial'].includes(application))for(const opponent of awareness.threats.keys())for(const tempo of s.embodiedAscension===true&&['strike','punch','kick','worldborne','primordial'].includes(application)?['quick','committed','heavy']:['quick'])choices.push({martialStrike:{technique,application,opponent,tempo,investment:1}});
 }
 for(const [technique,proof] of Object.entries(martial?.depth?.techniques??{}))if(proof.proven&&channels.has('kinetic')){const method=s.martialTechniques[technique];if(proof.bladeDevelopment&&bladeApplication(s,a,technique,'projection')||bladeConceptAllows(s,method,'ward'))choices.push({martialCounter:{technique,against:'kinetic'}});if(bladeConceptAllows(s,method,'redirection'))choices.push({martialCounter:{technique,against:'kinetic',redirect:true}});}
 const equipped=equipmentView(s,a).equipment?.weapon;
 if(retaliate&&equipped?.system==='martial'&&equipped.channel==='kinetic')for(const [technique,proof] of Object.entries(martial?.depth?.techniques??{})){
  const method=s.martialTechniques[technique];if(!proof.proven||!method)continue;
  for(const application of method.applications)if(['strike','cut','thrust'].includes(application))for(const opponent of awareness.threats.keys())choices.push({martialStrike:{technique,application,opponent,tempo:'quick',investment:1,weapon:true}});
 }
 const arc=s.arcane?.[a],al=s.arcaneLaws?.[arc?.law];
 for(const [spell,proof] of Object.entries(arc?.spells??{})){
  const def=s.arcaneSpells[spell];if(!proof.proven||!def||def.manual&&!actor.knowledge.includes(def.manual))continue;
  // Prepared sustained circuits use the same native locality, expiry and
  // funding checks as player casts. Do not offer unprepared circuits.
  if(def.sustained&&!activeSustainedCircuits(s,a,arc).some(v=>v.spell===spell))continue;
  for(const application of ['heat','move'])if(def.components.some(k=>al.principles[k]?.kind==='essence'&&al.principles[k].applications.includes(application))){
   offer('arcaneCast',{spell,application},['magical']);
   // An already raised local expression is a separate lawful response.
   // Native use rechecks the exact circuit, application, expiry and funding.
   for(const manifestation of ['release','domain','world','personal']){
    const apex=manifestation==='world'||manifestation==='personal',active=apex?arc.apex?.world:arc.advanced?.[manifestation],mobile=manifestation==='release'&&arc.advanced?.personalReleases?.[active?.signature]?.mobile;
    if(active&&(active.location===actor.location||mobile)&&active.until>s.time&&arc.advanced?.integrated?.includes(spell)&&(manifestation!=='personal'||arc.apex?.personal?.application===application))offer('arcaneCast',{spell,application,manifestation},['magical']);
   }
   const release=arc.advanced?.release,array=arc.advanced?.personalReleases?.[release?.signature];if(retaliate&&array?.mode==='relay'&&(release.signature===spell||array.applications?.includes(spell))&&release.location===actor.location&&release.until>s.time)for(let relay=0;relay<array.anchors.length;relay++)for(const opponent of awareness.threats.keys())choices.push({arcaneCast:{spell,application,opponent,tempo:'quick',investment:1,manifestation:'release',relay}});
   // The tactical owner may use a real active projected figure rather
   // than assuming every native cast starts at the caster's body.
   if(retaliate)for(const v of activeSustainedCircuits(s,a,arc)){
    const x=arc.middle?.personalProjections?.[v.spell];
    if(!v.projection||!x||v.spell!==spell&&!Object.hasOwn(x.applications??{},spell))continue;
    for(const opponent of awareness.threats.keys()){const cast={spell,application,opponent,tempo:'quick',investment:1,projection:v.spell===spell?true:v.spell};choices.push({arcaneCast:cast});if(v.echo)choices.push({arcaneCast:{...cast,outlet:1}});}
   }
   if(retaliate&&equipped?.system==='arcane'&&equipped.channel==='magical')for(const opponent of awareness.threats.keys())choices.push({arcaneCast:{spell,application,opponent,tempo:'quick',investment:1,weapon:true}});
  }
 }
 const soul=s.souls?.[a];
 for(const [form,rank] of Object.entries({projection:9,incarnation:10,split:11,domain:12,world:16,primordial:18}))if((soul?.proofs.length??0)>=rank)offer('soulCast',{form},['spiritual']);
 const chorus=soul?.manifestations?.chorus;if(retaliate&&chorus?.until>s.time&&chorus.location===actor.location)for(const opponent of awareness.threats.keys()){choices.push({soulCast:{form:'domain',opponent,tempo:'quick',investment:1,chorus:chorus.id}});for(const chorusApplication of Object.keys(soul.manifestations.personalChoruses?.[chorus.id]?.applications??{}))choices.push({soulCast:{form:'domain',opponent,tempo:'quick',investment:1,chorus:chorus.id,chorusApplication}});}
 const space=s.dimensional?.[a];
 for(const anchor of space?.anchors??[])if(s.dimensionalAnchors[anchor]?.location===actor.location)for(const application of ['weave','fold'])if(space.proofs.includes(application)){
  offer('spatialCast',{anchor,application},['kinetic','magical'],true);
  // A locally maintained authority may enhance a paid release; the native
  // planner rechecks duration, actual reserves and strain for every action.
  if(space.authority?.anchor===anchor&&space.authority.until>s.time)offer('spatialCast',{anchor,application,authority:true},['kinetic','magical'],true);
 }
 if(s.transmutation?.[a]?.form?.remaining>0)offer('genesisCombat',{},['kinetic']);
 for(const mode of ['manifestation','domain','incarnation']){const sacred=s.mysticism?.[a]?.[mode];if(sacred?.remaining>0&&sacred.until>s.time)offer('sacredCast',{site:sacred.site,...(mode==='manifestation'?{}:{mode})},['magical','spiritual'],true,['magical','spiritual']);}
 const radiant=sacredRadiance(s,a,s.mysticism?.[a]?.manifestation?.mission);
 if(retaliate&&radiant)for(const opponent of awareness.threats.keys())choices.push({sacredCast:{site:radiant.site,embodiment:radiant.mission,opponent,tempo:'quick',damageKind:radiant.channel,investment:1}});
 const firmament=s.divineFirmaments?.[a],divine=firmament?.anchor;
 if(firmament?.proofs.length>=3&&s.divineDomains[firmament.domain]?.location===actor.location)offer('divineCast',{domain:firmament.domain,mode:'domain'},['kinetic','magical','spiritual'],true,['magical','spiritual']);
 if(divine?.location===actor.location){
  offer('divineCast',{domain:divine.domain},['kinetic','magical','spiritual'],true,['magical','spiritual']);
  const m=s.divineFirmaments[a];if(m.proofs.length>=6)offer('divineCast',{domain:divine.domain,mode:'authority'},['kinetic','magical','spiritual'],true,['magical','spiritual']);if(m.proofs.length>=7&&m.manifestation?.remaining>0&&m.manifestation.until>s.time)offer('divineCast',{domain:divine.domain,mode:'manifestation'},['kinetic','magical','spiritual'],true,['magical','spiritual']);
 }
 for(const [site,artifact] of Object.entries(s.runicArtifacts??{})){
  const def=s.runicSites[site];if(artifact.owner!==a||!artifact.proven||!def.portable&&def.location!==actor.location||def.host&&(!hostSound(s,a,def)||equipped?.item!==def.host.item))continue;
  const pattern=s.runicPatterns[def.pattern],law=s.runicLaws[pattern.law];
  for(const application of new Set(pattern.glyphs.filter(k=>law.glyphs[k]?.kind==='root').map(k=>law.glyphs[k].application)))offer('runicCast',{site,application},def.host?[]:['kinetic','magical'],true);
 }
 // Offer proven personal variants of compatible native deliveries, not a
 // separate decision tree or an automatic activation. Actual cost and
 // tactical suitability remain with the existing NPC combat planner.
 for(const choice of [...choices]){
  const key=Object.keys(choice)[0],v=choice[key],prefix={soulCast:'soul',spatialCast:'spatial',genesisCombat:'genesis',sacredCast:'mystic',divineCast:'divine'}[key];
  if(!prefix)continue;
  for(const fact of actor.knowledge)if(fact.startsWith('fact-original-'+prefix+'-')&&fact.endsWith('-proven')){
   const method=fact.slice(5,-7),candidate={[key]:{...v,method}};
   if(composeCombat(s,a,candidate,awareness))choices.push(candidate);
  }
 }
 // Covenant's independent exact permission is not a fallback capability.
 // Its existing authorised target remains eligible through ordinary NPC goals.
 // Observed resistance may justify spending more on a personally known
 // direct attack. Retain the ordinary alternatives; the existing tactical
 // ranking, investment ceiling and planner decide whether the extra cost
 // is worthwhile and feasible. No hidden defence values or new permissions.
 const stronger=[];
 for(const option of choices){
  const [key,fields]=Object.entries(option)[0];
  if(fields.investment!==1||fields.chorus)continue;
  // A penetrated paid interception justifies a stronger owned counter.
  // The existing native investment planner owns its cost, attainment,
  // channel and remaining apparatus; no defence is created by preview.
  if(fields.opponent===undefined){
   if(s.embodiedAscension!==true||key==='divineCast'||key==='martialCounter'||actor.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))continue;
   const channel=fields.against??({arcaneCast:'magical',soulCast:'spiritual',genesisCombat:'kinetic'})[key];
   const penetrated=awareness.defences.filter(d=>d.mode==='counter'&&d.kind===channel&&d.damage>0&&awareness.threats.has(d.opponent)).slice(0,3);
   for(let investment=2;investment<=Math.min(4,1+penetrated.length);investment++)stronger.push({[key]:{...fields,investment}});
   continue;
  }
  const stopped=awareness.history.filter(e=>e.opponent===fields.opponent).slice(0,3)
   .filter(e=>['combat-countered','combat-suppressed'].includes(e.outcome));
  const projected=s.embodiedAscension===true&&key==='martialStrike'&&['projection','intent','manifestation'].includes(fields.application);
  // Do not forget the intensity of an actual failed release just because
  // the next response missed or the practitioner switched techniques.
  // Successful contact without a decisive finish also establishes a real
  // engagement. A serious combatant can concentrate a known release even
  // if the weaker version landed. Native funding and form gates still apply.
  const engaged=s.embodiedAscension===true&&key!=='divineCast'&&actor.agency.personality.ambition>actor.agency.personality.caution?awareness.history.filter(e=>e.opponent===fields.opponent&&['combat-hit','combat-staggered'].includes(e.outcome)).slice(0,3).length:0;
  const ceiling=s.embodiedAscension===true?Math.min(4,Math.max(1+stopped.length,1+engaged,...stopped.map(e=>(e.investment??1)+1))):1+stopped.length;
  for(let investment=2;investment<=ceiling;investment++){
   stronger.push({[key]:{...fields,investment}});
   if(projected&&stopped.length>=2)stronger.push({[key]:{...fields,investment,tempo:'committed'}},{[key]:{...fields,investment,tempo:'heavy'}});
  }
 }
 return choices.concat(stronger);
}
// A brief recovery action is an ordinary physical capability, not a
// site-specific technique. Earned physiological healing uses the health owner; no mana or native reserve recovery.
function contextualBreathing(s,a){
 const actor=s.actors[a],h=actor.living?.health,recovery=activeRecovery(s,a);
 if(!h?.hp||!recovery&&(!Object.hasOwn(h,'stamina')||h.stamina>=h.maxStamina)&&!naturalRecovery(s,a,10,true))return null;
 // An independently fighting actor can recover only for the remaining
 // physical opening, rather than always losing ten seconds to a rest.
 // Ordinary stamina restoration and explicit player breathing are unchanged.
 // An exhausted actor retains the established longer stamina-restoration
 // option. A short physical opening alone grants no extra restoration.
 const lowStamina=Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/4);
 const seconds=actor.agency?.combatTactics&&recovery&&!lowStamina?Math.min(10,recovery.until-s.time):10;
 const target={location:actor.location,progress:0,context:{actorId:a,description:'Catch your breath',dc:1,cost:0,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'recover',repeatable:true}};
 const id='combat-breath-'+hash([a,target]).slice(0,32);
 return {id,target:s.targets[id]??target};
}
export function inspectCombatComposition(s,actorId,principal,composition){
 validate(s);
 const npc=contextualNpcCombat(s,{actorId,intent:'attempt',inputs:{composition}},principal);
 if(!npc&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 if(validComposition(composition)&&composition.covenantCombat){const x=covenantCombatPlan(s,actorId,composition.covenantCombat);if(!x)return {ready:false,reason:'composition-capability'};const p=planAction(x.state,{actorId,targetId:x.targetId,intent:'attempt'},principal);return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId:x.targetId,applicationId:x.applicationId,authorizationId:x.authorizationId,intent:'attempt',inputs:{composition:structuredClone(composition)},seconds:p.action.seconds,expenditure:combatExpenditure(p),requiresIndependentPermission:true};}
 const x=composeCombat(s,actorId,composition);if(!x)return {ready:false,reason:'composition-capability'};
 const planning={...s,targets:{...s.targets,[x.id]:x.target}};
 // Check existing combat registration and the actual execution planner.
 try{validateCombat(planning);validateArcane(planning);validateMartial(planning);validateRunic(planning);}catch{return {ready:false,reason:'composition-capability'};}
 const p=planAction(planning,{actorId,targetId:x.id,intent:'attempt'},principal);
 const funding=!p.reason&&x.target.combat.repeatable?fundingCeiling(planning,actorId,p):null;
 return p.reason?{ready:false,reason:p.reason}:{ready:true,targetId:x.id,intent:'attempt',inputs:{composition:structuredClone(composition)},seconds:p.action.seconds,expenditure:combatExpenditure(p),...(funding?{funding}:{}),...(p.combat.controlledForce?{controlledForce:{...p.combat.controlledForce,output:p.combat.bodilyOutput}}:{})};
}

// The gameplay host may allow one already-aware opponent to finish an
// independently selected, shorter local action during preparation.
// Both actions still enter the same resolver and shared clock.
export function resolve(s,q,principal){return resolveAction(s,q,principal,false);}
export function resolveEncounter(s,q,principal){return resolveAction(s,q,principal,true);}
// Use the ordinary resolver's actual prepared duration before any reaction,
// RNG draw or payment. The gameplay owner has already restricted the request
// to an explicitly authorised routine; the clock ceiling is not a new law.
export function resolveWithinTime(s,q,principal,completeBy,allowReaction=false){
 if(!uint(completeBy))throw Error('invalid time ceiling');
 return resolveAction(s,q,principal,allowReaction,undefined,false,completeBy);
}
// Repeatable local applications already validated by the native owners.
// The earlier action completes normally, including its own finite costs.
// Preparation interruption currently supports mundane strikes and direct
// Arcane casting, whose failure expenditure is already defined.
const exchangeNative=['martialUse','martialIntentUse','arcaneUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse'];
function localExchange(p){
 const t=p.t,c=t.combat;
 // A specific granted Covenant contact is deliberately single-use.
 // Its inability to recur does not make its preparation instantaneous.
 const grantedContact=c?.kind==='strike'&&c.scaling==='native'&&p.covenant?.consumePermission&&!p.covenant.proof&&!p.covenant.networkUse&&['cooperative','projection','embodiment'].includes(t.covenantUse?.mode)&&t.context?.uses===1&&t.context.successFacts.length===0;
 // Linked core applications are also valid single-use registered
 // contacts; do not override the native prohibition on repeatability.
 const linkedContact=c?.kind==='strike'&&c.scaling==='native'&&t.runicUse?.network===true&&!!p.runicUse?.donor&&!p.runicUse.apex&&t.context?.uses===1&&t.context.successFacts.length===0;
 return (c?.repeatable===true||grantedContact||linkedContact)&&(['strike','guard','reposition','reinforce'].includes(c.kind)||c.kind==='control'&&['grapple','disarm','escape','maintain','pin','capture'].includes(c.mode))&&Object.keys(t).every(k=>['location','progress','context','combat',...exchangeNative].includes(k))&&
  !p.arena&&!p.sponsorship&&!p.circlePrize&&!p.patronageEffect&&!p.utility&&!p.grand&&!p.support&&!p.travel;
}
// Close native bodily delivery has an observable physical carrier. A
// projection or remote native effect does not become visible merely
// because its damage channel is kinetic.
function closeNativeContact(s,p){
 const t=p.t,c=t.combat;
 return s.embodiedAscension===true&&c?.kind==='strike'&&c.scaling==='native'&&c.damageKind==='kinetic'&&(c.reach??2)<=2&&
  (!!p.technique&&!!t.martialUse&&!t.martialUse.scope&&!['projection','intent','manifestation'].includes(t.martialUse.application)||
   t.transmutationUse?.application==='metamorphic'&&!!p.transmutation?.metamorph&&!p.transmutation.proof&&!p.transmutation.consume&&!p.transmutation.vital);
}
// Local, already manifested personal circuits have the same preparation
// interval as direct spells. The paid native planner has established their
// exact active identity; do not exempt them from an observed response.
function personalArcaneContact(s,p){
 const u=p.t.arcaneUse,v=p.arcaneUse;
 return !!(s.embodiedAscension===true&&u&&v&&['release','domain'].includes(u.manifestation)&&v.manifestation===u.manifestation&&(v.personalRelease||v.personalDomain)&&
  Object.keys(u).every(k=>['spell','application','manifestation'].includes(k))&&!v.origin&&!v.field&&!v.sustained&&!s.arcaneSpells[u.spell]?.sustained);
}
// A paid local projected figure or relay delivers through an exact
// native origin. Earlier responses can recheck that origin; witnessed
// owner-bound outlets may also settle independently committed contacts.
function projectedArcaneContact(s,p){
 const u=p.t.arcaneUse,v=p.arcaneUse;
 return !!(s.embodiedAscension===true&&u&&v?.relay&&!v.origin&&!v.field&&(v.personalProjection&&u.projection||v.personalRelease&&u.manifestation==='release'&&Object.hasOwn(u,'relay')));
}
// No new proof or independently owned donor is created at common contact.
function witnessedArcaneOutlet(s,p){
 if(!projectedArcaneContact(s,p))return false;
 const v=p.arcaneUse,m=s.arcane?.[p.t.context.actorId],x=m?.middle?.personalProjections?.[v.personalProjection],r=m?.advanced?.personalReleases?.[v.personalRelease];
 return x?x.uses>0&&x.outletWitnesses?.includes(v.relay.index)&&(v.spell===v.personalProjection||x.applications?.[v.spell]>0):!!r?.witnessed.includes(v.spell)&&r.relayWitnesses?.includes(v.relay.index);
}
function runicContactSites(p){
 const u=p.runicUse;
 return u?[...new Set([u.site,u.donor,u.latticeSupply?.site].filter(Boolean))]:[];
}
function ownedRunicContact(s,p){
 const t=p.t,u=p.runicUse,a=t.context.actorId;
 if(!u||u.apex||!Object.keys(t.runicUse).every(k=>['site','application','network'].includes(k)))return false;
 if(u.donor&&(!t.runicUse.network||!s.runicArtifacts?.[u.site]?.networked))return false;
 return runicContactSites(p).every(id=>{
  const site=s.runicSites?.[id],v=s.runicArtifacts?.[id];
  return !!site&&!site.host&&(site.portable||site.location===t.location)&&v?.owner===a&&v.proven;
 });
}
function preparableStrike(s,p){
 const t=p.t,c=t.combat;
 if(!localExchange(p)||c.kind!=='strike'||c.naturalForm||c.hunterKit)return false;
 // A readied ordinary or direct Arcane weapon is a real planned delivery.
 // Its preparation cost includes activation mana; contact alone starts
 // the item cooldown and spends wear. No activation on interruption.
 if(c.weapon){
  if(!p.combat.weapon||c.reinforcement)return false;
  if(!exchangeNative.some(k=>Object.hasOwn(t,k)))return !c.scaling&&c.damageKind==='kinetic';
  if(!t.arcaneUse&&!closeNativeContact(s,p))return false;
 }
 if(!exchangeNative.some(k=>Object.hasOwn(t,k)))return !c.scaling&&c.damageKind==='kinetic';
 if(c.reinforcement===true&&t.martialUse)return c.damageKind==='kinetic'&&!!p.technique;
 if(c.reinforcement===true&&t.transmutationUse)return c.damageKind==='kinetic'&&p.transmutation?.metamorph&&!p.transmutation.proof&&!p.transmutation.consume&&!p.transmutation.vital;
 // These funded bodily applications already have interruption settlement
 // through their native owners. No first proofs or delegated permissions.
 if(c.reinforcement===true&&t.arcaneUse)return c.damageKind==='kinetic'&&p.arcaneUse?.sustained&&t.arcaneUse.application==='bodily-enchantment';
 if(c.reinforcement===true&&t.soulAccess)return c.damageKind==='kinetic'&&t.soulAccess.form==='incarnation'&&!!p.soulAccess&&!p.soulAccess.consume;
 if(c.reinforcement===true&&t.covenantUse)return c.damageKind==='kinetic'&&p.covenant?.consumePermission&&!p.covenant.proof&&!p.covenant.networkUse;
 if(c.scaling!=='native')return false;
 if(t.arcaneUse)return c.damageKind==='magical'&&(Object.keys(t.arcaneUse).every(k=>['spell','application'].includes(k))&&!s.arcaneSpells[t.arcaneUse.spell]?.sustained||!c.weapon&&(personalArcaneContact(s,p)||projectedArcaneContact(s,p)));
 if(t.martialUse||t.martialIntentUse)return c.damageKind==='kinetic'&&!!p.technique;
 if(t.soulAccess)return c.damageKind==='spiritual'&&!!p.soulAccess&&!p.soulAccess.consume;
 if(t.dimensionalUse)return c.damageKind==='magical'&&!!p.dimensional&&!p.dimensional.proof&&!p.dimensional.authorityUsed&&!p.dimensional.travel;
 if(t.runicUse){
  return c.damageKind==='magical'&&ownedRunicContact(s,p);
 }
 if(t.transmutationUse)return c.damageKind==='kinetic'&&p.transmutation?.metamorph&&!p.transmutation.proof&&!p.transmutation.consume&&!p.transmutation.vital;
 // Single-pact consent is bound to this exact registered application.
 // Network authorizations, first advancement proofs and delegated sources
 // are deliberately excluded until their shared permissions can be settled.
 if(t.covenantUse)return !!p.covenant?.consumePermission&&!p.covenant.proof&&!p.covenant.networkUse;
 if(t.mysticismUse)return p.mysticism?.kind==='use-manifestation'&&!p.mysticism.source&&!!s.mysticism?.[t.context.actorId]?.manifestation;
 if(t.godhoodUse)return ['domain','anchor'].includes(t.godhoodUse.mode)&&(s.divineFirmaments?.[t.context.actorId]?.proofs.length??0)>=3&&!!p.godhood?.deu&&!p.godhood.source;
 return false;
}
// Equal-time reciprocal contact is already feasible at commitment.
// Allow ordinary strikes and direct Arcane casts without stateful protection.
// Direct refined Arcane pairs can also reserve their already committed
// casting cost against their own mana barrier. Other protection owners
// still require separate joint expenditure arbitration.
// Contact eligibility follows independent actor-owned settlement, not a
// matrix of attacker/defender discipline combinations. Retain exclusions
// for currently unarbitrated shared or state-changing native effects.
function independentContact(s,plan,incoming){
 const t=plan.t,c=t.combat,p=plan.combat,a=t.context.actorId,x=s.actors[a],m=s.arcane?.[a],z=s.souls?.[a],v=s.martial?.[a];
 // A personal blade strike spends only the committed actor's Vital
 // Force and exact deployed contacts. Ordinary native bodily defence
 // cannot spend those contacts; counter/trait effects remain excluded.
 const directBlade=!!(s.embodiedAscension===true&&v?.awake&&t.martialUse&&!t.martialUse.scope&&c.damageKind==='kinetic'&&!c.weapon&&plan.technique?.personalBlade&&!plan.technique.geography&&!plan.technique.capturedForce&&!s.martialTechniques[t.martialUse.technique]?.bladeConcept);
 // These personal manifestations consume only the prepared SU, with no
 // origin use, shared authority grant or apex identity expenditure.
 const projection=['projection','incarnation','split','domain','world','primordial'].includes(t.soulAccess?.form)&&c.damageKind==='spiritual'&&plan.soulAccess?.su>0&&!plan.soulAccess.coherence&&!plan.soulAccess.consume&&!t.soulAccess.chorus;
 // Local established networks can spend their own physically separate
 // cores at contact. A foreign/delegated source remains excluded.
 const directRunic=!!(t.runicUse&&c.damageKind==='magical'&&!c.weapon&&ownedRunicContact(s,plan));
 // A previously attained local spatial weave/fold settles only the
 // practitioner's own SRU, strain and failure wear. Personal boundaries
 // can spend only uncommitted resonance; shared sanctuaries stay excluded.
 const directSpatial=!!(s.dimensional?.[a]&&t.dimensionalUse&&['weave','fold'].includes(t.dimensionalUse.application)&&c.damageKind==='magical'&&!c.weapon&&plan.dimensional?.sru>0&&!plan.dimensional.proof&&!plan.dimensional.authorityUsed&&!plan.dimensional.travel&&!t.dimensionalUse.authority);
 const directGenesis=!!(s.transmutation?.[a]&&t.transmutationUse?.application==='metamorphic'&&c.damageKind==='kinetic'&&(c.reinforcement===true||s.embodiedAscension===true&&c.scaling==='native')&&!c.weapon&&plan.transmutation?.metamorph&&!plan.transmutation.proof&&!plan.transmutation.consume&&!plan.transmutation.vital&&!plan.transmutation.sanctuaryWards?.length);
 // Established local divine expressions spend only the holder's DEU,
 // not a first claim, borrowed domain, source or patronage reserve.
 const directDivine=!!(s.divineFirmaments?.[a]?.proofs.length>=4&&t.godhoodUse?.mode==='anchor'&&c.damageKind==='magical'&&!c.weapon&&plan.godhood?.kind==='use-anchor'&&plan.godhood.deu>0&&!plan.godhood.source);
 // Personal prepaid manifestations are finite, separate from patron DP
 // and shared sanctified or domain authority. Only the holder's established
 // local manifestation is eligible; its live patron must not be a combatant.
 const sacred=s.mysticism?.[a],manifest=sacred?.manifestation;
 const directSacred=!!(sacred?.proofs.length>=6&&t.mysticismUse?.mode==='manifestation'&&['magical','spiritual'].includes(c.damageKind)&&!c.weapon&&plan.mysticism?.kind==='use-manifestation'&&!plan.mysticism.source&&manifest?.site===t.mysticismUse.site&&manifest.remaining>=(plan.mysticism.combatUses??1)&&sacred.patron!==incoming.t.context.actorId);
 // Independently authorized single-pact contacts may be local or
 // projected. The spirit must remain distinct from both combatants;
 // native preparation has already bound the exact source and mission.
 const cv=s.covenant?.[a],cp=plan.covenant,pact=s.covenantPacts?.[cp?.pactId],mode=t.covenantUse?.mode,grant=pact?.state?.permission;
 const directCovenant=!!(cv?.proofs.length>=({cooperative:7,projection:8,embodiment:9}[mode]??Infinity)&&['magical','spiritual'].includes(c.damageKind)&&!c.weapon&&cp?.consumePermission&&!cp.proof&&!cp.networkUse&&cp.cru>0&&pact?.initiator===a&&pact.spirit!==incoming.t.context.actorId&&grant?.mode===mode&&s.actors[pact.spirit]?.location===grant.source&&(mode==='projection'?grant.source!==t.location:grant.source===t.location));
 if(!preparableStrike(s,plan)||c.fatal||c.scaling&&!t.arcaneUse&&!directBlade&&!projection&&!directRunic&&!directSpatial&&!directGenesis&&!directDivine&&!directSacred&&!directCovenant||(p.ward&&(p.ward.worldBoundary||p.ward.sanctuary))||p.group?.opening||p.group?.cover||p.guard==='counter')return false;
 // Ordinary prepaid brace/evade and positional adjustments belong to
 // distinct participants. Neither consumes another actor's resource.
 // Direct personal Arcane casts have no shared grant or donor. Their mana
 // barrier already reserves the committed cast cost at the common instant.
 // Advanced attainment and the mana-heart/circuit inheritances do not
 // themselves create another reactive resource owner. Keep other traits,
 // weapon activation, delegated and state-changing effects outside this path.
 const directArcane=!!(m&&t.arcaneUse&&c.damageKind==='magical'&&!c.weapon&&
  (Object.keys(t.arcaneUse).every(k=>['spell','application'].includes(k))&&!plan.arcaneUse?.manifestation||personalArcaneContact(s,plan)||witnessedArcaneOutlet(s,plan))&&
  !plan.arcaneUse?.origin&&!plan.arcaneUse?.field&&(!plan.arcaneUse?.sustained||witnessedArcaneOutlet(s,plan))&&m.stability>=2);
 const traits=x.living.development?.constitutions??[];
 const personalArcaneTraits=directArcane&&traits.every(k=>k.nativeLaw==='arcane-v1'&&['infinite-astral-mana-heart','heavens-perfect-circuit'].includes(k.id));
 const personalGenesisTraits=directGenesis&&traits.every(k=>k.nativeLaw==='transmutation-v1'&&k.origin==='acquired'&&k.id==='genesis-imprint-'+s.transmutation[a].refinement);
 // Seraphic embodiment increases the separately funded sacred reserve;
 // it introduces no additional contact owner for a personal radiance.
 // Retain the veto for other inherited active gifts and votive rescue.
 const personalSacredTraits=directSacred&&!!plan.mysticism.radiance&&!sacred.votive&&traits.every(k=>k.nativeLaw==='mysticism-v1'&&k.origin==='inherited'&&k.id==='seraphic-incarnation-bloodline');
 if(x.wildlife||traits.length&&!personalArcaneTraits&&!personalGenesisTraits&&!personalSacredTraits||x.living.race||s.goods?.equipment?.[a]?.weapon&&s.goods.equipment[a].weapon!==p.weapon?.item)return false;
 if(s.runic?.[a]&&!directRunic||s.dimensional?.[a]&&!directSpatial||s.transmutation?.[a]&&!directGenesis||s.divineFirmaments?.[a]&&!directDivine||sacred&&!directSacred||cv&&!directCovenant||s.patronages?.[a]||s.lifecycles?.[a]&&(!projection||!z?.apex||s.lifecycles[a].death||s.reincarnations?.[a]))return false;
 if((m||z||v||directRunic||directSpatial||directGenesis||directDivine||directSacred||directCovenant)&&(c.injury||incoming.t.combat.injury))return false;
 if(v&&(!v.awake||Object.keys(v.gifts??{}).length||t.martialIntentUse||t.martialUse&&!(directBlade||c.reinforcement===true&&plan.technique)||c.damageKind!=='kinetic'))return false;
 // Direct cast reserves MU; an early unrefined passive Arcane enrollee
 // has no funded barrier and no competing Arcane state to settle.
 if(m&&!(directArcane||t.arcaneUse&&m.circle<8&&m.stability>=2&&!m.middle?.field&&!m.middle?.sustained||!m.barrier&&m.circle<3&&!s.arcaneLaws[m.law]?.refinementLaw&&(t.arcaneUse||incoming.t.arcaneUse)))return false;
 if(z&&!(projection&&z.proofs.length>=9&&!z.resonanceWard&&!z.architecture&&!z.origins&&z.coherence>0&&z.integrity>0&&z.consciousness>0&&!z.apex?.survival))return false;
 return true;
}
function simultaneousStrikes(s,p,other){
 if(!independentContact(s,p,other)||!independentContact(s,other,p))return false;
 const items=[p,other].flatMap(x=>Object.values(s.goods?.equipment?.[x.t.context.actorId]??{}));
 const inscriptions=[p,other].flatMap(runicContactSites);
 return new Set(items).size===items.length&&new Set(inscriptions).size===inscriptions.length;
}
// First-contact cues are local observations, not knowledge of a target
// definition, incoming damage, reserves or an undisclosed assailant.
// Reuse the actual sensory/architecture condition and existing reaction window.
function preparationCue(s,q,p,b){
 const a=q.actorId,x=s.actors[a],y=s.actors[b],t=p.t,c=t.combat;
 if(t.secret||p.action.seconds<=1||!knownCombatActor(s,b,a)||projectedArcaneContact(s,p))return null;
 const position=combatView(s,a).combatPosition;
 // A flanking position is an established relation to one opponent, not
 // an invisibility effect against every other nearby observer.
 const concealed=position?.mode==='sheltered'||position?.mode==='flanking'&&position.opponent===b;
 // Ordinary cover obstructs sight, not a Soul practitioner's local spiritual
 // perception. A native projection is still a specific prepared channel;
 // do not extend this to remote, secret or unrelated spiritual effects.
 const spiritualProjection=c.damageKind==='spiritual'&&t.soulAccess?.form==='projection';
 if(concealed&&!spiritualProjection)return null;
 const from=x.combatCoordinates,to=y.combatCoordinates;
 if(from.location!==to.location)return null;
 const distance=Math.hypot(from.x-to.x,from.y-to.y);
 const blocked=y.living.health.injuries.some(i=>i.blocks?.some(k=>['sight','vision','perception'].includes(k)));
 // An enhanced bodily strike still has a recognizable physical motion.
 const body=embodiedCapability(s,b),fast=p.action.seconds===2;
 const impairedReflex=y.living.health.injuries.some(i=>i.blocks?.some(k=>['movement','reflexes'].includes(k)));
 // A two-second preparation requires earned intact reflexes to notice
 // ordinary motion quickly enough; normal actors keep their old window.
 if(c.damageKind==='kinetic'&&(!c.scaling&&!exchangeNative.some(k=>Object.hasOwn(t,k))||c.reinforcement===true||closeNativeContact(s,p))&&!blocked&&distance<=2+(body.perception??0)&&(!fast||s.embodiedAscension===true&&!impairedReflex&&(body.reflexes??0)>=2))return 'visible-preparation';
 // Only direct already-preparable applications, not generic magic detection.
 // Eyes/formed circuits and spiritual perception use their own native laws.
 // The existing channel-specific evasion score bounds the candidate sensing
 // range; neither a full reserve nor an unrelated cultivation path suffices.
 if(s.embodiedAscension!==true)return null;
 let score=0;
 // A visible concentration of already attained Martial force is readable
 // by another developed Martial body. No exact energy or hidden technique
 // definition is passed to the observer's tactical choice.
 const martial=s.martial?.[b],ml=s.martialLaws?.[martial?.law],stage=t.martialUse?.application;
 if(c.damageKind==='kinetic'&&['projection','intent','manifestation'].includes(stage)&&!blocked&&!impairedReflex&&ml?.refinementLaw&&martial.mc01?.embodiment?.includes('external')&&(body.reflexes??0)>=8&&distance<=2+nativeEvasion(s,b,'kinetic'))
  return 'martial-preparation';
 if(c.damageKind==='magical'&&t.arcaneUse&&!blocked&&s.arcane?.[b]?.circle>=1)
  score=nativeEvasion(s,b,'magical');
 if(spiritualProjection){
  const soul=s.souls?.[b],law=s.soulLaws?.[soul?.law];
  if(law?.refinementLaw&&soul.proofs.includes('perceive')&&soul.perception===law.perception&&!y.living.health.injuries.some(i=>i.blocks?.includes('perception')))
   score=Math.max(0,nativeEvasion(s,b,'spiritual')-spiritualConcealment(s,a));
 }
 // Strong native sensory control can identify a short manifestation;
 // the existing scheduler still requires a separately feasible earlier
 // action, and the first encounter never receives an equal-time strike.
 return score>=(fast?4:2)&&distance<=2+score?'native-preparation':null;
}
// Personal replenishment and attained protection are exposed intervals.
// Do not open this failure settlement for other patients, borrowed reserves,
// first advancement proofs or externally negotiated rites.
function contestedNative(s,q,p){
 if(s.embodiedAscension!==true||q.inputs!=null||p.combat)return false;
 const a=q.actorId,t=p.t,d=recoveryDefinition(s,a,t);
 // A jointly authorised guardian is deliberate protection, not an
 // instantaneous shield. Only the already prepared, exact registered
 // manifestation is eligible; the spirit's independent grant remains
 // the native owner's one-use permission even on interruption.
 if(q.intent==='attempt'&&p.covenant?.guardian&&p.covenant.consumePermission&&
  t.covenantUse?.guardian&&Object.keys(t).every(k=>['location','progress','context','covenantUse'].includes(k)))return true;
 // An actual spatial reference also takes time to form. The prepared
 // native mark (not a travel or transport request) owns resonance,
 // strain and failure wear; no reference or exchange on interruption.
 if(q.intent==='cultivate-dimensional'&&t.dimensional?.kind==='manifest-spatial-mark'&&p.dimensional?.spatialMark&&
  Object.keys(t).every(k=>['location','progress','dimensional'].includes(k)))return true;
 // Personal identity vessels are deliberate, paid local spiritual work.
 // An already-aware opponent can interrupt either formation or restoration;
 // the existing Soul owner settles the exact imprint and native failure cost.
 if(q.intent==='cultivate-soul'&&Object.keys(t).every(k=>['location','progress','soul'].includes(k))&&
  ['manifest-soul-vessel','restore-soul-vessel'].includes(t.soul?.kind)&&p.soul?.vesselWork)return true;
 // A previously witnessed personal Arcane architecture is not immune to
 // combat while it is being formed again. The native owner decides the
 // actual cost, feasibility and failure stability; no first proof is added.
 if(q.intent==='cultivate-arcane'&&p.arcane&&Object.keys(t).every(k=>['location','progress','arcane'].includes(k))){
  const x=t.arcane,m=s.arcane?.[a],kind=x.kind,root=x.subject;
  const established=kind==='sustain-spell'?m?.middle?.personalProjections?.[root]?.uses>0:
   kind==='raise-release'?m?.advanced?.personalReleases?.[root]?.witnessed.includes(root):
   kind==='raise-domain'?m?.advanced?.personalDomains?.[root]?.witnessed.includes(root):
   kind==='raise-world'?m?.apex?.personalWorlds?.[root]?.witnessed.includes(root):false;
  if(established)return true;
 }
 // Actual proved personal Runic deployments are local, paid preparations.
 // The native failure owner retains the exact committed core and donors.
 if(q.intent==='cultivate-runic'&&p.runic&&Object.keys(t).every(k=>['location','progress','runic'].includes(k))&&
  ['raise-personal-lattice','inscribe-personal-threshold','arm-personal-formation'].includes(t.runic?.kind)){
  const site=s.runicSites?.[t.runic.subject],v=s.runicArtifacts?.[t.runic.subject];
  if(site&&!site.portable&&!site.host&&site.location===s.actors[a].location&&v?.owner===a&&v.proven&&
   (p.runic.latticeDebit||p.runic.thresholdUse||p.runic.formationUse))return true;
 }
 // Newly attained contextual recovery uses the same native failure owner
 // as the existing local action. Only the actor's own resources and
 // unhosted proved workpiece are involved; no service grant is consumed.
 if(d&&q.intent===d.intent&&Object.keys(t).every(k=>['location','progress',d.system].includes(k))){
  if(d.system==='runic'&&['charge-core','repair-artifact'].includes(d.kind)&&p.runic&&!p.runic.patient){
   const site=s.runicSites?.[d.site],v=s.runicArtifacts?.[d.site];
   if(site&&!site.host&&v?.proven&&v.owner===a&&(site.portable||site.location===s.actors[a].location))return true;
  }
  if(d.system==='transmutation'&&d.resource==='HP'&&p.transmutation&&!p.transmutation.proof&&!p.transmutation.treatment&&s.transmutation[a].proofs.includes('tissue'))return true;
  if(d.system==='godhood'&&d.kind==='withdraw-domain'&&p.godhood&&s.divineFirmaments[a].proofs.length>=5)return true;
 }
 for(const [key,kinds] of Object.entries({arcane:['circulate','stabilize','form-mana-barrier'],martial:['circulate'],soul:['meditate','stabilize','raise-soul-ward'],runic:['charge-core'],dimensional:['recover','stabilize','raise-boundary'],transmutation:['generate-charge','regulate','nourish','convert-vital','activate-adaptation','activate-metamorphosis'],covenant:['resonate','regulate'],mysticism:['prepare-rite','manifest','sanctify'],godhood:['draw-essence','manifest-authority','fortify-manifestation']})){
  if(q.intent==='cultivate-'+key&&plainTraining(p.t,key)&&kinds.includes(p.t[key].kind)&&p[key]&&
     (key!=='martial'||p.t.martial.cost===0&&p.t.martial.vitalCost===0)&&
     (key!=='runic'||s.runicSites?.[p.t.runic.subject]?.portable&&!s.runicSites[p.t.runic.subject].host&&s.runicArtifacts?.[p.t.runic.subject]?.owner===q.actorId)&&
     (key!=='mysticism'||p.t.mysticism.kind==='prepare-rite'||s.mysticism[q.actorId]?.proofs.length>=(p.t.mysticism.kind==='manifest'?6:8))&&
     (key!=='godhood'||p.t.godhood.kind==='draw-essence'||s.divineFirmaments[q.actorId]?.proofs.length>=7)&&
     (key!=='transmutation'||!['activate-adaptation','activate-metamorphosis'].includes(p.t.transmutation.kind)||s.transmutation[q.actorId].proofs.includes(p.t.transmutation.kind==='activate-adaptation'?'adaptation':'metamorphosis'))&&
     (key!=='dimensional'||p.t.dimensional.kind!=='raise-boundary'||!p.dimensional.proof&&s.dimensional[q.actorId].proofs.includes('boundary'))&&
     (key!=='soul'||p.t.soul.cost===0&&(p.t.soul.kind==='meditate'?p.t.soul.su===0:p.soul.p.su>0)))return true;
 }
 return false;
}
function planEarlyReaction(s,q,p,echoDefender,restDefender){
 // A held person has direct knowledge of their own restraint. They may
 // independently finish a feasible escape before its planned renewal or
 // escalation; voluntary surrender acceptance is not a contested hold.
 const restraint=p.combat?.kind==='control'&&['maintain','pin','capture'].includes(p.combat.mode)&&!p.combat.acceptedSurrender;
 // Recovery is an exposed interval, not protected downtime. Reuse a
 // single ordinary earlier-response window in an observed local fight.
 // A pure personal native replenishment or ward formation is likewise
 // exposed, but its native owner still handles success and expenditure.
 const nativeRest=contestedNative(s,q,p);
 const resting=nativeRest||s.embodiedAscension===true&&p.combat?.kind==='recover'&&p.t.combat.repeatable===true&&
  Object.keys(p.t).every(k=>['location','progress','context','combat'].includes(k));
 if(!nativeRest&&q.intent!=='attempt'||q.inputs!=null&&!q.inputs.composition||!(restraint||resting||preparableStrike(s,p))||s.revision>Number.MAX_SAFE_INTEGER-2)return null;
 let b=echoDefender??p.combat?.opponent;
 if(resting){
  const actor=s.actors[q.actorId];
  if(!actor.combatCoordinates)return null;
  const ownThreats=actor.agency?.combatTactics?combatAwareness(s,q.actorId).threats:null;
  const defenders=Object.keys(s.actors).filter(id=>id!==q.actorId&&s.actors[id].location===actor.location&&s.actors[id].combatCoordinates&&s.actors[id].controller==='world'&&s.actors[id].agency?.combatTactics&&s.actors[id].agency.routine&&s.actors[id].living?.health.hp&&(!ownThreats||ownThreats.has(id))&&combatAwareness(s,id).threats.has(q.actorId))
   .sort((x,y)=>combatAwareness(s,y).threats.get(q.actorId).time-combatAwareness(s,x).threats.get(q.actorId).time||(x<y?-1:x>y?1:0));
  if(!restDefender){
   const candidates=defenders.map(id=>planEarlyReaction(s,q,p,undefined,id)).filter(Boolean);
   return candidates.sort((x,y)=>x.seconds-y.seconds)[0]??null;
  }
  if(!defenders.includes(restDefender))return null;
  b=restDefender;
 }
 const foe=s.actors[b];
 // Ordinary routine cadence is not an inability to react to a perceived
 // immediate attack. Only this private local response window can interrupt
 // it; physical recovery, injury, resources, consent and normal selection
 // still apply. Ordinary scheduled turns continue to require due().
 if(!s.actors[q.actorId].combatCoordinates||!foe?.combatCoordinates||foe.controller!=='world'||!foe.agency?.combatTactics||!foe.agency.routine)return null;
 const awareness=combatAwareness(s,b),first=!awareness.threats.has(q.actorId);
 // Preserve the legacy first-contact surprise window without preventing
 // a combatant who already knows the threat from responding urgently.
 if(first&&!restraint&&s.embodiedAscension!==true&&!due(foe,s.time))return null;
 const held=restraint&&activeControl(s,b);
 if(restraint&&!(held?.role==='held'&&held.holder===q.actorId))return null;
 const cue=restraint||resting||echoDefender?null:preparationCue(s,q,p,b);
 if(!restraint&&first&&!cue)return null;
 if(cue){
  // Ephemeral observation for this deliberation only. No fabricated attack
  // receipt, relationship change, or durable memory before actual contact.
  awareness.threats.set(q.actorId,{actorId:q.actorId,kind:p.t.combat.damageKind,time:s.time,hit:false,preparing:true,...(cue==='martial-preparation'?{martialPreparation:true,concentrated:(p.t.combat.investment??1)>=2||p.t.combat.tempo==='heavy'}:{})});
 }
 const requestId='reaction-'+hash([q.requestId,s.revision,b]).slice(0,32);
 if(Object.hasOwn(s.history,requestId)||requestId===q.requestId)return null;
 const turn={requestId,campaignId:s.campaignId,expectedRevision:s.revision,actorId:b,intent:'npc-turn',targetId:b,rulesVersion:s.rulesVersion};
 // Rank only actions that can genuinely complete in the available
 // reaction window. A preferred but too-slow action must not suppress a
 // feasible defence; the NPC still chooses using its normal motives.
 const chosen=selectNpc(s,turn,'world',candidate=>{
  if(candidate.traveling||candidate.creationState)return false;
  const x=candidate.planned;
  // A qualified rival may independently spend the existing native action
  // on a previously observed projection, before another release completes.
  // No private current outlet position is supplied to tactical selection.
  if(!echoDefender&&!restraint&&!resting&&!first&&projectedArcaneContact(s,p)&&candidate.goal.tactic==='projection-severance'&&x.t.arcane?.kind==='sever-projection'&&x.t.arcane.expression.owner===q.actorId)
   return x.action.seconds<p.action.seconds;
  // A witnessed spiritual assault can justify a real earlier personal
  // ward. In particular the existing Soul owner severs hostile chorus
  // links when formation succeeds. The choice uses the prior observed
  // channel, never a private list of current linked recipients.
  if(!restraint&&!resting&&!first&&p.t.soulAccess?.chorus&&
   s.souls?.[q.actorId]?.manifestations?.chorus?.links.includes(b)&&
   awareness.threats.get(q.actorId)?.kind==='spiritual'&&
   x.t.soul?.kind==='raise-soul-ward'&&x.soul&&Object.keys(x.t).every(k=>['location','progress','soul'].includes(k)))
   return x.action.seconds<p.action.seconds;
  // A secondary defender may protect their own witnessed link, not
  // interrupt an unrelated fight with an additional attack or guard.
  // A realm-bound Soul can independently form its paid local kinetic ward
  // against a witnessed threat, provided it completes before contact.
  if(!echoDefender&&!restraint&&!resting&&p.t.combat?.damageKind==='kinetic'&&awareness.threats.get(q.actorId)?.kind==='kinetic'&&soulWardChannel(s,b,'kinetic')&&x.t.soul?.kind==='raise-soul-ward'&&x.soul&&Object.keys(x.t).every(k=>['location','progress','soul'].includes(k)))return x.action.seconds<p.action.seconds;
  if(echoDefender||!localExchange(x))return false;
  if(restraint)return x.combat?.kind==='control'&&['escape','surrender'].includes(x.combat.mode)&&x.combat.opponent===q.actorId&&x.action.seconds<p.action.seconds;
  if(resting)return x.combat?.kind==='strike'&&x.combat.opponent===q.actorId&&x.action.seconds<p.action.seconds&&preparableStrike(s,x);
  // An ordinary contextual strike is the same paid kinetic contact as a
  // registered strike. Allow its first use in the reaction window as well
  // as later uses; keep all native preparation and simultaneous gates.
  if(candidate.contextualTarget&&!candidate.q.targetId.startsWith('composed-combat-'))return false;
  if(candidate.q.targetId.startsWith('composed-combat-')&&!['guard','reposition','control'].includes(x.combat.kind)&&!preparableStrike(s,x))return false;
  if(x.action.seconds>p.action.seconds||['strike','control'].includes(x.combat.kind)&&x.combat.opponent!==q.actorId)return false;
  // A newly recognized channel is actual knowledge, unlike the private
  // incoming definition. Do not commit a mismatched typed counter against
  // that cue merely because its authored priority exceeds other responses.
  if(cue&&x.combat.kind==='guard'&&x.combat.mode==='counter'&&x.combat.counter?.against!==p.t.combat.damageKind)return false;
  // Disarm responds to a real readied weapon, not a guessed hidden item.
  if(x.combat.kind==='control'&&x.combat.mode==='disarm'&&!p.t.combat.weapon)return false;
  if(x.combat.kind==='control'&&!['grapple','disarm'].includes(x.combat.mode))return false;
  return x.action.seconds<p.action.seconds||!first&&simultaneousStrikes(s,p,x);
 },awareness);
 if(!chosen)return null;
 const simultaneous=chosen.planned.action.seconds===p.action.seconds;
 // Commit exactly the independently ranked feasible response. Re-selecting
 // an unrestricted routine here would execute a different, slower action.
 // Reserve the player's exact already feasible spell expenditure while
 // resolving the first journal entry. No deduction yet: the original
 // resolver pays that cost once, after the shared contact instant.
 const selected=simultaneous?{...chosen,planned:{...chosen.planned,combat:{...chosen.planned.combat,committedContactMana:p.action.cost,committedContactSU:p.soulAccess?.su??0,...(p.technique?.personalBlade?{committedBlade:{root:p.technique.bladeRoot,uses:p.technique.bladeUses}}:{}),committedContactCRU:p.covenant?.cru??0,committedContactCovenantStrain:p.covenant?.strain??0,committedContactSacredUses:(p.mysticism?.source===q.actorId&&['use-domain','use-mandate','use-sanctum'].includes(p.mysticism.kind)||['use-incarnation','use-sovereign'].includes(p.mysticism?.kind))?(p.mysticism.combatUses??1):0,committedContactSanctificationUses:p.mysticism?.kind==='use-sanctified'&&p.mysticism.source===q.actorId?(p.mysticism.combatUses??1):0,committedContactDivineUses:p.godhood?.kind==='use-manifestation'?(p.godhood.combatUses??1):0,...(chosen.planned.combat.ward&&p.dimensional?{ward:{...chosen.planned.combat.ward,committedSru:p.dimensional.sru,committedStrain:p.dimensional.strain}}:{}),...(chosen.planned.combat.biological&&p.transmutation?{biological:{...chosen.planned.combat.biological,committedGcu:p.transmutation.gcu,committedMetabolic:p.transmutation.metabolic,committedStrain:p.transmutation.strain}}:{})}}}:chosen;
 // Deliberate without committing. Competing defenders are compared by
 // actual feasible completion time, and only the selected response settles.
 const independentWard=!simultaneous&&chosen.planned.t.soul?.kind==='raise-soul-ward'&&!!chosen.planned.soul&&Object.keys(chosen.planned.t).every(k=>['location','progress','soul'].includes(k));
 return {actorId:b,seconds:chosen.planned.action.seconds,independentWard,settle:(current=s,parallelStart)=>{
 // Equal-time wards of distinct recipients use the existing concurrent
 // settlement path. Recheck the exact chosen personal preparation at
 // the common instant; never substitute a new action or re-rank it.
 let committed=selected,request=turn;
 if(current!==s){
  if(!independentWard||parallelStart===undefined||current.time!==parallelStart+chosen.planned.action.seconds||current.revision>=Number.MAX_SAFE_INTEGER-1)return null;
  request={...turn,expectedRevision:current.revision};
  const q={...selected.q,expectedRevision:current.revision},planning=selected.contextualTarget?{...current,targets:{...current.targets,[q.targetId]:selected.contextualTarget}}:current;
  const prepared=planAction(planning,q,'world');
  if(prepared.reason||prepared.action.seconds!==chosen.planned.action.seconds||prepared.action.cost!==chosen.planned.action.cost||prepared.soul?.p.su!==chosen.planned.soul.p.su||prepared.exertion.cost!==chosen.planned.exertion.cost)return null;
  committed={...selected,q,planned:prepared};
 }
 const out=resolveAction(current,request,'world',false,{...committed,immediateResponse:true},false,undefined,parallelStart,parallelStart===undefined?undefined:current.time);
 if(out.state===current||out.result.status!=='committed')return null;
 const c=out.result.combat,before=current.actors[q.actorId],after=out.state.actors[q.actorId],manaDelta=after.mana-before.mana;
 if(!c&&chosen.goal.tactic==='projection-severance')return {state:out.state,simultaneous:false,report:{actorId:b,kind:'projection-severance',at:out.state.time,established:out.result.success,damage:0}};
 if(!c&&chosen.planned.t.soul?.kind==='raise-soul-ward')return {state:out.state,simultaneous:false,report:{actorId:b,kind:'soul-ward',at:out.state.time,established:out.result.success,damage:0}};
 const staminaDelta=(after.living.health.stamina??0)-(before.living.health.stamina??0);
 // Only the player's actual resource changes and visible response are
 // projected, not the opponent's reserve, roll or undisclosed capability.
 return {state:out.state,simultaneous,report:{actorId:b,kind:c.kind,at:out.state.time,...(cue==='visible-preparation'?{awareness:cue}:{}),...(manaDelta?{ownManaDelta:manaDelta}:{}),...(staminaDelta?{ownStaminaDelta:staminaDelta}:{}),...((after&&out.state.souls?.[q.actorId]?.su)!==s.souls?.[q.actorId]?.su?{ownSoulDelta:out.state.souls[q.actorId].su-s.souls[q.actorId].su}:{}),...(c.kind==='strike'?{hit:c.hit,damage:c.damage,...(c.armor?{ownArmor:c.armor}:{})}:['guard','control'].includes(c.kind)?{mode:c.mode,established:c.established,...(c.disarmed?{disarmed:c.disarmed}:{})}:c.kind==='reinforce'?{established:c.established,...(c.established?{until:c.until}:{})}:{moved:c.moved,...(c.moved?{to:c.to,...(c.spatialExchange?{spatialExchange:c.spatialExchange}:{})}:{})})}};
 }};
}
function earlyReaction(s,q,p){
 const candidates=[planEarlyReaction(s,q,p)].filter(Boolean),chorus=p.t.soulAccess;
 if(chorus?.chorus&&preparableStrike(s,p)){
  for(const peer of chorusEchoRecipients(s,q.actorId,p.combat.opponent,chorus.chorus,chorus.chorusApplication,p.action.seconds)){
   const candidate=planEarlyReaction(s,q,p,peer);
   if(candidate)candidates.push(candidate);
  }
 }
 // Stable order retains primary priority only for genuinely tied times.
 // Distinct pure Soul wards chosen for the same earlier instant can all
 // settle. They neither damage a combatant nor spend another ward's SU.
 // Other shared or state-changing contact combinations remain excluded.
 const ordered=candidates.sort((x,y)=>x.seconds-y.seconds);
 for(const candidate of ordered){
  const reaction=candidate.settle();if(!reaction)continue;
  if(chorus?.chorus&&candidate.independentWard){
   const responses=[reaction.report],actors=new Set([candidate.actorId]);
   for(const peer of ordered){
    if(peer.seconds!==candidate.seconds||!peer.independentWard||actors.has(peer.actorId))continue;
    const next=peer.settle(reaction.state,s.time);
    if(next){reaction.state=next.state;responses.push(next.report);actors.add(peer.actorId);}
   }
   if(responses.length>1)reaction.reports=responses;
  }
  return reaction;
 }
 return null;
}
// In-scene NPC institutional responses reuse the same registered actions and owners.
// Only the trusted GM can select these responses; autonomous scheduling is unchanged.
const contextualInstitutionSources={'accept-recruitment':'recruitment','decline-recruitment':'recruitment','accept-freight':'freight','decline-freight':'freight','grant-recognition':'recognition','refuse-recognition':'recognition','propose-treaty':'recognition','ratify-treaty':'recognition','reject-treaty':'recognition','end-treaty':'recognition','accept-succession':'house-succession','reject-succession':'house-succession','enter-institutional-contract':'institutional-contract'};
// Generic native intents are limited to explicit registered voluntary response kinds.
const contextualPatronageKinds=new Set(['offer-patronage','recognise-patronage','end-patronage','profess-faith','renounce-faith','receive-warning','decline-warning','receive-dream','decline-dream','accept-blessing','decline-blessing','recognise-territory','reject-territory','ratify-pantheon','accept-pantheon','decline-pantheon','accept-pantheon-aid','decline-pantheon-aid','accept-world-anchor','decline-world-anchor','recognise-kingdom-domain','reject-kingdom-domain','accept-world-residence','decline-world-residence','receive-world-supply','decline-world-supply','accept-kingdom-care','cancel-kingdom-care']);
const contextualSacredKinds=new Set(['answer','decline','accept-intercession','decline-intercession','accept-miracle','refuse-miracle','approve-ministry','accept-restoration','refuse-restoration','accept-temple-service','cancel-temple-service','fund-temple-service','accept-concord','withdraw-concord','seal-theophany','revoke-sanctum','revoke-domain','revoke-authority']);
const contextualFirmamentResponses=new Set(['acknowledge-domain','decline-domain','acknowledge-jurisdiction','decline-jurisdiction','accept-delegation','decline-delegation','revoke-delegation','accept-accord','decline-accord','revoke-accord','revoke-kingdom']);
// An authenticated GM may select a feasible composed action for an
// independently portrayed NPC in a scene. No player may choose it, and
// the autonomous scheduler remains unchanged. Covenant design preparation
// is not an immediate combat action and retains its separate owner.
export function contextualNpcCombat(s,q,principal){
 const a=s.actors[q?.actorId],x=q?.inputs?.composition;
 return gmAuthorized(s,principal)&&a?.controller==='world'&&!!a.agency&&q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validComposition(x)&&!x.covenantCombat;
}
// The narrator may choose a native action for a world-controlled actor.
// No permission, knowledge, power, cost or proof is assigned by this choice.
function nativeNpcDesign(q){
 if(!record(q.inputs)||Object.keys(q.inputs).length!==1)return null;
 const x=q.inputs;
 if(q.intent==='cultivate-arcane'&&validOriginalFormula(x.formula))return [originalFormulaPlan,x.formula];
 if(q.intent==='cultivate-arcane'&&validArcaneExpression(x.arcaneExpression))return [arcaneExpressionPlan,x.arcaneExpression];
 if(q.intent==='cultivate-runic'&&validRunicDesign(x.runicDesign))return [originalRunicPlan,x.runicDesign];
 if(q.intent!=='attempt')return null;
 if(validSoulMethod(x.soulMethod)&&x.soulMethod.personal)return [originalSoulMethodPlan,x.soulMethod];
 if(validSpatialMethod(x.spatialMethod)&&x.spatialMethod.personal)return [originalSpatialMethodPlan,x.spatialMethod];
 if(validGenesisMethod(x.genesisMethod)&&x.genesisMethod.personal)return [originalGenesisMethodPlan,x.genesisMethod];
 if(validMysticEvolution(x.mysticMethod))return [originalMysticMethodPlan,x.mysticMethod];
 if(validCovenantDesign(x.covenantMethod))return [originalCovenantMethodPlan,x.covenantMethod];
 if(validCovenantReuse(x.covenantReuse))return [covenantReusePlan,x.covenantReuse];
 if(validDivineMethod(x.divineMethod))return [originalDivineMethodPlan,x.divineMethod];
 return null;
}
function nativeApplicationPlanner(q){
 const x=q.inputs;if(q.intent!=='attempt'||!record(x)||Object.keys(x).length!==1)return null;
 if(validSpellApplication(x.spellApplication))return planSpellApplication;
 if(validId(x.runicApplication))return planRunicApplication;
 if(validId(x.soulMethodApplication))return planSoulMethodApplication;
 if(validId(x.spatialMethodApplication))return planSpatialMethodApplication;
 if(validId(x.genesisMethodApplication))return planGenesisMethodApplication;
 if(validId(x.mysticMethodApplication))return planMysticMethodApplication;
 if(validId(x.divineMethodApplication))return planDivineMethodApplication;
 return null;
}
function localNpcNativeApplication(s,a,t){
 if(!t?.context||t.location!==s.actors[a].location||Object.hasOwn(t,'secret')||t.context.actorId!==a||!t.context.uses||t.context.requiresKnowledge.some(k=>!s.actors[a].knowledge.includes(k)))return false;
 if(ordinarySoulObservation(t)||ordinarySpatialApplication(t,true)||ordinaryGenesisApplication(t,true))return true;
 if((ordinaryCovenantApplication(t)||t.covenantUse?.guardian)&&s.covenantPacts?.[t.covenantUse.pact]?.initiator===a)return true;
 if(t.arcaneUse&&Object.keys(t).every(k=>['location','progress','context','arcaneUse'].includes(k))&&Object.keys(t.arcaneUse).every(k=>['spell','application','point'].includes(k)))return true;
 if(t.runicUse&&Object.keys(t).every(k=>['location','progress','context','runicUse'].includes(k))&&Object.keys(t.runicUse).every(k=>['site','application'].includes(k))&&s.runicArtifacts?.[t.runicUse.site]?.owner===a)return true;
 return false;
}
// GM portrayal may choose an actual registered native action that the
// practitioner can perform. Autonomous training remains its deliberately
// narrower catalogue; this is not a change to consent, roll or cost law.
function registeredNpcNativeAction(s,a,intent,t){
 for(const [key,owner] of Object.entries(trainingOwners)){
  const m=s[owner]?.[a],p=t[key];
  if(intent==='cultivate-'+key&&m&&p?.law===m.law&&Object.keys(t).every(k=>['location','progress',key].includes(k)))return true;
 }
 if(intent!=='attempt'||t.context?.actorId!==a||!t.context.uses)return false;
 const owners={martialUse:'martial',martialIntentUse:'martial',arcaneUse:'arcane',soulAccess:'soul',runicUse:'runic',dimensionalUse:'dimensional',transmutationUse:'transmutation',covenantUse:'covenant',mysticismUse:'mysticism',godhoodUse:'godhood'};
 for(const [key,system] of Object.entries(owners)){
  const m=s[trainingOwners[system]]?.[a],p=t[key];
  if(m&&p&&(!Object.hasOwn(p,'law')||p.law===m.law)&&Object.keys(t).every(k=>['location','progress','context',key].includes(k)))return true;
 }
 return false;
}
// Deliberate GM-portrayed invention uses the same paid workshop and
// provenance owners as ordinary creation. It is not historical stock.
function npcWorkshopDesign(q){
 const x=q.inputs;if(q.intent!=='craft'||!record(x)||Object.keys(x).some(k=>!['physicalDesign','manuscriptDesign','reproduceDesign','materials'].includes(k)))return null;
 const choices=[['physicalDesign',validPhysicalDesign,originalPhysicalPlan],['manuscriptDesign',validManuscriptDesign,originalManuscriptPlan],['reproduceDesign',validReproduction,reproductionPlan]].filter(([k])=>Object.hasOwn(x,k));
 if(choices.length!==1||!choices[0][1](x[choices[0][0]])||Object.hasOwn(x,'materials')&&!validDesignMaterials(x.materials))return null;
 return [choices[0][2],x[choices[0][0]]];
}
function contextualInstitution(s,q,principal){
 const a=s.actors[q.actorId],t=s.targets[q.targetId];
 if(!gmAuthorized(s,principal)||a?.controller!=='world'||!a.agency)return null;
 if(q.intent==='interact'&&q.inputs?.npcDecision===true&&['leave-household','withdraw-family-plan'].includes(q.inputs.purpose)&&t?.social?.kind==='greet'&&t.social.npc===q.actorId)return 'social-obligation';
 if(q.intent==='attempt'&&t?.location===a.location&&!t.secret&&t.context?.sharedJustice===true&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validId(q.inputs.justiceCase)&&['adjudicate','pardon','grant-relief','deny-relief'].includes(s.justiceActions?.[q.targetId]?.kind))return 'justice';
 if(q.intent==='cultivate-martial'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&gmPersonalBladeDesign(s,q.actorId,principal,q.inputs.techniqueDesign))return 'native-development';
 if(nativeNpcDesign(q)||nativeApplicationPlanner(q))return 'native-development';
 if(npcWorkshopDesign(q))return 'native-development';
 if(q.intent==='craft'&&t?.location===a.location&&!Object.hasOwn(t,'secret')&&t.goods?.kind==='craft'&&s.goods?.recipes?.[t.goods.recipe]?.creation&&!q.targetId.startsWith('original-')&&!q.targetId.startsWith('reproduce-')&&Object.keys(t).every(k=>['location','progress','goods','physical'].includes(k))&&Object.keys(t.goods).every(k=>['kind','recipe','cost','seconds','dc','uses','requiresKnowledge'].includes(k))&&(q.inputs==null||record(q.inputs)&&Object.keys(q.inputs).length===1&&validDesignMaterials(q.inputs.materials)))return 'native-development';
 if(q.inputs!=null)return null;
 if(t?.location===a.location&&!t.secret){
  if(q.intent==='attempt'&&t.context?.research&&!t.combat&&!t.warfare)return 'research';
  if(['apprentice','qualify'].includes(q.intent)&&t.profession?.kind===q.intent)return 'social-obligation';
  if(Object.keys(trainingOwners).some(key=>q.intent==='cultivate-'+key&&plainTraining(t,key)))return 'native-development';
  if(registeredNpcNativeAction(s,q.actorId,q.intent,t))return 'native-development';
  if(q.intent==='cultivate-runic'&&registeredRunicTraining(s,q.actorId,t,q.targetId))return 'native-development';
  if(q.intent==='cultivate-covenant'&&['authorize-technique','project-spirit','revoke-technique','dismiss-guardian'].includes(t.covenant?.kind)&&Object.keys(t).every(k=>['location','progress','covenant'].includes(k)))return 'native-development';
  if(q.intent==='attempt'&&localNpcNativeApplication(s,q.actorId,t))return 'native-development';
  if(q.intent==='attempt'&&t.context?.actorId===q.actorId&&t.context.uses>0&&(t.runicUse&&s.runicArtifacts?.[t.runicUse.site]?.owner===q.actorId&&s.runicPatterns[s.runicSites[t.runicUse.site].pattern]?.personal===q.actorId||t.covenantUse?.method&&s.covenantPacts?.[t.covenantUse.pact]?.initiator===q.actorId))return 'native-development';
  // A GM-portrayed practitioner may choose an existing native progression
  // opportunity in a scene. The actual planner owns all consent, cost,
  // identity, finite context and proof checks; no new action is composed.
  for(const key of ['mysticism','godhood']){
   if(q.intent==='cultivate-'+key&&registeredDivineTraining(s,q.actorId,key,t)||q.intent==='attempt'&&registeredDivineProof(s,q.actorId,t,key))return 'native-development';
  }
 }
 if(Object.hasOwn(contextualInstitutionSources,q.intent)&&(t?.organisation?.kind===q.intent||t?.political?.kind===q.intent))return contextualInstitutionSources[q.intent];
 if(q.intent===patronageIntent&&contextualPatronageKinds.has(t?.patronage?.kind))return 'patronage-strategy';
 if(q.intent===mysticismIntent&&contextualSacredKinds.has(t?.mysticism?.kind))return 'rehabilitation';
 if(q.intent===godhoodIntent&&contextualFirmamentResponses.has(t?.godhood?.kind))return 'native-development';
 return null;
}
function resolveAction(s,q,principal,allowReaction,selectedReaction,validated=false,completeBy,parallelStart,parallelEnd,historical=false) {
 if(!validated)validate(s);
 const reject=reason=>({state:s,result:{status:'rejected',reason}});
 if (!record(q) || typeof q.requestId!=='string' || !/^[a-zA-Z0-9_-]{1,80}$/.test(q.requestId) || ['__proto__','constructor','prototype'].includes(q.requestId)) return reject('request');
 if(['gm-register','gm-reveal','gm-populate','gm-expand','persona-reflect'].includes(q.intent))return resolveGM(s,q,principal,reject);
 if(Object.keys(q).some(k=>!["requestId","campaignId","expectedRevision","actorId","intent","targetId","rulesVersion","inputs"].includes(k))) return reject("request");
 if(!uint(q.expectedRevision)||!validId(q.actorId)||!validId(q.targetId)||!validId(q.intent)||q.inputs!=null&&!validSustained(q)&&!validOrganisationInputs(q.intent,q.inputs)&&!(q.intent==='cultivate-arcane'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&(validOriginalFormula(q.inputs.formula)||validArcaneExpression(q.inputs.arcaneExpression)))&&!(q.intent==='cultivate-martial'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validTechniqueDesign(q.inputs.techniqueDesign))&&!(q.intent==='cultivate-runic'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validRunicDesign(q.inputs.runicDesign))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validComposition(q.inputs.composition))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&(validSoulMethod(q.inputs.soulMethod)||validSoulStudy(q.inputs.soulStudy)||validSpatialMethod(q.inputs.spatialMethod)||validSpatialStudy(q.inputs.spatialStudy)||validGenesisMethod(q.inputs.genesisMethod)||validGenesisStudy(q.inputs.genesisStudy)||validMysticEvolution(q.inputs.mysticMethod)||validMysticStudy(q.inputs.mysticStudy)||validCovenantDesign(q.inputs.covenantMethod)||validCovenantReuse(q.inputs.covenantReuse)||validDivineMethod(q.inputs.divineMethod)))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validFormulaShare(q.inputs.formulaShare))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&(validSpellApplication(q.inputs.spellApplication)||validId(q.inputs.runicApplication)||validId(q.inputs.techniqueApplication)||validId(q.inputs.soulMethodApplication)||validId(q.inputs.spatialMethodApplication)||validId(q.inputs.genesisMethodApplication)||validId(q.inputs.mysticMethodApplication)||validId(q.inputs.divineMethodApplication)))&&!(q.intent==='attempt'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validId(q.inputs.justiceCase))&&!(['move','attempt'].includes(q.intent)&&record(q.inputs)&&Object.keys(q.inputs).length===1&&validId(q.inputs.mount))&&!(q.intent==='interact'&&validDialogue(q.inputs))&&!validContextualCare(q)&&!(q.intent==='craft'&&record(q.inputs)&&Object.keys(q.inputs).every(k=>['reproduceDesign','materials'].includes(k))&&validReproduction(q.inputs.reproduceDesign)&&(!Object.hasOwn(q.inputs,'materials')||validDesignMaterials(q.inputs.materials)))&&!(q.intent==='craft'&&record(q.inputs)&&Object.keys(q.inputs).every(k=>['physicalDesign','materials'].includes(k))&&validPhysicalDesign(q.inputs.physicalDesign)&&(!Object.hasOwn(q.inputs,'materials')||validDesignMaterials(q.inputs.materials)))&&!(q.intent==='craft'&&record(q.inputs)&&Object.keys(q.inputs).every(k=>['manuscriptDesign','materials'].includes(k))&&validManuscriptDesign(q.inputs.manuscriptDesign)&&(!Object.hasOwn(q.inputs,'materials')||validDesignMaterials(q.inputs.materials)))&&!(q.intent==='craft'&&record(q.inputs)&&Object.keys(q.inputs).length===1&&record(q.inputs.materials)&&Object.keys(q.inputs.materials).length>0&&Object.keys(q.inputs.materials).length<=32&&Object.entries(q.inputs.materials).every(([k,v])=>validId(k)&&validId(v)))) return reject('request');
 if(q.campaignId!==s.campaignId || q.rulesVersion!==s.rulesVersion) return reject('scope');
 const fingerprint=hash([principal,q.campaignId,q.expectedRevision,q.actorId,q.intent,q.targetId,q.rulesVersion,q.inputs??null]);
 const old=!historical&&Object.hasOwn(s.history,q.requestId)?s.history[q.requestId]:null;
 // An authenticated GM's exact committed NPC decision is historical.
 // Later changes of location do not invalidate its receipt; new or altered
 // requests still pass every current contextual authorisation check.
 if(old?.result.npcAction&&gmAuthorized(s,principal)&&old.fingerprint===fingerprint)return {state:s,result:old.result};
 const contextual=contextualDialogue(s,q,principal),institutionalDecision=contextualInstitution(s,q,principal),npcComposition=contextualNpcCombat(s,q,principal);
 if(q.inputs?.npcDecision!==undefined&&!contextual&&!institutionalDecision||!authorized(s,principal,q.actorId)&&!contextual&&!institutionalDecision&&!npcComposition&&!historical) return reject('unauthorized');
 if(old) return old.fingerprint===fingerprint?{state:s,result:old.result}:reject('conflict');
 if(q.expectedRevision!==s.revision) return reject('revision');
 const npc=s.actors[q.actorId].agency,waiting=q.intent==='wait';
 let goal,planned,traveling=false,contextualTarget,creationState,formulaShare,nativeEnrollment;
 if(q.intent==='npc-turn'){
  if(!npc||q.targetId!==q.actorId)return reject('unsupported');
  if(!populationAdult(s,q.actorId))return reject('population-minor');
  if(!due(s.actors[q.actorId],s.time)&&!selectedReaction?.immediateResponse)return reject('routine-not-due');
  const selected=selectedReaction??selectNpc(s,q,principal);
  if(!selected)return reject('no-feasible-goal');
  ({goal,planned,traveling,q,contextualTarget,creationState,formulaShare,nativeEnrollment}=selected);
 }else if(historical){
  // Private registration-only path: the caller has restricted the actor,
  // chronology and target to self-contained historical training.
  planned=planAction(s,q,principal);if(planned.reason)return reject(planned.reason);
 }else if(npcComposition){
  const x=composeCombat(s,q.actorId,q.inputs.composition);
  if(!x||x.id!==q.targetId)return reject('composition-capability');
  contextualTarget=s.targets[x.id]?undefined:x.target;
  const planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
  try{validateCombat(planning);validateArcane(planning);validateMartial(planning);validateRunic(planning);}catch{return reject('composition-capability');}
  planned=planAction(planning,q,principal);if(planned.reason)return reject(planned.reason);
  goal={id:q.targetId,targetId:q.targetId,intent:q.intent,source:'combat',motive:'survival',priority:60,repeat:false,done:false};
  if(!routineFits(s.actors[q.actorId],goal,s.time+planned.action.seconds,false))return reject('overflow');
 }else if(institutionalDecision){
  if(!populationAdult(s,q.actorId))return reject('population-minor');
  goal={id:q.targetId,targetId:q.targetId,intent:q.intent,source:institutionalDecision,motive:['research','native-development'].includes(institutionalDecision)?'growth':'duty',priority:60,repeat:false,done:false};
  if(q.inputs?.techniqueDesign){const x=originalTechniquePlan(s,q.actorId,q.inputs.techniqueDesign);if(!x||x.targetId!==q.targetId)return reject('technique-design-capability');creationState=x.state;}
  const design=nativeNpcDesign(q);
  if(design){const x=design[0](s,q.actorId,design[1]);if(!x||x.targetId!==q.targetId)return reject('personal-method-capability');creationState=x.state;}
  const workshop=npcWorkshopDesign(q);
  if(workshop){const x=workshop[0](s,q.actorId,workshop[1]);if(!x||x.targetId!==q.targetId)return reject('workshop-design-capability');creationState=x.state;}
  const application=nativeApplicationPlanner(q);
  planned=application?application(s,q,principal):planAction(creationState??s,q,principal);if(planned.reason)return reject(planned.reason);
  if(!routineFits(s.actors[q.actorId],goal,s.time+planned.action.seconds,false))return reject('overflow');
 }else{
  if(npc)return reject('npc-autonomous');
  if(['equip','unequip'].includes(q.intent)&&!Object.hasOwn(s.targets,q.targetId)&&q.targetId.startsWith(q.intent+'-')){
   const option=contextualFitting(s,q.actorId,q.targetId.slice(q.intent.length+1),q.intent);
   if(!option||option.targetId!==q.targetId)return reject('equipment-unavailable');
   contextualTarget=option.target;
  }
  if(q.targetId.startsWith('contextual-greet-')){
   const option=contextualConversations(s,q.actorId).find(x=>x.targetId===q.targetId);
   if(!option||q.intent!=='interact')return reject('unsupported');
   if(!Object.hasOwn(s.targets,q.targetId))contextualTarget=option.target;
  }
  if(!Object.hasOwn(s.targets,q.targetId)&&q.targetId.startsWith('native-training-')){
   const option=contextualTraining(s,q.actorId)[q.targetId];
   if(!option||q.intent!=='cultivate-'+option.key||q.inputs!=null&&!validSustained(q))return reject('unsupported');
   contextualTarget=option.target;
  }
  if(q.targetId.startsWith('combat-breath-')&&!Object.hasOwn(s.targets,q.targetId)){
   const x=contextualBreathing(s,q.actorId);if(!x||x.id!==q.targetId||q.intent!=='attempt'||q.inputs!=null)return reject('unsupported');contextualTarget=x.target;
  }
  if(q.inputs?.composition?.covenantCombat){const x=covenantCombatPlan(s,q.actorId,q.inputs.composition.covenantCombat);if(!x||x.targetId!==q.targetId)return reject('composition-capability');creationState=x.state;}
  else if(q.inputs?.composition){
   const x=composeCombat(s,q.actorId,q.inputs.composition);if(!x||x.id!==q.targetId)return reject('composition-capability');
   if(!s.targets[x.id]){contextualTarget=x.target;try{const proposal={...s,targets:{...s.targets,[x.id]:x.target}};validateCombat(proposal);validateArcane(proposal);validateMartial(proposal);validateRunic(proposal);}catch{return reject('composition-capability');}}
  }else if(q.targetId.startsWith('composed-combat-'))return reject('composition-capability');
  if(q.inputs?.formulaShare){const x=formulaSharePlan(s,q.actorId,q.inputs.formulaShare);if(!x||x.id!==q.targetId)return reject('formula-share-capability');formulaShare=x;contextualTarget=x.target;}
  else if(q.targetId.startsWith('formula-share-'))return reject('formula-share-capability');
  if(q.inputs?.reproduceDesign){const x=reproductionPlan(s,q.actorId,q.inputs.reproduceDesign);if(!x||x.targetId!==q.targetId)return reject('design-reproduction');creationState=x.state;}
  else if(q.targetId.startsWith('reproduce-'))return reject('design-reproduction');
  if(q.inputs?.physicalDesign){const x=originalPhysicalPlan(s,q.actorId,q.inputs.physicalDesign);if(!x||x.targetId!==q.targetId)return reject('physical-design-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-physical-'))return reject('physical-design-capability');
  if(q.inputs?.manuscriptDesign){const x=originalManuscriptPlan(s,q.actorId,q.inputs.manuscriptDesign);if(!x||x.targetId!==q.targetId)return reject('manuscript-design-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-manuscript-'))return reject('manuscript-design-capability');
  if(q.inputs?.formula){const x=originalFormulaPlan(s,q.actorId,q.inputs.formula);if(!x||x.targetId!==q.targetId)return reject('formula-capability');creationState=x.state;}
  if(q.inputs?.arcaneExpression){const x=arcaneExpressionPlan(s,q.actorId,q.inputs.arcaneExpression);if(!x||x.targetId!==q.targetId)return reject('manifestation-design-capability');creationState=x.state;}
  if(q.inputs?.techniqueDesign){const x=originalTechniquePlan(s,q.actorId,q.inputs.techniqueDesign);if(!x||x.targetId!==q.targetId)return reject('technique-design-capability');creationState=x.state;}
  if(q.inputs?.soulMethod){const x=originalSoulMethodPlan(s,q.actorId,q.inputs.soulMethod);if(!x||x.targetId!==q.targetId)return reject('soul-method-capability');creationState=x.state;}
  else if(q.inputs?.soulStudy){const x=soulStudyPlan(s,q.actorId,q.inputs.soulStudy);if(!x||x.targetId!==q.targetId)return reject('soul-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-soul-'))return reject('soul-method-capability');
  if(q.inputs?.spatialMethod){const x=originalSpatialMethodPlan(s,q.actorId,q.inputs.spatialMethod);if(!x||x.targetId!==q.targetId)return reject('spatial-method-capability');creationState=x.state;}
  else if(q.inputs?.spatialStudy){const x=spatialStudyPlan(s,q.actorId,q.inputs.spatialStudy);if(!x||x.targetId!==q.targetId)return reject('spatial-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-spatial-'))return reject('spatial-method-capability');
  if(q.inputs?.genesisMethod){const x=originalGenesisMethodPlan(s,q.actorId,q.inputs.genesisMethod);if(!x||x.targetId!==q.targetId)return reject('genesis-method-capability');creationState=x.state;}
  else if(q.inputs?.genesisStudy){const x=genesisStudyPlan(s,q.actorId,q.inputs.genesisStudy);if(!x||x.targetId!==q.targetId)return reject('genesis-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-genesis-'))return reject('genesis-method-capability');
  if(q.inputs?.mysticMethod){const x=originalMysticMethodPlan(s,q.actorId,q.inputs.mysticMethod);if(!x||x.targetId!==q.targetId)return reject('mystic-method-capability');creationState=x.state;}
  else if(q.inputs?.mysticStudy){const x=mysticStudyPlan(s,q.actorId,q.inputs.mysticStudy);if(!x||x.targetId!==q.targetId)return reject('mystic-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-mystic-'))return reject('mystic-method-capability');
  if(q.inputs?.covenantMethod){const x=originalCovenantMethodPlan(s,q.actorId,q.inputs.covenantMethod);if(!x||x.targetId!==q.targetId)return reject('covenant-method-capability');creationState=x.state;}
  if(q.inputs?.covenantReuse){const x=covenantReusePlan(s,q.actorId,q.inputs.covenantReuse);if(!x||x.targetId!==q.targetId)return reject('covenant-method-capability');creationState=x.state;}
  if(q.inputs?.divineMethod){const x=originalDivineMethodPlan(s,q.actorId,q.inputs.divineMethod);if(!x||x.targetId!==q.targetId)return reject('divine-method-capability');creationState=x.state;}
  else if(q.targetId.startsWith('original-divine-'))return reject('divine-method-capability');
  if(q.inputs?.runicDesign){const x=originalRunicPlan(s,q.actorId,q.inputs.runicDesign);if(!x||x.targetId!==q.targetId)return reject('pattern-design-capability');creationState=x.state;}
  if(!creationState&&!contextualTarget&&q.inputs==null){
   const target=s.targets[q.targetId],key=q.intent==='attempt'&&genesisIntroduction(target,q.actorId)?'transmutation':q.intent.startsWith('cultivate-')?q.intent.slice(10):null;
   if(['arcane','runic','martial','soul','dimensional','transmutation','covenant','mysticism'].includes(key)&&!s[trainingOwners[key]]?.[q.actorId]){
    const candidate=nativeStudyEnrollment(s,q.actorId,target,key);
    if(candidate){creationState=candidate.state;nativeEnrollment=candidate.receipt;}
   }
  }
  const planning=creationState??(contextualTarget?{...s,targets:{...s.targets,[q.targetId]:contextualTarget}}:s);
  planned=q.inputs?.techniqueApplication?planTechniqueApplication(s,q,principal):nativeApplicationPlanner(q)?nativeApplicationPlanner(q)(s,q,principal):planAction(planning,q,principal);if(planned.reason)return reject(planned.reason);
 }
 if(validSustained(q)){planned=sustainPrepared(s,q,planned,completeBy,allowReaction);if(planned.reason)return reject(planned.reason);}
 if(completeBy!==undefined&&planned.action.seconds>completeBy-s.time)return reject('time-limit');
 let exchange,interrupted;
 // Local NPC-initiated encounters use the same paid response window as
 // player-initiated encounters. A selected reaction cannot recurse, and
 // contextual NPC attacks are already owned and validated by selectNpc.
 if(allowReaction&&!creationState&&(!npc||npc.combatTactics===true)&&(!contextualTarget||q.inputs?.composition||npc&&q.targetId.startsWith('composed-combat-')||planned.combat?.kind==='recover'||contestedNative(s,q,planned))){
  const reaction=earlyReaction(s,q,planned);
  if(reaction){
   const startedAt=s.time,scheduledAt=startedAt+planned.action.seconds;
   s=reaction.state;
   exchange={startedAt,scheduledAt,reaction:reaction.report,...(reaction.reports?{reactions:reaction.reports}:{}),...(reaction.simultaneous?{simultaneous:true}:{})};
   const remaining=scheduledAt-s.time,contactState=contextualTarget?{...s,targets:{...s.targets,[q.targetId]:contextualTarget}}:s;
   // A simultaneous contact is already committed from the initial feasible
   // plan. Earlier journal order must not turn its wound into an earlier
   // interruption. Ordinary actions cannot drain each other's reserves.
   if(reaction.simultaneous){
    planned={...planned,a:s.actors[q.actorId],action:{...planned.action,seconds:0},combat:{...planned.combat,physical:{...planned.combat.physical,id:'wound-'+(s.revision+1)+'-'+q.targetId}}};
   }else{
   // An actual damaging contact breaks deliberate recovery. A miss or
   // fully absorbed contact leaves only the unspent interval to recover.
   // The previous response has already paid and advanced the world clock.
   const nativeRest=contestedNative(contactState,q,planned);
   const rechecked=(planned.combat?.kind==='recover'||nativeRest)&&reaction.report.damage>0?{reason:nativeRest?'native-preparation-interrupted':'combat-recovery-interrupted'}:planAction(contactState,q,principal,remaining);
   if(rechecked.reason){
    // Committed preparation uses each native owner's existing failure
    // expenditure, bounded by reserves/condition after the earlier impact.
    // No release, success proof, stale permission or second roll.
    interrupted=rechecked.reason;
    const id=q.actorId,a=s.actors[id],cost=Math.min(a.mana,planned.action.cost),stamina=Math.min(a.living.health.stamina??0,planned.exertion.cost);
    const arcaneUse=planned.arcaneUse&&s.arcane?.[id]?{...planned.arcaneUse,cost}:null;
    let technique=planned.technique&&s.martial?.[id]?{...planned.technique,cost:Math.min(planned.technique.cost,s.martial[id].vital)}:null;
    if(technique?.personalBlade){const b=bladeDeployment(s,s.martial[id],technique.technique);if(!b)technique=null;else{technique.bladeUses=Math.min(technique.bladeUses,b.remaining);if(technique.capturedForce)technique.capturedForce=Math.min(technique.capturedForce,b.captured??0);}}
    const soul=s.souls?.[id],soulAccess=planned.soulAccess&&soul?{...planned.soulAccess,su:Math.min(planned.soulAccess.su,soul.su),coherence:Math.min(planned.soulAccess.coherence,soul.coherence)}:null;
    let soulTraining=planned.soul&&soul?{...planned.soul,p:{...planned.soul.p,su:Math.min(planned.soul.p.su,soul.su)}}:planned.soul;
    if(soulTraining?.vesselWork){
     const work=soulTraining.vesselWork,v=soul.manifestations?.[work.slot];
     // Failure never forms an imprint, and only the exact committed
     // restoration may spend its existing contact. Do not switch slots.
     soulTraining={...soulTraining,vesselWork:work.forming?{...work,essence:Math.min(work.essence,soul.essence)}:v?.method===soulTraining.p.subject&&v.remaining?work:undefined};
    }
    const spatial=s.dimensional?.[id],law=spatial&&s.dimensionalLaws[spatial.law],dimensional=planned.dimensional&&law?{...planned.dimensional,sru:Math.min(planned.dimensional.sru,spatial.sru),strain:Math.min(planned.dimensional.strain,Math.max(0,law.strain-spatial.strain))}:null;
    const runicUse=planned.runicUse?interruptedRunicUse(s,id,planned.runicUse,cost,portableSpiritUse(s,id,planned.t)):null;
    const runic=planned.runic?interruptedRunicPreparation(s,id,planned.runic,cost):null;
    const genesis=s.transmutation?.[id],genesisLaw=genesis&&s.transmutationLaws[genesis.law];
    const transmutation=planned.transmutation&&genesisLaw?{...planned.transmutation,gcu:Math.min(genesis.gcu,planned.transmutation.gcu),metabolic:Math.min(genesis.metabolic,planned.transmutation.metabolic),strain:Math.min(planned.transmutation.strain,Math.max(0,genesisLaw.strain-genesis.strain)),metamorph:!!planned.transmutation.metamorph&&!!genesis.form?.remaining}:null;
    // Interruption never resurrects a revoked grant or spends a different
    // spirit's permission. Personal committed resonance remains payable.
    const cv=s.covenant?.[id],cvLaw=cv&&s.covenantLaws[cv.law],cp=planned.covenant;
    const pact=cp&&s.covenantPacts?.[cp.pactId],permission=pact?.state?.permission;
    const consent=permission?.target===q.targetId&&permission.mode===planned.t.covenantUse?.mode&&permission.until>=s.time&&pact.state.until>=s.time&&s.actors[pact.spirit]?.living?.health.hp>0&&s.actors[pact.spirit].location===permission.source;
    const covenant=cp&&cvLaw?{...cp,cru:Math.min(cv.cru,cp.cru),strain:Math.min(cp.strain,Math.max(0,cvLaw.maxStrain-cv.strain)),consumePermission:!!cp.consumePermission&&!!consent}:null;
    const sacred=s.mysticism?.[id],mp=planned.mysticism,uses=mp?.combatUses??1;
    const sacredRite=mp&&['prepare-rite','manifest','sanctify'].includes(mp.kind);
    const availableManifestation=mp&&sacred?.manifestation?.site===mp.p.site&&sacred.manifestation.until>=s.time?Math.min(uses,sacred.manifestation.remaining):0;
    const mysticism=mp&&sacred&&(sacredRite||availableManifestation>=uses)?{...mp,charge:Math.min(mp.charge,sacred.charge),...(mp.kind==='sanctify'?{combatUses:availableManifestation}:{})}:null;
    const divine=s.divineFirmaments?.[id],godhood=planned.godhood&&divine?{...planned.godhood,deu:Math.min(divine.deu,planned.godhood.deu)}:null;
    planned={...planned,a,arcaneUse,technique,soul:soulTraining,soulAccess,dimensional,runic,runicUse,transmutation,covenant,mysticism,godhood,action:{...planned.action,cost,seconds:0},exertion:{...planned.exertion,cost:stamina,mana:cost},certain:false};
   }else planned=rechecked;
   }
  }
 }
 const {a,t,action,care,physical,native,social,travel,profession,goods,goodsIntent,organisation,organisationIntent,politics,politicsIntent,estate,estateIntent,ascension,ascensionIntent,martial,martialAction,martialFeat,martialTrial,soul,soulAction,soulAccess,soulInsight,arcane,arcaneAction,arcaneUse,arcaneExperiment,runic,runicAction,runicUse,runicTrial,dimensional,dimensionalAction,transmutation,transmutationAction,covenant,covenantAction,mysticism,mysticismAction,godhood,godhoodAction,patronage,patronageAction,patronageEffect,technique,affiliation,context,contextIntent,professionIntent,challengeIntent,careIntent,socialIntent,moveIntent,modifier,certain,utility,grand,support,dimensionalWard,gateTravel,biologicalProtection,combat,warfare,screen,interception,arena,sponsorship,circlePrize,exertion}=planned;
 const n=structuredClone(creationState??s);
 // A voluntary surrender is revocable by the actor's next consequential
 // non-surrender action, not an irrevocable promise or automatic consent.
 if(combat?.mode!=='surrender'&&!socialIntent&&q.intent!=='rest')delete n.actors[q.actorId].combatSurrender;
 if(contextualTarget)n.targets[q.targetId]=structuredClone(contextualTarget);
 let roll=null,total=null;
 if(!certain&&!interrupted){
  // Rejection sampling avoids modulo bias over the uint32 generator output.
  let x; do { n.rng=(Math.imul(n.rng,1664525)+1013904223)>>>0; x=n.rng; } while(x>=4294967280);
  roll=x%20+1;total=roll+modifier;
 }
 const success=!interrupted&&(Boolean(certain)||total>=action.dc);
 n.actors[q.actorId].mana-=action.cost;if(exertion.cost)n.actors[q.actorId].living.health.stamina-=exertion.cost; if(!historical){n.time+=parallelStart===undefined?action.seconds:0; n.revision++; advancePatronage(s,n); advanceMilitary(s,n);}
 if(success&&!waiting&&(!historical||contextIntent)){n.targets[q.targetId].progress+=action.sustained?.sessions??1; if(!challengeIntent&&!careIntent&&!socialIntent&&!moveIntent&&!professionIntent&&!goodsIntent&&!organisationIntent&&!politicsIntent&&!estateIntent&&!ascensionIntent&&!martialAction&&!soulAction&&!arcaneAction&&!runicAction&&!dimensionalAction&&!transmutationAction&&!covenantAction&&!mysticismAction&&!godhoodAction&&!patronageAction&&!contextIntent&&!n.actors[q.actorId].knowledge.includes('practice-success')) n.actors[q.actorId].knowledge.push('practice-success');}
 const development=success&&native?(challengeIntent?applyChallenge(n.actors[q.actorId],native,q.targetId,n.revision):applyNative(n.actors[q.actorId],native)):null;
 const dimensionalResult=dimensional?applyDimensional(n,q,dimensional,success):null;
 const transmutationResult=transmutation?applyTransmutation(n,q,transmutation,success):null;
 if(transmutationResult?.scopeEffect)reconcileWildScope(n,transmutationResult.scopeEffect,q.targetId);
 const covenantResult=covenant?applyCovenant(n,q,covenant,success):null;
 const mysticismResult=mysticism?applyMysticism(n,q,mysticism,success):null;
 const godhoodResult=godhood?applyGodhood(n,q,godhood,success):null;
 const patronageResult=patronage?applyPatronage(n,q,patronage,success):null;
 const arcaneCultivation=arcane?applyArcane(n,q,arcane,success):null;
 const scopeRecipients=new Set();
 // Shared regional contact path: terrain carries residual local hazards;
 // a spiritual release divides the funded output of each leaf among its
 // actual inhabitants, rather than multiplying power by their headcount.
 const scopeExposure=(effect,terrain=false)=>{if(!effect)return;effect.inhabitants=[];const genesis=effect.kind==='unmake-biosphere',lethalWorld=genesis||effect.annihilated===true;
  for(const contact of effect.contacts??[]){
   const change=terrain?effect.changes.find(x=>x.region===contact.region):null,remote={region:contact.region,exposed:0,incapacitated:0,deceased:0};
   const residents=Object.entries(n.actors).filter(([id,actor])=>id!==q.actorId&&actor.living?.health.hp&&!deceased(n,id)&&!n.reincarnations?.[id]&&scopeContains(n,contact.region,actor.location)).sort(([a],[b])=>a.localeCompare(b));
   const share=terrain||genesis?contact.damage:Math.floor(contact.damage/Math.max(1,residents.length)),remainder=terrain||genesis?0:contact.damage%Math.max(1,residents.length);
   for(const [index,[id,actor]] of residents.entries()){
    const damage=share+(index<remainder?1:0);if(!damage)continue;
    const guard=activeCombatGuard(n,id),absorbed=counterAbsorption(guard?.counter,damage,contact.damageKind);
    if(absorbed>0)delete actor.combatGuard;
    const scene={location:actor.location,combatImpact:true},physical={onSuccess:{damage:damage-absorbed,damageKind:contact.damageKind,fatal:(genesis||!!change&&change.after===0)&&Object.hasOwn(n.lifecycles??{},id)}};
    const dimensionalWard=prepareDimensionalWard(n,id,scene,0),biologicalProtection=prepareBiologicalProtection(n,id,scene,0);
    const health=resolveIncomingDamage(n,id,scene,physical,true,{dimensionalWard,biologicalProtection,targetId:q.targetId}).health;
    scopeRecipients.add(id);
    const death=recordDeath(n,id,q.targetId,health);if(death){removeWildDeath(n,id);const soul=retainSoul(n,id,death);retainCovenantSpirit(n,id,death,soul);delete actor.combatGuard;delete actor.combatRecovery;}
    if(actor.location===n.actors[q.actorId].location)effect.inhabitants.push({actor:id,region:contact.region,output:damage,...(absorbed?{counter:{system:guard.counter.system,absorbed}}:{}),damage:Math.max(0,-health.hpDelta),health,...(death?{death}:{})});
    else {remote.exposed++;if(health.incapacitated)remote.incapacitated++;if(death)remote.deceased++;}
   }
   if(remote.exposed)effect.inhabitants.push(remote);
   if(lethalWorld){const observer=n.actors[q.actorId].location,civilian=unmakeCivilianResidents(n,contact.region,contact.damage,observer),military=unmakeMilitaryResidents(n,contact.region,contact.damage,observer);if(civilian.length)(effect.civilianCasualties??=[]).push(...civilian);if(military.length)(effect.militaryCasualties??=[]).push(...military);}
  }
 };
 const terrainConsequences=effect=>{if(!effect)return;effect.civilian=[];effect.habitat=[];
  if(effect.annihilated){const before=scopeTotals(n,effect.scope),reserved=reservedWildlife(n,effect.regions),capacities=effect.regions.map(region=>({region,before:n.biospheres[region].capacity}));effect.populationBefore=before.population;effect.habitatCapacityBefore=before.capacity;
   for(const {region} of capacities)collapseHabitat(n.biospheres[region],reserved.get(region));scopeExposure(effect,true);finishWildUnmaking(n,effect);
   for(const x of capacities){const after=n.biospheres[x.region].capacity;if(after!==x.before)effect.habitat.push({...x,after,loss:x.before-after});for(const loc of n.worldScopes[x.region].locations){const report=civilianPressureAt(n,loc,100);if(report)effect.civilian.push(report);}}return;
  }
  for(const x of effect.changes)if(x.change<0){const habitat=damageHabitatCapacity(n,x.region,-x.change);if(habitat)effect.habitat.push(habitat);for(const loc of n.worldScopes[x.region].locations){const report=civilianPressureAt(n,loc,-x.change);if(report)effect.civilian.push(report);}}
  scopeExposure(effect,true);
 };
 terrainConsequences(arcaneCultivation?.terrainEffect);
 if(transmutationResult?.scopeEffect?.contacts){scopeExposure(transmutationResult.scopeEffect);finishWildUnmaking(n,transmutationResult.scopeEffect);}
 const runicCultivation=runic?applyRunic(n,q,runic,success):null;
 const runeUse=runicUse?applyRunicUse(n,runicUse,success):null;
 const spellUse=arcaneUse?applyArcaneUse(n,q,arcaneUse,success):null;
 const soulCultivation=soul?applySoul(n,q,soul,success):null;
 scopeExposure(soulCultivation?.spiritualEffect);
 const soulUse=soulAccess?applySoulAccess(n,q,soulAccess):null;
 const cultivation=martial?applyMartial(n,q,martial,success):null;
 const techniqueUse=technique?applyTechniqueUse(n,q,technique):null;
 if(success&&technique?.geography&&!technique.geography.guard){techniqueUse.terrainEffect=applyMartialTerrain(n,q.actorId,technique.geography);terrainConsequences(techniqueUse.terrainEffect);}
 // Legacy campaign pilot follows its original cultivation-only growth
 // path. New campaigns compare actual before/after proofs after all
 // application, protection and other native effects have resolved.
 const bodilyAttainment=success&&(martial||transmutation||arcane||soul||runic||dimensional||covenant||mysticism||godhood);
 let maxStaminaDelta=!s.embodiedAscension&&bodilyAttainment?growEndurance(s,n,q.actorId):0;
 let maxHpDelta=!s.embodiedAscension&&bodilyAttainment?growEmbodiedHealth(s,n,q.actorId):0;
 const {health,formationEffect,divineProtection}=resolveIncomingDamage(n,q.actorId,t,physical,success,{grand,dimensionalWard,biologicalProtection,patronageEffect,care,targetId:q.targetId});
 let combatResult;
 if(interrupted&&combat)combatResult=combat.kind==='recover'?{kind:'recover',remaining:Math.max(0,(activeRecovery(n,q.actorId)?.until??n.time)-n.time),interrupted}:combat.kind==='control'?{...applyControl(n,q,combat,false),interrupted}:{kind:'strike',opponent:combat.opponent,hit:false,damage:0,interrupted};
 else if(combat?.kind==='control'){
  combatResult=applyControl(n,q,combat,success);
  if(combatResult.severedGuard&&t.martialUse)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'sever');
  if(combat.mode==='devour-vital'&&combatResult.established){const transfer=devourVital(n,q.actorId,combat.opponent);combatResult={...combatResult,established:transfer.drained>0,vitalTransfer:transfer};if(transfer.absorbed>0)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'hunger');}
  if(combat.mode==='bind-intent'&&combatResult.established&&combatResult.phase==='bound'&&t.martialUse)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'binding');
  if(combatResult.displacement&&t.martialUse)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'displacement');
  if(['grapple','disarm','maintain','pin','capture','sever-guard','devour-vital','bind-intent','displace-intent'].includes(combat.mode)&&!combat.acceptedSurrender)observeCombat(n,combat.opponent,q.actorId,q.targetId,combatResult.established,null);
 }
 else if(combat?.kind==='reinforce')combatResult=applySustainedReinforcement(n,q,combat,success);
 else if(combat?.kind==='guard')combatResult=applyCombatGuard(n,q,combat,success);
 else if(combat&&['team','position'].includes(combat.kind))combatResult=applyGroup(n,q,combat,success);
 else if(combat?.kind==='track')combatResult=applyTracking(s,n,q,combat,success);
 else if(combat?.kind==='reposition')combatResult=applyReposition(n,q,combat,success);
 else if(combat?.kind==='recover'){const pending=activeRecovery(n,q.actorId);if(!pending)delete n.actors[q.actorId].combatRecovery;if(combat.staminaGain)n.actors[q.actorId].living.health.stamina+=combat.staminaGain;if(combat.hpGain)n.actors[q.actorId].living.health.hp+=combat.hpGain;combatResult={kind:'recover',remaining:pending?pending.until-n.time:0,...(combat.staminaGain?{staminaGain:combat.staminaGain}:{}),...(combat.hpGain?{hpGain:combat.hpGain}:{})};}
 else if(combat?.kind==='battlefield')combatResult=applyBattlefield(n,q,combat,success);
 else if(combat?.kind==='strike'){
  const {report,harm}=resolveCombatImpact(n,q,t,combat,success);
  const timing=commitTempo(n,q,combat,harm);
  combatResult={...report,...(timing??{}),...(combat.offense?{offense:combat.offense}:{})};
 }else if(combat?.kind==='area'){
  const impacts=[],recovery=[];
  // One casting roll; individual opposed defence outcomes and each victim's
  // own protection/health/lifecycle. Apply all prepared impacts once.
  for(const p of combat.impacts){
   const hit=total>=p.dc,{report,harm}=resolveCombatImpact(n,q,t,p,hit);
   const timing=commitTempo(n,q,{...p,tempo:combat.tempo},harm);
   recovery.push(...(timing?.recovery??[]));
   const {kind,...impact}=report;impacts.push({...impact,...(timing?.staggered?{staggered:true}:{})});
  }
  if(impacts.filter(x=>x.hit&&x.damage>0).length>=2&&t.martialUse)witnessBladeConcept(n,q.actorId,t.martialUse.technique,'sweep');
  combatResult={kind:'area',targetId:q.targetId,tempo:combat.tempo.tempo,offense:combat.offense,...(combat.bodilyForce?{bodilyForce:combat.bodilyForce}:{}),impacts,recovery};
 }
 if(exchange&&combatResult)combatResult.exchange={...exchange,endedAt:n.time};
 if(combatResult&&(t.combat.repeatable||t.combat.investment))combatResult.execution={investment:t.combat.investment??1,repeatable:t.combat.repeatable===true,expenditure:combatExpenditure(planned).filter(x=>(!x.onSuccess||success)&&(!interrupted||x.resource!=='equipment-integrity')).map(({onSuccess,...x})=>x)};
 const interaction=social?applyInteraction(n,q,parallelStart===undefined?social:settledSocialPlan(social,action.seconds)):null;
 const movement=travel&&(!(dimensional?.travel||covenant?.travel)||success)?{from:a.location,to:travel.to}:null;
 const withdrawal=movement&&moveIntent?screen:null;
 const departure=movement&&moveIntent?{actorId:q.actorId,targetId:q.targetId,time:n.time,screened:!!withdrawal}:null;
 if(movement&&travel.journey&&success)movement.journey=applyJourney(n,q.actorId,travel.journey);
 if(movement){if(moveIntent){observeDeparture(s,n,q.actorId,q.targetId,withdrawal);observePartyDeparture(s,n,q.actorId,q.targetId);}n.actors[q.actorId].location=movement.to;if(travel.covenantPassage)movement.covenantPassage=consumeCovenantPassage(n,travel.covenantPassage);if(travel.sacredTraversal)movement.sacredTraversal=consumeSacredTraversal(n,q.actorId,travel.sacredTraversal);if(travel.relocation){applyWildlifeRelocation(n,q.actorId,travel.relocation);movement.relocation=travel.relocation;}delete n.actors[q.actorId].combatCoordinates;delete n.actors[q.actorId].combatGuard;clearGroupMovement(n,q.actorId);if(moveIntent)observePursuitArrival(s,n,q.actorId,q.targetId);if(travel.mount){const m=travel.mount,b=n.actors[m.beast];b.mana-=m.cost;b.location=movement.to;if(m.relocation){applyWildlifeRelocation(n,m.beast,m.relocation);movement.relocation=m.relocation;}delete b.combatCoordinates;delete b.combatGuard;clearGroupMovement(n,m.beast);movement.mount={beast:m.beast,agreement:m.agreement,permission:m.permission,manaDelta:-m.cost};}}

 const transit=movement&&gateTravel?applyGateTravel(n,q.actorId,gateTravel):null;
 const occupation=profession?applyProfession(n,q,profession,success,{total,dc:action.dc,interrupted}):null;
 const discovery=context?applyContext(n,q,context,success):null;
 // Publication is earned by the writing action; the recipient still needs
 // their own local reading action and all ordinary Arcane training gates.
 if(formulaShare&&success)applyRegistration(n,{targets:{[formulaShare.readId]:formulaShare.readTarget}});
 const arenaResult=applyArena(n,q,arena,combatResult,success);
 const sponsorshipResult=applySponsorship(n,q,sponsorship,success);
 const formulaInsight=applyExperiment(n,q,arcaneExperiment,success,{total,dc:action.dc,interrupted});
 const glyphInsight=applyRunicTrial(n,q,runicTrial,success,{total,dc:action.dc,interrupted});
 if(soulUse&&discovery?.learned.length){const imprint=engraveDiscovery(n,q.actorId,discovery.learned);if(imprint){soulUse.imprint=imprint;soulUse.suDelta+=imprint.suDelta;}}
 const publicService=utility?applyUtilityAccess(n,q,utility):null;
 if(publicService&&support)publicService.nativeSupport=supportReport(support);
 const creationApplications=goods?.creation?n.goods.recipes[goods.creation.recipe]?.creation?.native?.filter(x=>x.application)??[]:[];
 if(creationApplications.some(x=>x.system==='runic')&&runeUse)runeUse.manaDelta=runicUse.cost?-runicUse.cost:0;
 const works=creationApplications.map(x=>x.system==='martial'&&techniqueUse?{receipt:q.requestId,application:x.application,technique:techniqueUse.technique,vital:-techniqueUse.vitalDelta}:x.system==='soul'&&soulUse?{receipt:q.requestId,application:x.application,su:-soulUse.suDelta}:x.system==='dimensional'&&dimensionalResult?{receipt:q.requestId,application:x.application,sru:-dimensionalResult.sruDelta,strain:dimensionalResult.strainDelta}:x.system==='transmutation'&&transmutationResult?{receipt:q.requestId,application:x.application,gcu:-transmutationResult.gcuDelta,metabolic:-transmutationResult.metabolicDelta,strain:transmutationResult.strainDelta}:x.system==='covenant'&&covenantResult?{receipt:q.requestId,application:x.application,pact:x.subject,cru:-covenantResult.cruDelta}:x.system==='mysticism'&&mysticismResult?{receipt:q.requestId,application:x.application,site:x.subject,charge:mysticismResult.chargeSpent}:x.system==='godhood'&&godhoodResult?{receipt:q.requestId,application:x.application,domain:x.subject,deu:godhoodResult.deuSpent}:x.system==='arcane'&&spellUse?{receipt:q.requestId,spell:spellUse.spell,application:x.application,mana:-spellUse.manaDelta,...(x.manifestation?{manifestation:spellUse.manifestation}:{})}:x.system==='runic'&&runeUse?{receipt:q.requestId,site:runeUse.site,application:x.application,mana:runicUse.cost,charge:Math.abs(runeUse.chargeDelta),wear:Math.abs(runeUse.integrityDelta),...(x.manifestation==='network'?{donor:runeUse.donor,donorCharge:-runeUse.donorChargeDelta,donorWear:-runeUse.donorIntegrityDelta}:{})}:undefined);
 const nativeWork=works.length===1?works[0]:works.length?works:undefined;
 const inventory=goods?applyGoods(n,q,goods,success,{total,dc:action.dc,modifier,nativeWork,interrupted}):null;
 const partyReward=success?settlePartyProceeds(s,n,q,t,occupation,inventory):null,partyExpense=success?recordPartyExpense(s,q,t,inventory):null;
 const institution=organisation?applyOrganisation(n,q,organisation):null;
 const political=politics?applyPolitics(n,q,politics):null;
 const military=warfare?applyWarfare(n,q,warfare,success):null;
 const endedWars=political?settleMilitaryTruces(n):[];if(endedWars.length)political.endedWars=endedWars;
 const legacy=estate?applyEstate(n,q,estate):null;
 const divine=ascension?applyAscension(n,q,ascension):null;
 if(divine){completeSeaAscension(n,q);if(ascension.p.legacy)registerPatronage(n,{patronages:{[divine.divineId]:ascension.p.legacy}});}
 const death=recordDeath(n,q.actorId,q.targetId,health);if(death)removeWildDeath(n,q.actorId);
 const martialConditioning=applyMartialFeat(n,q,martialFeat,success);
 const martialMastery=applyMasteryTrial(n,q,martialTrial,success,{total,dc:action.dc,interrupted});
 const spiritualInsight=applySoulInsight(n,q,soulInsight,success);
 const survivingSoul=retainSoul(n,q.actorId,death);
 const survivingSpirit=retainCovenantSpirit(n,q.actorId,death,survivingSoul);
 if(s.embodiedAscension){
  // Advancement belongs to the practitioner whose evidence changed, not
  // necessarily the actor who supplied independent consent.
  const affected=new Set([q.actorId,...scopeRecipients,...(combat?.kind==='strike'?[combat.opponent]:combat?.kind==='area'?combat.impacts.map(p=>p.opponent):[])]);
  if(success&&mysticism?.kind==='accept-intercession')affected.add(mysticism.source);
  for(const id of affected){
   if(!s.actors[id]?.living?.health||!n.actors[id]?.living?.health?.hp)continue;
   const stamina=growEndurance(s,n,id),hp=growEmbodiedHealth(s,n,id);
   if(id===q.actorId){maxStaminaDelta=stamina;maxHpDelta=hp;}
   else if(stamina||hp){
    const report=combatResult?.kind==='area'?combatResult.impacts.find(x=>x.opponent===id):combatResult;
    const growth={...(stamina?{maxStaminaDelta:stamina}:{}),...(hp?{maxHpDelta:hp}:{})};
    if(report)report.embodiedGrowth=growth;
    else if(mysticismResult?.kind==='accept-intercession'&&id===mysticism.source)mysticismResult.embodiedGrowth={actorId:id,...growth};
   }
  }
 }
 const trainingEnvironment=[martial,soul,arcane,runic,dimensional,transmutation,covenant,mysticism,godhood].find(x=>x?.trainingEnvironment)?.trainingEnvironment;
 const result={status:'committed',revision:n.revision,roll,total,dc:action.dc,success,...(trainingEnvironment?{trainingEnvironment}:{}),manaDelta:n.actors[q.actorId].mana-a.mana,...(maxStaminaDelta?{maxStaminaDelta}:{}),...(maxHpDelta?{maxHpDelta}:{}),...(exertion.cost||care?.staminaGain||combat?.staminaGain?{staminaDelta:n.actors[q.actorId].living.health.stamina-a.living.health.stamina}:{}),elapsed:action.seconds,...(parallelStart!==undefined?{concurrent:{startedAt:parallelStart,completedAt:parallelEnd??n.time,worldElapsed:0,...(parallelEnd!==undefined&&parallelEnd!==n.time?{settledAt:n.time}:{})}}:{}),observedProgress:success&&!waiting?(action.sustained?.sessions??1):0,...(action.sustained?{sustained:action.sustained}:{}),...(waiting?{waiting:{seconds:action.seconds,...(action.period?{period:action.period}: {})}}:{}),...(nativeEnrollment?{nativeEnrollment}:{}),...(certain?{resolution:'certain'}:{}),...(development?{development}:{}),...(health?{health}:{}),...(physical?.feat?{embodiedFeat:{...physical.feat,success}}:{}),...(combatResult?{combat:combatResult}:{}),...(exchange&&!combatResult?{nativeExchange:{...exchange,endedAt:n.time,...(interrupted?{interrupted}:{})}}:{}),...(arenaResult?{arena:arenaResult}:{}),...(sponsorshipResult?{sponsorship:sponsorshipResult}:{}),...(interaction?{social:interaction}:{}),...(movement?{movement}:{}),...(departure?{departure}:{}),...(movement&&interception?{interception}:{}),...(withdrawal?{withdrawal:{provider:withdrawal.provider}}:{}),...(transit?{transit}:{}),...(occupation?{occupation}:{}),...(discovery?{discovery}:{}),...(formulaShare&&success?{formulaShare:{offered:true}}:{}),...(inventory?{inventory}:{}),...(partyReward?{partyReward}:{}),...(partyExpense?{partyExpense}:{}),...(publicService?{publicService}:{}),...(formationEffect?.report?{formation:formationEffect.report}:{}),...(institution?{institution}:{}),...(political?{political}:{}),...(military?{military}:{}),...(legacy?{legacy}:{}),...(death?{death}:{}),...(survivingSoul?{survivingSoul}:{}),...(survivingSpirit?{survivingSpirit}:{}),...(divine?{divine}:{}),...(cultivation?{cultivation}:{}),...(martialConditioning?{martialConditioning}:{}),...(martialMastery?{martialMastery}:{}),...(arcaneCultivation?{arcaneCultivation}:{}),...(spellUse?{spellUse}:{}),...(formulaInsight?{formulaInsight}:{}),...(runicCultivation?{runicCultivation}:{}),...(dimensionalResult?{dimensional:dimensionalResult}:{}),...(transmutationResult?{transmutation:transmutationResult}:{}),...(covenantResult?{covenant:covenantResult}:{}),...(mysticismResult?{mysticism:mysticismResult}:{}),...(godhoodResult?{godhood:godhoodResult}:{}),...(patronageResult?{patronage:patronageResult}:{}),...(divineProtection.report?{patronageEffect:divineProtection.report}:{}),...(runeUse?{runeUse}:{}),...(glyphInsight?{glyphInsight}:{}),...(soulCultivation?{soulCultivation}:{}),...(spiritualInsight?{spiritualInsight}:{}),...(soulUse?{soulUse}:{}),...(techniqueUse?{techniqueUse}:{}),...(goal?{npcAction:{intent:q.intent,targetId:q.targetId}}:{})};
 // Historical sessions have actual personal costs and outcomes but are not
 // current actions, NPC turns, patron rewards, events or world time.
 if(t.soulAccess?.personal||t.dimensionalUse?.personal||t.transmutationUse?.personal){const native=t.soulAccess?'soul':t.dimensionalUse?'dimensional':'transmutation',method=q.inputs?.soulMethodApplication??q.inputs?.spatialMethodApplication??q.inputs?.genesisMethodApplication??Object.keys(n.targets).find(id=>id.endsWith('-prove')&&q.targetId.startsWith(id.slice(0,-6)+'-')&&n.targets[id].context?.actorId===q.actorId&&!!(n.targets[id].soulAccess?.personal||n.targets[id].dimensionalUse?.personal||n.targets[id].transmutationUse?.personal))?.slice(0,-6);if(method)result.personalExpression={system:native,method,actorId:q.actorId,targetId:q.targetId,practical:!!(q.inputs?.soulMethodApplication||q.inputs?.spatialMethodApplication||q.inputs?.genesisMethodApplication)};}
 if(planned.cultivationAid)result.cultivationAid=applyCultivationAid(n,planned.cultivationAid,success);
 if(historical)return {state:n,result};
 if(planned.trainingMentorship){const lesson=planned.trainingMentorship;result.trainingMentorship=lesson;const teacher=n.actors[lesson.mentor].agency;teacher.memory.push({revision:n.revision,time:n.time,actorId:q.actorId,targetId:q.targetId,intent:q.intent,outcome:success?'lesson-taught':'lesson-attempted'});if(teacher.routine){delete teacher.routine.pending;teacher.routine.nextAt=Math.max(teacher.routine.nextAt,n.time+1);}}
 recordHuntContribution(s,q,t,result);
 if(affiliation&&q.intent!=='request-care'&&achieved(result))result.affiliation=applyAffiliation(n,q.actorId,affiliation);
 const circleContest=applyCirclePrize(n,q,circlePrize,success)??recordCircleFinish(n,q,result);if(circleContest)result.circleContest=circleContest;
 if(t.opportunity&&q.intent===t.opportunity.intent&&achieved(result))n.targets[q.targetId].opportunity.uses--;
 if(goal)finishGoal(n,q.actorId,goal,q.targetId,q.intent,result,traveling);
 if(parallelStart!==undefined){
  const participant=profession?.mentorship?profession.p.mentor.actor:care&&care.patientId!==q.actorId?care.patientId:social?.npcId;
  const routine=n.actors[participant]?.agency?.routine;
  if(routine){delete routine.pending;routine.nextAt=Math.max(routine.nextAt,n.time+1);}
 }
 applyCreatureTerritory(n,q,result);applyEvolvedAbility(n,q,t,result);applyInstinct(n,q,t,result);
 const evolved=applyEvolution(n,q,t,success);if(evolved)result.evolution=evolved;
 const justiceResult=applyJustice(n,q,result);if(justiceResult){
  result.justice=justiceResult;
  const c=n.justiceCases[justiceResult.caseId],offense=n.justiceActions[c.offenseTarget??justiceResult.caseId];
  if(offense.publicSettlement){const civic=civicJusticeImpact(n,offense.publicSettlement,n.justiceLaws[offense.law].jurisdiction,justiceResult.kind);if(civic)justiceResult.civic=civic;}
 }
 const institutionalContract=recordInstitutionalContract(n,q,result);if(institutionalContract)result.institutionalContract=institutionalContract;
 const custodyDeparture=recordCustodyDeparture(n,q,result);if(custodyDeparture)result.justiceCustody=custodyDeparture;
 const commitment=completeSocialCommitment(n,q,result);if(commitment)result.commitment=commitment;
 awardPatronage(n,q,result);
 advanceNaturalEcology(n,s.time);
 advanceRiftEmergence(n,applyRegistration);
 advanceFrontierEncounters(n,q.actorId,applyRegistration);
 const machinery=advanceRunicMachinery(n,s.time,q.actorId);if(machinery.length)result.machinery=machinery;
 reconcileEquipment(n);reconcileRunicHosts(n);reconcileArtifactSpirits(n);reconcileControl(n);
 const changedEvents=advanceEvents(n,q,result).filter(x=>n.actors[q.actorId].knowledge.includes(n.worldEventLaws[x.id].fact));if(changedEvents.length)result.worldEvents=changedEvents;
 releaseExpiredProjects(n);
 publishHouseVacancies(n,s.revision);
 if(n.economy?.currencyUnit)result.currencyUnit=n.economy.currencyUnit;
 n.history[q.requestId]={fingerprint,result};
 return {state:n,result,...(exchange?{worldTurnsUsed:exchange.reactions?.length??1}:{})};
}
// Historic native development is restricted to newly introduced mortal NPCs
// and local personal practice targets. No rank input, future
// timestamps, extra journal, player actions, shared works or external consent.
const historicalKinds={
 martial:new Set(['condition','prove','assess','awaken-vital','circulate','open-pathway','open-gate','refine-pathway','prove-network','form-chamber','form-dantian','condense-vital','form-vital-core','advance-embodiment','study-technique','prove-technique']),
 arcane:new Set(['ignite','assess','open-structure','study-principle','circulate','stabilize','weave-spell','practice-spell','prove-spell','advance-circle']),
 soul:new Set(['awaken','perceive','fortify','resonate','condense','core','palace','refine','open-structure','meditate','gather-essence','study-perception','study-resonance','study-refinement','assess','awaken-trait','stabilize']),
 dimensional:new Set(['awaken','assess','open-position','open-lattice-batch','study','attune-anchor','recover','stabilize']),
 runic:new Set(['study-glyph','draft-pattern','practice-pattern','inscribe','charge-core','advance-order']),
 transmutation:new Set(['assess','open-position','open-genesis-batch','study','nourish','generate-charge','convert-vital','regulate','attune','reconstruct-tissue','restore-organ','restore-genesis-core']),
 covenant:new Set(['assess','perceive-spirit','resonate','regulate','open-position','open-nexus-batch','study']),
 mysticism:new Set(['assess']),
 godhood:new Set(['assess','draw-essence','ignite-spark','open-position','open-firmament-batch','stabilize-circulation'])
};

 // Pre-character local curriculum: the same native personal training
// vocabulary, with no shared-source consumption, artifact manufacture or
// third-party proof. This is discovery, not a grant or a new resolver.
export function registeredOpeningTraining(s,location,discipline,law){
 const result=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(t.location!==location||Object.hasOwn(t,'secret'))continue;
  for(const [key,kinds] of Object.entries(historicalKinds)){
   if(key==='godhood'||discipline&&key!==discipline)continue;
   const p=t[key];
   if(!p||law&&p.law!==law||!kinds.has(p.kind)||['gather-essence','draw-essence','inscribe','charge-core','perceive-spirit','attune-anchor'].includes(p.kind)||!Object.keys(t).every(k=>['location','progress',key,'affiliation','kinshipAccess','opportunity'].includes(k)))continue;
   result.push({targetId,discipline:key,law:p.law,kind:p.kind,seconds:p.seconds,...(p.subject!==undefined?{subject:p.subject}:{}),...(t.affiliation?{institution:t.affiliation.id}:{}),...(t.kinshipAccess?{family:t.kinshipAccess.family}:{}),...(t.opportunity?{requiresKnowledge:t.opportunity.knowledge}:{})});
  }
 }
 return result;
}
export function openingTrainingReady(s,actorId,targetId,discipline,law,principal){
 if(!authorized(s,principal,actorId)||s.actors[actorId].agency)return false;
 const t=registeredOpeningTraining({targets:{[targetId]:s.targets[targetId]??{}}},s.actors[actorId].location,discipline,law)[0];
 return !!t&&!planAction(s,{actorId,targetId,intent:'cultivate-'+discipline},principal).reason;
}

// A shared exercise may affect only independently authored participants,
 // opportunities and institutions in the same historical registration.
function historicalSharedIntent(s,a,t,targetId,scope,response){
 if(!scope.newTargets.has(targetId))return null;
 const cohort=x=>scope.actors.has(x),other=x=>x!==a&&cohort(x);
 const plain=key=>Object.keys(t).every(k=>['location','progress',key].includes(k));
 const m=t.mysticism,c=t.covenant,g=t.godhood;
 if(c&&plain('covenant')&&s.covenant?.[a]?.law===c.law){
  if(response&&c.kind==='offer-communion'&&other(c.subject)&&scope.newSpirits.has(a))return 'cultivate-covenant';
  if(!response&&['receive-communion','attune-spirit'].includes(c.kind)&&other(c.subject)&&scope.newSpirits.has(c.subject))return 'cultivate-covenant';
  const b=s.covenantPacts?.[c.subject];
  if(b&&scope.newPacts.has(c.subject)&&cohort(b.initiator)&&cohort(b.spirit)){
   if(response&&a===b.spirit&&['accept-pact','contribute-resonance','withdraw-pact'].includes(c.kind)||!response&&a===b.initiator&&['offer-pact','seal-pact','contribute-resonance','withdraw-pact','settle-pact'].includes(c.kind))return 'cultivate-covenant';
  }
 }
 if(m&&plain('mysticism')&&scope.newShrines.has(m.site)){
  const site=s.mysticismSites[m.site];
  if(cohort(site.patron)){
   if(response&&a===site.patron&&other(m.subject)&&['answer','decline'].includes(m.kind))return 'cultivate-mysticism';
   if(response&&['accept-intercession','decline-intercession'].includes(m.kind)&&other(s.mysticismBlessings?.[a]?.source))return 'cultivate-mysticism';
   if(!response&&s.mysticism?.[a]?.law===m.law&&a!==site.patron&&(['commune','consecrate','prepare-rite','benediction','offer-intercession'].includes(m.kind)&&(!['offer-intercession'].includes(m.kind)||other(s.mysticismRequests?.[a]?.beneficiary))||m.kind==='petition'&&['communion','benediction','intercession'].includes(m.purpose)&&(m.purpose==='intercession'?other(m.beneficiary):!m.beneficiary||m.beneficiary===a)))return 'cultivate-mysticism';
  }
 }
 if(g&&plain('godhood')&&scope.newDomains.has(g.subject)){
  const domain=s.divineDomains[g.subject];
  if(response&&a===domain.custodian&&other(g.claimant)&&['acknowledge-domain','decline-domain'].includes(g.kind))return 'cultivate-godhood';
  if(!response&&other(domain.custodian)&&s.divineFirmaments?.[a]?.law===g.law&&['petition-domain','anchor-existence'].includes(g.kind))return 'cultivate-godhood';
 }
 const ctx=t.context;
 if(response||ctx?.actorId!==a||ctx.uses!==1||ctx.successFacts.length||!Object.keys(ctx).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'].includes(k)))return null;
 const u=t.covenantUse,v=t.godhoodUse;
 if(u&&scope.newPacts.has(u.pact)&&Object.keys(u).every(k=>['law','pact'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','covenantUse'].includes(k))){const b=s.covenantPacts[u.pact];if(b.initiator===a&&other(b.spirit))return 'attempt';}
 if(v&&v.mode==='domain'&&scope.newDomains.has(v.domain)&&other(s.divineDomains[v.domain].custodian)&&Object.keys(v).every(k=>['law','domain','mode'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','godhoodUse'].includes(k)))return 'attempt';
 return null;
}
// Historical exercises share an elapsed-duration ordering but not the live
// clock. Age only new participants' temporary native permissions; permanent
// proofs and native ownership remain in their ordinary stores.
function ageHistoricalPermissions(before,after,scope,q,r){
 const kind=before.targets[q.targetId]?.covenant?.kind??before.targets[q.targetId]?.mysticism?.kind??before.targets[q.targetId]?.godhood?.kind;
 const now=after.time,seconds=r.elapsed,a=q.actorId;
 for(const id of scope.actors){
  for(const key of ['spiritMessages','mysticismRequests','mysticismBlessings']){
   const v=after[key]?.[id];if(!v)continue;
   const old=before[key]?.[id],fresh=r.success&&(key==='spiritMessages'&&kind==='offer-communion'&&before.targets[q.targetId].covenant.subject===id||key==='mysticismRequests'&&kind==='petition'&&id===a||key==='mysticismBlessings'&&['benediction','offer-intercession'].includes(kind)&&v.source===a);
   if(old&&!fresh||fresh&&key==='spiritMessages')v.until-=seconds;
   if(v.until<=now)delete after[key][id];
  }
  const claim=after.divineFirmaments?.[id]?.claim;
  if(claim){
   if(before.divineFirmaments?.[id]?.claim&&!(r.success&&kind==='petition-domain'&&id===a))claim.until-=seconds;
   if(claim.until<=now){if(claim.status==='spent')claim.until=Math.max(1,now);else delete after.divineFirmaments[id].claim;}
  }
 }
 for(const id of scope.newPacts){
  const p=after.covenantPacts[id],v=p?.state;
  if(v?.until===undefined)continue;
  // Expired at the present boundary, including epoch zero. The ordinary
  // settlement action still decides closed versus breached; no free renewal.
  v.until=Math.max(now,v.until-seconds);
 }
}
function historicalIntent(s,a,targetId,scope,shared=false,response=false){
 const {newTargets,newSites,newSources,newSpirits}=scope;
 const t=s.targets[targetId];if(!t||t.location!==s.actors[a].location)return null;
 if(shared){const intent=historicalSharedIntent(s,a,t,targetId,scope,response);if(intent)return intent;}
 if(response)return null;
 for(const [key,kinds] of Object.entries(historicalKinds)){
  const m=s[key==='soul'?'souls':key==='godhood'?'divineFirmaments':key]?.[a],p=t[key];
  if(m&&p?.law===m.law&&kinds.has(p.kind)&&Object.keys(t).every(k=>['location','progress',key].includes(k))&&(p.kind!=='gather-essence'||newTargets.has(targetId))&&(key!=='godhood'||p.kind!=='draw-essence'||newSources.has(p.subject))&&(key!=='covenant'||p.kind!=='perceive-spirit'||newSpirits.has(p.subject))&&(key!=='runic'||!['inscribe','charge-core'].includes(p.kind)||newSites.has(p.subject)&&!s.runicSites[p.subject].host&&!s.runicSites[p.subject].portable&&(!s.runicArtifacts?.[p.subject]||s.runicArtifacts[p.subject].owner===a)))return 'cultivate-'+key;
 }
 // Actor-specific historical demonstrations consume the newly authored
 // one-use opportunity; never borrow a live public exercise or site effect.
 const ctx=t.context;
 if(newTargets.has(targetId)&&ctx?.actorId===a&&Object.keys(ctx).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'].includes(k))&&!ctx.successFacts.length){
  const u=t.dimensionalUse,r=t.runicUse,g=t.transmutationUse;
  if(g&&s.transmutation?.[a]?.law===g.law&&['perceive','cellular'].includes(g.application)&&Object.keys(g).every(k=>['law','application','coupling'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','transmutationUse'].includes(k)))return 'attempt';
  if(u&&s.dimensional?.[a]?.law===u.law&&['orient','weave','fold'].includes(u.application)&&Object.keys(u).every(k=>['law','application','anchor'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','dimensionalUse'].includes(k)))return 'attempt';
  if(r&&newSites.has(r.site)&&(!s.runicArtifacts?.[r.site]||s.runicArtifacts[r.site].owner===a)&&!s.runicSites[r.site].host&&!s.runicSites[r.site].portable&&Object.keys(r).every(k=>['site','application'].includes(k))&&Object.keys(t).every(k=>['location','progress','context','runicUse'].includes(k)))return 'attempt';
 }
 const c=t.healthCare;
 if(c?.kind==='rest'&&c.manaRecovery&&Object.keys(t).every(k=>['location','progress','healthCare'].includes(k))&&Object.keys(c).every(k=>['kind','hp','cost','seconds','uses','manaRecovery'].includes(k)))return 'rest';
 return null;
}
function applyHistoricalTraining(existingActors,state,plans,world,principal){
 if(!record(plans)||!Object.keys(plans).length||Object.keys(plans).length>10)throw Error('invalid historical training');
 const records={},budgets={},queue=[],scope={actors:new Set(Object.keys(plans)),newTargets:new Set(world.registered.targets),newSites:new Set(world.registered.runicSites),newSources:new Set(world.registered.divineEssenceSources),newSpirits:new Set(world.registered.spirits),newPacts:new Set(world.registered.covenantPacts),newShrines:new Set(world.registered.mysticismSites),newDomains:new Set(world.registered.divineDomains)};let total=0;
 for(const [a,p] of Object.entries(plans)){
  const actor=state.actors[a],life=state.lifecycles?.[a],f=state.world.facts[p?.fact];
  if(!validId(a)||existingActors.has(a)||!world.registered.actors.includes(a)||actor?.controller!=='world'||!actor.agency||!(actor.living?.origin==='mortal'||actor.living?.origin==='divine'&&world.registered.divinities.includes(a))||!life||life.death||!record(p)||Object.keys(p).some(k=>!['fact','steps','materials'].includes(k))||!f||f.kind!=='fact'||f.discovery!=='narrative'||f.revision!==state.revision||!actor.knowledge.includes(p.fact)||!state.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===a)||!Array.isArray(p.steps)||!p.steps.length||p.steps.length>1024)throw Error('invalid historical training actor');
  const budget=life.ageSeconds-(actor.living.origin==='mortal'?racialAdultYears(actor.living,state)*31536000:0);
  if(budget<=0)throw Error('invalid historical training chronology');
  if(p.materials!==undefined){
   const genesis=state.transmutationLaws?.[state.transmutation?.[a]?.law];
   const allowed=k=>state.runic?.[a]&&['material','core'].includes(state.goods?.items[k]?.kind)||genesis&&[genesis.nutrient,genesis.substrate].includes(k)&&!!state.goods?.items[k];
   if(!record(p.materials)||!Object.keys(p.materials).length||Object.keys(p.materials).length>32||Object.keys(state.goods?.stocks[a]??{}).length||Object.entries(p.materials).some(([k,v])=>!validId(k)||k.startsWith('crafted-')||!allowed(k)||!uint(v)||v<1))throw Error('invalid historical materials');
   state.goods.stocks[a]=structuredClone(p.materials);
  }
  budgets[a]=budget;records[a]={fact:p.fact,seconds:0,sessions:[],...(p.materials?{materials:structuredClone(p.materials)}:{})};
  let previous=0;
  for(const step of p.steps){
   if(!record(step)||Object.keys(step).some(k=>!['targetId','attempts','phase','respond'].includes(k))||!uint(step.attempts)||step.attempts<1||step.attempts>1024||(total+=step.attempts)>4096||step.phase!==undefined&&(!uint(step.phase)||step.phase<previous)||step.respond!==undefined&&(step.respond!==true||step.phase===undefined||step.targetId!==undefined||step.attempts!==1)||!step.respond&&(!validId(step.targetId)||!Object.hasOwn(state.targets,step.targetId)))throw Error('invalid historical training steps');
   previous=step.phase??previous;queue.push({a,step,phase:previous,sequence:total});
  }
 }
 queue.sort((x,y)=>x.phase-y.phase||x.sequence-y.sequence);
 for(const {a,step,sequence} of queue){
   const rec=records[a];let targetId=step.targetId,goal,intent;
   if(step.respond){
    // A response slot does not name the desired outcome. Only the new
    // actor's own known, ranked, feasible response goals can be chosen.
    for(const candidate of rankedGoals(state,a)){
     if(!state.actors[a].agency.goals.includes(candidate))continue;
     const option=historicalIntent(state,a,candidate.targetId,scope,true,true);
     if(!option||option!==candidate.intent)continue;
     const trial={actorId:a,targetId:candidate.targetId,intent:option};
     if(planAction(state,trial,principal).reason)continue;
     goal=candidate;targetId=candidate.targetId;intent=option;break;
    }
    if(!goal){rec.sessions.push({reason:'no-feasible-response',phase:step.phase});continue;}
   }else intent=historicalIntent(state,a,targetId,scope,step.phase!==undefined);
   if(!intent)throw Error('invalid historical training target');
   for(let i=0;i<step.attempts;i++){
    const t=state.targets[targetId],duration=t[intent==='rest'?'healthCare':intent==='attempt'?'context':intent.slice(10)].seconds;
    if(!uint(duration)||duration===0||rec.seconds+duration>budgets[a])throw Error('historical training exceeds lifetime');
    const q={requestId:'historical-session-'+sequence+'-'+i,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:a,intent,targetId};
    // Internal calls are not ordinary history entries: their compact results
    // belong to the single atomic registration receipt below.
    const out=resolveAction(state,q,principal,false,undefined,true,undefined,undefined,undefined,true),r=out.result;
    if(r.status!=='committed'){rec.sessions.push({targetId,reason:r.reason});break;}
    if(rec.seconds+r.elapsed>budgets[a])throw Error('historical training exceeds lifetime');
    ageHistoricalPermissions(state,out.state,scope,q,r);state=out.state;rec.seconds+=r.elapsed;
    if(goal&&r.success&&!goal.repeat)state.actors[a].agency.goals.find(g=>g.id===goal.id).done=true;
    rec.sessions.push({targetId,...(step.phase!==undefined?{phase:step.phase}:{}),...(goal?{responseGoal:goal.id}:{}),success:r.success,roll:r.roll,total:r.total,dc:r.dc,seconds:r.elapsed,manaDelta:r.manaDelta,...(r.staminaDelta!==undefined?{staminaDelta:r.staminaDelta}:{}),...(r.soulCultivation?{suDelta:r.soulCultivation.suDelta,essenceDelta:r.soulCultivation.essenceDelta}:{}),...(r.dimensional?{sruDelta:r.dimensional.sruDelta,strainDelta:r.dimensional.strainDelta,...(r.dimensional.proof?{proof:r.dimensional.proof}:{})}:{}),...(r.runicCultivation?{order:r.runicCultivation.order,consumed:r.runicCultivation.consumed??[]}:{}),...(r.runeUse?{runeUse:r.runeUse}:{}),...(r.transmutation?{transmutation:r.transmutation}:{}),...(r.covenant?{covenant:r.covenant}:{}),...(r.mysticism?{mysticism:r.mysticism}:{}),...(r.godhood?{godhood:r.godhood}:{})});
   }
 }
 // Short-lived grants belong to the history, not a free present-day blessing.
 for(const id of scope.actors){if(state.spiritMessages)delete state.spiritMessages[id];if(state.mysticismRequests)delete state.mysticismRequests[id];if(state.mysticismBlessings)delete state.mysticismBlessings[id];const f=state.divineFirmaments?.[id];if(f?.claim&&f.claim.status!=='spent')delete f.claim;}
 return {state,records};
}
// Trusted authoring uses the same revision, journal and persistence boundary.
// Creation is distinct from play. Register only a new person's own
// historical native records; normal enrollment retains generated aptitude
// and inheritance, and normal validators retain the native prerequisites.
// No training rolls, live actions, borrowed permissions or edits to an
// already established person. The registration itself is the provenance.
function applyHistoricalAttainment(s,plans,world,existingActors,genesisPlayer=false){
 if(!record(plans)||!Object.keys(plans).length)throw Error('invalid historical attainment');
 const records={},beforeByActor={},owners={martial:'martial',arcane:'arcane',soul:'souls',runic:'runic',dimensional:'dimensional',transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism',godhood:'divineFirmaments'};
 // These personal initialization fields are durable attainment only.
 // External artifacts, pacts, domains, approvals and active manifestations
 // remain owned by their respective registries and live action laws.
 const allowed={
  martial:['training','proofs','awake','open','vital','assessed','depth','mc01','high','architecture','appliedMastery'],
  arcane:['circle','open','study','spells','stability','assessed','middle','advanced','apex','architecture','attunedEssence'],
  soul:['proofs','open','su','essence','perception','resonance','refinement','coherence','integrity','consciousness','authority','assessed','architecture'],
  runic:['order','study','patterns','assessed','architecture','foundry','historicalOrder'],
  dimensional:['proofs','open','study','anchors','sru','strain','integrity','assessed','architecture','pocket','riftHistory','sanctuary','authority','inner'],
  transmutation:['proofs','open','study','gcu','metabolic','strain','assessed','modifications','integrated','adaptation','adaptationProof','refinement','architectureProof','hereditary','symbioticProof','metamorphicProof','speciesProof','dominionProof','genesisProof','primordialProof'],
  covenant:['proofs','open','study','cru','strain','assessed','perceived','communion','attuned','binding','harmony'],
  mysticism:['proofs','assessed','charge','patron','site','vessel','manifestation','legate','sanctification','miracle','liturgy'],
  godhood:['proofs','open','deu','assessed','claim','domain','anchor','reservoir','authority','manifestation','opposition','jurisdiction','satellite','network','kingdom','personalLaw','continuity','primordial','reciprocity','sovereigntyProof','alignment']
 };
 for(const [id,p] of Object.entries(plans)){
  const actor=s.actors[id],life=s.lifecycles?.[id],f=s.world.facts[p?.fact];
  const newNpc=!existingActors.has(id)&&world.registered.actors.includes(id)&&actor?.controller==='world'&&!!actor.agency;
  const newPlayer=genesisPlayer&&id==='a'&&actor?.controller==='player'&&!actor.agency;
  if(!validId(id)||!(newNpc||newPlayer)||!actor.living||!life||life.death||!record(p)||Object.keys(p).some(k=>!['fact','native','mana','stock','coins'].includes(k))||!f||f.kind!=='fact'||f.discovery!=='narrative'||!actor.knowledge.includes(p.fact)||!s.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id)||p.native!==undefined&&!record(p.native)||!Object.keys(p.native??{}).length&&p.stock===undefined&&p.coins===undefined)throw Error('invalid historical attainment actor');
  const before={...s,actors:{...s.actors,[id]:structuredClone(actor)}};
  for(const [system,input] of Object.entries(p.native??{})){
   let patch=input;
   if(!Object.hasOwn(owners,system)||!s[owners[system]]?.[id])throw Error('historical native enrollment required');
   if(system==='martial'&&Object.hasOwn(input,'realm'))patch=historicalMC01(s,id,input);
   if(system==='arcane'&&Object.hasOwn(input,'learnedSpells'))patch=historicalArcane(s,id,input);
   if(system==='soul'&&Object.hasOwn(input,'stage')){const {law,...state}=historicalSoul(s,id,input);patch=state;}
   if(system==='runic'&&Object.hasOwn(input,'learnedPatterns'))patch=historicalRunic(s,id,input,world,p.fact);
   if(system==='dimensional'&&Object.hasOwn(input,'attainment'))patch=historicalDimensional(s,id,input);
   if(system==='transmutation'&&Object.hasOwn(input,'stage'))patch=historicalGenesis(s,id,input,world);
   if(system==='covenant'&&Object.hasOwn(input,'grade'))patch=historicalCovenant(s,id,input,world);
   if(system==='mysticism'&&Object.hasOwn(input,'consecration'))patch=historicalMysticism(s,id,input,world);
   if(system==='godhood'&&Object.hasOwn(input,'rank'))patch=historicalGodhood(s,id,input,world);
   if(!Object.hasOwn(owners,system)||!record(patch)||!Object.keys(patch).length||Object.keys(patch).some(k=>!allowed[system].includes(k)))throw Error('invalid historical native fields');
   if(system==='transmutation'&&!Object.hasOwn(input,'stage')&&['hereditary','symbioticProof','metamorphicProof','speciesProof','dominionProof','genesisProof','primordialProof'].some(k=>Object.hasOwn(patch,k)))throw Error('historical advanced Genesis requires native authoring');
   if(system==='mysticism'&&!Object.hasOwn(input,'consecration')&&['vessel','manifestation','legate','sanctification','miracle','liturgy'].some(k=>Object.hasOwn(patch,k)))throw Error('historical advanced Mysticism requires native authoring');
   if(system==='runic'&&!Object.hasOwn(input,'learnedPatterns')&&Object.hasOwn(patch,'historicalOrder'))throw Error('historical Runic order requires native authoring');
   if(system==='godhood'&&!Object.hasOwn(input,'rank')&&['claim','domain','anchor','reservoir','authority','manifestation','opposition','jurisdiction','satellite','network','kingdom','personalLaw','continuity','primordial','reciprocity','sovereigntyProof','alignment'].some(k=>Object.hasOwn(patch,k)))throw Error('historical divine recognition requires native authoring');
   const owner=owners[system],current=s[owner]?.[id];
   if(!current)throw Error('historical native enrollment required');
   before[owner]={...s[owner],[id]:structuredClone(current)};
   s[owner][id]={...current,...structuredClone(patch)};
  }
  if(p.mana!==undefined){if(!uint(p.mana)||!s.arcane?.[id]||!Object.hasOwn(p.native,'arcane'))throw Error('invalid historical mana');actor.mana=p.mana;}
  // No opening stock grants to existing actors, no fabricated crafted item.
  if(p.stock!==undefined){
   if(!record(p.stock)||!s.goods?.stocks[id]||Object.keys(s.goods.stocks[id]).length||Object.entries(p.stock).some(([k,v])=>!validId(k)||!Object.hasOwn(s.goods.items,k)||k.startsWith('crafted-')||!uint(v)||v<1))throw Error('invalid historical possessions');
   s.goods.stocks[id]=structuredClone(p.stock);
  }
  if(p.coins!==undefined){
   if(!uint(p.coins)||!Object.hasOwn(s.economy?.balances??{},id)||!newPlayer&&(!world.accounts.includes(id)||s.economy.balances[id]!==0))throw Error('invalid historical personal wealth');
   s.economy.balances[id]=p.coins;
  }
  beforeByActor[id]=before;
  records[id]={fact:p.fact,systems:Object.keys(p.native??{}),...(p.stock?{stock:structuredClone(p.stock)}:{}),...(p.coins!==undefined?{coins:p.coins}:{})};
 }
 for(const p of Object.values(plans)){const x=p.native?.transmutation;if(x?.stage>=11&&(!plans[x.legacy.partner]?.native?.transmutation||!s.transmutation[x.legacy.partner]?.proofs.length))throw Error('historical symbiosis partner requires independently attained Genesis proof');}
 // Check the whole newly authored batch once with the actual native owners.
 // A later actor's own state can be referenced without ordering artefacts.
 validateMartial(s);validateArcane(s);validateSoul(s);validateRunic(s);validateDimensional(s);validateTransmutation(s);validateCovenant(s);validateMysticism(s);validateGodhood(s);
 for(const [id,p] of Object.entries(plans)){
  if(Object.hasOwn(p.native??{},'martial'))initializeHistoricalMartialHealth(s,id);
  growEndurance(beforeByActor[id],s,id);growEmbodiedHealth(beforeByActor[id],s,id);
  // Historical registration describes an already attained new person,
  // rather than a live breakthrough with spent stamina. Preserve any
  // explicitly authored opening deficit; never refill an existing actor.
  if(s.embodiedAscension===true){
   const health=s.actors[id].living.health,base=beforeByActor[id].actors[id].living.health;
   if(Number.isSafeInteger(health.stamina)&&Number.isSafeInteger(health.maxStamina)){
    const deficit=Number.isSafeInteger(base.stamina)?base.maxStamina-base.stamina:0;
    health.stamina=Math.max(0,health.maxStamina-deficit);
   }
  }
 }
 return records;
}
// Internal constructor only, after the reserved slot has received its
// biography and enrollment, before any playable campaign is published.
// This is not a GM action and cannot be invoked through gameplay commands.
export function initializeGenesisHistoricalAttainment(s,plan){
 const a=s.actors.a,fact='fact-player-native-attainment';
 if(!a||a.controller!=='player'||a.agency||!s.backgrounds?.a?.events.some(e=>e.fact===fact)||!a.knowledge.includes(fact)||!record(plan)||Object.keys(plan).some(k=>!['native','mana','stock','coins'].includes(k))||plan.native!==undefined&&(!record(plan.native)||Object.keys(plan.native).length!==1||Object.hasOwn(plan.native,'godhood'))||plan.native===undefined&&(plan.mana!==undefined||plan.stock===undefined&&plan.coins===undefined))throw Error('invalid historical player attainment');
 // Existing third-party artifacts and pacts are not newly authored by
 // character finalization. Their native owners continue to reject them.
 applyHistoricalAttainment(s,{a:{...plan,fact}},{registered:{actors:[],entities:[],runicSites:[],covenantPacts:[]},accounts:[]},new Set(Object.keys(s.actors)),true);
}
// WG-03: the GM authors off-screen development, not synthetic live receipts.
// A narrative registration serves as the elapsed-world-time anchor; no new
// clock, save schema, scheduler, rank ladder or mutable historical events.
function applyNpcDevelopment(before,s,plans,world){
 if(!record(plans)||!Object.keys(plans).length||Object.keys(plans).length>10||s.embodiedAscension!==true)throw Error('invalid NPC development');
 const records={},add=(a,b)=>[...new Set([...a,...b])],numbers=(a,b)=>{const n={...a};for(const [k,v] of Object.entries(b))n[k]=Math.max(n[k]??0,v);return n;};
 const learned=(a,b)=>{const n={...a};for(const [k,v] of Object.entries(b))n[k]={...v,...n[k],practice:Math.max(n[k]?.practice??0,v.practice),proven:!!(n[k]?.proven||v.proven)};return n;};
 const players=Object.entries(before.actors).filter(([,a])=>a.controller!=='world').map(([id])=>id);
 for(const [id,p] of Object.entries(plans)){
  const a=before.actors[id],life=before.lifecycles?.[id],f=s.world.facts[p?.fact];
  if(!validId(id)||a?.controller!=='world'||!a.agency||!['mortal','divine'].includes(a.living?.origin)||a.living.origin==='divine'&&!before.divinities?.[id]||!a.living.health.hp||!life||life.death||a.combatCoordinates||a.combatHold?.until>before.time||players.some(k=>before.actors[k].location===a.location)||partyAgreements(before,id).some(x=>players.includes(x.leader)||players.includes(x.companion))||!record(p)||Object.keys(p).some(k=>!['fact','from','native','career','disposition','manifestations'].includes(k))||!f||f.kind!=='fact'||f.discovery!=='narrative'||!world.registered.facts.includes(p.fact)||!s.world.entities[f.entityId]?.links.some(l=>l.kind==='actor'&&l.id===id))throw Error('invalid off-screen NPC development actor');
  const prior=Object.entries(before.history).filter(([,h])=>h.result.world?.npcDevelopment?.[id]).sort((x,y)=>y[1].result.revision-x[1].result.revision)[0];
  if(p.from===undefined){
   if(['native','career','disposition','manifestations'].some(k=>Object.hasOwn(p,k)))throw Error('NPC development needs elapsed anchor');
   records[id]={fact:p.fact,time:s.time,kind:'anchor'};
   applyReveal(s,{actorId:id,facts:[p.fact]});continue;
  }
  const anchor=prior?.[1].result.world.npcDevelopment[id];
  if(!validId(p.from)||prior?.[0]!==p.from||!anchor||!uint(anchor.time)||anchor.time>=s.time||a.agency.memory.some(m=>m.revision>prior[1].result.revision&&players.includes(m.actorId))||p.native!==undefined&&(!record(p.native)||!Object.keys(p.native).length))throw Error('invalid NPC development interval');
  const allowed=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
  const mergeProgress=(a,b)=>Object.assign([...a],b.map((v,i)=>Math.max(a[i]??0,v)));
  const changes={};
  applyReveal(s,{actorId:id,facts:[p.fact]});
  for(const [system,input] of Object.entries(p.native??{})){
   if(!record(input))throw Error('invalid retrospective native plan');
   if(system==='martial'){
    const m=s.martial?.[id],l=s.martialLaws?.[m?.law];
    // Worldborne adaptation must be to the NPC's actual registered realm;
    // a previously earned adaptation is permanent and cannot be swapped.
    const old=m?mcRealm(m):0,adapted=m?.mc01?.apex?.adaptedRealm;
    if(!m?.mc01||!l?.refinementLaw||!uint(input.realm)||input.realm<old||input.realm>24||Object.keys(input).some(k=>!['realm','meridians','gates','refined','learnedTechniques','adaptedRealm'].includes(k))||(input.learnedTechniques??[]).some(k=>s.martialTechniques?.[k]?.personalBlade&&!m.depth?.techniques[k]?.proven)||input.realm<23&&input.adaptedRealm!==undefined||input.realm>=23&&(adapted?input.adaptedRealm!==undefined&&input.adaptedRealm!==adapted:input.adaptedRealm!==a.location||s.world.entities[a.location]?.kind!=='realm'))throw Error('invalid retrospective Martial development');
    const v=historicalMC01(s,id,{...input,...(adapted?{adaptedRealm:adapted}:{})});
    m.training=numbers(m.training,v.training);m.proofs=add(m.proofs,v.proofs);m.awake=m.awake||v.awake;m.open=add(m.open,v.open);
    m.mc01={...m.mc01,...v.mc01,chambers:add(m.mc01.chambers,v.mc01.chambers),...(v.mc01.apex?{apex:{...m.mc01.apex,...v.mc01.apex}}:{})};
    if(v.depth)m.depth={...m.depth,sea:!!(m.depth?.sea||v.depth.sea),refined:numbers(m.depth?.refined??{},v.depth.refined),techniques:learned(m.depth?.techniques??{},v.depth.techniques)};
    if(mcRealm(m)!==input.realm)throw Error('retrospective Martial attainment mismatch');
    const gain=martialAttainedHealth(s,id)-martialAttainedHealth(before,id),h=s.actors[id].living.health;
    if(gain<0||!uint(h.maxHp+gain))throw Error('invalid retrospective Martial health');
    h.maxHp+=gain;h.hp+=gain;
    changes.martial={before:old,after:mcRealm(m)};
   }else if(system==='arcane'){
    const m=s.arcane?.[id];
    if(!m)throw Error('invalid retrospective Arcane development');
    changes.arcane=developHistoricalArcane(s,id,input);
   }else if(system==='soul'){
    const m=s.souls?.[id];
    if(!m)throw Error('invalid retrospective Soul development');
    changes.soul=developHistoricalSoul(s,id,input);
   }else if(system==='dimensional'){
    const m=s.dimensional?.[id];
    const old=m?.proofs.length,n=input.attainment;
    if(old>=14||old>=1&&n===old&&input.prepareNext===true){changes.dimensional=developEstablishedDimensional(s,id,input);continue;}
    if(!m||!s.dimensionalLaws[m.law]?.refinementLaw||!uint(n)||n<old||n>Math.max(old,14)||!allowed(input,['attainment','pocket','navigation','rift','authority','prepareNext'])||Object.hasOwn(input,'prepareNext')&&input.prepareNext!==true||Object.hasOwn(input,'pocket')!==(old<8&&n>=8)||Object.hasOwn(input,'navigation')!==(old<9&&n>=9)||Object.hasOwn(input,'rift')!==(old<10&&n>=10)||Object.hasOwn(input,'authority')!==(old<n&&n>=11&&old<14))throw Error('invalid retrospective Dimensional development');
    const v=historicalDimensional(s,id,{attainment:n,anchors:m.anchors});
    m.proofs=add(m.proofs,v.proofs);m.open=add(m.open,v.open);m.study=numbers(m.study,v.study);
    if(input.pocket!==undefined){
     if(!allowed(input.pocket,['id','anchor'])||!validId(input.pocket.id)||!validId(input.pocket.anchor))throw Error('invalid retrospective pocket plan');
     historicalPocket(s,id,m,input.pocket.id,input.pocket.anchor);
    }
    if(input.navigation!==undefined)historicalNavigation(s,id,m,input.navigation);
    if(input.rift!==undefined){
     if(!before.dimensionalRifts?.[input.rift?.id])throw Error('retrospective rift must already exist');
     historicalRift(s,id,m,input.rift,anchor.time);
    }
    if(input.authority!==undefined)historicalSpatialAuthority(s,id,m,old,n,input.authority);
    if(input.prepareNext)developEstablishedDimensional(s,id,{attainment:n,prepareNext:true});
    changes.dimensional={before:old,after:m.proofs.length};
   }else if(system==='runic'){
    const m=s.runic?.[id],l=s.runicLaws?.[m?.law];
    if(!l?.refinementLaw||!allowed(input,['order','learnedPatterns','learnedGlyphs'])||!uint(input.order)||input.order<m.order||input.order>l.maxOrder||!Array.isArray(input.learnedPatterns)||input.learnedPatterns.some(k=>s.runicPatterns?.[k]?.personal&&s.runicPatterns[k].personal!==id))throw Error('invalid retrospective Runic development');
    const old=m.order,v=historicalRunic(s,id,input,world,p.fact);
    m.order=v.order;m.study=numbers(m.study,v.study);m.patterns=numbers(m.patterns,v.patterns);
    // Attainment is historical authorship, not a fabricated current artifact.
    // Any newly raised order is supported by the same historical-order owner.
    if(m.order>old)m.historicalOrder=v.historicalOrder;
    changes.runic={before:old,after:m.order};
   }else if(system==='transmutation'){
    const m=s.transmutation?.[id],l=s.transmutationLaws?.[m?.law];
    if(m?.proofs.length>=10){changes.transmutation=developEstablishedGenesis(s,id,input);continue;}
    if(!l?.refinementLaw||!allowed(input,['stage','organ','modifications','integrated','adaptationProof','refinement'])||!uint(input.stage)||input.stage<m.proofs.length||input.stage>10||m.proofs.length>=10)throw Error('invalid retrospective Genesis development');
    const old=m.proofs.length,v=historicalGenesis(s,id,{...input,...(m.modifications?{modifications:add(m.modifications,input.modifications??[])}:{}),...(m.integrated?{integrated:add(m.integrated,input.integrated??[])}:{}),...(m.adaptationProof?{adaptationProof:m.adaptationProof}:{}),...(m.refinement?{refinement:m.refinement}:{}),...(input.stage===10?{legacy:{fact:p.fact}}:{})},world);
    // The personal hereditary breakthrough uses the existing native
    // constructor and its acquired constitution. No partner or site proof.
    m.proofs=add(m.proofs,v.proofs);m.open=add(m.open,v.open);m.study=numbers(m.study,v.study);
    for(const k of ['modifications','integrated'])if(v[k])m[k]=add(m[k]??[],v[k]);
    for(const k of ['adaptationProof','refinement','hereditary'])if(v[k]!==undefined)m[k]=v[k];
    changes.transmutation={before:old,after:m.proofs.length};
   }else if(system==='covenant'){
    const m=s.covenant?.[id],l=s.covenantLaws?.[m?.law],old=m?.proofs.length;
    if(m&&(input.grade===old||old===4&&input.grade===5||old===9&&input.grade===10)){changes.covenant=prepareHistoricalCovenant(s,id,input,anchor.time);continue;}
    // Personal attunement may follow an already established communion.
    // Never create a spirit's assent, a paid pact or a live permission.
    if(!l?.refinementLaw||!allowed(input,['grade','spirit'])||!uint(input.grade)||input.grade<old||input.grade>3||old<2&&input.grade>=2||m.perceived&&input.spirit!==undefined&&input.spirit!==m.perceived)throw Error('invalid retrospective Covenant development');
    const v=historicalCovenant(s,id,{grade:input.grade,spirit:input.spirit??m.perceived,...(m.communion?{communionFact:m.communion.fact}:{})},world);
    m.proofs=add(m.proofs,v.proofs);m.open=add(m.open,v.open);m.study=numbers(m.study,v.study);
    for(const k of ['perceived','communion','attuned'])if(v[k]!==undefined)m[k]=v[k];
    changes.covenant={before:old,after:m.proofs.length};
   }else if(system==='mysticism'){
    changes.mysticism=developHistoricalMysticism(s,id,input);
   }else if(system==='godhood'){
    const m=s.divineFirmaments?.[id],l=s.divineFirmamentLaws?.[m?.law],old=m?.proofs.length;
    if(old>=3){changes.godhood=developEstablishedGodhood(s,id,input);continue;}
    // Formation of one's own firmament is distinct from another deity's
    // recognition of jurisdiction. No source is drawn or domain seized.
    if(!s.divinities?.[id]||!l?.refinementLaw||!allowed(input,['rank','prepareAlignment'])||!uint(input.rank)||input.rank<old||input.rank>Math.max(old,2)||input.prepareAlignment!==undefined&&input.prepareAlignment!==true)throw Error('invalid retrospective Godhood development');
    if(input.rank>old){const v=historicalGodhood(s,id,{rank:input.rank},world);m.proofs=add(m.proofs,v.proofs);m.open=add(m.open,v.open);if(v.alignment)m.alignment=mergeProgress(m.alignment??[],v.alignment);}
    if(input.prepareAlignment){const required=l.alignmentRequirements?.[m.proofs.length];if(!required)throw Error('no next firmament alignment');(m.alignment??=[])[m.proofs.length]=required;}
    changes.godhood={before:old,after:m.proofs.length};
   }else throw Error('retrospective native owner not supported');
  }
  const manifestations=[];
  if(p.manifestations!==undefined){
   if(!Array.isArray(p.manifestations)||!p.manifestations.length||p.manifestations.length>4)throw Error('invalid retrospective manifestations');
   for(const entry of p.manifestations){
    if(record(entry)&&entry.system==='godhood'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','design','foundation'])||!record(entry.design)||Object.hasOwn(entry,'foundation')!==(entry.stage==='Evolved')||entry.stage==='Evolved'&&!validId(entry.foundation))throw Error('invalid retrospective divine edict');
     const edict=developHistoricalEdict(s,id,entry.stage==='Developed'?'design':'application',entry.design,entry.foundation);
     manifestations.push({id:edict,system:'godhood',stage:entry.stage,...(entry.foundation?{application:entry.design.id}:{})});
     continue;
    }
    if(record(entry)&&entry.system==='transmutation'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','design'])||!record(entry.design)||Object.hasOwn(entry.design,'evolves')!==(entry.stage==='Evolved'))throw Error('invalid retrospective Genesis manifestation');
     const form=developHistoricalGenesisForm(s,id,entry.design);
     manifestations.push({id:form,system:'transmutation',stage:entry.stage});
     continue;
    }
    if(record(entry)&&entry.system==='soul'&&entry.kind==='chorus'){
     if(!allowed(entry,['system','stage','kind','design'])||!['Developed','Evolved'].includes(entry.stage)||!record(entry.design))throw Error('invalid retrospective Soul chorus');
     const chorus=developHistoricalChorus(s,id,entry.design,entry.stage==='Evolved');
     manifestations.push({id:chorus,system:'soul',stage:entry.stage,kind:entry.kind,...(entry.stage==='Evolved'?{application:entry.design.application.id}:{})});
     continue;
    }
    if(record(entry)&&entry.system==='soul'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','method','design'])||!validId(entry.method)||!record(entry.design)||Object.hasOwn(entry.design,'mode')!==(entry.stage==='Evolved')||entry.stage==='Evolved'&&entry.design.mode!=='embodied')throw Error('invalid retrospective Soul vessel');
     const method=developHistoricalSoulVessel(s,id,entry.method,entry.design);
     manifestations.push({id:method,system:'soul',stage:entry.stage});
     continue;
    }
    if(record(entry)&&entry.system==='dimensional'&&entry.kind==='spatial-mark'){
     if(!allowed(entry,['system','stage','kind','design','foundation'])||!['Developed','Evolved'].includes(entry.stage)||!record(entry.design)||Object.hasOwn(entry,'foundation')!==(entry.stage==='Evolved')||entry.stage==='Evolved'&&!validId(entry.foundation))throw Error('invalid retrospective spatial mark');
     const mark=developHistoricalSpatialMark(s,id,entry.design,entry.foundation);
     manifestations.push({id:mark,system:'dimensional',stage:entry.stage,kind:entry.kind,...(entry.foundation?{application:entry.design.id}:{})});
     continue;
    }
    if(record(entry)&&entry.system==='dimensional'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','design'])||!record(entry.design)||entry.design.mode!==(entry.stage==='Evolved'?'interior':'mobile'))throw Error('invalid retrospective pocket manifestation');
     developHistoricalPocketForm(s,id,entry.design);
     manifestations.push({id:s.dimensional[id].pocket,system:'dimensional',stage:entry.stage,method:entry.design.method});
     continue;
    }
    if(record(entry)&&entry.system==='arcane'&&['Developed','Evolved'].includes(entry.stage)){
     if(!allowed(entry,['system','stage','spell','kind','expression'])||!validId(entry.spell)||entry.stage==='Developed'&&!['develop-application','inscribe-world-layer'].includes(entry.kind)||entry.stage==='Evolved'&&!['evolve-world-horizon','evolve-release','evolve-domain'].includes(entry.kind))throw Error('invalid retrospective Arcane expression');
     developHistoricalArcaneExpression(s,id,entry.spell,entry.kind,entry.expression);
     manifestations.push({id:entry.spell,system:'arcane',stage:entry.stage,kind:entry.kind,expression:structuredClone(entry.expression)});
     continue;
    }
    if(record(entry)&&entry.system==='arcane'&&entry.stage==='Mature'){
     if(!allowed(entry,['system','stage','spell','expression'])||!validId(entry.spell))throw Error('invalid retrospective Arcane maturation');
     matureHistoricalArcane(s,id,entry.spell,entry.expression);
     manifestations.push({id:entry.spell,system:'arcane',stage:entry.stage,expression:structuredClone(entry.expression)});
     continue;
    }
    if(record(entry)&&entry.system!==undefined&&entry.system!=='martial'){
     if(!allowed(entry,['system','design','stage'])||!record(entry.design))throw Error('invalid retrospective personal design');
     const system=entry.system,design=entry.design;
     // An intellectual foundation is not an activated manifestation. The
     // existing designers own grammar, witnessed source applications and
     // required permissions; only Arcane spell and Runic pattern mastery
     // can be established as personal attainment without a live proof.
     const designers={arcane:originalFormulaPlan,runic:originalRunicPlan,soul:originalSoulMethodPlan,dimensional:originalSpatialMethodPlan,transmutation:originalGenesisMethodPlan,covenant:originalCovenantMethodPlan,mysticism:originalMysticMethodPlan,godhood:originalDivineMethodPlan};
     if(!Object.hasOwn(designers,system)||!['Foundation','Mastered'].includes(entry.stage)||entry.stage==='Mastered'&&!['arcane','runic'].includes(system)||['soul','dimensional','transmutation','runic'].includes(system)&&design.personal!==true)throw Error('invalid retrospective personal design stage');
     const plan=designers[system](s,id,design);
     if(!plan)throw Error('invalid retrospective native design');
     Object.assign(s,plan.state);
     if(entry.stage==='Mastered'&&system==='arcane'){
      const m=s.arcane[id],v=historicalArcane(s,id,{circle:m.circle,learnedSpells:[plan.id]});
      m.study=numbers(m.study,v.study);m.spells=learned(m.spells,v.spells);
     }else if(entry.stage==='Mastered'&&system==='runic'){
      const m=s.runic[id],v=historicalRunic(s,id,{order:m.order,learnedPatterns:[plan.id]},world,p.fact);
      m.study=numbers(m.study,v.study);m.patterns=numbers(m.patterns,v.patterns);
     }
     manifestations.push({id:plan.id,system,stage:entry.stage});
     continue;
    }
    if(!allowed(entry,['system','design','technique','stage'])||!['Foundation','Emerging','Stabilised','Developed','Mature'].includes(entry.stage)||!!entry.design===!!entry.technique)throw Error('invalid retrospective manifestation plan');
    let k=entry.technique;
    if(entry.design){
     // Use the actual original-technique designer and native registry.
     // No conceptual combination or evolved form without its real witness.
     const advanced=['concept','fusion','application'].includes(entry.design.manifestation)||!!entry.design.bodyForm?.evolves;
     if(!['blade','body','concept','fusion','application'].includes(entry.design.manifestation)||advanced&&entry.stage!=='Foundation')throw Error('unsupported retrospective manifestation form');
     const plan=originalTechniquePlan(s,id,entry.design);
     if(!plan)throw Error('invalid retrospective manifestation design');
     Object.assign(s,plan.state);k=plan.id;
    }
    const m=s.martial?.[id],l=s.martialLaws?.[m?.law],method=s.martialTechniques?.[k];
    if(!m?.awake||!l?.refinementLaw||method?.personalBlade!==id||!s.actors[id].knowledge.includes(method.knowledge)||bladeExpressions(m).some(b=>bladeOccupied(s,id,b)))throw Error('invalid retrospective personal manifestation');
    if(entry.stage==='Foundation'){
     // Native designers already require actual mature-parent witnesses for
     // advanced expressions. Author their design, not the new live proof.
     if(m.depth?.techniques[k]?.proven)throw Error('cannot regress a proven manifestation');
     manifestations.push({id:k,stage:entry.stage});continue;
    }
    if(method.bladeConcept||method.bodyForm?.evolves)throw Error('advanced manifestation requires native proof');
    const v=m.depth.techniques[k]??={practice:method.benchmark,proven:true};
    v.practice=method.benchmark;v.proven=true;
    const requested=['Emerging','Stabilised','Developed','Mature'].indexOf(entry.stage),existing=v.bladeDevelopment==='mature'?3:v.bladeDevelopment==='developed'?2:v.bladeRefined?1:0;
    if(requested<existing||requested>=1&&!Object.entries(m.depth.refined).some(([key,n])=>n===l.depth.refinement[key])||requested>=2&&!m.mc01.embodiment?.includes('external')||requested>=3&&!m.mc01.embodiment?.includes('intent'))throw Error('invalid retrospective manifestation maturity');
    if(requested>=1)v.bladeRefined=true;
    if(requested>=2)v.bladeDevelopment=requested===3?'mature':'developed';
    manifestations.push({id:k,stage:entry.stage});
   }
  }
  const careers=extendNpcBackground(s,id,p.fact,p.career);
  const disposition=p.disposition===undefined?[]:developNpcDisposition(s,id,p.disposition);
  // Do not refill mana, Vital Force, soul units, spatial reserves, stamina
  // or other finite pools. The ordinary health owner preserves wounds.
  growEndurance(before,s,id);growEmbodiedHealth(before,s,id);
  records[id]={fact:p.fact,from:p.from,time:s.time,seconds:s.time-anchor.time,kind:'authored',systems:changes,...(manifestations.length?{manifestations}:{}),...(Object.keys(careers).length?{careers}:{}),...(disposition.length?{disposition}:{})};
 }
 return records;
}

function resolveGM(s,q,principal,reject,unpublished=false){
 const reflection=q.intent==='persona-reflect';
 if(reflection?(!authorized(s,principal,q.actorId)||s.actors[q.actorId].agency):!gmAuthorized(s,principal))return reject('unauthorized');
 if(Object.keys(q).some(k=>!['requestId','campaignId','expectedRevision','rulesVersion','intent','inputs',...(reflection?['actorId']:[])].includes(k))||!uint(q.expectedRevision)||!record(q.inputs))return reject('request');
 if(q.campaignId!==s.campaignId||q.rulesVersion!==s.rulesVersion)return reject('scope');
 let fingerprint;try{fingerprint=hash([principal,reflection?q.actorId:'gm',q.campaignId,q.expectedRevision,q.intent,q.rulesVersion,q.inputs]);}catch{return reject('request');}
 const old=Object.hasOwn(s.history,q.requestId)?s.history[q.requestId]:null;
 if(old)return old.fingerprint===fingerprint?{state:s,result:old.result}:reject('conflict');
 if(q.expectedRevision!==s.revision)return reject('revision');
 if(reflection&&deceased(s,q.actorId))return reject('deceased');
 if(s.revision===Number.MAX_SAFE_INTEGER)return reject('overflow');
 // Refuse superseded definitions before applying registration or historical
 // training. A current world never temporarily executes an obsolete law.
 if(q.intent==='gm-register'&&currentRulesReason(s)===null&&retiredNativeLaw(q.inputs))return reject('legacy-native-law');
 try{
  let n=unpublished?s:structuredClone(s);n.revision++;
  let world;
  if(q.intent==='gm-populate'){const p=populationInputs(n,q.inputs);world=applyRegistration(n,p.batch);Object.assign(n.populationOrigins??={},p.records);world.population=Object.keys(p.records);for(const [child,origin] of Object.entries(p.records))if(origin.plan){const k=n.kinship[child];for(const parent of k.parents)if(!n.actors[parent].knowledge.includes(k.fact))n.actors[parent].knowledge.push(k.fact);}}
  else if(q.intent==='gm-expand')world=expandSettlement(n,q.inputs,applyRegistration);
  else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'npcDevelopment')){
   const {npcDevelopment,...inputs}=q.inputs;
   if(unpublished||Object.keys(inputs).some(k=>!['facts','entities'].includes(k)))throw Error('invalid NPC development registration');
   world=applyRegistration(n,inputs);world.npcDevelopment=applyNpcDevelopment(s,n,npcDevelopment,world);
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'historicalTraining')){
   const {historicalTraining,...inputs}=q.inputs,existingActors=new Set(Object.keys(s.actors));world=applyRegistration(n,inputs);validate(n);
   const trained=applyHistoricalTraining(existingActors,n,historicalTraining,world,principal);n=trained.state;world.historicalTraining=trained.records;
  }else if(q.intent==='gm-register'&&Object.hasOwn(q.inputs,'historicalAttainment')){
   const {historicalAttainment,...inputs}=q.inputs,existingActors=new Set(Object.keys(s.actors));
   world=applyRegistration(n,inputs);world.historicalAttainment=applyHistoricalAttainment(n,historicalAttainment,world,existingActors);
  }else world=reflection?reflect(n,q.actorId,q.inputs):q.intent==='gm-register'?applyRegistration(n,q.inputs):applyReveal(n,q.inputs);
  const result={status:'committed',revision:n.revision,elapsed:0,world};
  n.history[q.requestId]={fingerprint,result};if(!unpublished)validate(n);return {state:n,result};
 }catch(e){if(unpublished)throw e;return {state:s,result:{status:'rejected',reason:'world-definition',detail:e.message}};}
}
// Internal fresh-world authoring only: the constructor exclusively owns this
// unpublished state and discards it on any error. Preserve ordinary request
// checks, registration laws and receipt identities; validate before actual
// actions and once at publication. Never expose this path through a gateway.
export function resolveGenesisDefinition(s,q,principal){
 if(!record(q)||!validId(q.requestId)||!['gm-register','gm-reveal'].includes(q.intent)||!gmAuthorized(s,principal))throw Error('invalid genesis definition');
 const out=resolveGM(s,q,principal,reason=>{throw Error('genesis definition: '+reason);},true);
 if(out.result.status!=='committed')throw Error('genesis definition rejected');
 return out;
}
export function worldView(s,principal,actorId){validate(s);return registryView(s,principal,actorId);}
// A pure feasibility planner shared by player actions and independent NPC selection.
function planAction(s,q,principal,remaining){
 const fail=reason=>({reason});
 const waiting=q.intent==='wait',waitSeconds=waiting?waitDuration(q):null,longPeriod=waiting&&waitSeconds>3600;
 const challengeIntent=['demonstrate','awaken'].includes(q.intent),careIntent=['rest','treat'].includes(q.intent),socialIntent=['interact','request-care'].includes(q.intent),moveIntent=q.intent==='move',professionIntent=['work','qualify','apprentice'].includes(q.intent),contextIntent=q.intent==='attempt',goodsIntent=['craft','buy','sell','gather','appraise','equip','unequip','repair','commission','cancel-commission','certify','read'].includes(q.intent),organisationIntent=organisationIntents.includes(q.intent),politicsIntent=politicalIntents().includes(q.intent),estateIntent=estateIntents.includes(q.intent),ascensionIntent=divineIntents.includes(q.intent),martialAction=q.intent===martialIntent,soulAction=q.intent===soulIntent,arcaneAction=q.intent===arcaneIntent,runicAction=q.intent===runicIntent,dimensionalAction=q.intent===dimensionalIntent,transmutationAction=q.intent===transmutationIntent,covenantAction=q.intent===covenantIntent,mysticismAction=q.intent===mysticismIntent,godhoodAction=q.intent===godhoodIntent,patronageAction=q.intent===patronageIntent;
 if(!Object.hasOwn(s.actors,q.actorId)||(!waiting&&!Object.hasOwn(s.targets,q.targetId))||(!waiting&&!Object.hasOwn(actions,q.intent)&&!challengeIntent&&!careIntent&&!socialIntent&&!moveIntent&&!professionIntent&&!contextIntent&&!goodsIntent&&!organisationIntent&&!politicsIntent&&!estateIntent&&!ascensionIntent&&!martialAction&&!soulAction&&!arcaneAction&&!runicAction&&!dimensionalAction&&!transmutationAction&&!covenantAction&&!mysticismAction&&!godhoodAction&&!patronageAction)) return fail('unsupported');
 const a=s.actors[q.actorId],t=waiting?{location:a.location,progress:0}:s.targets[q.targetId];
 // Composed manifestation receipts cannot be adopted by other actors,
 // repeated without their design, or reused from another location.
 if(q.targetId.startsWith('arcane-expression-')&&(!arcaneAction||!validArcaneExpression(q.inputs?.arcaneExpression)||q.targetId!=='arcane-expression-'+hash([q.actorId,{...t,progress:0}]).slice(0,32)||q.inputs.arcaneExpression.kind!==t.arcane.kind||q.inputs.arcaneExpression.subject!==t.arcane.subject||!arcaneExpressionFields(q.inputs.arcaneExpression)||hash(arcaneExpressionFields(q.inputs.arcaneExpression))!==hash(Object.fromEntries(Object.entries(t.arcane).filter(([k])=>!['law','kind','subject','seconds','dc'].includes(k))))))return fail('manifestation-design-capability');
 // A tethered spirit may converse and make its own spiritual decisions,
 // but cannot walk off with the host or perform ordinary bodily work.
 const artifactBinding=s.spirits?.[q.actorId]?.artifact;
 if(artifactBinding&&(!artifactSpiritActive(s,q.actorId)||!['interact','cultivate-covenant'].includes(q.intent)&&!(artifactBinding.mobile===true&&(q.intent==='move'||q.intent==='cultivate-runic'&&t.runic?.kind==='charge-core'&&t.runic.subject===artifactBinding.site))&&!(q.intent==='attempt'&&(t.runicUse?.construct===true&&t.runicUse.site===artifactBinding.site&&!s.runicSites[artifactBinding.site].portable||portableSpiritUse(s,q.actorId,t)))))return fail('artifact-spirit-bound');
 if(t.combat?.opponent&&!artifactSpiritActive(s,t.combat.opponent))return fail('artifact-spirit-bound');
 // Personal practice and restricted local instruction remain independent.
 // Each selected target is checked against its own native and access laws.
 // No registered target, progression, recovery or knowledge reward is
 // created by waiting. Never let a wait identifier shadow a real target.
 if(waiting&&(!waitSeconds||Object.hasOwn(s.targets,q.targetId)||a.agency||!a.living?.health.hp))return fail('invalid-wait');
 if(waiting&&activeRecovery(s,q.actorId))return fail('combat-recovery');
 if(longPeriod&&s.time>Number.MAX_SAFE_INTEGER-waitSeconds)return fail('overflow');
 const period=longPeriod?quietPeriod(s,q.actorId,waitSeconds):null;if(period?.reason)return fail(period.reason);
 if(q.inputs?.mount&&contextIntent&&t.combat?.kind!=='reposition')return fail('mount-combat-route');
 const lostSite=s.runicSites?.[t.runic?.subject??t.runicUse?.site??t.utilityAccess?.site],genesisSite=s.genesisSites?.[t.transmutation?.subject];
 if(annihilatedLocation(s,t.location)&&(t.profession||t.warfare||t.organisation?.kind==='found'||t.goods&&!['equip','unequip','read','appraise'].includes(t.goods.kind)||lostSite&&!lostSite.portable||genesisSite))return fail('world-annihilated');
 const hold=activeControl(s,q.actorId);
 // Both participants are physically occupied. A held person retains
 // speech, ordinary recovery and explicit escape; no movement or equipping
 // via another action owner while contact persists.
 if(hold&&!socialIntent&&q.intent!=='rest'&&!(contextIntent&&(['control','recover'].includes(t.combat?.kind)||s.justiceActions?.[q.targetId]?.kind==='admit-custody')))return fail('combat-held');
 // The original full preparation was already feasible. Timed native
 // manifestations must cover the remaining interval, not a second full
 // preparation starting after the opponent's completed action.
 const nativeTarget=remaining===undefined?t:{...t,context:{...t.context,seconds:remaining}};
 if(!populationAdult(s,q.actorId))return fail('population-minor');
 const instinct=prepareInstinct(s,q,t);if(instinct?.reason)return fail(instinct.reason);
 const territory=prepareCreatureTerritory(s,q,t);if(territory?.reason)return fail(territory.reason);
 const evolution=prepareEvolution(s,q,t);if(evolution?.reason)return fail(evolution.reason);
 const justice=prepareJustice(s,q);if(justice?.reason)return fail(justice.reason);
 const event=prepareEvent(s,q);if(event?.reason)return fail(event.reason);
 if(s.reincarnations?.[q.actorId])return fail('reincarnated');
 const remoteSoul=remoteSoulAction(s,q,t),disembodied=disembodiedAction(s,q,t)||cycleRenewalAllowed(s,q,t)||expressionRetainedAction(s,q,t)||disembodiedCovenantAction(s,q,t)||seaSoulAction(s,q,t);
 if(a.location!==targetLocation(s,t)&&!portableFieldAction(t)&&!remoteSoul&&!remoteArcaneAction(s,q,t)) return fail('access');
 if(deceased(s,q.actorId)&&!ascensionIntent&&!disembodied)return fail('deceased');
 if(a.living?.health.hp===0&&!(ascensionIntent&&deceased(s,q.actorId))&&!disembodied)return fail('incapacitated');
 if(!!t.ascension!==ascensionIntent)return fail('unsupported');
 const ascension=ascensionIntent?prepareAscension(s,q,t):null;if(ascension?.reason)return fail(ascension.reason);
 if(!!t.estate!==estateIntent)return fail('unsupported');
 const estate=estateIntent?prepareEstate(s,q,t):null;if(estate?.reason)return fail(estate.reason);
 if([t.physical?.onSuccess,t.physical?.onFailure].some(e=>e?.fatal)&&!Object.hasOwn(s.lifecycles??{},q.actorId))return fail('lifecycle-required');
 if(!!t.martial!==martialAction)return fail('unsupported');
 if(!!t.soul!==soulAction)return fail('unsupported');
 if(!!t.arcane!==arcaneAction)return fail('unsupported');
 if(!!t.runic!==runicAction||!!t.dimensional!==dimensionalAction)return fail('unsupported');
 if(!!t.patronage!==patronageAction)return fail('unsupported');
 const patronage=patronageAction?preparePatronage(s,q,t):null;if(patronage?.reason)return fail(patronage.reason);
 if(!!t.godhood!==godhoodAction)return fail('unsupported');
 let godhood=prepareGodhood(s,q,nativeTarget);if(godhood?.reason)return fail(godhood.reason);
 if(!!t.mysticism!==mysticismAction)return fail('unsupported');
 let mysticism=prepareMysticism(s,q,nativeTarget);if(mysticism?.reason)return fail(mysticism.reason);
 if(!!t.covenant!==covenantAction)return fail('unsupported');
 let covenant=prepareCovenant(s,q,nativeTarget);if(covenant?.reason)return fail(covenant.reason);
 if(!!t.transmutation!==transmutationAction)return fail('unsupported');
 let transmutation=prepareTransmutation(s,q,nativeTarget);if(transmutation?.reason)return fail(transmutation.reason);
 let dimensional=prepareDimensional(s,q,nativeTarget);if(dimensional?.reason)return fail(dimensional.reason);
 const runic=runicAction?prepareRunic(s,q,t):null;if(runic?.reason)return fail(runic.reason);
 const cooperativeCalibration=runic&&t.runic.kind==='calibrate-artifact'&&Object.hasOwn(t.runic,'pact');
 if(cooperativeCalibration){const work=covenantCalibrationTarget(s,t);if(!work||work.context.actorId!==q.actorId||work.context.uses!==1)return fail('covenant-capability');covenant=prepareCovenant(s,q,work);if(!covenant||covenant.reason)return fail(covenant?.reason??'covenant-capability');}
 let runicUse=prepareRunicUse(s,q,t);if(runicUse?.reason)return fail(runicUse.reason);
 const arcane=arcaneAction?prepareArcane(s,q,t):null;if(arcane?.reason)return fail(arcane.reason);
 let arcaneUse=prepareArcaneUse(s,q,nativeTarget);if(arcaneUse?.reason)return fail(arcaneUse.reason);
 const arcaneExperiment=prepareArcaneExperiment(s,q,t);if(arcaneExperiment?.reason)return fail(arcaneExperiment.reason);
 const runicTrial=prepareRunicTrial(s,q,t);if(runicTrial?.reason)return fail(runicTrial.reason);
 const soul=soulAction?prepareSoul(s,q,t):null;if(soul?.reason)return fail(soul.reason);
 let soulAccess=prepareSoulAccess(s,q,nativeTarget);if(soulAccess?.reason)return fail(soulAccess.reason);
 const martial=martialAction?prepareMartial(s,q,t):null;if(martial?.reason)return fail(martial.reason);
 let technique=prepareTechniqueUse(s,q,nativeTarget)??prepareHighUse(s,q,nativeTarget)??prepareSupremeUse(s,q,nativeTarget);if(technique?.reason)return fail(technique.reason);
 const soulInsight=prepareAppliedSoulInsight(s,q,t);if(soulInsight?.reason)return fail(soulInsight.reason);
 const martialTrial=prepareMartialTrial(s,q,t);if(martialTrial?.reason)return fail(martialTrial.reason);
 const martialFeat=prepareMartialConditioning(s,q,t);if(martialFeat?.reason)return fail(martialFeat.reason);
 const martialAccess=prepareMartialAccess(s,t,q.actorId);if(martialAccess?.reason)return fail(martialAccess.reason);
 const kinship=prepareKinship(s,t,q.actorId);if(kinship?.reason)return fail(kinship.reason);
 const access=prepareTreatyAccess(s,t,q.actorId);if(access?.reason)return fail(access.reason);
 if(!!t.political!==politicsIntent)return fail('unsupported');
 const politics=politicsIntent?preparePolitics(s,a,t,q):null;if(politics?.reason)return fail(politics.reason);
 const affiliation=prepareAffiliation(s,t,q.actorId);if(affiliation?.reason)return fail(affiliation.reason);
 const trainingMentorship=prepareNativeMentorship(s,q,t,{martial,soul,arcane,runic,dimensional,transmutation,covenant,mysticism,godhood});if(trainingMentorship?.reason)return fail(trainingMentorship.reason);
 if(trainingMentorship&&(activeControl(s,trainingMentorship.mentor)||activeRecovery(s,trainingMentorship.mentor)))return fail('mentorship-unavailable');
 const cultivationAid=prepareCultivationAid(s,q,t,{martial,soul,arcane,runic,dimensional,transmutation,covenant,mysticism,godhood});if(cultivationAid?.reason)return fail(cultivationAid.reason);
 if(!!t.organisation!==organisationIntent)return fail('unsupported');
 const organisation=organisationIntent?prepareOrganisation(s,a,t,q):null;if(organisation?.reason)return fail(organisation.reason);
 if(!!t.goods!==goodsIntent)return fail('unsupported');
 const goods=goodsIntent?prepareGoods(s,a,t,q):null;
 if(goods?.reason)return fail(goods.reason);
 const creationArcane=goods?.creation?prepareCreationArcane(s,q,t,goods.creation,prepareArcaneUse):null;if(creationArcane?.reason)return fail(creationArcane.reason);if(creationArcane)arcaneUse=creationArcane;
 const creationRunic=goods?.creation?prepareCreationRunic(s,q,t,goods.creation,prepareRunicUse):null;if(creationRunic?.reason)return fail(creationRunic.reason);if(creationRunic)runicUse=creationRunic;
 const precision=goods?.creation?prepareCreationPrecision(s,q,t,goods.creation,{prepareSoulAccess,prepareDimensional,prepareTransmutation,prepareTechniqueUse,prepareMysticism,prepareGodhood,prepareCovenant}):null;if(precision?.reason)return fail(precision.reason);if(precision?.covenant)covenant=precision.covenant;if(precision?.mysticism)mysticism=precision.mysticism;if(precision?.godhood)godhood=precision.godhood;if(precision?.soulAccess)soulAccess=precision.soulAccess;if(precision?.dimensional)dimensional=precision.dimensional;if(precision?.transmutation)transmutation=precision.transmutation;if(precision?.technique){if(technique)return fail('creation-native-capability');technique=precision.technique;}
 if(!!t.context!==contextIntent)return fail('unsupported');
 const context=contextIntent?prepareContext(a,t,q,s):null;
 if(context?.reason)return fail(context.reason);
 const warfare=prepareWarfare(s,q,t);if(warfare?.reason)return fail(warfare.reason);
 if(!!t.profession!==professionIntent)return fail('unsupported');
 const profession=professionIntent?prepareProfession(s,a,t,q):null;
 if(profession?.reason)return fail(profession.reason);
 if(t.travel&&!moveIntent||moveIntent&&!t.travel)return fail('unsupported');
 if(t.opportunity&&(!opportunityAvailable(s,a,t)||!opportunityIntent(t,q.intent)))return fail('opportunity-unavailable');
 const gateTravel=moveIntent?prepareGateTravel(s,q.actorId,t):null;if(gateTravel?.reason)return fail(gateTravel.reason);
 let travel=moveIntent?prepareManifestedTravel(a,t,s):warfare?.travel??covenant?.travel??dimensional?.travel??runic?.travel??null;
 if(moveIntent&&travel?.reason==='route-obstructed')travel=prepareCovenantPassage(s,q.actorId,q.targetId,t)??travel;
 if(travel?.reason)return fail(travel.reason);
 if(moveIntent&&!custodyRouteAllowed(s,q.actorId,q.targetId))return fail('judicial-custody');
 const mount=moveIntent?prepareMountedTravel(s,q):null;if(mount?.reason)return fail(mount.reason);
 if(mount&&(travel.covenantPassage||travel.sacredTraversal||travel.journey))return fail('mount-route');
 if(mount){if(!spatialTravelAllowed(s,mount.beast,a.location,travel.to))return fail('mount-route');travel={...travel,action:{...travel.action,seconds:mount.seconds},mount};}
 if(travel&&annihilatedLocation(s,travel.to))return fail('world-annihilated');
 if(travel&&a.wildlife&&!scopeContains(s,a.wildlife.region,travel.to)){
  if(!moveIntent)return fail('wildlife-region');
  const relocation=prepareBondedRelocation(s,q,t);if(!relocation||relocation.reason)return fail(relocation?.reason??'wildlife-region');
  travel={...travel,relocation};
 }
 const screen=moveIntent?withdrawalSupport(s,q.actorId,q.targetId,travel.action.seconds):null;
 const interception=moveIntent&&!screen?interceptionSupport(s,q.actorId,q.targetId,travel.action.seconds):null;
 if(travel?.mount&&(screen||interception))return fail('mount-contested');
 if(interception){if(travel.action.seconds>Number.MAX_SAFE_INTEGER-interception.delay)return fail('overflow');travel={...travel,action:{...travel.action,seconds:travel.action.seconds+interception.delay}};}
 if(travel?.covenantPassage&&(screen||interception||travel.relocation||mobileArtifact(s,q.actorId)))return fail('covenant-passage-contested');
 if(travel?.sacredTraversal&&(screen||interception||travel.relocation||mobileArtifact(s,q.actorId)))return fail('sacred-traversal-contested');
 if(moveIntent&&mobileArtifact(s,q.actorId)){if(travel.mount)return fail('artifact-spirit-bound');runicUse=prepareMobileRunicTravel(s,q.actorId,travel.action.seconds);if(runicUse.reason)return fail(runicUse.reason);}
 if(moveIntent&&t.travel.rift&&!canCrossRift(s.dimensionalRifts[t.travel.rift],s.time,travel.action.seconds))return fail('rift-closed');
 if(gateTravel&&prepareGateTravel(s,q.actorId,t,travel.action.seconds)?.reason)return fail('dimensional-gate-access');
 if(travel&&!spatialTravelAllowed(s,q.actorId,a.location,travel.to,dimensional))return fail('dimensional-access');
 if(!socialIntent&&t.social||!careIntent&&!socialIntent&&(t.healthCare||!challengeIntent&&t.nativeChallenge&&!t.nativePractice))return fail('unsupported');
 const care=careIntent?prepareCare(s,a,t,q,principal):null;
 if(care?.reason)return fail(care.reason);
 const social=socialIntent?prepareInteraction(s,a,t,q):null;
 if(social?.reason)return fail(social.reason);
 const physical=careIntent||socialIntent||moveIntent?null:preparePhysical(a,t,s.revision,q.targetId,s);
 if(physical?.reason)return fail(physical.reason);
 const embodiedFeat=prepareEmbodiedFeat(s,q,t,martial);if(embodiedFeat?.reason)return fail(embodiedFeat.reason);
 if(embodiedFeat&&physical)physical.feat=embodiedFeat;
 const native=careIntent||socialIntent||moveIntent?null:challengeIntent?prepareChallenge(a,t,q.intent):prepareNative(a,t,q.targetId);
 if(native?.reason)return fail(native.reason);
 let action=waiting?{cost:0,seconds:period?.seconds??waitSeconds,dc:0,...(period?{period:{requested:waitSeconds,boundary:period.boundary}}:{})}:patronage?patronage.action:godhood&&!precision?.godhood?godhood.action:mysticism&&!precision?.mysticism?mysticism.action:covenant&&!precision?.covenant&&!cooperativeCalibration?covenant.action:transmutation&&!precision?.transmutation?transmutation.action:dimensional&&!precision?.dimensional?dimensional.action:runicAction?runic.action:arcaneAction?arcane.action:soulAction?soul.action:martialAction?martial.action:ascensionIntent?ascension.action:estateIntent?estate.action:politicsIntent?politics.action:organisationIntent?organisation.action:goodsIntent?goods.action:contextIntent?context.action:professionIntent?profession.action:moveIntent?travel.action:socialIntent?social.action:careIntent?care.action:challengeIntent?native.action:actions[q.intent];
 if(warfare)action={...action,dc:warfare.certain?0:Math.max(action.dc,warfare.dc)};
 const nativePlans={technique,arcaneUse,soulAccess,runicUse,dimensional,transmutation,covenant,mysticism,godhood};
 const investment=prepareInvestment(s,q,t,nativePlans);if(investment.reason)return fail(investment.reason);nativePlans.investment=investment.factor;
 if(runicUse){const cost=runicUse.cost+(creationRunic||moveIntent?action.cost:0);if(!Number.isSafeInteger(cost))return fail('overflow');action={...action,cost};}
 if(arcaneUse){const cost=arcaneUse.cost+(creationArcane?action.cost:0);if(!Number.isSafeInteger(cost))return fail('overflow');action={...action,cost};}
 const preparationSeconds=remaining===undefined?action.seconds:t.context?.seconds??action.seconds;
 if(remaining!==undefined)action={...action,seconds:remaining};
 const patronageEffect=preparePatronageEffect(s,q,t,action.seconds);
 const combat=prepareCombat(s,q,t,action.seconds,{...nativePlans,patronageEffect,...(remaining!==undefined?{preparationSeconds}:{})});if(combat?.reason)return fail(combat.reason);
 if(combat?.kind==='reposition')action={...action,seconds:combat.seconds,dc:0};
 const arena=prepareArena(s,q,t,combat,action.seconds);if(arena?.reason)return fail(arena.reason);
 const sponsoredTraining=prepareSponsoredTraining(s,q.actorId,t,action.seconds);if(sponsoredTraining?.reason)return fail(sponsoredTraining.reason);
 const sponsorship=prepareSponsorship(s,q,action.seconds);if(sponsorship?.reason)return fail(sponsorship.reason);
 const circlePrize=prepareCirclePrize(s,q);if(circlePrize?.reason)return fail(circlePrize.reason);
 if(combat?.kind==='recover')action={...action,dc:0};
 if(combat?.kind==='control')action={...action,dc:combat.dc};
 if(combat?.kind==='battlefield'||combat?.mode==='intercept')action={...action,dc:Math.max(action.dc,combat.dc)};
 if(['strike','area'].includes(combat?.kind)){
  const impacts=combat.kind==='area'?combat.impacts:[combat];
  for(const p of impacts){p.ward=prepareDimensionalWard(s,p.opponent,{location:t.location},action.seconds);p.biological=prepareBiologicalProtection(s,p.opponent,{location:t.location},action.seconds);if(combat.kind==='area')p.dc=Math.max(action.dc,p.dc);}
  action={...action,dc:Math.max(action.dc,combat.dc)};
 }
 const biologicalProtection=physical?prepareBiologicalProtection(s,q.actorId,t,action.seconds):null;
 const dimensionalWard=physical?prepareDimensionalWard(s,q.actorId,t,action.seconds):null;
 const utility=prepareUtilityAccess(s,q,t,action.seconds);if(utility?.reason)return fail(utility.reason);
 const support=prepareNativeSupport(s,q,t,utility,{arcaneUse,technique,soulAccess,profession,goods});if(support?.reason)return fail(support.reason);
 if(support?.arcaneCost!==undefined){arcaneUse.cost=support.arcaneCost;action={...action,cost:support.arcaneCost};}
 if(support?.techniqueCost!==undefined)technique.cost=support.techniqueCost;
 const grand=prepareRunicFormationAccess(s,q,t,action.seconds);if(grand?.reason)return fail(grand.reason);
 if(combat?.weapon?.activation){const cost=action.cost+combat.weapon.activation.mana;if(!Number.isSafeInteger(cost))return fail('overflow');action={...action,cost};}
 const exertion=preparePhysicalExertion(a,t,combat,action,technique,s.martialLaws?.[t.martial?.law]);if(exertion.reason)return fail(exertion.reason);
 if(travel?.journey?.fatigue){if(a.living.health.stamina-exertion.cost<travel.journey.fatigue)return fail('stamina');exertion.cost+=travel.journey.fatigue;}
 if(exertion.mana!==action.cost)action={...action,cost:exertion.mana};
 if(!calendarAllows(s,t,action.seconds))return fail('calendar-closed');
 if(!contractContributionAllowed(s,affiliation,action.seconds,q.actorId,q.targetId))return fail('contract-window');
 if(a.mana<action.cost) return fail('resource');
 if(t.opportunity&&action.seconds>t.opportunity.closesAt-s.time)return fail('opportunity-unavailable');
 if(s.revision===Number.MAX_SAFE_INTEGER || s.time>Number.MAX_SAFE_INTEGER-action.seconds || t.progress===Number.MAX_SAFE_INTEGER || a.proficiency>Number.MAX_SAFE_INTEGER-Math.floor(a.attribute/2)-20) return fail("overflow");
 const modifier=warfare&&!warfare.certain?warfare.modifier:Math.floor((a.attribute-10)/2)+a.proficiency+(martial?.modifier??0)+(soul?.modifier??0)+(arcane?.modifier??0)+(arcaneUse?.modifier??0)+(runic?.modifier??0)+(runicUse?.modifier??0)+(soulAccess?.modifier??0)+(technique?.modifier??0)+(grand?.modifier??0)+(support?.modifier??0)+(dimensional?.modifier??0)+(transmutation?.modifier??0)+(covenant?.modifier??0)+(mysticism?.modifier??0)+(godhood?.modifier??0)+(patronageEffect?.modifier??0)+(patronage?.modifier??0)+(combat?.precision??0)+(profession?.modifier??0)+beastTalent(s,q.actorId,t)+beastConditioningBonus(s,q.actorId,t)+(goods?.creation?.adjustment??0)+(goods?.appraisal?.adjustment??0)+(goods?.repair?.adjustment??0)+(goods?.certification?.adjustment??0);
 if(!Number.isSafeInteger(modifier+20))return fail('overflow');
 // Do not consume rare materials or wear a facility for an already certain proof.
 if(cultivationAid?.mode==='breakthrough'&&modifier-cultivationAid.proofModifier+1>=action.dc)return fail('cultivation-aid');
 if((challengeIntent||professionIntent||contextIntent||goodsIntent||martialAction||soulAction||arcaneAction||runicAction||dimensionalAction||transmutationAction||covenantAction||mysticismAction||godhoodAction)&&action.dc!==0&&!warfare&&modifier+20<((['strike','area','battlefield'].includes(combat?.kind)||combat?.mode==='intercept')?t.context.dc:action.dc))return fail('capability');
 const certain=waiting||combat?.kind!=='area'&&(t.context?.publicNotice===true||Boolean(circlePrize)||sponsorship||combat?.kind==='reposition'||arena&&arena.kind!=='strike'||warfare?.certain||combat?.kind==='recover'||patronageAction&&action.dc===0||ascensionIntent||estateIntent||politicsIntent||organisationIntent||(runicAction||dimensionalAction||transmutationAction||covenantAction||mysticismAction||godhoodAction)&&action.dc===0||goodsIntent&&action.dc===0||moveIntent||socialIntent||careIntent||(challengeIntent||professionIntent||contextIntent||goodsIntent||martialAction||soulAction||arcaneAction||runicAction||dimensionalAction||transmutationAction||covenantAction||mysticismAction||godhoodAction||patronageAction)&&modifier+1>=action.dc);
 return {a,t,action,care,physical,native,social,travel,profession,goods,goodsIntent,organisation,organisationIntent,politics,politicsIntent,estate,estateIntent,ascension,ascensionIntent,martial,martialAction,martialFeat,martialTrial,soul,soulAction,soulAccess,soulInsight,arcane,arcaneAction,arcaneUse,arcaneExperiment,runic,runicAction,runicUse,runicTrial,dimensional,dimensionalAction,transmutation,transmutationAction,covenant,covenantAction,mysticism,mysticismAction,godhood,godhoodAction,patronage,patronageAction,patronageEffect,technique,affiliation,context,contextIntent,professionIntent,challengeIntent,careIntent,socialIntent,moveIntent,modifier,certain,utility,grand,support,dimensionalWard,gateTravel,biologicalProtection,combat,warfare,screen,interception,arena,sponsorship,circlePrize,exertion,trainingMentorship,cultivationAid};
}
// Shared selection for explicit turns and the trusted scheduling query.
// Contextual growth is an ordinary local NPC goal, not a separate scheduler.
// Feasible development competes by motive and priority; no extra turn or automatic gift.
// One plausible self-directed experiment competes with existing NPC goals.
// Recombine actually mastered grammar and a studied modifier, without
// peeking at another practitioner's secret formulas or granting mastery.
function npcOriginalFormula(s,a){
 const actor=s.actors[a],m=s.arcane?.[a],law=s.arcaneLaws?.[m?.law];
 if(!law)return null;
 const known=actor.knowledge;
 if(Object.entries(s.arcaneSpells??{}).some(([id,p])=>id.startsWith('original-spell-')&&p.law===m.law&&known.includes(p.manual)&&!m.spells[id]?.proven))return null;
 const modifiers=Object.keys(law.principles).filter(k=>law.principles[k].kind==='modifier'&&m.study[k]===law.principles[k].study).sort();
 // An established personal formula can acquire a genuinely different
 // application or persist as a paid native circuit. The same invention
 // planner requires the actor's own successful casting receipt.
 const essences=Object.keys(law.principles).filter(k=>law.principles[k].kind==='essence'&&m.study[k]===law.principles[k].study).sort();
 for(const id of Object.keys(m.spells).sort()){
  const p=s.arcaneSpells[id];if(!id.startsWith('original-spell-')||!m.spells[id].proven||!s.world?.entities[id]?.links.some(x=>x.kind==='actor'&&x.id===a))continue;
  if(!p.sustained&&modifiers.includes('persist')&&!p.components.includes('persist')){
   const plan=originalFormulaPlan(s,a,{name:(p.name+' · enduring').slice(0,80),components:[...p.components,'persist'],sustained:true,evolves:id});
   if(plan&&plan.state!==s)return plan;
  }
  for(const k of essences){if(p.components.includes(k))continue;const plan=originalFormulaPlan(s,a,{name:(p.name+' · '+k).slice(0,80),components:[...p.components,k],...(p.sustained?{sustained:true}:{}),evolves:id});if(plan&&plan.state!==s)return plan;}
 }
 for(const id of Object.keys(m.spells).sort()){
  const p=s.arcaneSpells[id];if(!m.spells[id].proven)continue;
  for(const k of modifiers){
   if(p.components.includes(k))continue;
   const components=[...p.components,k],name=('Personal '+components.join(' ')).slice(0,80);
   const plan=originalFormulaPlan(s,a,{name,components});
   if(plan&&plan.state!==s)return plan;
  }
 }
 return null;
}
// Original Runic invention competes with normal autonomous development.
// Start from a personally demonstrated pattern and studied modifier;
// existing grammar, materials and native planning remain authoritative.
function runicSignatureComplete(s,site){
 const v=s.runicArtifacts?.[site],p=s.runicPatterns?.[s.runicSites?.[site]?.pattern],l=s.runicLaws?.[p?.law];
 return !!v?.proven&&!!p&&(!p.personal||p.glyphs.filter(k=>l.glyphs[k].kind==='root').every(k=>v.personalApplications?.includes(l.glyphs[k].application)));
}
function npcOriginalRunic(s,a){
 const m=s.runic?.[a],l=s.runicLaws?.[m?.law];
 if(!l)return null;
 const ownPattern=id=>s.world?.entities[id]?.links.some(x=>x.kind==='actor'&&x.id===a);
 const demonstrated=id=>Object.entries(s.runicArtifacts??{}).some(([site,v])=>s.runicSites[site]?.pattern===id&&(v.creator??v.owner)===a&&runicSignatureComplete(s,site));
 if(Object.keys(s.runicPatterns??{}).some(id=>id.startsWith('original-pattern-')&&ownPattern(id)&&!demonstrated(id)))return null;
 for(const id of Object.keys(m.patterns).sort()){
  if(!demonstrated(id))continue;
  const p=s.runicPatterns[id];
  if(p.personal===a&&s.goods?.stocks[a]?.[p.material]>0){
   const base={glyphs:[...p.glyphs],material:p.material,personal:true,evolves:id,...(p.adapted?{adapted:p.adapted}:{})};
   if(!p.core)for(const core of Object.keys(l.cores).sort()){
    if(!s.goods.stocks[a][core])continue;const x=originalRunicPlan(s,a,{...base,name:(p.name+' · stored').slice(0,80),core});if(x&&x.state!==s)return x;
   }
   for(const k of Object.keys(l.glyphs).sort()){
    if(l.glyphs[k].kind!=='root'||m.study[k]!==l.glyphs[k].study||p.glyphs.includes(k)||p.core&&!s.goods.stocks[a][p.core])continue;
    const glyphs=[...p.glyphs.filter(k=>l.glyphs[k].kind==='root'),k,...p.glyphs.filter(k=>l.glyphs[k].kind==='modifier')];
    const x=originalRunicPlan(s,a,{...base,name:(p.name+' · '+k).slice(0,80),glyphs,...(p.core?{core:p.core}:{})});if(x&&x.state!==s)return x;
   }
  }
  for(const k of Object.keys(l.glyphs).sort()){
   if(l.glyphs[k].kind!=='modifier'||m.study[k]!==l.glyphs[k].study||p.glyphs.includes(k))continue;
   const design={name:('Personal '+[...p.glyphs,k].join(' ')).slice(0,80),glyphs:[...p.glyphs,k],material:p.material,...(p.core?{core:p.core}:{}),...(s.embodiedAscension===true&&m.order>=2&&!Object.values(s.runicPatterns).some(p=>p.personal===a)?{personal:true}:{}),...(p.adapted?{adapted:p.adapted}:{})};
   const x=originalRunicPlan(s,a,design);
   if(x&&x.state!==s)return x;
  }
 }
 return null;
}
function npcOriginalMartial(s,a){
 const m=s.martial?.[a],l=s.martialLaws?.[m?.law];
 if(!l?.depth||!m.depth)return null;
 if(Object.entries(s.martialTechniques??{}).some(([id,t])=>id.startsWith('original-technique-')&&t.law===m.law&&s.world?.entities[id]?.links.some(x=>x.kind==='actor'&&x.id===a)&&!m.depth.techniques[id]?.proven))return null;
 for(const id of Object.keys(m.depth.techniques).sort()){
  if(!m.depth.techniques[id].proven)continue;
  const source=s.martialTechniques[id];
  for(const k of Object.keys(m.depth.refined).sort()){
   if(source.pathways.includes(k)||m.depth.refined[k]!==l.depth.refinement[k])continue;
   for(const application of source.applications){
    const design={name:('Personal '+source.name+' '+k).slice(0,80),template:id,application,additionalPathways:[k]};
    const x=originalTechniquePlan(s,a,design);
    if(x&&x.state!==s)return x;
   }
  }
 }
 // An inventor without a predecessor may explore one refined route.
 if(!Object.values(m.depth.techniques).some(t=>t.proven))for(const k of Object.keys(m.depth.refined).sort()){
  const x=originalTechniquePlan(s,a,{name:('Personal circulation '+k).slice(0,80),application:'reinforcement',pathways:[k]});
  if(x&&x.state!==s)return x;
 }
 return null;
}
function npcOriginalSoul(s,a,principal){
 const m=s.souls?.[a],actor=s.actors[a];
 if(!m||m.proofs.length<2)return null;
 const sources=Object.entries(s.targets).filter(([,t])=>t.context?.actorId===a&&t.progress>0&&t.context.uses===0&&(ordinarySoulObservation(t)&&t.location===actor.location||ordinarySoulObservation(t,true)&&remoteSoulAction(s,{actorId:a,intent:'attempt'},t)));
 if(!sources.length)return null;
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const known=Object.keys(s.targets).filter(k=>k.startsWith('original-soul-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6)).filter(id=>actor.knowledge.includes('fact-'+id)&&!soulMethodProven(s,a,id));
 for(const id of known)for(const [template] of sources){
  const x=soulStudyPlan(s,a,{method:id,template});if(feasible(x))return x;
  const first=s.targets[id+'-prove'];
  if(first.context.actorId===a){
   const x=originalSoulMethodPlan(s,a,{name:s.world.entities[id].name,template,facets:first.soulAccess.focus,...(first.soulAccess.personal?{personal:true}:{}),...(first.soulAccess.form?{form:first.soulAccess.form}:{}),...((s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-soul-')))?.id?{evolves:s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-soul-')).id}:{})});if(feasible(x))return x;
  }
 }
 // Do not abandon an unfinished known method to mint more designs.
 if(known.length)return null;
 for(const parent of Object.keys(s.targets).filter(k=>k.startsWith('original-soul-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6))){
  const old=s.targets[parent+'-prove'].soulAccess;if(old.personal!==a)continue;
  for(const [template,source] of sources){const forms=source.soulAccess.form==='astral'?['astral']:['projection','incarnation','split','domain'];for(const form of forms){if(form===old.form||!soulSignatureEvolution(s,a,parent,old.focus,form))continue;const x=originalSoulMethodPlan(s,a,{name:(s.world.entities[parent].name+' · '+form).slice(0,80),template,facets:old.focus,personal:true,evolves:parent,form});if(feasible(x))return x;}}
  for(const facet of m.open.filter(k=>/^facet-/.test(k)&&!old.focus.includes(k))){
   const facets=[...old.focus,facet];if(!soulSignatureEvolution(s,a,parent,facets,old.form))continue;
   for(const [template] of sources){const x=originalSoulMethodPlan(s,a,{name:(s.world.entities[parent].name+' · '+facet).slice(0,80),template,facets,personal:true,evolves:parent,...(old.form?{form:old.form}:{})});if(feasible(x))return x;}
  }
 }
 if(m.proofs.length===2){if(Object.values(s.targets).some(t=>t.soulAccess?.personal===a))return null;for(const [template] of sources){const x=originalSoulMethodPlan(s,a,{name:'Personal echo perception',template,facets:m.open.filter(k=>/^facet-/.test(k)).slice(0,2),personal:true});if(feasible(x))return x;}return null;}
 const facets=m.open.filter(k=>/^facet-(?:[3-9]|1[012])$/.test(k)).sort();
 for(const [template] of sources)for(let i=0;i<facets.length;i++)for(let j=i+1;j<facets.length;j++){
  const pair=[facets[i],facets[j]],x=originalSoulMethodPlan(s,a,{name:'Personal perception '+pair.join(' '),template,facets:pair});if(feasible(x))return x;
 }
 return null;
}
function npcOriginalSpatial(s,a,principal){
 const m=s.dimensional?.[a],actor=s.actors[a];
 if(!m||m.proofs.length<2)return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinarySpatialApplication(t,true)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0&&m.proofs.includes(t.dimensionalUse.application));
 if(!sources.length)return null;
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const known=Object.keys(s.targets).filter(k=>k.startsWith('original-spatial-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6)).filter(id=>actor.knowledge.includes('fact-'+id)&&!spatialMethodProven(s,a,id));
 for(const id of known)for(const [template] of sources){
  const x=spatialStudyPlan(s,a,{method:id,template});if(feasible(x))return x;
  const first=s.targets[id+'-prove'];
  if(first.context.actorId===a&&s.targets[template].dimensionalUse.application===first.dimensionalUse.application){
   const x=originalSpatialMethodPlan(s,a,{name:s.world.entities[id].name,template,junctions:first.dimensionalUse.routing,...(first.dimensionalUse.personal?{personal:true}:{}),...((s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-spatial-')))?.id?{evolves:s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-spatial-')).id}:{})});if(feasible(x))return x;
  }
 }
 if(known.length)return null;
 for(const [template,source] of sources){
  const application=source.dimensionalUse.application,from=application==='fold'?'weave':application==='weave'?'orient':null;if(!from)continue;
  for(const parent of Object.keys(s.targets).filter(k=>k.startsWith('original-spatial-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6))){
   if(!signatureParent(s,a,parent,'dimensionalUse',from))continue;
   const opened=m.open.filter(k=>/^junction-/.test(k));for(const count of [3,2]){
    if(opened.length<count)continue;const x=originalSpatialMethodPlan(s,a,{name:(s.world.entities[parent].name+' · '+application).slice(0,80),template,junctions:opened.slice(0,count),personal:true,evolves:parent});if(feasible(x))return x;
   }
  }
 }
 if(m.proofs.length<4){if(Object.values(s.targets).some(t=>t.dimensionalUse?.personal===a))return null;for(const [template] of sources){const x=originalSpatialMethodPlan(s,a,{name:'Personal axis orientation',template,junctions:m.open.filter(k=>/^axis-/.test(k)).slice(0,2),personal:true});if(feasible(x))return x;}return null;}
 const junctions=m.open.filter(k=>/^junction-[0-9]+$/.test(k)).sort();
 for(const [template] of sources)for(let i=1;i<Math.min(junctions.length,9);i++){
  const pair=[junctions[0],junctions[i]],x=originalSpatialMethodPlan(s,a,{name:'Personal routing '+pair.join(' '),template,junctions:pair});if(feasible(x))return x;
 }
 return null;
}
function npcOriginalGenesis(s,a,principal){
 const m=s.transmutation?.[a],actor=s.actors[a];
 if(!m?.proofs.includes('attunement'))return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinaryGenesisApplication(t,true)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0);
 if(!sources.length)return null;
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const known=Object.keys(s.targets).filter(k=>k.startsWith('original-genesis-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6)).filter(id=>actor.knowledge.includes('fact-'+id)&&!genesisMethodProven(s,a,id));
 for(const id of known)for(const [template] of sources){
  const x=genesisStudyPlan(s,a,{method:id,template});if(feasible(x))return x;
  const first=s.targets[id+'-prove'];
  if(first.context.actorId===a&&s.targets[template].transmutationUse.application===first.transmutationUse.application){
   const x=originalGenesisMethodPlan(s,a,{name:s.world.entities[id].name,template,...first.transmutationUse.coupling,...(first.transmutationUse.personal?{personal:true}:{}),...((s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-genesis-')))?.id?{evolves:s.world.entities[id].links.find(k=>k.kind==='entity'&&k.id.startsWith('original-genesis-')).id}:{})});if(feasible(x))return x;
  }
 }
 if(known.length)return null;
 for(const [template,source] of sources){
  const application=source.transmutationUse.application,from=application==='metamorphic'?'cellular':application==='cellular'?'perceive':null;if(!from)continue;
  for(const parent of Object.keys(s.targets).filter(k=>k.startsWith('original-genesis-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6))){
   if(!signatureParent(s,a,parent,'transmutationUse',from))continue;
   const x=originalGenesisMethodPlan(s,a,{name:(s.world.entities[parent].name+' · '+application).slice(0,80),template,...s.targets[parent+'-prove'].transmutationUse.coupling,personal:true,evolves:parent});if(feasible(x))return x;
  }
 }
 const nodes=m.open.filter(k=>/^cellular-node-[0-9]+$/.test(k)).sort().slice(0,4),channels=m.open.filter(k=>/^metabolic-channel-[0-9]+$/.test(k)).sort().slice(0,2);
 if(!m.proofs.includes('cellular')&&Object.values(s.targets).some(t=>t.transmutationUse?.personal===a))return null;
 for(const [template,source] of sources)for(const node of nodes)for(const channel of channels){
  const early=source.transmutationUse.application==='perceive';if(early&&m.proofs.includes('cellular')||source.transmutationUse.application==='metamorphic')continue;const x=originalGenesisMethodPlan(s,a,{name:(early?'Personal vital perception ':'Personal cellular coupling ')+node+' '+channel,template,node,channel,...(early?{personal:true}:{})});if(feasible(x))return x;
 }
 return null;
}
function npcOriginalMystic(s,a,principal){
 const m=s.mysticism?.[a],actor=s.actors[a];
 if(!m?.proofs.includes('Divine Manifestation'))return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinaryMysticApplication(t)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0);
 if(!sources.length)return null;
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const known=Object.keys(s.targets).filter(k=>k.startsWith('original-mystic-')&&k.endsWith('-prove')).map(k=>k.slice(0,-6)).filter(id=>actor.knowledge.includes('fact-'+id)&&!mysticMethodProven(s,a,id));
 const benedictions=Object.entries(s.history).filter(([,h])=>h.result.success&&h.result.mysticism?.personalBenediction?.owner===a);
 for(const id of known)for(const [template,source] of sources){
  const first=s.targets[id+'-prove'];
  if(first.mysticismUse.site!==source.mysticismUse.site||first.mysticismUse.law!==source.mysticismUse.law)continue;
  const x=mysticStudyPlan(s,a,{method:id,template});if(feasible(x))return x;
  if(first.context.actorId===a){
   for(const [receipt] of benedictions){const retry=originalMysticMethodPlan(s,a,{name:s.world.entities[id].name,template,focus:first.mysticismUse.focus,evolves:receipt});if(retry?.id===id&&feasible(retry))return retry;}
   const retry=originalMysticMethodPlan(s,a,{name:s.world.entities[id].name,template,focus:first.mysticismUse.focus});if(retry?.id===id&&feasible(retry))return retry;
  }
 }
 if(known.length)return null;
 for(const [template] of sources)for(const [receipt,h] of benedictions){
  const prior=h.result.mysticism.personalBenediction,x=originalMysticMethodPlan(s,a,{name:(prior.name+' · manifestation').slice(0,80),template,focus:prior.focus,evolves:receipt});if(feasible(x))return x;
 }
 for(const [template,source] of sources)for(let focus=1;focus<=3;focus++){
  if(Object.entries(s.targets).some(([id,t])=>id.startsWith('original-mystic-')&&id.endsWith('-prove')&&t.mysticismUse?.site===source.mysticismUse.site&&t.mysticismUse.law===m.law&&t.mysticismUse.focus===focus&&mysticMethodProven(s,a,id.slice(0,-6))))continue;
  const x=originalMysticMethodPlan(s,a,{name:'Personal sacred concentration '+focus,template,focus});if(feasible(x))return x;
 }
 return null;
}
// A practitioner can originate or adapt one cooperative method through
// ordinary independent growth choices. A draft is not spirit assent.
function npcOriginalCovenant(s,a,principal){
 const m=s.covenant?.[a],actor=s.actors[a];
 if(!m?.proofs.includes('coordination')&&!naturalProjection(s,a,s.covenantLaws?.[m?.law],m))return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinaryCovenantApplication(t)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0);
 const roots=Object.entries(s.targets).filter(([id,t])=>id.startsWith('original-covenant-')&&id.endsWith('-prove')&&t.covenantUse?.method);
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const unfinished=roots.find(([,t])=>t.context.actorId===a&&!covenantMethodProven(s,a,t.covenantUse.method));
 if(unfinished){
  const [,t]=unfinished,id=t.covenantUse.method;
  const parent=s.world.entities[id].links.find(x=>x.kind==='entity'&&x.id.startsWith('original-covenant-'))?.id;
  for(const [template,source] of sources){
   if(source.covenantUse.pact!==t.covenantUse.pact||source.covenantUse.mode!==t.covenantUse.mode)continue;
   const x=originalCovenantMethodPlan(s,a,{name:s.world.entities[id].name,template,focus:t.covenantUse.focus,...(parent?(s.targets[parent+'-prove']?.context.actorId===a?{evolves:parent}:{source:parent}):{})});
   if(feasible(x))return x;
  }
  return null;
 }
 for(const [template,source] of sources){
  for(const [,t] of roots){const parent=t.covenantUse.method,mode=source.covenantUse.mode;
   if(t.context.actorId!==a||t.covenantUse.pact!==source.covenantUse.pact||t.covenantUse.mode!==({projection:'cooperative',embodiment:'projection'})[mode])continue;
   const x=originalCovenantMethodPlan(s,a,{name:('Evolved '+s.world.entities[parent].name).slice(0,80),template,focus:t.covenantUse.focus,evolves:parent});if(feasible(x))return x;
  }
  // Prefer adapting a known demonstrated precedent, not copying its proof.
  for(const [,t] of roots){
   const id=t.covenantUse.method,focus=t.covenantUse.focus;
   if(t.context.actorId===a||!actor.knowledge.includes('fact-'+id)||t.covenantUse.law!==m.law)continue;
   const x=originalCovenantMethodPlan(s,a,{name:('Adapted '+s.world.entities[id].name).slice(0,80),template,focus,source:id});
   if(feasible(x))return x;
  }
  for(let focus=1;focus<=3;focus++){
   if(roots.some(([,t])=>t.context.actorId===a&&t.covenantUse.pact===source.covenantUse.pact&&t.covenantUse.mode===source.covenantUse.mode&&t.covenantUse.focus===focus))continue;
   const x=originalCovenantMethodPlan(s,a,{name:'Personal cooperative concentration '+focus,template,focus});
   if(feasible(x))return x;
  }
 }
 return null;
}
// Divine invention is a personal exercise of an earned anchor, not an
// automatic domain grant. Select at most one unfinished/new expression.
function npcOriginalDivine(s,a,principal){
 const m=s.divineFirmaments?.[a],actor=s.actors[a];
 if(!m?.proofs.includes('Established Divinity'))return null;
 const sources=Object.entries(s.targets).filter(([,t])=>ordinaryDivineApplication(t)&&t.context.actorId===a&&t.location===actor.location&&t.progress>0&&t.context.uses===0&&t.godhoodUse.domain===m.domain);
 const roots=Object.entries(s.targets).filter(([id,t])=>id.startsWith('original-divine-')&&id.endsWith('-prove')&&t.godhoodUse?.shaping);
 const feasible=x=>x&&!planAction(x.state,{actorId:a,targetId:x.targetId,intent:'attempt'},principal).reason;
 const resonances=Object.entries(s.history).filter(([,h])=>h.result.success&&h.result.godhood?.personalResonance?.owner===a);
 const unfinished=roots.find(([id,t])=>t.context.actorId===a&&!divineMethodProven(s,a,id.slice(0,-6)));
 if(unfinished){
  const [id,t]=unfinished,manual=id.slice(0,-6),entity=s.world.entities[manual],parent=entity.links.find(x=>x.kind==='entity'&&x.id.startsWith('original-divine-'))?.id;
  for(const [template] of sources){
   if(!parent)for(const [receipt] of resonances){const x=originalDivineMethodPlan(s,a,{name:entity.name,template,shaping:t.godhoodUse.shaping,evolves:receipt});if(x?.id===manual&&feasible(x))return x;}
   const x=originalDivineMethodPlan(s,a,{name:entity.name,template,shaping:t.godhoodUse.shaping,...(parent?{source:parent}:{})});
   if(x?.id===manual&&feasible(x))return x;
  }
  return null;
 }
 for(const [template] of sources){
  for(const [receipt,h] of resonances){const prior=h.result.godhood.personalResonance,x=originalDivineMethodPlan(s,a,{name:(prior.name+' · anchored').slice(0,80),template,shaping:prior.investment,evolves:receipt});if(feasible(x))return x;}
  for(const [id,t] of roots){
   const parent=id.slice(0,-6),shaping=t.godhoodUse.shaping;
   if(t.context.actorId===a||!actor.knowledge.includes('fact-'+parent)||t.godhoodUse.law!==m.law)continue;
   const x=originalDivineMethodPlan(s,a,{name:('Adapted '+s.world.entities[parent].name).slice(0,80),template,shaping,source:parent});
   if(feasible(x))return x;
  }
  for(let shaping=1;shaping<=3;shaping++){
   if(roots.some(([,t])=>t.context.actorId===a&&t.godhoodUse.domain===m.domain&&t.godhoodUse.shaping===shaping))continue;
   const x=originalDivineMethodPlan(s,a,{name:'Personal anchored expression '+shaping,template,shaping});
   if(feasible(x))return x;
  }
 }
 return null;
}
// Discover personal manuscripts from this actor's actual knowledge. Each
// native proof and application planner remains authoritative.
function knownPersonalMethods(s,a){
 const types=[['original-technique-','martial','technique'],['original-spell-','arcane','spell'],['original-pattern-','runic','pattern'],['original-soul-','souls','method',planSoulMethodApplication,'soulMethodApplication',ordinarySoulObservation],['original-spatial-','dimensional','method',planSpatialMethodApplication,'spatialMethodApplication',t=>ordinarySpatialApplication(t,true)],['original-genesis-','transmutation','method',planGenesisMethodApplication,'genesisMethodApplication',t=>ordinaryGenesisApplication(t,true)],['original-mystic-','mysticism','method',planMysticMethodApplication,'mysticMethodApplication',ordinaryMysticApplication],['original-covenant-','covenant','method'],['original-divine-','divineFirmaments','method',planDivineMethodApplication,'divineMethodApplication',ordinaryDivineApplication]];
 return s.actors[a].knowledge.filter(k=>k.startsWith('fact-original-')&&s.world?.entities[k.slice(5)]?.kind==='manual').flatMap(k=>{
  const id=k.slice(5),type=types.find(([prefix])=>id.startsWith(prefix));if(!type)return [];
  const [,owner,key,plan,input,context]=type;
  return s[owner]?.[a]?[{id,owner,share:{[key]:id},plan,input,context}]:[];
 });
}
// Ordinary invention competes with existing goals and native development.
// Only demonstrated work, known local production needs and held materials
// can support an automatic candidate. The shared craft planner decides.
function npcWorkshopInvention(s,a,principal){
 const actor=s.actors[a],stock=s.goods?.stocks[a],reserve=actor.agency.livelihood?.stock??{};
 if(!stock||!actor.career||!s.world)return null;
 const known=k=>actor.knowledge.includes(k),recipes=s.goods.recipes,items=s.goods.items;
 const proofs=new Set(Object.values(items).filter(i=>i.creationRecord?.maker===a).map(i=>i.creationRecord.design));
 const local=Object.entries(s.targets).filter(([id,t])=>!id.startsWith('original-')&&!id.startsWith('reproduce-')&&t.location===actor.location&&!t.secret&&t.goods?.kind==='craft'&&t.goods.uses&&!t.goods.institution&&!t.opportunity&&!t.affiliation&&(t.goods.requiresKnowledge??[]).every(known)&&(recipes[t.goods.recipe]?.creation?.knowledge??[]).every(known));
 const materialSelection=r=>{
  const selection=chooseNpcCreationMaterials(s,r,a,a,{reserve}),selected=selection&&resolveCreationMaterials(s,r,selection);
  return selected&&Object.entries(selected.recipe.inputs).every(([k,n])=>(stock[k]??0)-n>=(reserve[k]??0))?selection:null;
 };
 const preserves=r=>materialSelection(r)!==null;
 const feasible=(x,inputs)=>{
  if(!x||proofs.has(x.id))return null;
  const selection=materialSelection(x.state.goods.recipes[x.id]);
  if(selection===null)return null;
  const actualInputs={...inputs,...(Object.keys(selection).length?{materials:selection}:{})};
  return planAction(x.state,{actorId:a,targetId:x.targetId,intent:'craft',inputs:actualInputs},principal).reason?null:{...x,inputs:actualInputs};
 };
 const needs=new Map();
 for(const [id,t] of local){
  const d=recipes[t.goods.recipe]?.creation;
  if(!d?.capabilities||!d.skills.every(k=>actor.career[d.profession]?.skills.includes(k)))continue;
  const selection=materialSelection(recipes[t.goods.recipe]);if(selection===null)continue;
  if(planAction(s,{actorId:a,targetId:id,intent:'craft',...(Object.keys(selection).length?{inputs:{materials:selection}}:{})},principal).reason!=='workshop-capability')continue;
  for(const [property,value] of Object.entries(d.capabilities))needs.set(property,Math.min(value,needs.get(property)??value));
 }
 for(const p of localReproductions(s,a)){
  const d=recipes[p.id].creation;if(!Object.entries(d.properties??{}).some(([property])=>needs.has(property)))continue;
  const plan=feasible(reproductionPlan(s,a,p.inputs.reproduceDesign),p.inputs);if(plan)return plan;
 }
 if(!proofs.size)return null;
 for(const [workshop,t] of local){
  const recipe=recipes[t.goods.recipe],d=recipe?.creation,kind=items[Object.keys(recipe?.outputs??{})[0]]?.kind;
  if(!d||!proofs.has(t.goods.recipe))continue;
  if(!preserves(recipe)){
   // A proven but currently unfunded design can motivate an original
   // substitution. Preserve the known exemplar's material standards
   // when the independent artisan has no reason to accept a downgrade.
   const substitutions=[];
   for(const [slot,quantity] of Object.entries(recipe.inputs)){
    if(Object.hasOwn(d.alternatives??{},slot)||(stock[slot]??0)-Math.max(recipe.tools[slot]??0,reserve[slot]??0)>=quantity)continue;
    const item=items[slot],m=item?.material;
    if(!m?.unit||item.kind!=='material'||Object.hasOwn(d.contributors??{},slot)||Object.values(item.appraisal??{}).some(k=>!known(k)))continue;
    const dependencies=Object.entries(d.properties??{}).filter(([,slots])=>slots.includes(slot)).map(([property])=>property);
    if(!dependencies.length||dependencies.some(k=>!Number.isSafeInteger(m.properties[k])||m.properties[k]<1))continue;
    substitutions.push({slot,requirements:{unit:m.unit,form:m.form,...(m.category?{category:m.category}:{}),minimumGrade:m.grade,minimumPurity:m.purity,minimumCondition:m.condition,...(m.traits.length?{traits:[...m.traits]}:{}),properties:Object.fromEntries(dependencies.map(k=>[k,m.properties[k]]))}});
   }
   if(substitutions.length&&substitutions.length<=8){
    const design={workshop,name:(items[Object.keys(recipe.outputs)[0]].name+' · local materials').slice(0,80),substitutions};
    const plan=feasible(originalPhysicalPlan(s,a,design),{physicalDesign:design});if(plan)return plan;
   }
   continue;
  }
  if(kind==='tool'||d.facility)for(const [property,minimum] of needs){
   if(Object.hasOwn(d.properties??{},property))continue;
   for(const [material,quantity] of Object.entries(stock)){
    const item=items[material],m=item?.material;
    if(!m||quantity-(reserve[material]??0)-(recipe.inputs[material]??0)<1||Object.values(item.appraisal??{}).some(k=>!known(k))||!Number.isSafeInteger(m.properties[property])||BigInt(m.properties[property])*BigInt(m.purity)*BigInt(m.condition)<BigInt(minimum)*10000n)continue;
    const design={workshop,name:(items[Object.keys(recipe.outputs)[0]].name+' · '+property).slice(0,80),material,property,quantity:1};
    const plan=feasible(originalPhysicalPlan(s,a,design),{physicalDesign:design});if(plan)return plan;
   }
  }
  const b=d.manuscript;if(!b||b.facts.length>=32||!b.facts.every(known))continue;
  const subjects=new Set(b.facts.map(k=>s.world.facts[k]?.entityId));
  for(const fact of actor.knowledge){
   if(b.facts.includes(fact)||b.requiresKnowledge.includes(fact)||!subjects.has(s.world.facts[fact]?.entityId))continue;
   const design={workshop,name:(items[Object.keys(recipe.outputs)[0]].name+' · collected findings').slice(0,80),facts:[...b.facts,fact]};
   const plan=feasible(originalManuscriptPlan(s,a,design),{manuscriptDesign:design});if(plan)return plan;
  }
 }
 return null;
}
// The same personally earned alternatives serve self-directed discoveries
// and already established independent goals. Do not grant a new context.
function npcApplicationMethods(s,actorId){
 const methods=knownPersonalMethods(s,actorId).filter(x=>x.plan);
 const direct=[
  ...Object.entries(s.arcane?.[actorId]?.spells??{}).filter(([,v])=>v.proven).flatMap(([id])=>spellApplicationMethods(s,actorId,id).map(selection=>({id:selection,fallbackOnly:true,input:'spellApplication',plan:planSpellApplication,context:t=>!!t.arcaneUse}))),
  ...Object.entries(s.martial?.[actorId]?.depth?.techniques??{}).filter(([,v])=>v.proven).map(([id])=>({id,fallbackOnly:true,input:'techniqueApplication',plan:planTechniqueApplication,context:t=>!!t.martialUse})),
  ...Object.entries(s.runicArtifacts??{}).filter(([,v])=>v.proven&&v.owner===actorId).map(([id])=>({id,fallbackOnly:true,input:'runicApplication',plan:planRunicApplication,context:t=>!!t.runicUse}))
 ];
 return [...methods,...direct];
}
function npcApplicationAlternative(s,actorId,targetId,principal,methods){
 const a=s.actors[actorId],t=s.targets[targetId];
 if(!t?.context||t.secret||t.context.actorId!==actorId||t.location!==a.location&&!remoteSoulAction(s,{actorId,intent:'attempt'},t)||!t.context.uses||t.context.requiresKnowledge.some(k=>!a.knowledge.includes(k)))return null;
 let ordinary;
 for(const method of methods??npcApplicationMethods(s,actorId)){
  if(!method.context(t))continue;
  // Learned ordinary alternatives rescue an otherwise blocked task.
  // They must not manufacture extra development goals for already
  // feasible ordinary work or displace original invention routines.
  if(method.fallbackOnly){
   ordinary??=planAction(s,{actorId,targetId,intent:'attempt'},principal);
   if(!ordinary.reason)continue;
  }
  const inputs={[method.input]:method.id},planned=method.plan(s,{actorId,targetId,intent:'attempt',inputs},principal);
  if(!planned.reason)return {inputs,planned,fallbackOnly:!!method.fallbackOnly};
 }
 return null;
}
function npcDevelopmentChoices(s,actorId,principal,applicationMethods=()=>npcApplicationMethods(s,actorId)){
 const a=s.actors[actorId],n=a.agency,choices=[],targets={},shares={},applications={};
 if(!a.living?.health.hp)return {choices,targets,shares};
 const authored=new Set(n.goals.filter(g=>!g.done).map(g=>g.targetId)),known=new Set(a.knowledge);
 // Selection is read-only. Build local candidates once for this decision,
 // not a persistent index that could become stale after a world action.
 const localTargets=Object.entries(s.targets).filter(([,t])=>t.location===a.location);
 for(const option of researchOptions(s,actorId))if(!authored.has(option.targetId))choices.push({id:option.targetId,source:'research',targetId:option.targetId,intent:'attempt',motive:'growth',priority:30,repeat:false,done:false});
 // Teaching is a voluntary ordinary aid goal, not a forced transfer.
 // Limit to one locally known trusted compatible recipient per decision.
 if(n.personality.compassion>=50){
  const methods=knownPersonalMethods(s,actorId);
  offer: for(const [recipient,relation] of Object.entries(n.relationships).sort(([a],[b])=>a<b?-1:a>b?1:0)){
   if(relation.resentment>20||s.actors[recipient]?.location!==a.location)continue;
   for(const method of methods){
    const priority=nativeTransmissionPriority(s,actorId,recipient,method.owner);
    if(!priority)continue;
    const share=formulaSharePlan(s,actorId,{...method.share,recipient});if(!share)continue;
    targets[share.id]=share.target;shares[share.id]=share;
    choices.push({id:share.id,source:'native-development',targetId:share.id,intent:'attempt',motive:'aid',priority,repeat:false,done:false});
    break offer;
   }
  }
 }
 // Respect existing recurring cooperative authorization policies. A new
 // design supplies an eligible proposal, not a grant or a new motive.
 for(const [id,t] of localTargets){
  const p=t.covenant;if(p?.kind!=='authorize-technique'||t.location!==a.location)continue;
  const use=s.targets[p.target],b=s.covenantPacts?.[p.subject];
  if(!use?.covenantUse?.method||b?.spirit!==actorId||!s.actors[b.initiator].knowledge.includes('fact-'+use.covenantUse.method))continue;
  const policy=n.goals.find(g=>g.repeat&&!g.done&&g.intent==='cultivate-covenant'&&(g.nextAt??0)<=s.time&&(!g.requiresKnowledge||known.has(g.requiresKnowledge))&&s.targets[g.targetId]?.covenant?.kind==='authorize-technique'&&s.targets[g.targetId].covenant.subject===p.subject);
  if(!policy||authored.has(id))continue;
  choices.push({id,source:'native-development',targetId:id,intent:'cultivate-covenant',motive:policy.motive,priority:policy.priority,repeat:false,done:false});
 }
 // Avoid expensive native planning for actors with neither a native discipline nor a workshop career.
 // A mobile construct can fund its own intended journey without acquiring
 // a Runic discipline or a separately authored charging station. Only
 // attempt this when an existing local route goal fails for native power.
 const body=mobileArtifact(s,actorId);
 if(body&&body.v.integrity&&a.mana>0){
  for(const g of n.goals){
   const route=s.targets[g.targetId];
   if(g.done||g.intent!=='move'||!route?.travel||route.location!==a.location||g.nextAt>s.time||g.requiresKnowledge&&!known.has(g.requiresKnowledge))continue;
   const movement={actorId,intent:'move',targetId:g.targetId,...(g.inputs?{inputs:g.inputs}:{})};
   if(planAction(s,movement,principal).reason!=='runic-capability')continue;
   // Prepare the ordinary route with hypothetical charge, then calculate
   // its actual duration and mana cost. Only real affordable charging
   // actions are proposed; the hypothetical state is never committed.
   const funded={...s,runicArtifacts:{...s.runicArtifacts,[body.id]:{...body.v,charge:Math.min(Number.MAX_SAFE_INTEGER,body.v.charge+a.mana)}}};
   const routePlan=planAction(funded,movement,principal);if(routePlan.reason)continue;
   const candidates=mobileChargeForTravel(s,actorId,routePlan.action.seconds,routePlan.action.cost);
   if(!candidates)continue;
   for(const {targetId,target} of candidates){
    const id=targetId??'native-training-'+hash(['runic',target]).slice(0,32);
    const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
    if(!authored.has(id)&&!planAction(planning,{actorId,intent:'cultivate-runic',targetId:id},principal).reason){if(!s.targets[id])targets[id]=target;choices.push({id,source:'native-development',targetId:id,intent:'cultivate-runic',motive:'survival',priority:45,repeat:false,done:false});}
   }
   if(choices.some(x=>x.intent==='cultivate-runic'&&x.motive==='survival'))break;
  }
 }
 if(!Object.values(trainingOwners).some(owner=>s[owner]?.[actorId])&&(!Object.keys(a.career??{}).length||!s.goods?.stocks[actorId]))return {choices,targets,shares,applications};
 // A spirit's explicit, already resolved grant may motivate the
 // practitioner's own optional growth. Never infer a new authorization
 // from a generic relationship or automatically charge either partner.
 for(const [id,t] of localTargets){
  const u=t.covenantUse,b=s.covenantPacts?.[u?.pact];
  if(!u?.guardian||b?.initiator!==actorId||b.state?.permission?.target!==id||authored.has(id))continue;
  if(!planAction(s,{actorId,targetId:id,intent:'attempt'},principal).reason)choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:40,repeat:false,done:false});
 }
 // Actual useful tasks compete with invention. Select only a known local
 // unfinished observation with a genuine new finding; never fabricate a
 // context, reward, resource or result to exercise a personal method.
 // An existing draft can compete for an actual separately authorized
 // demonstration; never invent permission or compel the spirit to grant it.
 for(const [id,t] of localTargets){
  const method=t.covenantUse?.method;
  if(!method||t.context?.actorId!==actorId||t.location!==a.location||!t.context.uses||!t.context.successFacts.includes('fact-'+method+'-proven')||!known.has('fact-'+method)||authored.has(id))continue;
  if(!planAction(s,{actorId,targetId:id,intent:'attempt'},principal).reason)choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:40,repeat:false,done:false});
 }
 for(const [id,t] of localTargets){if(authored.has(id)||t.secret||!(t.mysticismUse?.personal||t.godhoodUse?.personal))continue;if(!['mysticism','godhood'].some(k=>registeredDivineProof(s,actorId,t,k)))continue;if(!planAction(s,{actorId,targetId:id,intent:'attempt'},principal).reason)choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:30,repeat:false,done:false});}
 const methods=applicationMethods();
 if(methods.length)for(const [id,t] of localTargets){
  if(t.secret||t.location!==a.location||t.context?.actorId!==actorId||!t.context.uses||!t.context.successFacts.some(k=>!known.has(k))||t.context.requiresKnowledge.some(k=>!known.has(k)))continue;
  if(authored.has(id))continue;
  const application=npcApplicationAlternative(s,actorId,id,principal,methods);
  // An opportunistic ordinary substitution is less urgent than an
  // already motivated invention (25) or unfinished native study (35).
  // Established duties retain their own authored priority in selectNpc.
  if(application){applications[id]=application;choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:application.fallbackOnly?20:40,repeat:false,done:false});}
 }
 const add=(key,t,id='native-training-'+hash([key,t]).slice(0,32),motive='growth',priority=35)=>{
  if(authored.has(id))return;
  const actual=s.targets[id]??t;
  if(actual.location!==a.location)return;
  if(!s.targets[id])targets[id]=t;
  choices.push({id,source:'native-development',targetId:id,intent:'cultivate-'+key,motive,priority,repeat:false,done:false});
 };
 for(const x of inheritanceTrainingView(s,actorId,(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal)))add(x.system,s.targets[x.targetId],x.targetId,'growth',45);
 for(const [id,t] of localTargets){
  if(id.startsWith('formula-read-')&&t.context?.actorId===actorId&&t.context.uses&&t.location===a.location&&t.context.successFacts.some(k=>!known.has(k)&&(k.startsWith('fact-original-divine-')?!!s.divineFirmaments?.[actorId]:k.startsWith('fact-original-covenant-')?!!s.covenant?.[actorId]:k.startsWith('fact-original-mystic-')?!!s.mysticism?.[actorId]:k.startsWith('fact-original-genesis-')?!!s.transmutation?.[actorId]:k.startsWith('fact-original-spatial-')?!!s.dimensional?.[actorId]:k.startsWith('fact-original-soul-')?!!s.souls?.[actorId]:k.startsWith('fact-original-technique-')?!!s.martial?.[actorId]:k.startsWith('fact-original-pattern-')?!!s.runic?.[actorId]:!!s.arcane?.[actorId]))&&!authored.has(id))choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:35,repeat:false,done:false});
  if(knownManualPractice(s,actorId,'arcane',t)||t.arcane?.subject?.startsWith?.('original-spell-')&&plainTraining(t,'arcane')&&known.has(s.arcaneSpells?.[t.arcane.subject]?.manual)||t.arcane?.kind==='develop-application'&&personalArcaneFormula(s,actorId,t.arcane.subject))add('arcane',t,id);
  if(knownManualPractice(s,actorId,'martial',t)||t.martial?.subject?.startsWith?.('original-technique-')&&plainTraining(t,'martial')&&known.has(s.martialTechniques?.[t.martial.subject]?.knowledge))add('martial',t,id);
  const runic=t.runic,patternId=runic&&(['draft-pattern','practice-pattern'].includes(runic.kind)?runic.subject:s.runicSites?.[runic.subject]?.pattern);
  if(knownManualPractice(s,actorId,'runic',t))add('runic',t,id);
  else if(patternId?.startsWith('original-pattern-')&&known.has(s.runicPatterns?.[patternId]?.manual)){
   const creator=s.world?.entities[patternId]?.links.some(x=>x.kind==='actor'&&x.id===actorId);
   if(['draft-pattern','practice-pattern'].includes(runic.kind)||creator&&['inscribe','charge-core'].includes(runic.kind)&&runic.subject===patternId+'-site'&&!runicSignatureComplete(s,runic.subject))add('runic',t,id);
  }
  if(id.startsWith('original-pattern-')&&t.runicUse?.site&&t.context?.actorId===actorId&&t.location===a.location&&t.context.uses&&s.runicArtifacts?.[t.runicUse.site]?.owner===actorId&&!runicSignatureComplete(s,t.runicUse.site)&&!s.runicArtifacts[t.runicUse.site].personalApplications?.includes(t.runicUse.application)&&!authored.has(id))choices.push({id,source:'native-development',targetId:id,intent:'attempt',motive:'growth',priority:35,repeat:false,done:false});
 }
  // A dormant conduit may make an already chosen local duty feasible.
  // Preview only paid activation; actual selection and resolution still roll.
 const offerLatticeActivation=(id,target)=>{
   const subject=target.runic.subject,v=s.runicArtifacts?.[subject],field=v?.personalLattice;
   if(!field?.conduit||!plainTraining(target,'runic'))return;
   const planning={...s,targets:{...s.targets,[id]:target}};
   const activation=planAction(planning,{actorId,targetId:id,intent:'cultivate-runic'},principal);
   if(activation.reason)return;
   const end=s.time+activation.action.seconds,debit=activation.runic.latticeDebit;
   const preview={...s,time:end,actors:{...s.actors,[actorId]:{...a,mana:a.mana-activation.action.cost}},runicArtifacts:{...s.runicArtifacts,[subject]:{...v,charge:v.charge-debit.charge,integrity:v.integrity-debit.wear,personalLattice:{...field,until:end+120}}}};
   for(const goal of n.goals){
    const task=s.targets[goal.targetId];
    if(goal.done||goal.intent!=='attempt'||goal.inputs||task?.secret||task?.combat||task?.location!==a.location||task.context?.actorId!==actorId||!field.members.includes(task.runicUse?.site))continue;
    const request={actorId,targetId:goal.targetId,intent:'attempt'};
    if(planAction(s,request,principal).reason!=='runic-capability'||npcApplicationAlternative(s,actorId,goal.targetId,principal,applicationMethods())||planAction(preview,request,principal).reason)continue;
    add('runic',target,id,goal.motive,goal.priority);break;
   }
 };
 for(const [id,target] of localTargets)if(target.runic?.kind==='raise-personal-lattice')offerLatticeActivation(id,target);
 // A first personal vessel is an actual creative development choice.
 // A practitioner who has experienced spiritual injury may prepare for
 // future loss; a healthy or already established practitioner does not
 // repeatedly mint or raise temporary imprints while idle. Prefer an
 // authored personal expression; otherwise derive a plain individual
 // expression from a proved method, leaving its appearance open to GM authorship.
 const soul=s.souls?.[actorId],vessels=soul?.manifestations?.personalVessels;
 if(soul?.proofs.length>=9&&soul.integrity<100&&soul.integrity>0&&soul.consciousness>0){
  let offered=false;
  const offerFirstVessel=(id,target)=>{
   const p=target.soul;
   if(!plainTraining(target,'soul')||p.kind!=='manifest-soul-vessel'||vessels?.[p.subject]||p.expression?.mode||authored.has(id))return false;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
   if(planAction(planning,{actorId,targetId:id,intent:'cultivate-soul'},principal).reason)return false;
   add('soul',target,id,'growth',50);return true;
  };
  for(const [id,target] of localTargets)if(target.soul?.kind==='manifest-soul-vessel'&&offerFirstVessel(id,target)){offered=true;break;}
  if(!offered&&!Object.keys(vessels??{}).length)for(const [key,source] of Object.entries(s.targets)){
   if(!key.startsWith('original-soul-')||!key.endsWith('-prove')||source.soulAccess?.personal!==actorId||!['projection','incarnation'].includes(source.soulAccess.form))continue;
   const subject=key.slice(0,-6),name=s.world?.entities[subject]?.name;
   if(!name||!soulMethodProven(s,actorId,subject))continue;
   const expression={name:(name+' · Identity vessel').slice(0,80),appearance:'An individually shaped spiritual imprint of '+a.living.name},target={location:a.location,progress:0,soul:{law:soul.law,kind:'manifest-soul-vessel',subject,expression,seconds:6,dc:8,cost:0,su:16}};
   const id='native-training-'+hash(['soul',target]).slice(0,32);
   if(offerFirstVessel(id,target))break;
  }
 }
 // A wounded independent practitioner may use its own paid imprint.
 // No idle activation or fabricated consent. It competes with other goals.
 const offerVesselRecovery=(id,target)=>{
  if(!plainTraining(target,'soul')||target.soul.kind!=='restore-soul-vessel')return;
  const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
  if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-soul'},principal).reason)add('soul',target,id,'survival',75);
 };
 for(const [id,target] of localTargets)if(target.soul?.kind==='restore-soul-vessel')offerVesselRecovery(id,target);
 // A purposeful inventory objective may motivate an independent spatial
 // artisan to originate or reopen a personal aperture. The target itself
 // establishes the intended goods and destination; no idle storage shuffle.
 const space=s.dimensional?.[actorId];
 if(space?.pocket&&s.embodiedAscension===true&&s.dimensionalLaws[space.law]?.refinementLaw){
  const f=space.pocketForm,live=space.pocketAperture?.remaining&&space.pocketAperture.until>s.time;
  if(!live)for(const goal of rankedGoals(s,actorId)){
   const task=s.targets[goal.targetId],p=task?.dimensional;
   if(goal.done||goal.intent!=='cultivate-dimensional'||goal.inputs||task?.secret||!p?.aperture||p.subject!==space.pocket||p.law!==space.law||!['store-pocket','retrieve-pocket'].includes(p.kind)||goal.requiresKnowledge&&!known.has(goal.requiresKnowledge))continue;
   const from=p.kind==='store-pocket'?actorId:space.pocket,to=from===actorId?space.pocket:actorId,stocks=s.goods?.stocks;
   if((stocks?.[from]?.[p.item]??0)<p.amount||!stocks?.[to])continue;
   if(task.location!==a.location&&!routeToward(s,a,task.location).length)continue;
   // Only a genuinely feasible paid formation is proposed. Preview the
   // outcome on a disposable copy, including costs and the intended contact.
   const offer=(id,target)=>{
    if(!plainTraining(target,'dimensional')||target.secret||target.dimensional.kind!=='shape-pocket-aperture'||authored.has(id))return false;
    const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
    const start=planAction(planning,{actorId,targetId:id,intent:'cultivate-dimensional'},principal);if(start.reason)return false;
    const preview=structuredClone(s);preview.time+=start.action.seconds;preview.actors[actorId].mana-=start.action.cost;
    applyDimensional(preview,{actorId},start.dimensional,true);
    // Account for the ordinary routine's next due time after every
    // separate action. Follow the actual known route instead of assuming
    // arrival after the first leg. Restrict preview to plain travel; other
    // movement owners retain their own costs, consent and access rules.
    const actor=preview.actors[actorId],seen=new Set(),interval=n.routine?.interval??0;
    preview.time+=interval;
    while(task.location!==actor.location){
     if(seen.has(actor.location)||preview.time>=preview.dimensional[actorId].pocketAperture.until)return false;
     seen.add(actor.location);
     const legs=routeToward(preview,actor,task.location),id=legs[0],route=preview.targets[id];
     if(!route?.travel||Object.keys(route).some(k=>!['location','progress','travel'].includes(k)))return false;
     const leg=planAction(preview,{actorId,targetId:id,intent:'move'},principal);
     if(leg.reason||leg.travel?.to!==route.travel.to||leg.travel.journey)return false;
     actor.location=leg.travel.to;actor.mana-=leg.action.cost;preview.time+=leg.action.seconds+interval;
    }
    if(prepareDimensional(preview,{actorId},task).reason)return false;
    add('dimensional',target,id,goal.motive,goal.priority);return true;
   };
   let offered=false;
   for(const [id,target] of localTargets)if(target.dimensional?.kind==='shape-pocket-aperture'&&offer(id,target)){offered=true;break;}
   if(offered)break;
   const candidates=f?[{name:f.name,appearance:f.appearance,method:f.method}]:Object.entries(s.targets).flatMap(([id,t])=>{
    if(!id.startsWith('original-spatial-')||!id.endsWith('-prove')||t.dimensionalUse?.personal!==actorId||t.dimensionalUse.application!=='fold')return [];
    const method=id.slice(0,-6),name=s.world?.entities[method]?.name;
    return name&&spatialMethodProven(s,actorId,method)?[{name:(name+' · Pocket').slice(0,80),appearance:('An individually shaped spatial aperture of '+a.living.name).slice(0,240),method}]:[];
   });
   for(const expression of candidates){
    const forms=space.anchors.filter(k=>s.dimensionalAnchors[k]?.location===a.location).map(anchor=>({anchor,expression:{...expression,mode:'mobile'}}));
    if(f?.transfers)forms.push({expression:{...expression,mode:'interior'}});
    for(const fields of forms){
     const target={location:a.location,progress:0,dimensional:{law:space.law,kind:'shape-pocket-aperture',subject:space.pocket,seconds:4,dc:8,...fields}};
     if(offer('native-training-'+hash(['dimensional',target]).slice(0,32),target)){offered=true;break;}
    }
    if(offered)break;
   }
   if(offered)break;
  }
 }
 const portable=contextualTraining(s,actorId);
 // Actual self-restoration may motivate protective reserve anatomy.
 // Do not repeatedly grow temporary organs on quiet turns.
 const biology=s.transmutation?.[actorId];
 if(s.embodiedAscension===true&&biology?.proofs.length>=7&&s.transmutationLaws[biology.law]?.refinementLaw){
  const forms=biology.personalForms??{},body=biology.form,active=body?.signature&&body.until>s.time,health=a.living.health;
  const offer=(id,target,motive,priority)=>{
   if(authored.has(id)||!plainTraining(target,'transmutation')||target.secret)return false;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
   if(planAction(planning,{actorId,targetId:id,intent:'cultivate-transmutation'},principal).reason)return false;
   add('transmutation',target,id,motive,priority);return true;
  };
  // A known, explicitly chosen medical objective may justify cultivating
  // an outward personal nursery. Never request or infer patient assent.
  for(const goal of rankedGoals(s,actorId)){
   const task=s.targets[goal.targetId],p=task?.transmutation,c=s.genesisCare?.[p?.patient];
   if(goal.done||goal.intent!=='cultivate-transmutation'||goal.inputs||goal.requiresKnowledge&&!known.has(goal.requiresKnowledge)||task?.secret||task?.location!==a.location||!['implant-genesis-grafts','implant-genesis-reserve'].includes(p?.kind)||!p.site||p.law!==biology.law||c?.healer!==actorId||c.target!==goal.targetId||c.until<s.time+p.seconds)continue;
   const site=s.genesisSites?.[p.site],form=forms[p.subject],patient=s.actors[p.patient],prior=site?.nursery;
   if(site?.owner!==actorId||site.location!==a.location||!form?.evolves||!form.grafts||prior&&prior.foundation!==p.subject||patient?.location!==a.location||!patient.living?.health.hp)continue;
   const reserve=p.kind==='implant-genesis-reserve',needed=reserve?[p.organ]:p.injuries.map(x=>x.organ),available=[...(prior?.spares??[])],possible=[...form.organs];
   if(reserve?(s.genesisImplants?.[p.patient]?.status==='active'||patient.living.health.injuries.some(y=>y.site===p.organ)):!p.injuries.every(x=>patient.living.health.injuries.some(y=>y.id===x.id&&y.site===x.organ)))continue;
   if(!needed.every(k=>{const j=possible.indexOf(k);if(j<0)return false;possible.splice(j,1);return true;}))continue;
   if(needed.every(k=>{const j=available.indexOf(k);if(j<0)return false;available.splice(j,1);return true;}))continue;
   const expression=prior?{foundation:prior.foundation,name:prior.name,appearance:prior.appearance}:{foundation:p.subject,name:(form.name+' · Living nursery').slice(0,80),appearance:('Living architecture shaped from '+form.appearance).slice(0,240)};
   const candidates=localTargets.filter(([,t])=>t.transmutation?.kind==='shape-living-nursery'&&t.transmutation.subject===p.site&&t.transmutation.expression?.foundation===p.subject);
   const proposed={location:a.location,progress:0,transmutation:{law:biology.law,kind:'shape-living-nursery',subject:p.site,expression,seconds:8,dc:8}};
   candidates.push(['native-training-'+hash(['transmutation',proposed]).slice(0,32),proposed]);
   for(const [id,target] of candidates){
    if(authored.has(id)||!plainTraining(target,'transmutation')||target.secret)continue;
    const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}},start=planAction(planning,{actorId,targetId:id,intent:'cultivate-transmutation'},principal);
    if(start.reason||!start.transmutation?.livingNursery||!routineFits(a,goal,s.time+start.action.seconds,false))continue;
    // Feasibility only: the actual scheduler resolves growth and treatment
    // separately, with their real costs and outcomes. Include the next
    // routine interval and never treat an expired permission as usable.
    const preview=structuredClone(planning);preview.time+=start.action.seconds;preview.actors[actorId].mana-=start.action.cost;
    applyTransmutation(preview,{actorId},start.transmutation,true);
    preview.time+=n.routine?.interval??0;
    const treatment=planAction(preview,{actorId,targetId:goal.targetId,intent:goal.intent},principal);
    if(treatment.reason||!routineFits(a,goal,preview.time+treatment.action.seconds,false))continue;
    add('transmutation',target,id,goal.motive,goal.priority);break;
   }
   break;
  }
  // A recalled actual harmful kinetic contact can inspire external
  // protection rather than a medical reserve. Only the actor's own
  // recorded action outcome supplies this motive; the GM can author a
  // richer design, and other goals retain independent priority.
  if(!active&&biology.integrated?.includes('bone')&&!Object.values(forms).some(x=>x.response==='ablative')){
   const harmful=n.memory.filter(x=>x.actorId===actorId&&x.intent==='attempt'&&x.outcome==='success'&&s.targets[x.targetId]?.physical?.onSuccess?.damageKind==='kinetic');
   if(harmful.length&&Object.values(s.history).some(({result:r})=>harmful.some(x=>x.revision===r.revision)&&r.success&&-(r.health?.hpDelta??0)>=Math.max(3,Math.ceil(health.maxHp/20)))){
    let offered=false;
    for(const [id,target] of localTargets){
     const p=target.transmutation,x=p?.expression;
     if(!['grow-renewal-form','activate-metamorphosis'].includes(p?.kind)||x?.owner!==actorId||x.response!=='ablative')continue;
     if(offer(id,target,'growth',50)){offered=true;break;}
    }
    if(!offered){
     const id='carapace-'+hash([actorId,biology.law,'ablative']).slice(0,32),expression={id,owner:actorId,name:(a.living.name+' · Living carapace').slice(0,80),appearance:('Individually shaped breakaway plates of cultivated bone around '+a.living.name).slice(0,240),organs:['bone'],response:'ablative'};
     const target={location:a.location,progress:0,transmutation:{law:biology.law,kind:'grow-renewal-form',subject:'renewal-seed',expression,seconds:6,dc:8}};
     offer('native-training-'+hash(['transmutation',target]).slice(0,32),target,'growth',50);
    }
   }
  }
  if(!Object.keys(forms).length&&!active){
   const organs=[...new Set(n.memory.filter(x=>x.actorId===actorId&&x.outcome==='success'&&x.intent==='cultivate-transmutation'&&s.targets[x.targetId]?.transmutation?.kind==='restore-organ').map(x=>s.targets[x.targetId].transmutation.organ))].filter(k=>biology.integrated?.includes(k));
   let offered=false;
   for(const [id,target] of localTargets){
    const p=target.transmutation,x=p?.expression;
    if(!['grow-renewal-form','activate-metamorphosis'].includes(p?.kind)||!x||x.owner!==actorId||x.evolves||x.response||!x.organs.every(k=>organs.includes(k)))continue;
    if(offer(id,target,'growth',50)){offered=true;break;}
   }
   if(!offered)for(const organ of organs){
    const id='renewal-'+hash([actorId,biology.law,organ]).slice(0,32),expression={id,owner:actorId,name:(a.living.name+' · '+organ+' of renewal').slice(0,80),appearance:('A cultivated spare '+organ+' formed within '+a.living.name+'’s living anatomy').slice(0,240),organs:[organ]};
    const target={location:a.location,progress:0,transmutation:{law:biology.law,kind:'grow-renewal-form',subject:'renewal-seed',expression,seconds:6,dc:8}};
    if(offer('native-training-'+hash(['transmutation',target]).slice(0,32),target,'growth',50))break;
   }
  }
  if(active&&forms[body.signature]&&!forms[body.signature].evolves){
   const design=forms[body.signature];
   const candidates=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='transmutation').map(([id,x])=>[id,x.target])];
   for(const [id,target] of candidates){
    const p=target.transmutation;if(p?.subject!==body.signature)continue;
    if(p.kind==='replace-organ'&&health.injuries.some(x=>x.site===p.organ)){
     if(offer(id,target,'survival',80))break;
    }else if(p.kind==='regrow-organ'&&health.hp<health.maxHp&&design.witnessed.includes(p.organ)){
     if(offer(id,target,'survival',55))break;
    }
   }
  }
 }
 for(const [id,x] of Object.entries(portable)){
  if(x.key==='soul'&&x.target.soul.kind==='restore-soul-vessel'){offerVesselRecovery(id,x.target);continue;}
  if(knownManualPractice(s,actorId,x.key,x.target))add(x.key,x.target,id);
  else if(x.key==='runic'&&x.target.runic.kind==='raise-personal-lattice')offerLatticeActivation(id,x.target);
  // An independently developed conduit may designate its first witnessed reserve.
  // Do not repeatedly switch reserves or activate a timed lattice merely to idle.
  else if(x.key==='runic'&&x.target.runic.kind==='develop-lattice-reserve'&&!s.runicArtifacts[x.target.runic.subject]?.personalLattice?.reserve){
   const planning={...s,targets:{...s.targets,[id]:x.target}};
   if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-runic'},principal).reason)add('runic',x.target,id,'growth',25);
  }
  // Only preparatory personal work competes with other independent growth
  // goals. A costly temporary manifestation is never raised just to idle.
  else if(x.key==='arcane'&&(['refine-spell','integrate-circuit','develop-application','mature-manifestation'].includes(x.target.arcane.kind)&&personalArcaneFormula(s,actorId,x.target.arcane.subject)||['develop-projection','temper-projection'].includes(x.target.arcane.kind))||x.key==='martial'&&['refine-personal-blades','develop-personal-blades','mature-personal-blades'].includes(x.target.martial.kind)&&s.martialTechniques[x.target.martial.subject]?.personalBlade===actorId){
   const planning={...s,targets:{...s.targets,[id]:x.target}};
   if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-'+x.key},principal).reason)add(x.key,x.target,id,'growth',25);
  }
 }
 // Self-practice is an optional low-priority growth activity, not a
 // mandatory routine or a substitute for advancement proofs. Reuse a
 // previously registered contextual exercise when another actor opened it.
 if(Object.values(trainingOwners).some(owner=>s[owner]?.[actorId])){
  // Recovery availability depends only on local definitions and the
  // actor's native law, so calculate it once per discipline.
  const nativeRules=Object.entries(internalTraining).flatMap(([key,rule])=>{
   const m=s[trainingOwners[key]]?.[actorId];if(m?.law!=='foundation-'+key)return [];
   return [{key,rule,law:m.law,recovery:localTargets.some(([,r])=>plainTraining(r,key)&&r[key].law===m.law&&r[key].kind===rule.recovery)}];
  });
  const local=localTargets.flatMap(([id,t])=>nativeRules.filter(({key,rule,law,recovery})=>plainTraining(t,key)&&t[key].law===law&&rule.kinds.includes(t[key].kind)&&(id.startsWith('native-training-')||recovery)).map(({key})=>[id,{key,target:t}]));
  const funding={resource:'mana','vital-force':'vital','soul-units':'SU','spatial-resonance':'SRU','dimensional-strain':'spatial-strain','genesis-charge':'GCU','metabolic-reserve':'metabolic','regulatory-strain':'regulatory-strain','covenant-resonance':'CRU','covenant-strain':'covenant-strain'};
  const blocked=[];let ready=false;
  for(const [id,{key,target:t}] of [...local,...Object.entries(portable)]){
   if(!internalTraining[key]?.kinds.includes(t[key].kind)||authored.has(id))continue;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}},p=planAction(planning,{actorId,targetId:id,intent:'cultivate-'+key},principal);
   if(!p.reason){add(key,t,id,'growth',10);ready=true;break;}
   if(funding[p.reason])blocked.push({key,resource:funding[p.reason]});
  }
  // A real funding failure justifies a local replenishment action, not
  // free regeneration. The existing native owner checks all other costs.
  if(!ready&&blocked.length)for(const [id,t] of Object.entries(s.targets)){
   if(authored.has(id))continue;
   const d=recoveryDefinition(s,actorId,t);
   if(!d||!plainTraining(t,d.system)||!blocked.some(b=>b.resource===d.resource&&(b.key===d.system||d.resource==='mana')))continue;
   if(planAction(s,{actorId,targetId:id,intent:d.intent},principal).reason)continue;
   add(d.system,t,id,'growth',10);break;
  }
 }
 // Martial architecture advances only on earned native evidence and paid
 // Vital Force; no automatic acquisition of pathways or technique proofs.
 if(s.embodiedAscension===true&&s.martial?.[actorId]?.mc01){
  const m=s.martial[actorId],next=mcCompletionCandidates(s,actorId);
  const matches=t=>plainTraining(t,'martial')&&t.martial.law===m.law&&next.some(p=>p.kind===t.martial.kind&&p.subject===t.martial.subject);
  const candidates=[...localTargets.filter(([,t])=>matches(t)),...Object.entries(portable).filter(([,x])=>x.key==='martial'&&matches(x.target)).map(([id,x])=>[id,x.target])];
  for(const [id,t] of candidates){if(authored.has(id))continue;const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};if(planAction(planning,{actorId,targetId:id,intent:'cultivate-martial'},principal).reason)continue;add('martial',t,id,'growth',10);break;}
 }
 // Runic Orders recognise the practitioner's actual proven inscriptions.
 if(s.embodiedAscension===true&&s.runic?.[actorId]){
  const m=s.runic[actorId],next=m.order+1;
  const matches=t=>plainTraining(t,'runic')&&t.runic.law===m.law&&t.runic.kind==='advance-order'&&t.runic.subject===next;
  const candidates=[...localTargets.filter(([,t])=>matches(t)),...Object.entries(portable).filter(([,x])=>x.key==='runic'&&matches(x.target)).map(([id,x])=>[id,x.target])];
  for(const [id,t] of candidates){if(authored.has(id))continue;const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};if(planAction(planning,{actorId,targetId:id,intent:'cultivate-runic'},principal).reason)continue;add('runic',t,id,'growth',10);break;}
 }
 // Mature arcanists can choose an earned breakthrough as a voluntary
 // personal goal. Invention and existing duties retain their priority.
 if(s.arcane?.[actorId]?.circle>=5){
  const next=s.arcane[actorId].circle+1;
  const candidates=[...localTargets.filter(([,t])=>plainTraining(t,'arcane')&&t.arcane.law===s.arcane[actorId].law&&t.arcane.kind==='advance-circle'&&t.arcane.subject===next),...Object.entries(portable).filter(([,x])=>x.key==='arcane'&&x.target.arcane.kind==='advance-circle').map(([id,x])=>[id,x.target])];
  for(const [id,t] of candidates){if(authored.has(id))continue;const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};if(planAction(planning,{actorId,targetId:id,intent:'cultivate-arcane'},principal).reason)continue;add('arcane',t,id,'growth',10);break;}
 }
 // A completed personal Soul proof can be consolidated without an
 // authored objective; no automatic trial, manifestation or essence gain.
 if(s.embodiedAscension===true&&s.souls?.[actorId]?.proofs.length>=8){
  const m=s.souls[actorId],kind=soulTransformationKinds[m.proofs.length];
  // A prior practitioner may already have realised this same contextual
  // target. Reuse it instead of starving later compatible practitioners.
  const candidates=[...localTargets.filter(([,t])=>plainTraining(t,'soul')&&t.soul.law===m.law&&t.soul.kind===kind),...Object.entries(portable).filter(([,x])=>x.key==='soul'&&x.target.soul.kind===kind).map(([id,x])=>[id,x.target])];
  for(const [id,t] of candidates){
   if(authored.has(id))continue;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
   if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-soul'},principal).reason){add('soul',t,id,'growth',10);break;}
  }
 }
 // An independent Soul practitioner can pursue the next existing
 // native trial rather than waiting for a separately authored NPC goal.
 // Only necessary local presences, exact apex evidence, and finite
 // Essence for the next transformation compete as ordinary growth.
 const spirit=s.souls?.[actorId],r=spirit?.proofs.length;
 if(s.embodiedAscension===true&&r>=8&&r<18){
  const l=s.soulLaws[spirit.law],trial=r<12?soulPresenceKinds[r-8]:soulApexTrialKinds[r-12];
  const earned=r<12?(spirit.manifestations?.trials.length??0)>r-8:(spirit.apex?.trials.length??0)>r-12;
  const needed=spirit.essence<l.essenceCosts[r]?['gather-essence']:earned?[]:[trial,...(r<12?soulPresenceKinds.slice(0,r-8):[12,14].includes(r)?[...soulPresenceKinds].reverse():[])];
  for(const kind of needed){
   const next=localTargets.find(([id,t])=>!authored.has(id)&&registeredSoulTraining(s,actorId,t)&&t.soul.kind===kind&&!planAction(s,{actorId,targetId:id,intent:'cultivate-soul'},principal).reason);
   if(next){add('soul',next[1],next[0],'growth',10);break;}
  }
 }
 // Divine self-development competes with duties, invention and survival.
 // Reuse the local native planner for actual structural steps and finite
 // essence drawing; never generate another custodian's recognition.
 const firmament=s.divineFirmaments?.[actorId];
 if(firmament&&firmament.proofs.length<s.divineFirmamentLaws[firmament.law].maxRank){
  const structural=new Set(['refine-firmament','ignite-spark','open-position','open-constellation','open-firmament-batch','stabilize-circulation','petition-domain','anchor-existence']);
  const candidates=[...localTargets.filter(([,t])=>plainTraining(t,'godhood')&&t.godhood.law===firmament.law),...Object.entries(portable).filter(([,x])=>x.key==='godhood').map(([id,x])=>[id,x.target])];
  const feasible=(id,t)=>{
   if(authored.has(id))return false;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
   return !planAction(planning,{actorId,targetId:id,intent:'cultivate-godhood'},principal).reason;
  };
  const next=candidates.find(([id,t])=>t.godhood.kind==='refine-firmament'&&feasible(id,t))??candidates.find(([id,t])=>structural.has(t.godhood.kind)&&feasible(id,t));
  if(next)add('godhood',next[1],next[0],'growth',10);
  else if(!firmament.claim||firmament.claim.until<=s.time||!['pending','acknowledged'].includes(firmament.claim.status)){
   const draw=candidates.find(([id,t])=>t.godhood.kind==='draw-essence'&&feasible(id,t));
   if(draw)add('godhood',draw[1],draw[0],'growth',10);
  }
 }
 // Faithful autonomous practitioners can use the existing local
 // liturgy curriculum at a known site even without a bespoke goal.
 // The existing scheduler chooses it against all other motives.
 const sacredStudent=s.mysticism?.[actorId],sacredLaw=s.mysticismLaws?.[sacredStudent?.law];
 const sacredRequest=s.mysticismRequests?.[actorId],sacredDesign=s.targets[sacredRequest?.mission];
 if(sacredRequest?.status==='approved'&&sacredRequest.purpose==='manifestation'&&sacredDesign?.mysticism?.expression?.owner===actorId&&!authored.has(sacredRequest.mission)&&!planAction(s,{actorId,targetId:sacredRequest.mission,intent:'cultivate-mysticism'},principal).reason)add('mysticism',sacredDesign,sacredRequest.mission,'growth',45);
 // A known route that an independently chosen goal cannot traverse may
 // motivate an exact personal petition; a patron's answer remains separate.
 if(sacredStudent?.proofs.length>=5&&(!sacredRequest||['spent','declined'].includes(sacredRequest.status)||sacredRequest.until<=s.time)&&!(sacredStudent.manifestation?.remaining&&sacredStudent.manifestation.until>s.time)){
  for(const goal of rankedGoals(s,actorId)){
   const route=s.targets[goal.targetId],r=route?.travel;
   if(goal.intent!=='move'||route?.location!==a.location||!r?.knowledge||!known.has(r.knowledge)||route.secret)continue;
   const reason=planAction(s,{actorId,targetId:goal.targetId,intent:'move'},principal).reason;
   if(!['racial-capability','route-obstructed'].includes(reason))continue;
   const design=localTargets.find(([id,t])=>{const x=t.mysticism?.expression;return t.mysticism?.kind==='manifest'&&x?.owner===actorId&&t.mysticism.site===sacredStudent.vessel?.site&&(reason==='racial-capability'?r.natural?.includes(x.capability):x.capability==='bridge'&&x.route===goal.targetId);});
   if(!design)continue;
   const target={location:a.location,progress:0,mysticism:{law:sacredStudent.law,kind:'petition',purpose:'manifestation',site:design[1].mysticism.site,mission:design[0],seconds:4,dc:8}},id='native-training-'+hash(['mysticism',target]).slice(0,32);
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:target}};
   if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-mysticism'},principal).reason){add('mysticism',target,id,goal.motive,Math.min(100,goal.priority+5));break;}
  }
 }
 if(sacredLaw?.liturgyRequirements&&sacredStudent.proofs.length<sacredLaw.maxConsecration){
  const r=sacredStudent.proofs.length;
  if((sacredStudent.liturgy?.[r]??0)<sacredLaw.liturgyRequirements[r]){
   const lessons=[...localTargets,...Object.entries(portable).filter(([,x])=>x.key==='mysticism').map(([id,x])=>[id,x.target])];
   for(const [id,t] of lessons){
    if(authored.has(id)||t.mysticism?.kind!=='study-liturgy'||t.mysticism.law!==sacredStudent.law||!plainTraining(t,'mysticism'))continue;
    const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
    if(!planAction(planning,{actorId,targetId:id,intent:'cultivate-mysticism'},principal).reason){add('mysticism',t,id,'growth',10);break;}
   }
  }
 }
 // Replenish only when a known unfinished original technique needs the
 // reserve. Ordinary circulation remains a real competing action.
 const martial=s.martial?.[actorId];
 if(martial&&Object.entries(s.martialTechniques??{}).some(([id,t])=>id.startsWith('original-technique-')&&t.law===martial.law&&known.has(t.knowledge)&&!martial.depth?.techniques[id]?.proven&&martial.vital<t.vitalCost)){
  for(const [id,t] of localTargets)if(plainTraining(t,'martial')&&t.martial.law===martial.law&&t.martial.kind==='circulate')add('martial',t,id,'growth',35);
 }
 for(const t of runicEvolutionCandidates(s,actorId,{physical:false}))add('runic',t);
 for(const {key,target} of personalEvolutionCandidates(s,actorId))add(key,target,undefined,'growth',45);
 for(const {key,target:t} of personalGiftCandidates(s,actorId)){
  const kind=t[key].kind;
  if(kind==='express-gift'){
   const g=s.martialLaws[s.martial[actorId].law].traits[t.martial.subject].gift;
   if(g.kind!=='renewal'||a.living.health.hp===a.living.health.maxHp)continue;
  }
  // No pre-emptive activation of offensive/timed martial gifts in peaceful
  // routines; emergency recovery competes with other survival needs.
  if(kind==='harmonize-resonance'&&s.dimensional[actorId].strain<8)continue;
  // Do not autonomously burn a timed manifestation in a peaceful routine.
  if(['renew-manifestation','renew-spatial-authority','replenish-sanctuary','attune-essence','prepare-supreme-origin','attune-resonance-ward'].includes(kind))continue;
  // Peaceful conversion of a finite Soul essence reserve is optional
  // personal development, not a survival emergency merely because it
  // replenishes SU. Keep the native gift's actual costs and eligibility.
  const growth=['devour-essence','transmit-circuit','study-constellation','read-formula','flow-study','align-lattice-pair','align-genesis-pair','align-nexus-pair','echo-attune','parallel-contemplation','engrave-memory','open-inherited-anatomy','discern-sanctum','discern-jurisdiction'].includes(kind);
  add(key,t,undefined,growth?'growth':'survival',growth?35:55);
 }
 const arcaneInvention=npcOriginalFormula(s,actorId),runicInvention=arcaneInvention?null:npcOriginalRunic(s,actorId),martialInvention=arcaneInvention||runicInvention?null:npcOriginalMartial(s,actorId),invention=arcaneInvention??runicInvention??martialInvention??npcOriginalSoul(s,actorId,principal)??npcOriginalSpatial(s,actorId,principal)??npcOriginalGenesis(s,actorId,principal)??npcOriginalMystic(s,actorId,principal)??npcOriginalCovenant(s,actorId,principal)??npcOriginalDivine(s,actorId,principal)??npcWorkshopInvention(s,actorId,principal);
 if(invention)choices.push({id:invention.targetId,source:'native-development',targetId:invention.targetId,intent:arcaneInvention?'cultivate-arcane':runicInvention?'cultivate-runic':martialInvention?'cultivate-martial':invention.inputs?'craft':'attempt',motive:'growth',priority:25,repeat:false,done:false});
 if(!invention&&s.souls?.[actorId]&&localTargets.some(([,t])=>ordinarySoulObservation(t)&&t.context.actorId===actorId&&t.location===a.location&&t.progress>0&&t.context.uses===0)&&s.souls[actorId].proofs.length>=3){
  for(const [id,t] of localTargets)if(plainTraining(t,'soul')&&t.soul.law===s.souls[actorId].law&&t.soul.kind==='meditate')add('soul',t,id,'growth',20);
 }
 if(!invention&&s.dimensional?.[actorId]?.proofs.length>=4&&localTargets.some(([,t])=>ordinarySpatialApplication(t)&&t.context.actorId===actorId&&t.location===a.location&&t.progress>0&&t.context.uses===0)){
  for(const [id,t] of localTargets)if(plainTraining(t,'dimensional')&&t.dimensional.law===s.dimensional[actorId].law&&['recover','stabilize'].includes(t.dimensional.kind))add('dimensional',t,id,'growth',20);
 }
 const genesis=s.transmutation?.[actorId];
 if(!invention&&genesis?.proofs.includes('cellular')&&localTargets.some(([,t])=>ordinaryGenesisApplication(t)&&t.context.actorId===actorId&&t.location===a.location&&t.progress>0&&t.context.uses===0)){
  // Only offer actual paid recovery when the personal method cannot
  // currently be funded. No automatic nutrition or material acquisition.
  for(const [id,t] of localTargets){
   if(!plainTraining(t,'transmutation')||t.transmutation.law!==genesis.law)continue;
   const k=t.transmutation.kind;
   if(k==='nourish'&&genesis.metabolic<4||k==='generate-charge'&&genesis.gcu<7||k==='convert-vital'&&genesis.gcu<7&&genesis.metabolic<4||k==='regulate'&&genesis.strain>=s.transmutationLaws[genesis.law].strain-1)add('transmutation',t,id,'growth',20);
  }
  if(genesis.gcu<7&&genesis.metabolic<4)for(const [id,x] of Object.entries(portable))if(x.key==='transmutation'&&x.target.transmutation.kind==='convert-vital')add(x.key,x.target,id,'growth',20);
 }
 return {choices,targets,invention,shares,applications};
}
// An independently chosen known combat objective can survive loss of its
// original delivery instrument. Only personally proven substitutions and
// observed opponents/channels qualify, using the same composition contract.
function npcSpatialExchanges(s,a){
 const m=s.dimensional?.[a],choices=[];
 for(const v of [m?.spatialMark,m?.parallelSpatialMark]){
  if(!v)continue;
  if(spatialMarkDestination(s,a,v.id,4))choices.push({spatialExchange:v.id});
  for(const application of Object.keys(m.personalMarks?.[v.id]?.applications??{}))if(spatialMarkDestination(s,a,v.id,4,application))choices.push({spatialExchange:{mark:v.id,application}});
 }
 return choices;
}
// A return objective may use an established reference at exactly the
// same destination. No copied rewards, new knowledge or exercise proof.
function npcSpatialReturn(s,q,goal,principal,ordinary){
 const a=q.actorId,t=s.targets[goal.targetId],c=t?.combat,ctx=t?.context;
 if(!['duty','survival'].includes(goal.motive)||goal.intent!=='attempt'||goal.inputs||t?.secret||c?.kind!=='reposition'||!c.repeatable||!ctx||ctx.actorId!==a||t.location!==s.actors[a].location||Object.keys(t).some(k=>!['location','progress','context','combat'].includes(k))||Object.keys(ctx).some(k=>!['actorId','description','dc','cost','seconds','uses','requiresKnowledge','successFacts'].includes(k))||ctx.successFacts.length||ctx.requiresKnowledge.some(k=>!s.actors[a].knowledge.includes(k))||c.requires.some(k=>!['movement','focus'].includes(k))||c.reinforcement||ordinary.reason)return null;
 let best=null;
 for(const option of npcSpatialExchanges(s,a)){
  const x=composeCombat(s,a,option);if(!x||x.target.combat.to.x!==c.to.x||x.target.combat.to.y!==c.to.y||x.target.combat.from.x!==c.from.x||x.target.combat.from.y!==c.from.y)continue;
  const contextualTarget=s.targets[x.id]?undefined:x.target,planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
  const selected={...q,targetId:x.id,intent:'attempt'},planned=planAction(planning,selected,principal);
  if(planned.reason||!routineFits(s.actors[a],goal,s.time+planned.action.seconds,false)||planned.action.seconds>=ordinary.action.seconds)continue;
  if(!best||planned.action.seconds<best.planned.action.seconds||planned.action.seconds===best.planned.action.seconds&&planned.dimensional.sru<best.planned.dimensional.sru)best={goal,planned,traveling:false,q:selected,contextualTarget};
 }
 return best;
}
function npcCombatAlternatives(s,q,goal,principal,awareness){
 const t=s.targets[goal.targetId],c=t?.combat,a=q.actorId;
 if(!c?.repeatable||c.fatal||c.injury||!t.context||!Object.keys(t).every(k=>['location','progress','context','combat',...exchangeNative].includes(k)))return [];
 if(c.kind==='strike'?!awareness.threats.has(c.opponent):c.kind!=='guard'||c.mode!=='counter'||![...awareness.threats.values()].some(v=>v.kind===c.against))return [];
 const delivery=t.arcaneUse?['spellApplication','spell',t.arcaneUse.spell]:t.martialUse?['techniqueApplication','technique',t.martialUse.technique]:t.runicUse?['runicApplication','inscription',t.runicUse.site]:null;
 if(!delivery)return [];
 const [input,key,original]=delivery,base={template:goal.targetId,investment:c.investment??1,...(c.kind==='strike'?{opponent:c.opponent,tempo:c.tempo??'quick'}:{})};
 const candidates=[];
 for(const method of npcApplicationMethods(s,a)){
  if(method.input!==input||typeof method.id!=='string'||method.id===original)continue;
  const x=composeCombat(s,a,{...base,[key]:method.id},awareness);if(!x)continue;
  const contextualTarget=s.targets[x.id]?undefined:x.target,planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
  try{validateCombat(planning);validateArcane(planning);validateMartial(planning);validateRunic(planning);}catch{continue;}
  const selected={...q,intent:'attempt',targetId:x.id},planned=planAction(planning,selected,principal);
  if(planned.reason||!routineFits(s.actors[a],goal,s.time+planned.action.seconds,false))continue;
  candidates.push({goal:{...goal,targetId:x.id},planned,traveling:false,q:selected,contextualTarget});
  if(candidates.length>=16)break;
 }
 return candidates;
}
function selectNpc(s,q,principal,eligible=()=>true,contactAwareness){
 const a=s.actors[q.actorId],tactical=a.agency.combatTactics===true,strategic=!!a.agency.militaryStrategy;
 let awareness=tactical?(contactAwareness??combatAwareness(s,q.actorId)):null;
 // A restrained NPC chooses its own physical escape through the same
 // planner, not through player commands or automatic success.
 const held=activeControl(s,q.actorId),apprehensions=judicialApprehension(s,q.actorId);
 if(held){
  if(held.role==='holder'&&held.phase==='captured'&&(a.agency.personality.diligence>=60||apprehensions.includes(held.victim))){
   for(const opt of justiceOptions(s,q.actorId).filter(x=>x.kind==='admit-custody')){
    const selected={...q,targetId:opt.targetId,intent:opt.intent,inputs:opt.inputs};
    const planned=planAction(s,selected,principal),goal={id:opt.targetId,source:'justice',targetId:opt.targetId,intent:opt.intent,inputs:opt.inputs,motive:'duty',priority:95,repeat:true,done:false};
    const candidate={goal,planned,traveling:false,q:selected};
    if(!planned.reason&&routineFits(a,goal,s.time+planned.action.seconds,false)&&eligible(candidate))return candidate;
   }
  }
  const traits=a.agency.personality,h=a.living.health,injury=Math.floor(100*(h.maxHp-h.hp)/h.maxHp),fatigue=Number.isSafeInteger(h.stamina)?Math.floor(100*(h.maxStamina-h.stamina)/h.maxStamina):0;
  // An independently held person may concede even while a physical escape
  // remains possible. Do not infer consent from restraint or low reserves.
  // A preferred response can still be infeasible; the normal planner and
  // reaction window decide that. Preserve existing lawful custody choices.
  const fear=held.role==='held'?(a.agency.relationships[held.holder]?.fear??0):0;
  const concede=traits.caution+Math.floor(injury/2)+Math.floor(fatigue/2)+Math.floor(fear/2)+(held.phase==='captured'?15:0)>traits.ambition+Math.floor(traits.diligence/3)+45;
  const modes=held.role==='held'?(concede?['surrender','escape']:['escape','surrender']):held.phase==='bound'?(traits.compassion>=traits.ambition?['release']:[]):apprehensions.includes(held.victim)?(held.phase==='captured'?['maintain']:held.phase==='pinned'?['capture','maintain']:['pin','maintain']):traits.compassion>=traits.ambition?['release']:['capture','pin','disarm','maintain'];
  const options=modes.map(mode=>({control:{mode,opponent:held.role==='held'?held.holder:held.victim}}));
  for(const option of options){
   if(held.role==='holder'&&option.control.mode==='release'&&a.agency.personality.compassion<a.agency.personality.ambition)continue;
   const x=composeCombat(s,q.actorId,option,awareness);if(!x)continue;
   const contextualTarget=s.targets[x.id]?undefined:x.target,planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
   const goal={id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:20,repeat:true,done:false};
   const selected={...q,targetId:x.id,intent:'attempt'},planned=planAction(planning,selected,principal);
   const candidate={goal,planned,traveling:false,q:selected,contextualTarget};
   if(!planned.reason&&routineFits(a,goal,s.time+planned.action.seconds,false)&&eligible(candidate))return candidate;
  }
 }
 // A direct learned application can justify replenishment before its
 // first use. Only temporarily compose it; never store a failed preview.
 // Current open encounters use one candidate ranking, not the earlier
 // fallback exceptions for whichever guard or recovery happened to win.
 const openCombat=s.embodiedAscension===true&&tactical&&!strategic&&!held&&!a.wildlife&&awareness.threats.size>0&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat);
 const nativeOptions=tactical&&!a.wildlife&&awareness.threats.size?nativeCombatChoices(s,q.actorId,awareness):[];
 if(nativeOptions.length||tactical&&!a.wildlife&&s.embodiedAscension===true&&awareness.threats.size){
  const blocked=[];let ready=false;
  // Registered renewable attacks may also have costs supplied by their
  // native or equipment resolver. Preview them before ranking recovery,
  // without executing them or treating old composed receipts as choices.
  if(s.embodiedAscension===true)for(const [targetId,t] of Object.entries(s.targets)){
   if(targetId.startsWith('composed-combat-')||!observedCombatApplication(s,q.actorId,t,awareness.threats))continue;
   const p=planAction(s,{...q,targetId,intent:'attempt'},principal);
   if(!p.reason){ready=true;break;}
   blocked.push({target:t,reason:p.reason});
  }
  for(const option of ready?[]:nativeOptions){
   const x=composeCombat(s,q.actorId,option,awareness);if(!x)continue;
   const planning=s.targets[x.id]?s:{...s,targets:{...s.targets,[x.id]:x.target}};
   const p=planAction(planning,{...q,targetId:x.id,intent:'attempt'},principal);
   if(!p.reason){ready=true;break;}
   blocked.push({target:x.target,reason:p.reason});
  }
  // Existing viable direct actions do not acquire additional recovery
  // goals merely because a stronger or different option is unfunded.
  const unfunded=blocked.filter(x=>isCombatFundingFailure(x.reason));
  if(!ready&&unfunded.length)awareness={...awareness,recoveryApplications:unfunded};
  // A personally owned direct application is also evidence of a resource
  // need before depletion. Keep the ready candidates read-only.
  if(s.embodiedAscension===true)awareness={...awareness,nativeOptions};
 }
 let best=null,bestScore=-Infinity;
 const consider=(candidate,bonus=0)=>{
  if(!eligible(candidate))return;
  const planning=candidate.contextualTarget?{...s,targets:{...s.targets,[candidate.goal.targetId]:candidate.contextualTarget}}:s;
  const score=goalScore(planning,q.actorId,candidate.goal)+(tactical?tacticalAdjustment(planning,q.actorId,candidate.goal,candidate.planned,awareness):0)+strategicAdjustment(planning,q.actorId,candidate.goal,candidate.planned)+bonus;
  if(score>bestScore){bestScore=score;best=candidate;}
 };
 let methods;
 const applicationMethods=()=>methods??=npcApplicationMethods(s,q.actorId);
 const growth=tactical||strategic?{choices:[],targets:{}}:npcDevelopmentChoices(s,q.actorId,principal,applicationMethods);
 // A combat-trained Arcanist remains a practitioner between encounters.
 // Permit only peaceful Arcane preparation, not costly idle activation
 // or a general change to tactical/strategic scheduling for other paths.
 if(tactical&&!strategic&&!a.wildlife&&!awareness.threats.size&&s.embodiedAscension===true&&s.arcane?.[q.actorId]){
  const authored=new Set(a.agency.goals.filter(g=>!g.done).map(g=>g.targetId));
  const allowed=t=>t?.arcane?.law===s.arcane[q.actorId].law&&t.location===a.location&&(['refine-spell','integrate-circuit','develop-application','mature-manifestation'].includes(t.arcane.kind)&&personalArcaneFormula(s,q.actorId,t.arcane.subject)||['develop-projection','temper-projection'].includes(t.arcane.kind));
  const offer=(id,t)=>{
   if(authored.has(id)||!allowed(t))return;
   const planning=s.targets[id]?s:{...s,targets:{...s.targets,[id]:t}};
   if(planAction(planning,{actorId:q.actorId,targetId:id,intent:'cultivate-arcane'},principal).reason)return;
   if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'native-development',targetId:id,intent:'cultivate-arcane',motive:'growth',priority:25,repeat:false,done:false});
  };
  for(const [id,t] of Object.entries(s.targets))if(allowed(t)&&plainTraining(t,'arcane'))offer(id,t);
  for(const [id,x] of Object.entries(contextualTraining(s,q.actorId)))if(x.key==='arcane')offer(id,x.target);
 }
 // Local observed assailants without an authored natural attack can be
 // answered using the very same species laws and action planner. Existing
 // authored encounter goals retain priority and no new target is stored until commit.
 if(a.wildlife){
  const opponents=wildlifeDefenceOpponents(s,q.actorId);
  for(const opponent of opponents)for(const target of naturalEncounterAttacks(s,q.actorId,opponent)){
   if(Object.entries(s.targets).some(([id,t])=>!id.startsWith('composed-combat-')&&t.location===a.location&&t.context?.actorId===q.actorId&&t.combat?.opponent===opponent&&t.combat.naturalForm===target.combat.naturalForm))continue;
   const x=composedTarget(s,q.actorId,'natural-encounter',target);if(!x)continue;
   if(!s.targets[x.id])growth.targets[x.id]=x.target;
   growth.choices.push({id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:96,repeat:true,done:false});
  }
 }
 for(const target of expeditionCoverTargets(s,q.actorId)){
  const x=composedTarget(s,q.actorId,'expedition-cover',target);if(!x)continue;
  if(!s.targets[x.id])growth.targets[x.id]=x.target;
  growth.choices.push({id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:99,repeat:true,done:false});
 }
 // Local officers may attempt ordinary control of a disclosed sentenced
 // offender, but only the existing composition and physical contest decide
 // feasibility. Do not synthesize surrender or an offensive damage bonus.
 if(!held)for(const opponent of apprehensions){
  const mode=activeSurrender(s,opponent)?.recipient===q.actorId?'capture':'grapple';
  const x=composeCombat(s,q.actorId,{control:{mode,opponent}},awareness);
  if(!x)continue;
  if(!s.targets[x.id])growth.targets[x.id]=x.target;
  growth.choices.push({id:x.id,source:'justice',targetId:x.id,intent:'attempt',motive:'duty',priority:95,repeat:true,done:false});
 }
 // A projected figure or personal Release aperture is a controlled
 // apparatus, not an extra actor. An independent caster may guide it
 // when that enables a currently unavailable cast on an observed foe.
 if(tactical&&!a.wildlife&&s.embodiedAscension===true&&awareness.threats.size){
  const actorId=q.actorId,m=s.arcane?.[actorId],seen=new Set();
  for(const option of nativeOptions){
   const c=option.arcaneCast;if(!c?.opponent)continue;
   const relay=c.manifestation==='release'&&Number.isInteger(c.relay);
   if(!relay&&!c.projection)continue;
   const root=relay?m?.advanced?.release?.signature:c.projection===true?c.spell:c.projection,field=c.outlet===1?'echo':'projection';
   const slot=relay?null:['sustained','parallelSustained'].find(k=>m?.middle?.[k]?.spell===root&&m.middle[k][field]);
   const v=relay?m?.advanced?.release:slot&&m.middle[slot],design=relay&&m?.advanced?.personalReleases?.[root];
   if(relay&&(!design?.relayWitnesses?.includes(c.relay)||v.disabledOutlets?.includes(c.relay)||!s.arcaneSpells[root]?.components.includes('motion')))continue;
   const points=relay?deployedRelayPoints(v,design):null,foe=s.actors[c.opponent],to=foe?.combatCoordinates,from=relay?points[c.relay]:v?.[field];
   if(!from||!to||foe.location!==a.location||to.location!==a.location||!awareness.threats.has(c.opponent))continue;
   const cast=composeCombat(s,actorId,option,awareness);if(!cast)continue;
   const castRequest={...q,targetId:cast.id,intent:'attempt'},castPlan=state=>planAction({...state,targets:{...state.targets,[cast.id]:cast.target}},castRequest,principal);
   if(castPlan(s).reason!=='combat-out-of-reach')continue;
   // A relay is tethered to the original array. Aim toward the observed
   // foe within that tether, rather than trying to move it past the edge.
   const reach=relay?2*m.circle:projectionLimits(s,actorId,root)?.guidance??0,origin=relay?v.origin:null;
   const radius=relay?Math.hypot(to.x-origin.x,to.y-origin.y):0;
   const goal=relay&&radius>reach?{x:origin.x+(to.x-origin.x)*(reach-1)/radius,y:origin.y+(to.y-origin.y)*(reach-1)/radius}:to;
   const length=Math.hypot(goal.x-from.x,goal.y-from.y);if(!length)continue;
   for(let step=Math.min(Math.floor(length),reach);step>0;step--){
    const point={x:Math.round(from.x+(goal.x-from.x)*step/length),y:Math.round(from.y+(goal.y-from.y)*step/length)};
    const expression=relay?{index:c.relay,point}:{...point,...(field==='echo'?{outlet:1}:{})};
    const t={location:a.location,progress:0,arcane:{law:m.law,kind:relay?'guide-release-outlet':'guide-projection',subject:root,expression,seconds:relay?6:3,dc:8}};
    const id='native-training-'+hash(['arcane',t]).slice(0,32);
    if(seen.has(id))break;
    if(prepareArcane(s,{actorId},t).reason)continue;
    const planning={...s,targets:{...s.targets,[id]:t}},selected={...q,targetId:id,intent:'cultivate-arcane'},p=planAction(planning,selected,principal);
    if(p.reason)continue;
    // Preview geometry, mana and elapsed time only. Neither the planned
    // cast nor the guidance action has happened yet.
    const arcane=relay?{...m,advanced:{...m.advanced,release:{...v,outletPositions:points.map((p,i)=>i===c.relay?point:p)}}}:{...m,middle:{...m.middle,[slot]:{...v,[field]:point}}};
    const preview={...s,time:s.time+p.action.seconds,actors:{...s.actors,[actorId]:{...a,mana:a.mana-p.action.cost}},arcane:{...s.arcane,[actorId]:arcane}};
    if(castPlan(preview).reason)continue;
    seen.add(id);if(!s.targets[id])growth.targets[id]=t;growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'projection-guidance',motive:'survival',priority:20,repeat:true,done:false});break;
   }
  }
 }
 // A divided figure's missing echo is worth rebuilding only if it
 // restores a presently unavailable casting route on a known opponent.
 // The repair consumes its own turn and reserve; never grant an attack
 // or synthesize a successful roll in the preview.
 if(tactical&&!a.wildlife&&s.embodiedAscension===true&&awareness.threats.size&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const actorId=q.actorId,m=s.arcane?.[actorId],seen=new Set();
  for(const option of nativeOptions){
   const c=option.arcaneCast;if(!c?.projection||c.outlet||!c.opponent||!awareness.threats.has(c.opponent))continue;
   const root=c.projection===true?c.spell:c.projection,slot=['sustained','parallelSustained'].find(k=>m?.middle?.[k]?.spell===root&&m.middle[k].echo===null);
   const v=slot&&m.middle[slot],division=m?.middle?.personalProjections?.[root]?.division,pos=a.combatCoordinates;
   if(!v||!division||!pos||pos.location!==a.location||seen.has(root))continue;
   const current=composeCombat(s,actorId,option,awareness),echo=composeCombat(s,actorId,{arcaneCast:{...c,outlet:1}},awareness);
   if(!current||!echo)continue;
   const check=(state,cast)=>planAction({...state,targets:{...state.targets,[cast.id]:cast.target}},{...q,targetId:cast.id,intent:'attempt'},principal);
   if(check(s,current).reason!=='combat-out-of-reach')continue;
   const t={location:a.location,progress:0,arcane:{law:m.law,kind:'restore-projection-outlet',subject:root,expression:{outlet:1},seconds:6,dc:8}};
   const id='native-training-'+hash(['arcane',t]).slice(0,32),planning={...s,targets:{...s.targets,[id]:t}};
   const p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);if(p.reason)continue;
   const preview={...s,time:s.time+p.action.seconds,actors:{...s.actors,[actorId]:{...a,mana:a.mana-p.action.cost}},arcane:{...s.arcane,[actorId]:{...m,middle:{...m.middle,[slot]:{...v,echo:{x:pos.x+division.offset.x,y:pos.y+division.offset.y}}}}}};
   if(check(preview,echo).reason)continue;
   seen.add(root);if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'projection-restoration',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 // Release relay repairs are also tactical preparations, but unlike a
 // projected echo they restore a fixed aperture of the raised array.
 if(tactical&&!a.wildlife&&s.embodiedAscension===true&&awareness.threats.size&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const actorId=q.actorId,m=s.arcane?.[actorId],v=m?.advanced?.release,root=v?.signature,seen=new Set();
  if(v?.disabledOutlets?.length&&m.advanced.personalReleases?.[root]?.mode==='relay'){
   for(const option of nativeOptions){
    const c=option.arcaneCast;
    if(c?.manifestation!=='release'||!v.disabledOutlets.includes(c.relay)||!c.opponent||!awareness.threats.has(c.opponent)||seen.has(c.relay))continue;
    const check=(state,cast)=>{const x=composeCombat(state,actorId,cast,awareness);return x?planAction({...state,targets:{...state.targets,[x.id]:x.target}},{...q,targetId:x.id,intent:'attempt'},principal):{reason:'combat-composition'};};
    // A usable body cast or surviving aperture does not justify repair
    // for this same spell/opponent merely to accumulate another option.
    const {relay,...direct}=c;
    if(!check(s,{arcaneCast:direct}).reason||nativeOptions.some(x=>x.arcaneCast?.spell===c.spell&&x.arcaneCast.application===c.application&&x.arcaneCast.opponent===c.opponent&&x.arcaneCast.manifestation==='release'&&Number.isInteger(x.arcaneCast.relay)&&!v.disabledOutlets.includes(x.arcaneCast.relay)&&!check(s,x).reason))continue;
    const t={location:a.location,progress:0,arcane:{law:m.law,kind:'restore-release-outlet',subject:root,expression:{index:relay},seconds:6,dc:8}};
    const id='native-training-'+hash(['arcane',t]).slice(0,32),planning={...s,targets:{...s.targets,[id]:t}},p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);
    if(p.reason)continue;
    const restored={...v,disabledOutlets:v.disabledOutlets.filter(i=>i!==relay)};if(!restored.disabledOutlets.length)delete restored.disabledOutlets;
    const preview={...s,time:s.time+p.action.seconds,actors:{...s.actors,[actorId]:{...a,mana:a.mana-p.action.cost}},arcane:{...s.arcane,[actorId]:{...m,advanced:{...m.advanced,release:restored}}}};
    if(check(preview,option).reason)continue;
    seen.add(relay);if(!s.targets[id])growth.targets[id]=t;
    growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'projection-restoration',motive:'survival',priority:20,repeat:true,done:false});
   }
  }
 }
 // A personally inscribed World may answer a recognized active magical
 // layer. The cue comes from the opponent's observed cast, not inspection
 // of their private circuits. Keep an already effective overwrite rather
 // than repeatedly exchanging it for another target.
 if(tactical&&!a.wildlife&&s.embodiedAscension===true&&awareness.threats.size&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const actorId=q.actorId,m=s.arcane?.[actorId],w=m?.apex?.world,subject=w?.signature,rule=m?.apex?.personalWorlds?.[subject]?.layerLaw,old=w?.overwritten;
  if(rule&&w.until>s.time+6&&!(old&&arcaneLayerOverwriter(s,old.owner,old.form,arcaneLayer(s,old.owner,old.form,old.spell),actorId))){
   for(const [owner,cue] of awareness.threats){
    const contact=cue.arcaneLayerContact;if(!contact||contact.form!==rule.form)continue;
    const expression={owner,spell:contact.spell},t={location:a.location,progress:0,arcane:{law:m.law,kind:'overwrite-world-layer',subject,expression,seconds:6,dc:8}};
    const id='native-training-'+hash(['arcane',t]).slice(0,32),planning={...s,targets:{...s.targets,[id]:t}},p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);
    if(p.reason)continue;
    if(!s.targets[id])growth.targets[id]=t;
    growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'world-layer-overwrite',motive:'survival',priority:20,repeat:true,done:false});
   }
  }
 }
 // A suppressed mage may spend a turn contesting the specific known
 // inscription that blocks their own funded layer. No access to unknown
 // rival formulas or hypothetical future suppression is granted.
 if(tactical&&!a.wildlife&&s.embodiedAscension===true&&awareness.threats.size&&s.arcane?.[q.actorId]&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const registered=Object.entries(s.targets).filter(([,t])=>t.arcane?.kind==='resist-world-layer'&&!t.secret&&plainTraining(t,'arcane')).map(([id,target])=>[id,{key:'arcane',target}]);
  for(const [id,{key,target:t}] of [...registered,...Object.entries(contextualTraining(s,q.actorId))]){
   if(key!=='arcane'||t.arcane.kind!=='resist-world-layer'||!awareness.threats.has(t.arcane.expression.owner))continue;
   const planning={...s,targets:{...s.targets,[id]:t}},p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);
   if(p.reason)continue;
   if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'world-layer-resistance',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 // A rival who was actually attacked through a projected outlet can
 // attempt to cut that observed tether. Do not search current opposing
 // positions or private learned forms: stale observations simply fail
 // the native counterspell's exact-point and locality checks.
 if(tactical&&!a.wildlife&&s.embodiedAscension===true&&s.arcane?.[q.actorId]&&!a.agency.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat)){
  const m=s.arcane[q.actorId];
  for(const [owner,cue] of awareness.threats){
   const observed=cue.projectionContact;if(!observed)continue;
   const expression={owner,point:structuredClone(observed.point)},t={location:a.location,progress:0,arcane:{law:m.law,kind:'sever-projection',subject:observed.spell,expression,seconds:3,dc:8}};
   const id='native-training-'+hash(['arcane',t]).slice(0,32),planning={...s,targets:{...s.targets,[id]:t}};
   const p=planAction(planning,{...q,targetId:id,intent:'cultivate-arcane'},principal);
   if(p.reason)continue;
   if(!s.targets[id])growth.targets[id]=t;
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-arcane',tactic:'projection-severance',motive:'survival',priority:20,repeat:true,done:false});
  }
 }
 // A dormant, earned Runic conduit can restore a specific unavailable
 // combat application. Reuse the native preparation and actual application
 // planners; the hypothetical field is only a feasibility check, never a
 // committed deployment or a free attack.
 if(tactical&&!a.wildlife&&s.embodiedAscension===true&&awareness.threats.size&&s.runic?.[q.actorId]){
  const actorId=q.actorId,registered=Object.entries(s.targets).filter(([,t])=>!t.secret&&t.runic?.kind==='raise-personal-lattice'&&plainTraining(t,'runic')).map(([id,target])=>[id,{key:'runic',target}]);
  const attacks=Object.entries(s.targets).filter(([id,t])=>!t.secret&&t.context?.actorId===actorId&&t.location===a.location&&t.runicUse&&t.combat?.kind==='strike'&&awareness.threats.has(t.combat.opponent)&&t.context.requiresKnowledge.every(k=>a.knowledge.includes(k)));
  for(const [id,{key,target:t}] of [...registered,...Object.entries(contextualTraining(s,actorId))]){
   if(key!=='runic'||t.runic.kind!=='raise-personal-lattice')continue;
   const subject=t.runic.subject,v=s.runicArtifacts?.[subject],field=v?.personalLattice;
   if(!field?.conduit||v.owner!==actorId||a.agency.goals.some(g=>!g.done&&g.targetId===id))continue;
   const planning={...s,targets:{...s.targets,[id]:t}},p=planAction(planning,{...q,targetId:id,intent:'cultivate-runic'},principal);
   if(p.reason||!p.runic?.latticeDebit)continue;
   const end=s.time+p.action.seconds,debit=p.runic.latticeDebit;
   const preview={...s,time:end,actors:{...s.actors,[actorId]:{...a,mana:a.mana-p.action.cost}},runicArtifacts:{...s.runicArtifacts,[subject]:{...v,charge:v.charge-debit.charge,integrity:v.integrity-debit.wear,personalLattice:{...field,until:end+120}}}};
   const member=(site,application)=>field.members.includes(site)&&field.witnessedApplications?.[site]?.includes(application);
   const restored=attacks.filter(([targetId,task])=>{
    if(!member(task.runicUse.site,task.runicUse.application))return false;
    const request={actorId,targetId,intent:'attempt'};
    return planAction(s,request,principal).reason==='runic-capability'&&!planAction(preview,request,principal).reason;
   });
   const restores=restored.length>0||nativeOptions.some(option=>{
    const c=option.runicCast;
    if(!c||!member(c.site,c.application))return false;
    const cast=composeCombat(s,actorId,option,awareness);
    if(!cast)return false;
    const check=state=>planAction({...state,targets:{...state.targets,[cast.id]:cast.target}},{actorId,targetId:cast.id,intent:'attempt'},principal);
    return check(s).reason==='runic-capability'&&!check(preview).reason;
   });
   if(!restores)continue;
   if(!s.targets[id])growth.targets[id]=t;
   const priority=Math.max(20,...a.agency.goals.filter(g=>!g.done&&g.intent==='attempt'&&!g.inputs&&restored.some(([targetId])=>targetId===g.targetId)).map(g=>g.priority));
   growth.choices.push({id,source:'combat',targetId:id,intent:'cultivate-runic',tactic:'lattice-restoration',motive:'survival',priority,repeat:true,done:false});
  }
 }
 // Contextual and registered native preparations share the same owner.
 // Only the selected target is committed; history never changes its eligibility.
 if(tactical&&!a.wildlife&&s.embodiedAscension===true&&awareness.threats.size){
  for(const [id,{target:t}] of Object.entries(contextualTraining(s,q.actorId))){
   const goal=reactiveNativeGoal(s,q.actorId,id,t,awareness);
   if(!goal)continue;
   growth.targets[id]=t;growth.choices.push(goal);
  }
 }
 const goals=[...rankedGoals(s,q.actorId,awareness),...(!held&&!strategic?judicialPursuitGoals(s,q.actorId,routeToward):[]),...(!tactical&&!strategic?journeyProvisionGoals(s,q.actorId,routeToward):[]),...patronageGoals(s,q.actorId),...seaContinuityGoals(s,q.actorId),...estateGoals(s,q.actorId),...recruitmentGoals(s,q.actorId),...institutionalDutyGoals(s,q.actorId),...houseSuccessionGoals(s,q.actorId),...recognitionGoals(s,q.actorId),...institutionalContractGoals(s,q.actorId),...freightGoals(s,q.actorId),...growth.choices].map(goal=>({goal,score:goalScore(s,q.actorId,goal)})).sort((x,y)=>y.score-x.score||(x.goal.id<y.goal.id?-1:x.goal.id>y.goal.id?1:0));
 for(const {goal,score} of goals){
  // Optional growth must be worthwhile compared with doing nothing; no individual trait is a gate.
  if(goal.motive==='growth'&&['research','native-development'].includes(goal.source)&&score<=0)continue;
  if(!runicRoutineRelevant(s,goal))continue;
  if(tactical&&!tacticalAllowed(growth.targets[goal.targetId]?{...s,targets:{...s.targets,[goal.targetId]:growth.targets[goal.targetId]}}:s,q.actorId,goal,awareness))continue;
  const invention=growth.invention?.targetId===goal.targetId?growth.invention:null;
  const contextualTarget=growth.targets[goal.targetId],t=s.targets[goal.targetId]??invention?.state.targets[goal.targetId]??contextualTarget,destination=targetLocation(s,t);
  // A survival goal may not invent a remote starting position to qualify.
  if(t.wildlifeInstinct&&destination!==a.location)continue;
  if(a.wildlife&&t.combat?.kind==='strike'&&(!a.wildlife.aggressive&&!a.agency.memory.some(m=>m.actorId===t.combat.opponent&&['attacked-hit','attacked-miss'].includes(m.outcome))&&!wildlifeDefenceOpponents(s,q.actorId).includes(t.combat.opponent)||s.actors[t.combat.opponent].location!==a.location))continue;
  if(strategic&&(t.warfare||t.combat?.kind==='battlefield')&&destination!==a.location)continue;
  if(t.opportunity&&(!opportunityAvailable(s,a,t)||!opportunityIntent(t,goal.intent)))continue;
  const remote=destination!==a.location&&!remoteSoulAction(s,{...q,intent:goal.intent},t)&&!remoteArcaneAction(s,{...q,intent:goal.intent},t);
  // Travel on disclosed commercial or recognition opportunities without
  // simulating a distant vendor's stock or foreign official's whereabouts.
  if(remote&&(goal.source==='commerce'||goal.intent==='petition-recognition')){
   if(goal.intent==='petition-recognition'&&!recognitionPetitionReady(s,q.actorId,t))continue;
   const destinationCost=goal.source==='commerce'?t.goods.cost:t.political.cost;
   for(const targetId of routeToward(s,a,destination)){
    const step={...q,intent:'move',targetId},leg=planAction(s,step,principal);
    if(!leg.reason&&routineFits(a,goal,s.time+leg.action.seconds,true)&&a.mana-leg.action.cost>=destinationCost&&(!t.opportunity||leg.action.seconds+(t.political?.seconds??t.goods.seconds)<=t.opportunity.closesAt-s.time)){
     const candidate={goal,planned:leg,traveling:true,q:step};if(!tactical&&!strategic&&eligible(candidate))return candidate;consider(candidate);break;
    }
   }
   continue;
  }
  const hypothetical=remote?{...s,actors:{...s.actors,[q.actorId]:{...a,location:destination}}}:s;
  // A selected authored introductory goal or disclosed growth opportunity
  // may enroll an ordinary NPC just as it does a player. The same entry
  // law governs eligibility; never enroll remotely or on mere inspection.
  const entryKey=goal.intent==='attempt'&&genesisIntroduction(t,q.actorId)?'transmutation':goal.intent.startsWith('cultivate-')?goal.intent.slice(10):null;
  const entry=!remote&&!a.wildlife&&!invention&&!contextualTarget&&!goal.inputs&&(!goal.source||goal.source==='opportunity'&&goal.motive==='growth')&&['arcane','runic','martial','soul','dimensional','transmutation','covenant','mysticism'].includes(entryKey)&&!s[trainingOwners[entryKey]]?.[q.actorId]?nativeStudyEnrollment(s,q.actorId,t,entryKey):null;
  const planning=entry?.state??invention?.state??(contextualTarget?{...hypothetical,targets:{...hypothetical.targets,[goal.targetId]:contextualTarget}}:hypothetical);
  const application=goal.source==='native-development'&&growth.applications?.[goal.targetId];
  let intent=goal.intent,selected={...q,intent,targetId:goal.targetId,...(application?{inputs:application.inputs}:invention?.inputs?{inputs:invention.inputs}:goal.inputs?{inputs:goal.inputs}:{})},planned=application?.planned??planAction(planning,selected,principal);
  // A duty or personal objective is not a request to use a particular
  // formula. If the ordinary route fails, consider a personally proven
  // alternative while preserving the same goal, context and permissions.
  if(planned.reason&&!entry&&!remote&&!tactical&&!strategic&&intent==='attempt'&&!selected.inputs&&!invention&&!contextualTarget){
   const alternative=npcApplicationAlternative(s,q.actorId,goal.targetId,principal,applicationMethods());
   if(alternative){selected={...selected,inputs:alternative.inputs};planned=alternative.planned;}
  }
  if(!tactical&&!strategic&&!remote&&!entry&&!invention&&!contextualTarget&&intent==='attempt'&&!selected.inputs){
   const alternative=npcSpatialReturn(s,q,goal,principal,planned);
   if(alternative&&eligible(alternative))return alternative;
  }
  if(intent==='treat'&&planned.reason==='patient-consent-required'){
   intent='request-care';selected={...selected,intent};planned=planAction(hypothetical,selected,principal);
  }
  if(planned.reason){
   if(tactical&&!strategic&&!remote&&intent==='attempt'&&!selected.inputs&&!invention&&!contextualTarget)
    for(const candidate of npcCombatAlternatives(s,q,goal,principal,awareness))consider(candidate);
   continue;
  }
  // Native training receipts and fresh contextual recovery use the same
  // actual funding and urgency check. Authored recovery goals remain intact.
  if(tactical&&s.embodiedAscension===true&&goal.source==='combat'&&goal.targetId.startsWith('native-training-')&&!awareness.recoveryApplications?.length){
   const d=recoveryDefinition(planning,q.actorId,t);
   if(d&&recoveryUrgency(planning,q.actorId,d,planned)<35)continue;
  }
  if(goal.source==='military'&&strategicAdjustment(s,q.actorId,goal,planned)<=0)continue;
  if(goal.source==='event'&&s.time+planned.action.seconds>goal.deadline)continue;
  if(!remote){const traveling=intent!==goal.intent;if(routineFits(a,goal,s.time+planned.action.seconds,traveling)){const candidate={goal,planned,traveling,q:selected,contextualTarget,creationState:entry?.state??invention?.state,nativeEnrollment:entry?.receipt,formulaShare:growth.shares?.[goal.targetId]};if(!tactical&&!strategic&&eligible(candidate))return candidate;consider(candidate);}continue;}
  for(const targetId of routeToward(s,a,destination)){
   const step={...q,intent:'move',targetId},leg=planAction(s,step,principal);
   if(!leg.reason&&routineFits(a,goal,s.time+leg.action.seconds,true)&&a.mana-leg.action.cost>=planned.action.cost&&(!t.opportunity||leg.action.seconds+planned.action.seconds<=t.opportunity.closesAt-s.time)&&(goal.source!=='event'||leg.action.seconds+planned.action.seconds+(a.agency.routine?.interval??0)<=goal.deadline-s.time)){const candidate={goal,planned:leg,traveling:true,q:step};if(!tactical&&!strategic&&eligible(candidate))return candidate;consider(candidate);break;}
  }
 }
 // Survival, local movement and learned counters use the same candidate
 // planner as the full repertoire. Bounded and strategic scenes keep
 // their constraints; do not introduce unrestricted strikes into them.
 const survivalOptions=[],counters=[];
 const h=a.living?.health,threat=tactical&&awareness.threats.size>0;
 if(threat&&!a.wildlife){
  if(!held&&!strategic)survivalOptions.push(...npcSpatialExchanges(s,q.actorId));
  if(h.hp<=Math.floor(h.maxHp/4))for(const opponent of awareness.threats.keys())survivalOptions.push({control:{mode:'surrender',opponent}});
  if(s.embodiedAscension===true&&(Number.isSafeInteger(h.stamina)&&h.stamina<=Math.floor(h.maxStamina/4)||naturalRecovery(s,q.actorId,10,true)>0))survivalOptions.push({breathing:true});
  for(const opponent of awareness.threats.keys()){
   const blocked=awareness.history.filter(x=>x.opponent===opponent).slice(0,3).filter(x=>x.outcome==='combat-countered').length;
   if(blocked>=2)counters.push({control:{mode:'grapple',opponent}});
  }
 }
 // The selected candidate remains the one real planned transaction.
 // A composed target is only stored when this action actually commits.
 const plannedContext=(option)=>{
  const x=option.breathing?contextualBreathing(s,q.actorId):composeCombat(s,q.actorId,option,awareness);if(!x)return null;
  const contextualTarget=s.targets[x.id]?undefined:x.target,planning=contextualTarget?{...s,targets:{...s.targets,[x.id]:x.target}}:s;
  const goal={id:x.id,source:'combat',targetId:x.id,intent:'attempt',motive:'survival',priority:20,repeat:true,done:false};
  const selected={...q,targetId:x.id,intent:'attempt'},planned=planAction(planning,selected,principal);
  if(planned.reason||!routineFits(a,goal,s.time+planned.action.seconds,false)||!tacticalAllowed(planning,q.actorId,goal,awareness))return null;
  return {goal,planned,traveling:false,q:selected,contextualTarget};
 };
 // Keep bounded responses available even when another authorised
 // objective is viable. In open combat every action competes below.
 for(const option of survivalOptions){
  if(openCombat&&option.breathing)continue;
  const candidate=plannedContext(option);if(candidate)consider(candidate);
 }
 if(!openCombat&&best&&threat&&!a.wildlife){
  for(const option of [...nativeOptions.filter(x=>Object.values(x).some(v=>v&&typeof v==='object'&&v.opponent===undefined)),...counters]){
   const candidate=plannedContext(option);
   if(candidate&&['guard','control'].includes(candidate.planned.combat?.kind))consider(candidate);
  }
 }
 if((!best||openCombat)&&tactical&&!a.wildlife&&(threat||activeRecovery(s,q.actorId)||Object.keys(s.actors).some(id=>activeSurrender(s,id)?.recipient===q.actorId))){
  const options=threat?[{stance:'brace'},{stance:'evade'},...nativeOptions,...(openCombat?counters:[])]:[];
  if(activeRecovery(s,q.actorId)||threat&&(Number.isSafeInteger(h?.stamina)&&h.stamina<=Math.floor(h.maxStamina/4)||naturalRecovery(s,q.actorId,10,true)>0))options.push({breathing:true});

  // Only the recipient of a live surrender may accept it, and never
  // through a hidden private identity or a transfer of equipment ownership.
  for(const opponent of Object.keys(s.actors))if(activeSurrender(s,opponent)?.recipient===q.actorId)options.push({control:{mode:'capture',opponent}});
  // Only observed assailants, and only when the actor's own preferences
  // justify retaliation. Existing authored actions retain priority.
  if(a.agency.personality.ambition>a.agency.personality.caution){
   const id=q.actorId,enhancements=[],equipped=equipmentView(s,id).equipment?.weapon;
   // Only personally established native effects; the same composition
   // and planner check current reserves, injury, windows and disclosure.
   for(const technique of Object.keys(s.martial?.[id]?.depth?.techniques??{}).sort())
    if(knownMartialReinforcement(s,id,technique))enhancements.push({technique});
   for(const {spell} of activeSustainedCircuits(s,id,s.arcane?.[id]))if(knownArcaneReinforcement(s,id,spell))enhancements.push({spell});
   const known=new Set();
   for(const [source,t] of Object.entries(s.targets)){
    if(t.combat||!t.transmutationUse&&!t.soulAccess)continue;
    const native=knownBodilyNative(s,id,source);if(!native)continue;
    const signature=hash([native.key,t[native.key],t.context.seconds,t.context.cost,t.context.requiresKnowledge]);
    if(known.has(signature))continue;known.add(signature);enhancements.push({nativeApplication:source});
   }
   for(const opponent of awareness.threats.keys()){
    options.push({unarmed:{opponent,tempo:'quick'}},{unarmed:{opponent,tempo:'committed'}});
    if(equipped?.channel==='kinetic'&&!equipped.system){
     for(const tempo of ['quick','committed'])options.push({weapon:{opponent,tempo}});
     if(equipped.technique)options.push({weapon:{opponent,tempo:'quick',powered:true}});
    }
    for(const effect of enhancements)options.push({unarmed:{opponent,tempo:'quick',...effect}},{unarmed:{opponent,tempo:'committed',...effect}});
   }
  }

  // Reuse an actually known repeatable attack against a different observed
  // assailant. Do not copy target-bound injury, fatality or native permission;
  // composeCombat and the actual planner retain those gates.
  let retargets=0;
  for(const [template,t] of Object.entries(s.targets)){
   if(!threat||template.startsWith('composed-combat-')||t.location!==a.location||t.secret||t.context?.actorId!==q.actorId||!t.combat?.repeatable)continue;
   if(t.combat.kind==='strike'&&!t.combat.fatal&&!t.combat.injury&&t.context.requiresKnowledge.every(k=>a.knowledge.includes(k))){
    for(const opponent of awareness.threats.keys()){
     if(opponent===t.combat.opponent||retargets>=16)continue;
     const candidate={template,opponent,tempo:t.combat.tempo??'committed',investment:1};
     if(composeCombat(s,q.actorId,candidate,awareness)){options.push(candidate);retargets++;}
    }
   }
   if(t.combat.kind!=='reposition')continue;
   const pos=a.combatCoordinates;if(!pos)continue;
   const end=t.combat.to,mid={x:(pos.x+end.x)/2,y:(pos.y+end.y)/2};
   options.push({movement:{template,to:end}});
   if(Number.isSafeInteger(mid.x)&&Number.isSafeInteger(mid.y))options.push({movement:{template,to:mid}});
  }
  for(const option of options){
   const candidate=plannedContext(option);if(!candidate)continue;
   const {planned}=candidate;
   // Contextual retaliation expresses the same personality-driven
   // preference that made it a candidate. A quick strike otherwise loses
   // to kinetic brace even for a maximally ambitious, uninjured defender.
   // Use own disposition and actual injury only; no hidden enemy strength.
   const hurt=Math.floor(100*(h.maxHp-h.hp)/h.maxHp);
   const retaliation=planned.combat?.kind==='strike'?Math.floor(Math.max(0,a.agency.personality.ambition-a.agency.personality.caution-hurt)/3):0;
   const reinforcement=option.unarmed?planned.combat?.reinforcement:null;
   // Value the practitioner's own prepared force/precision improvement,
   // never an opponent's private defences. The existing tactical score
   // still subtracts owned reserve pressure and preparation time.
   const gain=reinforcement&&!reinforcement.prepaid?Math.floor(Math.min(24,2*((reinforcement.addedForce??0)+(reinforcement.addedReflexes??0)))*a.agency.personality.ambition/100):0;
   // An actual owned weapon or focus can improve delivery. Let the
   // practitioner value that improvement rather than always selecting
   // the otherwise identical bare-handed or unfocused candidate first.
   // Existing reserve pressure includes equipment wear and activation.
   const weapon=planned.combat?.weapon;
   const weaponGain=weapon?Math.floor(Math.min(24,weapon.bonus+2*weapon.precision)*a.agency.personality.ambition/100):0;
   consider(candidate,retaliation+gain+weaponGain);
  }
 }
 return best;
}
// Read-only duration of the exact registered ordinary action. The existing
// planner owns feasibility, costs and duration; no speculative resolve/RNG.
// Gameplay only calls this for its own explicitly authorised routine steps.
export function routineActionDuration(s,q,principal){
 if(!authorized(s,principal,q.actorId)||s.actors[q.actorId].agency)return {reason:'unauthorized'};
 if(q.inputs!==undefined&&!(q.intent==='interact'&&q.inputs?.purpose==='support-child'&&validDialogue(q.inputs))||q.campaignId!==s.campaignId||q.rulesVersion!==s.rulesVersion)return {reason:'scope'};
 const planned=planAction(s,q,principal);
 return planned.reason?{reason:planned.reason}:{seconds:planned.action.seconds};
}
// Scheduler only proposes a revision-bound request for an owned, due NPC.
// No clock jump, mutation, hidden RNG use or authority over player actors.
// Independent, self-contained routines may complete inside a player's elapsed
// interval. Never backdate the clock or replay passive daily owners.
// Only explicitly checked native actions can share resources at settlement;
// travel, combat and other noneligible actions retain their existing timing.
// Only newly created receipt identities and relative deadlines vary with the
// planning clock. Existing obligations, late payments and terms stay exact.
function relativeSocialPlan(p,s){
 if(!p)return p;
 const x={...p};
 if(p.loan?.kind==='issued')x.loan={...p.loan,id:'new',due:p.loan.due-s.time};
 if(p.commitment?.kind==='promised')x.commitment={...p.commitment,id:'new',due:p.commitment.due-s.time};
 if(p.mentorship?.kind==='accepted')x.mentorship={...p.mentorship,id:'new',until:p.mentorship.until-s.time};
 if(p.party?.kind==='accepted')x.party={...p.party,id:'new',revision:p.party.revision-s.revision};
 return x;
}
function settledSocialPlan(p,seconds){
 const x={...p};
 if(p.loan?.kind==='issued')x.loan={...p.loan,due:p.loan.due-seconds};
 if(p.commitment?.kind==='promised')x.commitment={...p.commitment,due:p.commitment.due-seconds};
 if(p.mentorship?.kind==='accepted')x.mentorship={...p.mentorship,until:p.mentorship.until-seconds};
 return x;
}
// A registered remote encounter can settle one ordinary combat action at
// the elapsed boundary. Do not reconstruct a fight, backdate recovery, or
// turn a player's absence into automatic victory. An involved actor may
// not perform a second overlapping action in that same interval.
function parallelEncounter(s,before,focusActor,actorId,selected,occupied,deferred){
 if(!before||!focusActor||!occupied||s.time<=before.time)return undefined;
 const {q,planned:p,goal}=selected,a=s.actors[actorId],prior=before.actors[actorId];
 const control=p.combat?.kind==='control';
 // A contextual restraint response must also have been independently
 // available at the beginning, under the very same composition contract.
 let original=before,t=before.targets[q.targetId];
 if(selected.contextualTarget){
  if(!control||!prior||!activeControl(before,actorId))return undefined;
  const x=composeCombat(before,actorId,{control:{mode:p.combat.mode,opponent:p.combat.opponent}});
  if(!x||x.id!==q.targetId||JSON.stringify(x.target)!==JSON.stringify(selected.contextualTarget))return null;
  t=x.target;original={...before,targets:{...before.targets,[q.targetId]:t}};
 }
 if(!p.combat||q.intent!=='attempt'||!t||selected.creationState||!['strike','guard','recover','team','position','control','reposition'].includes(p.combat.kind)||p.combat.mount||!Object.keys(t).every(k=>['location','progress','context','combat'].includes(k)))return undefined;
 if(!prior?.agency?.routine||a.location===s.actors[focusActor]?.location||a.location===before.actors[focusActor]?.location||a.agency.militaryStrategy||p.combat.authoritySupport)return undefined;
 const local=state=>Object.keys(state.actors).filter(id=>state.actors[id].location===a.location).sort();
 const residents=local(s),previousResidents=local(before);
 // Registered group actions and support providers must remain inside the
 // same encounter. Compare the ordinary prepared group effect at both
 // boundaries; an expired opening or cover is not recreated by elapsed time.
 const group=p.combat.group, involved=[...new Set([actorId,p.combat.ally,p.combat.opponent,group?.opening,group?.cover].filter(id=>id!==undefined))].sort();
 if(involved.some(id=>!residents.includes(id)))return undefined;
 // Only wholly autonomous remote scenes are eligible. Retain the wider
 // reservation for physical control, movement and wildlife, which can
 // alter third-party support, restraint or witness records.
 if(residents.some(id=>!s.actors[id].agency||s.actors[id].controller!=='world'||partyAgreements(s,id).length||partyAgreements(before,id).length))return undefined;
 if(JSON.stringify(previousResidents)!==JSON.stringify(residents))return null;
 const complex=['control','reposition'].includes(p.combat.kind)||residents.some(id=>s.actors[id].wildlife||before.actors[id].wildlife||s.actors[id].combatHold||before.actors[id].combatHold);
 const participants=complex?residents:involved;
 // Unrelated residents retain their own available time. All direct
 // participants and consumed support providers still require stable plans.
 if(participants.some(id=>occupied.has(id)||JSON.stringify(before.actors[id])!==JSON.stringify(s.actors[id])))return null;
 const availableFrom=Math.max(before.time,prior.agency.routine.nextAt,goal.nextAt??0);
 if(availableFrom>=s.time)return null;
 for(const id of participants){const quiet=quietPeriod(before,id,s.time-before.time,{encounter:true});if(quiet.reason||quiet.boundary)return null;}
 const initial=planAction(original,q,a.controller);
 // A fresh wound identity and a newly prepared hold deadline are relative
 // to the committing revision and the contact time, respectively.
 const comparable=(x,at=s.time)=>{
  const combat=x.combat;
  if(combat?.physical)return {...x,combat:{...combat,physical:{...combat.physical,id:"fresh-wound"}}};
  if(combat?.kind==='control'&&combat.until!==undefined)return {...x,combat:{...combat,until:combat.until-at}};
  return x;
 };
 if(initial.reason||JSON.stringify(comparable(initial,before.time))!==JSON.stringify(comparable(p)))return null;
 const {pending,...routine}=a.agency.routine;
 const signature=hash([goal,q.intent,q.targetId,comparable({...p,a:undefined}),participants.map(id=>id===actorId?{...a,agency:{...a.agency,routine}}:s.actors[id])]);
 const earliest=pending?.through===before.time&&pending.signature===signature?pending.startedAt:availableFrom;
 const start=s.time-p.action.seconds;
 if(start<earliest){
  deferred?.set(actorId,{startedAt:earliest,through:s.time,signature,nextAt:routine.nextAt});
  return null;
 }
 return {start,encounter:participants};
}
function parallelRoutine(s,before,focusActor,actorId,selected,deferred,occupied){
 if(!before||!focusActor||s.time<=before.time)return undefined;
 const a=s.actors[actorId],prior=before.actors[actorId],{goal,planned:p,q}=selected;
 if(!prior||a.location===s.actors[focusActor]?.location||a.location===before.actors[focusActor]?.location||a.wildlife||a.agency.combatTactics||a.agency.militaryStrategy||selected.creationState||selected.formulaShare||selected.contextualTarget)return undefined;
 if(!prior.agency.routine)return undefined;
 // A companion can independently choose a witnessed departure during this
 // very interval. Accept only the exact memory appended by a committed
 // concurrent leader movement, not arbitrary changes to the companion.
 let joinedDeparture;
 if(JSON.stringify(prior)!==JSON.stringify(a)){
  if(q.intent!=='move'||goal.source!=='expedition'||!occupied)return undefined;
  const m=a.agency.memory.at(-1),d=occupied.get(m?.actorId)?.departure;
  if(!d||m.outcome!=='party-departure'||m.targetId!==q.targetId||d.targetId!==q.targetId||m.revision!==d.revision)return undefined;
  if(!partyAgreements(s,actorId).some(x=>x.id===goal.id&&x.leader===m.actorId&&x.companion===actorId&&!x.beastBond))return null;
  if(JSON.stringify({...prior,agency:{...prior.agency,memory:[...prior.agency.memory,m]}})!==JSON.stringify(a))return null;
  joinedDeparture=d;
 }
 let availableFrom=Math.max(before.time,prior.agency.routine.nextAt,goal.nextAt??0,joinedDeparture?.startedAt??0);
 if(availableFrom>=s.time)return null;
 const t=before.targets[q.targetId];if(!t)return undefined;
 const key=q.intent.startsWith('cultivate-')?q.intent.slice(10):null;
 // A finite divine source can be shared, but its native plan must still
 // quote the same available gain at completion. The usage counter alone
 // is not a change to its definition. An offer is not recognition.
 const draw=key==='godhood'&&p.godhood?.kind==='draw-essence'&&Object.keys(t).every(k=>['location','progress','godhood'].includes(k));
 const offer=q.intent==='patronage'&&p.patronage?.p.kind==='offer-patronage'&&p.patronage.p.patron===actorId&&Object.keys(t).every(k=>['location','progress','patronage'].includes(k));
 // Ordinary affiliated work and institutional manufacturing use the same
 // membership, standing, objective, treasury and local depot checks as
 // personal work. Ecological harvest uses actual untracked population.
 // Already accepted freight may be delivered, but no new agreement is
 // inferred from elapsed time. Named cooperative activities require both
 // participants; combat and new offers stay on the ordinary path.
 const keys=(...allowed)=>Object.keys(t).every(k=>['location','progress',...allowed].includes(k));
 const job=p.profession&&['work','qualify','apprentice'].includes(q.intent)&&keys('profession','affiliation')&&!p.profession.hunt&&!p.profession.survey&&!p.profession.assessment&&!p.profession.p.beastTraining&&!p.profession.p.legacyHall;
 const trade=p.goods&&['buy','sell','gather','craft'].includes(q.intent)&&keys('goods','affiliation')&&!t.goods.theft&&!t.goods.rift&&!t.goods.carcass&&!t.goods.creationSupply&&!t.goods.medicineSupply&&!p.goods.creation&&!p.goods.hunt&&!p.goods.commissionSale;
 const freight=q.intent==='deliver-freight'&&p.organisation?.freight?.kind==='deliver-freight'&&keys('organisation');
 const move=q.intent==='move'&&p.travel&&!p.travel.journey&&keys('travel')&&!t.travel.rift&&!p.gateTravel&&!p.travel.mount&&!p.travel.relocation&&!p.travel.covenantPassage&&!p.travel.sacredTraversal&&!p.screen&&!p.interception&&!p.combat&&![before.actors[focusActor]?.location,s.actors[focusActor]?.location].includes(p.travel.to);
 const affiliatedPractice=q.intent==='practice'&&!!p.affiliation&&keys('affiliation');
 // A named lesson or treatment uses the existing agreement/consent owner.
 // A simple conversation has an actual independently prepared response.
 const treatment=q.intent==='treat'&&p.care?.patientId!==actorId&&keys('healthCare');
 const purpose=q.inputs?.purpose;
 const dialoguePurposes=['converse','ask','thank','apologise','offer-friendship','request-loan','repay-loan','request-household-aid','request-service','promise-service','request-mentorship','invite-party','request-expedition'];
 const conversation=q.intent==='interact'&&p.social&&!p.social.interpreter&&keys('social')&&(!q.inputs&&['greet','request-knowledge','expedition-agreement'].includes(t.social?.kind)||dialoguePurposes.includes(purpose)&&q.inputs.npcDecision===undefined);
 const careRequest=q.intent==='request-care'&&p.social&&keys('healthCare')&&!q.inputs;
 const participant=p.trainingMentorship?.mentor??(job&&p.profession.mentorship?p.profession.p.mentor.actor:treatment?p.care.patientId:(conversation||careRequest)?p.social.npcId:null);
 const other=participant?s.actors[participant]:null,slot=participant?occupied?.get(participant):undefined;
 if(participant){
  const previous=before.actors[participant];
  // Both autonomous participants must have been present and available.
  // Never fold a player, a controlled actor, or an actual encounter into remote time.
  if(!other?.agency||!previous||participant===focusActor||other.location!==a.location||!other.living?.health.hp||activeControl(s,participant)||other.agency.combatTactics||other.agency.militaryStrategy)return undefined;
  if(slot?.departure||JSON.stringify(slot?.actor??previous)!==JSON.stringify(other)||partyAgreements(s,participant).length||partyAgreements(before,participant).length)return null;
  if(slot)availableFrom=Math.max(availableFrom,slot.through);
  const quiet=quietPeriod(before,participant,s.time-before.time);
  if(quiet.reason||quiet.boundary)return null;
 }
 if(joinedDeparture&&!move)return null;
 const economic=job||trade||freight||affiliatedPractice;
 if(economic||move){
  const agreements=partyAgreements(s,actorId),priorAgreements=partyAgreements(before,actorId);
  if(agreements.length||priorAgreements.length){
   // Ordinary members move independently, following actual witnessed routes.
   // Do not infer group movement, move a mount, or settle player-party travel.
   if(!move||JSON.stringify(agreements)!==JSON.stringify(priorAgreements)||agreements.some(x=>x.beastBond||[x.leader,x.companion].some(id=>id===focusActor||!s.actors[id]?.agency||s.actors[id]?.wildlife)))return undefined;
  }
 }
 const pure=q.intent==='practice'&&keys('nativePractice')||q.intent==='rest'&&p.care?.ordinaryRest&&p.care.patientId===actorId&&keys('healthCare')||key&&p.certain&&p[key]?.sustainedRemaining>0&&keys(key);
 if(!pure&&!draw&&!offer&&!economic&&!move&&!participant)return undefined;
 // Do not carry a harvesting interval across a daily ecology transition:
 // its cohort may have migrated, starved or reproduced in the meantime.
 if(p.goods?.harvest&&Math.floor(before.time/86400)!==Math.floor(s.time/86400))return null;
 // Usage counters are not changes to action definitions. Both original
 // and current owner preparation must succeed, with identical terms.
 // Settlement always consumes the current plan, never the earlier quote.
 const terms=x=>({...x,uses:0});
 const target=x=>draw||economic||move||participant?{...x,progress:0,...(job?{profession:terms(x.profession)}:{}),...(trade?{goods:terms(x.goods)}:{}),...(freight?{organisation:terms(x.organisation)}:{})}:x;
 const plan=(x,at=s)=>({...x,...(joinedDeparture?{a:prior}:{}),t:target(x.t),...(conversation?{social:relativeSocialPlan(x.social,at)}:{}),...(job?{profession:{...x.profession,p:terms(x.profession.p)}}:{}),...(freight?{organisation:{...x.organisation,p:terms(x.organisation.p)}}:{})});
 if(JSON.stringify(target(t))!==JSON.stringify(target(p.t)))return economic||move||participant?null:undefined;
 // An existing shipment is an accepted commitment, not permission to
 // invent a new cargo or wage. Its complete terms must be unchanged.
 if(freight){const org=t.organisation.id,k=t.organisation.shipment;
  if(JSON.stringify(before.organisations?.[org]?.logistics?.shipments[k])!==JSON.stringify(s.organisations?.[org]?.logistics?.shipments[k]))return null;
 }
 if(p.affiliation){const org=p.affiliation.id;
  if(JSON.stringify(before.organisations?.[org]?.members[actorId])!==JSON.stringify(s.organisations?.[org]?.members[actorId]))return null;
 }
 const initial=planAction(before,q,a.controller);
 if(initial.reason||JSON.stringify(plan(initial,before))!==JSON.stringify(plan(p)))return economic||move||participant?null:undefined;
 const ledger=key==='soul'?'souls':key==='godhood'?'divineFirmaments':key;
 const owned=x=>offer?[x.patronages?.[actorId],x.divinities?.[actorId]]:key?x[ledger]?.[actorId]:null;
 if(JSON.stringify(owned(before))!==JSON.stringify(owned(s)))return undefined;
 const quiet=quietPeriod(before,actorId,s.time-before.time);
 if(quiet.reason||quiet.boundary)return undefined;
 // Credit only intervals actually checked by this scheduler. A changed
 // actor, goal, target, native plan or a gap in observation breaks continuity.
 const routine=a.agency.routine,{pending,...base}=routine;
 const actor={...a,agency:{...a.agency,routine:base}};
 const signature=hash([actor,goal,q.intent,q.targetId,{...plan(p),a:undefined},owned(s),...(other?[other]:[])]);
 const earliest=!slot&&pending?.through===before.time&&pending.signature===signature?pending.startedAt:availableFrom;
 // Cooperative slots are allocated forward within the elapsed window.
 // Effects still settle on the authoritative current clock, never backdated.
 const start=s.time-p.action.seconds;
 if(start<earliest){
  if(earliest<s.time)deferred?.set(actorId,{startedAt:earliest,through:s.time,signature,nextAt:routine.nextAt});
  return null;
 }
 return participant&&occupied?{start:earliest,end:earliest+p.action.seconds,participant}:start;
}
function scheduledNpc(s,principal,{focusActor,completeBy,parallelBefore,parallelFocus,deferred,occupied,encounterOnly=false}={}){
 const focus=s.actors[focusActor],companions=focus?new Set(partyAgreements(s,focusActor).filter(p=>p.leader===focusActor).map(p=>p.companion)):null;
 // A companion separated by a witnessed departure is still relevant.
 // Do not move anyone, override willingness or bypass due/feasibility.
 const relevance=id=>!focus?0:companions.has(id)?2:s.actors[id].location===focus.location?1:0;
 // Scene priority is a bounded preference in the existing due order.
 // With a one-turn budget, sufficiently overdue distant actors must still
 // be able to act. No new queue, saved cursor or extra elapsed time.
 const dueOrder=id=>s.actors[id].agency.routine.nextAt-300*relevance(id);
 const ids=Object.keys(s.actors).filter(id=>authorized(s,principal,id)&&s.actors[id].agency?.routine&&populationAdult(s,id)&&due(s.actors[id],s.time)&&(!encounterOnly||focus&&s.actors[id].location===focus.location)).sort((a,b)=>dueOrder(a)-dueOrder(b)||relevance(b)-relevance(a)||(a<b?-1:a>b?1:0));
 let requestId=`routine-${s.revision}`,i=0;
 while(Object.hasOwn(s.history,requestId))requestId=`routine-${s.revision}-${++i}`;
 for(const actorId of ids){
  if(occupied?.get(actorId)?.encounter)continue;
  const q={requestId,campaignId:s.campaignId,expectedRevision:s.revision,actorId,intent:'npc-turn',targetId:actorId,rulesVersion:s.rulesVersion};
  const selected=selectNpc(s,q,principal);
  // Do not change the NPC's chosen goal to fit an artificial time budget.
  // A goal that cannot finish before the boundary stays due for later play.
  if(selected){
   // During an actual player combat exchange, preserve the chosen NPC
   // response rather than substitute an unrelated serial world task.
   if(encounterOnly&&!selected.planned.combat&&selected.goal.source!=='combat'&&selected.goal.tactic!=='retreat'&&selected.goal.tactic!=='pursuit')continue;
   const encounter=parallelEncounter(s,parallelBefore,parallelFocus,actorId,selected,occupied,deferred);
   if(encounter===null)continue;
   if(encounter!==undefined)return {q,selected,parallelStart:encounter.start,encounter:encounter.encounter};
   const parallelStart=parallelRoutine(s,parallelBefore,parallelFocus,actorId,selected,deferred,occupied);
   if(parallelStart===null)continue;
   if(parallelStart!==undefined)return typeof parallelStart==='object'?{q,selected,parallelStart:parallelStart.start,parallelEnd:parallelStart.end,participant:parallelStart.participant}:{q,selected,parallelStart};
   if(completeBy!==undefined&&s.time>=completeBy&&parallelBefore)continue;
   // A long chosen action must not block all other due actors. Keep it
   // unchanged and due, then look for a different actor whose own choice
   // actually fits. Never substitute a lower-ranked goal for this actor.
   if(completeBy!==undefined&&selected.planned.action.seconds>completeBy-s.time)continue;
   return {q,selected};
  }
 }
 return null;
}
// Keep the read-only scheduler API for other hosts. In ordinary gameplay,
// selection and resolution happen synchronously against the same state:
// reuse the chosen plan, not a second full-world scan or validation. The
// private resolver still checks the exact request, ownership and revision.
export function nextNpcTurn(s,principal,options){validate(s);return scheduledNpc(s,principal,options)?.q??null;}
export function resolveScheduledNpcTurn(s,principal,options){
 validate(s);const next=scheduledNpc(s,principal,options);
 if(!next)return null;
 // In explicitly coarse gameplay a chosen growth exercise may occupy one
 // ordinary routine interval as a sustained session. Do not select a new
 // motive, skip routine cooldowns, or assume repeatable external effects.
 const selected=next.selected,a=s.actors[next.q.actorId],{goal,planned}=selected;
 if(next.parallelStart===undefined&&options?.calendarPassage>3600&&uint(options.completeBy)&&!selected.traveling&&!selected.creationState&&goal.motive==='growth'&&(goal.repeat&&!goal.source||goal.source==='native-development')&&!goal.cooldown){
  let span=Math.min(options.calendarPassage,a.agency.routine.interval,options.completeBy-s.time);
  if(span>planned.action.seconds&&s.actors[options.calendarActor]){
   const playerWindow=quietPeriod(s,options.calendarActor,span);
   span=playerWindow.reason?0:Math.min(span,playerWindow.seconds);
  }
  const sessions=Math.floor(span/planned.action.seconds),request={...selected.q,inputs:{sustainedSessions:sessions}};
  if(validSustained(request)){
   const extended=sustainPrepared(s,request,planned,s.time+span,true);
   if(!extended.reason&&extended.action.sustained.sessions>1&&routineFits(a,goal,s.time+extended.action.seconds,false))selected.planned=extended;
  }
 }
 // The ordinary control planner prepares a new deadline from its start
 // clock. Concurrent contact settles now, not one further action later.
 if(next.parallelStart!==undefined&&planned.combat?.kind==='control'&&planned.combat.until!==undefined)selected.planned={...planned,combat:{...planned.combat,until:planned.combat.until-planned.action.seconds}};
 const out=resolveAction(s,next.q,principal,next.parallelStart===undefined&&a.agency.combatTactics===true,selected,true,undefined,next.parallelStart,next.parallelEnd);
 if(next.encounter&&out.result.status==='committed')for(const id of next.encounter){
  options.occupied.set(id,{encounter:true,through:out.state.time,actor:out.state.actors[id]});
  options.deferred?.delete(id);
 }
 if(next.participant&&out.result.status==='committed'){
  options.occupied.set(next.participant,{through:next.parallelEnd,actor:out.state.actors[next.participant]});
  options.deferred?.delete(next.participant);
 }
 if(options?.occupied&&next.parallelStart!==undefined&&out.result.success&&out.result.movement&&out.result.departure){
  const r=out.result;
  options.occupied.set(next.q.actorId,{through:r.concurrent.completedAt,actor:out.state.actors[next.q.actorId],departure:{targetId:r.departure.targetId,revision:r.revision,startedAt:r.concurrent.startedAt}});
 }
 return out;
}
// Linux local-filesystem lock: kernel releases it when the worker exits.
export function transact(path,q,principal,options) {
 const worker=new URL('./transaction-worker.mjs',import.meta.url);
 const r=spawnSync('flock',['-n','-E','75',path+'.guard',process.execPath,worker.pathname,path],{input:JSON.stringify({q,principal,options}),encoding:'utf8',maxBuffer:16*1024*1024});
 if(r.status===75)throw Object.assign(Error('transaction busy'),{code:'EEXIST'});
 if(r.error) throw r.error;
 if(r.status!==0) throw Object.assign(Error(r.stderr||'transaction interrupted'),{code:'TRANSACTION_FAILED'});
 return JSON.parse(r.stdout);
}
export function lockedTransaction(path,q,principal,checkpoint=()=>{},operation=resolve) {
 const tmp=path+'.tmp';
 {
  const s=JSON.parse(readFileSync(path,'utf8'));validate(s);
  // The existing publication owner is always current-only. A caller
  // cannot choose a historical resolver or disable this restriction.
  const obsolete=currentRulesReason(s);
  if(obsolete)return {status:'rejected',reason:obsolete};
  const out=operation(s,q,principal),invalid=currentRulesReason(out.state);
  if(invalid)return {status:'rejected',reason:invalid};
  if(out.state!==s){
   const f=openSync(tmp,'w',0o600);
   try{writeFileSync(f,JSON.stringify(out.state));fsyncSync(f);}finally{closeSync(f);}
   checkpoint("before-rename");
   renameSync(tmp,path);
   const dir=openSync(dirname(path),'r');try{fsyncSync(dir);}finally{closeSync(dir);}
   checkpoint("after-sync");
  }
  return out.result;
 }
}
function authorized(s,principal,actorId) {
 return validId(principal) && Object.hasOwn(s.actors,actorId) && s.actors[actorId].controller===principal;
}
// Public, local ordinary opportunities for the narrator. The same planner
// checks all costs, access, stock, credentials and knowledge; no roll or
// reservations. Specialised actions retain their existing inspectors.
export function inspectLocalActions(s,actorId,principal){
 validate(s);return inspectLocalActionsPrepared(s,actorId,principal);
}
function inspectLocalActionsPrepared(s,actorId,principal){

 if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const a=s.actors[actorId],options=[];
 const disclosedSurveys=new Set(localSurveyOptions(s,actorId).map(x=>x.targetId));
 for(const [targetId,t] of Object.entries(s.targets)){
  if(Object.hasOwn(t,'secret')||t.location!==a.location||t.combat||t.opportunity&&!a.knowledge.includes(t.opportunity.knowledge))continue;
  // Local observations with an ordinary personal context are discoverable
  // without announcing their success facts or revealing native applications.
  const observation=(t.context?.actorId===actorId||t.context?.sharedSurvey===true&&!t.context.riftSurvey&&!t.context.siteSurvey)&&Object.keys(t).every(k=>['location','progress','context','physical','opportunity'].includes(k))&&Object.keys(t.context).every(k=>['actorId','description','dc','cost','seconds','uses','requiresKnowledge','minimumAttribute','successFacts','sharedSurvey'].includes(k))&&t.context.successFacts.length>0&&t.context.successFacts.some(k=>!a.knowledge.includes(k));
  const survey=disclosedSurveys.has(targetId);
  const contextualTask=t.opportunity?.intent==='attempt'&&(t.context?.actorId===actorId||t.context&&(t.context.requirements||t.context.reward||t.context.requiresCompletion||t.affiliation)&&!Object.hasOwn(t.context,'actorId'));
  const cooperative=!!t.covenantUse?.method&&t.context?.actorId===actorId;
  const training=t.martialTrial?.training===true&&t.context?.actorId===actorId;
  if(t.context&&!t.context.publicNotice&&!observation&&!survey&&!contextualTask&&!cooperative&&!training)continue;
  let intent,name;
  if(t.context?.publicNotice||observation||survey||contextualTask||cooperative||training){intent='attempt';name=t.context.description;}
  else if(t.travel){intent='move';name=s.world?.entities?.[t.travel.to]?.name??t.travel.to;}
  else if(t.profession){intent=t.profession.kind;name=t.profession.profession+' — '+intent;}
  else if(t.goods&&(['buy','sell','appraise'].includes(t.goods.kind)||t.goods.kind==='gather'&&t.goods.requiresKnowledge?.length)&&!t.goods.institution){intent=t.goods.kind;name=(t.goods.theft?'Unlawful taking · ':'')+(s.goods?.items?.[t.goods.item]?.name??'');}
  else if(t.healthCare?.kind==='rest'){intent='rest';name='Rest';}
  else continue;
  const plan=planAction(s,{actorId,targetId,intent},principal);
  if(plan.reason)continue;
  // The disclosed local offer is the one the ordinary trade planner can
  // actually fulfil. Never quote a template lot or the undiscounted base price.
  const offeredItem=t.goods?.creationSupply||t.goods?.medicineSupply?Object.keys(plan.goods.success)[0]:undefined;
  const offered=offeredItem?s.goods.items[offeredItem]:undefined,dose=t.goods?.medicineSupply&&offeredItem?craftedMedicine(s,offeredItem):null;
  const lot=offered?{item:offeredItem,quality:offered.creationRecord.quality,grade:offered.creationRecord.grade,properties:structuredClone(offered.creationRecord.properties),...(offered.material?{material:structuredClone(offered.material)}:{}),...(dose?{medicine:dose}:{})}:undefined;
  options.push({targetId,intent,name:offered?.name??name,seconds:plan.action.seconds,mana:plan.action.cost,
   ...(observation||survey||contextualTask?{kind:observation?'observation':survey?'survey':'contextual-task',...(t.physical?.onFailure?{hazardous:true}:{}),...(t.opportunity?{closesAt:t.opportunity.closesAt}:{}),...(t.context.requirements?{requirements:structuredClone(t.context.requirements)}:{}),...(t.context.reward?{reward:structuredClone(t.context.reward)}:{}),...(t.affiliation?{institution:t.affiliation.id}:{})}:{}),
   ...(training?{kind:'training',technique:t.martialUse.technique,application:t.martialUse.application,intensity:t.martialTrial.intensity,...(t.physical?.onFailure?{hazardous:true}:{})}:{}),
   ...(t.travel?{destination:t.travel.to,...(plan.travel?.journey?{journey:structuredClone(plan.travel.journey)}:{})}:{}),
   ...(t.goods?{quantity:t.goods.quantity,price:plan.goods?.quotedPrice??t.goods.price,...(lot?{lot}:{})}:{}),
   ...(t.profession?{profession:t.profession.profession,wage:t.profession.wage,fee:t.profession.fee}:{}),
  });
 }
 // Carried-item actions remain available away from the place of
 // manufacture. Preview the same exact action planner; an unregistered
 // fitting exists only in this read-only proposal until committed.
 for(const item of fieldItemView(s,actorId).portableItems??[]){
  const targetId=item.target,intent=item.intent;
  if(options.some(x=>x.targetId===targetId&&x.intent===intent))continue;
  const fitting=Object.hasOwn(s.targets,targetId)?null:contextualFitting(s,actorId,item.item,intent);
  if(!Object.hasOwn(s.targets,targetId)&&(!fitting||fitting.targetId!==targetId))continue;
  const planning=fitting?{...s,targets:{...s.targets,[targetId]:fitting.target}}:s;
  const plan=planAction(planning,{actorId,targetId,intent},principal);
  if(plan.reason)continue;
  options.push({targetId,intent,name:item.name,kind:'portable-item',item:item.item,seconds:plan.action.seconds,mana:plan.action.cost});
 }
 return {revision:s.revision,time:s.time,options};
}
// Explicit read-only discovery of genuinely feasible personal
// continuation actions. Never enumerate another soul's offers or
// display undiscovered secret opportunities.
export function continuityOptions(s,a,principal){
 validate(s);return continuityOptionsPrepared(s,a,principal);
}
function continuityOptionsPrepared(s,a,principal){

 if(!authorized(s,principal,a)||s.actors[a].agency)throw Error('unauthorized');
 const actor=s.actors[a],options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(Object.hasOwn(t,'secret'))continue;
  const p=t.estate,q={actorId:a,targetId,intent:t.ascension?.mortal===a?'ascend':'patronage'};
  if(p?.owner===a&&p.kind==='bequeath')q.intent='bequeath';
  else if(p?.beneficiary===a&&p.kind==='inherit'&&p.knowledge&&actor.knowledge.includes(p.knowledge))q.intent='inherit';
  else if(q.intent!=='ascend'&&!seaSoulAction(s,q,t))continue;
  const plan=planAction(s,q,principal);
  if(plan.reason)continue;
  options.push({targetId,intent:q.intent,kind:t.patronage?.kind??t.estate?.kind??t.ascension?.mode,seconds:plan.action.seconds,cost:plan.action.cost});
 }
 return {actorId:a,options,links:continuityLinks(s,a,principal)};
}
// Identity scope is derived from validated persistent continuity links,
// not a caller-supplied actor list or mutable session privilege.
function continuityLinks(s,a,principal){
 const links=[];
 const add=(id,kind)=>{if(authorized(s,principal,id)&&!s.actors[id].agency&&!links.some(x=>x.actorId===id))links.push({actorId:id,kind});};
 for(const [id,d] of Object.entries(s.divinities??{})){if(d.mortal===a)add(id,'divine');if(id===a&&d.mortal)add(d.mortal,'mortal');}
 for(const [id,r] of Object.entries(s.reincarnations??{})){if(id===a)add(r.body,'incarnation');if(r.body===a)add(id,'previous-incarnation');}
 return links;
}
export function continuityActorAllowed(s,root,actorId,principal){
 if(!authorized(s,principal,root)||s.actors[root].agency||!authorized(s,principal,actorId)||s.actors[actorId].agency)return false;
 const seen=new Set(),pending=[root];
 while(pending.length){
  const a=pending.pop();if(seen.has(a))continue;if(a===actorId)return true;
  seen.add(a);for(const link of continuityLinks(s,a,principal))pending.push(link.actorId);
 }
 return false;
}
// Patronage options are read-only, planner-filtered local opportunities.
// Expose the actual proposed expenditure, not another patron's reserves,
// undisclosed blessing facts or a speculative future approval.
export function inspectPatronageActions(s,actorId,principal){
 validate(s);return inspectPatronageActionsPrepared(s,actorId,principal);
}
function inspectPatronageActionsPrepared(s,actorId,principal){
if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(!t.patronage||Object.hasOwn(t,'secret')||t.location!==s.actors[actorId].location)continue;
  const intent=patronageIntent,plan=planAction(s,{actorId,targetId,intent},principal);
  if(plan.reason)continue;
  const p=plan.patronage;
  options.push({targetId,intent,kind:p.p.kind,patron:p.p.patron,seconds:plan.action.seconds,manaCost:plan.action.cost,dpCost:p.dp,deuCost:p.deu});
 }
 return {revision:s.revision,time:s.time,options};
}
// Explicit workshop inspection for the natural gameplay host. No new action
// type, material resolver, roll, discovery or reservation is introduced.
export function inspectWorkshop(s,actorId,principal,targetId,materials){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const a=s.actors[actorId],g=s.goods,inventory=goodsView(s,actorId).inventory??[],stock=g?.stocks[actorId]??{},known=ids=>(ids??[]).every(k=>a.knowledge.includes(k));
 const options=[],reproductions=localReproductions(s,actorId);
 for(const [id,t] of Object.entries(s.targets)){
  const p=t.goods;
  if((id.startsWith('original-manuscript-')||id.startsWith('original-physical-')||id.startsWith('reproduce-'))||!p||!['craft','appraise'].includes(p.kind)||p.institution||t.secret||t.location!==a.location||!p.uses||!known(p.requiresKnowledge)||!known(t.context?.requiresKnowledge)||t.context?.actorId&&t.context.actorId!==actorId||t.opportunity&&(!opportunityAvailable(s,a,t)||!opportunityIntent(t,p.kind))||t.affiliation&&prepareAffiliation(s,t,actorId)?.reason)continue;
  if(p.kind==='appraise'){
   if(!stock[p.item]||a.knowledge.includes(p.appraisal.fact))continue;
   options.push({targetId:id,intent:p.kind,name:g.items[p.item].name});
  }else{
   const r=g.recipes[p.recipe];if(!known(r.creation?.knowledge))continue;
   options.push({targetId:id,intent:p.kind,name:Object.keys(r.outputs).map(k=>g.items[k].name).join(' / ')});
  }
 }
 for(const x of reproductions)options.push({targetId:x.targetId,intent:'craft',name:g.items[x.id].name,inputs:x.inputs});
 const header={revision:s.revision,time:s.time};
 if(targetId===undefined)return {...header,options};
 const option=options.find(x=>x.targetId===targetId);
 if(!option)return {...header,ready:false,reason:'workshop-access'};
 const reproduction=reproductions.find(x=>x.targetId===targetId),copy=reproduction&&reproductionPlan(s,actorId,reproduction.inputs.reproduceDesign);if(reproduction&&!copy)return {...header,ready:false,reason:'design-reproduction'};
 const planning=copy?.state??s,p=planning.targets[targetId].goods,r=g.recipes[p.recipe];
 if(materials!==undefined&&(p.kind!=='craft'||!record(materials)||!Object.keys(materials).length||Object.keys(materials).length>32||Object.entries(materials).some(([k,v])=>!validId(k)||!validId(v)||!Object.hasOwn(stock,v)||!stock[v])))return {...header,ready:false,reason:'material-selection'};
 // All local designs use the same known, owned-lot allocator as original
 // designs and autonomous workers. Keep explicitly selected components.
 if(Object.entries(r?.creation?.alternatives??{}).some(([slot,rule])=>(Object.hasOwn(rule,'unit')||rule.component===true)&&!Object.hasOwn(materials??{},slot))){
  const selected=chooseNpcCreationMaterials(planning,r,actorId,actorId,{fixed:materials??{}});
  if(selected!==null)materials={...(materials??{}),...selected};
 }
 const data={...reproduction?.inputs,...(materials===undefined?{}:{materials:structuredClone(materials)})},inputs=Object.keys(data).length?{inputs:data}:{};
 const q={actorId,targetId,intent:option.intent,...inputs};
 const plan=planAction(planning,q,principal);
 const design=r?{slots:Object.entries(r.inputs).map(([slot,quantity])=>({slot,quantity,...(r.creation?.alternatives?.[slot]?{requirements:structuredClone(r.creation.alternatives[slot])}:{name:g.items[slot]?.name})})),tools:Object.entries(r.tools).map(([item,quantity])=>({item,name:g.items[item].name,quantity})),...(r.creation?{profession:r.creation.profession,skills:[...r.creation.skills]}:{})}:undefined;
 return {...header,...option,...inputs,...(design?{design,materials:inventory.filter(x=>x.material).map(({item,name,quantity,material})=>({item,name,quantity,material}))}:{}),ready:!plan.reason,...(plan.reason?{reason:plan.reason}:{seconds:plan.action.seconds,mana:plan.action.cost,...workshopNativeQuote(r,plan)})};
}
export function inspectOrganisationAction(s,actorId,principal,targetId,intent,inputs){
 validate(s);if(!authorized(s,principal,actorId)||s.actors[actorId].agency)throw Error('unauthorized');
 const t=s.targets[targetId],p=t?.organisation,actor=s.actors[actorId];
 if(!p||p.kind!==intent||t.secret||t.location!==actor.location||!(p.kind==='found'?actor.knowledge.includes(p.founding.knowledge):p.variable&&ownOrganisationMember(s,p.id,actorId)))return {ready:false,reason:'organisation-access'};
 const plan=planAction(s,{actorId,targetId,intent,inputs},principal);
 return plan.reason?{ready:false,reason:plan.reason}:{ready:true,revision:s.revision,targetId,intent,inputs:structuredClone(inputs),seconds:plan.action.seconds,mana:plan.action.cost,...(plan.organisation.founding?{capital:plan.organisation.founding.capital,fee:p.founding.fee}:{})};
}
function ownOrganisationMember(s,id,a){return Object.hasOwn(s.organisations[id].members,a);}
export function inspectCivicOrders(s,actorId,principal){
 validate(s);return inspectCivicOrdersPrepared(s,actorId,principal);
}
function inspectCivicOrdersPrepared(s,actorId,principal){
 if(!authorized(s,principal,actorId))throw Error('unauthorized');
 const plan=(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal);
 // Command orders are authored to the actual commander, not a public
 // catalogue of enemy intentions. The ordinary planner checks authority,
 // location, resources, diplomacy, chronology and all native restrictions.
 const actor=s.actors[actorId],militaryOptions=Object.entries(s.targets).filter(([targetId,t])=>t.warfare&&t.context?.actorId===actorId&&t.location===actor.location&&!Object.hasOwn(t,'secret')&&!plan(targetId,'attempt').reason).map(([targetId,t])=>{
  const p=t.warfare;return {targetId,intent:'attempt',kind:p.kind,description:t.context.description,seconds:t.context.seconds,...(p.campaign?{campaign:p.campaign}:{}),...(p.unit?{unit:p.unit}:{}),...(p.count!==undefined?{count:p.count}:{}),...(p.amount!==undefined?{amount:p.amount}:{}),...(p.coins!==undefined?{coins:p.coins}:{})};
 });
 const judicialOptions=justiceOptions(s,actorId,q=>!Object.hasOwn(s.targets[q.targetId],'secret')&&!planAction(s,q,principal).reason);
 return {revision:s.revision,time:s.time,settlements:civilianView(s,actorId),options:civicOptions(s,actorId,targetId=>!Object.hasOwn(s.targets[targetId],'secret')&&!plan(targetId,'attempt').reason),institutionalOptions:institutionalOptions(s,actorId,plan),militaryOptions,judicialOptions,...organisationAdministration(s,actorId)};
}
function nonemptyView(key,rows){return rows.length?{[key]:rows}:{};}
function personalMethodView(s,a,system){
 const field=system==='soul'?'soulAccess':system==='dimensional'?'dimensionalUse':'transmutationUse',prefix=system==='soul'?'original-soul-':system==='dimensional'?'original-spatial-':'original-genesis-';
 return Object.entries(s.targets).filter(([id,t])=>id.startsWith(prefix)&&id.endsWith('-prove')&&t[field]?.personal===a).map(([id,t])=>{const method=id.slice(0,-6),proved=system==='soul'?soulMethodProven(s,a,method):system==='dimensional'?spatialMethodProven(s,a,method):genesisMethodProven(s,a,method),uses=new Set(Object.values(s.history).filter(x=>x.result?.success&&x.result.personalExpression?.actorId===a&&x.result.personalExpression.method===method&&x.result.personalExpression.practical).map(x=>x.result.personalExpression.targetId));const parent=s.world.entities[method].links.find(x=>x.kind==='entity'&&x.id.startsWith(prefix))?.id,evolved=!!parent&&(system==='soul'?soulSignatureEvolution(s,a,parent,t[field].focus,t[field].form):system==='dimensional'?spatialSignatureEvolution(s,a,parent,t[field].application,t[field].routing):signatureParent(s,a,parent,field,t[field].application==='cellular'?'perceive':t[field].application==='metamorphic'?'cellular':null));return {id:method,name:s.world.entities[method].name,stage:proved?(evolved?'Evolved':'Emerging'):'Foundation',...(evolved?{evolvesFrom:parent}:{}),...(system==='soul'?{facets:[...t[field].focus],...(t[field].form?{presence:t[field].form}:{})}:system==='dimensional'?{routing:[...t[field].routing],application:t[field].application}:{coupling:{...t[field].coupling},application:t[field].application}),practicalUses:uses.size};});
}
export function view(s,actorId,principal){
 validate(s);return viewPrepared(s,actorId,principal);
}
function viewPrepared(s,actorId,principal){

 if(!authorized(s,principal,actorId)) throw Error('unauthorized');
 const a=s.actors[actorId];
 const breath=!a.agency?contextualBreathing(s,actorId):null;
 const combatState=breath&&!s.targets[breath.id]?{...s,targets:{...s.targets,[breath.id]:breath.target}}:s;
 const options=combatCatalogue(combatState,actorId,targetId=>planAction(combatState,{actorId,targetId,intent:'attempt'},principal));
 const personalRecovery=!a.agency?Object.fromEntries(Object.entries(contextualTraining(s,actorId)).filter(([,x])=>recoveryDefinition(s,actorId,x.target)).map(([id,x])=>[id,x.target])):{};
 const recoveryState=Object.keys(personalRecovery).length?{...s,targets:{...s.targets,...personalRecovery}}:s;
 const recoveryOptions=recoveryCatalogue(recoveryState,actorId,(targetId,intent)=>planAction(recoveryState,{actorId,targetId,intent},principal));
 const genesisRestoration=genesisRestorationOptions(s,actorId,(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal));
 const durability=intrinsicDurability(s,actorId),body=embodiedCapability(s,actorId);
 const inheritanceTraining=inheritanceTrainingView(s,actorId,(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal));
 // Known frontier sites are not necessarily executable right now. Apply
 // the same planner used by the ordinary host to disclosed candidates,
 // retaining a known passage's unavailable status without exposing new facts.
 const explorationReason=(targetId,intent)=>planAction(s,{actorId,targetId,intent},principal).reason;
 const localSurveys=localSurveyOptions(s,actorId).filter(x=>!explorationReason(x.targetId,'attempt'));
 const passages=localPassageOptions(s,actorId).map(x=>{const reason=x.reason??explorationReason(x.targetId,'move');return reason?{...x,available:false,reason}:x;});
 const frontier=frontierOptions(s,actorId).filter(x=>!explorationReason(x.targetId,x.intent));
 return {revision:s.revision,time:s.time,...(body.system?{embodiedCapability:body}:{}),...(genesisRestoration.length?{genesisRestoration}:{}),...(inheritanceTraining.length?{inheritanceTraining}:{}),...(options.length?{combatOptions:options}:{}),...(recoveryOptions.length?{combatRecoveryOptions:recoveryOptions}:{}),...(durability.kinetic||durability.spiritual||durability.magical?{intrinsicDurability:durability}:{}),mana:a.mana,knowledge:[...a.knowledge],...(Object.hasOwn(a,"living")?{living:livingView(a.living,s),location:a.location,...careerView(s,actorId),...skillRecognitionView(s,actorId),...audienceReputationView(s,actorId),...publishedRegisters(s,actorId),...assessmentView(s,actorId),...arenaView(s,actorId,targetId=>!planAction(s,{actorId,targetId,intent:'attempt'},principal).reason),...sponsorshipView(s,actorId),...circleView(s,actorId),...circleContestView(s,actorId),...goodsView(s,actorId),...fieldItemView(s,actorId),...organisationView(s,actorId),...politicsView(s,actorId),...justiceView(s,actorId),justiceOptions:justiceOptions(s,actorId,q=>!planAction(s,q,principal).reason),...eventView(s,actorId),...settlementView(s,actorId),...evolutionView(s,actorId),...instinctView(s,actorId),...fieldGuideView(s,actorId),...creatureTerritoryView(s,actorId),...dialogueView(s,actorId),...warfareView(s,actorId),...familyView(s,actorId),...lifecycleView(s,actorId),...divineView(s,actorId),...backgroundView(s,actorId),...immersionView(s,actorId),...martialView(s,actorId),...inheritanceView(s,actorId),...soulView(s,actorId),...nonemptyView('personalSoulExpressions',personalMethodView(s,actorId,'soul')),...arcaneView(s,actorId),...runicView(s,actorId),...dimensionalView(s,actorId),...nonemptyView('personalSpatialExpressions',personalMethodView(s,actorId,'dimensional')),...gateView(s,actorId),...transmutationView(s,actorId),...nonemptyView('personalGenesisExpressions',personalMethodView(s,actorId,'transmutation')),knownRealms:realmAtlasView(s,actorId),...nonemptyView('knownRifts',riftAtlasView(s,actorId)),...nonemptyView('researchOptions',researchOptions(s,actorId)),...nonemptyView('localSurveys',localSurveys),...nonemptyView('localPassages',passages),...nonemptyView('journeyOptions',journeyOptions(s,actorId,targetId=>explorationReason(targetId,'move'))),...nonemptyView('localNaturalRoutes',localNaturalRoutes(s,actorId,q=>!planAction(s,q,principal).reason)),...nonemptyView('frontierOptions',frontier),...nonemptyView('frontierEncounters',frontierEncounters(s,actorId)),...covenantView(s,actorId),...mysticismView(s,actorId),...godhoodView(s,actorId),...patronageView(s,actorId),...combatView(s,actorId),...nonemptyView('architectureWounds',architectureWoundView(s,actorId))}:{})};
}

 // One validated read for the gameplay host. The component inspectors keep
 // their existing authorization and knowledge checks, while direct public
 // calls still validate independently. No state or planning result is cached
 // between reads, and no caller can request an unvalidated projection.
export function gameplaySceneData(s,actorId,principal,options){
 validate(s);return gameplaySceneDataPrepared(s,actorId,principal,options);
}
function gameplaySceneDataPrepared(s,actorId,principal,{local=false,scene}={}){
 if(local&&(!authorized(s,principal,actorId)||s.actors[actorId].agency))throw Error('unauthorized');
 const data={view:viewPrepared(s,actorId,principal),world:registryView(s,principal,actorId)};
 if(local){
  data.local=inspectLocalActionsPrepared(s,actorId,principal);
  if(scene==='training')data.training=nativeProgressionOptionsPrepared(s,actorId,principal);
  if(scene==='administration')data.administration=inspectCivicOrdersPrepared(s,actorId,principal);
  if(scene==='divine'){
   data.divineTraining=nativeProgressionOptionsPrepared(s,actorId,principal).filter(x=>x.intent==='cultivate-godhood'||x.discipline==='godhood');
   data.patronage=inspectPatronageActionsPrepared(s,actorId,principal);
   data.continuity=continuityOptionsPrepared(s,actorId,principal);
  }
 }
 return data;
}

 // Reconciliation is a read of an existing exact request, never a new
 // action. Validate the current state once for both receipt and projection.
export function gameplayReceiptData(s,q,principal){
 validate(s);
 if(!q||!Object.hasOwn(s.actors,q.actorId)||s.actors[q.actorId].agency||!Object.hasOwn(s.history,q.requestId))throw Error('commit unconfirmed');
 const replay=resolveAction(s,q,principal,false,undefined,true);
 if(replay.state!==s||replay.result.status!=='committed')throw Error('commit unconfirmed');
 const receipt=replay.result,actor=q.actorId,destination=receipt.divine?.divineId??receipt.patronage?.incarnation;
 const data=gameplaySceneDataPrepared(s,actor,s.actors[actor].controller);
 const continuation=destination&&continuityOptionsPrepared(s,actor,principal).links.some(x=>x.actorId===destination)?{actorId:destination,kind:receipt.divine?'divine':'incarnation'}:undefined;
 return {receipt,data,continuation};
}

import {spendHunterCounter,settlePartyProceeds,recordPartyExpense,recordHuntContribution,beastConditioningBonus} from './adventurer-contracts.mjs';
import {enforceDivineEdict} from './godhood-advanced.mjs';
function resolveCombatImpact(n,q,t,p,success){
 const kit=spendHunterCounter(n,q.actorId,p.kit);
 const b=p.opponent,guardTarget=n.actors[b].combatGuard?.targetId,guardDefinition=n.targets[guardTarget],guardMethod=guardDefinition?.martialUse?.technique,weaponWear=spendEquipmentWear(n,p.weapon),activation=spendEquipmentActivation(n,p.weapon),hit=incomingCombat(n,p,success);let harm=null,death=null;
 const absorbed=p.counter&&hit?p.physical.onSuccess.damage-hit.onSuccess.damage-(hit.groupAbsorbed??0)-(hit.armor?.absorbed??0):0;
 if(guardMethod&&absorbed>0&&!guardDefinition.combat.redirect)witnessBladeConcept(n,b,guardMethod,'ward');
 const captured=guardMethod&&p.counter?.against==='kinetic'&&!guardDefinition.combat.redirect?captureBladeForce(n,b,guardMethod,absorbed,p.counter.capacity):null;
 let reflection;
 // Return only actual intercepted force within the already paid exchange.
 // No recursive attacks, copied wounds, or additional resource payment.
 if(guardDefinition?.combat?.redirect===true&&p.counter?.against==='kinetic'&&absorbed>=2&&n.actors[q.actorId].living?.health.hp>0){
  const output=Math.floor(absorbed/2),physical={id:'reflection-'+n.revision+'-'+guardTarget,onSuccess:{damage:output,damageKind:'kinetic'}},returned=incomingCombat(n,{opponent:q.actorId,physical},true);
  const reflectedHarm=resolveIncomingDamage(n,q.actorId,{location:t.location,combatImpact:true},returned,true,{targetId:guardTarget}).health;
  reflection={output,damage:Math.max(0,-(reflectedHarm?.hpDelta??0)),...(reflectedHarm?.incapacitated?{incapacitated:true}:{})};
  if(reflection.damage>0)witnessBladeConcept(n,b,guardMethod,'redirection');
  observeCombat(n,q.actorId,b,guardTarget,true,reflectedHarm);
 }
 const refraction=hit?refractDomainContact(n,q.actorId,b,p.contact?.origin,hit,p.committedContactMana??0):null;
 if(hit){const scene={location:t.location,combatImpact:true,...(t.combat.kind==='strike'&&t.soulAccess?.chorus?{chorusContact:{owner:q.actorId,id:t.soulAccess.chorus,...(t.soulAccess.chorusApplication?{application:t.soulAccess.chorusApplication}:{})}}:{}),...(p.committedContactMana?{committedContactMana:p.committedContactMana}:{}),...(p.committedContactSU?{committedContactSU:p.committedContactSU}:{}),...(p.committedBlade?{committedBlade:p.committedBlade}:{}),committedContactCRU:p.committedContactCRU??0,committedContactCovenantStrain:p.committedContactCovenantStrain??0,committedContactSacredUses:p.committedContactSacredUses??0,committedContactSanctificationUses:p.committedContactSanctificationUses??0,committedContactDivineUses:p.committedContactDivineUses??0,...(p.breach?{tacticalBreach:p.breach}:{})};harm=resolveIncomingDamage(n,b,scene,refraction.physical,true,{dimensionalWard:p.ward,biologicalProtection:p.biological,targetId:q.targetId}).health;
  death=recordDeath(n,b,q.targetId,harm);if(death)removeWildDeath(n,b);const soul=retainSoul(n,b,death,p.committedContactSU??0);retainCovenantSpirit(n,b,death,soul);
 }
 const edict=enforceDivineEdict(n,q.actorId,b,p.weapon,t.combat.damageKind,success);
 observeCombat(n,b,q.actorId,q.targetId,success,harm,p.guard,t.arcaneUse?.projection&&p.contact?.origin?{spell:t.arcaneUse.projection===true?t.arcaneUse.spell:t.arcaneUse.projection,index:t.arcaneUse.outlet??0,point:p.contact.origin}:undefined);
 return {harm,report:{kind:'strike',...(captured?{capturedForce:captured}:{}),...(p.releasedForce?{releasedForce:p.releasedForce}:{}),...(edict?{divineEdict:edict}:{}),opponent:b,hit:success,...(p.controlledForce?{controlledForce:{...p.controlledForce,output:p.bodilyOutput}}:{}),...(p.reinforcement?{reinforcement:p.reinforcement}:{}),...(p.contact?{contact:p.contact}:{}),...(kit?{hunterKit:kit}:{}),guard:p.guard,damage:Math.max(0,-(harm?.hpDelta??0)),...(reflection?{reflection}:{}),...(refraction?.screens?{domainRefraction:refraction.screens}:{}),...(p.weapon?{weapon:{item:p.weapon.item,bonus:p.weapon.bonus,precision:p.weapon.precision,...(p.weapon.bodilyForce?{bodilyForce:p.weapon.bodilyForce}:{}),...(weaponWear?{integrity:weaponWear}:{}),...(activation?{activation}:{})}}:{}),...(hit?.armor?{armor:hit.armor}:{}),...(p.opening?{opening:true}:{}),...(p.authorityContest?{authorityContest:p.authorityContest}:{}),...(p.domainContest?{domainContest:p.domainContest}:{}),...(p.authorityPressure?{authorityPressure:p.authorityPressure}:{}),...(p.authoritySupport?{authoritySupport:p.authoritySupport}:{}),...(p.counter?{counter:{system:p.counter.system,absorbed:hit?p.physical.onSuccess.damage-hit.onSuccess.damage-(hit.groupAbsorbed??0)-(hit.armor?.absorbed??0):0}}:{}),...(p.group?{coordination:{...p.group,absorbed:hit?.groupAbsorbed??0}}:{}),...(harm?.combatMitigation?{impact:{output:p.physical.onSuccess.damage,guardAndCover:p.physical.onSuccess.damage-hit.onSuccess.damage-(hit.armor?.absorbed??0),...(hit.armor?{equipmentAbsorbed:hit.armor.absorbed}:{}),nativeAbsorbed:harm.combatMitigation.absorbed+(refraction.screens??[]).reduce((sum,x)=>sum+x.absorbed,0),delivered:harm.combatMitigation.delivered,excess:Math.max(0,harm.combatMitigation.delivered+harm.hpDelta)}}:{}),...(harm?.intrinsicProtection?{intrinsicProtection:harm.intrinsicProtection}:{}),...(harm?.manaBarrier?{manaBarrier:harm.manaBarrier}:{}),...(harm?.spiritualWard?{spiritualWard:harm.spiritualWard}:{}),...(harm?.dimensionalWard?{dimensionalWard:harm.dimensionalWard}:{}),...(harm?.covenantProtection?{covenantProtection:harm.covenantProtection}:{}),...(harm?.divineManifestation?{divineManifestation:harm.divineManifestation}:{}),...(harm?.sacredProtection?{sacredProtection:harm.sacredProtection}:{}),...(harm?.votiveContact?{votiveContact:harm.votiveContact}:{}),...(harm?.metamorphicRenewal?{metamorphicRenewal:harm.metamorphicRenewal}:{}),...(harm?.soulDamage?.chorus?{soulChorus:harm.soulDamage.chorus}:{}),...(harm?.biologicalProtection?{biologicalProtection:{absorbed:harm.biologicalProtection.absorbed,...(harm.biologicalProtection.adaptation?{adaptation:harm.biologicalProtection.adaptation}:{})}}:{}),...(harm?.evolvedProtection?{evolvedProtection:harm.evolvedProtection}:{}),...(harm?.architectureTrauma?{architectureTrauma:{system:harm.architectureTrauma.system,injury:true}}:{}),...(harm?.incapacitated?{incapacitated:true}:{}),...(harm?.injuryId?{injury:true}:{}),...(death?{fatal:true}:{})}};
}
// Shared incoming-damage resolution; actor-targeted strikes and ordinary hazards use identical health and native defense owners.
function resolveIncomingDamage(n,actorId,t,physical,success,{grand,dimensionalWard,biologicalProtection,patronageEffect,care,targetId}={}){
 const racial=racialProtection(n.actors[actorId].living,physical,success,n);
 const evolved=evolvedProtection(n,actorId,racial.plan,success);
 const body=physical?bodyProtection(n,actorId,t,evolved.plan,success):null;
 const apex=physical?apexProtection(n,actorId,t,body.plan,success):null;
 const heritage=physical?heritageProtection(n,actorId,t,apex.plan,success):null;
 const shielding=physical?shieldPhysical(n,actorId,t,heritage.plan,success):null;
 const supreme=physical?supremeProtection(n,actorId,t,shielding.plan,success):null;
 const integrity=physical?integrityProtection(n,actorId,t,supreme.plan,success):null;
 const formationEffect=grand?applyGrandAccess(n,grand,integrity?.plan,success):null;
 const ward=applyDimensionalWard(n,actorId,dimensionalWard,formationEffect?.plan??integrity?.plan,success,t);
 const biological=applyBiologicalProtection(n,actorId,biologicalProtection,ward.plan,success,t);
 const divineProtection=applyPatronageEffect(n,patronageEffect,biological.plan,success);
 const resonant=protectCovenantExposure(n,actorId,t,divineProtection.plan,success);
 const sacred=protectSacredExposure(n,actorId,t,resonant.plan,success);
 const firmament=protectDivineManifestation(n,actorId,t,sacred.plan,success);
 const spiritualWard=applySpiritualWard(n,actorId,t,firmament.plan,success);
 const manaBarrier=applyManaBarrier(n,actorId,t,spiritualWard.plan,success);
 const intrinsic=applyIntrinsicDurability(n,actorId,t,manaBarrier.plan,success,manifestationResistance(n,actorId,manaBarrier.plan?.[success?'onSuccess':'onFailure']?.damageKind));
 const transition=turnBodyForm(n,actorId,intrinsic.report,intrinsicDurability(n,actorId).kinetic,t.committedBlade);
 if(transition)intrinsic.report.transition=transition;
 let effectivePhysical=intrinsic.plan;
 // A fully stopped combat impact cannot carry an authored wound through a
 // native protection that historically preserved injury tags on hazards.
 const key=success?'onSuccess':'onFailure',final=effectivePhysical?.[key];
 if(t.combatImpact&&final?.damage===0&&(final.injury||final.fatal))effectivePhysical={...effectivePhysical,[key]:{...final,injury:undefined,fatal:false}};
 const votive=care?{plan:effectivePhysical}:protectVotiveContact(n,actorId,t,effectivePhysical,success);effectivePhysical=votive.plan;
 const renewal=care?{plan:effectivePhysical}:replaceInjuredOrgan(n,actorId,effectivePhysical,success);effectivePhysical=renewal.plan;
 const health=care?applyCare(n,targetId,care):physical?applyPhysical(n.actors[actorId],effectivePhysical,success):null;
 if(health&&renewal.report)health.metamorphicRenewal=renewal.report;
 if(health&&votive.report)health.votiveContact=votive.report;
 const soulDamage=soulAfter(n,actorId,t,effectivePhysical,success,health);if(soulDamage)health.soulDamage=soulDamage;
 const trauma=applyArchitectureTrauma(n,actorId,t,effectivePhysical,success,health);if(trauma)health.architectureTrauma=trauma;
 if(health&&evolved.report)health.evolvedProtection=evolved.report;
 if(health&&racial.report)health.racialProtection=racial.report;
 if(health&&intrinsic.report)health.intrinsicProtection=intrinsic.report;
 if(health&&t.combatImpact){const incoming=physical?.[key]?.damage??0,delivered=effectivePhysical?.[key]?.damage??0;health.combatMitigation={absorbed:Math.max(0,incoming-delivered),delivered};}
 if(health&&resonant.report)health.covenantProtection=resonant.report;
 if(health&&sacred.report)health.sacredProtection=sacred.report;
 if(health&&firmament.report)health.divineManifestation=firmament.report;
 if(health&&spiritualWard.report)health.spiritualWard=spiritualWard.report;
 if(health&&manaBarrier.report)health.manaBarrier=manaBarrier.report;
 if(health&&biological.report)health.biologicalProtection=biological.report;
 if(health&&ward.report)health.dimensionalWard=ward.report;
 if(health&&supreme?.absorbed)health.supremeProtection=supreme.effects;
 if(physical&&n.martial?.[actorId]){const reactions=supremeAfter(n,actorId,t,effectivePhysical,success,health,martialCapacity(n,actorId));if(reactions.length)health.supremeReactions=reactions;}
 if(health&&integrity?.constitution){health.injuryPreventedBy=integrity.constitution;if(integrity.vitalDelta)health.integrityVitalDelta=integrity.vitalDelta;}
 if(health&&apex?.absorbed)health.apexAbsorbed=apex.absorbed;
 if(health&&heritage?.absorbed)health.heritageAbsorbed=heritage.absorbed;
 if(health&&body?.absorbed)health.bodyAbsorbed=body.absorbed;
 if(health&&shielding?.absorbed)health.qiAbsorbed=shielding.absorbed;
 return {health,formationEffect,divineProtection};
}
