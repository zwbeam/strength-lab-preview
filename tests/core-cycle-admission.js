'use strict';
const assert=require('node:assert/strict'),{E,N,C,fresh,actual,receipt}=require('./fixtures/core-window.cjs');
const date='2026-06-01';
function fixture(minutes=30,kind='paired',today=date){const s=fresh(minutes);s.weights={...s.weights,doublePress:12,doubleSquat:12,doubleClean:12,singleRackSquat:12,snatch:12};s.trainingPreferences={...s.trainingPreferences,useDoubleKb:kind==='paired',conditioning:kind==='snatch',useComplexes:false,useBodyweight:false};s.programComposition.blocks=['abc','hingePractice'];for(let n=0;n<(kind==='paired'?2:5);n++)receipt(s,'abc',C.add(today,-18+n*3));return s;}
function complexFixture(minutes=30,today=date){const s=fresh(60);s.weights.complexCleanPress=12;s.trainingPreferences={...s.trainingPreferences,useComplexes:true,useClub:false,useBodyweight:false,conditioning:false};s.programComposition.blocks=['abc','hingePractice'];for(const [i,gap] of [4,2].entries()){const when=C.add(today,-gap),p={items:['clean','press'].map(id=>E.prescription(s,id,{now:when}))};s.sessions.push({id:'prior-basics-'+i,date:when,title:'Actual earlier supporting work',block:'abc',slot:i,items:N.records(p,actual(p))});}s.defaultMinutes=minutes;return s;}
module.exports={fixture,complexFixture,date};
if(require.main===module){
 for(const [kind,minimum] of [['paired',49],['snatch',39]]){
  const s=fixture(30,kind),before=JSON.stringify(s),p=E.plan(s,{now:date});
  assert.ok(p.day.cycleStandby?.length,'Do not introduce an automatic cycle whose endpoint cannot fit');
  assert.equal(p.day.cycleStandby[0].minimumTotalMinutes,minimum);assert.ok(p.day.ids.includes('clean'));assert.ok(p.total<=30);assert.equal(JSON.stringify(s),before);
  assert.deepEqual(E.plan(E.validateBackup(structuredClone(s)),{now:date}),p);
  const ids=p.composition.curriculum.blocks.find(x=>x.block==='abc').developingIds;assert.ok(!ids.includes(kind==='paired'?'doublePress':'snatch'),'Deferred automatic breadth must not reserve core capacity');
  const long=E.plan(s,{now:date,minutes:minimum});assert.ok(long.day.ids.includes(kind==='paired'?'doublePress':'snatch'));assert.ok(long.composition.curriculum.blocks.find(x=>x.block==='abc').developingIds.includes(kind==='paired'?'doublePress':'snatch'));const shortened=fixture(60,kind);assert.ok(!E.plan(shortened,{now:date,minutes:30}).composition.curriculum.blocks.find(x=>x.block==='abc').developingIds.includes(kind==='paired'?'doublePress':'snatch'));assert.equal(s.defaultMinutes,30);
 }
 // Imported actual paired work may predate the app's prerequisite records.
 const begun=fixture(),policy=E.policyFor('doublePress',begun),rx={...E.prescription(begun,'doublePress',{now:begun.sessions[0].date}),...policy.stages[0],mode:'volume',sourceParameters:policy.exactParametersSource};begun.sessions[0].items.push(...N.records({items:[rx]},actual({items:[rx]})));delete begun.sessions[0].plan;
 const old=JSON.stringify(begun.sessions),kept=E.plan(begun,{now:date});assert.ok(kept.day.ids.includes('doublePress'),'Preserve actual begun paired work at shorter time');assert.equal(JSON.stringify(begun.sessions),old);E.validateBackup(begun);
 const future=structuredClone(begun);future.sessions[0].date=C.add(date,3);assert.ok(!E.plan(future,{now:date}).composition.curriculum.blocks.find(x=>x.block==='abc').developingIds.includes('doublePress'),'Future work cannot begin an automatic variation');
 const forecast=E.plan(fixture(),{now:date,projection:true,projectedBlocks:['abc']});assert.ok(!forecast.composition.curriculum.blocks.find(x=>x.block==='abc').developingIds.includes('doublePress'));
 const opt=fixture();opt.programComposition.continuity=false;assert.ok(E.plan(opt,{now:date}).day.ids.includes('doublePress'),'Respect continuity opt-out');
 const secondary=fixture();secondary.programComposition.coreBlock='hingePractice';assert.ok(E.plan(secondary,{now:date}).day.cycleStandby?.length,'A secondary ABC must not bypass automatic-cycle time admission');
 const explicit=fixture();explicit.programComposition.enabled=false;explicit.programBlock='double';assert.ok(E.plan(explicit,{now:date}).day.ids.includes('doublePress'),'Explicit single-program selection retains its own method');
 const complex=complexFixture(),basicBefore=JSON.stringify(complex.sessions),short=E.plan(complex,{now:date});assert.ok(E.complexityOptions(complex,{now:date}).find(x=>x.id==='complexCleanPress').ready,'Technical prerequisites are actually qualified');assert.ok(!short.items.some(x=>x.id==='complexCleanPress'));assert.ok(short.day.cycleStandby.some(x=>x.ids.includes('complexCleanPress')&&x.minimumTotalMinutes===33));
 const roomy=E.plan(complex,{now:date,minutes:45});assert.ok(roomy.items.some(x=>x.id==='complexCleanPress'));assert.equal(JSON.stringify(complex.sessions),basicBefore,'Previewing a complex or longer budget cannot award component progress');
 const changed=E.configureMovement(begun,'doublePress',{profile:'grind',exposures:3});assert.ok(!E.plan(changed,{now:date}).composition.curriculum.blocks.find(x=>x.block==='abc').developingIds.includes('doublePress'),'Old-method actuals cannot start a changed comparison method');assert.equal(JSON.stringify(changed.sessions),old);
 const long=fixture();let pairedWork=0;
 for(let n=0;n<48;n++){const when=C.add(date,Math.floor(n/3)*7+[0,2,4][n%3]);if(n===12||n===36){const before=E.stateFor(long,'doublePress',{now:when});long.defaultMinutes=n===12?60:30;const after=E.stateFor(long,'doublePress',{now:when});for(const key of ['stage','streak','cycles','weight'])assert.equal(before[key],after[key]);}const p=E.plan(long,{now:when});assert.ok(p.total<=long.defaultMinutes);if(n<12)assert.ok(!p.items.some(x=>['doublePress','doubleSquat'].includes(x.id)));if(p.items.length){pairedWork+=p.items.some(x=>['doublePress','doubleSquat'].includes(x.id))?1:0;receipt(long,'abc',when,{selected:false});}if(n%12===11)E.validateBackup(long);}
 assert.ok(pairedWork>0,'A fitting longer phase allows actual eligible paired practice');
 const snapshot=structuredClone(long),standbySession=snapshot.sessions.find(x=>x.plan?.day?.cycleStandby?.length);assert.ok(standbySession);standbySession.plan.day.cycleStandby[0].name=null;assert.throws(()=>E.validateBackup(snapshot),/standby metadata/);
 const invalid=structuredClone(long);invalid.sessions.find(x=>x.plan?.day?.cycleStandby?.length).plan.day.cycleStandby[0].minimumTotalMinutes=-1;assert.throws(()=>E.validateBackup(invalid),/standby metadata/);
 console.log('PASS 48 short/long/short actual core opportunities with prerequisites, independent earned work and backup validation');
 console.log('PASS automatic core cycle boundaries, retained basics, time-aware capacity, immutable choices and backup replay');
}
