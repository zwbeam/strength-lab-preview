'use strict';
const assert=require('node:assert/strict'),E=require('../engine'),Q=require('../coach'),C=Q.calendar(require('../rolling-calendar')),P=require('../training-settings'),{fresh,save}=require('./focused-coach');
for(const minutes of [30,45,60])for(const availability of ['flexible','weekdays','twoOnOneOff']){
 let s=fresh(minutes);if(availability==='weekdays')s=P.schedule(s,{daysPerWeek:3,schedule:{mode:'weekdays',weekdays:[1,2,4]}});if(availability==='twoOnOneOff')s=P.schedule(s,{daysPerWeek:5,schedule:{mode:'twoOnOneOff',anchor:'2026-06-01'}});
 for(const recorded of [false,true]){
  if(recorded)save(s,'2026-05-29',{minutes});
  const snapshot=JSON.stringify(s),rows=C.project(s,'2026-06-01','2026-06-14',{minutes}),first=rows[0];assert.ok(rows.length>=5);
  assert.deepEqual(first.plan,Q.plan(s,{now:first.date,evidenceThrough:'2026-06-01',minutes,readiness:'normal',projection:false}));
  assert.ok(new Set(rows.map(x=>x.plan.items.map(y=>y.id).join(','))).size>1,'Future opportunities must not all repeat the current prescription');
  for(const limit of [1,2,3])assert.deepEqual(C.project(s,'2026-06-01','2026-06-14',{minutes,limit}),rows.slice(0,limit),'Bounded queries must preserve the exact full-forecast prefix');
  const selected=new Set(rows.flatMap(x=>x.plan.items.map(y=>y.id)));assert.ok(['squat','press','swing','clean','cast','circles'].every(id=>selected.has(id)),'Ready foundations appear across the two-week preview');
  assert.ok(rows.every(r=>r.plan.items.every(rx=>['squat','press','row','swing','clean','cast','circles'].includes(rx.id))),'Future opportunities cannot qualify an unpracticed skill or complex');
  for(let i=0;i<rows.length;i++){assert.equal(rows[i].plan.slot,(s.sessions.length+i)%3);assert.ok(rows[i].plan.total<=minutes);for(const rx of rows[i].plan.items){const st=E.stateFor(s,rx.id,{now:rows[i].date,evidenceThrough:'2026-06-01'});assert.equal(rx.weight,st.weight,'Preview cannot earn a heavier load');const prepared=Q.prepare(s,rows[i].plan,{now:rows[i].date,evidenceThrough:'2026-06-01'}),target=E.prescription(prepared,rx.id,{now:rows[i].date,evidenceThrough:'2026-06-01'});assert.ok(rx.sets<=target.sets,'Preview cannot add progression stages');assert.equal(E.stateFor(prepared,rx.id,{now:rows[i].date,evidenceThrough:'2026-06-01'}).stage,E.stateFor(s,rx.id,{now:rows[i].date,evidenceThrough:'2026-06-01'}).stage,'A method choice starts its own comparison without forecast credit');}}
  assert.equal(JSON.stringify(s),snapshot);
 }
}
console.log('PASS two-week projected ordering: actual first workout, diverse known foundation turns, exact budgets and no invented skill/load/stage credit');

// Preview order is not an input to today's prescription or its progression.
const original=fresh(),before=JSON.stringify(original),today='2026-06-01';
const projected=C.project(original,today,'2026-06-14').map(x=>({date:x.date,ids:x.plan.items.map(y=>y.id)}));
assert.deepEqual(Q.plan(original,{now:today,projectedWorkouts:projected}),Q.plan(original,{now:today}));
const queueKey=C.key(original,0,today),moved=C.reschedule(original,queueKey,'2026-06-02',today);
assert.equal(C.project(moved,today,'2026-06-07')[0].date,'2026-06-02','A saved manual move must reach the focused planner');
assert.equal(C.project(JSON.parse(JSON.stringify(moved)),today,'2026-06-07')[0].date,'2026-06-02','Manual moves survive backup/reload');
assert.deepEqual(moved.sessions,original.sessions);assert.deepEqual(moved.weights,original.weights);assert.equal(JSON.stringify(original),before);
E.validateBackup(moved);
console.log('PASS focused manual moves survive projection and backup with unchanged actual history and working loads');

for(const limit of [0,-1,1.5,'1'])assert.throws(()=>C.project(original,today,undefined,{limit}),/positive forecast limit/);
// Bound the amount of planning, rather than merely slicing a full forecast.
let plannerCalls=0;
const bounded=require('../rolling-calendar').project(Q.view(original),today,undefined,{limit:1,planner:(state,opts)=>{plannerCalls++;return Q.plan(state,opts);}});
assert.equal(bounded.length,1);assert.equal(plannerCalls,1,'Finding today must not also plan the following twelve weeks');
const shorter=C.project(original,today,'2026-06-14',{minutes:30,readiness:'low'});
assert.equal(shorter[0].plan.budget.total,30);assert.ok(shorter.slice(1).every(row=>row.plan.budget.total===45),'A shorter choice today must not rewrite the saved future duration');
assert.deepEqual(C.project(original,today,'2026-06-14',{minutes:30,readiness:'low',limit:1}),shorter.slice(0,1));
assert.equal(original.defaultMinutes,45);assert.equal(JSON.stringify(original),before);
