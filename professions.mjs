import {validateFunding} from './economic-funding.mjs';
import {isDeepStrictEqual} from 'node:util';
import {prepareSponsoredTraining} from './academy-sponsorship.mjs';
import {validateAssessmentTarget,prepareAssessment,applyAssessment} from './academy-assessments.mjs';
import {contextualConversations} from './dialogue.mjs';
import {recordBeastTraining} from './npc-agency.mjs';
import {provisionSpecies,prepareBeastProvision} from './wildlife-instincts.mjs';
import {regionAt} from './world-scope.mjs';
import {prepareOwnedMaterial,applyRecipeBatch} from './goods.mjs';
import {artisanAwards} from './artisan-distinction.mjs';
import {validLegacyHallTraining,legacyHallAccess} from './patronage.mjs';
// Trusted profession definitions and finite employer funds. No universal trade rank.
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const list=x=>Array.isArray(x)&&x.every(id)&&new Set(x).size===x.length;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const kinds=['work','qualify','apprentice'];
const empty=()=>({cp:0,skills:[],qualifications:[],reputation:0});
const only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const masteryValue=(c,k)=>c.skills.includes(k)?c.mastery?.[k]??10:0;
// Named degrees describe actual earned competence, not another rank ledger.
export const skillDegrees=Object.freeze([['Beginner',10],['Apprentice',20],['Competent',30],['Proficient',40],['Advanced',50],['Expert',65],['Master',80],['Grandmaster',90],['Pinnacle',100]].map(([name,minimum])=>Object.freeze({name,minimum})));
export function skillDegree(value){
 const index=skillDegrees.findLastIndex(x=>value>=x.minimum);
 return index<0?null:{name:skillDegrees[index].name,degree:index+1,mastery:value,next:skillDegrees[index+1]?.name??null};
}
// Unapplied skill experience is earned learning, not competence. It can
// fund demonstrated mastery but cannot award capability on its own.
// Retain the existing bounded application record only for novelty bonuses.
const applicationLimit=value=>value>=100?0:value>=90?3:value>=65?2:0;
const experienceCost=value=>value>=90?180:value>=80?90:value>=65?30:value>=50?20:10;
const nextMastery=value=>skillDegrees.find(d=>d.minimum>value)?.minimum??100;
const experienceCapacity=value=>experienceCost(value)*(nextMastery(value)-value);
const validApplication=x=>typeof x==='string'&&x.length<=250&&/^(work|qualify|apprentice|craft|appraise|repair|certify):[a-zA-Z0-9_:-]+$/.test(x);
function skillProgress(c,k){
 const d=skillDegree(masteryValue(c,k));
 return {...d,...(d.next?{experience:{available:c.masteryExperience?.[k]??0,capacity:experienceCapacity(d.mastery)},demonstratedApplications:c.masteryApplications?.[k]?.length??0}:{})};
}
function professionalApplication(p){
 // A new target name, employer, duration or DC is not a new method.
 return p.kind+':'+(p.development?.method??p.mentor?.actor??p.specialisation??'ordinary');
}
const masteryMinimum=v=>uint(v)&&v>=10&&v<=100?v:skillDegrees.find(d=>d.name===v)?.minimum;
const masteryRequirements=(d,m)=>rec(m)&&Object.keys(m).length>0&&Object.entries(m).every(([k,v])=>d.skills.includes(k)&&masteryMinimum(v)!==undefined);
const meetsMastery=(c,m)=>Object.entries(m??{}).every(([k,v])=>masteryValue(c,k)>=masteryMinimum(v));
// Language is a contextual application of existing professional mastery.
export function validLanguageRequirement(s,r){
 const d=own(s.economy?.professions,r?.profession)?s.economy.professions[r.profession]:null;
 return !!d&&only(r,['profession','mastery'])&&masteryRequirements(d,r.mastery);
}
export function languageReady(a,r){
 if(r===undefined)return true;
 const c=own(a.career,r.profession)?a.career[r.profession]:null;
 return !!c&&meetsMastery(c,r.mastery);
}
// A known occupation or examination can motivate further training in an
// already acquired skill. Use the same named/numeric mastery thresholds
// as ordinary professional preparation; practice cannot satisfy a target
// beyond the actual lesson's challenge.
export function professionalStudyNeeded(career,lesson,requirements){
 const c=career??empty();
 if(c.cp<lesson.minimumCP||lesson.requiresSkills.some(k=>!c.skills.includes(k))||lesson.requiresQualifications.some(k=>!c.qualifications.includes(k))||!meetsMastery(c,lesson.minimumMastery))return false;
 if(lesson.kind==='qualify')return !c.qualifications.includes(lesson.qualification);
 if(lesson.kind!=='apprentice')return false;
 if(lesson.skill&&!c.skills.includes(lesson.skill))return true;
 return requirements.some(p=>p.profession===lesson.profession&&(p.kind!=='qualify'||!c.qualifications.includes(p.qualification))&&(
  lesson.cp>0&&c.cp<p.minimumCP||
  (lesson.development?.skills??[]).some(k=>c.skills.includes(k)&&[p.minimumMastery?.[k],p.recognition?.mastery?.[k]].some(v=>v!==undefined&&masteryValue(c,k)<Math.min(masteryMinimum(v),lesson.development.challenge)))
 ));
}
// A discipline belongs to exactly one shared actor potential group. Profession
// definitions opt in by mapping their relevant skills to those disciplines.
// F is the ordinary baseline, including unmapped professions. Higher grades
// accelerate earned learning but cannot exceed the demonstrated challenge.
const learningRates=Object.freeze({F:3,E:4,D:6,C:9,B:13,A:18,S:25,SS:36});
function profileFor(a,discipline){return a?.living?.development?.potential.find(g=>g.disciplines.includes(discipline))?.profile;}
function learningRate(a,d,k){const p=profileFor(a,d?.talent?.[k]);return own(learningRates,p)?learningRates[p]:learningRates.F;}
// Aptitude improves application only through demonstrated competence.
// A gifted novice does not gain a credential, skill, or expert precision.
// Average across required skills rather than adding bonuses per skill.
const precisionByProfile=Object.freeze({F:0,E:1,D:2,C:3,B:4,A:5,S:7,SS:9});
export function professionalPrecision(actor,definition,career,skills){
 if(!career||!skills.length)return 0;
 return Math.floor(skills.reduce((sum,k)=>{
  if(!career.skills.includes(k))return sum;
  const profile=profileFor(actor,definition?.talent?.[k]);
  return sum+Math.min(precisionByProfile[profile]??0,Math.max(0,Math.floor((masteryValue(career,k)-10)/10)));
 },0)/skills.length);
}
// Draw latent professional aptitude once, using the existing native
// eight-grade distribution, only on committed demonstrated learning.
const talentWeights=[400,250,150,100,60,30,9,1];
function establishProfessionalPotential(s,a,d,k){
 const discipline=d?.talent?.[k];
 if(!s||!discipline||profileFor(a,discipline)!==undefined)return;
 const dev=a.living.development??={ancestry:{lineages:[]},constitutions:[],potential:[]};
 let group=discipline,i=0;
 while(dev.potential.some(g=>g.group===group))group='professional-'+discipline+'-'+(++i);
 let x;do{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;x=s.rng;}while(x>=4294967000);
 let n=x%1000,profile;
 for(const [i,k] of Object.keys(learningRates).entries()){if(n<talentWeights[i]){profile=k;break;}n-=talentWeights[i];}
 dev.potential.push({group,disciplines:[discipline],profile});
}
function validTalent(d){
 return d.talent===undefined||rec(d.talent)&&Object.keys(d.talent).length>0&&Object.entries(d.talent).every(([k,v])=>d.skills.includes(k)&&id(v));
}
function validSpecialisations(s,d){
 return d.specialisations===undefined||rec(d.specialisations)&&Object.entries(d.specialisations).every(([k,v])=>id(k)&&only(v,['mastery','knowledge','qualifications','constitution','precision','workmanship'])&&masteryRequirements(d,v.mastery)&&(v.knowledge===undefined||list(v.knowledge)&&v.knowledge.every(k=>own(s.world?.facts,k)&&s.world.facts[k].kind==='fact'))&&(v.qualifications===undefined||list(v.qualifications)&&v.qualifications.every(k=>d.qualifications.includes(k)))&&(v.constitution===undefined||only(v.constitution,['id','nativeLaw'])&&id(v.constitution.id)&&id(v.constitution.nativeLaw))&&uint(v.precision)&&v.precision<=6&&uint(v.workmanship)&&v.workmanship<=15);
}
export function eligibleSpecialisation(a,d,c,key){
 const x=own(d?.specialisations,key)?d.specialisations[key]:null;
 if(!x||!c||!meetsMastery(c,x.mastery)||x.knowledge?.some(k=>!a.knowledge.includes(k))||x.qualifications?.some(k=>!c.qualifications.includes(k))||x.constitution&&!a.living?.development?.constitutions.some(v=>v.id===x.constitution.id&&v.nativeLaw===x.constitution.nativeLaw&&v.expression==='expressed'))return null;
 return x;
}
export function validCreationSpecialisation(d,key,skills){const x=own(d?.specialisations,key)?d.specialisations[key]:null;return !!x&&Object.keys(x.mastery).every(k=>skills.includes(k));}
export function validRecognition(d,r){
 return only(r,['mastery','qualifications','distinctions','reputation'])&&(r.distinctions===undefined||uint(r.distinctions)&&r.distinctions>0)&&(r.reputation===undefined||Number.isSafeInteger(r.reputation)&&r.reputation>=-100&&r.reputation<=100)&&(r.mastery===undefined||masteryRequirements(d,r.mastery))&&(r.qualifications===undefined||list(r.qualifications)&&r.qualifications.length>0&&r.qualifications.every(k=>d.qualifications.includes(k)))&&(r.mastery!==undefined||r.qualifications!==undefined||r.distinctions!==undefined||r.reputation!==undefined);
}
export function meetsRecognition(s,a,profession,r){
 if(!r)return true;const c=s.actors[a]?.career?.[profession];return !!c&&meetsMastery(c,r.mastery)&&!r.qualifications?.some(k=>!c.qualifications.includes(k))&&c.reputation>=(r.reputation??-100)&&artisanAwards(s,a,profession).length>=(r.distinctions??0);
}
function validLevels(d){
 return Array.isArray(d.levels)&&d.levels.length>0&&d.levels[0]?.cp===0&&d.levels.every((l,i)=>rec(l)&&uint(l.cp)&&typeof l.title==='string'&&l.title.trim()&&(i===0?l.recognition===undefined:l.cp>=d.levels[i-1].cp&&(l.cp>d.levels[i-1].cp||l.recognition!==undefined))&&(l.recognition===undefined||validRecognition(d,l.recognition)));
}
// One demonstrated-competence record for practical work, teaching and manufacture.
// Authored challenge measures difficulty rather than time served; mastered tasks plateau.
export function advanceMastery(c,skills,challenge,actor,definition,state,outcome={}){
 const growth={},failed=outcome.success===false;
 if(outcome.interrupted||failed&&(!Number.isSafeInteger(outcome.total)||!Number.isSafeInteger(outcome.dc)||outcome.dc-outcome.total<1||outcome.dc-outcome.total>5))return growth;
 const duration=Number.isSafeInteger(outcome.seconds)&&outcome.seconds>0?Math.min(3,1+Math.floor(Math.log2(1+outcome.seconds/60))):1;
 for(const k of skills){
  if(!c?.skills.includes(k)){if(failed)continue;throw Error('unknown professional skill');}
  const before=masteryValue(c,k),next=nextMastery(before);
  if(before>=100)continue;
  establishProfessionalPotential(state,actor,definition,k);
  const aptitude=learningRate(actor,definition,k),cost=experienceCost(before),previous=c.masteryExperience?.[k]??0;
  const limit=applicationLimit(before);
  let novel=false;
  if(limit&&!failed&&challenge>=next&&validApplication(outcome.application)&&(c.masteryApplications?.[k]?.length??0)<limit){
   const methods=(c.masteryApplications??={})[k]??=[];
   if(!methods.includes(outcome.application)){methods.push(outcome.application);novel=true;}
  }
  // Challenging work earns more learning than familiar exercises; even
  // routine practice has diminishing but positive returns. A longer real
  // lesson and a genuinely new method improve learning, not task rewards.
  const base=aptitude*10*duration;
  let earned=challenge>before?base:Math.max(1,Math.floor(base*challenge*challenge/(4*before*before)));
  if(!failed&&outcome.instructed)earned+=Math.floor(earned/4);
  if(novel)earned+=Math.floor(earned/4);
  if(failed)earned=Math.max(1,Math.floor(earned/3));
  const available=previous+earned;
  const divisor=before>=90?24:before>=80?12:before>=65?4:before>=50?2:1;
  const rate=Math.max(1,Math.floor(aptitude/divisor));
  const ceiling=failed?Math.min(challenge-1,next-1):Math.min(challenge,before<50?50:next);
  // Experience may accelerate a meaningful demonstration, but cannot
  // exceed its challenge or substitute for successful degree advancement.
  const gain=failed?Math.max(1,Math.floor(rate/4)):rate+Math.min(rate,Math.floor(previous/cost));
  const points=Math.max(0,Math.min(gain,ceiling-before,Math.floor(available/cost)));
  const after=before+points,used=points*cost,remaining=Math.min(experienceCapacity(after),available-used);
  if(points)(c.mastery??={})[k]=after;
  if(remaining)(c.masteryExperience??={})[k]=remaining;
  else if(own(c.masteryExperience,k)){delete c.masteryExperience[k];if(!Object.keys(c.masteryExperience).length)delete c.masteryExperience;}
  if(after>=next&&own(c.masteryApplications,k)){delete c.masteryApplications[k];if(!Object.keys(c.masteryApplications).length)delete c.masteryApplications;}
  // Report credited experience, including that immediately converted to
  // capability, rather than pretending discarded overflow was earned.
  const credited=Math.max(0,used+remaining-previous);
  if(points||remaining!==previous)growth[k]={before,after,experience:{earned:credited,used,available:remaining}};
 }
 return growth;
}
import {validateHuntReport,prepareHuntReport,validateSurveyReport,prepareSurveyReport,partyAgreements,partyCanSupport} from './adventurer-contracts.mjs';
export function validateProfessions(s){
 const e=s.economy;
 if(e!==undefined){
  if(!rec(e)||!rec(e.balances)||!rec(e.professions)||own(e,'currencyUnit')&&e.currencyUnit!=='copper')throw Error('invalid economy');
  for(const [k,v] of Object.entries(e.balances))if(!id(k)||!uint(v))throw Error('invalid balance');
  validateFunding(s);
  for(const [k,d] of Object.entries(e.professions)){
   if(!id(k)||!rec(d)||!list(d.skills)||!list(d.qualifications)||!validLevels(d)||!validTalent(d)||!validSpecialisations(s,d))throw Error('invalid profession definition');
  }
 }
 // Several professions can use the same underlying potential discipline.
 // Validate that shared profile once per actor and discipline.
 const disciplines=new Set(Object.values(e?.professions??{}).flatMap(d=>Object.values(d.talent??{})));
 for(const a of Object.values(s.actors))for(const discipline of disciplines){const p=profileFor(a,discipline);if(p!==undefined&&!own(learningRates,p))throw Error('invalid professional potential profile');}
 for(const [actorId,a] of Object.entries(s.actors))if(own(a,'career')){
  if(!a.living||!rec(a.career)||!own(e?.balances,actorId))throw Error('invalid career');
  for(const [k,c] of Object.entries(a.career)){
   const d=e.professions[k];if(!own(e.professions,k)||!rec(c)||!uint(c.cp)||!list(c.skills)||!list(c.qualifications)||!Number.isSafeInteger(c.reputation)||Math.abs(c.reputation)>100||c.skills.some(x=>!d.skills.includes(x))||c.qualifications.some(x=>!d.qualifications.includes(x))||c.mastery!==undefined&&(!rec(c.mastery)||Object.entries(c.mastery).some(([k,v])=>!c.skills.includes(k)||!uint(v)||v<10||v>100)))throw Error('invalid career record');
   if(c.masteryApplications!==undefined&&(!rec(c.masteryApplications)||!Object.keys(c.masteryApplications).length||Object.entries(c.masteryApplications).some(([skill,methods])=>!c.skills.includes(skill)||!Array.isArray(methods)||!methods.length||methods.length>applicationLimit(masteryValue(c,skill))||new Set(methods).size!==methods.length||!methods.every(validApplication))))throw Error('invalid professional application evidence');
   if(c.masteryExperience!==undefined&&(!rec(c.masteryExperience)||!Object.keys(c.masteryExperience).length||Object.entries(c.masteryExperience).some(([skill,x])=>!c.skills.includes(skill)||!uint(x)||!x||x>2400)))throw Error('invalid professional skill experience');
  }
 }
 for(const t of Object.values(s.targets))if(own(t,'profession')){
  const p=t.profession,d=e?.professions?.[p?.profession];
  if(!rec(p)||!id(p.profession)||!own(e?.professions,p.profession)||!kinds.includes(p.kind)||!uint(p.minimumCP)||!uint(p.cost)||!uint(p.seconds)||!p.seconds||!uint(p.dc)||!uint(p.cp)||!uint(p.uses)||!list(p.requiresSkills)||!list(p.requiresQualifications)||p.requiresSkills.some(x=>!d.skills.includes(x))||p.requiresQualifications.some(x=>!d.qualifications.includes(x))||p.skill!==undefined&&!d.skills.includes(p.skill)||p.kind==='qualify'&&(!d.qualifications.includes(p.qualification)||p.requiresQualifications.includes(p.qualification)||p.cp!==0||p.skill!==undefined)||p.kind!=='qualify'&&own(p,'qualification')||!uint(p.wage)||!uint(p.fee)||!id(p.employer)||!own(e.balances,p.employer)||own(s.actors,p.employer)&&!(p.kind==='apprentice'&&p.mentor?.actor===p.employer&&p.wage===0&&p.reputation===0&&!t.affiliation&&!p.legacyHall&&!p.beastTraining&&!p.surveyReport&&!p.huntReport)||!Number.isSafeInteger(p.reputation)||Math.abs(p.reputation)>100||['travel','social','healthCare','nativePractice','nativeChallenge'].some(k=>own(t,k)))throw Error('invalid professional target');
  if(p.requiresKnowledge!==undefined&&(!list(p.requiresKnowledge)||!p.requiresKnowledge.length||p.requiresKnowledge.some(k=>s.world?.facts[k]?.kind!=='fact')))throw Error('invalid professional knowledge');
  if(p.specialisation!==undefined&&(!id(p.specialisation)||!own(d.specialisations,p.specialisation)))throw Error('invalid professional specialisation');
  if(p.minimumMastery!==undefined&&!masteryRequirements(d,p.minimumMastery))throw Error('invalid professional mastery requirement');
  if(p.development!==undefined&&(!only(p.development,['skills','challenge','method'])||!list(p.development.skills)||!p.development.skills.length||p.development.skills.some(k=>!d.skills.includes(k))||!uint(p.development.challenge)||p.development.challenge<10||p.development.challenge>100||p.dc===0||p.development.method!==undefined&&(!id(p.development.method)||s.world?.facts[p.development.method]?.kind!=='fact'||!p.requiresKnowledge?.includes(p.development.method))))throw Error('invalid professional development');
  if(p.recognition!==undefined&&!validRecognition(d,p.recognition))throw Error('invalid professional recognition requirement');
  if(p.minimumReputation!==undefined&&(!Number.isSafeInteger(p.minimumReputation)||Math.abs(p.minimumReputation)>100))throw Error('invalid reputation requirement');
  validateAssessmentTarget(s,t);validateHuntReport(s,t);validateSurveyReport(s,t);
  if(p.beastTraining!==undefined){
   const x=p.beastTraining,b=s.actors[x?.actor],trial=s.targets[x?.trial];
   if(!only(x,['actor','trial','material','feeding'])||own(x,'feeding')&&x.feeding!==true||!b?.wildlife||!b.agency||p.profession!=='beast-training'||!['apprentice','work'].includes(p.kind)||p.wage!==0||p.dc===0||!p.development?.skills.includes('handling')||!p.requiresKnowledge?.includes(s.wildSpecies[b.wildlife.species].fact)||x.trial!==undefined&&(!id(x.trial)||trial?.biologicalTrial?.actor!==x.actor||trial.location!==t.location||p.kind!=='work'||!p.requiresSkills.includes('handling')))throw Error('invalid beast training');
   if(x.feeding===true){
    const prey=provisionSpecies(s,x.actor);
    if(!prey||x.trial!==undefined||p.kind!=='work'||p.cp!==0||p.reputation!==0||!p.requiresSkills.includes('handling')||!p.requiresKnowledge.includes(s.wildSpecies[prey].fact)||!id(x.material)||s.goods?.items[x.material]?.kind!=='material'||!Object.values(s.targets).some(t0=>t0.goods?.kind==='gather'&&t0.goods.item===x.material&&t0.goods.harvest?.species===prey))throw Error('invalid beast provision');
   }else if(x.material!==undefined){
    const approach=!x.trial;
    if(!id(x.material)||s.goods?.items[x.material]?.kind!=='material'||!p.specialisation||approach&&(!b.wildlife.aggressive||p.specialisation!=='dangerous-beast-handling'||p.kind!=='work'||!p.requiresSkills.includes('handling'))||!Object.values(s.targets).some(t0=>t0.location===t.location&&t0.goods?.kind==='gather'&&t0.goods.item===x.material&&(approach?!!t0.goods.harvest&&t0.goods.harvest.species===(s.biospheres?.[regionAt(s,t.location)]?.diet?.[b.wildlife.species]?.prey??s.wildSpecies[b.wildlife.species].provisionPrey)&&p.requiresKnowledge.includes(s.wildSpecies[t0.goods.harvest.species].fact):s.wildSpecies[t0.goods.harvest?.species]?.family==='plant')))throw Error('invalid beast conditioning material');
   }
  }
  if(p.legacyHall!==undefined&&(!id(p.legacyHall)||!validLegacyHallTraining(s,t)))throw Error('invalid legacy hall training');
  if(p.mentor!==undefined){const m=p.mentor;if(p.kind!=='apprentice'||!only(m,['actor','fact','mastery','qualification'])||!s.actors[m.actor]?.agency||s.world?.facts[m.fact]?.kind!=='fact'||!masteryRequirements(d,m.mastery)||m.qualification!==undefined&&!d.qualifications.includes(m.qualification))throw Error('invalid apprenticeship mentor');}
  if(own(s.actors,p.employer)){
   const taught=[...new Set([...(p.skill?[p.skill]:[]),...(p.development?.skills??[])])];
   if(!taught.length||taught.some(skill=>!own(p.mentor.mastery,skill)))throw Error('invalid private tutor expertise');
  }
  if(p.kind==='qualify'&&p.wage!==0)throw Error('invalid qualification wage');
 }
}
// A named mentor opens an existing apprenticeship opportunity through
// voluntary, finite consent. No skill or native proof is awarded by dialogue.
const mentorAlive=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
function mentorshipRecords(s){return Object.values(s.history??{}).flatMap(h=>h.result.success===true&&h.result.social?.mentorship?[h.result.social.mentorship]:[]);}
export function mentorships(s,a){
 const rs=mentorshipRecords(s),closed=new Set(rs.filter(x=>x.kind==='withdrawn').map(x=>x.id));
 const used=new Set(Object.values(s.history??{}).flatMap(h=>[h.result.occupation?.mentorship,h.result.trainingMentorship?.id]).filter(Boolean));
 return rs.filter(x=>x.kind==='accepted'&&(x.student===a||x.mentor===a)).map(x=>({...x,status:used.has(x.id)?'completed':closed.has(x.id)||!mentorAlive(s,x.mentor)||!mentorAlive(s,x.student)?'withdrawn':s.time>=x.until?'expired':'active'}));
}
// A native lesson is an existing registered practice action, not a new
// profession or a second progression owner. Qualification is earned native
// evidence for the exact subject; broad rank or social rank alone is not enough.
export function nativeTeachingQuality(s,a,b){
 const student=s.actors[a],teacher=s.actors[b];
 if(!student||!teacher)return {kind:'native-mentor',factor:3};
 const shared=Object.entries(s.organisations??{}).filter(([id,o])=>o.members[a]&&o.members[b]&&student.knowledge.includes(o.entryFact??'fact-'+id)&&teacher.knowledge.includes(o.entryFact??'fact-'+id)&&(o.roles[o.members[b].role]?.rank??0)>(o.roles[o.members[a].role]?.rank??0));
 const family=shared.some(([id])=>s.world?.entities[id]?.kind==='noble-house'),institution=shared.some(([id,o])=>o.academy||o.circle||['sect','cultivation-sect','guild','order'].includes(s.world?.entities[id]?.kind));
 return {factor:family?5:institution?4:3,kind:family?'family-mentor':institution?'institutional-mentor':'native-mentor'};
}
// Voluntary method transmission remains an ordinary NPC aid decision.
// Membership changes the disposition threshold, not knowledge or consent.
export function nativeTransmissionPriority(s,teacher,student,owner){
 const a=s.actors[teacher],b=s.actors[student],person=a?.agency?.personality,relation=a?.agency?.relationships?.[student];
 if(!person||!relation||!mentorAlive(s,teacher)||!mentorAlive(s,student)||a.location!==b.location||relation.resentment>20)return 0;
 const m=s[owner]?.[teacher],n=s[owner]?.[student];if(!m||m.law!==n?.law)return 0;
 if(person.compassion>=65&&relation.trust>=40)return 70;
 const registry={martial:'martialLaws',arcane:'arcaneLaws',runic:'runicLaws',souls:'soulLaws',dimensional:'dimensionalLaws',transmutation:'transmutationLaws',covenant:'covenantLaws',mysticism:'mysticismLaws',divineFirmaments:'divineFirmamentLaws'}[owner];
 if(!s[registry]?.[m.law]?.groupedAptitude||person.compassion<50||person.compassion+person.diligence<110||(relation.fear??0)>30)return 0;
 const {factor}=nativeTeachingQuality(s,student,teacher);
 return factor===5&&relation.trust>=10?78:factor===4&&relation.trust>=20?74:0;
}
export function nativeLesson(s,a,b,t){
 const student=s.actors[a],teacher=s.actors[b];
 if(!student||!teacher?.agency||a===b||!mentorAlive(s,a)||!mentorAlive(s,b)||student.location!==t?.location||teacher.location!==t.location||!Object.keys(t).every(k=>['location','progress','affiliation','sponsorshipAccess','martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism','godhood'].includes(k)))return null;
 const specs=[['martial','martial','martialLaws'],['soul','souls','soulLaws'],['arcane','arcane','arcaneLaws'],['runic','runic','runicLaws'],['dimensional','dimensional','dimensionalLaws'],['transmutation','transmutation','transmutationLaws'],['covenant','covenant','covenantLaws'],['mysticism','mysticism','mysticismLaws'],['godhood','divineFirmaments','divineFirmamentLaws']];
 for(const [key,owner,registry] of specs){
  const p=t[key],m=s[owner]?.[a],n=s[owner]?.[b],l=s[registry]?.[p?.law];if(!p||!l?.groupedAptitude||m?.law!==p.law||n?.law!==p.law)continue;
  let proven=false,rank=0,manual;
  if(key==='martial'){
   rank=n.proofs.length; if(p.kind==='condition')proven=n.proofs.includes(p.subject);
   if(p.kind==='refine-pathway')proven=n.depth?.refined?.[p.subject]===l.depth?.refinement[p.subject]&&!!l.depth?.refinement[p.subject];
   if(p.kind==='study-technique'){proven=n.depth?.techniques?.[p.subject]?.proven===true;manual=s.martialTechniques?.[p.subject]?.knowledge;}
  }else if(key==='soul'){
   rank=n.proofs.length;const subject=p.kind.slice(6);proven=['perception','resonance','refinement'].includes(subject)&&p.kind.startsWith('study-')&&n[subject]===l[subject]&&rank>m.proofs.length;
  }else if(key==='arcane'){
   rank=n.circle+1;if(p.kind==='study-principle')proven=n.circle>=0&&n.study[p.subject]===l.principles[p.subject]?.study;
   if(p.kind==='practice-spell'){proven=n.spells[p.subject]?.proven===true;manual=s.arcaneSpells?.[p.subject]?.manual;}
  }else if(key==='runic'){
   rank=n.order;if(p.kind==='study-glyph')proven=n.study[p.subject]===l.glyphs[p.subject]?.study;
   if(p.kind==='practice-pattern'){proven=Object.entries(s.runicArtifacts??{}).some(([id,v])=>v.proven&&(v.creator??v.owner)===b&&s.runicSites[id]?.pattern===p.subject);manual=s.runicPatterns?.[p.subject]?.manual;}
  }else if(['dimensional','transmutation','covenant'].includes(key)){
   rank=n.proofs.length;proven=p.kind==='study'&&!!l.studyRequirements?.[p.subject]&&n.study[p.subject]===l.studyRequirements[p.subject]&&rank>m.proofs.length;
  }else if(key==='mysticism'){
   rank=n.proofs.length;const i=m.proofs.length;proven=p.kind==='study-liturgy'&&rank>i&&n.liturgy?.[i]===l.liturgyRequirements?.[i]&&!!l.liturgyRequirements?.[i]&&teacher.knowledge.includes(s.mysticismSites?.[p.site]?.fact);
  }else if(key==='godhood'){
   rank=n.proofs.length;const i=m.proofs.length;proven=p.kind==='refine-firmament'&&rank>i&&n.alignment?.[i]===l.alignmentRequirements?.[i]&&!!l.alignmentRequirements?.[i];
  }
  if(!proven||manual&&(!teacher.knowledge.includes(manual)||!student.knowledge.includes(manual))||prepareSponsoredTraining(s,a,t,p.seconds)?.reason)continue;
  const f=t.affiliation,o=s.organisations?.[f?.id],member=o?.members[a];
  if(f&&(!member||!f.roles.includes(member.role)||member.standing<(f.minimumStanding??-100)||!student.knowledge.includes(o.entryFact??'fact-'+f.id)))continue;
  // A higher standing or a family title never substitutes for native proof.
  // Shared known institutional membership supports a better lesson only
  // when the teacher occupies an actual senior role.
  const instruction=nativeTeachingQuality(s,a,b);
  const remaining=key==='mysticism'?l.liturgyRequirements[m.proofs.length]-(m.liturgy?.[m.proofs.length]??0):key==='covenant'?l.studyRequirements[p.subject]-(m.study[p.subject]??0):undefined;
  if(remaining!==undefined&&remaining<=0)continue;
  return {key,rank,seconds:p.seconds,remaining,...instruction};
 }
 return null;
}
export function prepareNativeMentorship(s,q,t,plans){
 const combined=t.cultivationAid?.lesson;
 if(!Object.values(plans).some(x=>x?.gain>0||x?.studyGain>0))return combined?{reason:'mentorship-capability'}:null;
 const record=mentorships(s,q.actorId).find(x=>x.student===q.actorId&&(combined?x.id===combined:x.target===q.targetId)&&x.status==='active'&&x.native===true);
 if(!record)return combined?{reason:'mentorship-unavailable'}:null;
 let original=t;
 if(combined){
  original=s.targets[record.target];
  if(!original||original.cultivationAid)return {reason:'mentorship-unavailable'};
  const {cultivationAid,progress,...assisted}=t,{progress:originalProgress,...agreed}=original;
  // Consent covers the exact agreed practice, at its original location,
  // difficulty, duration and access. Only the student's ordinary aid differs.
  if(!isDeepStrictEqual(assisted,agreed))return {reason:'mentorship-capability'};
 }
 const lesson=nativeLesson(s,q.actorId,record.mentor,original),plan=lesson&&plans[lesson.key];
 if(!lesson||!plan||s.time+lesson.seconds>record.until)return {reason:'mentorship-unavailable'};
 // Do not batch teacher time or multiply already-completed evidence. The
 // native owner provides the exact remaining workload; retain its costs.
 const field=plan.sustainedGainField??(lesson.key==='transmutation'||lesson.key==='covenant'?'studyGain':'gain'),remaining=plan.sustainedRemaining??lesson.remaining;
 if(!Number.isSafeInteger(remaining)||remaining<=0||!Number.isSafeInteger(plan[field])||plan[field]<=0)return {reason:'mentorship-capability'};
 const quality=plan.trainingEnvironment?.factor??1;
 const suppressed=quality<1;
 plan[field]=Math.min(remaining,Math.floor(plan[field]*(suppressed?lesson.factor:Math.max(quality,lesson.factor)/quality)));
 if(!suppressed&&lesson.factor>=quality)plan.trainingEnvironment={kind:lesson.kind,factor:lesson.factor};
 // Preserve the native workload for the following ordinary material planner.
 // That planner deletes it after the single combined action; no batching.
 if(combined)plan.sustainedRemaining=remaining;else delete plan.sustainedRemaining;
 return {id:record.id,mentor:record.mentor,student:record.student,target:record.target,system:lesson.key,factor:Math.max(quality,lesson.factor)};
}

