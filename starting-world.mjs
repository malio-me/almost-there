import {initialiseMilitaryFunds,ensureMilitaryControls} from './economic-funding.mjs';
import {cultivationGoods} from './cultivation-aids.mjs';
import {eraCivilisationPlans,eraCivilisationLand,eraCivilisationSociety,eraCommercialBatches,eraTraditionBatches,eraRemnantBatches,eraLineageBatches,eraSacredBatches,eraTransitionBatches} from './historical-civilisations.mjs';
import {frontierEra,eraCivicInstitutions,eraConflictBatch} from './historical-societies.mjs';
import {chooseHistoricalEra,applyEraDefinitions,applyLocalEraDefinitions,regionalEra,scopedEra,historicalWorldBatch,historicalOriginBatches,eraMasterBatches} from './historical-eras.mjs';
import {enduranceDevelopment} from './physical-health.mjs';
import {adventurerProfession,adventurerFoundation} from './adventurer-contracts.mjs';
import {huntCraftProfessions,huntCraftFoundation,cultivationRestorativeFoundation,heavenlyTreasureFoundation} from './hunt-crafting.mjs';
import {greatBestiary} from './starting-world-bestiary.mjs';
import {griffinHighlands} from './starting-world-highlands.mjs';
import {dragonTerritory} from './starting-world-dragons.mjs';
import {mortalBody,racialProfile} from './species.mjs';
import {currentFixture,currentRulesReason,resolve,validate,resolveGenesisDefinition,initializeGenesisHistoricalAttainment} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {regions,guilds,registerDefinitions,YEAR,WORLD_EDITION,mortalCommunities} from './starting-world-data.mjs';
import {CIRCLE_CONTEST_FACT,regionalCircleContest} from './starting-world-circle-contests.mjs';
import {circleData} from './starting-world-circles.mjs';
import {regionalSponsorships} from './starting-world-sponsorships.mjs';
import {ARENA_FACT,addFoundationArena} from './starting-world-arenas.mjs';
import {academyPolicies} from './starting-world-academy-prestige.mjs';
import {academyPaths,academyNativeFoundation,addAcademyPaths} from './starting-world-academy-paths.mjs';
import {academyExpansion,EXAM_EDITION,EXAM_FACT,EXAM_CLOSE} from './starting-world-academics.mjs';
import {eventBatch,stonepineServiceBatch} from './starting-world-events.mjs';
import {justiceBatch} from './starting-world-justice.mjs';
import {ancestralLegacies,addAncestralPrelude,legacyBatch} from './starting-world-ancestors.mjs';
import {divineFoundation,attachDivineTradition,sacredCurriculum,sacredChapelDefinitions,divineJurisdictionDefinitions,divineProgressionCurricula} from './starting-world-divine.mjs';
import {archaeologyBatches} from './starting-world-archaeology.mjs';
import {wildernessBatches} from './starting-world-wilderness.mjs';
import {faiths,independentOrders,faithProfessions,faithFoundation,buildFaith,buildIndependentOrder,clandestineBatches} from './starting-world-faiths.mjs';
import {regionalMarketBatch,regionalTradeCharters,regionalTradeCharterBatch} from './starting-world-markets.mjs';
import {regionalPowers,regionalPowerProfessions,buildRegionalPower} from './starting-world-powers.mjs';
import {martialProductionFoundation,martialTrainingBatches} from './world-martial-law.mjs';
import {spatialLifeFoundation,spatialTraining,spatialAdvancedTraining,spatialRiftFoundation,spatialPlayerPocket,genesisTraining,genesisAdvancedTraining,genesisPartnerTraining,playerGenesisGarden,genesisConservationGrounds} from './world-native-spatial-life.mjs';
import {settlementManaRest} from './world-native-recovery.mjs';
import {glassreachCivilization,glassreachIndustry,glassreachExpeditionGates} from './world-realms.mjs';
import {arcaneApexCurriculum,runicApexWorkshop} from './world-native-apex.mjs';
import {advancedArcaneSpells,arcaneHigherCurriculum,soulFoundation,nativeAcademyExtension,soulTraining,soulApexCurriculum,runicWorkshop,runicHigherWorkshop} from './world-native-integration.mjs';
import {inheritanceTrainingTargets} from './inheritance-training.mjs';
import {nativeFieldBatches} from './world-native-combat.mjs';
import {expandedFieldBatches,sacredFieldDefinitions,sacredFieldActions,divineDefences} from './world-native-field-expansion.mjs';
import {covenantCurriculum,playerCovenantAgreement,covenantAnnexCurriculum,covenantApexGrounds} from './world-covenant-combat.mjs';
import {continentalCatalogueBatches,continentalPools,continentalBirthRegions} from './world-inheritance.mjs';
import {initializeCharacter,validateCreation,resolveStartingIdentity,resolveOpeningNativeHistory,resolveEstablishedIdentity} from './starting-character.mjs';
import {variedNobleOpening,openingCommunity} from './starting-household.mjs';
import {heritageFoundation,addHouseHeritage} from './starting-world-heritage.mjs';
import {seededFrontierBatches,seededRiftSources,seededInstitutionBatches} from './seeded-world.mjs';
import {seededPopulationBatches} from './seeded-population.mjs';
import {seededCivilisation,seededAncestralHouse,seededRegionalTraditions} from './seeded-civilisation.mjs';
import {seededSchools,seededIndependentOrders} from './seeded-schools.mjs';
export {WORLD_EDITION};
const link=(kind,id)=>({kind,id});
const entity=(kind,name,summary,links=[])=>({kind,name,summary,links});
const fact=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
const role=(title,rank,permissions=[])=>({title,rank,permissions});
const leaderRoles=(title,member='Associate')=>({member:role(member,0),leader:role(title,2,['appoint','treasury','command'])});
const institution=(roles,members,entryRole='member')=>({roles,members:Object.fromEntries(members.map(([id,role])=>[id,{role}])),entryRole,open:false,objectives:{}});
const route=(from,to,seconds)=>({location:from,progress:0,travel:{to,cost:0,seconds,requires:['walk']}});
const career=(profession,skills,reputation,cp)=>({profession,skills,reputation,cp});
const prof=(skills,first,next)=>({skills,qualifications:[],levels:[{cp:0,title:first},{cp:20,title:next,recognition:{mastery:{[skills[0]]:65}}}]});
function batch(){return {entities:{},facts:{},actors:{},targets:{},accounts:[],stocks:{},organisations:{},families:{},kinship:{},lifecycles:{},backgrounds:{}};}
function person(b,{id,name,location,age,story,traits,job,org,group,profile,goal,share=[],race,subtype}){
 const bio='fact-'+id+'-biography',personId='person-'+id;
 b.entities[personId]=entity('person',name,story,[link('actor',id),link('entity',location),...(org&&org!==location?[link('entity',org)]:[])]);
 b.facts[bio]=fact(personId,story);
 const living=race?mortalBody(name,race,subtype):ordinaryHuman(name);
 if(group)living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group,disciplines:[group],profile}]};
 b.actors[id]={controller:'world',location,mana:100,attribute:job?26:18,proficiency:job?3:1,knowledge:[bio,...share],living,agency:{personality:Object.fromEntries(['ambition','diligence','caution','compassion','sociability'].map((k,i)=>[k,traits[i]])),relationships:{},goals:goal?[{id:'daily-duty',intent:'work',targetId:goal,motive:'duty',priority:65,repeat:true,done:false,cooldown:86400}]:[],memory:[],consents:[],shareable:[bio,...share],carePolicy:'trusted',routine:{interval:3600,nextAt:3600}}};
 b.accounts.push(id);b.stocks[id]={};b.lifecycles[id]={ageSeconds:age*YEAR};
 if(job)b.backgrounds[id]={events:[{fact:bio,ageSeconds:Math.max(1,age-2)*YEAR}],careers:{[job.profession]:{fact:bio,record:{cp:job.cp,skills:job.skills,qualifications:[],reputation:job.reputation}}},proofs:[]};
 b.targets['greet-'+id]={location,progress:0,social:{npc:id,kind:'greet',seconds:60}};
 return bio;
}
function work(b,id,location,org,profession,skill,roles){
 b.targets[id]={location,progress:0,profession:{kind:'work',profession,minimumCP:0,cost:1,seconds:3600,dc:10,cp:1,uses:365,requiresSkills:[skill],requiresQualifications:[],wage:1,fee:0,employer:org,reputation:1,development:{skills:[skill],challenge:55}},affiliation:{id:org,roles,standing:1}};
}
function relation(b,a,c,loyalty,respect){
 const r=(trust)=>({trust,respect,affection:loyalty,fear:0,resentment:0,loyalty,dependence:0,compatibility:20});
 b.actors[a].agency.relationships[c]=r(loyalty);b.actors[c].agency.relationships[a]=r(loyalty);
}
// Local legal terms for new institutions, not a universal prestige ladder.
const charterTerms={
 valedorn:{guild:[16,2],source:'scholars',noble:[24,3]},
 asteria:{guild:[20,3],source:'artificers',noble:[30,4]},
 dravaryn:{guild:[18,2],source:'adventurers',noble:[26,3]},
 lythria:{guild:[18,3],company:[16,2],source:'merchants',noble:[32,4]},
 elaris:{guild:[16,2],source:'healers',noble:[24,3]}
};
const charterRoles=(leader,officer,member)=>({...leaderRoles(leader,member),officer:role(officer,1,['treasury'])});
function localCharter(region,kind,terms,roles,recognition){
 return {location:region+'-capital',progress:0,organisation:{id:region,kind:'found',seconds:3600,cost:0,uses:100,founding:{kind,knowledge:'fact-'+region+'-public',minimumCapital:terms[0],fee:terms[1],roles,entryRole:'member',leaderRole:'leader',...(recognition?{recognition}:{})}}};
}
function politicalBatches(r,opening,generatedWorld=false,progressionDifficulty='standard'){
 let b=batch();const batches=[b];const id=r.id,capital=id+'-capital',court=id+'-royal-house',king=id+'-ruler',heir=id+'-heir',ruin=id+'-ruin';
 b.entities[id]=entity('kingdom',r.name,r.summary,[link('entity',capital),link('entity',court)]);
 b.entities[capital]=entity('city',r.capital,'Royal capital of '+r.name+'; '+r.terrain+'.',[link('entity',id)]);
 b.entities[court]=entity('royal-house',r.court,'Ruling dynasty of '+r.name+'. The court recognises '+r.heir+' as the current heir.',[link('entity',id),link('actor',king),link('actor',heir)]);
 b.entities[ruin]=entity('ruin',r.ruin,r.ruinStory,[link('entity',id)]);
 const terms=charterTerms[id],publicLaw=' Local registered guild charters require '+terms.guild[0]+' coins of institutional capital and a '+terms.guild[1]+'-coin filing fee.'+(terms.company?' Merchant companies may instead register with '+terms.company[0]+' capital and a '+terms.company[1]+'-coin fee.':'')+' A closed noble house charter requires recorded genealogy, recognised legitimacy, completed public-service review and at least ten standing in the local '+guilds.find(g=>g[0]===terms.source)[1]+', plus '+terms.noble[0]+' capital and a '+terms.noble[1]+'-coin fee. Recognition confers no territory or offensive licence.';
 b.facts['fact-'+id+'-public']=fact(id,r.summary+' The capital is '+r.capital+'; the ruling dynasty is '+r.court+'.'+publicLaw);
 b.targets['charter-'+id+'-guild']=localCharter(id,'guild',terms.guild,charterRoles('Guildmaster','Guild steward','Guild member'));
 if(terms.company)b.targets['charter-'+id+'-company']=localCharter(id,'company',terms.company,charterRoles('Company director','Factor','Associate'));
 b.facts['fact-'+id+'-issue']=fact(id,r.issue);
 b.facts['fact-'+id+'-ruin']=fact(ruin,r.ruinStory);
 b.targets['road-'+id+'-ruin']=route(capital,ruin,10800);b.targets['road-'+id+'-ruin-return']=route(ruin,capital,10800);
 const royalRace=generatedWorld&&id==='elaris'?'elf':undefined,royalAdult=royalRace?racialProfile(royalRace).adultYears:18;
 const kingBio=person(b,{id:king,name:r.ruler,location:capital,race:royalRace,age:royalAdult*2+15,story:r.ruler+' presides over the royal court. '+r.issue,traits:r.traits,job:career('governance',['administration','diplomacy'],35,32),org:id,goal:id+'-court-duty',share:['fact-'+id+'-public','fact-'+id+'-issue']});
 const heirBio=person(b,{id:heir,name:r.heir,location:capital,race:royalRace,age:royalAdult+5,story:r.heir+' is the publicly recognised adult heir, trained in administration rather than entitled to offensive licences.',traits:[r.traits[0]+5,64,55,57,68],job:career('governance',['administration'],10,8),org:id,goal:id+'-heir-duty',share:['fact-'+id+'-public']});
 b.accounts.push(id);b.stocks[id]={};b.organisations[id]=institution({...leaderRoles('Sovereign','Court retainer'),heir:role('Recognised heir',1)},[[king,'leader'],[heir,'heir']]);
 b.families[court]={law:[],organisation:id,succession:{legitimacy:['recognised'],descendantOf:king}};
 b.kinship[king]={houses:[court],parents:[],birthOrder:1,legitimacy:'recognised',fact:kingBio};
 b.kinship[heir]={houses:[court],parents:[king],birthOrder:1,legitimacy:'recognised',fact:heirBio};
 relation(b,king,heir,55,60);
 work(b,id+'-court-duty',capital,id,'governance','administration',['leader']);
 work(b,id+'-heir-duty',capital,id,'governance','administration',['heir']);
 for(const h of r.houses){
  b=batch();batches.push(b);
  const [slug,name,title,canonicalHead,canonicalChild,estate,story]=h,house='house-'+slug,place=slug+'-estate',leader=slug+'-head',descendant=slug+'-heir';
  const selected=opening?.house===house,ancestry=selected?opening.ancestry:generatedWorld&&id==='elaris'?{race:'elf'}:{race:'human'},adult=racialProfile(ancestry.race).adultYears;
  const variant=selected?variedNobleOpening(opening.seed,slug,name,opening.age,ancestry):null,head=variant?.headName??canonicalHead,child=variant?.heirName??canonicalChild;
  b.entities[house]=entity('noble-house',name,title+' house in '+r.name+'. '+story,[link('entity',id),link('entity',place),link('actor',leader),link('actor',descendant)]);
  b.entities[place]=entity('estate',estate,story,[link('entity',house),link('entity',id)]);
  b.facts['fact-'+house]=fact(house,title+' house; '+story);
  const hb=person(b,{id:leader,name:head,location:place,race:ancestry.race==='human'?undefined:ancestry.race,subtype:ancestry.subtype,age:variant?.headAge??(adult+27),story:head+' administers '+estate+'. '+story,traits:variant?.headTraits??[78,75,68,48,51],job:career('governance',['administration','diplomacy'],22,25),org:house,goal:slug+'-estate-duty',share:['fact-'+house]});
  const cb=person(b,{id:descendant,name:child,location:place,race:ancestry.race==='human'?undefined:ancestry.race,subtype:ancestry.subtype,age:variant?.heirAge??(adult+1),story:child+' is a recognised heir of '+name+' and studies lawful estate management.'+(variant?' The reason for recognition is that '+variant.reason+'.':''),traits:variant?.heirTraits??[82,69,49,60,72],job:career('governance',['administration'],6,3),org:house,goal:slug+'-heir-duty',share:['fact-'+house]});
  b.accounts.push(house);b.stocks[house]={};b.organisations[house]=institution({...leaderRoles(title,'House retainer'),heir:role('Heir',1)},[[leader,'leader'],[descendant,'heir']]);
  b.families[house]={law:[],organisation:house,succession:{legitimacy:['recognised'],descendantOf:leader}};
  // Representative local customs, not a setting-wide marriage law.
  if(['thornefield','dravenhart'].includes(slug)){
   const fee=slug==='thornefield'?0:3;
   b.families[house].marriage={fact:'fact-'+house,location:place,fee};
   b.facts['fact-'+house].text+=' This house recognises mutual vows at its estate'+(fee?' with a three-coin registration fee.':', without a registration fee.');
  }
  b.kinship[leader]={houses:[house],parents:[],birthOrder:1,legitimacy:'recognised',fact:hb};
  b.kinship[descendant]={houses:[house],parents:[leader],birthOrder:variant?.heirBirthOrder??1,legitimacy:'recognised',fact:cb};
  if(variant&&ancestry.mixedHeritage)b.actors[descendant].living=mortalBody(child,ancestry.race,ancestry.subtype,ancestry.mixedHeritage);
  if(variant){b.actors[leader].living.gender=variant.headGender;b.actors[descendant].living.gender=variant.heirGender;b.facts['fact-'+house].text+=' '+head+' heads the house; '+child+' is the recognised successor under its current agreement.';}
  relation(b,leader,descendant,48,45);
  addHouseHeritage(b,slug,house,place,leader,descendant,progressionDifficulty);
  const legacy=ancestralLegacies[slug];
  addAncestralPrelude(b,slug,house,place,leader,{person,link},legacy&&selected?{...legacy,age:Math.max(legacy.age,(variant.headAge+adult)),race:ancestry.race,subtype:ancestry.subtype}:legacy);
  work(b,slug+'-estate-duty',place,house,'governance','administration',['leader']);
  work(b,slug+'-heir-duty',place,house,'governance','administration',['heir']);
  b.targets['road-'+slug]=route(capital,place,7200);b.targets['road-'+slug+'-return']=route(place,capital,7200);
 }
 return batches;
}
function academyBatch(r,progressionDifficulty='standard'){
 const b=batch(),id=r.id,capital=id+'-capital',academy=id+'-academy',professor=id+'-professor';
 b.entities[academy]=entity('academy',r.academy,academyPaths[id].summary+' Admissions and inter-academy assessment are institutionally administered.',[link('entity',id),link('entity',capital),link('actor',professor),...r.students.map((_,i)=>link('actor',id+'-student-'+(i+1)))]);
 b.facts['fact-'+academy]=fact(academy,r.academy+': '+academyPaths[id].summary+' '+r.professor+' leads the initial faculty.');
 const schoolFact='fact-'+academy,regFacts=[...registerDefinitions.map(x=>x.fact),EXAM_FACT,ARENA_FACT,CIRCLE_CONTEST_FACT];
 person(b,{id:professor,name:r.professor,location:academy,age:46,story:r.professor+' leads instruction in '+r.subject+' and serves on the regional examination board.',traits:[71,92,77,72,46],job:career('scholarship',['research','instruction'],30,35),org:academy,goal:id+'-lecture-duty',share:[schoolFact,...regFacts]});
 for(const topic of regFacts)b.targets['read-'+id+'-'+topic]={location:academy,progress:0,social:{npc:professor,kind:'request-knowledge',topic,seconds:300}};
 const students=r.students.map((name,i)=>{const sid=id+'-student-'+(i+1);person(b,{id:sid,name,location:academy,age:18+i,story:name+' is a scholarship student of '+r.academy+'; prior public examination mark '+r.scores[i]+'/100.',traits:[88-i*8,86-i*9,47+i*14,62-i*6,58+i*15],job:career('scholarship',['research'],4,2),org:academy,group:'academic',profile:i===0?'A':'B',goal:id+'-study-duty',share:[schoolFact]});return sid;});
 relation(b,students[0],students[1],12,35);
 const extra=academyExpansion[id],assistant=id+'-faculty-2';
 person(b,{id:assistant,name:extra.faculty[0],location:academy,age:extra.faculty[2],story:extra.faculty[0]+' teaches '+extra.faculty[1]+'.',traits:[62,93,83,75,53],job:career('scholarship',['research','instruction'],24,28),org:academy,goal:id+'-lecture-duty',share:[schoolFact,EXAM_FACT]});
 for(const [i,[name,age,story,profile,traits]] of extra.students.entries()){const sid=id+'-student-'+(i+3);person(b,{id:sid,name,location:academy,age,story,traits,job:career('scholarship',['research'],2,1),org:academy,group:'academic',profile,goal:id+'-study-duty',share:[schoolFact,EXAM_FACT]});students.push(sid);relation(b,sid,students[0],8+i*5,32-i*5);}
 if(id==='valedorn'){
  const spoken='fact-old-imperial-oral-account',service='fact-old-imperial-interpreter';
  b.facts[spoken]=fact(academy,'An oral tradition distinguishes the imperial waterway overseers from the engineers who maintained its gates.');
  b.facts[service]=fact(academy,'The Valedorn faculty offer voluntary interpreted conversations about Old Imperial oral history using Trade Speech.');
  for(const [actor,skills] of [[professor,['old-imperial-speech']],[assistant,['old-imperial-speech','trade-speech']]]){const bio='fact-'+actor+'-biography';b.backgrounds[actor].careers.linguistics={fact:bio,record:{cp:12,skills,qualifications:[],reputation:5}};}
  b.actors[professor].knowledge.push(spoken);b.actors[professor].agency.shareable.push(spoken);b.actors[assistant].knowledge.push(service);b.actors[assistant].agency.shareable.push(service);
  b.targets['old-imperial-oral-direct']={location:academy,progress:0,social:{npc:professor,kind:'request-knowledge',topic:spoken,seconds:300,language:{profession:'linguistics',mastery:{'old-imperial-speech':10}}}};
  b.targets['old-imperial-oral-interpreted']={location:academy,progress:0,social:{...b.targets['old-imperial-oral-direct'].social,seconds:600,interpreter:{actor:assistant,notice:service,bridge:{profession:'linguistics',mastery:{'trade-speech':10}}}}};
 }
 for(const sid of students){const a=b.actors[sid];if(!a.knowledge.includes(EXAM_FACT))a.knowledge.push(EXAM_FACT);a.agency.goals.push({id:'continental-examination',intent:'qualify',targetId:id+'-research-exam',motive:'growth',priority:20,repeat:false,done:false});}
 b.entities[academy].links.push(link('actor',assistant),...students.slice(2).map(s=>link('actor',s)));
 b.accounts.push(academy);b.stocks[academy]={};
 b.organisations[academy]=institution({member:role('Student',0),leader:role('Faculty chair',2,['appoint','treasury']),assistant:role('Faculty member',1)},[[professor,'leader'],[assistant,'assistant'],...students.map(s=>[s,'member'])]);
 b.organisations[academy].open=true;b.organisations[academy].academy=structuredClone(academyPolicies[id]);
 addAcademyPaths(b,id,academy,students,progressionDifficulty);
 addFoundationArena(b,id,academy,students,professor);
 const circles=circleBatch(r);for(const k of ['entities','facts','actors','targets','stocks','organisations','lifecycles','backgrounds'])Object.assign(b[k],circles[k]);b.accounts.push(...circles.accounts);for(const a of Object.keys(circles.actors))b.organisations[academy].members[a]={role:'member'};
 // Returning students are acquainted with the two publicly active societies;
 // new arrivals can discover them through actual local interactions.
 for(const sid of students)b.actors[sid].knowledge.push(CIRCLE_CONTEST_FACT,'fact-'+id+'-circle-patron','fact-'+id+'-circle-free');
 work(b,id+'-lecture-duty',academy,academy,'scholarship','instruction',['leader','assistant']);
 work(b,id+'-study-duty',academy,academy,'scholarship','research',['member']);
 b.targets[id+'-research-apprentice']={location:academy,progress:0,profession:{kind:'apprentice',profession:'scholarship',minimumCP:0,cost:1,seconds:3600,dc:8,cp:1,uses:100,requiresSkills:[],requiresQualifications:[],skill:'research',wage:0,fee:1,employer:academy,reputation:0,development:{skills:['research'],challenge:40}},affiliation:{id:academy,roles:['member'],standing:1}};
 b.targets[id+'-faculty-lesson']={location:academy,progress:0,profession:{...b.targets[id+'-research-apprentice'].profession,seconds:1800,dc:1,uses:40,development:{skills:['research'],challenge:55},mentor:{actor:professor,fact:schoolFact,mastery:{research:10,instruction:10}}},affiliation:{id:academy,roles:['member'],minimumStanding:3,standing:1}};
 b.targets[id+'-research-exam']={location:academy,progress:0,profession:{kind:'qualify',profession:'scholarship',minimumCP:0,cost:2,seconds:3600,dc:12,cp:0,uses:100,requiresSkills:['research'],requiresQualifications:[],qualification:'concord-742-research',minimumMastery:{research:25},wage:0,fee:1,employer:academy,reputation:2,assessment:{edition:EXAM_EDITION,fact:EXAM_FACT,skill:'research',maximumAge:20,opensAt:86400,closesAt:EXAM_CLOSE}},affiliation:{id:academy,roles:['member'],standing:2}};
 b.targets[id+'-public-preparation']={location:capital,progress:0,profession:{kind:'apprentice',profession:'scholarship',minimumCP:0,cost:1,seconds:3600,dc:1,cp:0,uses:100,requiresSkills:[],requiresQualifications:[],skill:'research',wage:0,fee:0,employer:academy,reputation:0,development:{skills:['research'],challenge:45}}};
 b.targets['leave-'+academy]={location:academy,progress:0,organisation:{id:academy,kind:'leave',seconds:1800,cost:0,uses:100}};
 b.targets['join-'+academy]={location:academy,progress:0,organisation:{id:academy,kind:'join',seconds:1800,cost:0,uses:50}};
 b.targets['road-'+id+'-academy']=route(capital,academy,900);b.targets['road-'+id+'-academy-return']=route(academy,capital,900);
 return b;
}
function circleBatch(r){
 const b=batch(),id=r.id,academy=id+'-academy',house='house-'+r.houses[0][0];
 for(const [i,[name,leaderName,story]] of circleData[id].entries()){
  const circle=id+'-circle-'+(i===0?'patron':'free'),leader=circle+'-leader',info='fact-'+circle;
  b.entities[circle]=entity('student-circle',name,story,[link('entity',academy),...(i===0?[link('entity',house)]:[]),link('actor',leader)]);
  b.facts[info]=fact(circle,story+' Voluntary membership; students may join only one circle at this academy.');
  person(b,{id:leader,name:leaderName,location:academy,age:20,story:leaderName+' is an upper-year student and the elected founding convenor of '+name+'.',traits:i===0?[85,79,63,49,80]:[66,83,52,86,74],job:career('scholarship',['research'],10,12),org:circle,goal:circle+'-project',share:[info,CIRCLE_CONTEST_FACT]});
  b.accounts.push(circle);b.stocks[circle]={};b.organisations[circle]=institution(leaderRoles('Circle convenor','Circle member'),[[leader,'leader']]);
  b.organisations[circle].open=true;b.organisations[circle].circle={academy,...(i===0?{sponsor:house}:{}),capacity:8,minimumStanding:i===0?2:0,fact:info};
  b.organisations[circle].objectives.project={description:i===0?'Prepare a patron-facing practical project':'Prepare a shared student resource survey',required:12,progress:0};
  work(b,circle+'-project',academy,circle,'scholarship','research',['leader','member']);
  b.targets[circle+'-project'].affiliation={id:circle,roles:['leader','member'],standing:1,objective:'project',progress:1};
  b.targets['join-'+circle]={location:academy,progress:0,organisation:{id:circle,kind:'join',seconds:300,cost:0,uses:50}};
  b.targets['leave-'+circle]={location:academy,progress:0,organisation:{id:circle,kind:'leave',seconds:300,cost:0,uses:50}};
  b.targets['read-'+circle]={location:academy,progress:0,social:{npc:leader,kind:'request-knowledge',topic:info,seconds:300}};
 }
 return b;
}
function guildBatch(g){
 const [slug,name,region,leader,summary,duty]=g,b=batch(),id='guild-'+slug,actor=id+'-leader',loc=region+'-capital';
 b.entities[id]=entity('guild',name,summary,[link('entity',region),link('entity',loc),link('actor',actor)]);
 const info='fact-'+id;b.facts[info]=fact(id,summary);
 person(b,{id:actor,name:leader,location:loc,age:39,story:leader+' administers the '+name+' headquarters and oversees '+duty+'.',traits:[72,83,60,67,73],job:career('guild-service',['administration','assessment'],26,24),org:id,goal:id+'-duty',share:[info]});
 b.accounts.push(id);b.stocks[id]={};
 b.organisations[id]=institution({...leaderRoles('Guild master'),...(slug==='artificers'?{quartermaster:role('Expedition quartermaster',1,['treasury'])}:{})},[[actor,'leader']]);b.organisations[id].open=true;
 work(b,id+'-duty',loc,id,'guild-service','administration',['leader']);
 b.targets['join-'+id]={location:loc,progress:0,organisation:{id,kind:'join',seconds:1200,cost:0,uses:100}};
 if(charterTerms[region].source===slug){
  b.organisations[id].objectives['public-service-review']={description:'Complete the local public-service register review: '+duty+'.',required:3,progress:0};
  b.targets[id+'-public-service']={location:loc,progress:0,profession:{kind:'work',profession:'guild-service',minimumCP:0,cost:1,seconds:1800,dc:10,cp:1,uses:365,requiresSkills:[],requiresQualifications:[],skill:'administration',wage:2,fee:0,employer:id,reputation:1,development:{skills:['administration'],challenge:30}},affiliation:{id,roles:['member','leader',...(slug==='artificers'?['quartermaster']:[])],standing:5}};
  // The same work builds personal standing after the collective review
  // is complete. Review itself has a separate finite contribution task.
  b.targets[id+'-public-review']={...structuredClone(b.targets[id+'-public-service']),affiliation:{...b.targets[id+'-public-service'].affiliation,objective:'public-service-review',progress:1}};
  b.facts[info].text+=' Members may perform paid local register review and administrative service. Completed public-service review and earned standing are recognised evidence for the local noble charter.';
 }
 return b;
}
// Opening residents are genuine actors with existing ordinary careers and
// historically established unprivileged membership. They compete for the
// same training and assignments as all other members.
function communityBatch(c){
 const b=batch(),location=c.region+'-capital',org='power-'+c.institution,id='resident-'+c.id,info='fact-'+c.id;
 b.entities[c.id]=entity('community',c.name,c.summary,[link('entity',location),link('actor',id),link('entity',org)]);
 b.facts[info]=fact(c.id,c.summary);
 // Public local customs can be learned by any visitor. Personal route lore
 // remains held by its resident and subject to ordinary dialogue.
 b.targets['read-'+c.id+'-customs']={location,progress:0,context:{publicNotice:true,description:'Read the local community’s account of its customs and institutions.',seconds:60,cost:0,dc:1,uses:1,requiresKnowledge:[],successFacts:[info]}};
 const bio=person(b,{id,...c.resident,location,story:c.resident.story+' A resident of '+c.name+'.',job:career(c.profession,[c.skill],4,2),org,share:[info,'fact-'+org,'fact-'+c.region+'-public']});
 b.backgrounds[id].memberships={[org]:{fact:bio,role:'member',standing:1}};
 // Community-facing ordinary fieldwork, not a racial job or free credential.
 const duty=c.id+'-community-duty';
 b.targets[duty]={location,progress:0,profession:{kind:'work',profession:c.profession,minimumCP:0,cost:1,seconds:1800,dc:5,cp:1,uses:6,requiresSkills:[c.skill],requiresQualifications:[],requiresKnowledge:[info],wage:2,fee:0,employer:org,reputation:1,development:{skills:[c.skill],challenge:35}},affiliation:{id:org,roles:['member','leader'],standing:1}};
 b.actors[id].agency.goals.push({id:'community-duty',intent:'work',targetId:duty,motive:'duty',priority:65,repeat:false,done:false,requiresKnowledge:info});
 if(c.routeLore){
  const lore=c.routeLore,topic='fact-'+c.id+'-passage',destination=c.region+'-ruin',out=c.id+'-passage',back=out+'-return';
  b.facts[topic]=fact(c.id,lore.description);
  b.actors[id].knowledge.push(topic);b.actors[id].agency.shareable.push(topic);
  b.targets['ask-'+c.id+'-passage']={location,progress:0,social:{npc:id,kind:'request-knowledge',topic,seconds:120}};
  for(const [key,from,to] of [[out,location,destination],[back,destination,location]])b.targets[key]={...route(from,to,lore.seconds),travel:{...route(from,to,lore.seconds).travel,natural:[...lore.natural],knowledge:topic}};
 }
 for(const [key,intent,priority,repeat] of [['assignment','work',99,true],['exam','qualify',90,false],['training','apprentice',75,true]])b.actors[id].agency.goals.push({id:key,intent,targetId:org+'-'+key,motive:'growth',priority,repeat,done:false,requiresKnowledge:'fact-'+org,...(repeat?{cooldown:3600}:{})});
 return b;
}
function register(s,inputs,tag){
 const q={requestId:'foundation-'+tag,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};
 const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error('Foundation '+tag+': '+JSON.stringify(r.result));return r.state;
}
function resolveAncestralPrelude(s,slug,helpers,z){
  const actorId=slug+'-ancestor';
  for(const phase of ['proof','death','ascend']){
   const q={requestId:'foundation-ancestor-'+slug+'-'+phase,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};
   const out=resolve(s,q,'world');if(out.result.status!=='committed'||out.result.npcAction.targetId!==slug+'-prelude-'+phase||!out.result.success)throw Error('Ancestral prelude '+slug+' '+phase+': '+JSON.stringify(out.result));s=out.state;
   // The next routine is due one second after completion. World time advances
   // through the next actual event; no separate backdated receipts.
   if(phase!=='ascend')s.time=s.actors[actorId].agency.routine.nextAt;
  }
  const v=legacyBatch(slug,s,helpers,z);
  // Register evidence facts first so native source/domain/site validation can
  // see independently authored opening knowledge before registering laws.
  const knowledge={entities:v.b.entities,facts:v.b.facts,items:v.b.items};
  s=register(s,knowledge,'legacy-records-'+slug);
  delete v.b.entities;delete v.b.facts;delete v.b.items;
  for(const [actorId,facts] of Object.entries(v.knowledge)){
   const q={requestId:'foundation-legacy-knowledge-'+slug+'-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}};
   const out=resolveGenesisDefinition(s,q,'gm');if(out.result.status!=='committed')throw Error(JSON.stringify(out.result));s=out.state;
  }
  s=register(s,v.b,'legacy-native-'+slug);
  s.goods.stocks[v.house][v.material]=10;
  for(const [actorId,goals] of Object.entries(v.goals))for(const [id,intent,priority,repeat=false,targetId=slug+'-legacy-'+id] of goals)s.actors[actorId].agency.goals.push({id:'legacy-'+slug+'-'+id,intent,targetId,motive:'growth',priority:Math.min(priority,100),repeat,done:false,...(repeat?{cooldown:30}:{})});
 return s;
}
// Fresh campaign only. Opening treasury balances are genesis assets, not GM
// patches to existing saves; subsequent finances are governed by the engine.
const worldHelpers=()=>({batch,entity,link,fact,person,career,institution,leaderRoles,work,relation});
function registerHistoricalWorld(s,seed,era,physicalEndurance,authoredOnly=false){
 if(!era)return s;
 // Ordered authoring permits a later origin to reference an earlier record,
 // species or refuge. Each transaction uses the current authoritative draft.
 for(const [i,record] of (era.originRecords??[]).entries()){
  const [b]=historicalOriginBatches(s,{originRecords:[record]},worldHelpers());
  s=register(s,b,'historical-origin-'+i);
  if(physicalEndurance)for(const id of Object.keys(b.actors??{})){const a=s.actors[id];if(a.living.origin==='mortal'&&!s.spirits?.[id]&&a.living.health.maxStamina===undefined){const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}}
 }
 const annals=historicalWorldBatch(s,seed,era,{authoredOnly});
 if(Object.keys(annals.entities).length)s=register(s,annals,'historical-annals');
 return s;
}
// Prospective genesis assets only. Do not use these values to update saves or
// overwrite explicitly authored historical institutional capital.
const institutionalOpeningCapital=(s,id,fallback=500)=>({kingdom:100000,'noble-house':10000,academy:2000}[s.world.entities[id]?.kind]??fallback);
function populateGeneratedWorld(s,worldSeed,physicalEndurance,helpers,era){
  for(const [i,b] of seededPopulationBatches(s,worldSeed,helpers,era).entries()){
   s=register(s,applyLocalEraDefinitions(s,b,worldSeed,era),'seeded-population-'+(i+1));
   for(const id of b.accounts??[])s.economy.balances[id]=s.organisations[id]?institutionalOpeningCapital(s,id):id.startsWith('market-')?100:10;
   if(physicalEndurance===true)for(const id of Object.keys(b.actors??{})){const a=s.actors[id];if(a.living?.origin==='mortal'&&!s.spirits?.[id]){const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}}
  }
  for(const [i,b] of eraMasterBatches(s,worldSeed,era,helpers).entries()){
   s=register(s,b,'era-master-'+(i+1));
   for(const id of b.accounts)s.economy.balances[id]=20;
  }
  const civic=seededCivilisation(s,worldSeed,helpers);
  for(const [i,b] of civic.batches.entries()){
   s=register(s,applyLocalEraDefinitions(s,b,worldSeed,era),'seeded-civic-'+(i+1));
   for(const id of b.accounts??[])s.economy.balances[id]=s.civilianSettlements?.[id]?60:id.startsWith('market-')?100:s.organisations[id]?100:10;
   if(physicalEndurance===true)for(const id of Object.keys(b.actors??{})){const a=s.actors[id];const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}
  }
  for(const [i,b] of eraCivicInstitutions(s,worldSeed,era,helpers).entries()){
   s=register(s,b,'era-civic-institution-'+(i+1));
   for(const id of b.accounts)s.economy.balances[id]=s.organisations[id]?250:15;
  }
  const polityPrefixes=[];
  for(const plan of eraCivilisationPlans(era)){
   const land=eraCivilisationLand(s,worldSeed,era,helpers,plan);
   s=register(s,land.batch,land.prefix+'-land');
   const society=eraCivilisationSociety(s,worldSeed,regionalEra(s,worldSeed,era,land.prefix+'-region'),land,helpers);
   s=register(s,society.batch,land.prefix+'-society');
   s=register(s,society.civilian,land.prefix+'-civilian');
   Object.assign(civic.stewards,society.stewards);
   polityPrefixes.push(land.prefix);
   for(const id of [...society.batch.accounts,...society.civilian.accounts])s.economy.balances[id]=s.organisations[id]?(id===land.prefix+'-authority'?100000:institutionalOpeningCapital(s,id,800)):s.civilianSettlements?.[id]?250:id.endsWith('-market')?200:25;
   if(physicalEndurance)for(const id of Object.keys(society.batch.actors)){const actor=s.actors[id],capacity=100+enduranceDevelopment(s,id);if(actor.living.health.maxStamina===undefined)Object.assign(actor.living.health,{stamina:capacity,maxStamina:capacity});}
   for(const [i,b] of eraLineageBatches(s,worldSeed,land,helpers).entries()){
    s=register(s,b,land.prefix+'-lineage-'+(i+1));
    for(const id of b.accounts)s.economy.balances[id]=25;
    if(physicalEndurance)for(const id of Object.keys(b.actors)){const a=s.actors[id],capacity=100+enduranceDevelopment(s,id);if(a.living.health.maxStamina===undefined)Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}
   }
   for(const [i,b] of eraRemnantBatches(s,land,helpers).entries())s=register(s,b,land.prefix+'-remnant-'+(i+1));
   for(const [i,b] of eraSacredBatches(s,worldSeed,regionalEra(s,worldSeed,era,land.prefix+'-region'),land,helpers).entries()){
    s=register(s,b,land.prefix+'-sacred-'+(i+1));
    for(const id of b.accounts??[])s.economy.balances[id]=s.organisations[id]?500:25;
    if(physicalEndurance)for(const id of Object.keys(b.actors??{})){const a=s.actors[id];if(a.living.origin==='mortal'&&a.living.health.maxStamina===undefined){const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}}
   }
   for(const [i,b] of eraTraditionBatches(s,worldSeed,regionalEra(s,worldSeed,era,land.prefix+'-region'),land,helpers).entries()){
    s=register(s,b,land.prefix+'-tradition-'+(i+1));
    for(const id of b.accounts)s.economy.balances[id]=s.organisations[id]?(land.profile.traditions?.[i]?.treasury??800):25;
    if(physicalEndurance)for(const id of Object.keys(b.actors)){const a=s.actors[id],capacity=100+enduranceDevelopment(s,id);if(a.living.health.maxStamina===undefined)Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}
   }
  }
  for(const [i,transition] of eraTransitionBatches(s,era,helpers).entries()){
   s=register(s,transition.batch,'era-transition-'+(i+1));
   for(const [j,{actor,facts}] of transition.contacts.entries()){
    const fresh=facts.filter(f=>!s.actors[actor].knowledge.includes(f));
    if(!fresh.length)continue;
    const q={requestId:'era-transition-'+(i+1)+'-contact-'+(j+1),campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:actor,facts:fresh}};
    const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;
    s.actors[actor].agency.shareable.push(...fresh.filter(f=>!s.actors[actor].agency.shareable.includes(f)));
   }
  }
  for(const [i,commerce] of eraCommercialBatches(s,worldSeed,polityPrefixes,helpers,era).entries()){
   s=register(s,commerce.batch,'era-commercial-'+(i+1));
   s.economy.balances[commerce.merchant]=commerce.coins;
   if(physicalEndurance){const actor=s.actors[commerce.merchant],capacity=100+enduranceDevelopment(s,commerce.merchant);Object.assign(actor.living.health,{stamina:capacity,maxStamina:capacity});}
   for(const actorId of commerce.contacts){
    const q={requestId:'era-commercial-'+(i+1)+'-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:[commerce.charter]}};
    const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;
    s.actors[actorId].agency.shareable.push(commerce.charter);
   }
  }
  const conflict=eraConflictBatch(s,era,helpers,worldSeed);
  if(conflict){
   s=register(s,conflict.batch,'era-frontier-conflict');
   for(const [actorId,facts] of Object.entries(conflict.knowledge)){
    const q={requestId:'era-conflict-knowledge-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}};
    const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;
    s.actors[actorId].agency.shareable.push(...facts);
    s.actors[actorId].agency.goals.push(...conflict.goals[actorId]);
    s.actors[actorId].agency.militaryStrategy={objective:'defend',campaigns:[conflict.campaign]};
   }
  }
  for(const [actorId,x] of Object.entries(civic.stewards)){
   const q={requestId:'foundation-civic-knowledge-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:x.facts}};
   const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;
   const actor=s.actors[actorId];actor.agency.shareable.push(...x.facts);actor.agency.civilianStewardship=x.settlements??[x.settlement];actor.agency.politicalStrategy=true;
  }
  for(const [i,tradition] of seededRegionalTraditions(s,worldSeed,helpers,era).entries()){
   s=register(s,applyLocalEraDefinitions(s,tradition.batch,worldSeed,era),'seeded-tradition-'+(i+1));
   for(const id of tradition.batch.accounts)s.economy.balances[id]=s.organisations[id]?60:10;
   for(const [actorId,facts] of Object.entries(tradition.contacts)){
    const q={requestId:'foundation-tradition-knowledge-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}};
    const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;
    const actor=s.actors[actorId];actor.agency.shareable.push(...facts);
   }
   const peer=s.actors[tradition.counterpart],keeper=s.actors[tradition.keeper];
   peer.agency.politicalStrategy=true;
   const attitude=tradition.contested?{trust:-15,respect:5,affection:0,fear:0,resentment:20,loyalty:0,dependence:0,compatibility:0}:{trust:20,respect:20,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:10};
   peer.agency.relationships[tradition.keeper]={...attitude};keeper.agency.relationships[tradition.counterpart]={...attitude};
   if(physicalEndurance===true)for(const id of Object.keys(tradition.batch.actors)){const a=s.actors[id];const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}
  }
  for(const [i,school] of seededSchools(s,worldSeed,{...helpers,route},era).entries()){
   s=register(s,applyLocalEraDefinitions(s,school.batch,worldSeed,era),'seeded-school-'+(i+1));
   for(const id of school.batch.accounts)s.economy.balances[id]=s.organisations[id]?100:10;
   for(const actorId of school.contacts){
    const facts=[school.info,school.history],q={requestId:'school-knowledge-'+(i+1)+'-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}};
    const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;s.actors[actorId].agency.shareable.push(...facts);
   }
   if(physicalEndurance===true)for(const id of Object.keys(school.batch.actors)){const a=s.actors[id];const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}
  }
  for(const [i,order] of seededIndependentOrders(s,worldSeed,helpers).entries()){
   s=register(s,applyLocalEraDefinitions(s,order.batch,worldSeed,era,{inheritedCurriculum:true}),'seeded-sect-'+(i+1));
   for(const id of order.batch.accounts)s.economy.balances[id]=s.organisations[id]?60:10;
   for(const actorId of order.contacts){
    const facts=[order.info],q={requestId:'sect-knowledge-'+(i+1)+'-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}};
    const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;s.actors[actorId].agency.shareable.push(...facts);
   }
   if(physicalEndurance===true)for(const id of Object.keys(order.batch.actors)){const a=s.actors[id];const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}
  }
  const ancestral=seededAncestralHouse(s,worldSeed,helpers);
  s=register(s,ancestral.batch,'seeded-ancestral-house');
  for(const id of ancestral.batch.accounts)s.economy.balances[id]=s.organisations[id]?100:10;
  s=resolveAncestralPrelude(s,ancestral.slug,helpers,ancestral.legacy);
  if(physicalEndurance===true)for(const id of Object.keys(ancestral.batch.actors)){const a=s.actors[id];if(a.living.health.hp>0){const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}}
 return s;
}
function buildFoundation({campaignId,playerName,region,playerAge,seed=123456789,creation,detailedWildlife=false,beastHeritages={},progressionDifficulty='standard',physicalEndurance=progressionDifficulty==='high',generatedWorld=false,era:eraChoice}={},worldFirst=false){
 if(typeof generatedWorld!=='boolean')throw Error('invalid world generation option');
 const worldSeed=seed;
 const era=chooseHistoricalEra(worldSeed,eraChoice);
 if(era&&!generatedWorld)throw Error('historical era requires a generated world');
 if(!Number.isSafeInteger(seed)||seed<0||seed>4294967295)throw Error('invalid starting identity');
 let openingStats;
 if(worldFirst){
  // The fixture's actor key is referenced by some neutral world targets.
  // Reserve that slot only; do not draw an identity, family or potential.
  if(!generatedWorld||playerName!==undefined||playerAge!==undefined||creation!==undefined)throw Error('world preparation precedes character selection');
  region??=regions[(worldSeed>>>0)%regions.length].id;playerName='Reserved player slot';playerAge=18;
 }else ({playerName,region,playerAge,seed,creation,openingStats}=resolveStartingIdentity({playerName,region,playerAge,seed,creation,generatedWorld},regions));
 if(typeof campaignId!=='string'||typeof playerName!=='string'||!regions.some(r=>r.id===region)||!Number.isSafeInteger(playerAge)||playerAge<1||playerAge>(racialProfile(creation?.race??'human')?.startingAgeLimit??150)||!Number.isSafeInteger(seed)||seed<0||seed>4294967295)throw Error('invalid starting identity');
 validateCreation(creation,region,playerAge,regions,generatedWorld);
 let s=currentFixture(campaignId);s.rng=seed;if(openingStats)s.actors.a.attribute=openingStats.attribute;s.actors.a.location=region+'-capital';s.actors.a.living=creation?.race?mortalBody(playerName,creation.race,creation.subtype,creation.mixedHeritage):ordinaryHuman(playerName);s.targets={};s.world=emptyWorld('gm');
 const base=batch();base.accounts.push('a');base.stocks.a={};base.lifecycles.a={ageSeconds:playerAge*YEAR};
 base.professions={governance:prof(['administration','diplomacy'],'Court assistant','Senior administrator'),scholarship:prof(['research','instruction'],'Scholar','Senior scholar'),'guild-service':prof(['administration','assessment'],'Guild assistant','Senior guild officer')};
 Object.assign(base.professions,regionalPowerProfessions(prof),faithProfessions(prof),{adventuring:adventurerProfession(),'beast-training':{skills:['handling'],talent:{handling:'beast-handling'},specialisations:{'biological-conditioning':{mastery:{handling:20},precision:1,workmanship:0},'dangerous-beast-handling':{mastery:{handling:20},precision:1,workmanship:0}},qualifications:[],levels:[{cp:0,title:'Animal Handler'},{cp:6,title:'Beast Trainer',recognition:{mastery:{handling:20}}},{cp:20,title:'Experienced Beast Trainer',recognition:{mastery:{handling:40}}}]}},huntCraftProfessions());
 base.professions.linguistics=prof(['old-imperial-script','old-imperial-speech','hydraulic-terminology','trade-speech','dravaryn-script','elaris-speech','lythrian-nautical-terms'],'Language student','Linguist');
 base.professions.scholarship.qualifications.push('concord-742-research');base.professions.scholarship.talent={research:'academic',instruction:'instruction'};
 base.professions.governance.talent={administration:'administration',diplomacy:'diplomacy'};
 base.professions['guild-service'].talent={administration:'administration',assessment:'academic'};
 base.professions.smithing.talent={forging:'metalwork',enchantment:'inscription'};
 base.professions.alchemy.talent={preparation:'biological-craft'};
 base.entities['continental-registers']=entity('archive','Continental Register Office','Published historical assessment records from participating scholarly institutions.');
 for(const r of registerDefinitions)base.facts[r.fact]=fact('continental-registers',r.title+'. '+r.basis+' '+r.entries.map((e,i)=>(i+1)+'. '+e.name+(e.score!==undefined?' ('+e.score+'/100)':'')).join('; '));
 base.facts[CIRCLE_CONTEST_FACT]=fact('continental-registers','Opening season student circle project competition: the first circle to complete twelve verified project contributions during the season earns a 25-coin academy grant payable to its treasury.');
 base.facts[ARENA_FACT]=fact('continental-registers','The opening season offers supervised two-exchange point bouts. Both students choose to enter; each executes one controlled strike against the other. Delivered damage decides the winner; equal damage is a draw. Participants may withdraw before completion; no points for a cancelled bout.');
 base.facts[EXAM_FACT]=fact('continental-registers','The Concord 742 research examination accepts enrolled students under 21 with at least 25 research mastery. One attempt per candidate across all participating academies; successful marks record demonstrated pre-examination mastery. The examination window opens tomorrow and closes after sixty days. Results are available on participating academy boards.');
 base.calendars={common:{name:'Common calendar',era:'Concord Era',year:742,day:120,second:28800,weekday:1,weekdays:['Firstday','Secondday','Thirdday','Fourthday','Fifthday','Sixthday','Seventhday'],months:['Frostwane','Thaw','Seedrise','Bloom','Sunreach','Highsun','Goldleaf','Harvest','Mistfall','Duskwane','Longnight','Yearsend'].map((name,i)=>({name,days:i===11?35:30,season:['winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter','winter'][i]}))}};
 if(era){base.calendars.common.era=era.name;base.calendars.common.year=era.year;for(const f of Object.values(base.facts))f.text=f.text.replaceAll('Concord 742',era.name+' '+era.year);}
 Object.assign(base,heritageFoundation({progressionDifficulty}),academyNativeFoundation(),faithFoundation({progressionDifficulty}));
 if(progressionDifficulty==='high')Object.assign(base.items,cultivationGoods());
 s=register(s,base,'base');
 s=register(s,spatialLifeFoundation({progressionDifficulty}),'spatial-life-laws');
 const martial=martialProductionFoundation({progressionDifficulty});
 s=register(s,{inheritanceCatalog:martial.inheritanceCatalog,supremeInheritances:martial.supremeInheritances},'mc01-heritage');
 s=register(s,{martialLaws:martial.martialLaws,martialTechniques:martial.martialTechniques},'mc01-law');
 for(const [i,b] of soulFoundation({progressionDifficulty}).entries())s=register(s,b,'soul-foundation-'+i);
 for(const [i,b] of continentalCatalogueBatches(s).entries())s=register(s,b,'continental-heritage-'+i);
 s=register(s,continentalPools(s),'continental-inheritance-pools');
 s=register(s,{arcaneSpells:{'academy-focused-lance':{law:'foundation-arcane',name:'Focused Flame Lance',components:['flame','lance','focus'],seconds:3}}},'refined-arcane-spell');
 s=register(s,{arcaneSpells:advancedArcaneSpells()},'advanced-arcane-spells');
 for(const r of regions){for(const politics of politicalBatches(r,generatedWorld&&creation?.house?{house:creation.house,age:playerAge,seed:worldSeed,ancestry:{race:creation.race??'human',subtype:creation.subtype,mixedHeritage:creation.mixedHeritage}}:undefined,generatedWorld,progressionDifficulty))s=register(s,politics,r.id+'-politics-'+Object.keys(politics.families)[0]);const academy=applyEraDefinitions(academyBatch(r,progressionDifficulty),era),extra={targets:{}};for(const [key,t] of Object.entries(academy.targets))if(t.travel||t.social||key.startsWith('join-')||key.startsWith('leave-')||key.includes('-arcane-alternate-')||key.includes('-honours-')||key.endsWith('-public-preparation')||key.endsWith('-research-apprentice')||key.endsWith('-research-exam')===false&&key.endsWith('-public-preparation')){extra.targets[key]=t;delete academy.targets[key];}s=register(s,academy,r.id+'-academy');s=register(s,extra,r.id+'-academy-facilities');}
 // Local public instruction and an actual decipherable historical source.
 {
 const languages=batch(),archive='valedorn-academy',location='valedorn-capital',notice='fact-old-imperial-inscription',translation='fact-old-imperial-translation';
 languages.facts[notice]=fact(archive,'A preserved Old Imperial inscription records an ancient waterway. Its script and technical terminology must be understood separately.');
 languages.facts[translation]={entityId:archive,kind:'fact',discovery:'resolved',text:'The inscription describes a raised spillway and a separate inspection passage; its builders distinguished drainage from navigable channels.'};
 languages.targets['old-imperial-notice']={location,progress:0,context:{publicNotice:true,description:'Inspect the public inscription facsimile',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[notice]}};
 for(const skill of ['old-imperial-script','old-imperial-speech','hydraulic-terminology','trade-speech'])languages.targets['study-'+skill]={location,progress:0,profession:{kind:'apprentice',profession:'linguistics',minimumCP:0,cost:0,seconds:1800,dc:1,cp:1,uses:100,requiresSkills:[],requiresQualifications:[],skill,wage:0,fee:0,employer:archive,reputation:0,development:{skills:[skill],challenge:45}}};
 languages.targets['translate-old-imperial-inscription']={location,progress:0,context:{description:'Decipher the Old Imperial waterway inscription',dc:1,cost:0,seconds:600,uses:1,requiresKnowledge:[notice],successFacts:[translation],research:{tools:{},samples:{},language:{profession:'linguistics',mastery:{'old-imperial-script':10,'hydraulic-terminology':10}}}}};
 for(const [region,skill] of [['dravaryn','dravaryn-script'],['elaris','elaris-speech'],['lythria','lythrian-nautical-terms']])languages.targets['study-'+skill]={location:region+'-capital',progress:0,profession:{...languages.targets['study-trade-speech'].profession,skill,employer:region+'-academy',development:{skills:[skill],challenge:45}}};
 s=register(s,languages,'language-instruction');
 }
 s=register(s,continentalBirthRegions(regions),'continental-birth-regions');
 // Trial realm links require the registered Dravaryn capital; train only after regional entities exist.
 for(const [i,b] of martialTrainingBatches(martial.martialLaws['foundation-martial'],martial.martialTechniques,{entity,link,fact,route}).entries())s=register(s,b,'mc01-training-'+i);
 for(const r of regions){s=register(s,nativeAcademyExtension(r),r.id+'-arcane-refinement');s=register(s,soulTraining(r,s.soulLaws['foundation-soul']),r.id+'-soul-training');}
 for(const [i,b] of arcaneHigherCurriculum(s).entries())s=register(s,b,'arcane-higher-curriculum-'+i);
 for(const g of guilds)s=register(s,guildBatch(g),'guild-'+g[0]);
 const nobleCharters={};for(const r of regions){const terms=charterTerms[r.id];nobleCharters['charter-'+r.id+'-noble-house']=localCharter(r.id,'noble-house',terms.noble,charterRoles('Head of House','House steward','House member'),{source:'guild-'+terms.source,objective:'public-service-review',minimumStanding:10,legitimacy:['recognised']});}
 s=register(s,{targets:nobleCharters},'regional-noble-charters');
 s=register(s,runicWorkshop({batch,entity,link}),'continental-runic-workshop');
 s=register(s,runicHigherWorkshop({entity,link,route}),'continental-runic-higher-workshop');
 s=register(s,runicApexWorkshop({entity,link,route}),'continental-runic-apex-workshop');
 s.actors['guild-artificers-leader'].agency.goals.push({id:'operate-commissioned-array',intent:'attempt',targetId:'runic-apex-operate',motive:'duty',priority:100,repeat:false,done:false});
 s.actors['guild-artificers-leader'].agency.goals.push({id:'accept-proven-portable',intent:'cultivate-runic',targetId:'continental-runic-accept-portable',motive:'duty',priority:100,repeat:false,done:false});
 s.actors['guild-artificers-leader'].agency.goals.push({id:'demonstrate-portable',intent:'attempt',targetId:'continental-runic-recipient-portable-use',motive:'duty',priority:99,repeat:false,done:false});
 const soulStudent='elaris-student-1';
 s=register(s,{soulEnroll:{[soulStudent]:{law:'foundation-soul',talent:{group:'soul',disciplines:['soul'],profile:'A'}}}},'soul-student');
 const soulFacetGoals=Array.from({length:s.soulLaws['foundation-soul'].foundationAnatomy?.[0]??2},(_,i)=>['facet-'+(i+1),89-i,false]);
 for(const [key,priority,repeat] of [['awaken',92,false],...soulFacetGoals,['study-perception',85,true],['perceive',84,false],['meditate',80,true]])s.actors[soulStudent].agency.goals.push({id:'soul-'+key,intent:'cultivate-soul',targetId:'elaris-soul-'+key,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})});
 s=register(s,adventurerFoundation({batch,entity,link}),'adventurer-fieldwork');
 for(const p of regionalPowers)s=register(s,buildRegionalPower(p,{batch,entity,link,fact,person,career,institution,leaderRoles,work,relation}),'power-'+p[0]);
 for(const c of mortalCommunities)s=register(s,communityBatch(c),'community-'+c.id);
 for(const r of regions)s=register(s,regionalCircleContest(r),r.id+'-circle-contest');
 for(const r of regions){const grants=regionalSponsorships(r),id=r.id,academy=id+'-academy',house='house-'+r.houses[0][0],source=s.targets[id+'-arcane-alternate-essence'];grants.targets[id+'-patron-training']={...structuredClone(source),arcane:{...source.arcane,effort:progressionDifficulty==='high'?12:4},sponsorshipAccess:{academy,sponsor:house}};if(progressionDifficulty==='high'){const run=s.targets[id+'-honours-runic'];grants.targets[id+'-patron-runic-training']={...structuredClone(run),runic:{...run.runic,effort:8},sponsorshipAccess:{academy,sponsor:house}};}s=register(s,grants,id+'-sponsorships');}
 const roads={targets:{}};
 for(const [a,b,seconds] of [['valedorn','asteria',172800],['valedorn','dravaryn',259200],['valedorn','lythria',172800],['asteria','elaris',172800],['lythria','elaris',259200]]){
  roads.targets['road-'+a+'-'+b]=route(a+'-capital',b+'-capital',seconds);roads.targets['road-'+b+'-'+a]=route(b+'-capital',a+'-capital',seconds);
 }
 s=register(s,roads,'roads');
 for(const [i,b] of arcaneApexCurriculum(s,{entity,link,route}).entries())s=register(s,b,'arcane-apex-curriculum-'+i);
 for(const [i,b] of soulApexCurriculum(s).entries())s=register(s,b,'soul-apex-curriculum-'+i);
 s=register(s,settlementManaRest(regions),'settlement-mana-rest');
 s=register(s,spatialTraining({batch,entity,link,fact}),'spatial-training');
 for(const [i,b] of spatialAdvancedTraining(s).entries())s=register(s,b,'spatial-advanced-'+i);
 s=register(s,spatialRiftFoundation(s,{entity,link}),'spatial-rift-foundation');
 s=register(s,genesisTraining({batch,entity,link}),'genesis-training');
 for(const [i,b] of genesisAdvancedTraining(s).entries())s=register(s,b,'genesis-advanced-'+i);
 s=register(s,regionalMarketBatch({batch,entity,link,fact,person,career}),'regional-markets');
 {
 const expedition=batch(),camp='highmere-survey-camp',origin='valedorn-ruin',notice='fact-highmere-survey-route';
 expedition.entities[camp]=entity('site','Highmere Survey Camp','An exposed survey site beyond the old ruins, reached by a full day on foot.',[link('entity',origin)]);
 expedition.facts[notice]=fact(origin,'The remote survey camp requires two trail rations and two sealed waters per leg. A field shelter prevents exposure damage. Carry supplies for the return journey as well.');
 expedition.targets['notice-highmere-survey-route']={location:origin,progress:0,context:{publicNotice:true,description:'Inspect the remote survey route notice',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:[],successFacts:[notice]}};
 for(const [id,from,to] of [['highmere-survey-out',origin,camp],['highmere-survey-back',camp,origin]])expedition.targets[id]={location:from,progress:0,travel:{to,cost:0,seconds:86400,requires:['walk'],knowledge:notice,journey:{supplies:{'trail-rations':2,'drinking-water':2},shelter:'field-shelter',exposure:6,fatigue:4,weather:[{season:'winter',condition:'Snow and freezing wind',visibility:'poor',durationPercent:150,extraExposure:4,closed:false},{season:'autumn',condition:'Heavy rain',visibility:'reduced',durationPercent:125,extraExposure:2,closed:false}]}}};
 s=register(s,expedition,'survey-expedition');
 }
 const helpers=worldHelpers();
 const relief=stonepineServiceBatch(helpers);s=register(s,relief.inputs,'ironwatch-relief-district');
 for(const actorId of relief.actors){
  const q={requestId:'foundation-relief-notice-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:[relief.info]}};
  const out=resolveGenesisDefinition(s,q,'gm');if(out.result.status!=='committed')throw Error(JSON.stringify(out.result));s=out.state;
  s.actors[actorId].agency.shareable.push(relief.info);s.actors[actorId].agency.civilianStewardship=[relief.settlement];
 }
 for(const spec of regionalTradeCharters){
  const charter=regionalTradeCharterBatch(helpers,spec);s=register(s,charter.inputs,'trade-charter-'+spec.id);
  for(const actorId of charter.leaders){
   const q={requestId:'foundation-charter-'+spec.id+'-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:[charter.info]}};
   const out=resolveGenesisDefinition(s,q,'gm');if(out.result.status!=='committed')throw Error(JSON.stringify(out.result));s=out.state;
   s.actors[actorId].agency.politicalStrategy=true;s.actors[actorId].agency.shareable.push(charter.info);
  }
 }
 s=register(s,applyLocalEraDefinitions(s,glassreachCivilization({...helpers,route}),worldSeed,era),'glassreach-civilization');
 const industry=glassreachIndustry(helpers);s=register(s,applyLocalEraDefinitions(s,industry.batch,worldSeed,era),'glassreach-industry');
 for(const [actorId,goals] of Object.entries(industry.goals))s.actors[actorId].agency.goals.push(...goals);
 if(!beastHeritages||typeof beastHeritages!=='object'||Array.isArray(beastHeritages)||Object.keys(beastHeritages).some(k=>!['wildlife-valedorn','wildlife-asteria','wildlife-dravaryn','wildlife-lythria','wildlife-elaris','wildlife-crownwind'].includes(k)))throw Error('invalid beast heritage selection');
 // One deliberately rare encounter in the normal opening world. Other
 // packages are available for trusted campaign authoring, not player choice.
 const chosenHeritages={...(!detailedWildlife?{'wildlife-elaris':'moonroot-thornstag'}:{}),...beastHeritages};
 s=register(s,divineFoundation(helpers,{progressionDifficulty}),'divine-foundation');
 for(const f of faiths){
  const faith=attachDivineTradition(buildFaith(f,helpers),f,helpers,{progressionDifficulty}),publicActions={targets:{}};
  // Actor agency requires its goal targets to exist during registration.
  // Keep those in the first atomic batch and register optional public actions
  // after their institutions, sites, actors and facts are established.
  const required=new Set(Object.values(faith.actors).flatMap(a=>(a.agency?.goals??[]).map(g=>g.targetId)));
  for(const [id,t] of Object.entries(faith.targets))if(!required.has(id)){publicActions.targets[id]=t;delete faith.targets[id];}
  s=register(s,faith,'faith-'+f[0]);
  if(Object.keys(publicActions.targets).length)s=register(s,publicActions,'faith-'+f[0]+'-public-actions');
 }
 const divineJurisdictions=divineJurisdictionDefinitions(s,{entity,link,fact,route});
 s=register(s,divineJurisdictions.definition,'divine-jurisdiction-definitions');
 for(const [actorId,facts] of Object.entries(divineJurisdictions.knowledge)){
  const q={requestId:'foundation-divine-jurisdiction-knowledge-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts}};
  const result=resolveGenesisDefinition(s,q,'gm');if(result.result.status!=='committed')throw Error(JSON.stringify(result.result));s=result.state;
 }
 s=register(s,divineJurisdictions.registration,'divine-jurisdiction-registry');
 for(const curriculum of divineProgressionCurricula(s)){
  s=register(s,curriculum.batch,'divine-curriculum-'+curriculum.actor);
  for(const [who,goals] of Object.entries(curriculum.goals))s.actors[who].agency.goals.push(...goals);
 }
 for(const [i,b] of covenantCurriculum(s).entries())s=register(s,b,'covenant-curriculum-'+i);
 for(const f of independentOrders)s=register(s,buildIndependentOrder(f,helpers),'order-'+f[0]);
 for(const b of clandestineBatches(helpers))s=register(s,b,Object.keys(b.organisations)[0]);
 // Normal campaigns do not simulate wildlife demographics or feeding.
 // Keep regional life scope for world-scale powers and genuine extinction.
 const habitat=h=>{if(!detailedWildlife)for(const b of Object.values(h.biospheres??{})){delete b.diet;delete b.reproduction;delete b.pressure;b.abstract=true;}return h;};
 for(const b of wildernessBatches({...helpers,route,detailedWildlife,progressionDifficulty,beastHeritages:chosenHeritages}))s=register(s,habitat(b),'wilderness-'+Object.keys(b.worldScopes)[0]);
 s=register(s,habitat(dragonTerritory({...helpers,route})),'auroral-dragon-territory');
 s=register(s,habitat(griffinHighlands({...helpers,route,detailedWildlife,beastHeritages:chosenHeritages})),'crownwind-highlands');
 for(const b of greatBestiary({...helpers,route,detailedWildlife,progressionDifficulty}))s=register(s,b,'bestiary-'+Object.keys(b.worldScopes)[0]);
 const craft=huntCraftFoundation(helpers,progressionDifficulty);s=register(s,craft,'hunt-craft-foundation');
 if(progressionDifficulty==='high')s=register(s,cultivationRestorativeFoundation(),'cultivation-restoratives');
 if(progressionDifficulty==='high')s=register(s,heavenlyTreasureFoundation(helpers),'heavenly-treasures');
 const weaponActions={targets:{}};for(const [key,x] of Object.entries(s.targets)){if(x.combat?.hunterKit&&['resonance-flare','spirit-seal'].includes(x.combat.hunterKit)){const id=key.replace('-counter-'+x.combat.hunterKit,'-weapon-counter');const t=structuredClone(x);delete t.combat.hunterKit;t.combat.weapon=true;t.combat.damage=18;weaponActions.targets[id]=t;const special=structuredClone(t);special.combat.weaponPower=true;special.context.requiresKnowledge.push(x.combat.hunterKit==='resonance-flare'?'fact-ember-resonance':'fact-oath-severance');weaponActions.targets[id.replace('-weapon-counter','-weapon-release')]=special;}}
 for(const [key,t] of Object.entries(weaponActions.targets))if(key.endsWith('-weapon-counter')&&t.combat.damageKind==='magical'){
  const native=structuredClone(t);native.context.cost=0;native.combat.scaling='native';native.arcaneUse={spell:'academy-flame-lance',application:'heat'};weaponActions.targets[key.replace('-weapon-counter','-flame-focus')]=native;
  const release=structuredClone(native);release.combat.weaponPower=true;release.context.requiresKnowledge.push('fact-prismatic-convergence');weaponActions.targets[key.replace('-weapon-counter','-prismatic-release')]=release;
 }
 s=register(s,weaponActions,'hunt-weapon-actions');
 for(const [i,b] of nativeFieldBatches(s).entries())s=register(s,b,'native-field-'+i);
 for(const [i,b] of expandedFieldBatches(s).entries())s=register(s,b,'expanded-field-'+i);
 for(const d of sacredFieldDefinitions(s)){
  s=register(s,d.definitions,'field-sacred-record-'+d.region);
  const q={requestId:'foundation-field-sacred-knowledge-'+d.region,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:d.patron,facts:[d.fact]}};
  const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;
  s=register(s,sacredFieldActions(s,d),'field-sacred-'+d.region);
 }
 for(const b of archaeologyBatches({...helpers,route}))s=register(s,b,'archaeology-'+Object.keys(b.actors)[0]);
 // Resolve the short pre-opening ancestral events using actual NPC requests.
 for(const slug of Object.keys(ancestralLegacies)){
  s=resolveAncestralPrelude(s,slug,helpers);
 }
 const justice=justiceBatch(helpers);s=register(s,justice.b,'justice-lythria');s.goods.stocks[justice.worker][justice.item]=1;
 for(const actorId of [justice.worker,'lythria-ruler']){const q={requestId:'foundation-customs-law-'+(actorId===justice.worker?'worker':'reviewer'),campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:[justice.info]}};const out=resolveGenesisDefinition(s,q,'gm');if(out.result.status!=='committed')throw Error(JSON.stringify(out.result));s=out.state;}
 s.actors[justice.worker].agency.goals.push(...justice.goals);
 const event=eventBatch(helpers);s=register(s,event.b,'events-highmere');
 {const q={requestId:'foundation-highmere-notice',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:event.npc,facts:[event.info]}};const out=resolveGenesisDefinition(s,q,'gm');if(out.result.status!=='committed')throw Error(JSON.stringify(out.result));s=out.state;}
 s.actors[event.npc].agency.shareable.push(event.info);
 if(generatedWorld){
  s=register(s,{entities:{'seeded-world-origin':entity('archive','Campaign genesis record','Private world generation provenance.')},facts:{'fact-seeded-world-origin':fact('seeded-world-origin','World generation v1; seed '+worldSeed+'; '+(worldFirst?'frontier connection ':'origin ')+region+'.')}},'seeded-world-origin');
  const frontiers=seededFrontierBatches(worldSeed,region,{...helpers,route},{detailedWildlife});
  for(const [i,b] of frontiers.entries())s=register(s,frontierEra(b,scopedEra(era,worldSeed,Object.keys(b.worldScopes)[0])),'seeded-frontier-'+(i+1));
  for(const [i,b] of seededInstitutionBatches(worldSeed,frontiers,helpers).entries())s=register(s,b,'seeded-institution-'+(i+1));
  s=register(s,seededRiftSources(worldSeed,frontiers.map((_,i)=>'seeded-frontier-'+(i+1)+'-town'),helpers),'seeded-rift-sources');
 }
 for(const id of Object.keys(s.economy.balances))s.economy.balances[id]=id==='a'?(openingStats?.coins??12):s.organisations[id]?institutionalOpeningCapital(s,id):id.startsWith('market-')?100:10;
 s=register(s,divineDefences(s),'native-divine-defences');
 if(worldFirst){
  if(physicalEndurance)for(const [id,a] of Object.entries(s.actors))if(id!=='a'&&a.living?.origin==='mortal'&&a.living.health.hp&&!s.spirits?.[id]){const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}
  s=registerGenesisPartner(s);
  s=registerSacredOpportunities(s,true);
  s=populateGeneratedWorld(s,worldSeed,physicalEndurance,helpers,era);
  s=registerHistoricalWorld(s,worldSeed,era,physicalEndurance);
 }
 s.economy.currencyUnit='copper';
 return {state:s,worldSeed,region,playerAge,creation,openingStats,physicalEndurance,generatedWorld,reliefInfo:relief.info,worldFirst,era};
}
function registerGenesisPartner(s,playerOnly=false){
 if(!playerOnly)s=register(s,genesisConservationGrounds({entity,link,route}),'genesis-conservation-grounds');
 const partner=genesisPartnerTraining(s,{playerOnly});
 if(playerOnly){if(Object.keys(partner.batch.targets).length){s=register(s,partner.batch,'genesis-player-partner');s.actors[partner.actor].agency.goals.push(...partner.goals);}return s;}
 s=register(s,partner.batch,'genesis-partner-training');
 const partnerKnowledge={requestId:'foundation-genesis-partner-interest',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:partner.actor,facts:[partner.fact]}};
 const partnerResult=resolveGenesisDefinition(s,partnerKnowledge,'gm');if(partnerResult.result.status!=='committed')throw Error(JSON.stringify(partnerResult.result));s=partnerResult.state;
 s.actors[partner.actor].agency.shareable.push(partner.fact);s.actors[partner.actor].agency.goals.push(...partner.goals);
 return s;
}
function registerSacredOpportunities(s,all=false,playerOnly=false){
 // Attach sacred opportunities after actors, sites, accounts and the player
 // have been enrolled. Definitions and missions register atomically.
 if(!playerOnly)for(const chapel of sacredChapelDefinitions(s,{entity,link,fact,route},all)){
  s=register(s,chapel.definition,'sacred-chapel-'+chapel.slug);
  for(const actorId of [chapel.patron,chapel.worker]){
   const q={requestId:'foundation-chapel-'+chapel.slug+'-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:[chapel.fact]}};
   const result=resolveGenesisDefinition(s,q,'gm');if(result.result.status!=='committed')throw Error(JSON.stringify(result.result));s=result.state;
  }
  s=register(s,chapel.registration,'sacred-chapel-site-'+chapel.slug);
 }
 for(const player of playerOnly?[true]:all?[false]:[false,true])for(const curriculum of sacredCurriculum(s,player)){
  s=register(s,curriculum.batch,'sacred-curriculum-'+curriculum.slug+'-'+(player?'player':'worker'));
  for(const [actorId,goals] of Object.entries(curriculum.goals))s.actors[actorId].agency.goals.push(...goals);
  if(!player)s.actors[curriculum.actor].agency.routine={interval:30,nextAt:Math.max(s.time,30)};
 }
 return s;
}
function finishFoundation({state:s,worldSeed,region,playerAge,creation,openingStats,physicalEndurance,generatedWorld,reliefInfo,worldFirst,established,era}){
 const helpers=worldHelpers();
 const opening=initializeCharacter(s,creation,region,playerAge,register,generatedWorld?worldSeed:undefined,established,era);if(creation)s=opening.state;
 if(generatedWorld&&creation&&!established){const local=openingCommunity(s,region,worldSeed,creation);s=register(s,local.batch,'opening-community');for(const id of local.members)s.economy.balances[id]=10;opening.facts.push(...local.facts);}
 if(!established?.authoredWorld){
 if(!worldFirst||!s.transmutation?.a||s.transmutation.a.law==='foundation-transmutation')s=registerGenesisPartner(s,worldFirst);
 const pocket=worldFirst&&s.dimensional?.a?.law!=='foundation-dimensional'?null:spatialPlayerPocket(s);if(pocket)s=register(s,pocket,'spatial-player-pocket');
 const expedition=glassreachExpeditionGates(s,helpers);
 if(expedition){
  s=register(s,expedition.batch,'glassreach-expedition-gates');
  const actorId='guild-artificers-leader',q={requestId:'foundation-expedition-charter',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:expedition.facts}};
  const out=resolveGenesisDefinition(s,q,'gm');if(out.result.status!=='committed')throw Error(JSON.stringify(out.result));s=out.state;
  s.actors[actorId].agency.shareable.push(...expedition.facts);
  s.actors[actorId].agency.goals.push({id:'appoint-expedition-quartermaster',intent:'appoint',targetId:expedition.appointment,motive:'duty',priority:85,repeat:false,done:false});
 }
 const garden=worldFirst&&s.transmutation?.a?.law!=='foundation-transmutation'?null:playerGenesisGarden(s);if(garden)s=register(s,garden,'genesis-player-garden');
 const agreement=worldFirst&&s.covenant?.a?.law!=='foundation-covenant'?null:playerCovenantAgreement(s,{entity,link,route,person,batch});
 if(agreement){
  s=register(s,agreement.batch,'player-covenant-agreement');
  const q={requestId:'foundation-player-covenant-terms',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:agreement.spirit,facts:[agreement.fact,...agreement.extraFacts]}};
  const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;
  const spirit=s.actors[agreement.spirit];spirit.agency.shareable.push(agreement.fact);spirit.agency.goals.push(...agreement.goals);spirit.agency.routine={interval:8,nextAt:s.time};
  for(const [i,b] of covenantAnnexCurriculum(s).entries())s=register(s,b,'covenant-annex-curriculum-'+i);
  const apex=covenantApexGrounds(s,{entity,link,route});
  s=register(s,apex.batch,'covenant-echo-scopes');
  for(const actorId of apex.spirits){
   const q={requestId:'foundation-echo-scope-knowledge-'+actorId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId,facts:apex.facts}};
   const result=resolveGenesisDefinition(s,q,'gm');if(result.result.status!=='committed')throw Error(JSON.stringify(result.result));s=result.state;
   s.actors[actorId].agency.goals.push(...structuredClone(apex.goals));
  }
 }
 if(!worldFirst||s.mysticism?.a?.law==='foundation-mysticism')s=registerSacredOpportunities(s,false,worldFirst);
 const inheritedTraining=inheritanceTrainingTargets(s,Object.keys(s.actors));if(Object.keys(inheritedTraining).length)s=register(s,{targets:inheritedTraining},'inherited-training');
 }
 // Ordinary local knowledge only; no automatic access to the GM's facts.
 const q={requestId:'foundation-local-knowledge',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[...new Set([...(established?established.facts:['fact-'+region+'-public','fact-'+region+'-academy',...mortalCommunities.filter(c=>c.region===region).map(c=>'fact-'+c.id),...(region==='dravaryn'?[reliefInfo]:[])]),...(creation?opening.facts:[])].filter(k=>!s.actors.a.knowledge.includes(k)))]}};
 if(q.inputs.facts.length){const r=resolveGenesisDefinition(s,q,'gm');if(r.result.status!=='committed')throw Error(JSON.stringify(r.result));s=r.state;}
 // New campaigns always have permanent native bodily development.
 // The ordinary mortal stamina pilot remains independently opt-in;
 // cultivators acquire its existing reservoir at attained milestones.
 if(physicalEndurance===true)for(const [id,a] of Object.entries(s.actors))if(a.living?.health&&a.living.origin!=='divine'&&a.living.health.hp>0&&!s.spirits?.[id]&&(!worldFirst||a.living.health.maxStamina===undefined)){const capacity=100+enduranceDevelopment(s,id);Object.assign(a.living.health,{stamina:capacity,maxStamina:capacity});}
 if(creation?.historicalAttainment){const {biography,knownFacts,...attainment}=creation.historicalAttainment;initializeGenesisHistoricalAttainment(s,attainment);}
 else s=resolveOpeningNativeHistory(s,creation,region,playerAge,register,resolve,established);
 if(generatedWorld&&!worldFirst){s=populateGeneratedWorld(s,worldSeed,physicalEndurance,helpers,era);s=registerHistoricalWorld(s,worldSeed,era,physicalEndurance);}
 initialiseMilitaryFunds(s);
 // Local treasury controls use the existing organisation action gateway.
 for(const [id,u] of Object.entries(s.militaryUnits??{}))ensureMilitaryControls(s,id,u);
 validate(s);const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);return s;
}

