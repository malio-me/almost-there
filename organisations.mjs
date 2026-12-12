import {allocateMilitary,canAllocate,militaryFunds} from './economic-funding.mjs';
import {contractIntents,contractVisible} from './institutional-contracts.mjs';
import {recognitionIntents,recognitionVisible} from './institutional-recognition.mjs';
import {freightManagement,freightResponses,validFreightInputs,validateFreight,prepareFreight,applyFreight,freightView} from './institutional-freight.mjs';
import {facilityOwner} from './facility-title.mjs';
import {createHash} from 'node:crypto';
import {equipmentCondition} from './crafted-equipment.mjs';
import {annihilatedLocation} from './world-scope.mjs';
import {validateCircle,validateCircleMemberships,prepareCircleMembership} from './academy-circles.mjs';
import {validateAcademy,prepareAcademyAdmission} from './academy-admission.mjs';
import {deceased} from './lifecycle.mjs';
import {validateInstitutionalLivelihood} from './npc-livelihood.mjs';
import {familyEligible,houseDescentEligible} from './families.mjs';
// Organisations own membership and collective objectives; money stays in economy.
import {hasCredential,validateCredential} from './professions.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const positive=x=>uint(x)&&x>0;
const text=x=>typeof x==='string'&&x.trim().length>0;
export const organisationIntents=['join','leave','appoint','contribute','withdraw','allocate-military','release-military','found','invite-member','accept-recruitment','decline-recruitment','revoke-recruitment','create-role','set-recruitment','configure-policy','brief-member','end-employment','establish-office','premises-sale','acquire-premises',...freightManagement,...freightResponses];
const kinds=organisationIntents;
const responses=['accept-recruitment','decline-recruitment','revoke-recruitment'];
const managementKinds=['create-role','set-recruitment','configure-policy','brief-member','end-employment','establish-office','premises-sale','acquire-premises',...freightManagement];
const variableKinds=['appoint','contribute','withdraw','allocate-military','release-military','invite-member',...managementKinds];
const charterKinds=['join','leave',...variableKinds];
const permissions=['appoint','treasury','command'];
const keys=(o,allowed)=>rec(o)&&Object.keys(o).every(k=>allowed.includes(k));
const member=(o,a)=>own(o.members,a)?o.members[a]:null;
const role=(o,a)=>o.roles[member(o,a)?.role];
const permits=(o,a,p)=>role(o,a)?.permissions.includes(p)??false;
const managers=o=>Object.keys(o.members).filter(a=>permits(o,a,'appoint'));
function validateRoles(s,roles,entryRole){
 if(!rec(roles)||!own(roles,entryRole))throw Error('invalid organisation roles');
 for(const [r,d] of Object.entries(roles))if(!id(r)||!keys(d,['title','rank','permissions','credential'])||!text(d.title)||!uint(d.rank)||!Array.isArray(d.permissions)||!d.permissions.every(p=>permissions.includes(p))||new Set(d.permissions).size!==d.permissions.length)throw Error('invalid organisation role');else if(d.credential!==undefined)validateCredential(s,d.credential);
 if(roles[entryRole].permissions.length)throw Error('privileged entry role');
}
function validNobleRecognition(s,c){
 const x=c.recognition,source=s.organisations?.[x?.source];
 return keys(x,['source','objective','minimumStanding','legitimacy'])&&id(x.source)&&id(x.objective)&&own(source?.objectives,x.objective)&&positive(x.minimumStanding)&&x.minimumStanding<=100&&Array.isArray(x.legitimacy)&&x.legitimacy.length>0&&x.legitimacy.length<=16&&x.legitimacy.every(v=>text(v)&&v.length<=80)&&new Set(x.legitimacy).size===x.legitimacy.length;
}
function validCharter(s,p){
 const c=p.founding;
 if(!keys(c,['kind','knowledge','minimumCapital','fee','roles','entryRole','leaderRole','recognition'])||!['guild','company','sect','clan','noble-house'].includes(c.kind)||(c.kind==='noble-house'?!validNobleRecognition(s,c):own(c,'recognition'))||s.world?.facts[c.knowledge]?.entityId!==p.id||s.world.facts[c.knowledge].kind!=='fact'||!positive(c.minimumCapital)||!uint(c.fee)||!Number.isSafeInteger(c.minimumCapital+c.fee)||!rec(c.roles)||!own(c.roles,c.leaderRole))return false;
 validateRoles(s,c.roles,c.entryRole);
 const leader=c.roles[c.leaderRole];return leader.permissions.includes('appoint')&&leader.permissions.includes('treasury')&&Object.entries(c.roles).every(([k,r])=>k===c.leaderRole||r.rank<leader.rank);
}
export function validOrganisationInputs(intent,x){
 if(intent==='found'){const f=x?.founding;return keys(x,['founding'])&&keys(f,['name','capital','open'])&&text(f.name)&&f.name.trim().length<=80&&positive(f.capital)&&typeof f.open==='boolean';}
 if(freightManagement.includes(intent))return validFreightInputs(intent,x);
 if(intent==='premises-sale')return keys(x,['facility','price'])&&id(x.facility)&&uint(x.price);
 if(intent==='acquire-premises')return keys(x,['facility','price'])&&id(x.facility)&&positive(x.price);
 if(intent==='establish-office')return keys(x,['facility','name','office'])&&id(x.facility)&&text(x.name)&&x.name.trim().length<=80&&['headquarters','branch'].includes(x.office);
 if(intent==='create-role')return keys(x,['role','definition'])&&id(x.role)&&keys(x.definition,['title','rank','permissions','credential'])&&text(x.definition.title)&&x.definition.title.length<=80&&uint(x.definition.rank)&&Array.isArray(x.definition.permissions)&&x.definition.permissions.every(p=>permissions.includes(p))&&new Set(x.definition.permissions).size===x.definition.permissions.length;
 if(intent==='set-recruitment')return keys(x,['open'])&&typeof x.open==='boolean';
 if(intent==='configure-policy')return keys(x,['policy'])&&keys(x.policy,['coinReserve','stock','opportunities','sales','premises','staffing'])&&uint(x.policy.coinReserve)&&rec(x.policy.stock)&&rec(x.policy.opportunities)&&Object.keys(x.policy.stock).length<=32&&Object.keys(x.policy.opportunities).length<=32;
 if(intent==='brief-member')return keys(x,['subject','work'])&&id(x.subject)&&id(x.work);
 if(intent==='end-employment')return keys(x,['offer'])&&id(x.offer);
 if(intent==='invite-member')return keys(x,['subject','role','bonus','work'])&&id(x.subject)&&id(x.role)&&uint(x.bonus)&&(!own(x,'work')||id(x.work));
 if(['contribute','withdraw','allocate-military','release-military'].includes(intent))return keys(x,['amount'])&&positive(x.amount);
 return intent==='appoint'&&keys(x,['subject','role'])&&id(x.subject)&&id(x.role);
}
function foundingPlan(s,a,p,q){
 const c=p.founding,f=q.inputs?.founding;
 if(!validOrganisationInputs('found',q.inputs))return {reason:'organisation-charter-input'};
 if(!a.knowledge.includes(c.knowledge))return {reason:'organisation-knowledge'};
 if(c.roles[c.leaderRole].credential&&!hasCredential(a,c.roles[c.leaderRole].credential))return {reason:'professional-capability'};
 if(c.kind==='noble-house'){
  const x=c.recognition,k=s.kinship?.[q.actorId],source=s.organisations[x.source],achievement=source.objectives[x.objective],m=member(source,q.actorId);
  if(!k||!a.knowledge.includes(k.fact)||!x.legitimacy.includes(k.legitimacy)||a.living.origin!=='mortal'||f.open)return {reason:'noble-house-eligibility'};
  if(!m||m.standing<x.minimumStanding||achievement.progress!==achievement.required)return {reason:'noble-recognition'};
  if(Object.values(s.families??{}).some(v=>v.succession?.descendantOf===q.actorId&&v.organisation&&s.world.entities[v.organisation]?.kind==='noble-house'))return {reason:'noble-house-established'};
 }
 const name=f.name.trim(),org='chartered-'+createHash('sha256').update(JSON.stringify([q.actorId,name.toLowerCase()])).digest('hex').slice(0,32),fact='fact-'+org;
 const ids=charterKinds.map(k=>org+'-'+k);
 if(Object.keys(s.organisations??{}).some(k=>s.world.entities[k].name.trim().toLowerCase()===name.toLowerCase())||own(s.world.entities,org)||own(s.families,org)||own(s.actors,org)||own(s.economy.balances,org)||own(s.goods?.stocks,org)||own(s.world.facts,fact)||Object.values(s.actors).some(x=>x.knowledge.includes(fact))||ids.some(k=>own(s.targets,k)))return {reason:'organisation-name-unavailable'};
 const b=s.economy.balances,total=f.capital+c.fee;
 if(f.capital<c.minimumCapital)return {reason:'organisation-capital'};
 if(!Number.isSafeInteger(total)||!own(b,q.actorId)||b[q.actorId]<total||b[p.id]>Number.MAX_SAFE_INTEGER-c.fee)return {reason:'funds'};
 return {p,founding:{org,fact,name,capital:f.capital,open:f.open,...(c.kind==='noble-house'?{recognition:structuredClone(c.recognition)}:{})},action:{cost:p.cost,seconds:p.seconds,dc:0}};
}
// A recruitment offer uses the existing role, member, account and job
// owners. Its only additional state is the independent decision.
function validEmployment(s,org,r,work){
 const t=s.targets[work],p=t?.profession;
 return p?.kind==='work'&&p.employer===org&&p.wage>0&&p.fee===0&&t.affiliation?.id===org&&t.affiliation.roles.includes(r)&&!t.secret&&!p.mentor;
}
function validateRecruitment(s,k,o){
 if(o.recruitment===undefined)return;
 if(!rec(o.recruitment)||o.academy||o.circle)throw Error('invalid recruitment registry');
 for(const [key,x] of Object.entries(o.recruitment)){
  if(!id(key)||!keys(x,['from','subject','role','bonus','work','status','revision','location'])||!own(s.actors,x.from)||!own(s.actors,x.subject)||!s.actors[x.from].living||!s.actors[x.subject].living||x.from===x.subject||!own(o.roles,x.role)||!uint(x.bonus)||!positive(x.revision)||x.revision>s.revision||!id(x.location)||!['offered','accepted','declined','revoked','ended'].includes(x.status)||own(x,'work')&&!validEmployment(s,k,x.role,x.work))throw Error('invalid recruitment offer');
  for(const kind of responses){const target=s.targets[key+'-'+kind];if(target?.location!==x.location||target.organisation?.id!==k||target.organisation.kind!==kind||target.organisation.offer!==key)throw Error('invalid recruitment response');}
 }
}
const alive=(s,a)=>!!s.actors[a]?.living?.health.hp&&!deceased(s,a);
function recruitmentCapability(s,org,o,from,subject,r,bonus,work,location){
 if(o.academy||o.circle||!['guild','company','sect','clan','noble-house'].includes(s.world.entities[org].kind))return 'recruitment-unavailable';
 const d=o.roles[r],manager=role(o,from),candidate=s.actors[subject];
 if(from===subject||!d||!manager?.permissions.includes('appoint')||manager.rank<=d.rank||member(o,subject))return 'organisation-authority';
 if(!alive(s,from)||!alive(s,subject)||s.actors[from].location!==location||candidate.location!==location)return 'recruitment-access';
 if(d.permissions.includes('appoint')&&!familyEligible(s,org,subject))return 'succession-unavailable';
 if(d.credential&&!hasCredential(candidate,d.credential)||o.roles[o.entryRole].credential&&!hasCredential(candidate,o.roles[o.entryRole].credential))return 'professional-capability';
 if(work!==undefined&&!validEmployment(s,org,r,work))return 'employment-unavailable';
 const b=s.economy.balances;
 if(bonus&&(!manager.permissions.includes('treasury')||b[org]<bonus||!own(b,subject)||b[subject]>Number.MAX_SAFE_INTEGER-bonus))return 'funds';
 return null;
}
function prepareRecruitment(s,q,t,p,o){
 const a=q.actorId,action={cost:p.cost,seconds:p.seconds,dc:0};
 if(p.kind==='invite-member'){
  const {subject,role:rank,bonus,work}=p;
  const reason=recruitmentCapability(s,p.id,o,a,subject,rank,bonus,work,t.location);if(reason)return {reason};
  if(Object.values(o.recruitment??{}).some(x=>x.subject===subject&&x.status==='offered'))return {reason:'recruitment-pending'};
  const key='recruit-'+createHash('sha256').update(JSON.stringify([p.id,a,subject,s.revision])).digest('hex').slice(0,32);
  if(own(o.recruitment,key)||responses.some(k=>own(s.targets,key+'-'+k)))return {reason:'recruitment-unavailable'};
  return {p,action,recruitment:{key,offer:{from:a,subject,role:rank,bonus,...(work?{work}:{}),status:'offered',location:t.location}}};
 }
 const x=o.recruitment?.[p.offer];
 if(!x||x.status!=='offered')return {reason:'recruitment-unavailable'};
 if(p.kind==='revoke-recruitment'){
  if(a!==x.from&&!permits(o,a,'appoint'))return {reason:'organisation-authority'};
 }else{
  if(a!==x.subject)return {reason:'recruitment-access'};
  if(p.kind==='accept-recruitment'){
   const reason=recruitmentCapability(s,p.id,o,x.from,x.subject,x.role,x.bonus,x.work,t.location);if(reason)return {reason};
  }
 }
 return {p,action,recruitment:{key:p.offer,offer:x}};
}
export function validateOrganisations(s){
 const orgs=s.organisations;
 if(orgs!==undefined){
  if(!rec(orgs))throw Error('invalid organisations');
  for(const [k,o] of Object.entries(orgs)){
   if(!id(k)||!own(s.world?.entities,k)||own(s.actors,k)||!own(s.economy?.balances,k)||!keys(o,['roles','members','entryRole','open','objectives','livelihood','academy','circle','entryFact','recruitment','offices','logistics'])||!rec(o.roles)||!rec(o.members)||!rec(o.objectives)||typeof o.open!=='boolean'||!own(o.roles,o.entryRole))throw Error('invalid organisation');
   validateRoles(s,o.roles,o.entryRole);
   if(o.entryFact!==undefined&&(!id(o.entryFact)||s.world?.facts[o.entryFact]?.entityId!==k||s.world.facts[o.entryFact].kind!=='fact'))throw Error('invalid organisation entry fact');
 
   for(const [a,m] of Object.entries(o.members))if(!own(s.actors,a)||!s.actors[a].living||!keys(m,['role','joinedAt','standing'])||!own(o.roles,m.role)||!uint(m.joinedAt)||m.joinedAt>s.revision||!Number.isSafeInteger(m.standing)||Math.abs(m.standing)>100)throw Error('invalid organisation member');
   validateInstitutionalLivelihood(s,k,o.livelihood);validateAcademy(s,k,o);validateCircle(s,k,o);validateRecruitment(s,k,o);validateOffices(s,k,o);validateFreight(s,k,o);
   if(!managers(o).length)throw Error('organisation requires manager');
   for(const [j,v] of Object.entries(o.objectives))if(!id(j)||!keys(v,['description','required','progress'])||!text(v.description)||!positive(v.required)||!uint(v.progress)||v.progress>v.required)throw Error('invalid organisation objective');
  }
 }
 validateCircleMemberships(s);
 for(const t of Object.values(s.targets)){
  if(own(t,'organisation')){
   const p=t.organisation,o=orgs?.[p?.id];
   if(!keys(p,['id','kind','seconds','cost','uses','subject','role','amount','founding','variable','offer','office','shipment'])||!own(orgs,p.id)||!kinds.includes(p.kind)||!positive(p.seconds)||!uint(p.cost)||!uint(p.uses)||['travel','social','healthCare','nativePractice','nativeChallenge','profession','context','goods'].some(k=>own(t,k)))throw Error('invalid organisation target');
   if(p.kind==='deliver-freight'?(!own(o.logistics?.shipments,p.shipment)||p.uses>1||p.variable||t.secret||Object.keys(t).some(k=>!['location','progress','organisation'].includes(k))):own(p,'shipment'))throw Error('invalid freight delivery target');
   if(own(p,'office')&&(!own(o.offices,p.office)||![...officeControls,...optionalOfficeControls].includes(p.kind)||t.location!==o.offices[p.office].location))throw Error('invalid office control');
   if(p.kind==='found'?(!validCharter(s,p)||own(p,'variable')||t.secret||Object.keys(t).some(k=>!['location','progress','organisation'].includes(k))):own(p,'founding'))throw Error('invalid organisation charter');
   if(own(p,'variable')&&(p.variable!==true||!variableKinds.includes(p.kind)))throw Error('invalid variable organisation target');
   if((['invite-member','allocate-military','release-military'].includes(p.kind)||managementKinds.includes(p.kind))&&p.variable!==true)throw Error('invalid invitation target');
   if(responses.includes(p.kind)||['accept-freight','decline-freight'].includes(p.kind)?(!own(responses.includes(p.kind)?o.recruitment:o.logistics?.offers,p.offer)||p.uses>1||t.secret||Object.keys(t).some(k=>!['location','progress','organisation'].includes(k))):own(p,'offer'))throw Error('invalid recruitment target');
   if(p.kind==='appoint'&&!p.variable?(!own(s.actors,p.subject)||!own(o.roles,p.role)||own(p,'amount')):own(p,'subject')||own(p,'role'))throw Error('invalid appointment target');
   if(['contribute','withdraw'].includes(p.kind)&&!p.variable?!positive(p.amount):own(p,'amount'))throw Error('invalid organisation transfer');
  }
  if(own(t,'affiliation')){
   const f=t.affiliation,o=orgs?.[f?.id];
   if(!keys(f,['id','roles','objective','progress','standing','minimumStanding'])||!own(orgs,f.id)||!Array.isArray(f.roles)||!f.roles.length||!f.roles.every(r=>own(o.roles,r))||new Set(f.roles).size!==f.roles.length||own(t,'organisation')||!Number.isSafeInteger(f.standing??0)||Math.abs(f.standing??0)>100||f.minimumStanding!==undefined&&(!Number.isSafeInteger(f.minimumStanding)||Math.abs(f.minimumStanding)>100))throw Error('invalid affiliation requirement');
   if(own(f,'objective')?(!own(o.objectives,f.objective)||!positive(f.progress)):own(f,'progress'))throw Error('invalid objective contribution');
  }
 }
}
export function registerOrganisations(s,inputs){
 if(!own(inputs,'organisations'))return;
 const orgs=s.organisations??={};
 for(const [k,o] of Object.entries(inputs.organisations)){
  if(!id(k)||own(orgs,k)||!own(inputs.entities,k)||!rec(o)||!rec(o.members)||!rec(o.objectives)||own(o,'recruitment')||own(o,'offices')||own(o,'logistics'))throw Error('invalid new organisation');
  const n=structuredClone(o);
  for(const [a,m] of Object.entries(n.members)){if(!own(inputs.actors,a)||!keys(m,['role']))throw Error('founders must be new NPCs');n.members[a]={role:m.role,joinedAt:s.revision,standing:0};}
  if(Object.values(n.objectives).some(v=>v.progress!==0))throw Error('new objective must be uncompleted');
  orgs[k]=n;
 }
}
export function prepareAffiliation(s,t,actorId){
 const f=t.affiliation;if(!f)return null;const o=s.organisations[f.id],m=member(o,actorId);
 if(!m||!f.roles.includes(m.role))return {reason:'organisation-access'};
 if(m.standing<(f.minimumStanding??-100))return {reason:'organisation-standing'};
 if(f.objective&&o.objectives[f.objective].progress===o.objectives[f.objective].required)return {reason:'objective-complete'};
 return f;
}
export function applyAffiliation(s,actorId,f){
 const o=s.organisations[f.id],m=o.members[actorId];m.standing=Math.max(-100,Math.min(100,m.standing+(f.standing??0)));
 const v=f.objective?o.objectives[f.objective]:null;
 if(v)v.progress+=Math.min(f.progress,v.required-v.progress);
 return {id:f.id,standing:m.standing,...(v?{objective:f.objective,progress:v.progress,complete:v.progress===v.required}:{})};
}
export function prepareOrganisation(s,a,t,q){
 let p=t.organisation;if(!p||p.kind!==q.intent)return {reason:'unsupported'};
 const o=s.organisations[p.id],m=member(o,q.actorId);
 if(!a.living)return {reason:'organisation-access'};
 if(!p.uses)return {reason:'organisation-unavailable'};
 if(p.office&&!usableOffice(s,p.office,t.location))return {reason:'office-unavailable'};
 if(p.kind==='found')return foundingPlan(s,a,p,q);
 if(p.variable){if(!validOrganisationInputs(p.kind,q.inputs))return {reason:'organisation-management-input'};p={...p,...q.inputs};}
 else if(q.inputs!=null)return {reason:'organisation-management-input'};
 if(['allocate-military','release-military'].includes(p.kind)){
  if(!m||!permits(o,q.actorId,'treasury'))return {reason:'organisation-authority'};
  if(!canAllocate(s,p.id,p.amount,p.kind==='release-military'))return {reason:'funds'};
  return {p,action:{cost:p.cost,seconds:p.seconds,dc:0}};
 }
 if(freightResponses.includes(p.kind)||freightManagement.includes(p.kind))return prepareFreight(s,q,p,o,t.location);
 if(p.kind==='invite-member'||responses.includes(p.kind))return prepareRecruitment(s,q,t,p,o);
 if(managementKinds.includes(p.kind))return prepareManagement(s,a,t,q,p,o);
 const circle=prepareCircleMembership(s,q.actorId,p.id,p.kind);if(circle?.reason)return circle;
 let admission=null,houseAdmission=false;
 if(p.kind==='join'){
  // A recognised descendant may voluntarily enter the closed household.
  // Ordinary recruited staff never acquire genealogy or hereditary rights.
  if(s.world.entities[p.id].kind==='noble-house'&&s.families?.[p.id]?.organisation===p.id){
   const k=s.kinship?.[q.actorId];
   houseAdmission=!!k&&a.knowledge.includes(k.fact)&&houseDescentEligible(s,p.id,q.actorId);
  }
  if(m||!o.open&&!houseAdmission)return {reason:'membership-unavailable'};
  if(o.entryFact!==undefined&&!a.knowledge.includes(o.entryFact))return {reason:'organisation-knowledge'};
  const r=o.roles[o.entryRole];if(r.credential&&!hasCredential(a,r.credential))return {reason:'professional-capability'};
  admission=prepareAcademyAdmission(s,q.actorId,p.id);if(admission?.reason)return admission;
 }else{
  if(!m)return {reason:'organisation-access'};
  if(p.kind==='leave'&&permits(o,q.actorId,'appoint')&&managers(o).filter(a=>!deceased(s,a)).length===1)return {reason:'last-manager'};
  if(p.kind==='appoint'){
   const other=member(o,p.subject),r=o.roles[p.role];
   if(!r||deceased(s,p.subject)||!permits(o,q.actorId,'appoint')||p.subject===q.actorId||!other||other.role===p.role||role(o,q.actorId).rank<=Math.max(o.roles[other.role].rank,r.rank))return {reason:'organisation-authority'};
   if(r.permissions.includes('appoint')&&!familyEligible(s,p.id,p.subject))return {reason:'succession-unavailable'};
   if(o.academy&&other.role===o.entryRole&&p.role!==o.entryRole&&Object.values(s.organisations).some(v=>v.circle?.academy===p.id&&own(v.members,p.subject)))return {reason:'circle-membership-active'};
   if(r.credential&&!hasCredential(s.actors[p.subject],r.credential))return {reason:'professional-capability'};
   if(permits(o,p.subject,'appoint')&&!r.permissions.includes('appoint')&&managers(o).filter(a=>!deceased(s,a)).length===1)return {reason:'last-manager'};
  }
  if(['contribute','withdraw'].includes(p.kind)){
   if(p.kind==='withdraw'&&!permits(o,q.actorId,'treasury'))return {reason:'organisation-authority'};
   const b=s.economy.balances,from=p.kind==='withdraw'?p.id:q.actorId,to=p.kind==='withdraw'?q.actorId:p.id;
   if(!own(b,from)||!own(b,to)||b[from]<p.amount||b[to]>Number.MAX_SAFE_INTEGER-p.amount)return {reason:'funds'};
  }
 }
 return {p,admission,houseAdmission,action:{cost:p.cost,seconds:p.seconds,dc:0}};
}
// Offices refer to actual fixed works and their current title.
 // Creation provenance and condition remain independent of transfer.
