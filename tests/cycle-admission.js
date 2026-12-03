'use strict';
const assert=require('node:assert/strict'),{E,C,fresh,receipt}=require('./fixtures/core-window.cjs');
const date='2026-02-01';
function fixture(minutes=30){const s=fresh(minutes);s.programComposition.blocks=['abc','snatch','hingePractice'];s.weights.snatch=12;s.trainingPreferences.conditioning=true;return s;}
module.exports={fixture,date};
if(require.main===module){
 const s=fixture(),before=JSON.stringify(s),p=E.plan(s,{now:date}),curr=p.composition.curriculum;
 assert.equal(curr.blocks.find(x=>x.block==='snatch').role,'queued','Do not admit a new cycle whose later full target cannot fit alone');
 assert.equal(curr.activeBlock,'hingePractice','Choose the fitting learner without deleting the saved snatch selection');
 const barrier=curr.blocks.find(x=>x.block==='snatch').cycleTimeBarriers.find(x=>x.id==='snatch');
 assert.equal(barrier.minimumTotalMinutes,39);assert.match(curr.reason,/39 minutes/);
 assert.equal(JSON.stringify(s),before);assert.deepEqual(E.plan(E.validateBackup(structuredClone(s)),{now:date}),p);
 for(const minutes of [45,60])assert.equal(E.plan(fixture(minutes),{now:date}).composition.curriculum.blocks.find(x=>x.block==='snatch').role,'developing');
 const longer=E.plan(s,{now:date,minutes:45});assert.equal(longer.composition.curriculum.blocks.find(x=>x.block==='snatch').role,'developing');assert.equal(s.defaultMinutes,30);
 const begun=fixture(45);receipt(begun,'snatch',C.add(date,-3));begun.defaultMinutes=30;assert.notEqual(E.plan(begun,{now:date}).composition.curriculum.blocks.find(x=>x.block==='snatch').role,'queued','A shorter budget does not eject actual begun work');
 // The limiting boundary uses the same complete interval estimate as actual work.
 for(const minutes of [38,39]){const q=E.plan(fixture(minutes),{now:date}).composition.curriculum.blocks.find(x=>x.block==='snatch');assert.equal(q.role==='queued',minutes===38);}
 const future=fixture();receipt(future,'snatch',C.add(date,3));assert.equal(E.plan(future,{now:date}).composition.curriculum.blocks.find(x=>x.block==='snatch').role,'queued','Future work cannot bypass admission');
 const only=fixture();only.programComposition.blocks=['abc','snatch'];only.trainingPreferences.useKb=false;assert.ok(E.plan(only,{now:date}).items.every(x=>x.id!=='snatch'));
 const blocked=fixture();blocked.programComposition.blocks=['doubleHinge','snatch'];blocked.programComposition.coreBlock='doubleHinge';blocked.equipment.pairs=[];blocked.trainingPreferences.useDoubleKb=true;const blockedPlan=E.plan(blocked,{now:date});assert.equal(blockedPlan.block,'doubleHinge');assert.equal(blockedPlan.items.length,0,'A blocked core cannot force an incompatible untouched fallback');
 const push=fixture(45);push.programComposition.blocks=['abc','pushup','hingePractice'];push.programming={pushup:{profile:'pushup',cleanBaseline:10}};const pushRow=E.plan(push,{now:date}).composition.curriculum.blocks.find(x=>x.block==='pushup');assert.equal(pushRow.role,'queued');assert.equal(pushRow.cycleTimeBarriers[0].minimumTotalMinutes,49);
 // The heavy track can need more sets (and rest) even with lower total load.
 const wave=fixture(45);wave.programComposition.blocks=['hingePractice','abc'];wave.programComposition.coreBlock='hingePractice';wave.programming={clean:{profile:'wave',lightWeight:12,heavyWeight:16,heavyReps:1}};wave.equipment.kb=[12,16];const waveRow=E.plan(wave,{now:date}).composition.curriculum.blocks.find(x=>x.block==='abc');assert.equal(waveRow.role,'queued');assert.ok(waveRow.cycleTimeBarriers.some(x=>x.id==='clean'&&x.minimumTotalMinutes>45));
 assert.equal(E.plan(fixture(),{now:date,projection:true,projectedBlocks:['snatch']}).composition.curriculum.blocks.find(x=>x.block==='snatch').role,'queued','Forecast attendance is not actual begun work');
 const hint=fixture();receipt(hint,'abc',C.add(date,-3),{selected:false});hint.sessions.at(-1).plan.composition.curriculum.activeBlock='snatch';assert.equal(E.plan(hint,{now:date,projection:true,projectedBlocks:['snatch']}).composition.curriculum.blocks.find(x=>x.block==='snatch').role,'queued','A planned active-lane hint plus forecast cannot bypass actual admission');
 const opted=fixture();opted.programComposition.continuity=false;assert.equal(E.plan(opted,{now:date}).composition.curriculum,undefined);
 const long=fixture();long.programComposition={...long.programComposition,blocks:['bodyweightFoundations','snatch','hingePractice'],coreBlock:'bodyweightFoundations'};let snatchWork=0;
 for(let n=0;n<48;n++){
  const when=C.add(date,Math.floor(n/3)*7+[0,2,4][n%3]);
  if(n===16||n===32){const before=E.stateFor(long,'snatch',{now:when});long.defaultMinutes=n===16?45:30;const after=E.stateFor(long,'snatch',{now:when});for(const key of ['stage','streak','cycles','weight'])assert.equal(after[key],before[key],'Changing time cannot award progress');}
  const plan=E.plan(long,{now:when});assert.ok(plan.total<=long.defaultMinutes);
  if(n<16)assert.equal(plan.composition.curriculum.blocks.find(x=>x.block==='snatch').role,'queued');
  if(plan.items.length){receipt(long,plan.block,when,{selected:false});snatchWork+=plan.items.some(x=>x.id==='snatch')?1:0;}
  if(n%16===15)E.validateBackup(long);
 }
 assert.ok(snatchWork>0,'Longer sessions allow actual independent snatch training');assert.deepEqual(long.programComposition.blocks,['bodyweightFoundations','snatch','hingePractice']);
 console.log('PASS 48 generated opportunities across short/long/short budgets, actual source work, no settings-earned progression and backup restoration');
 console.log('PASS full-cycle admission, fitting learner, budget changes, explicit opt-out, begun work, immutable selections and backup replay');
}
