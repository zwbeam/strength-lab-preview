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

const L=require('../training-language'),A=require('../training-atlas');
assert.equal(insight('squat',base).method,L.methods.volume);assert.equal(A.detail('teachings:volume',E).title,L.methods.volume);assert.equal(A.detail('teachings:density',E).title,L.methods.density);
assert.equal(insight('squat',base,{}, {enabled:false}).lesson,'reading-log');
const session=(date,items)=>({date,items}),volume=(weight,reps=5,extra={})=>record('squat',[{reps,weight}],{weight,mode:'volume',...extra});
const history={sessions:[session('2025-01-01',[volume(12)]),session('2025-02-01',[volume(14)]),session('2025-03-01',[volume(12,8)]),session('2025-04-01',[volume(12,10,{mode:'density'})]),session('2025-05-01',[volume(12,3,{mode:'recovery'})]),session('2025-06-01',[volume(12,3,{performed:false})]),session('2099-01-01',[volume(32)])]},snapshot=JSON.stringify(history);
let groups=N.loadHistory(history,'squat',{now:'2025-12-01'});assert.equal(groups.length,4);let volume12=groups.find(g=>g.load==='12 kg'&&g.method===L.methods.volume);assert.equal(volume12.workouts,3);assert.match(volume12.first,/5 reps/);assert.match(volume12.latest,/3 reps/);assert.equal(volume12.firstDate,'2025-01-01');assert.equal(volume12.lastDate,'2025-06-01');assert.ok(groups.some(g=>g.method===L.methods.density));assert.ok(groups.some(g=>g.method==='Practice / recovery'));assert.ok(!groups.some(g=>g.load==='32 kg'));assert.equal(JSON.stringify(history),snapshot);
const variants={sessions:[session('2025-01-01',[volume(12,5,{prescription:{profile:'wave',track:'light'}})]),session('2025-02-01',[volume(12,3,{prescription:{profile:'wave',track:'heavy'}})]),session('2025-03-01',[volume(12,3,{sets:[{done:true,reps:3,weight:12},{done:true,reps:3,weight:14}]})]),session('2025-04-01',[volume(12,0,{sets:[{done:false,reps:5,weight:12}]})])]};
groups=N.loadHistory(variants,'squat',{now:'2025-12-01'});assert.equal(groups.length,3);assert.deepEqual(groups.filter(g=>g.method===L.methods.wave).map(g=>g.track).sort(),['heavy','light']);assert.ok(groups.some(g=>g.load==='12–14 kg'));
assert.ok(groups.every(g=>!Object.hasOwn(g,'completedCycles')));console.log('PASS shared method vocabulary, read-only actual-load history, repeated-load visits, separate methods/tracks, mixed loads, future/empty exclusions, partial work included and no inferred cycle completions');
const oldStationHistory={sessions:[80,100].map((height,i)=>session('2025-01-0'+(i+1),[record('bodyweightRow',[{reps:5,weight:0,stationHeightCm:height,legPosition:'straight'}],{weight:0,bodyweight:true,mode:'volume',prescription:{station:{kind:'rowBar',heightCm:80}}})]))};assert.equal(N.loadHistory(oldStationHistory,'bodyweightRow',{now:'2025-12-01'}).length,2,'Archived actual setup changes must remain separate even with the same old prescribed setup');

// These bars represent prescribed targets, not inferred completed work.
x=insight('squat',base);assert.equal(x.position.value,3/5);assert.match(x.position.label,/Next target: 3 of 5 sets/);assert.doesNotMatch(x.position.label,/earned|complete/);
x=insight('squat',{...base,sets:5,stage:2});assert.equal(x.position.value,1);assert.match(x.position.label,/Next target/);assert.doesNotMatch(x.position.label,/earned/);
x=insight('squat',{...base,sets:5,stage:2,phase:'ready'});assert.match(x.position.label,/goal earned/);
x=insight('snatch',{...base,sets:16,reps:6,stagePhase:'density',policy:{...base.policy,density:[{sets:16,reps:6},{sets:10,reps:10}]}});assert.equal(x.position.value,0);assert.match(x.position.label,/16 rounds → 10 round goal/);
x=insight('getup',{...base,sets:1,reps:180,policy:{...base.policy,timed:true,durationScope:'total',stages:[{sets:1,reps:180},{sets:1,reps:600}]}});assert.equal(x.position.value,.3);assert.match(x.position.label,/3 min of 10 min total under load/);
assert.equal(insight('squat',base,{mode:'recovery'}).position,null);assert.equal(insight('squat',base,{}, {enabled:false}).position,null);assert.equal(insight('squat',{...base,hold:'Review'}).position,null);assert.equal(insight('press',{...base,policy:{...base.policy,profile:'wave',config:{lightWeight:12,heavyWeight:16}}}).position,null);assert.equal(JSON.stringify(state),before);
console.log('PASS method-specific prescribed-target bars, earned endpoint distinction, density direction, timed scope and no bar for reduced/held/inactive or independent heavy-light tracks');
x=insight('squat',base,{mode:'light',sets:2,reps:3});assert.equal(x.position,null);assert.match(x.target,/2 sets × 3/);assert.match(x.earn,/Maintenance does not advance/);assert.equal(insight('complexCleanPress',base).position.fullPrescription,true);assert.match(insight('complexCleanPress',base).position.label,/sequences/);
const noteState={sessions:[{notes:'Session note'}]},noteRecord={...record('squat',[{reps:3}]),date:'2025-01-01',_sessionOrder:0,note:'Movement note'};
const noteNotebook=N.create({...E,stateFor:()=>base,prescription:()=>({...base,mode:'volume'}),records:()=>[noteRecord]});assert.deepEqual(noteNotebook.cycleInsight(noteState,'squat').last.notes,['Movement note','Session note']);noteRecord.note='Session note';assert.deepEqual(noteNotebook.cycleInsight(noteState,'squat').last.notes,['Session note']);
