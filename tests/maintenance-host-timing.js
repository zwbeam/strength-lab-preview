'use strict';
const assert=require('node:assert/strict'),{E,N,C,fresh,actual,receipt}=require('./fixtures/core-window.cjs');
const date='2026-06-01';
function due(today=date){
 const s=fresh(30);s.trainingPreferences.daysPerWeek=5;s.weights.getup=12;s.programComposition={enabled:true,coreBlock:'hingePractice',blocks:['hingePractice','getup','bodyweightPull','bodyweightFoundations','groundPractice','slidingPlank'],continuity:true,minGapDays:1};
 for(let n=0;n<30;n++)receipt(s,'getup',C.add(today,-100+n*3));
 for(const gap of [17,13,9,5])receipt(s,'bodyweightPull',C.add(today,-gap));
 for(const gap of [7,3])receipt(s,'hingePractice',C.add(today,-gap));
 // Explicit imported work at five opportunities/week precedes the current three-day budget.
 s.trainingPreferences.daysPerWeek=3;return s;
}
module.exports={due,date};
if(require.main===module){
 const s=due(),before=JSON.stringify(s),earned=E.stateFor(s,'getup',{now:date}),p=E.plan(s,{now:date}),rx=p.items.find(x=>x.id==='getup');
 assert.equal(E.movementGap(s,'getup',date),13);assert.equal(E.advancementReview(s,'getup',{now:date}).eligible,true);
 assert.ok(rx?.earnedMaintenance,'Select actual timely host capacity rather than only counting it in admission');
 assert.equal(p.block,'getup');assert.equal(p.composition.curriculum.activeBlock,'bodyweightPull');assert.equal(p.composition.curriculum.selection,'maintenance');assert.ok(p.total<=30);
 assert.equal(JSON.stringify(s),before);const items=N.records(p,actual(p));s.sessions.push({id:'timely-maintenance',date,title:p.day.name,block:p.block,slot:p.slot,calendarVersion:1,plan:p,items});
 assert.equal(E.advancementReview(s,'getup',{now:date}).eligible,false);assert.equal(E.stateFor(s,'getup',{now:date}).cycles,earned.cycles);assert.equal(E.stateFor(s,'getup',{now:date}).weight,earned.weight);E.validateBackup(s);
 const restored=E.validateBackup(structuredClone(s));assert.deepEqual(E.plan(restored,{now:C.add(date,2)}),E.plan(s,{now:C.add(date,2)}));
 const original=due(),last=original.sessions.filter(x=>x.block==='getup').at(-1),edit=N.historyDraft(last);edit.items[0].sets[0].done=false;const changed=N.correct(original,last.id,edit);assert.notEqual(E.plan(changed,{now:date}).items.find(x=>x.id==='getup')?.earnedMaintenance,true);assert.equal(E.advancementReview(changed,'getup',{now:date}).eligible,false);assert.deepEqual(E.plan(N.undo(changed,last.id),{now:date}),E.plan(original,{now:date}));
 const future=due();future.sessions.filter(x=>x.block==='getup').at(-1).date=C.add(date,7);assert.notEqual(E.plan(future,{now:date}).items.find(x=>x.id==='getup')?.earnedMaintenance,true,'Future endpoint work cannot authorize maintenance');
 const reserved=due();reserved.sessions=reserved.sessions.filter(x=>x.block!=='hingePractice');receipt(reserved,'hingePractice',C.add(date,-20));const core=E.plan(reserved,{now:date});assert.equal(core.block,'hingePractice');assert.equal(core.composition.coreAllocation.reserved,true);assert.ok(core.items.some(x=>x.id==='getup'&&x.earnedMaintenance),'A selected core host can cover due maintenance without a separate session');
 console.log('PASS actual host timing, preserved learner, core reservation, corrections/undo, future isolation, strict duration, no maintenance advancement and backup replay');
}