function officeFacility(s,org,item){
 const x=s.goods?.items[item],c=x?.creationRecord;
 if(!c?.facility||facilityOwner(x)!==org||!['building','facility','structure'].includes(x.kind))return null;
 return c.facility;
}
function usableOffice(s,item,location){
 return !annihilatedLocation(s,location)&&(equipmentCondition(s,item)?.remaining??1)>0;
}
function officeTargetId(org,item,kind){
 return 'office-'+createHash('sha256').update(JSON.stringify([org,item])).digest('hex').slice(0,24)+'-'+kind;
}
const officeControls=charterKinds.filter(k=>!['establish-office','premises-sale','acquire-premises',...freightManagement].includes(k));
const optionalOfficeControls=['premises-sale','acquire-premises',...freightManagement];
function validateOffices(s,org,o){
 if(o.offices===undefined)return;
 if(!rec(o.offices)||o.academy||o.circle)throw Error('invalid institutional offices');
 let headquarters=0;const locations=new Set();
 for(const [item,x] of Object.entries(o.offices)){
  const facility=officeFacility(s,org,item);
  if(!facility||!keys(x,['name','office','location','revision'])||!text(x.name)||x.name.length>80||!['headquarters','branch'].includes(x.office)||x.location!==facility.location||locations.has(x.location)||!positive(x.revision)||x.revision>s.revision)throw Error('invalid institutional office');
  locations.add(x.location);if(x.office==='headquarters')headquarters++;
  for(const kind of officeControls){
   const target=s.targets[officeTargetId(org,item,kind)];
   if(target?.location!==x.location||target.organisation?.id!==org||target.organisation.kind!==kind||target.organisation.office!==item)throw Error('invalid office control');
  }
 }
 if(headquarters!==1)throw Error('invalid institutional headquarters');
}
function managementAllowed(s,org,o){return !o.academy&&!o.circle&&['guild','company','sect','clan','noble-house'].includes(s.world.entities[org].kind);}
function prepareManagement(s,a,t,q,p,o){
 const actor=q.actorId,manager=role(o,actor),action={cost:p.cost,seconds:p.seconds,dc:0};
 if(!managementAllowed(s,p.id,o)||!manager)return {reason:'organisation-authority'};
 if(p.kind==='end-employment'){
  const x=o.recruitment?.[p.offer];
  if(!x||x.status!=='accepted'||!x.work)return {reason:'employment-unavailable'};
  if(actor!==x.subject&&(!manager.permissions.includes('appoint')||member(o,x.subject)&&manager.rank<=role(o,x.subject).rank))return {reason:'organisation-authority'};
  return {p,action,management:true};
 }
 if(!manager.permissions.includes('appoint'))return {reason:'organisation-authority'};
 if(['premises-sale','acquire-premises'].includes(p.kind)){
  if(!manager.permissions.includes('treasury'))return {reason:'organisation-authority'};
  const item=s.goods?.items[p.facility],location=item?.creationRecord?.facility?.location,owner=facilityOwner(item),sale=item?.facilitySale;
  if(!location||location!==a.location||!['building','facility','structure'].includes(item.kind)||!own(s.organisations,owner)||own(s.organisations[owner].offices,p.facility))return {reason:'premises-unavailable'};
  if(p.kind==='premises-sale'){
   if(owner!==p.id||(!p.price&&!sale)||p.price>0&&!usableOffice(s,p.facility,location))return {reason:'premises-unavailable'};
  }else{
   if(owner===p.id||sale?.seller!==owner||sale.price!==p.price||!usableOffice(s,p.facility,location))return {reason:'premises-unavailable'};
   const b=s.economy.balances;if(b[p.id]<p.price||b[owner]>Number.MAX_SAFE_INTEGER-p.price)return {reason:'funds'};
  }
 }else if(p.kind==='establish-office'){
  const facility=officeFacility(s,p.id,p.facility);
  if(!facility||s.goods.items[p.facility].facilitySale||a.location!==facility.location||!usableOffice(s,p.facility,facility.location))return {reason:'office-unavailable'};
  const offices=Object.values(o.offices??{});
  if(own(o.offices,p.facility)||offices.some(x=>x.location===facility.location)||p.office==='headquarters'&&offices.length||p.office==='branch'&&!offices.some(x=>x.office==='headquarters'))return {reason:'office-unavailable'};
  if([...officeControls,...optionalOfficeControls].some(k=>own(s.targets,officeTargetId(p.id,p.facility,k))))return {reason:'office-unavailable'};
 }else if(p.kind==='create-role'){
  const d=p.definition;
  if(own(o.roles,p.role)||manager.rank<=d.rank||d.permissions.some(k=>!manager.permissions.includes(k)))return {reason:'organisation-authority'};
  try{validateRoles(s,{...o.roles,[p.role]:d},o.entryRole);}catch{return {reason:'organisation-role'};}
 }else if(p.kind==='configure-policy'){
  if(!manager.permissions.includes('treasury'))return {reason:'organisation-authority'};
  const policy=p.policy;
  try{validateInstitutionalLivelihood(s,p.id,policy);}catch{return {reason:'organisation-policy'};}
  if(policy.staffing?.some(x=>!a.knowledge.includes(x.fact)||x.work!==undefined&&!validEmployment(s,p.id,x.role,x.work)))return {reason:'organisation-knowledge'};
  if(Object.entries(policy.opportunities).some(([id,fact])=>{const x=s.targets[id];return !x||x.secret||x.opportunity||x.affiliation?.id!==p.id||!a.knowledge.includes(fact)||s.world.facts[fact]?.kind!=='fact';}))return {reason:'organisation-knowledge'};
 }else if(p.kind==='brief-member'){
  const x=s.targets[p.work],fact=o.livelihood?.opportunities[p.work],subject=s.actors[p.subject];
  if(!fact||!a.knowledge.includes(fact)||s.world.facts[fact]?.kind!=='fact'||!x||x.secret||x.affiliation?.id!==p.id||!member(o,p.subject)||!x.affiliation.roles.includes(member(o,p.subject).role)||!alive(s,p.subject)||subject.location!==t.location||subject.knowledge.includes(fact))return {reason:'organisation-briefing'};
 }else if(p.kind==='set-recruitment'&&o.open===p.open)return {reason:'organisation-policy'};
 return {p,action,management:true};
}
export function applyOrganisation(s,q,{p,admission,houseAdmission,founding,recruitment,management,freight}){
 const o=s.organisations[p.id];s.targets[q.targetId].organisation.uses--;
 if(freight)return applyFreight(s,q,p,o,freight);
 if(founding){
  const {org,fact,name,capital,open,recognition}=founding,c=p.founding,a=q.actorId,location=s.actors[a].location,b=s.economy.balances;
  s.world.entities[org]={kind:c.kind,name,summary:'An independently founded '+c.kind+' chartered by '+s.world.entities[p.id].name+'.',links:[{kind:'entity',id:p.id},{kind:'actor',id:a}],revision:s.revision};
  s.world.facts[fact]={entityId:org,text:name+' is a recognised '+c.kind+'.',kind:'fact',discovery:'narrative',revision:s.revision};
  s.actors[a].knowledge.push(fact);
  b[a]-=capital+c.fee;b[p.id]+=c.fee;b[org]=capital;
  (s.goods??={items:{},recipes:{},stocks:{}}).stocks[org]={};
  s.organisations[org]={roles:structuredClone(c.roles),members:{[a]:{role:c.leaderRole,joinedAt:s.revision,standing:0}},entryRole:c.entryRole,open,objectives:{},entryFact:fact};
  if(recognition){
   // The legal house and existing genealogy share a single institution.
   // Founding changes affiliation, never parentage, legitimacy or power.
   (s.families??={})[org]={law:[],organisation:org,succession:{descendantOf:a,legitimacy:[...recognition.legitimacy],vacancy:'seniority'}};
   s.kinship[a].houses.push(org);
  }
  for(const kind of charterKinds)s.targets[org+'-'+kind]={location,progress:0,organisation:{id:org,kind,seconds:3,cost:0,uses:Number.MAX_SAFE_INTEGER,...(variableKinds.includes(kind)?{variable:true}:{})}};
  return {id:org,kind:'found',role:c.leaderRole,coinDelta:-(capital+c.fee),capital,fee:c.fee,registrar:p.id,...(recognition?{house:org,recognition}:{})};
 }
 if(recruitment){
  const {key,offer}=recruitment;
  if(p.kind==='invite-member'){
   (o.recruitment??={})[key]={...offer,revision:s.revision};
   for(const kind of responses)s.targets[key+'-'+kind]={location:offer.location,progress:0,organisation:{id:p.id,kind,offer:key,seconds:3,cost:0,uses:1}};
   // The actual invitation makes the public charter known to its recipient.
   if(o.entryFact&&!s.actors[offer.subject].knowledge.includes(o.entryFact))s.actors[offer.subject].knowledge.push(o.entryFact);
   return {id:p.id,kind:p.kind,offer:key,subject:offer.subject,offeredRole:offer.role,bonus:offer.bonus,...(offer.work?{work:offer.work}:{})};
  }
  const x=o.recruitment[key];x.status=p.kind==='accept-recruitment'?'accepted':p.kind==='decline-recruitment'?'declined':'revoked';
  if(x.status==='accepted'){
   o.members[q.actorId]={role:x.role,joinedAt:s.revision,standing:0};
   if(x.bonus){s.economy.balances[p.id]-=x.bonus;s.economy.balances[q.actorId]+=x.bonus;}
  }
  return {id:p.id,kind:p.kind,offer:key,subject:x.subject,status:x.status,...(x.status==='accepted'?{role:x.role}:{}),coinDelta:x.status==='accepted'?x.bonus:0,...(x.work?{work:x.work}:{})};
 }
 if(management){
  const result={id:p.id,kind:p.kind,role:member(o,q.actorId).role,coinDelta:0};
  if(p.kind==='premises-sale'){
   const item=s.goods.items[p.facility];
   if(p.price)item.facilitySale={seller:p.id,price:p.price,revision:s.revision};else delete item.facilitySale;
   result.facility=p.facility;result.price=p.price;
  }else if(p.kind==='acquire-premises'){
   const item=s.goods.items[p.facility],seller=facilityOwner(item),b=s.economy.balances;
   b[p.id]-=p.price;b[seller]+=p.price;
   item.facilityTitle={owner:p.id,revision:s.revision};delete item.facilitySale;
   result.facility=p.facility;result.seller=seller;result.price=p.price;result.treasuryDelta=-p.price;
  }else if(p.kind==='establish-office'){
   const location=s.actors[q.actorId].location;
   (o.offices??={})[p.facility]={name:p.name.trim(),office:p.office,location,revision:s.revision};
   for(const kind of [...officeControls,...optionalOfficeControls])s.targets[officeTargetId(p.id,p.facility,kind)]={location,progress:0,organisation:{id:p.id,kind,office:p.facility,seconds:3,cost:0,uses:Number.MAX_SAFE_INTEGER,...(variableKinds.includes(kind)?{variable:true}:{})}};
   result.facility=p.facility;result.office=p.office;result.location=location;
  }else if(p.kind==='create-role'){o.roles[p.role]=structuredClone(p.definition);result.createdRole=p.role;}
  else if(p.kind==='set-recruitment'){o.open=p.open;result.open=p.open;}
  else if(p.kind==='configure-policy'){o.livelihood=structuredClone(p.policy);result.coinReserve=p.policy.coinReserve;}
  else if(p.kind==='brief-member'){s.actors[p.subject].knowledge.push(o.livelihood.opportunities[p.work]);result.subject=p.subject;result.work=p.work;}
  else if(p.kind==='end-employment'){o.recruitment[p.offer].status='ended';result.offer=p.offer;result.status='ended';}
  return result;
 }
 if(['allocate-military','release-military'].includes(p.kind))return {id:p.id,kind:p.kind,role:member(o,q.actorId).role,coinDelta:0,amount:p.amount,militaryFunds:allocateMilitary(s,p.id,p.amount,p.kind==='release-military')};
 let coinDelta=0;
 if(p.kind==='join'){o.members[q.actorId]={role:o.entryRole,joinedAt:s.revision,standing:0};if(houseAdmission&&!s.kinship[q.actorId].houses.includes(p.id))s.kinship[q.actorId].houses.push(p.id);if(admission){coinDelta=-admission.tuition;s.economy.balances[q.actorId]+=coinDelta;s.economy.balances[p.id]-=coinDelta;}}
 else if(p.kind==='leave'){delete o.members[q.actorId];for(const x of Object.values(o.recruitment??{}))if(x.subject===q.actorId&&x.status==='accepted'&&x.work)x.status='ended';}
 else if(p.kind==='appoint'){o.members[p.subject].role=p.role;for(const x of Object.values(o.recruitment??{}))if(x.subject===p.subject&&x.status==='accepted'&&x.work&&x.role!==p.role)x.status='ended';}
 else{coinDelta=p.kind==='withdraw'?p.amount:-p.amount;s.economy.balances[q.actorId]+=coinDelta;s.economy.balances[p.id]-=coinDelta;}
 return {id:p.id,kind:p.kind,role:member(o,q.actorId)?.role??null,coinDelta,...(houseAdmission?{house:p.id}:{}),...(admission?{admission}:{}),...(p.kind==='appoint'?{subject:p.subject,appointedRole:p.role}:{})};
}
export function organisationView(s,actorId){
 if(!s.organisations)return {};
 const treasuries=Object.entries(s.organisations).filter(([,o])=>permits(o,actorId,'treasury')).map(([id,o])=>({id,name:s.world.entities[id].name,coins:s.economy.balances[id],...(s.economy.militaryFunds?.[id]!==undefined?{militaryFunds:militaryFunds(s,id)}:{}),...(o.livelihood?{reserveCoins:o.livelihood.coinReserve}:{})}));
 return {memberships:Object.entries(s.organisations).filter(([,o])=>member(o,actorId)).map(([id,o])=>({id,name:s.world.entities[id].name,role:o.members[actorId].role,title:role(o,actorId).title,standing:o.members[actorId].standing})),...(treasuries.length?{institutionalTreasuries:treasuries}:{})};
}

