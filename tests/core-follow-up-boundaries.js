'use strict';
const assert=require('node:assert/strict'),{E,N,C,fresh,actual,receipt}=require('./fixtures/core-window.cjs'),T=require('../training-settings');
const date='2026-02-01';
function touchFixture(today=date){let s=fresh(30);s.programComposition.blocks=['abc'];s=E.configureMovement(s,'squat',{profile:'legacy',exposures:6});receipt(s,'abc',C.add(today,-10),{selected:false});
 // Explicit recorded extra practice during other sessions. These are actual
 // movement receipts, not a claim that the club generator prescribed squats.
 for(const gap of [9,7,5,3]){const when=C.add(today,-gap),p={items:[E.prescription(s,'squat',{now:when})]};s.sessions.push({id:'extra-'+gap,date:when,title:'Explicit extra squat practice',block:'club',items:N.records(p,actual(p))});}return s;
}
function retiredFixture(today=date){let s=fresh(30);s.programComposition.blocks=['abc'];s.trainingPreferences={...s.trainingPreferences,skillSessions:true,useBodyweight:false,useComplexes:false};s=E.configureMovement(s,'circles',{profile:'legacy',exposures:6});for(let n=0;n<9;n++)receipt(s,'abc',C.add(today,-27+n*3),{selected:false});return s;}
function disable(s){return T.style(s,{focus:'balanced',variety:'consistent',conditioning:false,skillSessions:false});}
if(require.main===module){const s=touchFixture(),p=E.plan(s,{now:date});assert.equal(E.stateFor(s,'squat',{now:date}).streak,5);assert.notEqual(p.coreFollowUp?.id,'squat','Actual extra practice outside the core must count toward the three-touch priority bound');const retired=retiredFixture(),changed=disable(retired),q=E.plan(changed,{now:date});assert.ok(!q.items.some(x=>x.id==='circles'),'A disabled C-day variant cannot return through follow-up priority');}
module.exports={touchFixture,retiredFixture,disable,date};
if(require.main===module){
 const copy=x=>JSON.parse(JSON.stringify(x)),s=touchFixture(),snapshot=JSON.stringify(s),p=E.plan(s,{now:date});
 C.project(s,date,C.add(date,14));N.cycle(s,{now:date});assert.equal(JSON.stringify(s),snapshot);assert.deepEqual(E.plan(E.validateBackup(copy(s)),{now:date}),p);
 const future=copy(s);for(const x of future.sessions.filter(x=>x.id.startsWith('extra-')))x.date=C.add(date,10);assert.equal(E.stateFor(future,'squat',{now:date}).streak,1);assert.equal(E.plan(future,{now:date}).coreFollowUp?.id,'squat','Future work cannot consume the current actual-practice bound');
 const retired=retiredFixture(),before=E.stateFor(retired,'circles',{now:date});assert.equal(E.plan(retired,{now:date}).coreFollowUp?.id,'circles');
 const changed=disable(retired);assert.deepEqual(E.stateFor(changed,'circles',{now:date}),before);assert.deepEqual(changed.sessions,retired.sessions);
 const restored=T.style(changed,{focus:'balanced',variety:'consistent',conditioning:false,skillSessions:true});assert.equal(E.plan(restored,{now:date}).coreFollowUp?.id,'circles');
 for(const minutes of [30,45,60])for(const frequency of [2,3,5]){const candidate=copy(changed);candidate.defaultMinutes=minutes;candidate.trainingPreferences.daysPerWeek=frequency;const plan=E.plan(candidate,{now:date});assert.ok(plan.total<=minutes);assert.ok(!plan.items.some(x=>x.id==='circles'));E.validateBackup(candidate);}
 console.log('PASS actual cross-program repeat bounds, future-evidence exclusion, current skill settings, reversible settings without earned credit, 9 duration/frequency cases, immutable projection and V33 restoration');
}
if(require.main===module){const crypto=require('node:crypto'),e=require('../research/core-follow-up-boundaries-evidence.json');for(const row of e.sources){const source=require('../'+row.file).find(x=>x.id===row.id);assert.equal(row.url,source.url);assert.equal(row.sha256,crypto.createHash('sha256').update(source.text).digest('hex'));for(const quote of row.quotes)assert.ok(source.text.includes(quote));assert.notEqual(row.id,441);}console.log('PASS bounded source claims verified against archived text; scheduling limits remain app adaptations');}
if(require.main===module){let s=touchFixture();const ids=s.sessions.filter(x=>x.id.startsWith('extra-')).slice(0,3).map(x=>x.id);for(const id of ids){const edit=N.historyDraft(s.sessions.find(x=>x.id===id));edit.date=C.add(date,10);s=N.correct(s,id,edit);}assert.equal(E.plan(s,{now:date}).coreFollowUp?.id,'squat','Date corrections remove future practice from today’s bound');for(const id of ids.reverse())s=N.undo(s,id);assert.notEqual(E.plan(s,{now:date}).coreFollowUp?.id,'squat');assert.equal(E.stateFor(s,'squat',{now:date}).streak,5);E.validateBackup(s);console.log('PASS history date correction and undo recompute actual scheduling bounds without unearned progress');}
