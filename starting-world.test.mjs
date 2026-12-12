import {test} from 'node:test';
import {scopeLeaves} from './world-scope.mjs';
import assert from 'node:assert/strict';
import {createStartingWorld,prepareStartingWorld,fillStartingWorld,finishStartingWorld} from './starting-world.mjs';
import {establishedOpeningOptions} from './starting-character.mjs';
import {regions,guilds,YEAR,mortalCommunities} from './starting-world-data.mjs';
import {resolve,validate,view,nextNpcTurn,worldView,inspectCivicOrders,inspectOrganisationAction} from './engine.mjs';
// Build each canonical configuration once per test file. The cache is
// test-only and never handed to an action or an assertion that mutates it.
// Tests of fresh creation/determinism deliberately call buildOpening again.
const buildOpening=(region='valedorn',detailedWildlife=false)=>createStartingWorld({campaignId:'foundation-test',playerName:'Mira',region,detailedWildlife});
const openingFixtures=new Map(),openingFailures=new Map();
function start(region='valedorn',detailedWildlife=false){
 const key=JSON.stringify([region,detailedWildlife]);
 // A deterministic failed fixture must still fail every dependent test,
 // but must not regenerate the same broken world dozens of times.
 if(openingFailures.has(key))throw openingFailures.get(key);
 if(!openingFixtures.has(key)){
  try{openingFixtures.set(key,buildOpening(region,detailedWildlife));}
  catch(error){openingFailures.set(key,error);throw error;}
 }
 return structuredClone(openingFixtures.get(key));
}
const req=(s,intent,targetId)=>({requestId:'test-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
test('fresh canonical foundation instantiates five kingdoms, fifteen dynasties, five academies and eight guilds as actual shared engine entities',()=>{
 const s=start();validate(s);assert.equal(s.embodiedAscension,true);assert.equal(s.actors.a.living.health.stamina,undefined);assert.equal(Object.keys(s.actors).length,161+mortalCommunities.length);assert.equal(Object.keys(s.families).length,15);assert.equal(Object.keys(s.organisations).length,61);
 assert.equal(Object.keys(s.lifecycles).length,159+mortalCommunities.length);assert.equal(Object.keys(s.backgrounds).length,134+mortalCommunities.length);
 for(const r of regions){assert.equal(s.organisations[r.id].members[r.id+'-ruler'].role,'leader');assert.equal(s.kinship[r.id+'-heir'].parents[0],r.id+'-ruler');assert.equal(s.organisations[r.id+'-academy'].members[r.id+'-student-1'].role,'member');assert.equal(s.actors[r.id+'-professor'].career.scholarship.skills.includes('instruction'),true);}
 for(const [slug] of guilds)assert.ok(s.organisations['guild-'+slug]);
 assert.equal(view(s,'a','player').publishedRegisters,undefined);assert.equal(worldView(s,'player','a').actors,undefined);
 assert.deepEqual(buildOpening(),s);const other=start('asteria');assert.equal(other.actors.a.location,'asteria-capital');assert.notEqual(other.actors,s.actors);
 // Prove nested mutable state is not shared between otherwise identical tests.
 const copy=start(),openingMana=s.actors.a.mana;copy.actors.a.mana=openingMana+1;copy.actors.a.knowledge.push('fixture-only');copy.time++;
 assert.equal(s.actors.a.mana,openingMana);assert.deepEqual(start(),s);assert.notEqual(copy.actors.a.knowledge,s.actors.a.knowledge);
 assert.ok(s.time>0&&s.time<60);assert.equal(s.targets.stone,undefined);
});
test('a new campaign can travel through real routes, enrol locally, and learn a published historical register without exposing hidden profiles',()=>{
 let s=start();const opening=s.time;let q=req(s,'move','road-valedorn-asteria'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;assert.equal(s.time,opening+172800);assert.equal(s.actors.a.location,'asteria-capital');
 for(let i=0;i<12;i++){r=resolve(s,req(s,'apprentice','asteria-public-preparation'),'player');assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;}r=resolve(s,req(s,'move','road-asteria-academy'),'player');assert.equal(r.result.status,'committed');s=r.state;r=resolve(s,req(s,'join','join-asteria-academy'),'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 assert.equal(s.organisations['asteria-academy'].members.a.role,'member');assert.equal(view(s,'a','player').publishedRegisters,undefined);
 const learn={requestId:'learn-register',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-foundation-youth-register']}};
 r=resolve(s,learn,'gm');assert.equal(r.result.status,'committed');s=r.state;const v=view(s,'a','player').publishedRegisters;assert.equal(v.length,1);assert.equal(v[0].entries.length,10);assert.equal(v[0].entries[0].name,'Neris Quill');assert.equal(v[0].entries[0].rank,1);assert.ok(v[0].entries.every(e=>e.eligible&&!Object.hasOwn(e,'profile')));
 const older=structuredClone(s);clock(older,older.time+3*YEAR);assert.ok(view(older,'a','player').publishedRegisters[0].entries.every(e=>!e.eligible));validate(s);
 assert.deepEqual(resolve(s,learn,'gm').result,r.result);
});
test('world inhabitants execute independent paid duties using their existing roles and professional accounts',()=>{
 let s=start();s.time=3600;const scheduled=nextNpcTurn(s,'world');assert.ok(scheduled);const tick=resolve(s,scheduled,'world');assert.equal(tick.result.status,'committed',JSON.stringify(tick.result));assert.ok(tick.result.npcAction);validate(tick.state);assert.deepEqual(resolve(tick.state,scheduled,'world').result,tick.result);const actorId='valedorn-ruler',q={...req(s,'npc-turn',actorId),actorId};const before=s.actors[actorId].mana,r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);assert.equal(r.result.npcAction.intent,'work');assert.equal(r.state.actors[actorId].mana,before-1);assert.equal(r.result.occupation.coinDelta,1);validate(r.state);assert.deepEqual(resolve(r.state,q,'world').result,r.result);
});

import {houseHeritages} from './starting-world-heritage.mjs';
test('founding hereditary houses use native transmission and correlated potential without granting expressed powers or automatic advancement',()=>{
 const s=start();validate(s);
 for(const [slug,h] of Object.entries(houseHeritages)){
  const head=s.actors[slug+'-head'],heir=s.actors[slug+'-heir'],d=s.inheritanceCatalog[h.trait];
  assert.equal(head.living.development.constitutions[0].expression,'dormant');assert.equal(s.families['house-'+slug].law[0].constitution,h.trait);
  const inherited=heir.living.development.constitutions.find(x=>x.id===h.trait);
  if(h.chance===10000)assert.ok(inherited);if(inherited){assert.equal(inherited.lineage,d.lineage);assert.equal(inherited.expression,'dormant');}
  assert.equal(heir.living.development.potential.find(x=>x.disciplines.includes(h.system)).profile,h.child);
  const native=h.system==='soul'?s.souls[slug+'-heir']:s[h.system][slug+'-heir'];
  if(h.system==='arcane')assert.equal(native.circle,-1);else if(h.system==='runic')assert.equal(native.order,0);else{assert.equal(native.proofs.length,0);assert.equal(native[h.system==='soul'?'su':'vital'],0);}
  assert.ok(!view(s,'a','player').knowledge.includes('fact-'+slug+'-ancestral-archive'));
  assert.equal(view(s,slug+'-heir','world').inheritances,undefined);
 }
 assert.deepEqual(buildOpening(),s);
});
test('a native hereditary awakening follows a paid resolved action and remains private to its actual owner',()=>{
 let s=start();s.time=3600;const actorId='ardent-heir',item=houseHeritages.ardent.trait;
 const q={...req(s,'npc-turn',actorId),actorId};
 const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 assert.equal(r.state.actors[actorId].living.development.constitutions.find(c=>c.id===item).expression,'expressed');
 assert.equal(view(r.state,actorId,'world').inheritances[0].id,item);
 assert.equal(view(r.state,'a','player').inheritances,undefined);
 assert.deepEqual(resolve(r.state,q,'world').result,r.result);
 assert.equal(r.state.runic[actorId].order,0);assert.equal(r.result.npcAction.targetId,'ardent-awaken');
 const no=resolve(r.state,{...req(r.state,'cultivate-runic','ardent-awaken'),actorId},'world');assert.equal(no.result.status,'rejected');
});

import {EXAM_EDITION,EXAM_FACT} from './starting-world-academics.mjs';
test('expanded academy has individual faculty and students; academic talent affects actual apprenticeship mastery',()=>{
 let s=start('asteria');assert.equal(s.actors['asteria-student-3'].living.name,'Tessa Vale');assert.equal(s.organisations['asteria-academy'].members['asteria-faculty-2'].role,'assistant');
 const actorId='asteria-student-3';assert.equal(s.actors[actorId].living.development.potential.find(g=>g.disciplines.includes('academic')).profile,'SS');assert.equal(s.targets['asteria-research-apprentice'].profession.development.challenge,40);s.time=3600;s.actors[actorId].agency.goals=[{id:'test-apprentice',intent:'apprentice',targetId:'asteria-research-apprentice',motive:'growth',priority:100,repeat:false,done:false}];const q={...req(s,'npc-turn',actorId),actorId};
 const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);assert.equal(r.state.actors[actorId].career.scholarship.mastery.research,40);assert.equal(r.result.occupation.coinDelta,-1);
 assert.deepEqual(resolve(r.state,q,'world').result,r.result);
});
test('real examinations require local enrolment, age, knowledge, mastery and time; marks persist and are only locally published',()=>{
 let s=start('asteria'),actorId='asteria-student-3';
 const goal=(intent,targetId)=>({id:'test-academic-goal',intent,targetId,motive:'growth',priority:100,repeat:false,done:false});
 const turn=state=>resolve(state,{...req(state,'npc-turn',actorId),actorId},'world');
 s.time=3600;s.actors[actorId].agency.goals=[goal('qualify','asteria-research-exam')];assert.equal(turn(s).result.reason,'no-feasible-goal');
 s.actors[actorId].agency.goals=[goal('apprentice','asteria-research-apprentice')];const learned=turn(s);assert.equal(learned.result.success,true);s=learned.state;clock(s,86400);s.actors[actorId].agency.goals=[goal('qualify','asteria-research-exam')];
 const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);s=r.state;
 assert.equal(r.result.occupation.assessment.score,40);assert.equal(r.result.occupation.assessment.edition,EXAM_EDITION);assert.equal(r.result.occupation.qualification,'concord-742-research');
 const repeat=structuredClone(s);repeat.time+=3600;repeat.actors[actorId].agency.goals=[goal('qualify','asteria-research-exam')];assert.equal(turn(repeat).result.reason,'no-feasible-goal');assert.deepEqual(resolve(s,q,'world').result,r.result);
 assert.equal(view(s,actorId,'world').academicBoards[0].entries[0].name,'Tessa Vale');assert.equal(view(s,'a','player').academicBoards,undefined);
 assert.equal(view(s,'asteria-student-1','world').academicBoards[0].entries[0].score,40);
 const other=structuredClone(s);other.actors[actorId].location='valedorn-academy';assert.equal(view(other,actorId,'world').academicAssessments[0].score,40);
 const bad=structuredClone(s);Object.values(bad.academicAssessments)[0].score=99;assert.throws(()=>validate(bad),/invalid academic assessment record/);
});

import {academyPaths} from './starting-world-academy-paths.mjs';
test('academy candidates pursue distinct native cultivation goals alongside optional research, without free proof or rank',()=>{
 let s=start('asteria');validate(s);
 for(const [id,path] of Object.entries(academyPaths)){
  const aa=id+'-student-'+(path.arcane[0]+1),ra=id+'-student-'+(path.runic[0]+1);
  assert.equal(s.arcane[aa].circle,-1);assert.equal(s.runic[ra].order,0);
  assert.equal(s.actors[aa].living.development.potential.find(x=>x.disciplines.includes('arcane')).profile,path.arcane[1]);
  assert.ok(s.actors[aa].agency.goals.some(x=>x.intent==='cultivate-arcane'));
  assert.ok(s.actors[ra].agency.goals.some(x=>x.intent==='cultivate-runic'));
 }
 s.time=3600;const actorId='asteria-student-3',q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'asteria-arcane-ignite');assert.equal(r.state.arcane[actorId].circle,0);assert.equal(r.state.arcane[actorId].spells['academy-flame-lance'],undefined);validate(r.state);assert.deepEqual(resolve(r.state,q,'world').result,r.result);
});

import {academyRegister} from './academy-admission.mjs';
test('academy accreditation compares institutional offerings independently of hidden student potential; exceptional talent can attend a lower-ranked academy',()=>{
 const s=start('lythria'),rows=academyRegister(s);assert.equal(rows.length,5);assert.equal(rows[0].id,'asteria-academy');assert.equal(rows[4].id,'lythria-academy');
 assert.equal(s.actors['lythria-student-4'].living.development.potential.find(p=>p.disciplines.includes('arcane')).profile,'SS');
 assert.equal(s.organisations['lythria-academy'].members['lythria-student-4'].role,'member');
 assert.ok(rows[0].score>rows[4].score);assert.equal(view(s,'a','player').publishedRegisters,undefined);
 const changed=structuredClone(s);changed.actors['lythria-student-4'].living.development.potential.find(p=>p.disciplines.includes('academic')).profile='F';assert.deepEqual(academyRegister(changed),rows);
});
test('elite admission requires earned capability, tuition and a free place; entry-level academy accepts unproven applicants',()=>{
 let s=start('asteria');
 const action=(state,intent,target)=>resolve(state,req(state,intent,target),'player');
 let r=action(s,'move','road-asteria-academy');s=r.state;
 assert.equal(action(s,'join','join-asteria-academy').result.reason,'academy-admission-capability');
 const talented=structuredClone(s);talented.actors.a.living.development={ancestry:{lineages:[]},constitutions:[],potential:[{group:'academic',disciplines:['academic'],profile:'SS'}]};assert.equal(action(talented,'join','join-asteria-academy').result.reason,'academy-admission-capability');
 s=action(s,'move','road-asteria-academy-return').state;
 for(let i=0;i<12;i++){r=action(s,'apprentice','asteria-public-preparation');assert.equal(r.result.success,true);s=r.state;}
 s=action(s,'move','road-asteria-academy').state;
 const full=structuredClone(s);full.organisations['asteria-academy'].academy.capacity=6;assert.equal(action(full,'join','join-asteria-academy').result.reason,'academy-full');
 const poor=structuredClone(s);poor.economy.balances.a=7;assert.equal(action(poor,'join','join-asteria-academy').result.reason,'funds');
 const before=s.economy.balances['asteria-academy'],q=req(s,'join','join-asteria-academy');r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));validate(r.state);assert.equal(r.result.institution.admission.path,'professional');assert.equal(r.state.economy.balances.a,4);assert.equal(r.state.economy.balances['asteria-academy'],before+8);assert.deepEqual(resolve(r.state,q,'player').result,r.result);
 const other=start('lythria');const arrived=action(other,'move','road-lythria-academy').state;const joined=action(arrived,'join','join-lythria-academy');assert.equal(joined.result.status,'committed');assert.equal(joined.result.institution.admission.path,'open');assert.equal(joined.state.economy.balances.a,11);
});

import {prepareAcademyAdmission} from './academy-admission.mjs';
test('elite native entry requires both independently studied glyphs; a lower-ranked academy can develop qualifying specialists',()=>{
 let s=start('lythria'),actorId='lythria-student-2';
 const goal=targetId=>({id:'test-glyph',intent:'cultivate-runic',targetId,motive:'growth',priority:100,repeat:false,done:false});
 const study=targetId=>{s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);s.actors[actorId].agency.goals=[goal(targetId)];const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);};
 const law=s.runicLaws['foundation-runic'];
 const learnGlyph=(glyph,target)=>{
  const required=law.glyphs[glyph].study;
  // A committed turn can choose a different goal. Check the actual proof
  // progress rather than looping forever on unrelated successful actions.
  for(let i=0;i<required&&(s.runic[actorId].study[glyph]??0)<required;i++){
   const before=s.runic[actorId].study[glyph]??0;study(target);
   assert.ok((s.runic[actorId].study[glyph]??0)>before,'glyph study made no progress: '+glyph);
  }
  assert.ok((s.runic[actorId].study[glyph]??0)>=required,'glyph study incomplete: '+glyph);
 };
 learnGlyph('structure-bind','lythria-runic-study');
 // Model the candidate leaving before applying elsewhere, via the existing
 // independent membership action rather than a direct membership mutation.
 s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);s.actors[actorId].agency.goals=[{id:'test-depart',intent:'leave',targetId:'leave-lythria-academy',motive:'growth',priority:100,repeat:false,done:false}];
 const departed=resolve(s,{...req(s,'npc-turn',actorId),actorId},'world');assert.equal(departed.result.success,true,JSON.stringify(departed.result));validate(departed.state);
 assert.equal(prepareAcademyAdmission(departed.state,actorId,'asteria-academy').reason,'academy-admission-capability');
 assert.equal(prepareAcademyAdmission(departed.state,actorId,'dravaryn-academy').path,'runic');
 learnGlyph('light-illuminate','lythria-runic-light');
 s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);s.actors[actorId].agency.goals=[{id:'test-depart',intent:'leave',targetId:'leave-lythria-academy',motive:'growth',priority:100,repeat:false,done:false}];
 const final=resolve(s,{...req(s,'npc-turn',actorId),actorId},'world');assert.equal(final.result.success,true);validate(final.state);assert.equal(prepareAcademyAdmission(final.state,actorId,'asteria-academy').path,'runic');
});

