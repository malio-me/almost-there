export function willingIllicitService(s,a,targetId,t){
 if(s.justiceActions?.[targetId]?.kind!=='offense'||!t.goods?.theft||s.actors[t.goods.theft.actor]!==a||!a.agency)return false;
 const p=a.agency.personality,law=s.justiceLaws?.[s.justiceActions[targetId].law];
 return p.ambition>=p.compassion+Math.floor(p.caution*(law&&a.knowledge.includes(law.fact)?1:0.5));
}
