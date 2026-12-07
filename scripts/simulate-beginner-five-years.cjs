/* Reproducible synthetic scenario; never merge its output with real training. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const J=require('../storage-journal'),E=require('../engine'),Q=require('../coach'),N=require('../notebook'),C=require('../rolling-calendar');
const output=path.resolve(process.argv[2]||'/workspace/shared/strength-lab-five-year');fs.mkdirSync(output,{recursive:true});
const DAY=86400000,start='2021-12-04',end='2026-12-04',firstMonday='2021-12-06';
const timestamp=d=>Date.parse(d+'T12:00:00Z'),date=t=>new Date(t).toISOString().slice(0,10);
let seed=20261204;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const integer=(a,b)=>a+Math.floor(random()*(b-a+1));
const weeks=Math.ceil((timestamp(end)-timestamp(firstMonday))/(7*DAY)),mobilityWeeks=[],intervals=[];
let week=integer(4,9)-1;while(week<weeks){mobilityWeeks.push(week);const gap=integer(4,9);intervals.push(gap);week+=gap;}
const mobilitySet=new Set(mobilityWeeks),shortWeeks=new Set(Array.from({length:weeks},(_,i)=>i).filter(i=>(i+1)%12===0));
const schedule=[];
for(let t=timestamp(firstMonday);t<timestamp(end);t+=DAY){const day=new Date(t).getUTCDay();if(![1,3,5].includes(day))continue;const w=Math.floor((t-timestamp(firstMonday))/(7*DAY));schedule.push({date:date(t),week:w,mobility:mobilitySet.has(w),minutes:shortWeeks.has(w)?30:45,shortReason:shortWeeks.has(w)?'12-week shorter-workout week':null});}
for(let half=0;half<10;half++){
 const from=new Date(timestamp(start));from.setUTCMonth(from.getUTCMonth()+half*6);const to=new Date(timestamp(start));to.setUTCMonth(to.getUTCMonth()+(half+1)*6);
 const candidates=schedule.filter(x=>timestamp(x.date)>=+from&&timestamp(x.date)<+to&&!x.mobility&&x.minutes===45);
 assert.ok(candidates.length>=6);for(let n=0;n<6;n++){const at=integer(0,candidates.length-1),selected=candidates.splice(at,1)[0];selected.minutes=30;selected.shortReason='six random shorter days per half-year';}
}
let state=Q.configure({version:33,sessions:[],weights:{},nextWeights:{},equipment:{},skills:{},workoutDraft:null},{kb:Array.from({length:11},(_,i)=>12+i*2),pairs:[],club:[15,17.5,20],clubPairs:[],experience:'beginner',daysPerWeek:3,minutes:45,useKb:true,useClub:true,useDoubleKb:false,useDoubleClub:false,startKb:12,startClub:15,confirmations:{}});
state.simulation={synthetic:true,seed:20261204,start,endExclusive:end,annualCapacityGrowth:0.10,notes:'SYNTHETIC TEST ONLY. Three appointments/week. Familiar starting loads and subsequent technique confirmations are simulation assumptions, not physical certification. Do not merge with real training.'};
const report={scenario:state.simulation,equipment:state.equipment,mobilityWeeks,intervals,shortWeeks:[...shortWeeks],schedule,skillReviews:[],declinedSkillReviews:[],loadActions:[],manualReductions:[],emptyStrengthDays:[],years:[],movements:{},warnings:[],maxBudgetOverrun:0};
function actual(plan,now){
 const years=(timestamp(now)-timestamp(start))/(365.2425*DAY);
 return N.newItems(plan).map((item,i)=>{const rx=plan.items[i],gear=E.MOVES[rx.id].gear,capacity=(gear==='kb'?12:15)*1.1**years,owned=E.availableWorkingLoads(state,rx.id),weight=rx.bodyweight?0:Math.max(...owned.filter(w=>w<=Math.min(rx.weight,capacity)+1e-9));assert.ok(rx.bodyweight||Number.isFinite(weight));
  if(!rx.bodyweight&&weight<rx.weight)report.manualReductions.push({date:now,id:rx.id,prescribed:rx.weight,actual:weight,capacity});
  return {...item,sets:item.sets.map(set=>({...set,weight,done:true,bothSides:true,leftReps:rx.durationScope==='total'?Math.max(1,rx.weakSide==='right'?Math.floor(rx.reps/60):Math.ceil(rx.reps/60)):rx.reps,rightReps:rx.durationScope==='total'?Math.max(1,rx.weakSide==='right'?Math.ceil(rx.reps/60):Math.floor(rx.reps/60)):rx.reps,...((rx.continuous||rx.withinSetContinuous)?{continuous:true}:{}),...(rx.roundSeconds?{roundSeconds:rx.roundSeconds,timingValid:true}:{})}))};
 });
}
function checkpoint(year,now){
 const records=state.sessions.filter(x=>x.date>=date(timestamp(start)+year*365.2425*DAY));
 return {year:year+1,through:now,strengthSessions:records.length,movements:Object.fromEntries(Object.keys(report.movements).map(id=>{const st=E.stateFor(state,id,{now});return [id,{weight:st.weight,phase:st.phase,cyclePhase:st.stagePhase,stage:st.stage+1,ownRecordedSets:E.records(state,id,{now}).reduce((n,x)=>n+x.actualSets,0)}]}))};
}
let nextYear=1;
for(const appointment of schedule){const {date:now,minutes}=appointment;
 if(appointment.mobility){const prior=state.sessions.length;state=C.activity(state,{id:'synthetic-mobility-'+now,date:now,type:'mobility',duration:20,effort:'easy',status:'completed',replacesStrength:true,notes:'SYNTHETIC mobility replacement; no lifting credit.'});assert.equal(state.sessions.length,prior);continue;}
 const development=Q.development(state,{now});const foundationLoads=new Set(['front','cast','circles'].flatMap(id=>E.records(state,id,{now}).filter(r=>r.completed).map(r=>r.weight)));const reviewSupported=development&&(!development.requirements.some(r=>r.key==='clubTwoHandFoundation')||foundationLoads.size>=3);if(development&&!reviewSupported)report.declinedSkillReviews.push({date:now,id:development.id,reason:'Beginner has not yet completed two-hand club foundation work across three weights',foundationLoads:[...foundationLoads]});if(reviewSupported){state=Q.beginDevelopment(state,development.id,development.loads[0],{now,confirmedTechnique:true});report.skillReviews.push({date:now,id:development.id,load:development.loads[0],requirements:development.requirements.map(x=>x.key),assumedLearnedTechnique:true});}
 for(const id of Object.keys(report.movements)){const review=Q.contextualLoadReview(state,id,{now});if(!review)continue;const years=(timestamp(now)-timestamp(start))/(365.2425*DAY),capacity=(E.MOVES[id].gear==='kb'?12:15)*1.1**years,weight=review.options.find(w=>w<=capacity+1e-9);if(weight){state=Q.chooseContextualLoad(state,id,weight,{now,confirmedControl:true});report.loadActions.push({date:now,id,type:'explicit-controlled-load',weight});}}
 const plan=Q.plan(state,{now,minutes,readiness:'normal'});assert.ok(plan.total<=minutes+1e-8,now+' budget overrun');assert.equal(plan.budget.warmup,8);assert.equal(plan.budget.cooldown,10);assert.ok(plan.items.every(rx=>!E.MOVES[rx.id].pair&&!E.MOVES[rx.id].clubPair));
 report.maxBudgetOverrun=Math.max(report.maxBudgetOverrun,plan.total-minutes);appointment.plannedMinutes=plan.total;appointment.timeBlocked=plan.timeBlocked||[];
 if(!plan.items.length){report.emptyStrengthDays.push({date:now,minutes,held:plan.held,timeBlocked:plan.timeBlocked,restDay:plan.restDay});continue;}
 state=Q.prepare(state,plan,{now});for(const action of plan.coach.actions)report.loadActions.push({date:now,...action});
 const actuals=actual(plan,now),items=N.records(plan,actuals);for(let i=0;i<items.length;i++){const r=items[i],rx=plan.items[i];assert.ok(E.availableWorkingLoads(state,r.id).includes(r.weight)||E.MOVES[r.id].bodyweight);if(r.weight<rx.weight)assert.equal(r.completed,false,'Lighter actuals cannot earn heavier work');const m=report.movements[r.id]??={name:E.MOVES[r.id].name,unit:rx.unit,sessions:0,completed:0,reentry:0,reduced:0,minWeight:Infinity,maxWeight:0,firstDate:now,lastDate:now,phases:[]};m.sessions++;m.completed+=Number(r.completed);m.reentry+=Number(['reentry','rebuild'].includes(rx.mode));m.reduced+=Number(['recovery','deload','time-fit','light'].includes(rx.mode));m.minWeight=Math.min(m.minWeight,r.weight);m.maxWeight=Math.max(m.maxWeight,r.weight);m.lastDate=now;if(!m.phases.includes(rx.phase))m.phases.push(rx.phase);}
 const id='synthetic-five-year-'+now;state.sessions.push(J.markSession({id,draftId:id+'-draft',date:now,slot:plan.slot,block:plan.block||'abc',programMode:'single',title:'SYNTHETIC · '+plan.day.name,sequenceNumber:state.sessions.length+1,calendarVersion:1,notebookVersion:1,plan:N.copy(plan),originalPlan:N.copy(minutes===state.defaultMinutes?plan:Q.plan(state,{now,minutes:state.defaultMinutes,readiness:'normal'})),items,finishOutcome:'complete',status:N.status(items),notes:'SYNTHETIC SCENARIO — not real training. '+(appointment.shortReason||'45-minute session')+'. Capacity grows 10% annually; manual reductions are actual work, not heavier-load credit.',started:now+'T07:00:00Z',finished:new Date(timestamp(now)-5*3600000+plan.total*60000).toISOString()}));
 state.deferredByBlock=E.deferredBlocksAfter(state.deferredByBlock||{},plan,items);state.deferredIds=state.deferredByBlock.abc||[];state=E.consumeLoadSelections(state,id,{now});state=Q.recordedLoads(state,id,{now});
 if((timestamp(now)-timestamp(start))/(365.2425*DAY)>=nextYear){report.years.push(checkpoint(nextYear-1,now));nextYear++;console.log('Completed simulated year '+(nextYear-1)+': '+state.sessions.length+' strength sessions');state=E.validateBackup(JSON.parse(JSON.stringify(state)));fs.writeFileSync(path.join(output,'strength-lab-SYNTHETIC-year-'+(nextYear-1)+'-backup.json'),JSON.stringify(state)+'\n');}
}
report.years.push(checkpoint(4,schedule.at(-1).date));
state=E.validateBackup(JSON.parse(JSON.stringify(state)));
for(const [id,m] of Object.entries(report.movements)){const st=E.stateFor(state,id,{now:'2026-12-04'});m.finalWeight=st.weight;m.finalPhase=st.phase;m.finalCyclePhase=st.stagePhase;m.finalStage=st.stage+1;}
const backup=JSON.stringify(state);assert.ok(Buffer.byteLength(JSON.stringify(state,null,2))<=E.MAX_BACKUP_BYTES,'Formatted backup exceeds the real import size limit');
assert.equal(schedule.filter(x=>x.shortReason==='six random shorter days per half-year').length,60);assert.ok(intervals.every(x=>x>=4&&x<=9));
const finalNow='2026-12-04';report.summary={appointments:schedule.length,strengthWorkouts:state.sessions.length,mobilitySessions:(state.activities||[]).length,mobilityWeeks:mobilityWeeks.length,strength45:state.sessions.filter(x=>x.plan.budget.total===45).length,strength30:state.sessions.filter(x=>x.plan.budget.total===30).length,extraShortDays:60,shortWeeksScheduled:shortWeeks.size,shortWeeksReplacedByMobility:[...shortWeeks].filter(x=>mobilitySet.has(x)).length,manualReducedMovementRecords:report.manualReductions.length,earnedLoadOffers:report.loadActions.filter(x=>['load','wave'].includes(x.type)).length,emptyStrengthDays:report.emptyStrengthDays.length,declinedClubTechniqueReviews:report.declinedSkillReviews.length,reentryMovementRecords:Object.values(report.movements).reduce((n,x)=>n+x.reentry,0),totalMovementRecords:Object.values(report.movements).reduce((n,x)=>n+x.sessions,0),movementCount:Object.keys(report.movements).length,backupBytes:Buffer.byteLength(backup),finalNextWorkout:Q.plan(state,{now:finalNow,minutes:45}),capacityAtEnd:{kbKg:12*1.1**5,clubLb:Math.min(20,15*1.1**5)}};
// The inspection copy uses the real lossless physical-storage codec.
// All engine comparisons use its fully expanded domain representation.
const storedPreview=J.packState(JSON.parse(backup)),preview=J.unpackState(storedPreview);
assert.deepEqual(preview,JSON.parse(backup),'Physical storage must restore every original snapshot and actual set');
preview.simulation.previewOnly=true;preview.simulation.notes+=' Lossless shared-prescription inspection copy; the app restores the complete snapshots on import.';
E.validateBackup(preview);assert.deepEqual(Q.plan(preview,{now:finalNow,minutes:45}),Q.plan(state,{now:finalNow,minutes:45}));
for(let i=0;i<state.sessions.length;i++)for(let j=0;j<state.sessions[i].items.length;j++)assert.deepEqual(preview.sessions[i].items[j].sets,state.sessions[i].items[j].sets);
for(const id of Object.keys(report.movements)){const a=E.stateFor(state,id,{now:finalNow}),b=E.stateFor(preview,id,{now:finalNow});for(const key of ['weight','phase','stagePhase','stage','streak','hold','reentryPending'])assert.deepEqual(a[key],b[key]);}
report.summary.previewBytes=Buffer.byteLength(JSON.stringify(storedPreview));
report.warnings.push('Synthetic clean-performance and learned-technique assumptions are not physical predictions. The 10% capacity ceiling is a scenario input, not a Wildman rule.','Interpret return work alongside planned mobility weeks, absences and actual load reductions; automated safety checks are not physical coaching certification.','Full snapshots must also be checked in a real browser: localStorage transaction journaling temporarily duplicates history. The preview is not a fix for that runtime limitation.');
fs.writeFileSync(path.join(output,'strength-lab-SYNTHETIC-five-year-preview.json'),JSON.stringify(storedPreview)+'\n');
fs.writeFileSync(path.join(output,'strength-lab-SYNTHETIC-five-year-backup.json'),backup+'\n');fs.writeFileSync(path.join(output,'five-year-simulation-report.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report.summary,null,2));
