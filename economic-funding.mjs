// Restricted funds are real transfers out of the existing spendable treasury.
// No conversion, automatic credit, or change to pre-existing campaigns.
const uint=n=>Number.isSafeInteger(n)&&n>=0;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
export function validateFunding(s){
 const funds=s.economy?.militaryFunds;
 if(funds!==undefined&&(!funds||typeof funds!=='object'||Array.isArray(funds)||Object.entries(funds).some(([org,n])=>!own(s.organisations,org)||!own(s.economy.balances,org)||!uint(n))))throw Error('invalid military funds');
}
export function militaryFunds(s,org){return s.economy.militaryFunds?.[org]??0;}
export function restrictedMilitary(s,org){return s.economy.currencyUnit==='copper'||own(s.economy.militaryFunds,org);}
export function canAllocate(s,org,amount,release=false){
 const b=s.economy.balances[org],f=militaryFunds(s,org),reserve=s.organisations[org]?.livelihood?.coinReserve??0;
 return uint(amount)&&amount>0&&(release?f>=amount&&uint(b+amount):b-reserve>=amount&&uint(f+amount));
}
export function allocateMilitary(s,org,amount,release=false){
 if(!canAllocate(s,org,amount,release))throw Error('invalid allocation');
 const d=release?-amount:amount;
 (s.economy.militaryFunds??={})[org]=militaryFunds(s,org)+d;s.economy.balances[org]-=d;
 return militaryFunds(s,org);
}
// Budget controls are local, reusable, and never replace authored targets.
export function ensureMilitaryControls(s,id,u){
 if(!restrictedMilitary(s,u.org))return;
 const location=u.home??u.location;
 for(const kind of ['allocate-military','release-military']){
  if(Object.values(s.targets).some(t=>t.location===location&&!t.secret&&t.organisation?.id===u.org&&t.organisation.kind===kind&&t.organisation.variable&&t.organisation.uses&&!t.organisation.office))continue;
  const base=id.slice(0,55)+'-'+kind;let key=base,i=0;
  while(own(s.targets,key))key=base+'-'+(++i);
  s.targets[key]={location,progress:0,organisation:{id:u.org,kind,seconds:3,cost:0,uses:Number.MAX_SAFE_INTEGER,variable:true}};
 }
}
export function militaryBudgetGoals(s,a){
 const actor=s.actors[a],agency=actor.agency,out=[];
 if(!agency?.militaryStrategy&&!agency?.politicalStrategy)return out;
 const role=org=>s.organisations[org]?.roles[s.organisations[org]?.members[a]?.role];
 for(const [targetId,t] of Object.entries(s.targets)){
  const p=t.organisation;if(p?.kind!=='allocate-military'||!p.variable||!p.uses||t.secret||t.location!==actor.location||!restrictedMilitary(s,p.id)||!role(p.id)?.permissions.includes('treasury'))continue;
  const knownOrg=actor.knowledge.some(k=>s.world?.facts[k]?.entityId===p.id);
  const orders=Object.values(s.targets).filter(x=>{
   const w=x.warfare,u=s.militaryUnits?.[w?.unit],campaign=s.militaryCampaigns?.[w?.campaign];
   return w?.kind==='muster'&&u?.org===p.id&&u.reserve>=w.count&&u.location===(u.home??u.location)&&x.location===actor.location&&x.context.uses&&!x.secret&&['planned','active'].includes(campaign?.status)&&x.context.requiresKnowledge.every(k=>actor.knowledge.includes(k))&&(agency.militaryStrategy?.campaigns.includes(w.campaign)||agency.politicalStrategy&&knownOrg);
  });
  const amount=Math.max(0,...orders.map(x=>x.warfare.coins-militaryFunds(s,p.id)).filter(n=>canAllocate(s,p.id,n)));
  if(canAllocate(s,p.id,amount))out.push({id:targetId,source:'military',targetId,intent:p.kind,inputs:{amount},motive:'duty',priority:45,repeat:true,done:false});
 }
 return out;
}
export function initialiseMilitaryFunds(s){
 if(s.economy.currencyUnit!=='copper')return;
 const sums={};for(const t of Object.values(s.targets)){const p=t.warfare,u=s.militaryUnits?.[p?.unit];if(p?.kind==='muster'&&u&&t.context.uses)sums[u.org]=(sums[u.org]??0)+p.coins;}
 for(const [org,n] of Object.entries(sums))if(!own(s.economy.militaryFunds,org)){
  const amount=Math.max(0,Math.min(n,s.economy.balances[org]-(s.organisations[org].livelihood?.coinReserve??0)));
  if(amount>0)allocateMilitary(s,org,amount);
 }
}
export function releaseExpiredProjects(s){
 for(const c of Object.values(s.politics?.contracts??{}))if(c.escrow>0&&!c.finish&&s.time>=c.closesAt){
  const b=s.economy.balances;if(uint(b[c.issuer]+c.escrow)){b[c.issuer]+=c.escrow;c.escrow=0;}
 }
}