// An explicit local institutional record. Disclosed opportunities, current
// memberships and known institutional facts establish visibility; the ordinary
// planner decides feasibility. This catalogue grants no permission or outcome.
export function institutionalOptions(s,actorId,plan){
 const a=s.actors[actorId],knowledge=new Set(a.knowledge),known=new Set();
 for(const k of knowledge){const f=s.world?.facts[k];if(f?.kind==='fact')known.add(f.entityId);}
 const belongs=id=>own(s.organisations?.[id]?.members,actorId);
 const out=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  if(t.location!==a.location||own(t,'secret'))continue;
  const p=t.political,o=t.organisation,f=t.profession,g=t.goods,access=t.treatyAccess;
  const disclosed=t.opportunity&&knowledge.has(t.opportunity.knowledge);
  let org,intent,details={};
  if(p){
   org=p.org;intent=p.kind;
   const treaty=s.politics?.treaties[p.treaty],nomination=s.politics?.nominations[org];
   const knownDecision=contractIntents.includes(intent)&&contractVisible(s,actorId,p)||recognitionIntents.includes(intent)&&recognitionVisible(s,actorId,p)||p.vacancy!==undefined&&belongs(org)&&knowledge.has(p.knowledge)||treaty&&[treaty.from,treaty.to].some(belongs)&&['ratify-treaty','reject-treaty','end-treaty'].includes(intent)||nomination?.incoming===actorId&&['accept-succession','reject-succession'].includes(intent);
   if(!disclosed&&!knownDecision)continue;
   details={...(contractIntents.includes(intent)?{contract:p.contract,...(p.title?{title:p.title,reward:p.reward,opensAt:p.opensAt,closesAt:p.closesAt}:{})}:{}),...(recognitionIntents.includes(intent)?{...(p.category?{category:p.category}:{recognition:p.recognition}),...(p.title?{title:p.title,issuer:p.issuer,objective:p.objective,minimumStanding:p.minimumStanding}:{})}:{}),...(p.other?{counterparty:p.other}:{}),...(p.terms?{terms:p.terms}:{}),...(treaty?{terms:treaty.terms,treaty:treaty.status}:{}),...(p.incoming?{incoming:p.incoming}:{}),...(p.vacancy!==undefined?{predecessor:p.vacancy}:{}),...(nomination?.incoming===actorId&&knownDecision?{outgoing:nomination.outgoing}:{})};
  }else if(o){
   org=o.id;intent=o.kind;
   if(responses.includes(intent)){const x=s.organisations[org].recruitment[o.offer];if(!x||x.status!=='offered'||(intent==='revoke-recruitment'?x.from!==actorId&&!permits(s.organisations[org],actorId,'appoint'):x.subject!==actorId))continue;details={offer:o.offer,subject:x.subject,offeredRole:x.role,bonus:x.bonus,...(x.work?{work:x.work,wage:s.targets[x.work].profession.wage}:{})};}
   else if(['accept-freight','decline-freight'].includes(o.kind)){const x=s.organisations[org].logistics?.offers?.[o.offer];if(x?.courier!==actorId||x.status!=='offered')continue;details={offer:o.offer,item:x.item,quantity:x.quantity,wage:x.wage};}
   else if(o.kind==='deliver-freight'){const x=s.organisations[org].logistics?.shipments[o.shipment];if(x?.carrier!==actorId||x.status!=='in-transit')continue;details={shipment:o.shipment,item:x.item,quantity:x.quantity};}
   else if(o.kind==='found'||o.variable||!belongs(org)&&!known.has(org)&&!disclosed)continue;
   // A particular appointment is not inferred from ordinary membership.
   if(intent==='appoint'&&!disclosed)continue;
   details={...details,...(o.amount?{amount:o.amount}:{}),...(o.subject?{subject:o.subject,role:o.role}:{})};
  }else if(f&&t.affiliation){
   org=t.affiliation.id;intent=f.kind;if(!belongs(org)&&!disclosed)continue;
   details={profession:f.profession,wage:f.wage,fee:f.fee,...(f.skill?{skill:f.skill}:{}),...(f.qualification?{qualification:f.qualification}:{})};
  }else if(g&&access&&['buy','sell'].includes(g.kind)){
   org=access.org;intent=g.kind;
   if(!belongs(org)||!g.requiresKnowledge?.length||!g.requiresKnowledge.every(k=>knowledge.has(k)))continue;
   details={item:g.item,quantity:g.quantity,price:g.price};
  }else continue;
  const ready=plan(targetId,intent);if(ready.reason)continue;
  out.push({targetId,intent,organisation:org,name:s.world.entities[org].name,seconds:ready.action.seconds,mana:ready.action.cost,...details,...(ready.organisation?.admission?{tuition:ready.organisation.admission.tuition}:{})});
 }
 return out;
}

