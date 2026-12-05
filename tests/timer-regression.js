/* Browser-adjacent timer tests. Run: node tests/timer-regression.js */
'use strict';
const assert=require('node:assert/strict'),T=require('../session-timer.js');
let passed=0;
function test(name,fn){try{fn();passed++;console.log('PASS',name)}catch(e){console.error('FAIL',name,e.message);process.exitCode=1}}
test('countdown tracks wall clock',()=>assert.equal(T.remaining({running:true,endAt:6000},1000),5));
test('pause and resume preserve remaining time',()=>{const d={clock:{remaining:10,running:false}};T.resume(d,1000);T.pause(d,5000);assert.equal(d.clock.remaining,6);assert.equal(d.clock.running,false);T.resume(d,6000);assert.equal(T.remaining(d.clock,9000),3)});
test('background timer expiration completes sequence',()=>{const d={timerVersion:3,timerMode:'automatic',stage:'work',plan:{items:[{name:'Test',sets:1,reps:4,rest:0,timed:true,roundSeconds:4}]},items:[{sets:[{done:false}]}]};T.enterWork(d,1000);T.tick(d,10000);assert.equal(d.clock.kind,'complete')});
test('grind notebook timer counts three-minute rounds without extra rest',()=>{
 const d={timerVersion:3,timerMode:'automatic',stage:'work',
  plan:{items:[{id:'doublePress',name:'Double clean and press',sets:3,reps:3,
   roundSeconds:180,rest:150,timed:false}]},
  items:[{sets:[{done:false},{done:false},{done:false}]}]};
 const q=T.queue(d);
 assert.equal(q.length,3,'each timed round must be one timer entry');
 assert.deepEqual(q.map(x=>x.seconds),[180,180,180],
  'timer must use three-minute round boundaries');
 assert.ok(q.every(x=>x.kind==='work'),'no extra 150-second rest segment');
 assert.equal(q.reduce((n,x)=>n+x.seconds,0),540,'three rounds must total nine minutes');
 T.enterWork(d,1000);
 T.tick(d,541000);
 assert.equal(d.clock.kind,'complete','timer must finish at round boundary');
});
test('paused timer ignores background time and resumes exactly once',()=>{
 const d={timerVersion:3,timerMode:'automatic',stage:'work',
  plan:{items:[{name:'Timed practice',sets:2,reps:5,roundSeconds:60,rest:30,timed:true}]},
  items:[{sets:[{done:false},{done:false}]}]};
 T.enterWork(d,1000);
 T.pause(d,21000);
 assert.equal(d.clock.remaining,40,'pause after 20 seconds must preserve 40');
 T.tick(d,3600000);
 assert.equal(d.clock.remaining,40,'background time must not consume paused seconds');
 assert.equal(d.clock.cursor,0,'background time must not advance paused round');
 T.resume(d,3600000);
 T.tick(d,3640000);
 assert.equal(d.clock.cursor,1,'resumed timer must advance one round at its boundary');
 assert.equal(d.clock.kind,'work','next round must start without duplicate rest');
 T.tick(d,3700000);
 assert.equal(d.clock.kind,'complete','second round must finish once');
});
test('timer modes preserve manual and hybrid control boundaries',()=>{
 const make=timerMode=>({timerVersion:3,timerMode,stage:'work',
  plan:{items:[{name:'Press',sets:1,reps:5,roundSeconds:10,timed:true},
   {name:'Squat',sets:1,reps:5,roundSeconds:10,timed:true}]},
  items:[{sets:[{done:false}]},{sets:[{done:false}]}]});
 const automatic=make('automatic');
 T.enterWork(automatic,1000);
 assert.equal(automatic.clock.running,true,'automatic begins running');
 T.tick(automatic,11000);
 assert.equal(automatic.clock.item,1,'automatic advances to next exercise');
 assert.equal(automatic.clock.running,true,'automatic starts next exercise');
 const manual=make('manual');
 T.enterWork(manual,1000);
 assert.equal(manual.clock.running,false,'manual waits for user');
 T.resume(manual,1000);
 T.tick(manual,11000);
 assert.equal(manual.clock.item,1,'manual advances at elapsed boundary');
 assert.equal(manual.clock.running,false,'manual must not auto-start next exercise');
 const hybrid=make('hybrid');
 T.enterWork(hybrid,1000,true);
 T.tick(hybrid,11000);
 assert.equal(hybrid.clock.item,1,'hybrid advances to next exercise');
 assert.equal(hybrid.clock.running,false,'hybrid waits at exercise boundary');
 assert.equal(hybrid.clock.awaitConfirmation,true,'hybrid marks confirmation required');
});
test('timer completion and skip never mark exercise sets done',()=>{
 const make=()=>({timerVersion:3,timerMode:'automatic',stage:'work',
  plan:{items:[{name:'Press',sets:2,reps:5,roundSeconds:10,timed:true}]},
  items:[{sets:[{done:false},{done:false}]}]});
 const elapsed=make();
 T.enterWork(elapsed,1000);
 T.tick(elapsed,30000);
 assert.equal(elapsed.clock.kind,'complete','elapsed sequence finishes pacing');
 assert.deepEqual(elapsed.items[0].sets.map(x=>x.done),[false,false],
  'elapsed timer must not record performed sets');
 const skipped=make();
 T.enterWork(skipped,1000);
 T.skip(skipped,2000);
 T.skip(skipped,3000);
 assert.equal(skipped.clock.kind,'complete','skipped sequence finishes pacing');
 assert.deepEqual(skipped.items[0].sets.map(x=>x.done),[false,false],
  'skip must not award strength completion');
 const logged=make();
 T.enterWork(logged,1000);
 logged.items[0].sets[0].done=true;
 T.logged(logged,0,0,true,2000);
 assert.deepEqual(logged.items[0].sets.map(x=>x.done),[true,false],
  'logging first set must not automatically credit second');
});
console.log(passed+'/7 timer checks passed');

