'use strict';
// git show 19adaaa:engine.js > /tmp/prior-engine.js
// node scripts/compare-core-days.cjs /tmp/prior-engine.js
const path=require('node:path'),assert=require('node:assert/strict'),{E,N,C,actual}=require('../tests/fixtures/core-window.cjs'),{fixture,date}=require('../tests/core-day-coverage');
if(!process.argv[2])throw Error('Supply an exported baseline engine path');
for(const [label,engine] of [['before',require(path.resolve(process.argv[2]))],['after',E]]){
 const s=fixture(),counts={workouts:0,core:0,row:0,hinge:0,returns:0},milestones={};
 for(let n=0;n<80;n++){
  const when=C.add(date,Math.floor(n/2)*7+(n%2)*3),p=engine.plan(s,{now:when});assert.ok(p.total<=30);if(!p.items.length)continue;counts.workouts++;if(p.block==='abc')counts.core++;
  for(const rx of p.items){if(rx.id==='bodyweightRow')counts.row++;if(rx.id==='hingePractice')counts.hinge++;if(rx.mode==='reentry')counts.returns++;}
  const items=N.records(p,actual(p));s.sessions.push({id:'compare-'+n,date:when,title:p.day.name,block:p.block,slot:p.slot,calendarVersion:1,plan:p,items});s.deferredByBlock=engine.deferredBlocksAfter(s.deferredByBlock||{},p,items);
  for(const id of ['hingePractice','bodyweightRow'])if(!milestones[id]&&engine.stateFor(s,id,{now:when}).cycles>0)milestones[id]=when;
 }
 console.log(JSON.stringify({label,counts,milestones}));
}