import {ARENA_FACT} from './starting-world-arenas.mjs';
// These focused tests isolate a chosen arena/credential/contract from other
// autonomous opportunities. Dedicated circle tests exercise recruitment.
const isolateRecruitment=(s,actor)=>{const a=s.actors[actor];a.knowledge=a.knowledge.filter(k=>k!==CIRCLE_CONTEST_FACT);a.agency.shareable=a.agency.shareable.filter(k=>k!==CIRCLE_CONTEST_FACT);};
test('supervised academy bouts need independent entry by both students, then use real combat damage and journal each exchange once',()=>{
 let s=start('valedorn');const id='valedorn-opening-bout',m=s.arenaMatches[id],[a,b]=m.participants;
 function turn(actor,kind){s.time=Math.max(3600,s.time,s.actors[actor].agency.routine.nextAt);isolateRecruitment(s,actor);s.actors[actor].agency.goals=[{id:'test-arena',intent:'attempt',targetId:m.actions[actor][kind],motive:'growth',priority:100,repeat:false,done:false}];const q={...req(s,'npc-turn',actor),actorId:actor};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;}
 assert.equal(turn(a,'strike').reason,'no-feasible-goal');
 assert.equal(turn(a,'accept').arena.status,'offered');assert.equal(turn(a,'strike').reason,'no-feasible-goal');
 assert.equal(turn(b,'accept').arena.status,'ready');
 const hp=s.actors[b].living.health.hp,mana=s.actors[a].mana,hit=turn(a,'strike');
 assert.equal(hit.status,'committed');assert.equal(hit.arena.damage,hit.combat.damage);assert.equal(s.actors[b].living.health.hp,hp-hit.combat.damage);assert.equal(s.actors[a].mana,mana-1);
 assert.equal(turn(a,'strike').reason,'no-feasible-goal');const second=turn(b,'strike');assert.equal(second.arena.status,'complete');assert.equal(second.arena.winner,hit.combat.damage===second.combat.damage?'draw':hit.combat.damage>second.combat.damage?a:b);
 for(const actor of [a,b])assert.equal(s.organisations[m.academy].members[actor].standing,second.arena.winner==='draw'?2:second.arena.winner===actor?5:1);
 const board=view(s,a,'world').arenaRanking;assert.equal(board.length,2);assert.equal(board.reduce((sum,r)=>sum+r.damage,0),hit.combat.damage+second.combat.damage);assert.equal(board.reduce((sum,r)=>sum+r.points,0),second.arena.winner==='draw'?2:3);assert.equal(view(s,'a','player').arenaRanking,undefined);
 const bad=structuredClone(s);bad.arenaMatches[id].exchanges[a].damage=9;assert.throws(()=>validate(bad),/invalid arena match/);
});
test('academy bout cancellation and absent faculty prevent combat, while an autonomous participant may withdraw',()=>{
 let s=start('lythria'),m=s.arenaMatches['lythria-opening-bout'],[a,b]=m.participants;s.time=3600;
 const turn=(actor,kind)=>{s.time=Math.max(s.time,s.actors[actor].agency.routine.nextAt);isolateRecruitment(s,actor);s.actors[actor].agency.goals=[{id:'test-arena',intent:'attempt',targetId:m.actions[actor][kind],motive:'growth',priority:100,repeat:false,done:false}];const r=resolve(s,{...req(s,'npc-turn',actor),actorId:actor},'world');s=r.state;validate(s);return r.result;};
 s.actors[m.supervisor].location='lythria-capital';assert.equal(turn(a,'accept').reason,'no-feasible-goal');s.actors[m.supervisor].location=m.academy;
 assert.equal(turn(a,'accept').arena.status,'offered');assert.equal(turn(b,'accept').arena.status,'ready');
 s.actors[b].living.health.hp=12;assert.equal(turn(a,'strike').reason,'no-feasible-goal');
 assert.equal(turn(b,'withdraw').arena.status,'cancelled');assert.equal(turn(a,'strike').reason,'no-feasible-goal');assert.deepEqual(view(s,a,'world').arenaRanking,[]);
});

test('institutional honours training requires earned standing without inventing a cultivation rank',()=>{
 let s=start('lythria');const actorId='lythria-student-4',academy='lythria-academy';s.time=3600;
 const turn=targetId=>{s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);isolateRecruitment(s,actorId);s.actors[actorId].agency.goals=[{id:'honours-test',intent:'cultivate-arcane',targetId,motive:'growth',priority:100,repeat:false,done:false}];const r=resolve(s,{...req(s,'npc-turn',actorId),actorId},'world');s=r.state;validate(s);return r.result;};
 assert.equal(turn('lythria-arcane-ignite').success,true);
 assert.equal(turn('lythria-honours-arcane').reason,'no-feasible-goal');
 for(let i=0;i<4;i++){s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);isolateRecruitment(s,actorId);s.actors[actorId].agency.goals=[{id:'honours-service',intent:'work',targetId:'lythria-study-duty',motive:'duty',priority:100,repeat:false,done:false}];const r=resolve(s,{...req(s,'npc-turn',actorId),actorId},'world');assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);}
 assert.equal(s.organisations[academy].members[actorId].standing,5);
 const learned=turn('lythria-honours-arcane');assert.equal(learned.success,true,JSON.stringify(learned));assert.equal(learned.npcAction.targetId,'lythria-honours-arcane');assert.equal(s.arcane[actorId].circle,0);
});