// A fresh world is an unpublished draft, not a playable campaign. The
// reserved fixture slot remains uninitialized until the final selection.
export function createStartingWorld(options={}){return finishFoundation(buildFoundation(options));}
// An authored draft uses the very same current native definitions, without
// installing named continental places, peoples, gods or institutions.
function prepareAuthoredWorld({campaignId,seed,physicalEndurance,era,progressionDifficulty}){
 if(typeof campaignId!=='string'||!Number.isSafeInteger(seed)||seed<0||seed>4294967295||typeof physicalEndurance!=='boolean')throw Error('invalid authored world identity');
 let s=currentFixture(campaignId);s.rng=seed;s.targets={};s.world=emptyWorld('gm');s.actors.a.location='reserved-player';s.actors.a.living=ordinaryHuman('Reserved player slot');
 const base={accounts:['a'],stocks:{a:{}},lifecycles:{a:{ageSeconds:18*YEAR}},...heritageFoundation({progressionDifficulty}),...faithFoundation({progressionDifficulty})};
 s=register(s,base,'authored-base');s.economy.currencyUnit='copper';
 s=register(s,spatialLifeFoundation({progressionDifficulty}),'authored-spatial-life');
 const martial=martialProductionFoundation({progressionDifficulty});
 s=register(s,{inheritanceCatalog:martial.inheritanceCatalog,supremeInheritances:martial.supremeInheritances},'authored-martial-heritage');
 s=register(s,{martialLaws:martial.martialLaws,martialTechniques:martial.martialTechniques},'authored-martial-law');
 for(const [i,b] of soulFoundation({progressionDifficulty}).entries())s=register(s,b,'authored-soul-'+i);
 const sacred=divineFoundation(worldHelpers(),{progressionDifficulty});s=register(s,{divineFirmamentLaws:sacred.divineFirmamentLaws,mysticismLaws:sacred.mysticismLaws},'authored-sacred-laws');
 // The shared catalogue and rarity distribution are native mechanics, not
 // geography or family canon. Birth regions and families remain authored.
 for(const [i,b] of continentalCatalogueBatches(s).entries())s=register(s,b,'authored-inheritance-'+i);
 s=register(s,continentalPools(s),'authored-inheritance-pools');
 validate(s);const obsolete=currentRulesReason(s);if(obsolete)throw Error(obsolete);
 const conditions=chooseHistoricalEra(seed,era);
 return {kind:'elyndra-world-draft',foundation:'authored',worldSeed:seed,physicalEndurance,state:s,...(conditions?{era:conditions}:{})};
}
export function prepareStartingWorld({campaignId,seed=123456789,worldRegion,detailedWildlife=false,beastHeritages={},physicalEndurance=true,era,foundation:mode='continental',progressionDifficulty='standard'}={}){
 if(!['continental','authored'].includes(mode))throw Error('unknown world foundation');
 if(mode==='authored'){
  if(worldRegion!==undefined||detailedWildlife||Object.keys(beastHeritages).length)throw Error('author independent geography and wildlife through world fill');
  return prepareAuthoredWorld({campaignId,seed,physicalEndurance,era,progressionDifficulty});
 }
 const foundation=buildFoundation({campaignId,seed,region:worldRegion,detailedWildlife,beastHeritages,physicalEndurance,generatedWorld:true,era,progressionDifficulty},true);
 validate(foundation.state);const obsolete=currentRulesReason(foundation.state);if(obsolete)throw Error(obsolete);
 return {kind:'elyndra-world-draft',worldSeed:foundation.worldSeed,physicalEndurance,reliefInfo:foundation.reliefInfo,state:foundation.state,...(foundation.era?{era:foundation.era}:{})};
}
function checkDraft(draft){
 if(draft?.kind!=='elyndra-world-draft'||!Number.isSafeInteger(draft.worldSeed)||draft.worldSeed<0||draft.worldSeed>4294967295||typeof draft.physicalEndurance!=='boolean'||draft.state?.actors?.a?.living?.name!=='Reserved player slot'||draft.state.world?.entities['person-player'])throw Error('invalid pre-character world draft');
 validate(draft.state);const obsolete=currentRulesReason(draft.state);if(obsolete)throw Error(obsolete);
}
// Ordinary GM authoring only: historical training, finite treasury
// endowment, organisations, genealogy, politics, sites and biographies
// share the existing owner. No live turn or player generation in this phase.
export function fillStartingWorld(draft,request){
 checkDraft(draft);
 const s=draft.state;
 if(!['gm-register','gm-reveal','gm-populate','gm-expand'].includes(request?.intent)||request.campaignId!==s.campaignId||!request.inputs)throw Error('invalid world fill request');
 const referencesReserved=value=>value==='a'||value&&typeof value==='object'&&Object.entries(value).some(([key,v])=>key==='a'||referencesReserved(v));
 if(referencesReserved(request.inputs))throw Error('world fill cannot refer to the reserved player');
 // Protect the reserved actor and its records from historical authoring.
 const out=resolve(s,request,'gm');
 if(out.result.status!=='committed'||out.state===s)return {draft,result:out.result};
 const n=out.state,obsolete=currentRulesReason(n);
 if(obsolete)return {draft,result:{status:'rejected',reason:obsolete}};
 const reserved=x=>({actor:x.actors.a,balance:x.economy?.balances.a,stock:x.goods?.stocks.a,kinship:x.kinship?.a,life:x.lifecycles?.a,background:x.backgrounds?.a,persona:x.personas?.a,mat:x.martial?.a,arc:x.arcane?.a,soul:x.souls?.a,run:x.runic?.a,dim:x.dimensional?.a,gen:x.transmutation?.a,cov:x.covenant?.a,mys:x.mysticism?.a,god:x.divineFirmaments?.a,memberships:Object.entries(x.organisations??{}).filter(([,o])=>o.members?.a).map(([id,o])=>[id,o.members.a])});
 if(n.time!==s.time||JSON.stringify(reserved(n))!==JSON.stringify(reserved(s))||n.world.entities['person-player'])throw Error('world fill cannot initialize the reserved player');
 if(draft.physicalEndurance)for(const [id,actor] of Object.entries(n.actors))if(!s.actors[id]&&actor.living?.origin==='mortal'&&!n.spirits?.[id]&&actor.living.health.hp&&actor.living.health.maxStamina===undefined){const capacity=100+enduranceDevelopment(n,id);Object.assign(actor.living.health,{stamina:capacity,maxStamina:capacity});}
 validate(n);return {draft:{...draft,state:n},result:out.result};
}
export function finishStartingWorld(draft,options={}){
 checkDraft(draft);let s=structuredClone(draft.state);
 if(draft.foundation==='authored')s=registerHistoricalWorld(s,draft.worldSeed,chooseHistoricalEra(draft.worldSeed,draft.era),draft.physicalEndurance,true);
 const {playerName,region,playerAge,creation,openingStats,context}=resolveEstablishedIdentity(s,options,(draft.worldSeed^0x5b19ac43)>>>0,regions,draft.foundation==='authored');
 const a=s.actors.a;a.location=context.location;a.living=mortalBody(playerName,creation.race,creation.subtype,creation.mixedHeritage,s);if(openingStats)a.attribute=openingStats.attribute;
 s.lifecycles.a={ageSeconds:playerAge*YEAR,registeredAt:s.time};s.economy.balances.a=openingStats?.coins??12;
 return finishFoundation({state:s,worldSeed:draft.worldSeed,region,playerAge,creation,openingStats,physicalEndurance:draft.physicalEndurance,generatedWorld:true,reliefInfo:draft.reliefInfo,worldFirst:true,established:context,era:draft.era===undefined?undefined:chooseHistoricalEra(draft.worldSeed,draft.era)});
}
