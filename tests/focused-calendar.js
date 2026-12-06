'use strict';
const assert=require('node:assert/strict'),Q=require('../coach'),C=Q.calendar(require('../rolling-calendar')),P=require('../training-settings'),{fresh,save}=require('./focused-coach');
for(const minutes of [30,45,60])for(const availability of ['flexible','weekdays','twoOnOneOff']){
 let s=fresh(minutes);
 if(availability==='weekdays')s=P.schedule(s,{daysPerWeek:3,schedule:{mode:'weekdays',weekdays:[1,2,4]}});
 if(availability==='twoOnOneOff')s=P.schedule(s,{daysPerWeek:5,schedule:{mode:'twoOnOneOff',anchor:'2026-06-01'}});
 for(const recorded of [false,true]){
  if(recorded)save(s,'2026-06-01',{minutes});
  const before=JSON.stringify(s),rows=C.project(s,'2026-06-04','2026-06-14',{minutes,readiness:'normal'});
  assert.ok(rows.length);
  assert.deepEqual(rows[0].plan,Q.plan(s,{now:rows[0].date,evidenceThrough:'2026-06-04',projection:false,minutes,readiness:'normal'}),'Calendar and focused coach must prescribe the same next workout');
  assert.ok(rows.every(r=>r.plan.coachVersion===1&&r.plan.total<=minutes));
  assert.deepEqual(C.week(s,'2026-06-04','2026-06-01',{minutes}).filter(d=>d.workout).map(d=>d.workout),rows.filter(r=>r.date<='2026-06-07'));
  assert.equal(JSON.stringify(s),before,'Projecting must not create completed work or change loads, skills or cycles');
 }
}
console.log('PASS focused calendar uses the actual coach across durations, availability and recorded history; projections preserve all training data');