import {prepareSponsorship} from './academy-sponsorship.mjs';
function assertBlockedSponsorship(s,actor,targetId,reason){
 const probe=structuredClone(s);
 probe.time=Math.max(3600,probe.time,probe.actors[actor].agency.routine.nextAt);
 isolateRecruitment(probe,actor);
 probe.actors[actor].agency.goals=[{id:'test-blocked-sponsor',intent:'attempt',targetId,motive:'growth',priority:100,repeat:false,done:false}];
 assert.equal(prepareSponsorship(probe,{actorId:actor,targetId},probe.targets[targetId].context.seconds).reason,reason);
 const q={...req(probe,'npc-turn',actor),actorId:actor},r=resolve(probe,q,'world');
 if(r.result.status==='committed'){
  assert.notEqual(r.result.npcAction?.targetId,targetId);
  assert.equal(r.result.sponsorship,undefined);
  assert.deepEqual(r.state.academySponsorships,probe.academySponsorships);
  validate(r.state);assert.deepEqual(resolve(r.state,q,'world').result,r.result);
 }else assert.equal(r.result.reason,'no-feasible-goal');
}
test('academy and noble sponsors issue independent competing offers, pay only on acceptance and honour a real earned milestone',()=>{
 let s=start('valedorn');const house='valedorn-grant-house',school='valedorn-grant-independent',h=s.academySponsorships[house],c=s.academySponsorships[school],student=h.student;
 const turn=(actor,targetId,intent='attempt')=>{s.time=Math.max(3600,s.time,s.actors[actor].agency.routine.nextAt);isolateRecruitment(s,actor);s.actors[actor].agency.goals=[{id:'test-sponsor',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const q={...req(s,'npc-turn',actor),actorId:actor},r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;};
 assert.equal(view(s,student,'world').sponsorships,undefined);
 assertBlockedSponsorship(s,student,h.actions.accept,'sponsorship-ineligible');
 for(let i=0;i<2;i++)assert.equal(turn(student,'valedorn-study-duty','work').success,true);
 // Sponsor must actually travel to the academy, then independently offer.
 for(let i=0;i<3&&!s.academySponsorships[house].receipts.issue;i++){const r=turn(h.issuer,h.actions.issue);assert.equal(r.status,'committed',JSON.stringify(r));}
 assert.ok(s.academySponsorships[house].receipts.issue);assert.equal(s.actors[h.issuer].location,h.academy);
 assert.equal(turn(c.issuer,c.actions.issue).sponsorship.kind,'issue');
 const before=s.economy.balances[student],treasury=s.economy.balances[h.sponsor];
 assert.equal(view(s,student,'world').sponsorships.length,2);
 const accepted=turn(student,h.actions.accept);assert.equal(accepted.sponsorship.amount,12);assert.equal(s.economy.balances[student],before+12);assert.equal(s.economy.balances[h.sponsor],treasury-12);
 assert.equal(s.organisations[h.sponsor].members[student],undefined);
 assert.equal(prepareSponsorship(s,{actorId:student,targetId:c.actions.accept},60).reason,'sponsorship-ineligible');assert.equal(turn(student,c.actions.decline).sponsorship.status,'declined');
 assertBlockedSponsorship(s,student,h.actions.claim,'sponsorship-milestone');
 for(let i=0;i<5;i++)assert.equal(turn(student,'valedorn-study-duty','work').success,true);
 const payout=turn(student,h.actions.claim);assert.equal(payout.sponsorship.amount,18);assert.equal(payout.sponsorship.status,'fulfilled');assert.equal(s.economy.balances[h.sponsor],treasury-30);
 assertBlockedSponsorship(s,student,h.actions.claim,'sponsorship-unavailable');assert.equal(view(s,'a','player').sponsorships,undefined);
 const bad=structuredClone(s);bad.academySponsorships[house].receipts.claim='invented';assert.throws(()=>validate(bad),/invalid academy sponsorship/);
});
test('withdrawal does not fabricate allegiance or reclaim funds; unfunded offers cannot transfer coins',()=>{
 let s=start('lythria'),x=s.academySponsorships['lythria-grant-independent'],student=x.student;
 const turn=(actor,targetId,intent='attempt')=>{s.time=Math.max(3600,s.time,s.actors[actor].agency.routine.nextAt);isolateRecruitment(s,actor);s.actors[actor].agency.goals=[{id:'test-grant',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const r=resolve(s,{...req(s,'npc-turn',actor),actorId:actor},'world');s=r.state;validate(s);return r.result;};
 assert.equal(turn(student,'lythria-study-duty','work').success,true);assert.equal(turn(x.issuer,x.actions.issue).sponsorship.kind,'issue');
 const cash=s.economy.balances[x.sponsor];s.economy.balances[x.sponsor]=0;assertBlockedSponsorship(s,student,x.actions.accept,'funds');s.economy.balances[x.sponsor]=cash;
 assert.equal(turn(student,x.actions.accept).sponsorship.amount,7);const before=structuredClone(s.economy.balances);assert.equal(turn(student,x.actions.withdraw).sponsorship.status,'withdrawn');assert.deepEqual(s.economy.balances,before);
 assertBlockedSponsorship(s,student,x.actions.claim,'sponsorship-unavailable');assert.equal(s.organisations[x.academy].members[student].role,'member');
});

import {prepareSponsoredTraining} from './academy-sponsorship.mjs';
test('student circles have real competing membership, voluntary entry, collective projects and independent academy membership',()=>{
 let s=start('lythria'),academy='lythria-academy',free='lythria-circle-free',patron='lythria-circle-patron';
 const action=(intent,target)=>{const q=req(s,intent,target),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 assert.equal(action('move','road-lythria-academy').status,'committed');assert.equal(action('join','join-'+academy).status,'committed');
 assert.equal(action('join','join-'+free).reason,'circle-eligibility');
 const learn={requestId:'circle-info',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-'+free,'fact-'+patron]}};
 s=resolve(s,learn,'gm').state;validate(s);
 assert.equal(action('join','join-'+patron).reason,'circle-eligibility');assert.equal(action('join','join-'+free).status,'committed');
 assert.equal(view(s,'a','player').studentCircles.find(v=>v.id===free).role,'member');
 assert.equal(action('leave','leave-'+academy).reason,'circle-membership-active');assert.equal(action('leave','leave-'+free).status,'committed');assert.equal(action('leave','leave-'+academy).status,'committed');
 const leader=free+'-leader';s.time=Math.max(s.time,s.actors[leader].agency.routine.nextAt);
 const before=s.economy.balances[free],q={...req(s,'npc-turn',leader),actorId:leader},r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);assert.equal(r.state.organisations[free].objectives.project.progress,1);assert.equal(r.state.economy.balances[free],before-1);
});
test('sponsored native training requires the right signed contract and remains independent of circle membership',()=>{
 let s=start('valedorn'),x=s.academySponsorships['valedorn-grant-house'],a=x.student,t=s.targets['valedorn-patron-training'];
 assert.equal(prepareSponsoredTraining(s,a,t,300).reason,'sponsorship-access');
 const turn=(actor,targetId,intent='attempt')=>{s.time=Math.max(3600,s.time,s.actors[actor].agency.routine.nextAt);s.actors[actor].agency.goals=[{id:'test-access',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const r=resolve(s,{...req(s,'npc-turn',actor),actorId:actor},'world');s=r.state;validate(s);return r.result;};
 for(let i=0;i<2;i++)assert.equal(turn(a,'valedorn-study-duty','work').success,true);
 for(let i=0;i<3&&!s.academySponsorships['valedorn-grant-house'].receipts.issue;i++)assert.equal(turn(x.issuer,x.actions.issue).status,'committed');
 assert.equal(turn(a,x.actions.accept).sponsorship.status,'active');
 assert.equal(prepareSponsoredTraining(s,a,t,300),null);assert.equal(s.organisations['valedorn-circle-patron'].members[a],undefined);
 assert.equal(turn(a,x.actions.withdraw).sponsorship.status,'withdrawn');assert.equal(prepareSponsoredTraining(s,a,t,300).reason,'sponsorship-access');
});

import {CIRCLE_CONTEST_FACT} from './starting-world-circle-contests.mjs';
test('student circle race records the first actual completed project and pays a single institutional prize',()=>{
 let s=start('lythria'),key='lythria-circle-race',winner='lythria-circle-free',loser='lythria-circle-patron',a=winner+'-leader',b=loser+'-leader',school='lythria-academy';
 function turn(actor,intent,targetId){s.time=Math.max(3600,s.time,s.actors[actor].agency.routine.nextAt);s.actors[actor].agency.goals=[{id:'race-test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const q={...req(s,'npc-turn',actor),actorId:actor},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true);s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);return r.result;}
 assert.equal(view(s,a,'world').circleContests[0].status,'scheduled');
 assert.equal(view(s,'a','player').circleContests,undefined);
 for(let i=0;i<11;i++){const r=turn(a,'work',winner+'-project');assert.equal(r.circleContest,undefined);}
 turn(b,'work',loser+'-project');const finish=turn(a,'work',winner+'-project');assert.equal(finish.circleContest.circle,winner);assert.equal(s.circleContests[key].finish.circle,winner);
 const before=s.economy.balances[winner],budget=s.economy.balances[school],paid=turn(a,'attempt',winner+'-award');assert.equal(paid.circleContest.amount,25);assert.equal(s.economy.balances[winner],before+25);assert.equal(s.economy.balances[school],budget-25);assert.equal(view(s,a,'world').circleContests[0].status,'awarded');assert.equal(view(s,a,'world').circleBoards[0].entries[0].circle,winner);
 for(let i=0;i<11;i++)assert.equal(turn(b,'work',loser+'-project').circleContest,undefined);
 assert.equal(s.circleContests[key].finish.circle,winner);
 const bad=structuredClone(s);bad.circleContests[key].finish.circle=loser;assert.throws(()=>validate(bad),/invalid circle contest/);
});

test('students can independently choose a circle and contribute to its collective goal; sponsorship is not required',()=>{
 let s=start('lythria'),actorId='lythria-student-4',circle='lythria-circle-free';s.time=3600;
 // Isolate the recruitment opportunity from this individual's other authored
 // training goals. The recruitment choice itself is made by the NPC planner.
 s.actors[actorId].agency.goals=[];
 const turn=()=>{s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return r.result;};
 const joined=turn();assert.equal(joined.npcAction.targetId,'join-'+circle);assert.equal(s.organisations[circle].members[actorId].role,'member');assert.equal(s.organisations['lythria-circle-patron'].members[actorId],undefined);
 const work=turn();assert.equal(work.npcAction.targetId,circle+'-project');assert.equal(s.organisations[circle].objectives.project.progress,1);
});

import {regionalPowers} from './starting-world-powers.mjs';
test('regional powers have distinct institutional membership, finite treasuries, local charters and private personal records',()=>{
 const s=start();for(const [slug,region,kind,,,,profession,skill,,,,,partner] of regionalPowers){
  const id='power-'+slug,o=s.organisations[id];assert.equal(s.world.entities[id].kind,kind);assert.ok(s.world.entities[id].links.some(l=>l.id===partner));
  assert.equal(o.members[id+'-leader'].role,'leader');assert.equal(o.members[id+'-worker'].role,'member');assert.equal(s.economy.balances[id],500);
  assert.equal(s.actors[id+'-worker'].location,region+'-capital');assert.ok(s.actors[id+'-worker'].career[profession].skills.includes(skill));
  assert.equal(o.objectives.charter.progress,0);assert.equal(s.targets[id+'-assignment'].profession.requiresQualifications[0],profession+'-competency');
  assert.ok(!s.actors.a.knowledge.includes('fact-'+id));
 }validate(s);
});
test('regional charter assignments require membership and earned professional capability; wages and contributions settle once',()=>{
 let s=start(),id='power-bridgewardens',profession='field-service';
 const act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 assert.equal(act('work',id+'-assignment').status,'rejected');
 assert.equal(act('join','join-'+id).status,'committed');assert.equal(act('work',id+'-assignment').status,'rejected');
 for(let i=0;i<4;i++)assert.equal(act('apprentice',id+'-training').success,true);
 assert.equal(act('qualify',id+'-exam').success,true);
 const before=s.economy.balances[id],personal=s.economy.balances.a;
 let done=false;for(let i=0;i<6&&!done;i++)done=act('work',id+'-assignment').success;
 assert.equal(done,true);assert.equal(s.economy.balances[id],before-3);assert.equal(s.economy.balances.a,personal+3);assert.equal(s.organisations[id].objectives.charter.progress,1);
 assert.equal(act('leave','leave-'+id).status,'committed');assert.equal(act('work',id+'-assignment').status,'rejected');
});
test('regional members independently train, qualify and contribute using existing NPC decisions',()=>{
 let s=start(),id='power-winterwatch',actorId=id+'-worker';const before=s.economy.balances[id];
 const actions=[];
 for(let i=0;i<12&&s.organisations[id].objectives.charter.progress===0;i++){
  s.time=Math.max(3600,s.time,s.actors[actorId].agency.routine.nextAt);const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');
  assert.equal(r.result.status,'committed',JSON.stringify(r.result));actions.push(r.result.npcAction.targetId);s=r.state;validate(s);
 }
 assert.ok(actions.includes(id+'-exam'));assert.ok(actions.includes(id+'-assignment'));assert.equal(s.organisations[id].objectives.charter.progress,1);assert.equal(s.economy.balances[id],before-3);
});

import {marketRoutes} from './starting-world-markets.mjs';
test('regional exchanges hold actual finite goods and distinct accounts; ordinary trade does not create inventory or money',()=>{
 let s=start(),x=marketRoutes[0],source='market-'+x.from,receiver='market-'+x.to;
 const total=state=>Object.values(state.economy.balances).reduce((a,b)=>a+b,0);
 const before=total(s),act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);};
 assert.equal(s.goods.stocks[source][x.item],24);assert.equal(s.goods.stocks[receiver][x.item],undefined);
 act('buy',x.id+'-buy');assert.equal(s.goods.stocks[source][x.item],22);assert.equal(s.goods.stocks.a[x.item],2);assert.equal(s.economy.balances.a,9);
 act('move','road-valedorn-dravaryn');act('sell',x.id+'-sell');assert.equal(s.goods.stocks.a[x.item],undefined);assert.equal(s.goods.stocks[receiver][x.item],2);assert.equal(s.economy.balances.a,16);assert.equal(total(s),before);
});
test('independent merchant buys finite goods, travels on actual road, and sells without knowing private vendor holdings',()=>{
 let s=start(),x=marketRoutes[0],actorId='merchant-'+x.id,source='market-'+x.from,dest='market-'+x.to;
 const act=()=>{s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);return r.result;};
 const buy=act();assert.equal(buy.npcAction.targetId,x.id+'-buy');assert.equal(s.goods.stocks[actorId][x.item],2);assert.equal(s.goods.stocks[source][x.item],22);
 const move=act();assert.equal(move.npcAction.targetId,'road-valedorn-dravaryn');assert.equal(move.elapsed,259200);assert.equal(s.actors[actorId].location,'dravaryn-capital');
 const sell=act();assert.equal(sell.npcAction.targetId,x.id+'-sell');assert.equal(s.goods.stocks[actorId][x.item],undefined);assert.equal(s.goods.stocks[dest][x.item],2);assert.equal(s.economy.balances[actorId],14);
});

import {faiths,independentOrders} from './starting-world-faiths.mjs';
test('religious traditions are recorded as beliefs, and clerical careers do not grant native magic',()=>{
 const s=start();for(const [slug] of faiths){const id='power-'+slug,actor=id+'-worker';assert.equal(s.world.facts['fact-'+id+'-doctrine'].kind,'belief');assert.ok(s.organisations[id].members[actor]);assert.equal(s.mysticism?.[actor]?.proofs.length??0,0);assert.equal(s.divinities?.[actor],undefined);}
 for(const [slug] of independentOrders){const actor='power-'+slug+'-worker';assert.equal(s[slug==='mirror'?'arcane':'runic'][actor][slug==='mirror'?'circle':'order'],slug==='mirror'?-1:0);}
 validate(s);
});
test('closed contacts require actual charter knowledge; knowing the public biography is not membership or access',()=>{
 let s=start('lythria'),id='power-quietledger',chief=id+'-leader',info='fact-'+id;
 const act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 assert.equal(act('join','join-'+id).reason,'organisation-knowledge');assert.ok(!s.actors.a.knowledge.includes(info));
 const bio='fact-'+chief+'-biography';assert.ok(!s.world.entities['person-'+chief].links.some(l=>l.id===id));assert.ok(!s.world.facts[bio].text.includes('Quiet Ledger'));
 // Model an established trusted contact using a valid test relationship.
 s.actors[chief].agency.relationships.a={trust:80,respect:50,affection:20,fear:0,resentment:0,loyalty:40,dependence:0,compatibility:50};
 assert.equal(act('interact','read-'+id).social.outcome,'shared');assert.ok(s.actors.a.knowledge.includes(info));
 assert.equal(act('join','join-'+id).status,'committed');assert.equal(view(s,'a','player').memberships.find(x=>x.id===id).role,'member');
 assert.equal(act('leave','leave-'+id).status,'committed');assert.equal(s.organisations[id].members.a,undefined);
});
test('an independent outside-academy Arcane initiate earns ignition rather than receiving free advancement',()=>{
 let s=start('asteria'),actorId='power-mirror-worker';s.time=3600;
 const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'power-mirror-ignite');assert.equal(r.result.success,true);assert.equal(r.state.arcane[actorId].circle,0);assert.ok(!r.state.organisations['asteria-academy'].members[actorId]);validate(r.state);assert.deepEqual(resolve(r.state,q,'world').result,r.result);
});
test('a religious initiate actually perceives an independent spirit through the native Covenant law',()=>{
 let s=start('elaris'),actorId='power-roots-worker',spirit='root-echo';s.time=3600;
 assert.equal(s.covenant[actorId].proofs.length,0);assert.ok(!s.actors[actorId].knowledge.includes('fact-root-echo-nature'));assert.ok(!s.actors.a.knowledge.includes('fact-root-echo-nature'));
 const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'root-perceive');assert.equal(r.result.success,true);assert.deepEqual(r.state.covenant[actorId].proofs,['perception']);assert.equal(r.state.actors[actorId].mana,s.actors[actorId].mana-2);assert.ok(r.state.actors[actorId].knowledge.includes('fact-root-echo-nature'));assert.equal(r.state.covenant[spirit].proofs.length,0);assert.ok(!r.state.actors.a.knowledge.includes('fact-root-echo-nature'));validate(r.state);assert.deepEqual(resolve(r.state,q,'world').result,r.result);
});

import {wildRegions} from './starting-world-wilderness.mjs';
import {scopeTotals,advanceNaturalEcology} from './world-scope.mjs';
test('five wilderness districts share the authoritative regional ecology, and aggregate totals do not duplicate life',()=>{
 const s=start();const leaves=scopeLeaves(s,'elyndra-world');assert.equal(leaves.length,16);assert.equal(Object.keys(s.biospheres).length,19);assert.equal(Object.keys(s.wildSpecies).length,30);assert.equal(scopeTotals(s,'elyndra-world').population,leaves.reduce((sum,id)=>sum+Object.values(s.biospheres[id].populations).reduce((x,y)=>x+y,0),0));assert.equal(scopeTotals(s,'genesis-conservation-realm').population,90);
 for(const [region,,,,,,,,,,] of wildRegions){assert.ok(s.targets['road-wild-'+region]);assert.ok(s.targets['road-wild-'+region+'-ruin']);assert.ok(s.actors['guide-'+region]);}validate(s);
});
test('successful actual harvest transfers living resources into inventory once; exhausted species cannot be harvested',()=>{
 let s=start('valedorn',true),id='wild-valedorn',sp='species-reedhart',target=id+'-hunt';
 const act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 assert.equal(act('move','road-'+id).status,'committed');assert.equal(act('gather',target).reason,'goods-knowledge');
 const learn={requestId:'wild-knowledge',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-species-reedhart']}};
 s=resolve(s,learn,'gm').state;validate(s);s.actors.a.attribute=100;
 const before=s.biospheres[id].populations[sp],result=act('gather',target);assert.equal(result.success,true);assert.equal(s.biospheres[id].populations[sp],before-1);assert.equal(s.goods.stocks.a['reedhart-hide'],1);assert.equal(result.inventory.harvest.individuals,1);
 s.biospheres[id].populations[sp]=1;validate(s);assert.equal(act('gather',target).reason,'wild-population');
});
test('natural ecology respects daily capacity and does not resurrect extinct species',()=>{
 let s=start('valedorn',true),b=s.biospheres['wild-valedorn'];b.capacity=120;b.populations['species-reedhart']=1;b.populations['species-fen-reed']=119;delete s.biospheres['wild-dravaryn'].populations['species-snow-hare'];validate(s);
 clock(s,86400);advanceNaturalEcology(s,0);assert.equal(Object.values(b.populations).reduce((a,b)=>a+b,0),120);assert.equal(b.populations['species-reedhart'],1);assert.equal(s.biospheres['wild-dravaryn'].populations['species-snow-hare'],undefined);validate(s);
});
test('a wilderness guide independently travels, harvests a real population, and sells the recovered material',()=>{
 let s=start('valedorn',true),actorId='guide-valedorn',scope='wild-valedorn',species='species-reedhart',before=s.biospheres[scope].populations[species];
 const act=()=>{s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return r.result;};
 assert.equal(act().npcAction.targetId,'road-'+scope);assert.equal(act().npcAction.targetId,scope+'-hunt');assert.equal(s.biospheres[scope].populations[species],before-1);assert.equal(s.goods.stocks[actorId]['reedhart-hide'],1);
 assert.equal(act().npcAction.targetId,'road-'+scope+'-return');assert.equal(act().npcAction.targetId,scope+'-sell-hide');assert.equal(s.goods.stocks[actorId]['reedhart-hide'],undefined);assert.equal(s.goods.stocks['market-valedorn']['reedhart-hide'],1);assert.equal(s.economy.balances[actorId],15);
});

test('individual wildlife is reserved in its shared population and actual lethal combat settles death, trophy and guild payment once',()=>{
 let s=start(),scope='wild-valedorn',creature='wildlife-valedorn',sp='species-reedhart';const before=s.biospheres[scope].populations[sp];
 const act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 const q={requestId:'hunt-knowledge',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-species-reedhart']}};
 s=resolve(s,q,'gm').state;s.actors.a.attribute=100;assert.equal(act('move','road-'+scope).status,'committed');assert.equal(act('gather',scope+'-recover-trophy').reason,'carcass-access');
 for(let i=0;i<3;i++){const result=act('attempt',scope+'-strike-a');assert.equal(result.success,true);}
 assert.ok(s.lifecycles[creature].death);assert.equal(s.actors[creature].living.health.hp,0);assert.equal(s.biospheres[scope].populations[sp],before-1);assert.equal(act('attempt',scope+'-strike-a').status,'rejected');
 assert.equal(act('gather',scope+'-recover-trophy').success,true);assert.equal(s.goods.stocks.a['trophy-reedhart'],1);assert.equal(act('gather',scope+'-recover-trophy').status,'rejected');assert.equal(s.biospheres[scope].populations[sp],before-1);
 act('move','road-'+scope+'-return');const budget=s.economy.balances['guild-adventurers'];assert.equal(act('sell',scope+'-contract').success,true);assert.equal(s.economy.balances['guild-adventurers'],budget-12);assert.equal(s.goods.stocks.a['trophy-reedhart'],undefined);assert.equal(act('sell',scope+'-contract').status,'rejected');
});
test('diet limits renewal and reserves embodied wildlife from abstract population predation',()=>{
 let s=start('dravaryn',true),b=s.biospheres['wild-dravaryn'];b.populations['species-snow-hare']=1;b.reproduction={};clock(s,86400);advanceNaturalEcology(s,0);assert.equal(b.populations['species-snow-hare'],undefined);assert.equal(b.populations['species-winter-moss'],80);assert.equal(b.populations['species-frostmaw'],24);validate(s);
});
test('predatory wildlife chooses a local attack independently; passive wildlife does not attack an unprovoking visitor',()=>{
 for(const [region,aggressive] of [['dravaryn',true],['valedorn',false]]){
  let s=start(region),actorId='wildlife-'+region;const move=resolve(s,req(s,'move','road-wild-'+region),'player');s=move.state;s.time=3600;const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');
  if(aggressive){assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'wild-'+region+'-ability-innate-frostmaw-a');validate(r.state);}else {assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.ok(r.result.npcAction.targetId.startsWith('wild-'+region+'-biology-'));assert.equal(r.result.combat,undefined);validate(r.state);}
 }
});

import {ruinExpeditions} from './starting-world-archaeology.mjs';
test('archaeological chambers have resolved-only knowledge, finite shared relics and distinct expedition actors',()=>{
 const s=start();
 for(const [region,,,relic] of ruinExpeditions){const ruin=region+'-ruin',access='fact-'+ruin+'-chamber-access',notes='fact-'+ruin+'-chamber-evidence';assert.equal(s.world.facts[access].discovery,'resolved');assert.equal(s.world.facts[notes].discovery,'resolved');assert.equal(s.targets[ruin+'-enter'].travel.knowledge,access);assert.equal(s.goods.stocks[ruin+'-cache'][relic],1);assert.ok(s.actors['archaeologist-'+region]);assert.ok(!s.actors.a.knowledge.includes(access));}
 validate(s);
});
test('a successful expedition establishes access, records evidence, recovers one relic and deposits it for actual funds',()=>{
 let s=start(),ruin='valedorn-ruin',chamber=ruin+'-chamber',access='fact-'+chamber+'-access',notes='fact-'+chamber+'-evidence',analysis='fact-'+chamber+'-interpretation',relic='crownfall-seal';s.actors.a.attribute=100;
 const act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 assert.equal(act('move','road-valedorn-ruin').status,'committed');assert.equal(act('move',ruin+'-enter').reason,'route-unknown');
 const survey=act('attempt',ruin+'-a-careful');assert.equal(survey.success,true);assert.ok(s.actors.a.knowledge.includes(access));assert.equal(act('move',ruin+'-enter').status,'committed');
 assert.equal(act('gather',ruin+'-recover').reason,'goods-knowledge');assert.equal(act('attempt',ruin+'-a-record').success,true);assert.ok(s.actors.a.knowledge.includes(notes));assert.equal(act('gather',ruin+'-recover').success,true);assert.equal(s.goods.stocks.a[relic],1);assert.equal(s.goods.stocks[ruin+'-cache'][relic],undefined);assert.equal(act('gather',ruin+'-recover').status,'rejected');
 act('move',ruin+'-exit');act('move','road-valedorn-ruin-return');assert.equal(act('attempt',ruin+'-a-interpret').success,true);assert.ok(s.actors.a.knowledge.includes(analysis));const funds=s.economy.balances['valedorn-academy'];assert.equal(act('sell',ruin+'-deposit').success,true);assert.equal(s.economy.balances['valedorn-academy'],funds-18);assert.equal(s.goods.stocks['valedorn-academy'][relic],1);
});
test('a failed hazardous survey inflicts actual injury without revealing the chamber, while safe survey remains available',()=>{
 let s=start('dravaryn'),ruin='dravaryn-ruin';s=resolve(s,req(s,'move','road-dravaryn-ruin'),'player').state;s.actors.a.attribute=10;s.actors.a.proficiency=0;s.rng=0;
 const q=req(s,'attempt',ruin+'-a-survey'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,false);
 assert.equal(r.state.actors.a.living.health.hp,76);assert.equal(r.state.actors.a.living.health.injuries.length,1);assert.ok(!r.state.actors.a.knowledge.includes('fact-'+ruin+'-chamber-access'));assert.equal(r.state.targets[ruin+'-a-careful'].context.uses,1);validate(r.state);assert.deepEqual(resolve(r.state,q,'player').result,r.result);
});
test('archaeologists independently acquire access, traverse the chamber and recover a finite relic without sharing discoveries automatically',()=>{
 let s=start(),actorId='archaeologist-valedorn',ruin='valedorn-ruin',relic='crownfall-seal';const actions=[];
 for(let i=0;i<10&&s.goods.stocks['valedorn-academy'][relic]!==1;i++){s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));actions.push(r.result.npcAction.targetId);s=r.state;validate(s);}
 assert.ok(actions.includes(ruin+'-'+actorId+'-careful'));assert.ok(actions.includes(ruin+'-enter'));assert.ok(actions.includes(ruin+'-recover'));assert.equal(s.goods.stocks['valedorn-academy'][relic],1);assert.ok(!s.actors.a.knowledge.includes('fact-'+ruin+'-chamber-access'));
});

import {divineTraditions} from './starting-world-divine.mjs';
import {incomeRate,advancePatronage} from './patronage.mjs';
const clock=(s,time)=>{const before=structuredClone(s);s.time=time;advancePatronage(before,s);};
test('traditional divine identities have finite essence, no fabricated proofs or faith, and unratified councils',()=>{
 const s=start();for(const slug of Object.keys(divineTraditions)){const g='deity-'+slug;assert.equal(s.divinities[g].origin,'traditional');assert.equal(s.divinities[g].dp,0);assert.deepEqual(s.divineFirmaments[g].proofs,[]);assert.equal(s.divineEssenceSources['essence-'+slug].remaining,1000000);assert.equal(s.patronages[g].status,'unrecognised');assert.equal(incomeRate(s,g).total,0);assert.equal(s.divinePantheons['pantheon-'+slug].status,'unchartered');assert.equal(s.actors[g].location,'divine-heavens');}validate(s);
});
test('independent divine offer, mortal officer recognition and voluntary faith precede daily divinity income',()=>{
 let s=start(),g='deity-hearth',leader='power-hearth-leader',worker='power-hearth-worker';
 const turn=(actorId)=>{s.time=Math.max(s.time,s.actors[actorId].agency.routine.nextAt);const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);return r.result;};
 assert.equal(turn(g).npcAction.targetId,'hearth-offer');assert.equal(s.patronages[g].status,'offered');assert.equal(incomeRate(s,g).total,0);
 assert.equal(turn(leader).npcAction.targetId,'hearth-recognise');assert.equal(s.patronages[g].status,'recognised');assert.equal(turn(worker).npcAction.targetId,'hearth-faith');assert.equal(s.patronageFaith[worker],g);assert.equal(incomeRate(s,g).total,1);
 const q=req(s,'move','road-valedorn-asteria'),r=resolve(s,q,'player');assert.equal(r.result.status,'committed');assert.equal(r.state.divinities[g].dp,2);validate(r.state);
});
test('a divine inhabitant earns its first native rank from finite essence rather than opening divinity points',()=>{
 let s=start(),g='deity-stars';const turn=()=>{s.time=Math.max(s.time,s.actors[g].agency.routine.nextAt);const q={...req(s,'npc-turn',g),actorId:g},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return r.result;};
 assert.equal(turn().npcAction.targetId,'stars-offer');assert.equal(turn().npcAction.targetId,'stars-draw');assert.ok(s.divineFirmaments[g].deu>0);assert.ok(s.divineEssenceSources['essence-stars'].remaining<1000000);assert.equal(turn().npcAction.targetId,'stars-ignite');assert.equal(s.divineFirmaments[g].proofs.length,1);assert.equal(s.divinities[g].dp,0);
});
test('a genuine postmortem family ascension opens its native zero-DP legacy account only after proof and actual death',()=>{
 let s=start(),mortal='aurevane-head',family='house-aurevane',key='test-lineage-ascension',proof={law:'guided-practice-v1',discipline:'soul',capability:'stability'},location=s.actors[mortal].location,g='aurevane-patron';
 const q={requestId:key,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{targets:{
 [key]:{location,progress:0,ascension:{mortal,divineId:g,mode:'postmortem',name:'Aurevane Patron',realm:'divine-heavens',maxHp:100,seconds:30,cost:0,proof,legacy:{family,organisation:family,location,fact:'fact-'+family}}},
 'test-lineage-proof':{location,progress:0,nativeChallenge:{kind:'demonstrate',...proof,minimumCP:0,cost:1,seconds:2,dc:1}},
 'test-lineage-fatal':{location,progress:0,physical:{onSuccess:{damage:100,fatal:true},onFailure:{damage:100,fatal:true}}}
 }}};
 const registered=resolve(s,q,'gm');assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;assert.equal(s.divinities[g],undefined);
 const turn=(intent,targetId)=>{s.time=Math.max(s.time,s.actors[mortal].agency.routine.nextAt);s.actors[mortal].agency.goals=[{id:'test-legacy',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const q={...req(s,'npc-turn',mortal),actorId:mortal},r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;};
 assert.equal(turn('ascend',key).status,'rejected');assert.equal(turn('demonstrate','test-lineage-proof').success,true);assert.equal(turn('ascend',key).status,'rejected');assert.equal(turn('practice','test-lineage-fatal').success,true);assert.ok(s.lifecycles[mortal].death);assert.equal(s.divinities[g],undefined);
 const result=turn('ascend',key);assert.equal(result.status,'committed',JSON.stringify(result));assert.equal(result.divine.origin,'postmortem');assert.equal(s.divinities[g].mortal,mortal);assert.equal(s.divinities[g].dp,0);assert.equal(s.patronages[g].family,family);assert.equal(s.patronages[g].status,'unrecognised');assert.deepEqual(s.actors[g].knowledge,['fact-'+family]);assert.equal(incomeRate(s,g).total,0);assert.equal(turn('ascend',key).status,'rejected');
});

import {ancestralLegacies} from './starting-world-ancestors.mjs';
test('opening ancestral patrons arise through actual resolved proof, death and distinct ascension history',()=>{
 const s=start();for(const slug of Object.keys(ancestralLegacies)){const a=slug+'-ancestor',g=slug+'-patron',house='house-'+slug;assert.ok(s.lifecycles[a].death);assert.equal(s.divinities[g].origin,'postmortem');assert.equal(s.divinities[g].mortal,a);assert.equal(s.patronages[g].family,house);assert.equal(s.patronages[g].status,'unrecognised');assert.equal(s.divinities[g].dp,0);assert.equal(s.kinship[slug+'-head'].parents[0],a);assert.equal(s.actors[a].living.health.hp,0);assert.equal(s.divineFirmaments[g].proofs.length,0);assert.equal(s.patronageShrines[slug+'-ancestor-sanctuary'].status,'unfunded');assert.ok(s.history['foundation-ancestor-'+slug+'-ascend']);}validate(s);
});
test('recognised ancestral legacy derives income from its actual living descendants and verified achievements',()=>{
 let s=start(),slug='thornefield',g=slug+'-patron',head=slug+'-head',heir=slug+'-heir';
 const turn=(actorId,targetId,intent)=>{clock(s,Math.max(s.time,s.actors[actorId].agency.routine.nextAt));s.actors[actorId].agency.goals=[{id:'legacy-test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);return r.result;};
 turn(g,slug+'-legacy-offer','patronage');turn(head,slug+'-legacy-recognise','patronage');assert.equal(incomeRate(s,g).lineage,2);assert.equal(incomeRate(s,g).faith,0);turn(heir,slug+'-legacy-faith','patronage');assert.equal(incomeRate(s,g).total,3);
 turn(heir,slug+'-legacy-service','attempt');assert.equal(s.divinities[g].dp,500);assert.equal(s.patronageAwards[slug+'-legacy-service'].credits[g],500);const before=s.divinities[g].dp;clock(s,86400);assert.equal(s.divinities[g].dp,before+3);validate(s);
 // Fund and construct only after real divine progression and treasury labour.
 const native=id=>turn(g,slug+'-legacy-'+id,'cultivate-godhood');
 native('draw');native('ignite');
 for(const id of ['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1'])native('open-'+id);
 native('stabilise');native('draw');
 for(const id of ['axis-domain','facet-1','channel-3','node-3'])native('open-'+id);
 native('petition');turn('custodian-hearth',slug+'-legacy-acknowledge','cultivate-godhood');turn(g,slug+'-legacy-prove-domain','attempt');
 assert.equal(s.divineFirmaments[g].proofs.length,3);
 const dp=s.divinities[g].dp,deu=s.divineFirmaments[g].deu,site=slug+'-ancestor-sanctuary',material=slug+'-sanctuary-stone',house='house-'+slug;
 turn(g,slug+'-legacy-fund','patronage');assert.equal(s.divinities[g].dp,dp-500);assert.equal(s.divineFirmaments[g].deu,deu-1000);assert.equal(s.patronageShrines[site].status,'funded');assert.equal(s.goods.stocks[house][material],10);
 turn(head,slug+'-legacy-build','patronage');assert.equal(s.patronageShrines[site].status,'built');assert.equal(s.goods.stocks[house][material],6);assert.equal(incomeRate(s,g).investments.shrine,1);validate(s);
 // The new Rank IV path must also pay for all five actual dependent positions.
 native('draw');for(const id of ['axis-anchoring','channel-4','node-4','interface-1','anchor-1'])native('open-'+id);
 native('anchor');assert.equal(s.divineFirmaments[g].proofs.length,4);assert.equal(s.divineFirmaments[g].anchor.domain,slug+'-legacy-domain');validate(s);
 // Both houses have the same reusable rank-V/VI curriculum, while the
 // distinct finite sources, potential and ancestral accounts stay separate.
 for(const name of Object.keys(ancestralLegacies)){
  const prefix=name+'-legacy-';assert.equal(s.targets[prefix+'reservoir'].godhood.subject,prefix+'domain');
  assert.equal(s.targets[prefix+'prove-authority'].context.actorId,name+'-patron');
  assert.ok(name===slug||s.actors[name+'-patron'].agency.goals.some(x=>x.targetId===prefix+'withdraw'));
 }
 const m=()=>s.divineFirmaments[g],well=slug+'-legacy-source',hall=slug+'-legacy-hall';
 const draw=()=>{const before=s.divineEssenceSources[well].remaining,reserve=m().deu,r=native('draw');assert.equal(r.success,true);assert.ok(m().deu>reserve);assert.equal(before-s.divineEssenceSources[well].remaining,m().deu-reserve);};
 const fill=n=>{for(let i=0;m().deu<n&&i<20;i++)draw();assert.ok(m().deu>=n);};
 const dpBefore=s.divinities[g].dp;
 for(const id of ['axis-perception','facet-2','channel-5','node-5','interface-2','essence-2','channel-6','node-6']){fill(20000);native('open-'+id);}
 fill(60000);native('reservoir');assert.equal(m().reservoir.balance,0);assert.equal(m().proofs.length,4);
 const stored=m().deu;native('deposit');assert.equal(m().deu,stored-20000);assert.equal(m().reservoir.balance,20000);assert.equal(m().proofs.length,4);
 native('withdraw');assert.equal(m().deu,stored);assert.equal(m().reservoir.balance,0);assert.equal(m().proofs.length,5);assert.equal(s.divinities[g].dp,dpBefore);
 // Earn the missing investment budget from the existing lineage and
 // staffed shrine, then pay DP and DEU independently for the hall.
 clock(s,s.time+Math.ceil(3000/incomeRate(s,g).total)*86400);
 fill(8000);const dpHall=s.divinities[g].dp,deuHall=m().deu;
 turn(g,slug+'-legacy-fund-hall','patronage');assert.equal(s.divinities[g].dp,dpHall-3000);assert.equal(m().deu,deuHall-8000);
 turn(head,slug+'-legacy-build-hall','patronage');assert.equal(s.patronageInvestments[hall].status,'built');assert.equal(s.goods.stocks[house][material],undefined);assert.ok(incomeRate(s,g).investments.hall>0);
 for(const id of ['axis-jurisdiction','axis-connection','facet-3','channel-7','node-7','interface-3','anchor-2','legacy-1']){fill(80000);native('open-'+id);}
 fill(25000);const authority=turn(g,slug+'-legacy-prove-authority','attempt');assert.equal(authority.success,true);assert.equal(m().proofs.length,6);assert.equal(m().authority.mission,slug+'-legacy-prove-authority');assert.ok(s.divineEssenceSources[well].remaining<1000000);validate(s);
});

test('a clandestine sale moves real stock and funds, then independent officials investigate, adjudicate and settle once',()=>{
 let s=start('lythria'),worker='power-quietledger-worker',court='lythria-customs',offense='quietledger-cargo-sale',item='sealed-cargo-token';
 // The unmodified resident knows the law and may reasonably pursue
 // professional advancement instead of the risky sale. Exercise that
 // independent choice before configuring the willing offender scenario.
 const lawful=structuredClone(s);clock(lawful,Math.max(lawful.time,lawful.actors[worker].agency.routine.nextAt));
 const lawfulTurn=resolve(lawful,{...req(lawful,'npc-turn',worker),actorId:worker},'world');
 assert.equal(lawfulTurn.result.status,'committed');
 assert.notEqual(lawfulTurn.result.npcAction.targetId,offense);
 assert.equal(lawfulTurn.state.goods.stocks[worker][item],1);
 assert.equal(lawfulTurn.state.justiceCases?.[offense],undefined);validate(lawfulTurn.state);
 // A different priority among real authored goals can make the same
 // informed resident willing to risk a sale. Keep knowledge, personality,
 // stock, legal consequences and willingness to settle the fine unchanged.
 for(const g of s.actors[worker].agency.goals)if(g.targetId!==offense)g.priority=0;
 const turn=(actorId)=>{clock(s,Math.max(s.time,s.actors[actorId].agency.routine.nextAt));const q={...req(s,'npc-turn',actorId),actorId},r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;};
 assert.equal(turn('customs-magistrate').status,'rejected');assert.equal(turn('customs-inspector').status,'rejected');
 const opening=s.economy.balances[worker],treasury=s.economy.balances[court];assert.equal(turn(worker).npcAction.targetId,offense);assert.equal(s.goods.stocks[worker][item],undefined);assert.equal(s.goods.stocks['power-quietledger'][item],1);assert.equal(s.economy.balances[worker],opening+8);assert.equal(s.justiceCases[offense].status,'uninvestigated');assert.equal(view(s,'a','player').justiceCases,undefined);
 assert.equal(turn('customs-magistrate').status,'rejected');assert.equal(turn('customs-inspector').justice.status,'investigated');assert.equal(turn('customs-magistrate').justice.status,'assessed');assert.equal(s.economy.balances[worker],opening+8);
 assert.equal(turn(worker).justice.status,'paid');assert.equal(s.economy.balances[worker],opening+2);assert.equal(s.economy.balances[court],treasury+6);assert.equal(s.justiceCases[offense].status,'paid');
});
test('ordinary lawful trade does not fabricate a criminal case and unrelated players cannot see private case files',()=>{
 let s=start();const q=req(s,'buy','grain-road-buy'),r=resolve(s,q,'player');assert.equal(r.result.success,true);assert.equal(r.state.justiceCases,undefined);assert.equal(view(r.state,'a','player').justiceCases,undefined);validate(r.state);
});

test('a real market shortage opens a timed delivery and the successful response transfers existing stock and funds once',()=>{
 let s=start(),key='highmere-shortage',target='highmere-emergency-delivery',item='highmere-grain',market='market-valedorn';
 const q={requestId:'learn-highmere-notice',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-'+key]}};
 s=resolve(s,q,'gm').state;assert.equal(resolve(s,req(s,'sell',target),'player').result.reason,'event-unavailable');
 // Fund a test buyer sufficiently to exercise actual finite trade, not a direct stock mutation.
 s.economy.balances.a=100;
 for(let i=0;i<8;i++){const r=resolve(s,req(s,'buy','grain-road-buy'),'player');assert.equal(r.result.success,true);s=r.state;validate(s);}
 assert.equal(s.goods.stocks[market][item],8);assert.equal(s.worldEvents[key].status,'open');assert.equal(view(s,'a','player').worldEvents[0].response,target);
 const before=s.economy.balances.a,r=resolve(s,req(s,'sell',target),'player');assert.equal(r.result.success,true);assert.equal(r.state.goods.stocks[market][item],10);assert.equal(r.state.economy.balances.a,before+8);assert.equal(r.state.worldEvents[key].status,'resolved');assert.equal(r.state.worldEvents[key].actor,'a');validate(r.state);assert.equal(resolve(r.state,req(r.state,'sell',target),'player').result.reason,'event-unavailable');
});

test('an independent merchant competes for a known emergency order while unrelated actions disclose no event notice',()=>{
 let s=start(),key='highmere-shortage',market='market-valedorn',item='highmere-grain',merchant='merchant-grain-road';
 s.economy.balances.a=100;
 for(let i=0;i<8;i++){const r=resolve(s,req(s,'buy','grain-road-buy'),'player');assert.equal(r.result.success,true);assert.equal(r.result.worldEvents,undefined);s=r.state;validate(s);}
 assert.equal(s.worldEvents[key].status,'open');assert.equal(view(s,'a','player').worldEvents,undefined);
 // Merchant obtains an actual lot using its own funds and the remaining stock.
 const turn=()=>{clock(s,Math.max(s.time,s.actors[merchant].agency.routine.nextAt));const q={...req(s,'npc-turn',merchant),actorId:merchant},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);return r.result;};
 assert.equal(turn().npcAction.targetId,'grain-road-buy');
 assert.equal(s.goods.stocks[merchant][item],2);
 const response=turn();assert.equal(response.npcAction.targetId,'highmere-emergency-delivery');assert.equal(response.worldEvents[0].status,'resolved');assert.equal(s.worldEvents[key].actor,merchant);assert.equal(s.goods.stocks[merchant][item],undefined);
});

test('authorised population generation creates independent persistent residents through native enrollment and replay',()=>{
 const s=start(),q={requestId:'generate-residents',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-populate',inputs:{location:'asteria-capital',count:3,discipline:'arcane'}};
 assert.equal(resolve(s,q,'player').result.reason,'unauthorized');
 const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state;validate(n);
 assert.equal(r.result.world.population.length,3);assert.equal(Object.keys(n.actors).length,Object.keys(s.actors).length+3);
 for(const a of r.result.world.population){assert.equal(n.actors[a].controller,'world');assert.equal(n.actors[a].location,'asteria-capital');assert.equal(n.arcane[a].circle,-1);assert.deepEqual(n.arcane[a].open,[]);assert.equal(n.economy.balances[a],0);assert.equal(n.populationOrigins[a].kind,'arrival');assert.ok(n.actors[a].living.development.potential.length>1);}
 assert.deepEqual(resolve(n,q,'gm').result,r.result);assert.deepEqual(resolve(s,q,'gm').state,n);assert.equal(worldView(n,'player','a').populationOrigins,undefined);
});
test('recorded newborn inherits a genuine family constitution without adult capability or automatic succession',()=>{
 const s=start(),parent='aurevane-head',house='house-aurevane',location=s.actors[parent].location,q={requestId:'record-birth',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-populate',inputs:{location,count:1,birth:{parents:[parent],house},discipline:'arcane'}};
 const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state,a=r.result.world.population[0];validate(n);assert.equal(n.lifecycles[a].ageSeconds,0);assert.deepEqual(n.kinship[a].parents,[parent]);assert.equal(n.kinship[a].birthOrder,2);assert.equal(n.populationOrigins[a].kind,'birth');assert.equal(n.actors[a].living.development.constitutions[0].expression,'dormant');assert.equal(n.arcane[a].circle,-1);assert.equal(n.organisations[house].members[a],undefined);assert.equal(n.organisations[house].members[parent].role,'leader');assert.equal(resolve(n,q,'gm').state,n);
 const bad={...q,requestId:'invalid-birth',inputs:{...q.inputs,location:'lythria-capital'}};assert.equal(resolve(s,bad,'gm').result.status,'rejected');
});

test('settlement expansion conserves actual treasury and goods, generates persistent residents and connects knowledge-gated travel',()=>{
 let s=start(),source='market-valedorn',item='highmere-grain',q={requestId:'expand-valedorn',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-expand',inputs:{region:'valedorn',type:'farming',item,residents:3}};
 assert.equal(resolve(s,q,'player').result.reason,'unauthorized');const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));let n=r.state;const place=r.result.world.settlement,shop=place+'-exchange',residents=r.result.world.residents;
 validate(n);assert.equal(n.economy.balances[source],s.economy.balances[source]-20);assert.equal(n.economy.balances[shop],20);assert.equal(n.goods.stocks[source][item],s.goods.stocks[source][item]-4);assert.equal(n.goods.stocks[shop][item],4);assert.equal(residents.length,3);assert.ok(residents.every(a=>n.actors[a].location===place&&n.populationOrigins[a].kind==='arrival'));assert.deepEqual(resolve(n,q,'gm').result,r.result);assert.deepEqual(resolve(s,q,'gm').state,n);
 assert.equal(view(n,'a','player').settlements,undefined);assert.equal(resolve(n,req(n,'move',place+'-enter'),'player').result.reason,'route-unknown');
 const reveal={requestId:'discover-new-settlement',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-'+place]}};n=resolve(n,reveal,'gm').state;
 n=resolve(n,req(n,'move',place+'-enter'),'player').state;assert.equal(n.actors.a.location,place);assert.equal(view(n,'a','player').settlements[0].stock,4);const buy=resolve(n,req(n,'buy',place+'-buy'),'player');assert.equal(buy.result.success,true);n=buy.state;assert.equal(n.goods.stocks.a[item],2);assert.equal(n.goods.stocks[shop][item],2);
 const a=residents[1];clock(n,Math.max(n.time,n.actors[a].agency.routine.nextAt));const turn=resolve(n,{...req(n,'npc-turn',a),actorId:a},'world');assert.equal(turn.result.npcAction.targetId,place+'-apprentice');assert.equal(turn.result.success,true);assert.ok(turn.state.actors[a].career.commerce.skills.includes('accounting'));assert.equal(turn.state.economy.balances[a],1);validate(turn.state);
});
test('settlement expansion with unavailable supplies rejects atomically without advancing RNG or registering people',()=>{
 const s=start(),q={requestId:'expand-unsupplied',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-expand',inputs:{region:'elaris',type:'woodland',item:'highmere-grain',residents:2}};
 const r=resolve(s,q,'gm');assert.equal(r.result.status,'rejected');assert.equal(r.state,s);assert.equal(s.expandedSettlements,undefined);
});

test('a generated resident independently learns paid work and supplies their new settlement through the existing commerce planner',()=>{
 let s=start(),market='market-valedorn',item='highmere-grain';
 const q={requestId:'expand-commercial-settlement',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-expand',inputs:{region:'valedorn',type:'farming',item,residents:2}};
 const initial=resolve(s,q,'gm');assert.equal(initial.result.status,'committed',JSON.stringify(initial.result));s=initial.state;
 const place=initial.result.world.settlement,shop=place+'-exchange',a=initial.result.world.residents[0],money=s.economy.balances[market]+s.economy.balances[shop]+s.economy.balances[a],stock=s.goods.stocks[market][item]+s.goods.stocks[shop][item];
 const actions=[];
 for(let i=0;i<12&&!actions.includes(place+'-deliver');i++){
  clock(s,Math.max(s.time,s.actors[a].agency.routine.nextAt));const q={...req(s,'npc-turn',a),actorId:a},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));actions.push(r.result.npcAction.targetId);s=r.state;validate(s);
 }
 for(const id of ['apprentice','work','return','supply','enter','deliver'])assert.ok(actions.includes(place+'-'+id),JSON.stringify(actions));
 assert.equal(s.goods.stocks[shop][item],6);assert.equal(s.goods.stocks[market][item],stock-6);assert.equal(s.goods.stocks[a][item],undefined);assert.equal(s.economy.balances[market]+s.economy.balances[shop]+s.economy.balances[a],money);assert.equal(s.economy.balances[a],actions.filter(id=>id===place+'-apprentice'||id===place+'-work').length+2);
});

test('a trusted conversation discloses only an actual shareable fact and records gratitude once',()=>{
 let s=start(),npc='valedorn-ruler',topic='fact-valedorn-issue',target='greet-'+npc;
 s.actors[npc].agency.relationships.a={trust:50,respect:0,affection:0,fear:0,resentment:0,loyalty:0,dependence:0,compatibility:0};
 const ask={...req(s,'interact',target),inputs:{purpose:'ask',topic,utterance:'What concerns the court at present?'}};
 let r=resolve(s,ask,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.social.outcome,'shared');assert.equal(r.result.social.topic,topic);assert.ok(r.result.social.dialogue.reply.includes(s.world.facts[topic].text));s=r.state;validate(s);
 assert.ok(s.actors.a.knowledge.includes(topic));assert.equal(view(s,'a','player').recentDialogue.length,1);
 const thanks=()=>{const q={...req(s,'interact',target),inputs:{purpose:'thank',utterance:'Thank you for explaining.'}},r=resolve(s,q,'player');assert.equal(r.result.social.outcome,'acknowledged');s=r.state;validate(s);};
 thanks();assert.equal(s.actors[npc].agency.relationships.a.trust,51);thanks();assert.equal(s.actors[npc].agency.relationships.a.trust,51);
});

test('fresh player origins preserve actual family transmission without granting office or achieved power',()=>{
 const options={campaignId:'character-origin-test',playerName:'Iris Aurevane',region:'valedorn',playerAge:18,seed:123456789,creation:{origin:'noble-descendant',house:'house-aurevane',discipline:'arcane',persona:{traits:['curious','reserved'],speech:'Direct',autonomy:'manual'}}};
 const s=createStartingWorld(options);validate(s);assert.deepEqual(createStartingWorld(options),s);
 assert.equal(s.actors.a.location,'aurevane-estate');assert.deepEqual(s.kinship.a.parents,['aurevane-head']);assert.equal(s.kinship.a.birthOrder,2);assert.equal(s.actors.a.living.development.constitutions[0].expression,'dormant');assert.equal(s.arcane.a.circle,-1);assert.deepEqual(s.arcane.a.open,[]);assert.equal(s.organisations['house-aurevane'].members.a,undefined);assert.equal(s.actors.a.career,undefined);assert.equal(s.economy.balances.a,12);assert.ok(s.actors.a.knowledge.includes('fact-player-origin'));assert.equal(view(s,'a','player').persona.speech,'Direct');
 assert.throws(()=>createStartingWorld({...options,region:'lythria'}),/lineage/);assert.throws(()=>createStartingWorld({...options,playerAge:40}),/lineage/);
});
test('a prospective scholar starts with an actual public training opportunity rather than invented academic credentials',()=>{
 let s=createStartingWorld({campaignId:'scholar-origin-test',playerName:'Rin',region:'asteria',creation:{origin:'prospective-scholar',discipline:'runic'}});validate(s);assert.equal(s.actors.a.location,'asteria-capital');assert.equal(s.actors.a.career,undefined);assert.equal(s.runic.a.order,0);assert.deepEqual(s.runic.a.study,{});assert.equal(s.organisations['asteria-academy'].members.a,undefined);
 const r=resolve(s,req(s,'apprentice','asteria-public-preparation'),'player');assert.equal(r.result.success,true);assert.ok(r.state.actors.a.career.scholarship.skills.includes('research'));validate(r.state);
});

import {inspectWindows,reconcileWindows,prepare as prepareWindowAction} from './bridge.mjs';
test('fresh-world system windows reflect actual health, opening funds and confirmed purchases without hidden world state',()=>{
 const s=start(),snapshot={revision:'opening',text:JSON.stringify(s)},status=inspectWindows(snapshot,s.campaignId,'player','a'),character=status.windows.find(x=>x.kind==='character');
 assert.equal(character.title,'Mira');assert.equal(character.rows.find(x=>x.label==='Coins').value,'12 copper');assert.equal(character.meters[0].current,s.actors.a.living.health.hp);assert.ok(!status.windows.some(x=>x.kind==='arcane'));assert.ok(!JSON.stringify(status).includes('fact-aurevane-ancestral-archive'));
 const q=req(s,'buy','grain-road-buy'),p=prepareWindowAction(snapshot,q,'player');assert.equal(p.kind,'write');
 const latest={revision:'purchase',text:p.after},notice=reconcileWindows(latest,q,'player'),inventory=notice.windows.find(x=>x.kind==='inventory-change');assert.equal(inventory.rows.find(x=>x.label==='Coins').value,'−3 copper');assert.equal(inventory.rows.find(x=>x.label==='highmere grain').value,'+2');
 const updated=inspectWindows(latest,s.campaignId,'player','a');assert.equal(updated.windows.find(x=>x.kind==='character').rows.find(x=>x.label==='Coins').value,'9 copper');assert.equal(updated.windows.find(x=>x.kind==='inventory').rows[0].value,2);assert.deepEqual(reconcileWindows(latest,q,'player'),notice);
});

import {prepareGameplay,reconcileGameplay,inspectGameplay,inspectLocalGameplay,inspectInstitutions,executeGameplay,inspectProgression} from './gameplay.mjs';
test('integrated campaign turn commits one real player purchase and two independent world turns, then replays without extra simulation',()=>{
 const s=start(),snap={revision:'opening',text:JSON.stringify(s)},q=req(s,'buy','grain-road-buy');
 const p=prepareGameplay(snap,q,'player',{worldTurns:2});assert.equal(p.kind,'write');const n=JSON.parse(p.after);validate(n);assert.equal(n.revision,s.revision+3);assert.equal(n.goods.stocks.a['highmere-grain'],2);assert.equal(n.economy.balances.a,9);
 const latest={revision:'committed',text:p.after},result=reconcileGameplay(latest,q,'player');assert.equal(result.receiptRevision,s.revision+1);assert.equal(result.current.revision,n.revision);assert.equal(result.current.time,n.time);assert.equal(result.action.windows.find(x=>x.kind==='inventory-change').rows.find(x=>x.label==='highmere grain').value,'+2');
 assert.ok(!JSON.stringify(result).includes('deity-hearth'));assert.ok(!JSON.stringify(result).includes('custodian-hearth'));assert.equal(prepareGameplay(latest,q,'player',{worldTurns:5}).kind,'result');assert.deepEqual(reconcileGameplay(latest,q,'player'),result);assert.deepEqual(inspectGameplay(latest,s.campaignId,'player','a',{scene:'aftermath'}),result.current);
});

test('racial creation and generated residents share racial physiology without altering existing noble heritage',()=>{
 const s=createStartingWorld({campaignId:'elf-origin',playerName:'Iri',region:'elaris',playerAge:120,creation:{origin:'commoner',race:'elf',discipline:'arcane'}});validate(s);assert.equal(s.actors.a.living.health.maxHp,95);assert.equal(view(s,'a','player').living.race.name,'Elf');assert.equal(s.arcane.a.circle,-1);
 const q={requestId:'new-dwarf-residents',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-populate',inputs:{location:'elaris-capital',count:2,race:'dwarf'}},r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));validate(r.state);
 for(const a of r.result.world.population){assert.equal(r.state.actors[a].living.race,'dwarf');assert.equal(r.state.actors[a].living.health.maxHp,115);assert.ok(r.state.lifecycles[a].ageSeconds>=25*YEAR);}
 assert.throws(()=>createStartingWorld({campaignId:'bad-origin',playerName:'Iri',creation:{origin:'noble-descendant',house:'house-aurevane',race:'elf'}}),/lineage/);
});

test('intelligent dragon independently grants safe conduct and respects it until actual assault; breath spends resources and uses shared combat',()=>{
 let s=start('asteria'),a='dragon-veyrath',place='auroral-roost',mana=s.actors[a].mana;
 const act=(intent,targetId)=>{const r=resolve(s,req(s,intent,targetId),'player');s=r.state;validate(s);return r.result;};
 const turn=()=>{clock(s,Math.max(s.time,s.actors[a].agency.routine.nextAt));const q={...req(s,'npc-turn',a),actorId:a},r=resolve(s,q,'world');s=r.state;validate(s);return r.result;};
 assert.equal(act('move','road-auroral-reach').status,'committed');assert.equal(s.actors.a.location,place);
 assert.equal(act('request-care','request-auroral-conduct').status,'rejected');assert.equal(act('interact','request-auroral-conduct').social.outcome,'declined');
 assert.equal(act('attempt','read-auroral-warning').success,true);assert.equal(act('interact','greet-'+a).social.outcome,'welcomed');const grant=act('interact','request-auroral-conduct');assert.equal(grant.social.outcome,'shared');assert.equal(grant.creaturePassage.visitor,'a');assert.equal(view(s,'a','player').creatureTerritories[0].safeConduct,true);
 assert.equal(turn().status,'rejected');assert.equal(s.actors[a].mana,mana);
 const strike=act('attempt','auroral-strike-dragon');assert.equal(strike.status,'committed');assert.equal(view(s,'a','player').creatureTerritories[0].safeConduct,false);
 const before=s.actors.a.living.health.hp,attack=turn();assert.equal(attack.npcAction.targetId,'auroral-breath-player');assert.equal(attack.naturalAttack.kind,'auroral-breath');assert.equal(s.actors[a].mana,mana-12);assert.equal(s.actors.a.living.health.hp,before-attack.combat.damage);assert.equal(s.biospheres['auroral-reach'].populations['species-auroral-dragon'],1);
 const tampered=structuredClone(s);delete tampered.history[tampered.creaturePassages[a].a.receipt];assert.throws(()=>validate(tampered),/passage receipt/);
});

import {passageActive,prepareCreatureTerritory} from './creature-territory.mjs';
test('dragon warnings allow departure or diplomacy, while uninvited lingering and expired conduct permit territorial defence',()=>{
 let s=start('asteria'),a='dragon-veyrath',breath='auroral-breath-player',claws='auroral-claws-player';
 const act=(intent,targetId)=>{const r=resolve(s,req(s,intent,targetId),'player');s=r.state;validate(s);return r.result;};
 const turn=()=>{const q={...req(s,'npc-turn',a),actorId:a},r=resolve(s,q,'world');s=r.state;validate(s);return r.result;};
 act('move','road-auroral-reach');act('attempt','read-auroral-warning');assert.equal(turn().status,'rejected');
 const q={requestId:'know-conduct-rule',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-auroral-conduct']}};
 s=resolve(s,q,'gm').state;assert.equal(passageActive(s,a,'a'),false);
 act('interact','greet-'+a);const grant=act('interact','request-auroral-conduct');assert.equal(grant.social.outcome,'shared');assert.equal(passageActive(s,a,'a'),true);
 clock(s,grant.creaturePassage.until);assert.equal(passageActive(s,a,'a'),false);
 const before=s.actors[a].mana,r=turn();assert.equal(r.npcAction.targetId,breath);assert.equal(s.actors[a].mana,before-12);
 const qBreath={actorId:a,targetId:breath,intent:'attempt'};assert.equal(prepareCreatureTerritory(s,qBreath,s.targets[breath]).reason,'natural-recovery');assert.equal(prepareCreatureTerritory(s,{...qBreath,targetId:claws},s.targets[claws]),null);
 clock(s,r.naturalAttack.readyAt);assert.equal(prepareCreatureTerritory(s,qBreath,s.targets[breath]),null);
 const fake=structuredClone(s);delete fake.history[fake.creatureBreaths[a].receipt];assert.throws(()=>validate(fake),/breath receipt/);
});

test('Highmere trade charter is independently negotiated and changes actual member access to the existing market',()=>{
 let s=start();const id='highmere-warden-provision',from='power-graincompact-leader',to='power-bridgewardens-leader',purchase=id+'-purchase',market='market-valedorn',item='highmere-grain';
 const player=(intent,targetId)=>{const q=req(s,intent,targetId),o=resolve(s,q,'player');if(o.result.status==='committed'){s=o.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,o.result);}return o.result;};
 const turn=who=>{clock(s,Math.max(s.time,s.actors[who].agency.routine.nextAt));const q={...req(s,'npc-turn',who),actorId:who},o=resolve(s,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,o.result);return o.result;};
 assert.equal(s.politics?.treaties[id],undefined);assert.equal(player('buy',purchase).reason,'treaty-access');
 assert.equal(player('join','join-power-bridgewardens').status,'committed');
 assert.equal(turn(from).political.status,'offered');assert.equal(player('buy',purchase).reason,'treaty-access');
 const offered=structuredClone(s);
 s.actors[to].agency.relationships[from]={trust:-80,respect:-50,resentment:80,affection:0,fear:0,loyalty:0,dependence:0,compatibility:0};
 assert.equal(turn(to).political.status,'rejected');assert.equal(player('buy',purchase).reason,'treaty-access');
 s=offered;assert.equal(turn(to).political.status,'active');assert.equal(player('buy',purchase).reason,'goods-knowledge');
 const reveal=resolve(s,{requestId:'learn-charter-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-'+id]}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const stock=s.goods.stocks[market][item],balance=s.economy.balances.a,treasury=s.economy.balances[market];
 assert.equal(player('buy',purchase).success,true);assert.equal(s.goods.stocks[market][item],stock-3);assert.equal(s.goods.stocks.a[item],3);assert.equal(s.economy.balances.a,balance-4);assert.equal(s.economy.balances[market],treasury+4);
 assert.equal(player('leave','leave-power-bridgewardens').status,'committed');assert.equal(player('buy',purchase).reason,'treaty-access');
});

test('Ironwatch relief district turns earned professional qualifications and actual scarcity into paid public service',()=>{
 let s=start('dravaryn'),org='power-passkeepers',district='ironwatch-relief-district',service='ironwatch-sanitation',event='ironwatch-sanitation-call',salt='tidehaven-salt';
 const act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 const options=()=>inspectInstitutions({text:JSON.stringify(s)},s.campaignId,'player','a').options;
 assert.equal(s.worldEvents?.[event],undefined);assert.equal(options().some(x=>x.targetId===service),false);
 assert.equal(act('join','join-'+org).status,'committed');
 assert.equal(act('attempt',service).reason,'civilian-capability');
 assert.equal(act('attempt','ironwatch-fund-district').reason,'civilian-capability');
 for(let i=0;i<4;i++)assert.equal(act('apprentice',org+'-training').success,true);
 assert.equal(act('qualify',org+'-exam').success,true);
 assert.equal(options().some(x=>x.targetId===service),true);
 // Six days of real travel exhaust the district's limited grain reserve.
 assert.equal(act('move','road-dravaryn-valedorn').success,true);
 const provision='ironwatch-provision-call',notice=structuredClone(s.worldEvents[provision]);
 assert.equal(notice.status,'open');assert.ok(notice.openingProvisions<=5);
 assert.equal(act('move','road-valedorn-dravaryn').success,true);
 assert.equal(s.worldEvents[event].status,'open');assert.equal(s.civilianSettlements[district].shortageDays,2);
 // The outbound journey opened the finite three-day provisioning notice.
 // Returning at its deadline expires the notice, not the ordinary service.
 assert.equal(s.worldEvents[provision].status,'expired');assert.ok(s.worldEvents[provision].closedAt>=notice.closesAt);
 assert.equal(s.worldEvents[provision].openedAt,notice.openedAt);assert.equal(s.worldEvents[provision].openingProvisions,notice.openingProvisions);
 assert.equal(s.worldEventLaws['ironwatch-provision-call'].response,'ironwatch-buy-provisions');
 const before=s.economy.balances.a,treasury=s.economy.balances[district],materials=s.goods.stocks[district][salt],grievances=s.civilianSettlements[district].governance.grievances;
 const done=act('attempt',service);assert.equal(done.success,true,JSON.stringify(done));assert.equal(done.military.worker,'a');
 assert.equal(s.economy.balances.a,before+4);assert.equal(s.economy.balances[district],treasury-4);assert.equal(s.goods.stocks[district][salt],materials-2);
 assert.equal(s.civilianSettlements[district].governance.grievances,grievances-3);assert.equal(s.worldEvents[event].status,'resolved');
 assert.equal(act('attempt',service).reason,'civilian-service-capability');assert.equal(options().some(x=>x.targetId===service),false);
});

test('cultural upbringing is independent of primary and secondary race and preserves ordinary knowledge boundaries',()=>{
 const s=createStartingWorld({campaignId:'mixed-origin',playerName:'Iri',region:'dravaryn',playerAge:25,creation:{origin:'commoner',race:'halfling',subtype:'marsh-halfling',mixedHeritage:{race:'dwarf',subtype:'highland-dwarf',expression:'climb-rock'},upbringing:'lythria'}});
 validate(s);const v=view(s,'a','player');assert.equal(v.living.race.name,'Halfling');assert.equal(v.living.race.mixedHeritage.name,'Dwarf');
 assert.deepEqual(v.living.race.naturalCapabilities,['compact-frame','swim-current','climb-rock']);
 assert.ok(s.actors.a.knowledge.includes('fact-lythria-public'));assert.ok(s.actors.a.knowledge.includes('fact-dravaryn-public'));assert.ok(!s.actors.a.knowledge.includes('fact-lythria-academy'));
 assert.match(s.world.facts['fact-player-origin'].text,/Raised among the communities of Lythria/);assert.equal(s.actors.a.career,undefined);
 const q={requestId:'mixed-resident',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-populate',inputs:{location:'dravaryn-capital',count:1,race:'human',mixedHeritage:{race:'elf',expression:'low-light-vision'}}};
 const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));const id=r.result.world.population[0];assert.equal(r.state.actors[id].living.health.maxHp,100);assert.equal(r.state.actors[id].living.mixedHeritage.race,'elf');validate(r.state);assert.deepEqual(resolve(r.state,q,'gm').result,r.result);
});

test('registered mortal peoples and subtypes persist and participate in ordinary population generation and physiology without source catalogue edits',()=>{
 let s=start('dravaryn'),race='species-test-stonekin',subtype='test-stonekin-river',fact='fact-'+race,loc='dravaryn-capital';
 const gm=(n,intent,inputs,key)=>({requestId:key,campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,intent,inputs});
 const definition={name:'Stonekin (fixture people)',adultYears:22,typicalLifespan:140,startingAgeLimit:200,baseHP:135,kinetic:20,environment:10,functions:['climb-rock'],nativeWorld:'elyndra-world',fact,settlements:{[loc]:10000}};
 const inputs={entities:{[race]:{kind:'species',name:definition.name,summary:'Disposable test of newly established mortal people.',links:[]}},facts:{[fact]:{entityId:race,text:'Stonekin communities are established in Ironwatch.',kind:'fact',discovery:'narrative'}},mortalSpecies:{[race]:definition},mortalSubtypes:{[subtype]:{race,name:'River Stonekin',functions:['swim-current']}}};
 const q=gm(s,'gm-register',inputs,'register-new-people'),r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);
 assert.deepEqual(resolve(s,q,'gm').result,r.result);
 const duplicate=resolve(s,gm(s,'gm-register',{mortalSpecies:{[race]:definition}},'duplicate-people'),'gm');assert.equal(duplicate.result.status,'rejected');
 const bad=resolve(s,gm(s,'gm-register',{mortalSubtypes:{'invalid-winged':{race,name:'Unimplemented wings',functions:['flight']}}},'invalid-anatomy'),'gm');assert.equal(bad.result.status,'rejected');
 const request=gm(s,'gm-populate',{location:loc,count:1,race,subtype},'introduce-stonekin'),arrival=resolve(s,request,'gm');assert.equal(arrival.result.status,'committed',JSON.stringify(arrival.result));const actor=arrival.result.world.population[0];s=arrival.state;validate(s);
 const v=view(s,actor,'world');assert.equal(v.living.race.name,definition.name);assert.equal(v.living.health.maxHp,135);assert.deepEqual(v.living.race.naturalCapabilities,['climb-rock','swim-current']);assert.ok(s.lifecycles[actor].ageSeconds>=22*YEAR);assert.ok(s.actors[actor].knowledge.includes(fact));
 const random=gm(s,'gm-populate',{location:loc,count:3,race:'random'},'local-weighted-residents'),x=resolve(s,random,'gm'),y=resolve(structuredClone(s),random,'gm');
 assert.equal(x.result.status,'committed',JSON.stringify(x.result));assert.deepEqual(x.state,y.state);validate(x.state);
 assert.ok(x.result.world.population.some(a=>x.state.actors[a].living.race===race));assert.deepEqual(resolve(x.state,random,'gm').result,x.result);
 const other=resolve(s,gm(s,'gm-populate',{location:'lythria-capital',count:3,race:'random'},'distant-residents'),'gm');assert.equal(other.result.status,'committed');assert.ok(other.result.world.population.every(a=>other.state.actors[a].living.race!==race));validate(other.state);
});

test('mixed mortal communities are actual independent residents with shared institutions and locally known cultural facts',()=>{
 let s=start('dravaryn');const people=mortalCommunities.map(c=>'resident-'+c.id);
 assert.equal(new Set(people.map(id=>s.actors[id].living.race)).size,7);
 for(const c of mortalCommunities){
  const id='resident-'+c.id,a=s.actors[id],org='power-'+c.institution;
  assert.equal(a.location,c.region+'-capital');assert.equal(s.world.entities[c.id].kind,'community');assert.ok(a.knowledge.includes('fact-'+c.id));
  assert.equal(s.organisations[org].members[id].role,'member');assert.ok(a.career[c.profession].skills.includes(c.skill));assert.equal(a.career[c.profession].qualifications.length,0);
  assert.equal(a.living.development,undefined);
  const duty=s.targets[c.id+'-community-duty'];assert.deepEqual(duty.profession.requiresKnowledge,['fact-'+c.id]);assert.equal(duty.profession.employer,org);assert.equal(duty.affiliation.id,org);assert.ok(duty.profession.wage>0);
 }
 const c=mortalCommunities.find(c=>c.region==='dravaryn'),id='resident-'+c.id,org='power-'+c.institution,info='fact-'+c.id;
 assert.ok(s.actors.a.knowledge.includes(info));assert.ok(!s.actors.a.knowledge.includes('fact-tidehaven-lanternquay'));
 assert.ok(view(s,'a','player').localConversation.some(x=>x.npcId===id));assert.equal(s.actors[id].living.race,'orc');
 const before=s.actors[id].career[c.profession].cp;
 clock(s,Math.max(s.time,s.actors[id].agency.routine.nextAt));
 const q={...req(s,'npc-turn',id),actorId:id},r=resolve(s,q,'world');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,org+'-training');assert.equal(r.result.success,true);assert.equal(r.state.actors[id].career[c.profession].cp,before+1);validate(r.state);
 assert.deepEqual(resolve(r.state,q,'world').result,r.result);
 s=r.state;const travel=resolve(s,req(s,'move','road-dravaryn-valedorn'),'player');assert.equal(travel.result.status,'committed',JSON.stringify(travel.result));s=travel.state;
 const foreign='fact-highmere-reedwalk';assert.ok(!s.actors.a.knowledge.includes(foreign));const notice=resolve(s,req(s,'attempt','read-highmere-reedwalk-customs'),'player');assert.equal(notice.result.status,'committed',JSON.stringify(notice.result));assert.ok(notice.result.discovery.learned.includes(foreign));assert.ok(!notice.state.actors.a.knowledge.includes('fact-highmere-reedwalk-passage'));validate(notice.state);
});

test('experienced opening and seeded coherent random identity reuse actual historical careers and saved RNG',()=>{
 const options={campaignId:'experienced-opening',playerName:'Rin',region:'asteria',playerAge:28,seed:123456789,creation:{origin:'experienced-worker',profession:'workshop-service',skill:'inspection',discipline:'runic'}};
 const s=createStartingWorld(options);validate(s);assert.deepEqual(s.actors.a.career['workshop-service'],{cp:2,skills:['inspection'],qualifications:[],reputation:0});assert.equal(s.backgrounds.a.events[0].ageSeconds,26*31536000);assert.equal(s.backgrounds.a.careers['workshop-service'],'fact-player-origin');assert.equal(s.runic.a.order,0);assert.equal(s.economy.balances.a,12);assert.equal(s.organisations['power-glassleague'].members.a,undefined);assert.deepEqual(view(s,'a','player').background.careers,{'workshop-service':'fact-player-origin'});
 assert.throws(()=>createStartingWorld({...options,playerAge:18}),/experienced background/);assert.throws(()=>createStartingWorld({...options,region:'dravaryn'}),/experienced background/);
 const random={campaignId:'random-opening',playerName:'random',region:'random',playerAge:'random',seed:34567,creation:{origin:'random',race:'random',discipline:'random',upbringing:'random'}};
 const a=createStartingWorld(random),b=createStartingWorld(random);assert.deepEqual(a,b);validate(a);assert.notEqual(a.actors.a.living.name,'random');assert.ok(a.actors.a.knowledge.includes('fact-player-origin'));assert.ok(a.lifecycles.a.ageSeconds>=14*31536000);
 const forced=createStartingWorld({...random,creation:{...random.creation,origin:'experienced-worker',profession:'random'}});assert.ok(Object.keys(forced.actors.a.career).length===1);assert.ok(forced.backgrounds.a);validate(forced);
});

test('randomize everything creates a coherent ordinary identity with personal choice overrides and bounded experience',()=>{
 const options={campaignId:'all-random',seed:234987,creation:{randomize:true}};
 const s=createStartingWorld(options);assert.deepEqual(createStartingWorld(options),s);validate(s);
 assert.ok(s.actors.a.living.name);assert.ok(s.actors.a.living.gender);assert.ok(view(s,'a','player').persona.traits.length);assert.ok(s.actors.a.attribute>=10&&s.actors.a.attribute<=16);assert.ok(s.economy.balances.a>=6&&s.economy.balances.a<=24);
 const chosen={...options,playerName:'Chosen artisan',region:'asteria',playerAge:32,creation:{randomize:true,origin:'experienced-worker',race:'human',gender:'nonbinary',profession:'workshop-service',skill:'inspection',years:8,discipline:'none',family:'none',possessions:'none'}};
 const a=createStartingWorld(chosen);validate(a);assert.equal(a.actors.a.living.name,'Chosen artisan');assert.equal(a.actors.a.location,'asteria-capital');assert.equal(view(a,'a','player').living.gender,'nonbinary');assert.equal(a.actors.a.career['workshop-service'].cp,8);assert.equal(a.backgrounds.a.events[0].ageSeconds,24*YEAR);assert.deepEqual(a.actors.a.career['workshop-service'].qualifications,[]);
 assert.throws(()=>createStartingWorld({...chosen,playerAge:20}),/experienced years/);
 assert.throws(()=>createStartingWorld({...chosen,creation:{...chosen.creation,gender:' '}}),/gender/);
});

test('ordinary mixed-ancestry family opens as real independent parents and persistent personal possessions',()=>{
 const options={campaignId:'ordinary-family',playerName:'Aren Reed',region:'valedorn',playerAge:24,creation:{origin:'commoner',race:'human',mixedHeritage:{race:'beastfolk',subtype:'river-beastfolk',expression:'swim-current'},family:'local',possessions:'provisions'}};
 const s=createStartingWorld(options);validate(s);assert.deepEqual(createStartingWorld(options),s);
 const parents=s.kinship.a.parents;assert.equal(parents.length,2);assert.equal(s.actors[parents[0]].living.race,'human');assert.equal(s.actors[parents[1]].living.subtype,'river-beastfolk');assert.equal(s.actors[parents[0]].controller,'world');assert.equal(s.actors[parents[0]].agency.relationships.a.trust,35);
 assert.deepEqual(view(s,'a','player').kinship.parents,parents);assert.equal(view(s,'a','player').relatives.length,2);assert.equal(s.goods.stocks.a['highmere-grain'],2);assert.equal(s.economy.balances.a,12);assert.equal(view(s,'a','player').background.events.length,3);
 const talk=resolve(s,req(s,'interact','greet-'+parents[0]),'player');assert.equal(talk.result.status,'committed',JSON.stringify(talk.result));validate(talk.state);
 assert.throws(()=>createStartingWorld({...options,playerAge:79}),/living parent history/);
});
test('random identity respects explicit profession, experience and region constraints',()=>{
 const chosen={campaignId:'constrained-opening',playerName:'Aren Reed',region:'random',playerAge:'random',seed:13579,creation:{randomize:true,origin:'experienced-worker',profession:'workshop-service',skill:'inspection',years:16,priorInstitution:'power-glassleague',family:'none',possessions:'none'}};
 const s=createStartingWorld(chosen);assert.equal(s.actors.a.location,'asteria-capital');assert.ok(s.lifecycles.a.ageSeconds>=34*YEAR);assert.equal(s.actors.a.career['workshop-service'].cp,12);validate(s);
 assert.throws(()=>createStartingWorld({...chosen,playerAge:18}),/compatible starting ancestry|experienced/);
});


test('two named ordinary parents coexist with native covenant enrollment and retain actual independent dialogue',()=>{
 const options={campaignId:'named-covenant-family',playerName:'Aren Reed',region:'elaris',playerAge:24,creation:{origin:'commoner',race:'human',family:'local',parentNames:['Mara Reed','Ilan Reed'],discipline:'covenant'}};
 const s=createStartingWorld(options);validate(s);const parents=s.kinship.a.parents;assert.equal(parents.length,2);assert.deepEqual(parents.map(id=>s.actors[id].living.name),options.creation.parentNames);assert.ok(parents.every(id=>s.actors[id].living.race==='human'&&s.actors[id].controller==='world'));assert.ok(s.targets['root-offer-player-song']);assert.ok(s.covenant.a);assert.equal(view(s,'a','player').relatives.length,2);
 let n=s;for(const id of parents){assert.ok(n.targets['greet-'+id]);const r=resolve(n,req(n,'interact','greet-'+id),'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));n=r.state;}validate(n);
 assert.throws(()=>createStartingWorld({...options,creation:{...options.creation,parentNames:['One','Two','Three']}}),/living parent history/);
});
test('local household conversation survives Mysticism enrollment',()=>{
 const s=createStartingWorld({campaignId:'named-sacred-family',playerName:'Rin',region:'valedorn',playerAge:24,creation:{origin:'commoner',family:'local',parentNames:['Mara'],discipline:'mysticism'}});validate(s);const parent=s.kinship.a.parents[0];assert.equal(s.actors[parent].living.name,'Mara');assert.ok(s.targets['hearth-answer-player']);assert.ok(s.targets['greet-'+parent]);const r=resolve(s,req(s,'interact','greet-'+parent),'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));validate(r.state);
});


test('experienced member begins with real local affiliation, prior demonstrated workmanship and an independent colleague, not a licence',()=>{
 const options={campaignId:'experienced-member',playerName:'Rin Slate',region:'random',playerAge:32,creation:{origin:'experienced-worker',priorInstitution:'power-herbalcompact',priorPractice:'skilled',years:7,discipline:'none',possessions:'provisions'}};
 const s=createStartingWorld(options);validate(s);const org='power-herbalcompact',worker=org+'-worker',career=s.actors.a.career['workshop-service'];
 assert.equal(s.actors.a.location,'elaris-capital');assert.equal(career.cp,7);assert.equal(career.mastery.inspection,20);assert.deepEqual(career.qualifications,[]);assert.equal(s.organisations[org].members.a.role,'member');assert.equal(s.organisations[org].members.a.standing,1);assert.equal(s.backgrounds.a.memberships[org],'fact-player-affiliation');assert.ok(s.actors.a.knowledge.includes('fact-'+org));assert.ok(s.actors.a.knowledge.includes('fact-'+worker+'-biography'));assert.equal(s.actors[worker].agency.relationships.a.trust,15);assert.ok(s.actors[worker].knowledge.includes('fact-player-affiliation'));assert.equal(s.goods.stocks.a['highmere-grain'],2);assert.equal(s.economy.balances.a,12);
 const talk=resolve(s,req(s,'interact','greet-'+worker),'player');assert.equal(talk.result.status,'committed',JSON.stringify(talk.result));
 const exam=resolve(talk.state,req(talk.state,'qualify',org+'-exam'),'player');assert.equal(exam.result.status,'committed',JSON.stringify(exam.result));assert.equal(exam.result.success,true);assert.ok(exam.state.actors.a.career['workshop-service'].qualifications.includes('workshop-service-competency'));validate(exam.state);
 const leave=resolve(exam.state,req(exam.state,'leave','leave-'+org),'player');assert.equal(leave.result.status,'committed',JSON.stringify(leave.result));assert.equal(leave.state.organisations[org].members.a,undefined);assert.equal(leave.state.backgrounds.a.memberships[org],'fact-player-affiliation');validate(leave.state);
 assert.throws(()=>createStartingWorld({...options,region:'asteria'}),/historical institution/);assert.throws(()=>createStartingWorld({...options,creation:{...options.creation,profession:'commerce'}}),/historical institution/);assert.throws(()=>createStartingWorld({...options,creation:{...options.creation,priorPractice:'master'}}),/historical practice/);
});


test('introductory Soul origin uses actual native actions, persistent receipts and known historical facts',()=>{
 const options={campaignId:'native-soul-history',playerName:'Rin',region:'valedorn',playerAge:28,creation:{origin:'commoner',discipline:'soul',nativeHistory:'introductory'}};
 const s=createStartingWorld(options);validate(s);assert.ok(s.backgrounds.a?.events.length);const events=s.backgrounds.a.events.filter(e=>e.fact.startsWith('fact-player-native-'));assert.ok(events.length>=1&&events.length<=3);
 for(const e of events){const id=e.fact.replace('fact-player-native-','foundation-player-native-');assert.ok(s.history[id]);assert.ok(s.actors.a.knowledge.includes(e.fact));assert.match(s.world.facts[e.fact].text,new RegExp(id));}
 assert.ok(s.souls.a);assert.deepEqual(createStartingWorld(options),s);
 assert.throws(()=>createStartingWorld({...options,playerAge:12}),/native history/);
 assert.throws(()=>createStartingWorld({...options,creation:{...options.creation,discipline:'none'}}),/native history/);
});
test('introductory Martial history preserves professional biography and resolves ordinary conditioning without granting a rank',()=>{
 const s=createStartingWorld({campaignId:'native-martial-history',playerName:'Aren',region:'dravaryn',playerAge:30,creation:{origin:'experienced-worker',profession:'field-service',skill:'patrol',discipline:'martial',nativeHistory:'introductory'}});validate(s);assert.equal(s.actors.a.career['field-service'].cp,2);assert.ok(s.backgrounds.a.events.some(e=>e.fact==='fact-player-origin'));assert.ok(s.backgrounds.a.events.some(e=>e.fact==='fact-player-native-0'));assert.ok(s.martial.a.training.flesh>0||s.history['foundation-player-native-0'].result.success===false);assert.ok(s.history['foundation-player-native-0']);
 assert.throws(()=>createStartingWorld({campaignId:'wrong-native-region',playerName:'Rin',region:'lythria',playerAge:28,creation:{origin:'commoner',discipline:'martial',nativeHistory:'introductory'}}),/native history/);
});


test('Arcane opening pays ordinary academy tuition, travels and attempts native ignition through actual receipts',()=>{
 const options={campaignId:'native-arcane-history',playerName:'Rin',region:'lythria',playerAge:28,creation:{origin:'commoner',discipline:'arcane',nativeHistory:'experienced'}};
 const s=createStartingWorld(options);validate(s);assert.equal(s.actors.a.location,'lythria-capital');assert.equal(s.economy.balances.a,11);assert.equal(s.organisations['lythria-academy'].members.a.role,'member');assert.equal(s.history['foundation-player-native-1'].result.institution.admission.path,'open');assert.ok(s.history['foundation-player-native-2']);assert.ok(s.backgrounds.a.events.some(e=>e.fact==='fact-player-native-2'));assert.ok(s.arcane.a.circle>=-1);
});
test('sacred opening petitions the actual patron without manufacturing approval or assigning a consecration',()=>{
 const s=createStartingWorld({campaignId:'native-mystic-history',playerName:'Rin',region:'valedorn',playerAge:28,creation:{origin:'commoner',discipline:'mysticism',nativeHistory:'experienced'}});validate(s);
 assert.ok(s.history['foundation-player-native-0']);assert.ok(s.actors.a.knowledge.includes('fact-sacred-site-hearth'));
 assert.ok(s.history['foundation-player-native-1']);const m=s.mysticism.a;
 if(m.proofs.length){assert.ok(Object.values(s.history).some(h=>h.result.npcAction?.targetId==='hearth-answer-player'&&h.result.success));assert.ok(Object.values(s.history).some(h=>h.result.mysticismCultivation?.kind==='commune'&&h.result.success)||s.mysticismRequests.a.status==='spent');}
 assert.throws(()=>createStartingWorld({campaignId:'invalid-sacred-region',playerName:'Rin',region:'dravaryn',playerAge:28,creation:{origin:'commoner',discipline:'mysticism',nativeHistory:'introductory'}}),/native history/);
});


test('G03 ordinary livelihood: public charter, earned qualification and wages, trade, dialogue and persistent provider receipts',async()=>{
 let s=start(),providerRevision=0,writes=0;
 const provider={read:async()=>({revision:String(providerRevision),text:JSON.stringify(s)}),replace:async(rev,before,after)=>{assert.equal(rev,String(providerRevision));assert.equal(before,JSON.stringify(s));s=JSON.parse(after);providerRevision++;writes++;}};
 const org='power-graincompact',item='highmere-grain',npc='merchant-grain-road',startCoins=s.economy.balances.a,startTime=s.time;
 assert.equal(startCoins,12);assert.equal(s.actors.a.career,undefined);
 const options=async()=>inspectLocalGameplay(await provider.read(),s.campaignId,'player','a').options;
 const act=async(intent,targetId,inputs,worldTurns=0)=>{const q={...req(s,intent,targetId),...(inputs?{inputs}:{})},out=await executeGameplay(provider,q,'player',{worldTurns});assert.equal(out.status,'committed',JSON.stringify(out));return {out,q};};
 const known=()=>s.actors.a.knowledge;
 const notice='notice-'+org,quote='notice-grain-road-valedorn';
 assert.ok((await options()).some(x=>x.targetId===notice));assert.ok(!known().includes('fact-'+org));
 const rng=s.rng;const learned=await act('attempt',notice);assert.equal(learned.out.success,true);assert.equal(s.rng,rng);assert.ok(known().includes('fact-'+org));assert.equal(s.targets[notice].context.uses,1);
 assert.ok(!(await options()).some(x=>x.targetId===notice));const snap=await provider.read();assert.deepEqual(await executeGameplay(provider,learned.q,'player',{worldTurns:5}),learned.out);assert.deepEqual(await provider.read(),snap);
 assert.ok(inspectInstitutions(await provider.read(),s.campaignId,'player','a').institutionalOptions.some(x=>x.targetId==='join-'+org));
 await act('join','join-'+org);
 for(let i=0;i<12&&!(await options()).some(x=>x.targetId===org+'-exam');i++)await act('apprentice',org+'-training');
 assert.ok((await options()).some(x=>x.targetId===org+'-exam'),'training must lead to real qualification eligibility');
 await act('qualify',org+'-exam');assert.ok(s.actors.a.career.commerce.qualifications.includes('commerce-competency'));
 const wage=await act('work',org+'-assignment');assert.equal(wage.out.success,true);assert.equal(s.economy.balances.a,startCoins+3);assert.ok(s.organisations[org].objectives.charter.progress>0);
 await act('attempt',quote);assert.ok(known().includes('fact-grain-road'));
 const greeting=await act('interact','greet-'+npc,{purpose:'converse',utterance:'Good morning. I am starting out in the grain trade.'});assert.equal(greeting.out.social.outcome,'welcomed');assert.equal(s.actors[npc].agency.relationships.a.trust,1);
 const relationship=await act('interact','greet-'+npc,{purpose:'converse',utterance:'I hope we can do business again in future.'});assert.equal(relationship.out.social.outcome,'welcomed');assert.equal(s.actors[npc].agency.relationships.a.trust,1);
 const beforeTrade=s.economy.balances.a,source=s.goods.stocks['market-valedorn'][item],dest=s.goods.stocks['market-dravaryn'][item]??0;
 const sum=()=>s.economy.balances.a+s.economy.balances['market-valedorn']+s.economy.balances['market-dravaryn'],total=sum();
 const beforeMastery=s.actors.a.career.commerce.mastery.accounting,beforeCP=s.actors.a.career.commerce.cp,beforeRep=s.actors.a.career.commerce.reputation;
 const buy=await act('buy','grain-road-buy');assert.equal(s.economy.balances.a,beforeTrade-3);assert.equal(s.goods.stocks.a[item],2);assert.equal(s.goods.stocks['market-valedorn'][item],source-2);
 assert.ok(buy.out.action.windows.some(x=>x.rows.some(y=>y.label==='accounting mastery'||y.label==='accounting · experience')));
 await act('move','road-valedorn-dravaryn');assert.equal(s.actors.a.location,'dravaryn-capital');
 const sale=await act('sell','grain-road-sell');assert.equal(s.economy.balances.a,beforeTrade+4);assert.equal(s.goods.stocks['market-dravaryn'][item],dest+2);assert.equal(s.goods.stocks.a[item],undefined);
 assert.equal(sum(),total);assert.ok(s.actors.a.career.commerce.mastery.accounting>beforeMastery);assert.equal(s.actors.a.career.commerce.cp,beforeCP);assert.equal(s.actors.a.career.commerce.reputation,beforeRep);
 const afterSale=await provider.read();assert.deepEqual(await executeGameplay(provider,sale.q,'player',{worldTurns:5}),sale.out);assert.deepEqual(await provider.read(),afterSale);
 const record=inspectGameplay(await provider.read(),s.campaignId,'player','a',{records:['skills','commerce']});assert.ok(record.status.windows.find(x=>x.kind==='skills').rows.some(x=>x.label==='accounting'));
 assert.ok(s.time>startTime);assert.equal(inspectGameplay(await provider.read(),s.campaignId,'player','a').recentDialogue.at(-1).utterance,relationship.out.social.dialogue.utterance);
 const beforeWorld=s.revision,arrival=await act('move','road-dravaryn-valedorn',undefined,1);assert.ok(s.revision>beforeWorld+1);assert.ok(s.actors[npc].agency.relationships.a.trust>=1);
 const saved=await provider.read(),count=writes;assert.deepEqual(await executeGameplay(provider,arrival.q,'player',{worldTurns:5}),arrival.out);assert.deepEqual(await provider.read(),saved);assert.equal(writes,count);validate(s);
});


test('G03 academy: earn faculty confidence, secure a real lesson and develop Arcane principles through the gameplay host',async()=>{
 let s=createStartingWorld({campaignId:'academy-journey',playerName:'Iri',region:'lythria',playerAge:19,creation:{origin:'prospective-scholar',discipline:'arcane'}}),revision=0;
 const provider={read:async()=>({revision:String(revision),text:JSON.stringify(s)}),replace:async(rev,before,after)=>{assert.equal(rev,String(revision));assert.equal(before,JSON.stringify(s));s=JSON.parse(after);revision++;}};
 const academy='lythria-academy',lesson='lythria-faculty-lesson',mentor='lythria-professor';
 const act=async(intent,targetId,inputs)=>{const q={...req(s,intent,targetId),...(inputs?{inputs}:{})},out=await executeGameplay(provider,q,'player',{worldTurns:0});assert.equal(out.status,'committed',JSON.stringify(out));return {q,out};};
 const projection=async()=>inspectGameplay(await provider.read(),s.campaignId,'player','a');
 const coins=s.economy.balances.a;
 assert.equal(coins,12);assert.equal(s.arcane.a.circle,-1);assert.equal(s.actors.a.career,undefined);
 await act('move','road-lythria-academy');await act('join','join-'+academy);assert.equal(s.economy.balances.a,coins-1);
 const unready=await provider.read(),early=await executeGameplay(provider,req(s,'cultivate-runic','lythria-runic-study'),'player',{worldTurns:0});assert.equal(early.status,'rejected');assert.deepEqual(await provider.read(),unready);
 assert.ok(!(await projection()).mentorshipOptions?.some(x=>x.targetId===lesson));
 const premature={...req(s,'apprentice',lesson)};assert.equal((await executeGameplay(provider,premature,'player',{worldTurns:0})).status,'rejected');
 const ask={purpose:'request-mentorship',target:lesson,utterance:'Would you consider supervising my research?'};
 for(let i=0;i<9&&((s.actors.a.career?.scholarship?.mastery?.research??0)<20||s.organisations[academy].members.a.standing<4);i++){
  if((s.actors.a.career?.scholarship?.mastery?.research??0)<20)await act('apprentice','lythria-research-apprentice');
  else await act('work','lythria-study-duty');
 }
 assert.ok(s.actors.a.career.scholarship.mastery.research>=20);assert.ok(s.organisations[academy].members.a.standing>=4);
 const option=(await projection()).mentorshipOptions.find(x=>x.targetId===lesson);assert.equal(option.conversationTarget,'greet-'+mentor);
 const granted=await act('interact',option.conversationTarget,ask);assert.equal(granted.out.social.outcome,'accepted');assert.equal((await projection()).mentorships.find(x=>x.id===granted.q.requestId).status,'active');
 const before=s.actors.a.career.scholarship.mastery.research,paid=s.economy.balances.a;
 const taught=await act('apprentice',lesson);assert.equal(taught.out.success,true);assert.equal(s.economy.balances.a,paid-1);assert.ok(s.actors.a.career.scholarship.mastery.research>before);assert.equal((await projection()).mentorships.find(x=>x.id===granted.q.requestId).status,'completed');
 const retry=await provider.read();assert.deepEqual(await executeGameplay(provider,taught.q,'player',{worldTurns:5}),taught.out);assert.deepEqual(await provider.read(),retry);
 for(let i=0;i<8&&s.arcane.a.circle<0;i++)await act('cultivate-arcane','lythria-arcane-ignite');
 assert.equal(s.arcane.a.circle,0);assert.ok(s.arcane.a.open.includes('core'));
 for(const [subject,target] of [['light','lythria-arcane-essence'],['lance','lythria-arcane-form']]){
  const required=s.arcaneLaws[s.arcane.a.law].principles[subject].study;
  for(let i=0;i<12&&(s.arcane.a.study[subject]??0)<required;i++)await act('cultivate-arcane',target);
  assert.ok(s.arcane.a.study[subject]>=required);
 }
 for(let i=0;i<8&&!s.arcane.a.spells['academy-luminous-lance'];i++)await act('cultivate-arcane','lythria-arcane-weave');
 assert.ok(s.arcane.a.spells['academy-luminous-lance']);assert.equal(s.arcane.a.circle,0);
 // A second discipline is not assigned at creation or by a GM patch.
 const progression=async()=>inspectProgression(await provider.read(),s.campaignId,'player','a').options;
 assert.equal(s.runic?.a,undefined);const nativeBefore=structuredClone(s.arcane.a),potentialBefore=structuredClone(s.actors.a.living.development.potential);
 const choices=await progression(),runic=choices.find(x=>x.targetId==='lythria-runic-study');
 assert.ok(runic);assert.equal(runic.source,'academic-enrollment');assert.ok(choices.some(x=>x.targetId==='lythria-arcane-practice'));
 const beforeEnroll=await provider.read();assert.deepEqual(await progression(),choices);assert.deepEqual(await provider.read(),beforeEnroll);
 const registered=await act(runic.intent,runic.targetId);assert.equal(s.runic.a.order,0);assert.deepEqual(s.arcane.a,nativeBefore);
 for(const p of potentialBefore)assert.deepEqual(s.actors.a.living.development.potential.find(x=>x.group===p.group),p);
 const learnedGroups=structuredClone(s.actors.a.living.development.potential),afterEnroll=await provider.read();
 assert.deepEqual(await executeGameplay(provider,registered.q,'player',{worldTurns:5}),registered.out);assert.deepEqual(await provider.read(),afterEnroll);
 for(let j=0;j<8&&!s.runic.a.study['structure-bind'];j++)await act('cultivate-runic','lythria-runic-study');
 assert.ok(s.runic.a.study['structure-bind']>0);assert.deepEqual(s.actors.a.living.development.potential,learnedGroups);
 assert.ok(!(await progression()).some(x=>x.source==='academic-enrollment'&&x.discipline==='runic'));
 assert.ok(s.economy.balances.a>=0);assert.ok(s.actors.a.mana>=0);validate(s);
});


test('fresh local institutions expose earned charters, paid public service and ordinary player founding',()=>{
 let s=start();const actor='a',principal='player',region='valedorn',source='guild-scholars';
 for(const r of regions){const guild=s.targets['charter-'+r.id+'-guild'],noble=s.targets['charter-'+r.id+'-noble-house'];assert.equal(guild.organisation.id,r.id);assert.equal(noble.organisation.founding.kind,'noble-house');assert.ok(s.organisations[noble.organisation.founding.recognition.source].objectives['public-service-review']);}
 const initial=inspectCivicOrders(s,actor,principal);assert.ok(initial.charters.some(x=>x.targetId==='charter-valedorn-guild'));assert.ok(initial.charters.some(x=>x.targetId==='charter-valedorn-noble-house'));assert.ok(!initial.charters.some(x=>x.registrar==='lythria'));
 const target='charter-valedorn-guild',inputs={founding:{name:'Highmere Lanterns',capital:16,open:true}};
 assert.equal(inspectOrganisationAction(s,actor,principal,target,'found',inputs).reason,'funds');
 s.actors.a.attribute=100;const perform=(intent,targetId,inputs)=>{const q={...req(s,intent,targetId),...(inputs?{inputs}:{})},out=resolve(s,q,principal);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;return out.result;};
 const notice=resolve(s,{campaignId:s.campaignId,requestId:'test-charter-notice',expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-'+source]}},'gm');assert.equal(notice.result.status,'committed');s=notice.state;
 perform('join','join-'+source);
 const coins=s.economy.balances.a,treasury=s.economy.balances[source];
 for(let i=0;i<3;i++)perform('work',source+'-public-review');
 assert.equal(s.organisations[source].objectives['public-service-review'].progress,3);assert.equal(s.organisations[source].members.a.standing,15);assert.equal(s.economy.balances.a,coins+6);assert.equal(s.economy.balances[source],treasury-6);
 const preview=inspectOrganisationAction(s,actor,principal,target,'found',inputs);assert.equal(preview.ready,true,JSON.stringify(preview));const prior=s.economy.balances[region],result=perform('found',target,preview.inputs),id=result.institution.id;
 assert.equal(s.economy.balances[region],prior+2);assert.equal(s.economy.balances[id],16);assert.equal(s.organisations[id].members.a.role,'leader');assert.equal(s.economy.balances.a,coins+6-18);validate(s);
});


// A real existing competition, with independently selected rather than
// individually scripted contest actions, and a player-visible public result.
test('G03 independent rivals: willing students choose supervised competition and publish earned standing',()=>{
 let s=start('valedorn');s.time=3600;
 const match='valedorn-opening-bout',m=s.arenaMatches[match],[a,b]=m.participants;
 const travel=resolve(s,req(s,'move','road-valedorn-academy'),'player');assert.equal(travel.result.status,'committed',JSON.stringify(travel.result));s=travel.state;
 const snapshot=()=>({revision:String(s.revision),text:JSON.stringify(s)}),records=()=>inspectGameplay(snapshot(),s.campaignId,'player','a',{records:['arena','arena-ranking']});
 assert.ok(!records().status.windows.some(x=>x.kind==='arena'));
 const reveal=resolve(s,{requestId:'published-arena-notice',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[ARENA_FACT]}},'gm');assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;
 // Only the public contest is being exercised; retain all actual native
 // attributes, resources and participant personalities from the opening.
 for(const actor of [a,b]){isolateRecruitment(s,actor);s.actors[actor].agency.goals=[];s.actors[actor].agency.routine.nextAt=s.time;}
 const turn=actor=>{s.actors[actor].agency.routine.nextAt=s.time;const q={...req(s,'npc-turn',actor),actorId:actor},r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;assert.deepEqual(resolve(s,q,'world'),r);return r.result;};
 const before=structuredClone(s),cautious=structuredClone(s);cautious.actors[a].agency.personality.ambition=0;cautious.actors[a].agency.personality.caution=100;
 const refusal=resolve(cautious,{...req(cautious,'npc-turn',a),actorId:a},'world');assert.equal(refusal.state.arenaMatches[match].accepted[a],undefined);
 assert.equal(turn(a).arena.status,'offered');assert.equal(turn(b).arena.status,'ready');
 const first=turn(a),second=turn(b);assert.equal(first.arena.kind,'strike');assert.equal(second.arena.status,'complete');
 assert.equal(s.actors[a].mana,before.actors[a].mana-1);assert.equal(s.actors[b].mana,before.actors[b].mana-1);
 assert.equal(s.actors[a].living.health.hp,before.actors[a].living.health.hp-second.combat.damage);assert.equal(s.actors[b].living.health.hp,before.actors[b].living.health.hp-first.combat.damage);
 const final=records(),board=final.status.windows.find(x=>x.kind==='arena-ranking');assert.ok(board);assert.ok(board.rows.some(x=>x.label.includes(s.actors[a].living.name)));assert.ok(board.rows.some(x=>x.label.includes(s.actors[b].living.name)));
 assert.equal(view(s,'a','player').arenaOptions,undefined);assert.equal(view(s,'a','player').agency,undefined);assert.equal(view(s,'a','player').arenaRanking.length,2);validate(s);
});

test('world-first opening retains a GM-filled history before any character identity is selected',()=>{
 const draft=prepareStartingWorld({campaignId:'world-first-test',seed:489137,worldRegion:'asteria',physicalEndurance:false});
 const s=draft.state;validate(s);assert.equal(s.actors.a.living.name,'Reserved player slot');assert.equal(s.world.entities['person-player'],undefined);assert.ok(Object.keys(s.actors).some(id=>id.startsWith('seeded-')));assert.ok(Object.keys(s.organisations).length>40);assert.ok(s.transmutation['power-grovekeepers-worker']);assert.ok(s.mysticismSites['sacred-site-hearth-chapel']);
 const elder={controller:'world',location:'asteria-capital',mana:100,attribute:25,proficiency:2,knowledge:['fact-world-first-elder'],living:{name:'Soren',origin:'mortal',health:{hp:100,maxHp:100,injuries:[]}},agency:{personality:{ambition:80,diligence:80,caution:50,compassion:50,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'trusted',routine:{interval:3600,nextAt:s.time+3600}}};
 const inputs={actors:{'world-first-elder':elder},entities:{'person-world-first-elder':{kind:'person',name:'Soren',summary:'An established local cultivator',links:[{kind:'actor',id:'world-first-elder'},{kind:'entity',id:'asteria-capital'}]}},facts:{'fact-world-first-elder':{entityId:'person-world-first-elder',kind:'fact',discovery:'narrative',text:'Soren practised Arcane ignition in earlier life.'}},lifecycles:{'world-first-elder':{ageSeconds:40*31536000}},targets:{'world-first-ignition':{location:'asteria-capital',progress:0,arcane:{law:'foundation-arcane',kind:'ignite',seconds:300,dc:1}}},arcaneEnroll:{'world-first-elder':{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:'C'}}},historicalTraining:{'world-first-elder':{fact:'fact-world-first-elder',steps:[{targetId:'world-first-ignition',attempts:4}]}}};
 const request={requestId:'pre-character-elder',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};
 const historical=structuredClone(draft);delete historical.state.embodiedAscension;const old=JSON.stringify(historical);
 assert.throws(()=>fillStartingWorld(historical,request),/legacy-embodiment/);
 assert.throws(()=>finishStartingWorld(historical,{playerName:'Mira',region:'asteria'}),/legacy-embodiment/);
 assert.equal(JSON.stringify(historical),old);
 const filled=fillStartingWorld(draft,request);assert.equal(filled.result.status,'committed',JSON.stringify(filled.result));assert.equal(filled.draft.state.arcane['world-first-elder'].circle,0);assert.equal(filled.draft.state.time,s.time);assert.equal(s.actors['world-first-elder'],undefined);
 assert.deepEqual(fillStartingWorld(filled.draft,request),filled);
 const linked=fillStartingWorld(filled.draft,{...request,requestId:'historical-known-world',intent:'gm-reveal',expectedRevision:filled.draft.state.revision,inputs:{actorId:'world-first-elder',facts:['fact-asteria-public']}});assert.equal(linked.result.status,'committed',JSON.stringify(linked.result));assert.ok(linked.draft.state.actors['world-first-elder'].knowledge.includes('fact-asteria-public'));assert.equal(linked.draft.state.time,s.time);assert.ok(!filled.draft.state.actors['world-first-elder'].knowledge.includes('fact-asteria-public'));
 assert.throws(()=>fillStartingWorld(filled.draft,{...request,requestId:'reserved-player',expectedRevision:filled.draft.state.revision,inputs:{arcaneEnroll:{a:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane']}}}}}),/reserved player/);
 const a=finishStartingWorld(filled.draft,{playerName:'Mira',region:'lythria',playerAge:22,creation:{origin:'commoner',race:'human',family:'none',discipline:'none'}});
 assert.equal(a.actors.a.living.name,'Mira');assert.equal(a.actors.a.location,'lythria-capital');assert.deepEqual(a.arcane['world-first-elder'],filled.draft.state.arcane['world-first-elder']);assert.deepEqual(a.actors['world-first-elder'],filled.draft.state.actors['world-first-elder']);assert.deepEqual(a.world.facts['fact-world-first-elder'],filled.draft.state.world.facts['fact-world-first-elder']);assert.equal(a.world.facts['fact-seeded-world-origin'].text,filled.draft.state.world.facts['fact-seeded-world-origin'].text);validate(a);
 assert.equal(filled.draft.state.world.entities['person-player'],undefined);
 const catalog=establishedOpeningOptions(filled.draft.state),local=catalog.jobs.find(j=>j.id==='seeded-frontier-1-guild');assert.ok(local);
 const worker=finishStartingWorld(filled.draft,{playerName:'Local artisan',location:local.location,playerAge:26,creation:{origin:'experienced-worker',race:'human',family:'none',discipline:'none',priorInstitution:local.id,profession:local.profession,skill:local.skill,years:4}});
 assert.equal(worker.actors.a.location,local.location);assert.equal(worker.organisations[local.id].members.a.role,local.role);assert.equal(worker.actors.a.career[local.profession].cp,4);assert.ok(worker.actors.a.knowledge.includes(local.contact));assert.equal(worker.economy.balances[local.id],filled.draft.state.economy.balances[local.id]);assert.ok(worker.actors[local.colleague].knowledge.includes('fact-player-affiliation'));assert.equal(worker.actors['opening-neighbour-1'],undefined);validate(worker);
 const localStudy=catalog.training.find(x=>x.location===local.location&&x.discipline==='arcane'&&x.kind==='ignite')??catalog.training.find(x=>x.discipline==='arcane'&&x.kind==='ignite'&&x.location.startsWith('seeded-'));assert.ok(localStudy);
 const trained=finishStartingWorld(filled.draft,{playerName:'Local student',location:localStudy.location,playerAge:26,creation:{origin:'commoner',race:'human',family:'none',discipline:'arcane',nativeTraining:[localStudy.targetId]}});
 const nativeReceipt=trained.history['foundation-player-native-0'].result;assert.equal(nativeReceipt.status,'committed');assert.equal(trained.arcane.a.circle,nativeReceipt.success?0:-1);assert.ok(trained.backgrounds.a.events.some(x=>x.fact==='fact-player-native-0'));assert.equal(trained.actors.a.location,localStudy.location);assert.deepEqual(trained.arcane['world-first-elder'],filled.draft.state.arcane['world-first-elder']);validate(trained);
 assert.throws(()=>finishStartingWorld(filled.draft,{playerName:'Remote student',location:'lythria-capital',playerAge:26,creation:{origin:'commoner',race:'human',discipline:'arcane',nativeTraining:[localStudy.targetId]}}),/training sequence/);
 // Direct pre-play attainment uses the same native owner as a newly
 // authored NPC, without simulating the player's earlier lifetime.
 const directOptions={playerName:'Established traveller',region:'dravaryn',playerAge:30,creation:{origin:'commoner',race:'human',family:'none',discipline:'martial'}};
 const base=finishStartingWorld(filled.draft,directOptions);
 const direct=finishStartingWorld(filled.draft,{...directOptions,creation:{...directOptions.creation,historicalAttainment:{native:{martial:{realm:6,vital:10}}}}});
 assert.equal(direct.time,base.time);assert.equal(direct.rng,base.rng);assert.equal(direct.martial.a.awake,true);assert.equal(direct.martial.a.vital,10);assert.ok(direct.actors.a.living.health.maxHp>base.actors.a.living.health.maxHp);assert.ok(direct.backgrounds.a.events.some(x=>x.fact==='fact-player-native-attainment'));assert.ok(direct.actors.a.knowledge.includes('fact-player-native-attainment'));assert.ok(!Object.keys(direct.history).some(k=>k.startsWith('foundation-player-native-0')));assert.deepEqual(direct.actors['world-first-elder'],base.actors['world-first-elder']);validate(direct);
 assert.throws(()=>finishStartingWorld(filled.draft,{...directOptions,creation:{...directOptions.creation,historicalAttainment:{native:{soul:{stage:2}}}}}),/invalid direct historical character attainment/);
 assert.throws(()=>finishStartingWorld(filled.draft,{...directOptions,creation:{...directOptions.creation,historicalAttainment:{native:{martial:{realm:99}}}}}),/historical Martial/);
 // Known historical teaching may support an actual native repertoire. A
 // newly authored narrative landmark is not a live discovery receipt.
 const anchor='historical-opening-anchor',anchorFact='fact-'+anchor;
 const landmark=fillStartingWorld(filled.draft,{...request,requestId:'historical-opening-landmark',expectedRevision:filled.draft.state.revision,inputs:{entities:{[anchor]:{kind:'object',name:'Old survey marker',summary:'A landmark known to local spatial surveyors.',links:[{kind:'entity',id:'asteria-capital'}]}},facts:{[anchorFact]:{entityId:anchor,text:'The old marker was surveyed by local spatial practitioners.',kind:'fact',discovery:'narrative'}},dimensionalAnchors:{[anchor]:{law:'foundation-dimensional',location:'asteria-capital',fact:anchorFact}}}});
 assert.equal(landmark.result.status,'committed',JSON.stringify(landmark.result));
 const biography='Mira studied spatial folding and surveyed the old marker during her years of local work.';
 const history={native:{dimensional:{attainment:5,anchors:[anchor],sru:12}},biography,knownFacts:[anchorFact]};
 const spatialOptions={playerName:'Mira',region:'asteria',playerAge:30,creation:{origin:'commoner',race:'human',family:'none',discipline:'dimensional',historicalAttainment:history}};
 const spatial=finishStartingWorld(landmark.draft,spatialOptions);assert.equal(spatial.time,landmark.draft.state.time);assert.deepEqual(spatial.dimensional.a.anchors,[anchor]);assert.equal(spatial.dimensional.a.sru,12);assert.ok(spatial.actors.a.knowledge.includes(anchorFact));assert.equal(spatial.world.facts['fact-player-native-attainment'].text,biography);validate(spatial);
 assert.throws(()=>finishStartingWorld(landmark.draft,{...spatialOptions,creation:{...spatialOptions.creation,historicalAttainment:{...history,knownFacts:[]}}}),/unknown historical spatial anchor/);
 assert.throws(()=>finishStartingWorld(landmark.draft,{...spatialOptions,creation:{...spatialOptions.creation,historicalAttainment:{...history,knownFacts:['fact-continental-spatial-anchor-valedorn']}}}),/invalid direct historical character attainment/);
 assert.equal(filled.draft.state.actors.a.living.name,'Reserved player slot');
 // Ordinary historical possessions and personal wealth are starting
 // identity, not market transactions or a grant to an existing actor.
 const assetOptions={playerName:'Travelling artisan',region:'asteria',playerAge:28,creation:{origin:'commoner',race:'human',family:'none',discipline:'none',possessions:'none',historicalAttainment:{coins:34,stock:{'highmere-grain':3},biography:'Saved money and provisions during earlier work.'}}};
 const assets=finishStartingWorld(filled.draft,assetOptions);assert.equal(assets.time,filled.draft.state.time);assert.equal(assets.economy.balances.a,34);assert.deepEqual(assets.goods.stocks.a,{'highmere-grain':3});assert.deepEqual(assets.actors['world-first-elder'],filled.draft.state.actors['world-first-elder']);assert.ok(assets.backgrounds.a.events.some(x=>x.fact==='fact-player-native-attainment'));validate(assets);
 assert.throws(()=>finishStartingWorld(filled.draft,{...assetOptions,creation:{...assetOptions.creation,historicalAttainment:{coins:-1}}}),/invalid historical personal wealth/);
 assert.throws(()=>finishStartingWorld(filled.draft,{...assetOptions,creation:{...assetOptions.creation,historicalAttainment:{stock:{'nonexistent-item':1}}}}),/invalid historical possessions/);
 assert.throws(()=>finishStartingWorld(filled.draft,{...assetOptions,creation:{...assetOptions.creation,possessions:'provisions'}}),/invalid direct historical character attainment/);
 const live=resolve(assets,{requestId:'historical-wealth-overwrite',campaignId:assets.campaignId,expectedRevision:assets.revision,rulesVersion:assets.rulesVersion,intent:'gm-register',inputs:{historicalAttainment:{a:{fact:'fact-player-native-attainment',coins:1000}}}},'gm');
 assert.equal(live.result.status,'rejected');assert.equal(live.state,assets);assert.equal(assets.economy.balances.a,34);
 const family=catalog.families.find(f=>f.id==='house-seeded-lineage'),parent=family.parents.find(p=>p.id==='seeded-lineage-head');assert.ok(parent);
 const child=finishStartingWorld(filled.draft,{playerName:'Young descendant',location:parent.location,playerAge:2,creation:{origin:'noble-descendant',house:family.id,parents:[parent.id],race:'human',discipline:'none'}});
 assert.deepEqual(child.kinship.a.parents,[parent.id]);assert.deepEqual(child.kinship.a.houses,[family.id]);assert.equal(child.actors.a.location,parent.location);assert.deepEqual(child.kinship[parent.id],filled.draft.state.kinship[parent.id]);assert.equal(child.organisations[family.id].members.a,undefined);assert.equal(child.actors[parent.id].living.name,filled.draft.state.actors[parent.id].living.name);validate(child);
 assert.throws(()=>finishStartingWorld(filled.draft,{playerName:'Impossible child',location:parent.location,playerAge:100,creation:{origin:'noble-descendant',house:family.id,parents:[parent.id]}}),/lineage or age/);
 // GM-expanded settlements participate in the same starting-location choices,
 // including their actual public routes and already allocated assets.
 const expanded=fillStartingWorld(linked.draft,{...request,requestId:'world-first-settlement',expectedRevision:linked.draft.state.revision,intent:'gm-expand',inputs:{region:'valedorn',type:'farming',item:'highmere-grain',residents:2}});
 assert.equal(expanded.result.status,'committed',JSON.stringify(expanded.result));
 const place=expanded.result.world.settlement,record=expanded.draft.state.expandedSettlements[place];assert.ok(record);assert.equal(establishedOpeningOptions(expanded.draft.state).locations.find(x=>x.id===place).region,'valedorn');
 const localResident=finishStartingWorld(expanded.draft,{playerName:'Settlement resident',region:'valedorn',location:place,playerAge:21,creation:{origin:'commoner',race:'human',family:'none',discipline:'none'}});
 assert.equal(localResident.actors.a.location,place);assert.ok(localResident.actors.a.knowledge.includes(record.fact));assert.ok(localResident.actors.a.knowledge.includes('fact-valedorn-public'));assert.deepEqual(localResident.goods.stocks[record.shop],expanded.draft.state.goods.stocks[record.shop]);assert.equal(localResident.economy.balances[record.shop],expanded.draft.state.economy.balances[record.shop]);assert.deepEqual(localResident.expandedSettlements[place],record);validate(localResident);
 assert.throws(()=>finishStartingWorld(expanded.draft,{playerName:'Wrong region',region:'lythria',location:place,playerAge:21,creation:{origin:'commoner',race:'human',family:'none'}}),/compatible established settlement/);
});

test('copper genesis separates ordinary purchasing power from institutional capital and premium goods',()=>{
 const s=start();assert.equal(s.economy.currencyUnit,'copper');assert.equal(s.economy.balances.a,12);
 assert.equal(s.economy.balances.valedorn+(s.economy.militaryFunds?.valedorn??0),100000);assert.equal(s.economy.balances['valedorn-academy'],2000);
 const houses=Object.keys(s.organisations).filter(id=>s.world.entities[id]?.kind==='noble-house');assert.ok(houses.length);for(const id of houses)assert.equal(s.economy.balances[id],10000);
 assert.equal(s.targets['buy-iron-training-weights'].goods.price,30);assert.equal(s.targets['buy-fine-steel-sword'].goods.price,250);assert.equal(s.targets['buy-exceptional-aether-crystal'].goods.price,15000);
 const q=req(s,'buy','buy-iron-training-weights');assert.equal(resolve(s,q,'player').result.reason,'funds');
 assert.deepEqual(s.targets['grain-road-buy'].goods.market.seasonPercent,{winter:125,autumn:80});
 const food=s.targets['grain-road-buy'].goods.price,work=s.targets['power-bridgewardens-assignment'].profession.wage;assert.equal(food,3);assert.equal(work,3);assert.ok(s.organisations['asteria-academy'].academy.tuition>s.organisations['lythria-academy'].academy.tuition);
});

 test('DA-04 public education earns script and specialist vocabulary before an actual ancient inscription can be translated',()=>{
 let s=start();const act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;};
 assert.equal(act('attempt','old-imperial-notice').success,true);const target='translate-old-imperial-inscription',fact='fact-old-imperial-translation';
 assert.equal(act('attempt',target).reason,'language-comprehension');assert.ok(!s.actors.a.knowledge.includes(fact));
 assert.equal(act('apprentice','study-old-imperial-speech').success,true);assert.equal(act('attempt',target).reason,'language-comprehension');
 assert.equal(act('apprentice','study-old-imperial-script').success,true);assert.equal(act('attempt',target).reason,'language-comprehension');
 assert.equal(act('apprentice','study-hydraulic-terminology').success,true);assert.equal(view(s,'a','player').researchOptions.find(x=>x.targetId===target).languageReady,true);
 const before=s.time;assert.equal(act('attempt',target).success,true);assert.equal(s.time,before+600);assert.ok(s.actors.a.knowledge.includes(fact));assert.equal(act('attempt',target).reason,'already-researched');validate(s);
 });

 test('DA-05 opening expedition supplies are available through actual market purchases',()=>{
 let s=start();const act=(intent,targetId)=>{const q=req(s,intent,targetId),r=resolve(s,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;return r.result;};
 for(const item of ['trail-rations','drinking-water'])for(let i=0;i<2;i++)act('buy','buy-valedorn-'+item);
 act('buy','buy-valedorn-field-shelter');act('move','road-valedorn-ruin');act('attempt','notice-highmere-survey-route');
 assert.equal(view(s,'a','player').journeyOptions[0].available,true);const r=act('move','highmere-survey-out');assert.equal(r.movement.journey.sheltered,true);assert.equal(s.actors.a.location,'highmere-survey-camp');assert.equal(s.goods.stocks.a['trail-rations'],undefined);assert.equal(view(s,'a','player').journeyOptions[0].available,false);validate(s);
 });

test('DA-11 a term may contain separately earned and independently published subject examinations',async()=>{
 const {academicGoals}=await import('./academy-assessments.mjs');
 let s=start('asteria'),a='asteria-student-3';
 const turn=(targetId,intent)=>{s.actors[a].agency.goals=[{id:'term-study',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const q={...req(s,'npc-turn',a),actorId:a},r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);return r.result;};
 s.time=3600;turn('asteria-research-apprentice','apprentice');clock(s,86400);
 const original=s.targets['asteria-research-exam'];
 for(const track of ['theory','application']){
  const qualification='term-'+track;s.economy.professions.scholarship.qualifications.push(qualification);
  const x=structuredClone(original);x.profession.qualification=qualification;x.profession.assessment={...x.profession.assessment,track,...(track==='theory'?{cohort:{name:'foundation-cohort',joinedFrom:s.organisations['asteria-academy'].members[a].joinedAt,joinedThrough:s.organisations['asteria-academy'].members[a].joinedAt}}:{})};s.targets[qualification]=x;
 }
 s.actors[a].agency.goals=[];assert.ok(academicGoals(s,a).some(g=>g.targetId==='term-theory'));
 const late=structuredClone(s);late.organisations['asteria-academy'].members[a].joinedAt=late.revision;assert.equal(academicGoals(late,a).some(g=>g.targetId==='term-theory'),false);
 assert.equal(turn('term-theory','qualify').occupation.assessment.track,'theory');
 clock(s,86400*2);assert.equal(turn('term-application','qualify').occupation.assessment.track,'application');
 const v=view(s,a,'world');assert.deepEqual(v.academicAssessments.map(x=>x.track),['theory','application']);
 assert.equal(v.academicBoards.find(x=>x.track==='theory').entries[0].actor,a);assert.equal(v.academicBoards.find(x=>x.track==='theory').cohort,'foundation-cohort');
 assert.equal(v.academicBoards.find(x=>x.track==='application').entries[0].score,40);
 assert.equal(v.academicBoards.find(x=>!x.track).entries.length,0);
 assert.equal(view(s,'a','player').academicBoards,undefined);
 const bad=structuredClone(s);Object.values(bad.academicAssessments)[0].track='invented';assert.throws(()=>validate(bad),/invalid academic assessment record/);
});

test('DA-11 academic sponsorship requires the earned subject result in addition to agreed standing',()=>{
 let s=start('valedorn'),id='valedorn-grant-independent',x=s.academySponsorships[id],a=x.student;
 const exam=structuredClone(s.targets['valedorn-research-exam']);exam.profession.assessment={...exam.profession.assessment,track:'funded-research'};
 exam.profession.qualification='funded-research';s.economy.professions.scholarship.qualifications.push('funded-research');s.targets['funded-research']=exam;
 x.academicMilestone={edition:exam.profession.assessment.edition,track:'funded-research',minimumScore:25};
 const turn=(actor,intent,targetId)=>{s.time=Math.max(3600,s.time,s.actors[actor].agency.routine.nextAt);isolateRecruitment(s,actor);s.actors[actor].agency.goals=[{id:'grant-test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];const r=resolve(s,{...req(s,'npc-turn',actor),actorId:actor},'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.success,true,JSON.stringify(r.result));s=r.state;validate(s);return r.result;};
 turn(a,'work','valedorn-study-duty');turn(x.issuer,'attempt',x.actions.issue);turn(a,'attempt',x.actions.accept);
 for(let i=0;i<3;i++)turn(a,'work','valedorn-study-duty');
 assertBlockedSponsorship(s,a,x.actions.claim,'sponsorship-milestone');
 turn(a,'apprentice','valedorn-research-apprentice');clock(s,86400*2);const result=turn(a,'qualify','funded-research');assert.ok(result.occupation.assessment.score>=25);
 assert.equal(view(s,a,'world').sponsorships.find(v=>v.id===id).academicMilestoneMet,true);
 const before=s.economy.balances[a],paid=turn(a,'attempt',x.actions.claim);assert.equal(paid.sponsorship.amount,10);assert.equal(s.economy.balances[a],before+10);assert.ok(paid.sponsorship.academicReceipt);
 assertBlockedSponsorship(s,a,x.actions.claim,'sponsorship-unavailable');
});