// Explicit local charter catalogue and role-scoped administrative records.
export function organisationAdministration(s,a){
 const actor=s.actors[a],charters=[],management=[],recruitment=[],logistics=[];
 for(const [targetId,t] of Object.entries(s.targets)){const p=t.organisation;if(p?.kind!=='found'||!p.uses||t.secret||t.location!==actor.location||!actor.knowledge.includes(p.founding.knowledge))continue;const c=p.founding;charters.push({targetId,intent:'found',registrar:p.id,kind:c.kind,minimumCapital:c.minimumCapital,fee:c.fee,seconds:p.seconds,roles:structuredClone(c.roles),entryRole:c.entryRole,leaderRole:c.leaderRole,...(c.recognition?{recognition:structuredClone(c.recognition)}:{})});}
 for(const [id,o] of Object.entries(s.organisations??{})){const appoint=permits(o,a,'appoint'),treasury=permits(o,a,'treasury');
  for(const [offer,x] of Object.entries(o.recruitment??{}))if(x.from===a||x.subject===a||appoint)recruitment.push({organisation:id,offer,...structuredClone(x),...(x.work?{wage:s.targets[x.work].profession.wage}:{})});
  const employed=Object.values(o.recruitment??{}).some(x=>x.subject===a&&x.status==='accepted'&&x.work);
  const freight=freightView(s,id,o,a,appoint&&treasury);
  if(freight.depots.length||freight.shipments.length||freight.offers.length||freight.supply.length)logistics.push({organisation:id,...freight});
  if(!appoint&&!treasury&&!employed)continue;
  const controls=Object.entries(s.targets).filter(([,t])=>t.organisation?.id===id&&t.organisation.variable&&t.organisation.uses&&t.location===actor.location&&!t.secret&&(!t.organisation.office||usableOffice(s,t.organisation.office,t.location))&&(t.organisation.kind==='end-employment'?appoint||employed:['configure-policy','premises-sale','acquire-premises',...freightManagement].includes(t.organisation.kind)?appoint&&treasury:['appoint','invite-member','create-role','set-recruitment','brief-member','establish-office'].includes(t.organisation.kind)?appoint:['withdraw','allocate-military','release-military'].includes(t.organisation.kind)?treasury:true)).map(([targetId,t])=>({targetId,intent:t.organisation.kind}));
  management.push({id,name:s.world.entities[id].name,role:o.members[a].role,open:o.open,roles:structuredClone(o.roles),objectives:structuredClone(o.objectives),completedObjectives:Object.entries(o.objectives).filter(([,x])=>x.progress===x.required).map(([id,x])=>({id,description:x.description})),...(s.families?.[id]?.organisation===id?{house:{id,succession:structuredClone(s.families[id].succession??{})}}:{}),offices:Object.entries(o.offices??{}).map(([facility,x])=>({facility,...structuredClone(x),usable:usableOffice(s,facility,x.location),...(equipmentCondition(s,facility)?{integrity:equipmentCondition(s,facility)}:{})})),...(appoint?{localPremises:Object.entries(s.goods?.items??{}).filter(([item])=>officeFacility(s,id,item)?.location===actor.location).map(([item,v])=>({item,name:v.name,usable:usableOffice(s,item,actor.location)}))}:{}),...(appoint&&o.livelihood?{policy:structuredClone(o.livelihood)}:{}),...(appoint?{members:Object.entries(o.members).map(([actorId,m])=>({actorId,name:s.actors[actorId].living.name,role:m.role,standing:m.standing}))}:{}),...(treasury?{coins:s.economy.balances[id],...(s.economy.militaryFunds?.[id]!==undefined?{militaryFunds:militaryFunds(s,id)}:{}),stock:structuredClone(s.goods?.stocks[id]??{})}:{}),controls});
 }
 const premisesMarket=Object.entries(s.goods?.items??{}).filter(([item,v])=>v.creationRecord?.facility?.location===actor.location&&v.facilitySale&&usableOffice(s,item,actor.location)).map(([item,v])=>({item,name:v.name,...structuredClone(v.facilitySale),location:actor.location}));
 return {charters,management,recruitment,premisesMarket,logistics};
}

