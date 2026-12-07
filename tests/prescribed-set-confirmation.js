'use strict';
const assert=require('node:assert/strict'),E=require('../engine'),N=require('../notebook'),{fresh}=require('./fixtures/core-window.cjs');
const state=fresh(60),rx=E.prescription(state,'press',{now:'2026-06-04'}),item=N.newItems({items:[rx]})[0],before=JSON.stringify(item);
assert.equal(rx.side,2);assert.deepEqual(N.prescribedSets(rx,item),item.sets.map((_,i)=>i));
assert.throws(()=>N.confirmPrescribedSets(rx,item),/Confirm/);assert.equal(JSON.stringify(item),before);
const confirmed=N.confirmPrescribedSets(rx,item,{confirmed:true});assert.ok(confirmed.sets.every(x=>x.done&&x.bothSides&&x.leftReps===rx.reps&&x.rightReps===rx.reps));assert.equal(JSON.stringify(item),before);assert.equal(N.records({items:[rx]},[confirmed])[0].completed,true);assert.deepEqual(N.prescribedSets(rx,confirmed),[]);
for(const edit of [{weight:8},{reps:1},{leftReps:1},{rightReps:1},{bothSides:false},{timingValid:false},{restSeconds:999},{skipped:true},{done:true},{continuous:false},{roundSeconds:999},{transitionSeconds:999},{extra:'unknown'}]){
 const changed=structuredClone(item);Object.assign(changed.sets[0],edit);const original=JSON.stringify(changed.sets[0]);assert.ok(!N.prescribedSets(rx,changed).includes(0));if(N.prescribedSets(rx,changed).length)assert.equal(JSON.stringify(N.confirmPrescribedSets(rx,changed,{confirmed:true}).sets[0]),original);
}
for(const changedRx of [{timed:true},{durationScope:'total'},{station:{kind:'rowBar'}},{side:1},{legacyTargetUnverified:true}])assert.deepEqual(N.prescribedSets({...rx,...changedRx},item),[]);
assert.deepEqual(N.prescribedSets(rx,{...item,id:'swing'}),[]);assert.deepEqual(N.prescribedSets(rx,{...item,sets:[...item.sets,item.sets[0]]}),[]);
const hard=N.confirmPrescribedSets(rx,{...item,quality:'hard',pain:true},{confirmed:true});assert.equal(hard.quality,'hard');assert.equal(hard.pain,true);assert.equal(N.records({items:[rx]},[hard])[0].completed,false);
const density={...rx,sets:20,roundSeconds:60,rest:0},many=N.newItems({items:[density]})[0];assert.equal(N.prescribedSets(density,many).length,20);const actual=N.confirmPrescribedSets(density,many,{confirmed:true});assert.ok(actual.sets.every(x=>x.roundSeconds===60&&x.timingValid));assert.equal(N.records({items:[density]},[actual])[0].actualSets,20);
console.log('PASS explicit prescribed-set report: independent bilateral actuals, 20-round entry, no timer inference or mutation, edited/skipped/completed work preserved, timed/station/history exclusions and quality/pain retained');
// Execute the actual UI handler to verify cancellation/writer/storage boundaries.
const fs=require('node:fs'),src=fs.readFileSync('app.js','utf8'),start=src.search(/\bif\s*\(b\.dataset\.recordPrescribed\s*!==\s*undefined\)\s*\{/),end=start+src.slice(start).search(/\n\s*if\s*\(b\.dataset\.editMovement\)/),handler=src.slice(start,end);
assert.ok(start>0&&end>start);
for(const [writer,confirm,stored]of [[false,true,true],[true,false,true],[true,true,false],[true,true,true]]){
 const draft={plan:{items:[rx]},items:[structuredClone(item)]},snapshot=JSON.stringify(draft);let writes=0,reports=0;
 const run=new Function('b','draft','N','checkWriter','confirm','saveDraft','render',handler);
 run({dataset:{recordPrescribed:'0'}},draft,N,()=>writer,()=>{reports++;return confirm},()=>{writes++;return stored},()=>{});
 assert.equal(reports,writer?1:0);assert.equal(writes,writer&&confirm?1:0);
 if(!writer||!confirm||!stored)assert.equal(JSON.stringify(draft),snapshot);else assert.ok(draft.items[0].sets.every(x=>x.done&&x.bothSides));
}
console.log('PASS actual UI report handler requires current writer and explicit confirmation; failed storage restores the entire prior item without hidden side counts');
