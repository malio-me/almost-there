const own=(o,k)=>!!o&&Object.hasOwn(o,k);
// Disclosed contextual opinion, not a universal actor score.
export const attitudes={esteemed:20,trusted:12,neutral:0,disputed:0,distrusted:-20,feared:-12};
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
