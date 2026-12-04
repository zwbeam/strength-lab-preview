'use strict';
const assert=require('node:assert/strict'),{run}=require('./core-follow-up'),{E,N,fresh,actual}=require('./fixtures/core-window.cjs');
function fixture(minutes=45){
 const s=fresh(minutes);s.programComposition.blocks=['abc'];s.trainingPreferences.daysPerWeek=2;
 for(const [id,dates] of [['press',['2026-01-01','2026-01-02']],['squat',['2026-01-07','2026-01-09']],['row',['2026-01-07','2026-01-09']]])for(const date of dates){const plan={items:[E.prescription(s,id,{now:date})]};s.sessions.push({id:id+date,title:'Actual independent foundation work',date,block:'abc',items:N.records(plan,actual(plan))});}
 s.deferredByBlock={abc:['squat','row','press']};
 return s;
}
module.exports={fixture};
if(require.main===module){
 const day='2026-01-15',s=fixture(),p=E.plan(s,{now:day});E.validateBackup(s);assert.equal(p.items[0].id,'press','An approaching return window outranks time-only queue order');
 const disabled=structuredClone(s);disabled.programComposition.continuity=false;assert.equal(E.plan(disabled,{now:day}).items[0].id,'squat');
 const projection=E.plan(s,{now:day,projection:true});assert.equal(projection.items[0].id,'squat','Forecasts do not manufacture physical urgency');
 const absent=E.plan(s,{now:'2026-02-15'});for(const x of absent.items)if(['press','squat','row'].includes(x.id))assert.equal(x.mode,'reentry','A real absence still requires reduced return');
 const debt=structuredClone(s),rx=E.prescription(debt,'squat',{now:'2026-01-09'}),written={items:[rx],deferred:['row','press'],timeBlocked:[{id:'row'},{id:'press'}]},a=actual(written);for(const x of a[0].sets)x.done=false;debt.sessions.push({id:'actual-unfinished',date:'2026-01-09',title:'Written work was not performed',block:'abc',calendarVersion:1,plan:written,items:N.records(written,a)});assert.equal(E.plan(debt,{now:day}).items[0].id,'squat','Actual prescribed debt stays before retention');

 const results=[];
 for(const minutes of [45,60])for(const frequency of [2,3,5]){
  const r=run(96,{minutes,frequency,focus:'balanced',stress:false});
  assert.equal(r.returns,0,'Completed '+minutes+'m/'+frequency+'-day core histories should not manufacture press absences from time-only queue ordering');
  const totalReturns=r.s.sessions.flatMap(x=>x.items).filter(x=>x.mode==='reentry').length;assert.ok(totalReturns<=(minutes===45&&frequency===2?4:0),'Preserve the whole-foundation improvement while retaining earned follow-up priority');
  for(const id of ['squat','press','row','swing','clean','cast','front','carry'])assert.ok(r.s.sessions.some(s=>s.items.some(x=>x.id===id&&x.actualSets>0)),'Retain foundation '+id);
  assert.equal(r.s.sessions.filter(x=>x.plan).length,96);
  for(const session of r.s.sessions){if(session.plan)assert.ok(session.plan.total<=minutes);for(const x of session.items)if(['reentry','recovery','light'].includes(x.mode))assert.equal(x.completed,false);}
  const snapshot=JSON.stringify(r.s);E.plan(r.s,{now:r.day});E.validateBackup(r.s);assert.equal(JSON.stringify(r.s),snapshot);
  results.push({minutes,frequency,pressReturns:r.returns,pressCompleted:r.normal,followUps:r.follows});
 }
 const crypto=require('node:crypto');for(const source of require('../research/core-retention-order-evidence.json').sources){const record=require('../'+source.file).find(x=>x.id===source.id);assert.equal(source.sha256,crypto.createHash('sha256').update(record.text).digest('hex'));for(const q of source.quotes)assert.ok(record.text.includes(q));}
 console.log('PASS six 96-workout 45/60-minute histories: retained foundations, complete budgets, actual-only progress and immutable state',JSON.stringify(results));
}
