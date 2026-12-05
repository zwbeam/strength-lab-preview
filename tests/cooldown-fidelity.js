'use strict';
const assert=require('node:assert/strict'),{E,fresh}=require('./fixtures/core-window.cjs');
const N=require('../notebook');
const date='2026-06-01';
function plan(id,minutes=45){return{items:[{id,weight:E.MOVES[id].gear==='club'?5:12}],budget:E.timeBudget(minutes)};}
if(require.main===module){
 for(const minutes of [45,60])for(const id of ['press','row','doublePress','clubInsideIntro','bodyweightSquat','getupFloor']){
 const s=fresh(minutes),p=plan(id,minutes),before=JSON.stringify(s),written=JSON.stringify(p),cool=E.preparationFor(s,p,{now:date}).cooldown;
 assert.deepEqual(cool.stages.slice(0,4).map(x=>x.sourceId),[130,129,137,135],'Task-specific options must not overwrite the foundational rotation citation');
 assert.deepEqual(cool.stages.slice(0,4).map(x=>x.sides),[1,1,2,2]);
 const view=N.cooldownMovements(s,p,{now:date});assert.deepEqual(view.rows.slice(0,4).map(x=>x.sourceId),[130,129,137,135]);assert.deepEqual(view.rows.slice(0,4).map(x=>x.name),['Sphinx','Forward fold','Seated twist','Hip-flexor stretch']);assert.equal(view.rows.reduce((n,x)=>n+x.seconds,0),600);for(const row of view.rows){assert.equal(row.secondsPerSide*row.sides,row.seconds);for(const option of row.alternatives){assert.equal(option.seconds,row.seconds);assert.equal(option.secondsPerSide*option.sides,row.seconds);}}
 for(const stage of cool.stages){assert.equal(stage.phases.reduce((n,x)=>n+x.seconds,0),stage.minutes*60);if(stage.sides===2)assert.equal(stage.phases[0].seconds,stage.phases[1].seconds);for(const option of stage.alternatives){assert.equal(option.minutes,stage.minutes);assert.equal(option.phases.reduce((n,x)=>n+x.seconds,0),stage.minutes*60);if(option.sides===2)assert.equal(option.phases[0].seconds,option.phases[1].seconds);}}
 assert.equal(E.preparationFor(s,p,{now:date}).warmup.sourceTransitionMinutes,2);assert.equal(cool.stages.reduce((n,x)=>n+x.minutes,0),10);assert.match(cool.stages[3].text,/hip.flexor/i);assert.equal(JSON.stringify(s),before);assert.equal(JSON.stringify(p),written);
 if(['bodyweightSquat','getupFloor'].includes(id))assert.ok(cool.stages[3].alternatives.some(x=>x.sourceId===136&&x.sides===2));
 if(['press','doublePress'].includes(id))assert.ok(cool.stages[0].alternatives.some(x=>x.sourceId===139));
 if(id==='row'||id==='clubInsideIntro')assert.ok(cool.stages.some(x=>x.sourceId===132));assert.equal(cool.stages[1].alternatives.some(x=>x.sourceId===132),false);
 }
 console.log('PASS source-specific cooldown order/citations, equal side windows, task-specific alternatives, exact ten-minute allocation and immutable plans/state at 45/60 minutes');
}
module.exports={plan};