// Flexible cooldown: min windows stay inside the original budget; optional
// extensions affect only pacing, mirror both sides, survive reload and are capped.
{
 const N=require('../notebook'),E=require('../engine'),{fresh}=require('./fixtures/core-window.cjs');
 const plan={items:[{id:'press',weight:12}],budget:E.timeBudget(45)},rows=N.cooldownMovements(fresh(45),plan,{now:'2026-01-05'}).rows;
 const d={plan,items:[{sets:[{done:false}]}],timerVersion:3,timerMode:'automatic',cooldownRows:rows};const before=JSON.stringify(d.items),written=JSON.stringify(plan);
 T.cooldown(d,1000);assert.equal(T.timeLeft(d,1000),600);assert.equal(d.clock.label,'Sphinx');T.tick(d,121000);assert.equal(d.clock.completed,true);assert.equal(d.cooldownIndex,0,'Expiry waits for user to extend or continue');T.add(d,30,121000);assert.equal(d.clock.remaining,30);assert.equal(T.timeLeft(d,121000),510);T.skip(d,121000);assert.equal(d.clock.label,'Forward fold');T.skip(d,121000);assert.match(d.clock.label,/first side/);
 T.add(d,30,121000);assert.equal(d.clock.remaining,90);const reload=JSON.parse(JSON.stringify(d));T.skip(reload,121000);assert.match(reload.clock.label,/other side/);assert.equal(reload.clock.remaining,90);assert.equal(T.canExtendCooldown(reload),false);T.add(reload,30,121000);assert.equal(reload.clock.remaining,90);
 T.skip(reload,121000);for(let i=0;i<10;i++)T.add(reload,30,121000);assert.equal(reload.clock.remaining,180);assert.equal(T.canExtendCooldown(reload),false);T.skip(reload,121000);assert.equal(reload.clock.remaining,180);T.skip(reload,121000);assert.equal(reload.clock.label,'Wrist and forearm stretch');assert.equal(T.canExtendCooldown(reload),false);T.skip(reload,121000);assert.equal(reload.clock.label,'Cooldown complete');assert.equal(T.timeLeft(reload,121000),0);T.primary(reload,121000);assert.equal(reload.clock.label,'Cooldown complete');assert.equal(JSON.stringify(reload.items),before);assert.equal(JSON.stringify(reload.plan),written);
 const long={plan,items:[],timerMode:'manual',cooldownRows:rows};T.cooldown(long,0);let total=0;while(long.clock.cooldownRow!==undefined){while(T.canExtendCooldown(long))T.add(long,30,0);total+=long.clock.remaining;T.skip(long,0);}assert.equal(total,1200);assert.equal(rows.reduce((n,r)=>n+r.seconds,0),600);
 const old={plan,items:[],timerMode:'manual'};T.cooldown(old,0);assert.equal(old.clock.remaining,600);assert.equal(old.clock.cooldownRow,undefined);
 console.log('PASS flexible 10–20 minute cooldown, equal sides, caps, optional expiry, restored draft, no actual-work mutation and legacy timer compatibility');
}
