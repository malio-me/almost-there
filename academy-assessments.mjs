// Exams reuse the profession action, actor mastery and lifecycle. A mark
// measures demonstrated pre-exam mastery, not native combat strength.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,keys)=>rec(o)&&Object.keys(o).every(k=>keys.includes(k));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const year=31536000n;
function age(s,a,time=s.time){const l=s.lifecycles?.[a];return l? (BigInt(l.ageSeconds)+BigInt(Math.min(time,l.death?.time??time)-l.registeredAt))/year:null;}
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
// The legacy inter-academy edition remains exactly as saved. New terms can
// publish several independent subject tracks, each with its own examination.
const key=(p,a)=>JSON.stringify(p.track?[p.edition,p.track,a]:[p.edition,a]);
const boardKey=p=>JSON.stringify(p.track?[p.edition,p.track]:[p.edition]);
export function validateAssessmentTarget(s,t){
 const p=t.profession,x=p.assessment;
 if(x===undefined)return;
 const org=s.organisations?.[p.employer],d=s.economy.professions[p.profession];
 if(!only(x,['edition','fact','skill','maximumAge','opensAt','closesAt','track','cohort'])||own(x,'track')&&!id(x.track)||typeof x.edition!=='string'||!x.edition.length||!own(s.world?.facts,x.fact)||s.world.facts[x.fact].kind!=='fact'||!d.skills.includes(x.skill)||!p.requiresSkills.includes(x.skill)||!int(x.maximumAge,1,100)||!int(x.opensAt,0,Number.MAX_SAFE_INTEGER)||!int(x.closesAt,x.opensAt+1,Number.MAX_SAFE_INTEGER)||p.kind!=='qualify'||p.dc<1||p.development||p.wage!==0||!org||t.affiliation?.id!==p.employer||t.location!==p.employer||s.world.entities[p.employer]?.kind!=='academy')throw Error('invalid academy assessment');
 if(own(x,'cohort')&&(!x.track||!only(x.cohort,['name','joinedFrom','joinedThrough'])||!id(x.cohort.name)||!int(x.cohort.joinedFrom,0,Number.MAX_SAFE_INTEGER)||!int(x.cohort.joinedThrough,x.cohort.joinedFrom,Number.MAX_SAFE_INTEGER)))throw Error('invalid academic cohort');
 if(x.track&&Object.values(s.targets).some(y=>{const q=y.profession,z=q?.assessment;return z?.edition===x.edition&&z.track===x.track&&(q.profession!==p.profession||z.skill!==x.skill||z.fact!==x.fact||z.opensAt!==x.opensAt||z.closesAt!==x.closesAt||z.maximumAge!==x.maximumAge||z.cohort?.name!==x.cohort?.name||z.cohort?.joinedFrom!==x.cohort?.joinedFrom||z.cohort?.joinedThrough!==x.cohort?.joinedThrough);}))throw Error('inconsistent academic subject track');
}
export function prepareAssessment(s,a,t){
 const p=t.profession,x=p.assessment;if(!x)return null;
 const yrs=age(s,a),end=s.time+p.seconds;
 if(yrs===null||yrs>BigInt(x.maximumAge)||age(s,a,end)>BigInt(x.maximumAge)||s.time<x.opensAt||end>x.closesAt||s.lifecycles[a].death||!s.actors[a].knowledge.includes(x.fact))return {reason:'assessment-ineligible'};
 const m=s.organisations[p.employer]?.members[a];
 if(x.cohort&&(!m||m.role!==s.organisations[p.employer].entryRole||!int(m.joinedAt,x.cohort.joinedFrom,x.cohort.joinedThrough)))return {reason:'assessment-cohort'};
 if(own(s.academicAssessments,key(x,a)))return {reason:'assessment-completed'};
 return {edition:x.edition,fact:x.fact,academy:p.employer,...(x.track?{track:x.track}:{}),...(x.cohort?{cohort:x.cohort.name,joinedAt:m.joinedAt}:{}),mastery:s.actors[a].career?.[p.profession]?.mastery?.[x.skill]??10};
}
export function applyAssessment(s,q,plan,success){
 if(!plan)return null;
 const entry={...plan,actor:q.actorId,target:q.targetId,revision:s.revision,time:s.time,success,score:success?plan.mastery:0};
 (s.academicAssessments??={})[key(plan,q.actorId)]=entry;
 return {...entry};
}
export function validateAcademicAssessments(s){
 if(s.academicAssessments===undefined)return;
 if(!rec(s.academicAssessments))throw Error('invalid academic assessments');
 for(const [k,v] of Object.entries(s.academicAssessments)){
  const p=s.targets[v?.target]?.profession,x=p?.assessment,yrs=s.actors[v?.actor]&&age(s,v.actor,v.time);
  if(!only(v,['edition','fact','academy','mastery','actor','target','revision','time','success','score','track','cohort','joinedAt'])||!x||v.track!==x.track||v.cohort!==x.cohort?.name||own(v,'joinedAt')!==!!x.cohort||x.cohort&&(!int(v.joinedAt,x.cohort.joinedFrom,x.cohort.joinedThrough)||v.joinedAt>v.revision)||v.edition!==x.edition||v.fact!==x.fact||v.academy!==p.employer||k!==key(v,v.actor)||yrs===null||yrs===undefined||yrs>BigInt(x.maximumAge)||!int(v.mastery,10,100)||!int(v.revision,1,s.revision)||!int(v.time,x.opensAt,x.closesAt)||v.time>s.time||typeof v.success!=='boolean'||v.score!==(v.success?v.mastery:0)||!s.actors[v.actor].knowledge.includes(x.fact))throw Error('invalid academic assessment record');
 }
}
export function assessmentView(s,a){
 const actor=s.actors[a],records=Object.values(s.academicAssessments??{}),mine=records.filter(v=>v.actor===a).map(v=>({...v}));
 // Reading the local bulletin is distinct from knowing the historical register.
 const local=Object.values(s.targets).filter(t=>t.location===actor.location&&t.profession?.assessment&&actor.knowledge.includes(t.profession.assessment.fact));
 const editions=new Map(local.map(t=>[boardKey(t.profession.assessment),t.profession]));
 const boards=[...editions].map(([k,p])=>{
  const {edition,track,skill}=p.assessment;
  const entries=records.filter(v=>boardKey(v)===k&&v.success&&(!track||actor.knowledge.includes(v.fact))).sort((a,b)=>b.score-a.score||a.revision-b.revision).map((v,i)=>({rank:i+1,actor:v.actor,name:s.actors[v.actor].living.name,academy:v.academy,score:v.score,revision:v.revision}));
  return {edition,...(track?{track,skill,profession:p.profession,...(p.assessment.cohort?{cohort:p.assessment.cohort.name}:{})}:{}),basis:track?'Successful assessed subject mastery; ties ordered by examination completion.':'Successful assessed research mastery; ties ordered by examination completion.',entries};
 });
 return {...(mine.length?{academicAssessments:mine}:{}),...(boards.length?{academicBoards:boards}:{})};
}

 // Independent students may choose disclosed subject exams without an
 // authored personal goal. Their real career, membership, payment and
 // action planner still decide feasibility, not their potential profile.
export function academicGoals(s,a){
 const actor=s.actors[a],p=actor?.agency?.personality;
 if(!p||p.ambition+p.diligence<80)return [];
 return Object.entries(s.targets).flatMap(([targetId,t])=>{
  const x=t.profession?.assessment,o=s.organisations?.[t.profession?.employer],m=o?.members[a];
  if(!x?.track||t.secret||actor.location!==t.location||!m||m.role!==o.entryRole||!t.profession.uses||prepareAssessment(s,a,t)?.reason)return [];
  if(actor.agency.goals.some(g=>!g.done&&g.targetId===targetId))return [];
  return [{id:targetId,source:'academic-assessment',targetId,intent:'qualify',motive:'growth',priority:48,repeat:false,done:false}];
 });
}