function mentorQualified(s,t){
 const p=t.profession,m=p.mentor,a=s.actors[m.actor],c=a?.career?.[p.profession];
 return mentorAlive(s,m.actor)&&a.location===t.location&&a.knowledge.includes(m.fact)&&!!c&&meetsMastery(c,m.mastery)&&(!m.qualification||c.qualifications.includes(m.qualification));
}
// A faculty member may consider a student's earned academic record as
// evidence of reliability, without changing their personal relationship.
// Ordinary private mentorship continues to depend on personal disposition.
function facultyConfidence(s,t,a,b){
 const f=t.affiliation,o=s.organisations?.[f?.id],student=o?.members[a],mentor=o?.members[b];
 if(!o?.academy||!student||student.role!==o.entryRole||!mentor||mentor.role===o.entryRole||student.standing<Math.max(3,f.minimumStanding??0))return 0;
 const c=s.actors[a].career?.[t.profession.profession];
 return c&&masteryValue(c,'research')>=20?Math.min(40,student.standing*10):0;
}
function localMentorshipOptions(s,a){
 const actor=s.actors[a];if(!actor.living?.health.hp)return [];
 const contextual=new Map(contextualConversations(s,a).map(x=>[x.npcId,x]));
 const active=new Set(mentorships(s,a).filter(x=>x.status==='active').map(x=>x.target));
 const nativeOptions=[],teachers=new Map(contextual);
 if(!actor.agency)for(const [targetId,t] of Object.entries(s.targets))if(t.social?.kind==='greet'&&!t.secret&&!t.opportunity&&t.location===actor.location&&s.actors[t.social.npc]?.location===actor.location&&s.actors[t.social.npc]?.agency)teachers.set(t.social.npc,{targetId,name:s.actors[t.social.npc].living.name});
 const nativeTargets=Object.entries(s.targets).filter(([id,t])=>!active.has(id)&&t.location===actor.location&&['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism','godhood'].some(key=>t[key]));
 for(const [b,conversation] of teachers)for(const [targetId,t] of nativeTargets){
  if(active.has(targetId)||t.location!==actor.location)continue;
  const lesson=nativeLesson(s,a,b,t);if(lesson)nativeOptions.push({targetId,conversationTarget:conversation.targetId,mentor:b,name:conversation.name??s.actors[b].living.name,discipline:lesson.key,subject:t[lesson.key].subject??t[lesson.key].kind,seconds:lesson.seconds,fee:0,factor:lesson.factor});
 }
 return [...nativeOptions,...Object.entries(s.targets).flatMap(([targetId,t])=>{
  const m=t.profession?.mentor,f=t.affiliation,member=f&&s.organisations?.[f.id]?.members[a];
  if(!m||m.actor===a||t.secret||t.location!==actor.location||!actor.knowledge.includes(m.fact)||!t.profession.uses||!mentorQualified(s,t)||f&&(!member||!f.roles.includes(member.role)||member.standing<(f.minimumStanding??-100))||active.has(targetId))return [];
  const greeting=Object.entries(s.targets).find(([id,x])=>!id.startsWith('contextual-greet-')&&x.social?.kind==='greet'&&x.social.npc===m.actor&&!x.secret&&!x.opportunity);
  const conversation=contextual.get(m.actor),conversationTarget=greeting?.[0]??conversation?.targetId;
  return conversationTarget?[{targetId,conversationTarget,mentor:m.actor,name:conversation?.name??s.actors[m.actor].living.name,profession:t.profession.profession,skill:t.profession.skill,seconds:t.profession.seconds,fee:t.profession.fee}]:[];
 })];
}
export function prepareMentorshipDialogue(s,q,b,disposition,seconds){
 const p=q.inputs,a=q.actorId,other=s.actors[b],person=other.agency.personality;
 if(!['request-mentorship','withdraw-mentorship'].includes(p.purpose))return null;
 const reply=(outcome,text,mentorship)=>({outcome,dialogue:{speaker:a,npc:b,utterance:p.utterance,purpose:p.purpose,reply:text},...(mentorship?{mentorship}:{})});
 if(p.purpose==='withdraw-mentorship'){
  const x=mentorships(s,a).find(x=>x.id===p.agreement&&x.status==='active'&&(x.student===b||x.mentor===b));
  if(!x)return {reason:'mentorship-unavailable'};
  const {status,...record}=x;return reply('withdrawn','I understand. We will not proceed with the lesson.',{...record,kind:'withdrawn'});
 }
 const t=s.targets[p.target],m=t?.profession?.mentor,native=nativeLesson(s,a,b,t);
 if(!native&&(!m||m.actor!==b||t.secret||t.location!==s.actors[a].location||!s.actors[a].knowledge.includes(m.fact)||!mentorQualified(s,t)||!t.profession.uses))return {reason:'mentorship-capability'};
 if(mentorships(s,a).some(x=>x.target===p.target&&x.status==='active'))return {reason:'mentorship-unavailable'};
 const f=t.affiliation,member=f&&s.organisations?.[f.id]?.members[a];
 if(f&&(!member||!f.roles.includes(member.role)||member.standing<(f.minimumStanding??-100)))return {reason:'organisation-access'};
 if(!(p.npcDecision??(disposition>=0&&disposition+(native?(native.factor-3)*10:facultyConfidence(s,t,a,b))>=15+Math.floor(person.caution/4)&&person.compassion+person.diligence>=80)))return reply('declined','I cannot offer that lesson.');
 const until=s.time+seconds+86400;if(!uint(until))return {reason:'overflow'};
 return reply('accepted','I will teach you this lesson. Come prepared.',{kind:'accepted',id:q.requestId,student:a,mentor:b,target:p.target,until,...(native?{native:true,system:native.key}:{})});
}
export function mentorshipGoals(s,a){
 const actor=s.actors[a],n=actor.agency;if(!n)return [];
 return mentorships(s,a).flatMap(x=>{
  if(x.status!=='active'||x.student!==a||s.targets[x.target]?.location!==actor.location)return [];
  return [{id:'lesson-'+x.id,source:'social-obligation',intent:x.native?'cultivate-'+x.system:'apprentice',targetId:x.target,motive:'growth',priority:85,repeat:false,done:false}];
 });
}
export function prepareProfession(s,a,t,q){
 const p=t.profession;if(!p||p.kind!==q.intent)return {reason:'unsupported'};
 if(!a.living||!own(s.economy.balances,q.actorId))return {reason:'career-unavailable'};
 const c=own(a.career,p.profession)?a.career[p.profession]:empty();
 if(!p.uses)return {reason:'job-unavailable'};
 let mentorship;
 if(p.mentor){
  const m=p.mentor;
  if(q.actorId===m.actor||!a.knowledge.includes(m.fact)||!mentorQualified(s,t))return {reason:'mentorship-capability'};
  mentorship=mentorships(s,q.actorId).find(x=>x.student===q.actorId&&x.mentor===m.actor&&x.target===q.targetId&&x.status==='active'&&s.time+p.seconds<=x.until);
  if(!mentorship)return {reason:'mentorship-consent'};
 }
 if(p.legacyHall!==undefined&&!legacyHallAccess(s,q.actorId,t))return {reason:'legacy-hall-access'};
 if(c.cp<p.minimumCP||p.requiresSkills.some(x=>!c.skills.includes(x))||p.requiresQualifications.some(x=>!c.qualifications.includes(x))||!meetsMastery(c,p.minimumMastery)||p.specialisation!==undefined&&!eligibleSpecialisation(a,s.economy.professions[p.profession],c,p.specialisation)||p.development?.skills.some(k=>!c.skills.includes(k)&&k!==p.skill))return {reason:'professional-capability'};
 if(p.requiresKnowledge?.some(k=>!a.knowledge.includes(k)))return {reason:'professional-knowledge'};
 if(!meetsRecognition(s,q.actorId,p.profession,p.recognition))return {reason:'professional-recognition'};
 if(p.minimumReputation!==undefined&&c.reputation<p.minimumReputation)return {reason:'professional-reputation'};
 const hunt=prepareHuntReport(s,q,t);if(hunt?.reason)return hunt;
 const survey=prepareSurveyReport(s,q,t);if(survey?.reason)return survey;
 const assessment=prepareAssessment(s,q.actorId,t);if(assessment?.reason)return assessment;
 let conditioning;
 if(p.beastTraining){
  const x=p.beastTraining,b=s.actors[x.actor],r=b.agency.relationships[q.actorId],h=b.living.health;
  const bond=partyAgreements(s,q.actorId).find(v=>v.leader===q.actorId&&v.companion===x.actor&&partyCanSupport(s,v.id));
  if(a.living.origin!=='mortal'||a.wildlife||b.location!==a.location||!h.hp||h.hp*2<h.maxHp||s.lifecycles?.[x.actor]?.death)return {reason:'beast-training-access'};
  const approach=!!x.material&&!x.trial&&!x.feeding;
  if((r?.fear??0)>(approach?40:20)||(r?.trust??0)-(r?.resentment??0)<0||!approach&&(b.wildlife.aggressive||x.trial)&&!bond)return {reason:'beast-training-willingness'};
  if(approach&&partyAgreements(s,x.actor).some(v=>v.companion===x.actor&&v.leader!==q.actorId))return {reason:'beast-training-willingness'};
  if(x.trial&&b.living.evidence?.some(e=>e.kind==='demonstrate'&&e.targetId===x.trial))return {reason:'beast-training-proved'};
  if(x.material){if(!approach&&!bond?.beastBond)return {reason:'beast-bond-required'};const feed=x.feeding?prepareBeastProvision(s,x.actor):null;if(feed?.reason)return feed;conditioning=prepareOwnedMaterial(s,q.actorId,x.material,feed?.amount??1);if(conditioning.reason)return conditioning;}
 }
 if(p.kind==='qualify'&&c.qualifications.includes(p.qualification))return {reason:'already-qualified'};
 const b=s.economy.balances,worker=b[q.actorId],employer=b[p.employer];
 const fee=p.fee-(survey?.feeShare??0),wage=p.wage-(survey?.wageShare??0);
 if(worker<fee||employer<p.wage)return {reason:'funds'};
 if(worker-fee>Number.MAX_SAFE_INTEGER-wage||employer>Number.MAX_SAFE_INTEGER-p.fee||c.cp>Number.MAX_SAFE_INTEGER-p.cp)return {reason:'overflow'};
 // Only skills actually exercised by this task contribute; newly learned
 // skills cannot grant precision before they are acquired and mastered.
 const relevantSkills=[...new Set([...p.requiresSkills,...Object.keys(p.minimumMastery??{}),...(p.development?.skills??[]),...(p.skill?[p.skill]:[])])];
 const modifier=professionalPrecision(a,s.economy.professions[p.profession],c,relevantSkills);
 return {p,assessment,modifier,...(conditioning?{conditioning}:{}),...(mentorship?{mentorship:mentorship.id}:{}),...(hunt?{hunt}:{}),...(survey?{survey}:{}),action:{cost:p.cost,seconds:p.seconds,dc:p.dc}};
}
export function applyProfession(s,q,plan,success,resolution={}){
 const {p}=plan,a=s.actors[q.actorId],balances=s.economy.balances;
 const totalWage=success?p.wage:0,share=plan.survey?.companion?plan.survey:null,partnerWage=success?(share?.wageShare??0):0,partnerFee=share?.feeShare??0;
 const wage=totalWage-partnerWage,fee=p.fee-partnerFee;
 balances[q.actorId]+=wage-fee;balances[p.employer]+=p.fee-totalWage;
 if(share)balances[share.companion]+=partnerWage-partnerFee;
 s.targets[q.targetId].profession.uses--;
 const career=a.career??={},c=career[p.profession]??=empty();
 if(success){c.cp+=p.cp;if(p.skill&&!c.skills.includes(p.skill))c.skills.push(p.skill);if(p.qualification)c.qualifications.push(p.qualification);c.reputation=Math.max(-100,Math.min(100,c.reputation+p.reputation));}
 const growth=p.development?advanceMastery(c,p.development.skills,p.development.challenge,a,s.economy.professions?.[p.profession],s,{...resolution,success,application:professionalApplication(p),seconds:p.seconds,instructed:!!plan.mentorship}):null;
 if(plan.mentorship){
  const mentor=s.actors[p.mentor.actor].agency;
  mentor.memory.push({revision:s.revision,time:s.time,actorId:q.actorId,targetId:q.targetId,intent:q.intent,outcome:success?'lesson-taught':'lesson-attempted'});
 }
 const assessment=applyAssessment(s,q,plan.assessment,success);
 const conditioning=plan.conditioning?applyRecipeBatch(s,q.actorId,plan.conditioning,success):null;
 const beastTraining=success&&p.beastTraining?recordBeastTraining(s,q,p.beastTraining):null;
 const degrees=Object.fromEntries(Object.entries(growth??{}).flatMap(([k,v])=>{const before=skillDegree(v.before),after=skillDegree(v.after);return before?.degree===after?.degree?[]:[[k,{before:before?.name??null,after:after.name}]];}));
 return {...(Object.keys(degrees).length?{skillDegrees:degrees}:{}),...(plan.mentorship?{mentorship:plan.mentorship}:{}),...(p.legacyHall?{legacyHall:p.legacyHall}:{}),...(success&&plan.hunt?{huntReport:plan.hunt.target}:{}),...(success&&plan.survey?{surveyReport:plan.survey}:{}),...(assessment?{assessment}:{}),...(beastTraining?{beastTraining}:{}),...(conditioning?{materials:conditioning}:{}),...(growth?{mastery:growth}:{}),...(!success&&Object.keys(growth??{}).length?{learningFromFailure:true}:{}),profession:p.profession,cpDelta:success?p.cp:0,coinDelta:wage-fee,...(share?{companionCoinDelta:partnerWage-partnerFee}:{}),...(success&&p.qualification?{qualification:p.qualification}:{}),...(success&&p.skill?{skill:p.skill}:{}),reputation:c.reputation};
}
// Other systems may require a named credential without owning professional advancement.
export function validateCredential(s,r){
 if(!rec(r)||!id(r.profession)||!id(r.qualification)||!own(s.economy?.professions,r.profession)||!s.economy.professions[r.profession].qualifications.includes(r.qualification))throw Error('invalid credential requirement');
}
export function hasCredential(a,r){return own(a.career,r.profession)&&a.career[r.profession].qualifications.includes(r.qualification);}
export function careerView(s,actorId){
 if(!own(s.economy?.balances,actorId))return {};
 const career=Object.entries(s.actors[actorId].career??{}).map(([profession,c])=>{const d=s.economy.professions[profession],levels=d.levels,a=s.actors[actorId],awards=artisanAwards(s,actorId,profession);let index=0;for(let i=1;i<levels.length;i++){const l=levels[i],r=l.recognition;if(l.cp>c.cp||!meetsRecognition(s,actorId,profession,r))break;index=i;}return {profession,cp:c.cp,level:index+1,title:levels[index].title,nextCP:levels[index+1]?.cp??null,...(levels[index+1]?.recognition?{nextRecognition:structuredClone(levels[index+1].recognition)}:{}),skills:[...c.skills],qualifications:[...c.qualifications],reputation:c.reputation,...(awards.length?{distinctions:awards}:{}),...(c.mastery?{mastery:{...c.mastery}}:{}),skillDegrees:Object.fromEntries(c.skills.map(k=>[k,skillProgress(c,k)])),...(d.specialisations?{specialisations:Object.keys(d.specialisations).filter(k=>eligibleSpecialisation(a,d,c,k))}: {})};});
 const agreements=mentorships(s,actorId),lessons=localMentorshipOptions(s,actorId);
 return {coins:s.economy.balances[actorId],...(s.economy.currencyUnit?{currencyUnit:s.economy.currencyUnit}:{}),career,...(agreements.length?{mentorships:agreements}:{}),...(lessons.length?{mentorshipOptions:lessons}:{})};
}
