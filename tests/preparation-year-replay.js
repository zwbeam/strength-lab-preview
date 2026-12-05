'use strict';
// Real generated coach workouts; never record preparation as strength work.
const assert=require('node:assert/strict'),fs=require('node:fs'),E=require('../engine'),Q=require('../coach'),N=require('../notebook'),T=require('../session-timer'),{actual}=require('./focused-coach');
const scenarios=[
 {name:'beginner-mixed-45',minutes:45,beginner:true},
 {name:'mixed-30',minutes:30},{name:'mixed-60',minutes:60},
 {name:'double-kettlebell-45',minutes:45,pairedKb:true},
 {name:'double-club-60',minutes:60,pairedClub:true},
 {name:'club-warmup-only-45',minutes:45,warmupClub:true},
 {name:'single-12kg-only-45',minutes:45,limited:true,beginner:true},
 {name:'conditioning-mixed-60',minutes:60,conditioning:true}
];
function initial(c){const kb=c.limited?[12]:[12,14,16,18,20,22,24,26,28,30,32],club=c.limited?[]:[5,10,15,20];return Q.configure({version:33,sessions:[],activities:[],weights:{},nextWeights:{},equipment:{}},{kb,pairs:c.pairedKb?[12,24,32]:[],club,clubPairs:c.pairedClub?[5,10,15]:[],experience:c.beginner?'beginner':'familiar',daysPerWeek:3,minutes:c.minutes,useKb:!c.pairedKb&&!c.pairedClub,useDoubleKb:!!c.pairedKb,useClub:!c.pairedKb&&!c.pairedClub&&!c.warmupClub&&!c.limited,useDoubleClub:!!c.pairedClub,startKb:c.beginner?12:24,startClub:c.pairedClub?5:15,clubRole:c.warmupClub?'warmup':'training',clubWarmup:{weight:c.warmupClub?5:0,confirmed:!!c.warmupClub},coachGoal:c.conditioning?'conditioning':'balanced',confirmations:c.beginner?{}:Object.fromEntries(Object.keys(E.SKILLS).map(k=>[k,true]))});}
function pace(plan,rows,extend){const d={plan,items:[],timerMode:'manual',cooldownRows:structuredClone(rows)};T.cooldown(d,0);let seconds=0,steps=0;const sides=new Map();while(d.clock.cooldownRow!==undefined){assert.ok(++steps<20);if(extend)while(T.canExtendCooldown(d))T.add(d,30,0);const c=d.clock;seconds+=c.remaining;if(rows[c.cooldownRow].sides===2){const prior=sides.get(c.cooldownRow);if(prior!==undefined)assert.equal(c.remaining,prior);sides.set(c.cooldownRow,c.remaining);}T.skip(d,0);}assert.equal(T.timeLeft(d,0),0);assert.deepEqual(d.items,[]);return seconds;}
function run(){const report={baseCommit:'5c23b32',weeks:52,sourceBoundary:'Wildman principles with explicitly app-chosen selection, budgets and extension caps; no physical technique certification.',scenarios:[]};
 for(const c of scenarios){let s=initial(c);const r={name:c.name,defaultMinutes:c.minutes,workouts:0,mobilityDays:0,missed:0,empty:0,lowReadiness:0,shortWorkouts:0,loadedKbPrimers:0,loadedClubWarmups:0,hipSources:[],movements:[],modalities:[],maxOptionalCooldownSeconds:0},hips=new Set(),moves=new Set(),modalities=new Set();
 for(let i=0;i<156;i++){const week=Math.floor(i/3),now=new Date(Date.UTC(2026,0,5+week*7+[0,2,4][i%3])).toISOString().slice(0,10);
  if(week%9===6){s.activities.push({id:'mobility-'+i,date:now,type:'mobility',status:'completed',effort:'easy',duration:20,replacesStrength:true});r.mobilityDays++;continue;}
  if(week>=28&&week<=30||i%23===22){r.missed++;continue;}
  const minutes=week%12===11||i%19===18?30:c.minutes,readiness=i%11===10?'low':'normal',opts={now,minutes,readiness};
  // Simulated users explicitly confirm a learned offered skill at an owned load.
  // This assumption is not evidence that an app can certify physical technique.
  const development=Q.development(s,opts);if(development)s=Q.beginDevelopment(s,development.id,development.loads[0],{...opts,confirmedTechnique:true});
  const p=Q.plan(s,opts);assert.ok(p.total<=minutes,c.name+' duration '+now);if(!p.items.length){r.empty++;continue;}
  assert.equal(p.budget.warmup,8);assert.equal(p.budget.cooldown,10);const saved=JSON.stringify(s),written=JSON.stringify(p),prep=E.preparationFor(s,p,opts),warm=N.warmupMovements(s,p,opts),cool=N.cooldownMovements(s,p,opts);
  assert.equal(warm.rows.reduce((n,x)=>n+x.seconds,0)*warm.rounds,480);assert.match(warm.rows[2].instructions,/spinal rocks/);assert.equal(cool.rows.reduce((n,x)=>n+x.seconds,0),600);assert.deepEqual(cool.rows.slice(0,3).map(x=>x.sourceId),[130,129,137]);assert.ok([126,135].includes(cool.rows[3].sourceId));hips.add(cool.rows[3].sourceId);assert.equal(cool.rows.some(x=>x.sourceId===132),prep.patterns.grip);assert.equal(cool.rows[1].alternatives.some(x=>x.sourceId===132),false);
  if(prep.warmup.primer){const x=prep.warmup.primer,rx=p.items.find(y=>y.id===x.id);assert.ok(rx&&!E.MOVES[x.id].complex);assert.ok(E.availableWorkingLoads(s,x.id).includes(x.weight));assert.ok(x.weight<=rx.weight*.5);assert.ok(E.practiceEvidence(s,x.id,opts).ready);r.loadedKbPrimers+=!prep.warmup.light;}
  assert.equal(warm.rows[0].weight,(prep.warmup.light||prep.warmup.primer)?.weight);
  if(c.warmupClub){assert.ok(p.items.every(x=>E.MOVES[x.id].gear!=='club'));assert.equal(prep.warmup.light.weight,5);r.loadedClubWarmups++;}else assert.equal(prep.warmup.light,null);
  if(c.limited){assert.equal(prep.warmup.primer,null);assert.ok(p.items.every(x=>x.weight===12));}
  assert.equal(pace(p,cool.rows,false),600);const extended=pace(p,cool.rows,true);assert.ok(extended>=600&&extended<=1200);r.maxOptionalCooldownSeconds=Math.max(r.maxOptionalCooldownSeconds,extended);
  assert.equal(JSON.stringify(s),saved,'Preparation/timer cannot alter training evidence');assert.equal(JSON.stringify(p),written,'Optional time cannot change main-work budget/targets');assert.deepEqual(E.preparationFor(s,p,{...opts,now:new Date(Date.parse(now+'T12:00:00Z')+86400000).toISOString().slice(0,10)}).cooldown,prep.cooldown,'Saved selection remains stable the next day');
  s=Q.prepare(s,p,opts);s.sessions.push({id:c.name+'-'+i,date:now,title:p.day.name,plan:p,items:N.records(p,actual(p))});r.workouts++;r.shortWorkouts+=minutes===30;r.lowReadiness+=readiness==='low';p.items.forEach(x=>{moves.add(x.id);modalities.add(Q.modality(x.id));});
  if(i%13===0)s=E.validateBackup(JSON.parse(JSON.stringify(s)));
 }
 if(c.pairedKb)assert.ok(modalities.has('doubleKb'));if(c.pairedClub)assert.ok(modalities.has('doubleClub'));
 assert.ok(r.workouts>=100,c.name+' too little actual training');assert.deepEqual([...hips].sort(),[126,135],c.name+' requires simple hip variation across the year');assert.ok(r.shortWorkouts&&r.lowReadiness);E.validateBackup(JSON.parse(JSON.stringify(s)));r.hipSources=[...hips].sort();r.movements=[...moves].sort();r.modalities=[...modalities].sort();report.scenarios.push(r);console.log('PASS',JSON.stringify(r));
 }
 assert.ok(report.scenarios.some(x=>x.loadedKbPrimers>0),'Replay must exercise genuinely familiar lighter KB preparation');assert.ok(report.scenarios.find(x=>x.name==='club-warmup-only-45').loadedClubWarmups>100);report.totalWorkouts=report.scenarios.reduce((n,x)=>n+x.workouts,0);if(process.env.STRENGTH_LAB_PREPARATION_REPORT)fs.writeFileSync(process.env.STRENGTH_LAB_PREPARATION_REPORT,JSON.stringify(report,null,2)+'\n');console.log('PASS eight 52-week preparation replays:',report.totalWorkouts,'actual generated workouts');return report;}
if(require.main===module)run();module.exports={run};