// An NPC evaluates a disclosed offer, rather than being enrolled by the
// manager. Accepted jobs are normal optional goals with actual paid work.
// Strategic leaders can contribute to their own institution's disclosed
// unfinished objectives without a separately authored NPC goal for each task.
// This is personal work, not an order compelling other members to act.
export function institutionalDutyGoals(s,a){
 const actor=s.actors[a],n=actor.agency;
 if(!n?.politicalStrategy||!alive(s,a))return [];
 const known=new Set(actor.knowledge),institutions=new Set();
 for(const id of known){const f=s.world?.facts[id];if(f?.kind==='fact')institutions.add(f.entityId);}
 const authored=new Set(n.goals.filter(g=>!g.done).map(g=>g.targetId)),out=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  const f=t.affiliation,o=s.organisations?.[f?.id],objective=o?.objectives[f?.objective];
  if(!objective||objective.progress>=objective.required||!institutions.has(f.id)||t.location!==actor.location||own(t,'secret')||t.opportunity||authored.has(targetId)||prepareAffiliation(s,t,a)?.reason)continue;
  if(!['appoint','treasury','command'].some(k=>permits(o,a,k)))continue;
  // Only ordinary known work and noncombat contextual duties; native
  // advancement, coercion and contract-specific warfare keep their owners.
  const intent=t.profession?.kind==='work'&&!t.context?'work':t.context&&!t.combat&&!t.warfare&&Object.keys(t).every(k=>['location','progress','context','affiliation','physical'].includes(k))?'attempt':Object.keys(t).every(k=>['location','progress','affiliation'].includes(k))?'practice':null;
  if(!intent||t.context&&(t.context.actorId!==undefined&&t.context.actorId!==a||!t.context.uses||!t.context.requiresKnowledge.every(k=>known.has(k))))continue;
  out.push({id:targetId,targetId,intent,source:'institutional-duty',motive:'duty',priority:25,repeat:true,done:false});
 }
 return out;
}
export function recruitmentGoals(s,a){
 const actor=s.actors[a],n=actor.agency;if(!n||!alive(s,a))return [];
 const out=[];
 for(const [org,o] of Object.entries(s.organisations??{})){
  const manager=role(o,a);if(!manager?.permissions.includes('appoint'))continue;
  for(const x of o.livelihood?.staffing??[]){
   const t=s.targets[x.control],candidate=s.actors[x.subject],p=x.work&&s.targets[x.work].profession;
   if(!actor.knowledge.includes(x.fact)||!t.organisation.uses||t.location!==actor.location||candidate.location!==actor.location||Object.values(o.recruitment??{}).some(y=>y.subject===x.subject)||s.economy.balances[org]-x.bonus<(o.livelihood.coinReserve??0)||recruitmentCapability(s,org,o,a,x.subject,x.role,x.bonus,x.work,t.location))continue;
   // An authored recruitment plan may identify a candidate, but it may
   // not substitute for the actual qualifications required by the job.
   const career=p&&candidate.career?.[p.profession];if(p&&((career?.cp??0)<p.minimumCP||p.requiresSkills.some(k=>!career?.skills.includes(k))||p.requiresQualifications.some(k=>!career?.qualifications.includes(k))))continue;
   const inputs={subject:x.subject,role:x.role,bonus:x.bonus,...(x.work?{work:x.work}:{})};out.push({id:'hire-'+x.subject,targetId:x.control,intent:'invite-member',inputs,source:'recruitment',motive:'duty',priority:88,repeat:false,done:false});
  }
 }
 for(const [org,o] of Object.entries(s.organisations??{}))for(const [key,x] of Object.entries(o.recruitment??{})){
  if(x.subject!==a)continue;
  if(x.status==='offered'){
   if(x.location!==actor.location)continue;
   const rel=n.relationships[x.from],p=n.personality,terms=x.bonus>0||x.work?15:0;
   const willing=p.ambition+p.sociability+Math.max(0,rel?.trust??0)+terms>=p.caution+60+Math.max(0,rel?.resentment??0);
   const feasible=!recruitmentCapability(s,org,o,x.from,a,x.role,x.bonus,x.work,x.location);
   const intent=willing&&feasible?'accept-recruitment':'decline-recruitment';
   out.push({id:key+'-'+intent,targetId:key+'-'+intent,intent,source:'recruitment',motive:'duty',priority:60,repeat:false,done:false});
  }else if(x.status==='accepted'&&x.work&&member(o,a)?.role===x.role&&s.targets[x.work].profession.uses&&!n.goals.some(g=>!g.done&&g.targetId===x.work))out.push({id:x.work,targetId:x.work,intent:'work',source:'employment',motive:'duty',priority:35,repeat:true,done:false});
 }
 return out;
}
