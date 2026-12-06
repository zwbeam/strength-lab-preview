'use strict';
const assert=require('node:assert/strict'),E=require('../engine'),N=require('../notebook');
const record=(id,sets,extra={})=>({id,weight:12,unit:E.MOVES[id].unit,actualSets:sets.length,sets:sets.map(x=>({done:true,weight:12,...x})),...extra});
assert.equal(N.workReceipt(record('squat',[{reps:5},{reps:8},{reps:20,done:false}])),'13 reps total · 2 sets');
assert.equal(N.workReceipt(record('snatch',[{reps:5,leftReps:5,rightReps:3},{reps:6,leftReps:6,rightReps:4}])),'L 11 / R 7 reps total · 2 sets');
assert.equal(N.workReceipt(record('doubleDeadlift',[{reps:5}])),'5 reps total · 1 set');
assert.match(N.workReceipt(record('complexCleanPress',[{reps:3,leftReps:3,rightReps:3}])),/L 3 \/ R 3 sequences/);
assert.equal(N.workReceipt(record('getup',[{reps:90,leftReps:2,rightReps:2}],{durationScope:'total',prescription:{timed:true}})),'90 sec recorded time');
assert.equal(N.workReceipt(record('getup',[{reps:90,leftReps:2,rightReps:2,continuous:true,timingValid:true}],{durationScope:'total',prescription:{timed:true}})),'90 sec total under load');
assert.equal(N.workLoad(record('squat',[{reps:3,weight:12},{reps:3,weight:14},{reps:3,weight:32,skipped:true}])),'12–14 kg');
assert.equal(N.timingReceipt(record('snatch',[{reps:5}],{roundSeconds:60})),'60s round target');assert.equal(N.timingReceipt(record('snatch',[{reps:5,roundSeconds:65}],{roundSeconds:60})),'65s rounds recorded');assert.equal(N.timingReceipt(record('squat',[{reps:5,restSeconds:0}],{rest:60})),'0s rest recorded');
assert.equal(N.receiptResult(record('squat',[{reps:3,weight:12}],{prescription:{weight:14},completed:false})),'Load changed');assert.equal(N.receiptResult(record('snatch',[{reps:5,leftReps:5,rightReps:3}],{completed:false})),'Sides not matched');
const state={sessions:[],weights:{}},before=JSON.stringify(state),base={sets:3,reps:6,rest:60,weight:12,stage:0,stagePhase:'volume',phase:'volume',streak:0,policy:{stages:[{sets:3,reps:6},{sets:4,reps:6},{sets:5,reps:6}],exposures:2,profile:'legacy'}};
function insight(id,st,rx={},opts={}){return N.create({...E,stateFor:()=>st,prescription:()=>({...st,mode:'volume',...rx}),records:()=>[]}).cycleInsight(state,id,opts);}
let x=insight('squat',base);assert.match(x.short,/3 → 5/);assert.match(x.target,/3 sets × 6/);assert.match(x.earn,/2 more times/);assert.match(x.action,/4 sets × 6/);
x=insight('squat',{...base,stage:1,sets:4,streak:1});assert.match(x.earn,/once more/);assert.match(x.action,/5 sets × 6/);assert.match(x.built,/already earned 3 sets × 6/);assert.doesNotMatch(x.built,/earned 4 sets/);
x=insight('squat',{...base,stage:2,sets:5});assert.match(x.short,/Final target/);assert.doesNotMatch(x.short,/5 → 5/);
x=insight('snatch',{...base,sets:16,reps:6,stagePhase:'density',policy:{...base.policy,roundSeconds:60,density:[{sets:16,reps:6},{sets:10,reps:10}]}});assert.match(x.short,/16 → 10/);assert.match(x.target,/16 rounds × 6 reps each side/);assert.match(x.endpoint,/10 rounds × 10 reps each side/);
x=insight('getup',{...base,sets:1,reps:180,policy:{...base.policy,timed:true,durationScope:'total',stages:[{sets:1,reps:180},{sets:1,reps:600}]}});assert.match(x.target,/3 min total/);assert.match(x.endpoint,/10 min total/);assert.doesNotMatch(x.target,/each side/);
x=insight('cast',{...base,sets:2,reps:30,policy:{...base.policy,timed:true,stages:[{sets:2,reps:30},{sets:6,reps:30}]}});assert.match(x.short,/Build timed sets · 2 → 6/);assert.doesNotMatch(x.short,/30 sec → 30 sec/);
x=insight('clubInside',{...base,sets:4,reps:5,policy:{...base.policy,continuous:true,stages:[{sets:4,reps:5},{sets:20,reps:5}]}});assert.match(x.method,/Continuous/);assert.match(x.principle,/setting the weight down changes the task/);
x=insight('press',{...base,track:'heavy',policy:{...base.policy,profile:'wave',config:{lightWeight:12,heavyWeight:16}}});assert.match(x.short,/Heavy day/);assert.match(x.earn,/Both tracks/);assert.doesNotMatch(x.earn,/2 more times/);
x=insight('squat',{...base,phase:'ready'});assert.match(x.earn,/earned this cycle endpoint/);assert.doesNotMatch(x.action,/automatically increase/);
x=insight('squat',base,{mode:'recovery'});assert.match(x.earn,/does not earn an ordinary progression step/);
x=insight('squat',base,{}, {enabled:false});assert.equal(x.working,false);assert.equal(x.target,'No current prescription');assert.equal(x.earn,'');
x=insight('squat',{...base,hold:'Pain review required'});assert.match(x.target,/Pause/);assert.equal(x.working,false);
assert.equal(JSON.stringify(state),before);console.log('PASS actual per-side/paired/sequence/time receipts, mixed loads, method-specific cycle meaning, authoritative repeat gates, recovery/holds/history-only and immutable state');

const crypto=require('node:crypto');for(const anchor of require('../research/progress-interpretation-evidence.json').sources){assert.notEqual(anchor.id,441);const source=require('../sources-'+String(Math.floor(anchor.id/30)).padStart(2,'0')+'.json').find(x=>x.id===anchor.id);assert.ok(source.text.includes(anchor.quote));assert.equal(source.url,anchor.url);assert.equal(crypto.createHash('sha256').update(source.text).digest('hex'),anchor.sha256);}
