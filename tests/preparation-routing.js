'use strict';
// Regression: active Train/draft preparation panels must route to the
// source-linked, pattern-aware warmup and cooldown functions.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
const between=(a,b)=>{const anchor=x=>'function '+x.match(/function (\w+)/)[1]+'(';const start=app.indexOf(anchor(a));const end=app.indexOf(anchor(b),start);assert.ok(start>=0&&end>start,'Missing preparation code anchors');return app.slice(start,end);};
const active=between('function preparation(plan,kind){','function prepSection(plan,kind,');
assert.match(active,/kind\s*===\s*["']warmup["']\s*\?\s*warmup\(plan\)\s*:\s*cooldown\(plan\)/);
assert.match(between('function prepSection(plan,kind,','function compactPrescription('),/preparation\(plan,\s*kind\)/);
const duration=between('function durationDisclosure(plan){','function prepSection(plan,kind,');
assert.match(duration,/planned\s*>\s*target/);
assert.match(duration,/target extended to/);
assert.match(app,/durationDisclosure\(p\)/);
assert.equal((app.match(/durationDisclosure\(p\)/g)||[]).length,1,'Recovered legacy workout must still disclose an extended original target');
const focused=between('function renderToday(){','function setEditor(');
assert.match(focused,/prepSection\(p,\s*["']warmup["']\)/);assert.match(focused,/prepSection\(p,\s*["']cooldown["']\)/);
const Q=require('../coach'),fixture=require('./focused-coach').fresh;for(const minutes of [30,45,60]){const p=Q.plan(fixture(minutes),{now:'2026-01-05'});assert.ok(p.total<=minutes,'New coach never extends the selected duration');assert.equal(p.budget.warmup+p.budget.cooldown,18);}

const durationContext={};require('node:vm').createContext(durationContext);
require('node:vm').runInContext(duration+';this.formatDuration=durationDisclosure;',durationContext);
assert.equal(durationContext.formatDuration({budget:{total:30},total:30}),' · ~30 min');
assert.equal(durationContext.formatDuration({budget:{total:30},total:40}),' · 30-min target extended to ~40 min');
assert.equal(durationContext.formatDuration({budget:{total:45},total:49}),' · 45-min target extended to ~49 min');

const prepPanel=between('function prepSection(plan,kind,','function compactPrescription(');
assert.doesNotMatch(prepPanel,/Wildman Program Design 8/);
assert.doesNotMatch(prepPanel,/Clean & Press: 8–10 minutes/);
assert.doesNotMatch(prepPanel,/Snatch: about 10 minutes/);
const warm=between('function warmup(plan){','function cooldown(plan){');
const cool=between('function cooldown(plan){','function emptyPlanMessage(');
assert.doesNotMatch(warm,/data-open-source/);
assert.match(warm,/N\.warmupMovements\(state,\s*plan/);
assert.doesNotMatch(cool,/data-open-source/);
assert.match(cool,/N\.cooldownMovements\(state,\s*plan/);

const vm=require('node:vm');
const source=between('function warmup(plan){','function emptyPlanMessage(');
const E=require('../engine'),N=require('../notebook'),{fresh,actual}=require('./fixtures/core-window.cjs'),state=fresh(60);state.weights.circles=10;state.equipment.club=[5,10];
for(let i=0;i<2;i++){const rx=E.prescription(state,'circles',{now:'2026-01-05'}),p={items:[rx]};state.sessions.push({id:'prep-'+i,title:'Familiar practice',date:'2026-01-05',items:N.records(p,actual(p))});}
const context={E,N,state,draft:null,trainOverview:true,today:()=> '2026-01-05',esc:x=>String(x)};
vm.createContext(context);
vm.runInContext(source+';this.renderWarmup=warmup;this.renderCooldown=cooldown;',context);
const plan=(id,cooldown=10)=>({items:[{id,name:context.E.MOVES[id].name,weight:state.weights[id]||0}],budget:{warmup:8,cooldown}});
const swing=context.renderWarmup(plan('singleArmSwing'));
const club=context.renderWarmup(plan('circles'));
const squat=context.renderWarmup(plan('bodyweightSquat'));
assert.match(swing,/Spinal rocks/);
assert.match(club,/Two-hand club circles/);
assert.match(squat,/Supported squat practice/);
assert.notEqual(swing,club,'Different training families need distinct preparation');
assert.equal((swing.match(/data-warmup-movement=/g)||[]).length,4);
assert.match(swing,/2 rounds/);assert.equal((swing.match(/<strong>1 min/g)||[]).length,4);
assert.doesNotMatch(swing,/data-open-source|Wildman|adapted|guarantee/);
for(const id of ['singleArmSwing','circles','press','bodyweightSquat'])for(const minutes of [4,6,8,10]){const p=plan(id);p.budget.warmup=minutes;const before=JSON.stringify(state),written=JSON.stringify(p),model=N.warmupMovements(state,p,{now:'2026-01-05'});assert.equal(model.rows.length,4);assert.equal(model.rows.reduce((n,r)=>n+r.seconds,0)*model.rounds,minutes*60);assert.ok(model.rows.every(r=>r.name&&r.instructions));assert.equal(JSON.stringify(state),before);assert.equal(JSON.stringify(p),written);const selected=E.preparationFor(state,p,{now:'2026-01-05'}).warmup.light;assert.equal(model.rows[0].weight,selected?.weight);}

const pressCool=context.renderCooldown(plan('press'));
const swingCool=context.renderCooldown(plan('singleArmSwing'));
assert.equal(pressCool,swingCool,'Foundational default stays consistent; task-specific alternatives live in details');
assert.match(pressCool,/Sphinx/);assert.match(pressCool,/Seated twist/);assert.match(pressCool,/1 min–3 min \/ side/);
assert.equal((pressCool.match(/data-cooldown-movement=/g)||[]).length,5);
for(const id of ['singleArmSwing','circles','press','bodyweightSquat'])for(const duration of [30,45,60]){const p=plan(id,10),model=N.cooldownMovements(state,p,{now:'2026-01-05'});assert.equal(model.rows.reduce((n,r)=>n+r.seconds,0),600);for(const row of model.rows){assert.equal(row.secondsPerSide*row.sides,row.seconds);for(const alternative of row.alternatives){assert.equal(alternative.seconds,row.seconds);assert.equal(alternative.secondsPerSide*alternative.sides,row.seconds);}}}
assert.doesNotMatch(pressCool,/data-open-source|Wildman|allocation|progression credit/);
assert.deepEqual(N.cooldownMovements(state,plan('press'),{now:'2026-01-05'}).rows.map(r=>r.sourceId),[130,129,137,135,132]);



// Verify the real checkpoint functions rather than punctuation in their source.
// Browser suites separately exercise start/cancel, foreground/background clocks,
// strength/mobility exclusion and reset controls; those are UI interactions.
const checkpointStart=app.indexOf('let mobilityStartedAt'),checkpointEnd=app.indexOf('function mobilityRoutine(',checkpointStart);
assert.ok(checkpointStart>0&&checkpointEnd>checkpointStart);
const checkpointSource=app.slice(checkpointStart,checkpointEnd);
const storage=new Map(),key='sl-dev-preview-mobility-active-v1',now=1_000_000;
const browserStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
const run=draft=>{const intervals=[];const result=Function('sessionStorage','Date','setInterval','updateMobilityClock','draft',checkpointSource+';recoverMobilityCheckpoint();return {startedAt:mobilityStartedAt,routine:mobilityActiveRoutine};')(browserStorage,{now:()=>now},fn=>{intervals.push(fn);return intervals.length;},()=>{},draft);return {...result,intervals:intervals.length};};
assert.equal(run(null).startedAt,0,'No checkpoint means no active mobility');
const routine=Array.from({length:9},(_,i)=>({min:i===4?4:2,title:'Stage '+i,detail:'Gentle movement'}));
storage.set(key,JSON.stringify({version:1,startedAt:now-300000,routine}));
const recovered=run(null);
assert.equal(recovered.startedAt,now-300000,'Recover original elapsed time');
assert.equal(recovered.routine.length,9,'Recover frozen routine');
assert.equal(recovered.intervals,1,'Restart mobility clock');
assert.equal(run({id:'strength-draft'}).startedAt,0,'Never overlap saved strength');
assert.equal(storage.has(key),false,'Remove conflicting checkpoint');
for(const startedAt of [now+1,now-25*60*60*1000]){
 storage.set(key,JSON.stringify({version:1,startedAt,routine}));
 assert.equal(run(null).startedAt,0,'Reject future and expired checkpoints');
 assert.equal(storage.has(key),false,'Remove rejected checkpoint');
}
const mobilitySource=between('function mobilityRoutine(){','function mobilityPanel(');
assert.match(mobilitySource,/E\.mobilityFor\(state,\s*\{\s*now:\s*today\(\)\s*\}\)\.stages/);
assert.doesNotMatch(mobilitySource,/E\.plan|labels|press\|snatch/,'Interface delegates actual-work selection to the engine');
console.log('PASS active pattern-aware preparation rendering, exact protected allocations, duration disclosures and actual mobility recovery/exclusion/expiry behavior');
