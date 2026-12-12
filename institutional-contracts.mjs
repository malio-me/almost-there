import {createHash} from 'node:crypto';
import {recognised} from './institutional-recognition.mjs';
import {deceased} from './lifecycle.mjs';
// Shared institutional objectives are the evidence of completed service.
// Neither entering a competition nor claiming its reward creates progress.
export const contractIntents=['open-institutional-contract','enter-institutional-contract','claim-institutional-contract'];
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(x,ks)=>rec(x)&&Object.keys(x).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const positive=x=>uint(x)&&x>0;
const role=(s,org,a)=>s.organisations[org]?.roles[s.organisations[org].members[a]?.role];
const authority=(s,org,a)=>role(s,org,a)?.permissions.includes('appoint')??false;
const treasury=(s,org,a)=>role(s,org,a)?.permissions.includes('treasury')??false;
const live=(s,a)=>!!s.actors[a]?.living?.health.hp&&!deceased(s,a);
const targetId=(key,org,kind)=>'contract-'+createHash('sha256').update(JSON.stringify([key,org,kind])).digest('hex').slice(0,32);
const responses=['enter-institutional-contract','claim-institutional-contract'];
const receipt=(s,r)=>Object.values(s.history??{}).find(h=>h.result?.revision===r)?.result;
function definition(s,p){
 if(!id(p.contract)||!own(s.organisations,p.org)||!['commission','competition','clandestine'].includes(p.type)||typeof p.title!=='string'||!p.title.trim()||p.title.length>100||!positive(p.reward)||!uint(p.opensAt)||!positive(p.closesAt)||p.closesAt<=p.opensAt||s.world?.facts[p.knowledge]?.entityId!==p.org||s.world.facts[p.knowledge].kind!=='fact'||!rec(p.entries))return false;
 const entries=Object.entries(p.entries);if(p.type!=='competition'?entries.length!==1:entries.length<2||entries.length>12)return false;
 let requirement;
 for(const [org,x] of entries){
  const obj=s.organisations[org]?.objectives[x?.objective];
  if(org===p.org||!only(x,['objective','recognition'])||!obj||own(x,'recognition')&&!id(x.recognition))return false;
  if(requirement!==undefined&&p.type==='competition'&&obj.required!==requirement)return false;
  requirement=obj.required;
 }
 return true;
}
export function validContractTarget(s,p,t){
 if(p.kind==='open-institutional-contract')return definition(s,p)&&!t.secret;
 const c=s.politics?.contracts?.[p.contract];
 return !!c&&own(c.entries,p.org)&&t.location===c.location&&p.uses<=1&&!t.secret;
}
// A clandestine commission uses ordinary affiliation objectives but only
// an actual locally unlawful action can fulfil its agreed service.
function illicitTarget(s,targetId,t){
 return s.justiceActions?.[targetId]?.kind==='offense'&&!!t.goods?.theft;
}
export function willingIllicitService(s,a,targetId,t){
 if(!illicitTarget(s,targetId,t)||s.actors[t.goods.theft.actor]!==a||!a.agency)return false;
 const p=a.agency.personality,law=s.justiceLaws?.[s.justiceActions[targetId].law];
 return p.ambition>=p.compassion+Math.floor(p.caution*(law&&a.knowledge.includes(law.fact)?1:0.5));
}
function status(s,c){return c.claim?'paid':c.finish?'completed':s.time>=c.closesAt?'expired':s.time<c.opensAt?'scheduled':'open';}
function activeEntry(s,c,org){return c.entries[org]&&own(c.enrolled,org)&&!c.finish&&s.time>=c.opensAt&&s.time<c.closesAt;}
export function contractedBattlefieldService(s,a,t,seconds){
 const f=t.affiliation,m=f&&role(s,f.id,a);
 if(!f?.objective||!m||!f.roles.includes(s.organisations[f.id].members[a].role)||!live(s,a))return false;
 return Object.values(s.politics?.contracts??{}).some(c=>c.type==='commission'&&c.issuer===t.combat?.org&&c.entries[f.id]?.objective===f.objective&&activeEntry(s,c,f.id)&&seconds<=c.closesAt-s.time&&s.actors[a].knowledge.includes(c.knowledge)&&proof(s,c,f.id));
}
function proof(s,c,org){const x=c.entries[org];return !x.recognition||recognised(s,x.recognition,org,c.issuer);}
export function validateInstitutionalContracts(s,d){
 if(d.contracts===undefined)return;
 if(!rec(d.contracts))throw Error('invalid institutional contracts');
 const used=new Set();
 for(const [key,c] of Object.entries(d.contracts)){
  if(!only(c,['issuer','type','title','reward','opensAt','closesAt','knowledge','entries','location','revision','publisher','enrolled','finish','claim','escrow'])||!definition(s,{...c,org:c.issuer,contract:key})||!positive(c.revision)||c.revision>s.revision||!own(s.actors,c.publisher)||!rec(c.enrolled))throw Error('invalid institutional contract');
  if(own(c,'escrow')&&(!uint(c.escrow)||c.escrow!==0&&c.escrow!==c.reward||c.claim&&c.escrow!==0||!c.claim&&c.finish&&c.escrow!==c.reward||!c.finish&&s.time<c.closesAt&&c.escrow!==c.reward))throw Error('invalid project escrow');
  const opened=receipt(s,c.revision);if(opened?.political?.kind!=='open-institutional-contract'||opened.political.contract!==key||opened.political.org!==c.issuer)throw Error('invalid contract provenance');
  for(const [org,x] of Object.entries(c.entries)){
   const k=JSON.stringify([org,x.objective]);if(used.has(k))throw Error('duplicate contract objective');used.add(k);
   for(const kind of responses){const t=s.targets[targetId(key,org,kind)],p=t?.political;if(p?.kind!==kind||p.org!==org||p.contract!==key||t.location!==c.location||p.uses!==Number(kind==='enter-institutional-contract'?!own(c.enrolled,org):c.claim?.institution!==org))throw Error('invalid contract control');}
  }
  for(const [org,x] of Object.entries(c.enrolled)){
   const result=receipt(s,x?.revision);if(!own(c.entries,org)||!only(x,['actor','revision'])||!own(s.actors,x.actor)||!positive(x.revision)||x.revision<=c.revision||x.revision>s.revision||result?.political?.kind!=='enter-institutional-contract'||result.political.org!==org||result.political.contract!==key)throw Error('invalid contract entry');
  }
  if(c.finish){
   const x=c.finish,result=s.history[x.receipt]?.result,entry=c.entries[x.institution];
   if(!only(x,['institution','receipt','time'])||!own(c.enrolled,x.institution)||!entry||!uint(x.time)||x.time<c.opensAt||x.time>c.closesAt||x.time>s.time||result?.success!==true||result.revision<=c.enrolled[x.institution].revision||result.affiliation?.id!==x.institution||result.affiliation.objective!==entry.objective||!result.affiliation.complete||result.institutionalContract?.id!==key||result.institutionalContract.kind!=='finish'||c.type==='clandestine'&&result.justice?.kind!=='offense')throw Error('invalid institutional contract finish');
  }
  if(c.claim){
   const x=c.claim,result=receipt(s,x.revision);
   if(!only(x,['institution','revision'])||!c.finish||x.institution!==c.finish.institution||!positive(x.revision)||x.revision<=s.history[c.finish.receipt].result.revision||x.revision>s.revision||result?.political?.kind!=='claim-institutional-contract'||result.political.contract!==key||result.political.org!==x.institution||result.political.reward!==c.reward)throw Error('invalid institutional contract claim');
  }
 }
}
export function prepareContract(s,a,t,q,p){
 const actor=q.actorId,key=p.contract,c=s.politics?.contracts?.[key],action={cost:p.cost,seconds:p.seconds,dc:0};
 if(!p.uses||!live(s,actor)||!authority(s,p.org,actor))return {reason:'organisation-authority'};
 if(p.kind==='open-institutional-contract'){
  if(!treasury(s,p.org,actor)||!a.knowledge.includes(p.knowledge)||c||s.time+action.seconds>=p.closesAt)return {reason:'contract-unavailable'};
  if(Object.entries(p.entries).some(([org,x])=>s.organisations[org].objectives[x.objective].progress!==0||Object.values(s.politics?.contracts??{}).some(c=>c.entries[org]?.objective===x.objective)||responses.some(kind=>own(s.targets,targetId(key,org,kind)))))return {reason:'contract-objective'};
  if(s.economy.balances[p.org]-(s.economy.currencyUnit==='copper'?(s.organisations[p.org].livelihood?.coinReserve??0):0)<p.reward)return {reason:'funds'};
 }else{
  if(!c||!a.knowledge.includes(c.knowledge)||own(s.organisations[c.issuer].members,actor))return {reason:'contract-unavailable'};
  if(p.kind==='enter-institutional-contract'){
   if(c.finish||c.enrolled[p.org]||s.time+action.seconds>=c.closesAt||s.organisations[p.org].objectives[c.entries[p.org].objective].progress!==0||!proof(s,c,p.org))return {reason:'contract-unavailable'};
  }else{
   if(!treasury(s,p.org,actor)||c.finish?.institution!==p.org||c.claim)return {reason:'contract-unavailable'};
   const b=s.economy.balances;if((own(c,'escrow')?c.escrow:b[c.issuer])<c.reward||!Number.isSafeInteger(b[p.org]+c.reward))return {reason:'funds'};
  }
 }
 return {p,action};
}
export function applyContract(s,q,p){
 const d=s.politics,key=p.contract,actor=q.actorId,result={kind:p.kind,org:p.org,contract:key};
 if(p.kind==='open-institutional-contract'){
  const location=s.targets[q.targetId].location,c={issuer:p.org,type:p.type,title:p.title,reward:p.reward,opensAt:p.opensAt,closesAt:p.closesAt,knowledge:p.knowledge,entries:structuredClone(p.entries),location,revision:s.revision,publisher:actor,enrolled:{}};
  if(s.economy.currencyUnit==='copper'){s.economy.balances[p.org]-=p.reward;c.escrow=p.reward;}
  (d.contracts??={})[key]=c;
  for(const org of Object.keys(c.entries))for(const kind of responses)s.targets[targetId(key,org,kind)]={location,progress:0,political:{org,kind,contract:key,seconds:3,cost:0,uses:1}};
  return {...result,title:c.title,reward:c.reward,...(own(c,'escrow')?{projectFunds:c.escrow}:{})};
 }
 const c=d.contracts[key];
 if(p.kind==='enter-institutional-contract'){c.enrolled[p.org]={actor,revision:s.revision};return {...result,objective:c.entries[p.org].objective};}
 if(own(c,'escrow'))c.escrow-=c.reward;else s.economy.balances[c.issuer]-=c.reward;s.economy.balances[p.org]+=c.reward;c.claim={institution:p.org,revision:s.revision};return {...result,reward:c.reward,issuer:c.issuer,...(own(c,'escrow')?{projectFunds:c.escrow}:{})};
}
// An enrolled project contributes only within its agreed interval. Ordinary
// work remains available after expiry or another entrant's victory.
export function contractContributionAllowed(s,f,seconds,actorId,targetId){
 if(!f?.objective)return true;
 for(const c of Object.values(s.politics?.contracts??{})){
  if(c.entries[f.id]?.objective!==f.objective)continue;
  if(c.type==='clandestine'){
   const t=s.targets[targetId];
   if(!activeEntry(s,c,f.id)||!s.actors[actorId]?.knowledge.includes(c.knowledge)||!proof(s,c,f.id)||!illicitTarget(s,targetId,t)||seconds>c.closesAt-s.time)return false;
   continue;
  }
  if(c.finish||s.time>=c.closesAt||!own(c.enrolled,f.id))continue;
  if(s.time<c.opensAt||seconds>c.closesAt-s.time)return false;
 }
 return true;
}
// Called after the existing affiliation action has actually resolved and
// advanced time. A single receipt can finish only its unique objective.
export function recordInstitutionalContract(s,q,result){
 const v=result.affiliation;if(!result.success||!v?.complete)return null;
 for(const [key,c] of Object.entries(s.politics?.contracts??{})){
  if(c.finish||!own(c.enrolled,v.id)||c.entries[v.id]?.objective!==v.objective||s.time-result.elapsed<c.opensAt||s.time>c.closesAt)continue;
  if(c.type==='clandestine'&&(result.justice?.kind!=='offense'||!illicitTarget(s,q.targetId,s.targets[q.targetId])))continue;
  c.finish={institution:v.id,receipt:q.requestId,time:s.time};
  return {id:key,kind:'finish',institution:v.id,reward:c.reward,time:s.time};
 }
 return null;
}
export function contractVisible(s,a,p){
 if(p.kind==='open-institutional-contract')return authority(s,p.org,a)&&s.actors[a].knowledge.includes(p.knowledge);
 const c=s.politics?.contracts?.[p.contract];return !!c&&authority(s,p.org,a)&&s.actors[a].knowledge.includes(c.knowledge);
}
export function contractView(s,a){
 const actor=s.actors[a],rows=Object.entries(s.politics?.contracts??{}).filter(([,c])=>actor.location===c.location&&actor.knowledge.includes(c.knowledge)).map(([id,c])=>({id,title:c.title,issuer:c.issuer,type:c.type,reward:c.reward,opensAt:c.opensAt,closesAt:c.closesAt,status:status(s,c),...(treasury(s,c.issuer,a)&&own(c,'escrow')?{projectFunds:c.escrow}:{}),winner:c.finish?.institution??null,entries:Object.entries(c.entries).map(([institution,x])=>({institution,name:s.world.entities[institution].name,entered:own(c.enrolled,institution),description:s.organisations[institution].objectives[x.objective].description,required:s.organisations[institution].objectives[x.objective].required,...(own(s.organisations[institution].members,a)?{progress:s.organisations[institution].objectives[x.objective].progress}:{}),...(x.recognition?{recognition:x.recognition}:{})}))}));
 return rows.length?{institutionalContracts:rows}:{};
}
export function institutionalContractGoals(s,a){
 const actor=s.actors[a],n=actor.agency;if(!n||!live(s,a))return [];
 const out=[];
 for(const [key,c] of Object.entries(s.politics?.contracts??{})){
  if(!actor.knowledge.includes(c.knowledge))continue;
  for(const [org,x] of Object.entries(c.entries)){
   if(!own(s.organisations[org].members,a))continue;
   const enter=targetId(key,org,'enter-institutional-contract'),claim=targetId(key,org,'claim-institutional-contract');
   if(n.politicalStrategy&&authority(s,org,a)&&actor.location===c.location){
    if(!c.finish&&!own(c.enrolled,org)&&s.time<c.closesAt&&proof(s,c,org)&&n.personality.ambition+n.personality.diligence>=n.personality.caution+40&&(c.type!=='clandestine'||n.personality.ambition>=n.personality.compassion+n.personality.caution))out.push({id:enter,targetId:enter,intent:'enter-institutional-contract',source:'institutional-contract',motive:'duty',priority:55,repeat:false,done:false});
    if(c.finish?.institution===org&&!c.claim&&treasury(s,org,a))out.push({id:claim,targetId:claim,intent:'claim-institutional-contract',source:'institutional-contract',motive:'duty',priority:85,repeat:false,done:false});
   }
   if(!activeEntry(s,c,org))continue;
   if(c.type==='clandestine'){
    for(const [targetId,t] of Object.entries(s.targets))if(!t.secret&&!t.opportunity&&t.location===actor.location&&t.affiliation?.id===org&&t.affiliation.objective===x.objective&&t.goods?.uses&&t.goods.requiresKnowledge?.every(k=>actor.knowledge.includes(k))&&willingIllicitService(s,actor,targetId,t))out.push({id:targetId,targetId,intent:'gather',source:'institutional-contract',motive:'growth',priority:68,repeat:false,done:false});
    continue;
   }
   if(!n.politicalStrategy&&!s.organisations[org].livelihood&&!n.militaryStrategy)continue;
   for(const [targetId,t] of Object.entries(s.targets))if(t.location===actor.location&&!t.secret&&!t.opportunity&&t.affiliation?.id===org&&t.affiliation.objective===x.objective&&(t.profession?.kind==='work'&&t.profession.uses&&(n.politicalStrategy||s.organisations[org].livelihood)||t.combat?.kind==='battlefield'&&t.context?.actorId===a&&t.context.uses&&n.militaryStrategy?.campaigns.includes(t.combat.campaign)&&contractedBattlefieldService(s,a,t,t.context.seconds)))out.push({id:targetId,targetId,intent:t.combat?'attempt':'work',source:'institutional-contract',motive:'duty',priority:68,repeat:true,done:false});
  }
 }
 return out;
}
