// Explicit bilateral education grants. The economy owns all coin; neither
// signing nor funding changes family, faction, relationships or membership.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const alive=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const kinds=['issue','accept','decline','retract','claim','withdraw'];
const fields=['sponsor','issuer','student','academy','initial','award','minimumStanding','milestoneGain','opensAt','offerUntil','endsAt','purpose','actions','academicMilestone'];
const isIssuer=k=>k==='issue'||k==='retract';
function status(s,x){return x.receipts.claim?'fulfilled':x.receipts.withdraw?'withdrawn':x.receipts.decline?'declined':x.receipts.retract?'retracted':x.receipts.accept?s.time>=x.endsAt?'expired':'active':s.time>=x.offerUntil?'expired':x.receipts.issue?'offered':'prospective';}
function member(s,x){const o=s.organisations[x.academy],m=o.members[x.student];return m?.role===o.entryRole?m:null;}
function authorised(s,x){const o=s.organisations[x.sponsor],m=o.members[x.issuer];return alive(s,x.issuer)&&!!o.roles[m?.role]?.permissions.includes('treasury');}
function funds(s,x,amount){const b=s.economy.balances;return own(b,x.sponsor)&&own(b,x.student)&&b[x.sponsor]>=amount&&b[x.student]<=Number.MAX_SAFE_INTEGER-amount;}
// An optional subject award requires a real post-acceptance examination
// from this academy. Published marks are checked through the assessment
// owner and the ordinary action journal, never through hidden aptitude.
function validMilestone(s,x){
 const m=x.academicMilestone;
 return only(m,['edition','track','minimumScore'])&&typeof m.edition==='string'&&m.edition.length>0&&id(m.track)&&int(m.minimumScore,10,100)&&Object.values(s.targets).some(t=>t.profession?.employer===x.academy&&t.profession.assessment?.edition===m.edition&&t.profession.assessment.track===m.track);
}
function academicMilestone(s,x,through=s.revision){
 const m=x.academicMilestone,accepted=s.history?.[x.receipts.accept]?.result;
 if(!m||!accepted)return;
 const v=s.academicAssessments?.[JSON.stringify([m.edition,m.track,x.student])];
 if(!v||!v.success||v.academy!==x.academy||v.score<m.minimumScore||v.revision<=accepted.revision||v.revision>through||v.time>x.endsAt)return;
 for(const [receipt,h] of Object.entries(s.history??{})){
  const r=h.result,z=r.occupation?.assessment;
  if(r.success&&r.revision===v.revision&&z?.actor===v.actor&&z.target===v.target&&z.edition===v.edition&&z.track===v.track&&z.score===v.score&&z.success===true)return receipt;
 }
}
function action(s,target){for(const [id,x] of Object.entries(s.academySponsorships??{}))for(const k of kinds)if(x.actions[k]===target)return {id,x,kind:k};return null;}
export function registerSponsorships(s,inputs){
 if(!own(inputs,'academySponsorships'))return;
 const all=s.academySponsorships??={};
 for(const [k,x] of Object.entries(inputs.academySponsorships)){if(!id(k)||own(all,k)||!only(x,fields))throw Error('invalid new sponsorship');all[k]={...structuredClone(x),receipts:{}};}
}
export function validateSponsorships(s){
 if(s.academySponsorships===undefined)return;
 if(!rec(s.academySponsorships))throw Error('invalid sponsorship ledger');
 const used=new Set(Object.values(s.arenaMatches??{}).flatMap(m=>Object.values(m.actions).flatMap(Object.values))),active=new Set();
 const fail=()=>{throw Error('invalid academy sponsorship');};
 for(const [k,x] of Object.entries(s.academySponsorships)){
  if(!id(k)||!only(x,[...fields,'receipts'])||!s.organisations?.[x.sponsor]||!s.organisations?.[x.academy]?.academy||!s.actors[x.issuer]?.living||!s.actors[x.student]?.living||x.issuer===x.student||!own(s.economy?.balances,x.student)||!int(x.initial,1,1000000)||!int(x.award,1,1000000)||!int(x.minimumStanding,0,100)||!int(x.milestoneGain,1,100)||!int(x.opensAt,0,Number.MAX_SAFE_INTEGER)||!int(x.offerUntil,x.opensAt+1,Number.MAX_SAFE_INTEGER)||!int(x.endsAt,x.offerUntil+1,Number.MAX_SAFE_INTEGER)||typeof x.purpose!=='string'||!x.purpose.trim()||!only(x.actions,kinds)||!kinds.every(a=>id(x.actions[a]))||!only(x.receipts,kinds)||own(x,'academicMilestone')&&!validMilestone(s,x))fail();
  for(const kind of kinds){
   const key=x.actions[kind],t=s.targets[key],c=t?.context,actor=isIssuer(kind)?x.issuer:x.student;
   if(used.has(key)||t?.location!==x.academy||!only(t,['location','progress','context'])||c?.actorId!==actor||c.cost!==0||c.dc!==1||c.successFacts.length)fail();used.add(key);
   const receipt=x.receipts[kind];
   if(receipt!==undefined){
    const r=s.history?.[receipt]?.result,v=r?.sponsorship;
    if(typeof receipt!=='string'||!r?.success||r.status!=='committed'||v?.id!==k||v.kind!==kind||v.actor!==actor||v.sponsor!==x.sponsor||v.student!==x.student||v.amount!==(kind==='accept'?x.initial:kind==='claim'?x.award:0)||c.uses!==0)fail();
   }
   else if(c.uses!==1)fail();
  }
  const r=x.receipts,rev=kind=>s.history[r[kind]].result.revision;
  if(kinds.slice(1).some(kind=>r[kind]&&(!r.issue||rev(kind)<=rev('issue')))||r.accept&&(r.decline||r.retract)||r.decline&&r.retract||r.claim&&r.withdraw||['claim','withdraw'].some(kind=>r[kind]&&(!r.accept||rev(kind)<=rev('accept'))))fail();
  if(r.accept){const v=s.history[r.accept].result.sponsorship;if(!int(v.baseline,x.minimumStanding,100-x.milestoneGain))fail();}
  if(r.claim){const v=s.history[r.claim].result.sponsorship,b=s.history[r.accept].result.sponsorship.baseline;if(!int(v.standing,b+x.milestoneGain,100)||x.academicMilestone&&(!v.academicReceipt||v.academicReceipt!==academicMilestone(s,x,rev('claim')-1))||!x.academicMilestone&&own(v,'academicReceipt'))fail();}
  if(status(s,x)==='active'){if(active.has(x.student))fail();active.add(x.student);}
 }
}
export function prepareSponsorship(s,q,seconds){
 const v=action(s,q.targetId);if(!v)return null;
 const {id,x,kind}=v,a=isIssuer(kind)?x.issuer:x.student,m=member(s,x),st=status(s,x),end=s.time+seconds;
 if(q.actorId!==a||!alive(s,a)||s.time<x.opensAt||end>x.endsAt||x.receipts[kind])return {reason:'sponsorship-unavailable'};
 if(kind==='issue'){
  if(st!=='prospective'||end>=x.offerUntil||!authorised(s,x)||!alive(s,x.student)||s.actors[x.student].location!==x.academy||!m||m.standing<x.minimumStanding||!funds(s,x,x.initial))return {reason:'sponsorship-ineligible'};
 }else if(kind==='accept'){
  if(st!=='offered'||end>=x.offerUntil||!m||m.standing<x.minimumStanding||m.standing>100-x.milestoneGain||!authorised(s,x)||Object.values(s.academySponsorships).some(y=>y.student===a&&status(s,y)==='active'))return {reason:'sponsorship-ineligible'};
  if(!funds(s,x,x.initial))return {reason:'funds'};
 }else if(kind==='decline'||kind==='retract'){
  if(st!=='offered'||end>=x.offerUntil||kind==='retract'&&!authorised(s,x))return {reason:'sponsorship-unavailable'};
 }else if(st!=='active')return {reason:'sponsorship-unavailable'};
 else if(kind==='claim'){
  const baseline=s.history[x.receipts.accept].result.sponsorship.baseline;
  if(!m||m.standing<baseline+x.milestoneGain||x.academicMilestone&&!academicMilestone(s,x))return {reason:'sponsorship-milestone'};
  if(!authorised(s,x)||!funds(s,x,x.award))return {reason:'funds'};
 }
 return {id,kind,actor:a,...(kind==='accept'?{baseline:m.standing}:kind==='claim'?{standing:m.standing,...(x.academicMilestone?{academicReceipt:academicMilestone(s,x)}:{})}:{})};
}
export function applySponsorship(s,q,p,success){
 if(!p||!success)return null;
 const x=s.academySponsorships[p.id],amount=p.kind==='accept'?x.initial:p.kind==='claim'?x.award:0;
 if(amount){s.economy.balances[x.sponsor]-=amount;s.economy.balances[x.student]+=amount;}
 x.receipts[p.kind]=q.requestId;
 return {...p,amount,status:status(s,x),sponsor:x.sponsor,student:x.student};
}
export function validateSponsoredTraining(s){
 for(const t of Object.values(s.targets)){const x=t.sponsorshipAccess;if(x===undefined)continue;if(!only(x,['academy','sponsor'])||!s.organisations?.[x.academy]?.academy||!s.organisations?.[x.sponsor]||t.location!==x.academy||t.affiliation?.id!==x.academy||!t.arcane&&!t.runic&&!t.martial&&!t.soul&&t.profession?.kind!=='apprentice')throw Error('invalid sponsored training');}
}
// Use the same bilateral grant owner for single lessons, discovery and
// sustained lessons. A fulfilled grant still expires at its actual end.
export function sponsoredTrainingUntil(s,a,t){
 const x=t.sponsorshipAccess;if(!x)return undefined;
 const ends=Object.values(s.academySponsorships??{}).filter(v=>v.student===a&&v.academy===x.academy&&v.sponsor===x.sponsor&&['active','fulfilled'].includes(status(s,v))&&v.endsAt>s.time&&member(s,v)).map(v=>v.endsAt);
 return ends.length?Math.max(...ends):null;
}
export function prepareSponsoredTraining(s,a,t,seconds){
 if(!t.sponsorshipAccess)return null;
 const until=sponsoredTrainingUntil(s,a,t);
 return until!==null&&s.time+seconds<=until?null:{reason:'sponsorship-access'};
}
export function sponsorshipView(s,a){
 const rows=Object.entries(s.academySponsorships??{}).filter(([,x])=>x.issuer===a||x.student===a&&x.receipts.issue).map(([id,x])=>({id,sponsor:x.sponsor,sponsorName:s.world.entities[x.sponsor].name,student:x.student,academy:x.academy,purpose:x.purpose,initial:x.initial,award:x.award,minimumStanding:x.minimumStanding,milestoneGain:x.milestoneGain,...(x.academicMilestone?{academicMilestone:structuredClone(x.academicMilestone),academicMilestoneMet:!!academicMilestone(s,x)}:{}),offerUntil:x.offerUntil,endsAt:x.endsAt,status:status(s,x),...(x.receipts.accept?{baseline:s.history[x.receipts.accept].result.sponsorship.baseline}:{}),actions:Object.fromEntries(kinds.filter(k=>isIssuer(k)===(x.issuer===a)).map(k=>[k,x.actions[k]]))}));
 return rows.length?{sponsorships:rows}:{};
}
// An NPC's decision follows its own priorities; no offer forces acceptance.
export function sponsorshipGoals(s,a){
 const actor=s.actors[a],p=actor.agency.personality,goals=[];
 const add=(x,kind,priority,motive='growth')=>goals.push({id:x.actions[kind],source:'sponsorship',intent:'attempt',targetId:x.actions[kind],motive,priority,repeat:false,done:false});
 for(const x of Object.values(s.academySponsorships??{})){
  const st=status(s,x),m=member(s,x);
  if(x.issuer===a&&st==='prospective'&&m&&m.standing>=x.minimumStanding&&s.actors[x.student].location===x.academy)add(x,'issue',60,'duty');
  if(x.student!==a)continue;
  if(st==='offered'){
   const cautious=p.caution>=75&&x.sponsor!==x.academy;
   add(x,cautious?'decline':'accept',cautious?92:Math.min(98,70+x.initial),'growth');
  }else if(st==='active'&&m&&m.standing>=s.history[x.receipts.accept].result.sponsorship.baseline+x.milestoneGain&&(!x.academicMilestone||academicMilestone(s,x)))add(x,'claim',95);
 }
 return goals;
}

// Instruction quality belongs to an actual local academy programme. No
// capability, membership or sponsor is granted by the calculation. Quality
// is fixed by the selected curriculum so a sustained session cannot change
// rate just by increasing standing during that same session.
export function academyCultivationEnvironment(s,a,t,l,seconds){
 if(!l.groupedAptitude)return null;
 const f=t.affiliation,o=s.organisations?.[f?.id],actor=s.actors[a],m=o?.members[a];
 if(!o?.academy||!actor||actor.location!==t.location||t.location!==f.id||!m||!f.roles.includes(m.role)||m.standing<(f.minimumStanding??-100)||!actor.knowledge.includes(o.entryFact??'fact-'+f.id)||f.objective)return null;
 if(t.sponsorshipAccess){
  if(prepareSponsoredTraining(s,a,t,seconds)?.reason)return null;
  return {kind:'funded-academy-instruction',factor:4};
 }
 return (f.minimumStanding??0)>=5?{kind:'honours-instruction',factor:3}:{kind:'academy-instruction',factor:2};
}
