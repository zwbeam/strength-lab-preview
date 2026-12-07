'use strict';
const assert=require('node:assert/strict'),T=require('../session-timer');
function fixture(){return{timerVersion:3,timerMode:'manual',plan:{items:[],budget:{warmup:8,cooldown:10}},items:[]};}
const d=fixture(),items=JSON.stringify(d.items),start=100000;
T.startGuided(d,'warmup',[{label:'Shoulders · round 1',seconds:60},{label:'Hips · round 1',seconds:60}],start);
assert.equal(d.clock.running,true);T.tick(d,start+60000);assert.equal(d.clock.label,'Hips · round 1');assert.equal(T.guidedElapsed(d,start+90000),90);
T.pause(d,start+90000);assert.equal(T.remaining(d.clock,start+200000),30);assert.equal(T.guidedElapsed(d,start+200000),90);
T.add(d,30,start+200000);assert.equal(T.remaining(d.clock,start+200000),60);T.resume(d,start+200000);T.tick(d,start+260000);assert.equal(d.guided.completed,true);assert.equal(d.clock.running,false);assert.equal(T.guidedElapsed(d,start+260000),150);assert.equal(JSON.stringify(d.items),items);
T.add(d,30,start+270000);assert.equal(T.remaining(d.clock,start+270000),30);assert.equal(d.guided.completed,false);
const c=fixture();T.startGuided(c,'cooldown',[{label:'Hip hold · first side',seconds:60,maxSeconds:180,group:'hip',sides:2,side:0},{label:'Hip hold · other side',seconds:60,maxSeconds:180,group:'hip',sides:2,side:1}],start);T.add(c,30,start+10000);assert.equal(T.remaining(c.clock,start+10000),80);assert.equal(c.guided.steps[1].seconds,90);T.tick(c,start+90000);assert.equal(c.clock.label,'Hip hold · other side');T.add(c,30,start+90000);assert.equal(T.remaining(c.clock,start+90000),120,'Extra time remains available on the second side');
const m=fixture();T.startGuided(m,'mobility',[{label:'Spinal rocks',seconds:120},{label:'Seated twist',seconds:180}],start);T.tick(m,start+300000);assert.equal(m.guided.completed,true);assert.equal(T.guidedElapsed(m,start+300000),300);assert.equal(JSON.stringify(m.items),'[]');
assert.throws(()=>T.startGuided(fixture(),'mobility',[{label:'Bad',seconds:0}],start));assert.equal(T.validateGuided({...m.guided,steps:Array.from({length:65},()=>({label:'Too many',seconds:1}))}),false);
console.log('PASS shared named warmup/cooldown/mobility clock, background transitions, pause/resume, matching holds, always-available extra time and no workout credit');
