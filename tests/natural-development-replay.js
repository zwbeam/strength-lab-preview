'use strict';
const assert=require('node:assert/strict'),E=require('../engine'),Q=require('../coach'),N=require('../notebook'),{fresh,actual}=require('./focused-coach');
for(const minutes of [45,60]){
 let s=fresh(minutes);s.trainingPreferences={...s.trainingPreferences,useClub:false,useDoubleKb:false,useDoubleClub:false};const introductions=[],phases=new Set();let workouts=0;
 for(let i=0;i<312;i++){
  const now=new Date(Date.UTC(2026,0,5+Math.floor(i/3)*7+[0,2,4][i%3]+(i>=96?35:0))).toISOString().slice(0,10),readiness=i%19===18?'low':'normal';if(i%17===16)continue;
  // This fixture explicitly represents a user who has learned each offered task
  // and confirms the familiar load. The engine never supplies that confirmation.
  const d=Q.development(s,{now,readiness});if(d){s=Q.beginDevelopment(s,d.id,d.loads[0],{now,readiness,confirmedTechnique:true});introductions.push(d.id);}
  const p=Q.plan(s,{now,minutes,readiness});assert.ok(p.total<=minutes);assert.equal(p.budget.warmup+p.budget.cooldown,18);if(!p.items.length)continue;
  assert.ok(p.items.every(rx=>E.availableWorkingLoads(s,rx.id).includes(rx.weight)));s=Q.prepare(s,p,{now,readiness});const items=N.records(p,actual(p));s.sessions.push({id:'recorded-'+i,date:now,title:p.day.name,plan:p,items});workouts++;
  for(const r of items)if(r.id==='snatch'&&r.completed)phases.add(r.prescription.phase);
  if(i%52===0)s=E.validateBackup(JSON.parse(JSON.stringify(s)));
 }
 assert.deepEqual(introductions,['singleArmSwing','singleRackSquat','snatch','getupFloor','getupElbow','getupHand','getupHipPass','getup']);assert.ok(workouts>200);assert.ok(phases.has('volume'),'Fresh setup must complete actual snatch volume work');assert.ok(phases.has('density')||E.records(s,'snatch').some(r=>r.completed&&r.weight>12),'An earned endpoint must permit actual higher-load volume or density, without forcing density before available weights');
 const end=Date.parse(s.sessions.at(-1).date+'T12:00:00Z'),recent=s.sessions.filter(x=>end-Date.parse(x.date+'T12:00:00Z')<=90*86400000).flatMap(x=>x.items).filter(x=>x.actualSets>0);
 for(const ids of [['squat','singleRackSquat'],['press','complexCleanPress'],['clean','complexCleanPress']])assert.ok(recent.filter(x=>ids.includes(x.id)).length>=6,'Foundational work must not disappear while density develops: '+ids.join('/'));
 assert.ok(E.records(s,'singleArmSwing').some(x=>x.completed),'The introductory single-arm cycle remains recorded after snatch development');assert.ok(recent.some(x=>x.id==='swing'));assert.ok(s.sessions.flatMap(x=>x.items).some(x=>x.completed&&x.weight>12),'Earned load development remains possible alongside skill and density work');assert.ok(E.records(s,'snatch').every(x=>!x.completed||E.progressionCredit(x)),'Every earned snatch step requires actual qualifying work');E.validateBackup(JSON.parse(JSON.stringify(s)));
 console.log('PASS '+minutes+'m two-year fresh setup: '+workouts+' actual workouts, explicit familiar-skill reviews, volume/density/load development, maintained foundations, missed/low-readiness work, 35-day absence and backup replay');
}

// Preferred paired modalities can start without enabling a separate single-tool
// program. The coach provides necessary foundation work and one truthful review.
const {setup}=require('./modality-preferences');
for(const mode of ['doubleKb','doubleClub']){
 let s=setup(mode);const introductions=[];
 for(let i=0;i<230;i++){
  const now=new Date(Date.UTC(2026,0,5+Math.floor(i/3)*7+[0,2,4][i%3])).toISOString().slice(0,10),d=Q.development(s,{now});if(d){s=Q.beginDevelopment(s,d.id,d.loads[0],{now,confirmedTechnique:true});introductions.push(d.id);}
  const p=Q.plan(s,{now,minutes:60});assert.ok(p.total<=60);assert.ok(p.items.every(rx=>Q.modality(rx.id)===mode||rx.role==='primer'||rx.role==='maintenance'));assert.ok(p.items.every(rx=>E.availableWorkingLoads(s,rx.id).includes(rx.weight)));if(!p.items.length)continue;s=Q.prepare(s,p,{now});s.sessions.push({id:mode+'-'+i,date:now,title:p.day.name,items:N.records(p,actual(p))});
 }
 const targets=mode==='doubleKb'?['doubleClean','doublePress','doubleSquat']:['doubleClubSwingClean','doubleClubPullover','doubleClubTechnicalSwipe'];
 for(const id of targets){assert.ok(introductions.includes(id),mode+' needs natural entry: '+id);assert.ok(E.records(s,id).filter(r=>r.completed).length>=2,mode+' needs its own real completed work: '+id);}assert.ok(introductions.length<=8,'One bounded development course, not expanding program administration');E.validateBackup(JSON.parse(JSON.stringify(s)));console.log('PASS '+mode+' fresh paired-only setup reaches '+targets.join(', ')+' through genuine foundations, explicit technique reviews, independent cycles, complete budgets and backup replay');
}
