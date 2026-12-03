'use strict';
const assert=require('node:assert/strict'),{E,N,C,fresh,actual}=require('./fixtures/core-window.cjs');
const date='2026-06-01';
function fixture(minutes=30,days=2){const s=fresh(minutes);s.trainingPreferences={...s.trainingPreferences,daysPerWeek:days,useKb:false,useClub:false,useBodyweight:true,useComplexes:false};s.skills={hingePattern:true,bodyweightRow:true};return s;}
module.exports={fixture,date};
if(require.main===module){
 const s=fixture(),before=JSON.stringify(s),p=E.plan(s,{now:date}),a=p.composition.coreAllocation;
 assert.equal(a.programDays,1,'Repeated current hinge-only ABC days are one distinct coverage requirement');assert.equal(a.formalProgramDays,3);assert.equal(p.composition.cadence.rotation.programs.find(x=>x.block==='abc').programDays,1,'User-visible estimates use the same distinct coverage as reservation');assert.equal(a.requiredCoreVisits,1);assert.equal(JSON.stringify(s),before);assert.ok(p.total<=30);assert.deepEqual(E.plan(E.validateBackup(structuredClone(s)),{now:date}),p);
 const known=fixture();known.skills.bodyweightSquat=true;known.skills.stepBackLunge=true;assert.ok(E.plan(known,{now:date}).composition.coreAllocation.programDays>1,'New confirmed foundational content expands coverage without granting progress');assert.equal(E.stateFor(known,'bodyweightSquat',{now:date}).cycles,0);
 const opt=fixture();opt.programComposition.continuity=false;assert.equal(E.plan(opt,{now:date}).composition.coreAllocation.programDays,3,'Preserve explicit continuity opt-out');
 const observed=fixture();for(let n=0;n<5;n++){const when=C.add(date,-10+n*2),id=n===0||n===4?'hingePractice':'bodyweightRow',p={items:[E.prescription(observed,id,{now:when})]};observed.sessions.push({id:'observed-'+n,date:when,title:'Actual selected core work',block:'abc',items:N.records(p,actual(p))});}const observedPlan=E.plan(observed,{now:date}),coverage=observedPlan.composition.coreAllocation;assert.equal(E.plan(observed,{now:C.add(date,3)}).composition.cadence.rotation.programs.find(x=>x.block==='abc').coverageVisits,4,'Advisory retains the higher observed physical demand');assert.equal(coverage.programDays,1);assert.equal(coverage.requiredCoreVisits,4,'Distinct-day collapse cannot erase observed physical recurrence needs');
 const future=fixture();future.sessions=observed.sessions.map(x=>({...x,date:C.add(x.date,30)}));assert.equal(E.plan(future,{now:date}).composition.coreAllocation.requiredCoreVisits,1,'Future work cannot manufacture current coverage demand');
 const blocked=fixture();blocked.skills={};assert.equal(E.plan(blocked,{now:date}).composition.coreAllocation.programDays,3,'No confirmed primary content is not proof of identical usable days');
 const ordinary=fresh(45);assert.equal(E.plan(ordinary,{now:date}).composition.coreAllocation.programDays,3);assert.equal(E.plan(ordinary,{now:date}).composition.coreAllocation.formalProgramDays,undefined);
 const steady=fixture(),milestones={},practice={hingePractice:0,bodyweightRow:0};let steadyReturns=0;
 for(let n=0;n<80;n++){const when=C.add(date,Math.floor(n/2)*7+(n%2)*3),p=E.plan(steady,{now:when});assert.ok(p.total<=30);const items=N.records(p,actual(p));steady.sessions.push({id:'steady-'+n,date:when,title:p.day.name,block:p.block,slot:p.slot,calendarVersion:1,plan:p,items});steady.deferredByBlock=E.deferredBlocksAfter(steady.deferredByBlock||{},p,items);steadyReturns+=items.filter(x=>x.mode==='reentry').length;for(const id of Object.keys(practice)){practice[id]+=items.some(x=>x.id===id&&x.actualSets>0)?1:0;if(!milestones[id]&&E.stateFor(steady,id,{now:when}).cycles>0)milestones[id]=when;}}
 assert.ok(milestones.bodyweightRow&&milestones.bodyweightRow<'2026-08-01','Available capacity lets row learning qualify without months of duplicate core reservation');assert.ok(milestones.hingePractice&&milestones.hingePractice<'2026-07-01');assert.ok(practice.hingePractice>=40&&practice.bodyweightRow>=25,'Keep meaningful actual foundation and learner practice');assert.equal(steadyReturns,0,'Steady constrained fixture needs no perpetual reduced returns');
 const results=[];
 for(const minutes of [30,45,60])for(const days of [2,3,5]){
  let state=fixture(minutes,days),saved=0,returns=0;
  for(let n=0;n<96;n++){
   const when=C.add(date,Math.floor(n/days)*7+Math.floor((n%days)*7/days)+(n>=72?28:0));if(n%17===6)continue;
   if(n===24){const count=state.sessions.length;state.skills.bodyweightSquat=true;state.skills.stepBackLunge=true;assert.equal(E.stateFor(state,'bodyweightSquat',{now:when}).cycles,0);assert.equal(state.sessions.length,count);}
   if(n===48)state.equipment.rowBar.available=false;if(n===60)state.equipment.rowBar.available=true;
   const snapshot=JSON.stringify(state),p=E.plan(state,{now:when,readiness:n%19===5?'low':'normal'});assert.equal(JSON.stringify(state),snapshot);assert.ok(p.total<=minutes);assert.ok(p.composition.coreAllocation.requiredCoreVisits>=p.composition.coreAllocation.programDays);
   assert.ok(p.items.every(x=>(E.MOVES[x.id].requires||[]).every(k=>state.skills[k]===true)));
   if(!p.items.length)continue;const done=actual(p);if(n%23===7)done[0].sets.at(-1).done=false;const items=N.records(p,done);for(const item of items)if(['reentry','recovery','light','rebuild','deload'].includes(item.mode))assert.equal(item.completed,false);returns+=items.filter(x=>x.mode==='reentry').length;
   state.sessions.push({id:'coverage-'+n,date:when,title:p.day.name,block:p.block,slot:p.slot,calendarVersion:1,plan:p,items});state.deferredByBlock=E.deferredBlocksAfter(state.deferredByBlock||{},p,items);saved++;if(saved%24===0)state=E.validateBackup(structuredClone(state));
  }
  assert.ok(saved>60&&state.sessions.some(x=>x.items.some(y=>y.id==='bodyweightRow')));E.validateBackup(state);results.push({minutes,days,saved,returns});
 }
 console.log('PASS nine changed-skill/equipment, missed-work, readiness, partial and absence histories',JSON.stringify(results));
 console.log('PASS distinct confirmed core-day coverage, retained formal rotation, expanded skills, strict time and immutable backup replay');
}
