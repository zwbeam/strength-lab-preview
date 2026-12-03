'use strict';
// git show 9b7d7be:engine.js > /tmp/prior-engine.js
// node scripts/compare-foundation-capacity.cjs /tmp/prior-engine.js
const path=require('node:path'),assert=require('node:assert/strict'),{E,N,C,fresh,actual}=require('../tests/fixtures/core-window.cjs');
const engines=[...(process.argv[2]?[['before',require(path.resolve(process.argv[2]))]]:[]),['after',E]];
for(const minutes of [30,45,60])for(const [label,engine] of engines){
 const s=fresh(minutes);s.trainingPreferences={...s.trainingPreferences,daysPerWeek:3,useKb:true,useClub:true,useComplexes:false,useDoubleKb:false,conditioning:false,skillSessions:false};s.programComposition.blocks=['abc','bodyweightPull','groundPractice'];const counts={saved:0,core:0,returns:0},touches={},milestones={};
 for(let n=0;n<100;n++){const when=C.add('2026-06-01',Math.floor(n/3)*7+[0,2,4][n%3]),p=engine.plan(s,{now:when});assert.ok(p.total<=minutes);if(!p.items.length)continue;const items=N.records(p,actual(p));s.sessions.push({id:'capacity-'+n,date:when,title:p.day.name,block:p.block,slot:p.slot,calendarVersion:1,plan:p,items});s.deferredByBlock=engine.deferredBlocksAfter(s.deferredByBlock||{},p,items);counts.saved++;counts.core+=p.block==='abc';for(const x of items){touches[x.id]=(touches[x.id]||0)+1;counts.returns+=x.mode==='reentry';if(!milestones[x.id]&&engine.stateFor(s,x.id,{now:when}).cycles)milestones[x.id]=when;}}
 engine.validateBackup(s);console.log(JSON.stringify({label,minutes,counts,touches,milestones}));
}
