'use strict';
const assert=require('node:assert/strict'),{E,N,C,fresh,actual,receipt}=require('./fixtures/core-window.cjs');
const date='2026-02-01',copy=x=>JSON.parse(JSON.stringify(x));
function fixture(today=date){const s=fresh(45);s.trainingPreferences.daysPerWeek=2;receipt(s,'hingePractice',C.add(today,-7));receipt(s,'abc',C.add(today,-3),{selected:false,reentry:true});return s;}
module.exports={fixture,date};
if(require.main===module){
const s=fixture(),before=JSON.stringify(s),p=E.plan(s,{now:date});
assert.equal(p.block,'abc','The fixture has a reserved ready core opportunity');
assert.equal(p.coreFollowUp?.id,'squat','Selected developing programs must not disable a bounded follow-up inside a reserved core visit');
assert.ok(p.total<=45);assert.equal(JSON.stringify(s),before);
assert.deepEqual(E.plan(E.validateBackup(copy(s)),{now:date}),p);
const disabled=copy(s);disabled.programComposition.continuity=false;
assert.equal(E.plan(disabled,{now:date}).coreFollowUp,undefined,'Respect explicit continuity opt-out');
const future=copy(s);for(const session of future.sessions)session.date=C.add(date,3);
assert.equal(E.plan(future,{now:date}).coreFollowUp,undefined,'Future work cannot earn follow-up priority');
// The same movement already had three actual touches; another program must not reset that bound.
const bounded=fixture();for(const offset of [-2,-1]){const when=C.add(date,offset),plan={items:[E.prescription(bounded,'squat',{now:when})]};bounded.sessions.push({id:'touch'+offset,date:when,block:'hingePractice',items:N.records(plan,actual(plan))});}
assert.notEqual(E.plan(bounded,{now:date}).coreFollowUp?.id,'squat');
assert.deepEqual(s.programComposition.blocks,['abc','hingePractice','bodyweightPull']);
console.log('PASS reserved multi-program core follow-up, explicit opt-out, actual-touch bound, future isolation, immutable planning and backup replay');

}
