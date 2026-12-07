/* All incomplete lessons must be flagged in Learn. Run: node tests/instruction-coverage-regression.js */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const data=require('../movement-instruction.js');
const partial=Object.entries(data.entries).filter(([,entry])=>entry.coverage!=='reviewed outline');
assert.equal(partial.length,16,'review coverage count changed; review notice and audit');
// Exercise the active dialog, not text in a retired encyclopedia renderer.
const vm=require('node:vm'),engineForDialog=require('../engine'),learningForDialog=require('../learning').create(engineForDialog,data),nodes={'#movement-dialog-title':{},'#movement-dialog-body':{},'#movement-dialog':{showModal(){}}};
const context={Q:{development:()=>null,techniqueReview:()=>null},state:{},today:()=>'2026-06-04',readiness:'normal',draft:null,E:engineForDialog,Learning:learningForDialog,esc:x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),$:id=>nodes[id]};vm.createContext(context);
const start=app.indexOf('function lessonNotice('),end=app.indexOf('\nfunction ',app.indexOf('function openMovement(')+1);assert.ok(start>=0&&end>start);vm.runInContext(app.slice(start,end),context);
const atlasStart=app.indexOf('function movementProgramming('),atlasEnd=app.indexOf('\nfunction ',app.indexOf('function atlasInstruction('));vm.runInContext(app.slice(atlasStart,atlasEnd),context);
for(const [id] of partial){const html=context.atlasInstruction(id);assert.doesNotMatch(html,/Instruction incomplete|not a complete technique lesson/);assert.match(html,/Setup|How to do it/);}

for(const [id] of partial){context.openMovement(id);const html=nodes['#movement-dialog-body'].innerHTML;assert.match(html,/Instruction incomplete/);assert.match(html,/not a complete technique lesson/);assert.ok(html.indexOf('Instruction incomplete')<html.indexOf('buttonrow'),'Notice precedes video links');assert.match(context.lessonNotice(id,true),/Instruction incomplete/);}
for(const [id,entry] of Object.entries(data.entries))if(entry.coverage==='reviewed outline')assert.equal(context.lessonNotice(id,true),'');
for(const [id,entry] of partial)assert.ok(typeof entry.coverage==='string'&&entry.coverage.length>0,'missing coverage label '+id);
// Preserve evidence provenance when instructional copy is expanded.
for (const id of ['cast','getup','doublePress','pushup','snatch']) {
  const entry=data.entries[id];
  assert.ok(entry && /partial/i.test(entry.coverage),id+': visually unverified technique must remain flagged');
  assert.ok(entry.sourceIds.length>0 && entry.videoSourceIds.length>0,id+': missing attributed lesson/video');
  assert.ok(entry.evidence.length>0 && entry.evidence.every(e=>entry.sourceIds.includes(e.sourceId)),id+': evidence must match declared sources');
  for(const sourceId of entry.videoSourceIds)assert.ok(Object.hasOwn(data.sources,sourceId),id+': video source missing from catalog '+sourceId);
}
for (const id of ['carry','front']) {
  const entry=data.entries[id];
  assert.ok(entry && /app-authored|unverified|pending/i.test(entry.coverage),id+': unsourced lesson must be disclosed');
  assert.deepEqual(entry.sourceIds,[],id+': do not cite a different exercise as technique evidence');
  assert.deepEqual(entry.videoSourceIds,[],id+': do not link an unrelated exercise as instructional video');
}
// These two prescribed movements are not source-verified. Keep the engine
// catalog and Learn warnings in sync until a deliberate exercise review.
const engine=require('../engine.js');
for(const id of ['carry','front']) {
  assert.ok(Object.hasOwn(engine.MOVES,id),id+': exercise catalog changed; review instructional coverage');
  assert.equal(typeof engine.MOVES[id].name,'string',id+': missing exercise name');
  assert.ok(data.entries[id].coverage!=='reviewed outline',id+': unsourced exercise must not appear fully reviewed');
}
console.log('PASS '+(partial.length+6)+' incomplete-instruction safeguards');

// A newly registered movement must never break Learn before its dedicated
// lesson exists. Missing lessons remain honestly pending rather than fabricated.
const learn=require('../learning.js').create(engine,data);
for(const id of Object.keys(engine.MOVES)){
 const lesson=learn.instruction(id);assert.ok(lesson&&typeof lesson.coverage==='string',id+': missing accessible coverage state');
 for(const field of ['setup','steps','bracing','mistakes','sourceIds','videoSourceIds'])assert.ok(Array.isArray(lesson[field]),id+': malformed '+field);
 if(!Object.hasOwn(data.entries,id)){assert.match(lesson.coverage,/pending/);assert.deepEqual(learn.videos(id),[]);}
}
console.log('PASS: every canonical movement has a renderable reviewed or explicitly pending lesson');
