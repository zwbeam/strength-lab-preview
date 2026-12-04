'use strict';
const assert=require('node:assert/strict'),{E,N,fresh,actual}=require('./fixtures/core-window.cjs');
const now='2026-06-04';
function fixture(minutes=60){
 const s=fresh(minutes);s.programComposition.enabled=false;s.programBlock='clubIntermediate';s.equipment.club=[5,10];
 for(const id of ['clubInside','clubOutside','clubShield','clubInsidePendulum','clubOutsidePendulum','clubFrontPullover','clubOutsidePullover','clubInsidePullover'])s.weights[id]=10;
 for(const id of ['clubInside','clubOutside','clubShield'])for(let i=0;i<2;i++){const p={items:[E.prescription(s,id,{now:'2026-06-01'})]};assert.ok(p.items[0].sets>0);s.sessions.push({id:id+i,title:'Actual controlled foundation work',date:'2026-06-01',items:N.records(p,actual(p))});}
 return s;
}
if(require.main===module){
 for(const minutes of [45,60]){
 const s=fixture(minutes);E.validateBackup(s);const p=E.plan(s,{now,minutes}),before=JSON.stringify(s),written=JSON.stringify(p);
 assert.ok(p.items.length);assert.ok(p.items.every(x=>!['clubInside','clubOutside','clubShield'].includes(x.id)));
 const prep=E.preparationFor(s,p,{now});assert.deepEqual(prep.warmup.light,{id:'clubInside',weight:5,unit:'lb'},'Retain a familiar registered foundation for an advanced-club workout');
 assert.equal(prep.warmup.minutes,8);assert.equal(prep.warmup.stations.reduce((n,x)=>n+x.seconds,0)*2,480);assert.equal(JSON.stringify(s),before);assert.equal(JSON.stringify(p),written);assert.ok(p.total<=minutes);
 for(const [mutation,mutate] of [x=>x.equipment.club=[10],x=>x.skills.clubGrip=false,x=>x.trainingPreferences.useClub=false,x=>x.sessions.forEach(y=>y.date='2026-01-01'),x=>x.sessions.forEach(y=>y.date='2026-07-01'),x=>{for(const id of ['clubInside','clubOutside','clubShield']){x.nextWeights[id]=5;x.loadResetAfter={...x.loadResetAfter,[id]:E.records(x,id).at(-1)._key};}},x=>{for(const id of ['clubInside','clubOutside','clubShield'])x.programming={...x.programming,[id]:{profile:'singleClub',step:2}};},x=>{for(const key of E.MOVES.clubInside.requires)x.skills[key]=false;}].entries()){const changed=structuredClone(s);mutate(changed);assert.equal(E.preparationFor(changed,p,{now}).warmup.light,null,'Fail-closed mutation '+mutation);}
 const pain=structuredClone(s);for(const id of ['clubInside','clubOutside','clubShield']){const q={items:[E.prescription(pain,id,{now})]},done=actual(q);done[0].pain=true;pain.sessions.push({id:'pain'+id,date:now,items:N.records(q,done)});}assert.equal(E.preparationFor(pain,p,{now}).warmup.light,null,'Unresolved foundational pain prevents loaded preparation');
 const cap=fixture(minutes);cap.equipment.club=[5,10,20];for(const id of ['clubInside','clubOutside','clubShield']){cap.weights[id]=5;for(const session of cap.sessions)for(const item of session.items)if(item.id===id){item.weight=5;if(item.prescription)item.prescription.weight=5;}}assert.equal(E.stateFor(cap,'clubInside',{now}).weight,5);assert.equal(E.preparationFor(cap,{...p,items:p.items.map(x=>({...x,weight:20}))},{now}).warmup.light,null,'Advanced load cannot enlarge the basic movement’s own preparation limit');
 const unrelated={items:[{id:'circles',weight:10}],budget:p.budget};assert.equal(E.preparationFor(s,unrelated,{now}).warmup.light,null,'Same gear is not a prerequisite relationship');
 const missing={...p,items:p.items.map(x=>({...x,weight:undefined}))};assert.equal(E.preparationFor(s,missing,{now}).warmup.light,null);
 const intro=structuredClone(s);intro.sessions=[];for(let i=0;i<2;i++){const q={items:[E.prescription(intro,'clubInsideIntro',{now:'2026-06-01'})]};intro.sessions.push({id:'intro'+i,date:'2026-06-01',items:N.records(q,actual(q))});}assert.equal(E.preparationFor(intro,p,{now}).warmup.light,null,'Introductory practice cannot stand in for the independent old foundation route');
 }
 const crypto=require('node:crypto');for(const source of require('../research/retained-club-preparation-evidence.json').sources){const record=require('../'+source.file).find(x=>x.id===source.id);assert.equal(source.sha256,crypto.createHash('sha256').update(record.text).digest('hex'));assert.equal(source.url,record.url);for(const quote of source.quotes)assert.ok(record.text.includes(quote));}
 console.log('PASS retained registered club foundations at 45/60m, exact preparation budget, independent history and fail-closed evidence/preferences/equipment');
}
module.exports={fixture};
