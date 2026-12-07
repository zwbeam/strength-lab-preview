'use strict';
const assert=require('node:assert/strict'),E=require('../engine'),Q=require('../coach'),N=require('../notebook'),{fresh,actual}=require('./focused-coach');
let s=fresh(45);s.trainingPreferences={...s.trainingPreferences,useClub:false,useDoubleKb:false,useDoubleClub:false};s.equipment.kb=[12];s.equipment.pairs=[];
function add(state,id,date){const p={items:[E.prescription(state,id,{now:date})]};assert.ok(p.items[0].sets>0);state.sessions.push({id:'actual-'+state.sessions.length,date,title:'Completed controlled practice',items:N.records(p,actual(p))});}
for(const id of ['swing','squat','press','clean','row'])for(let i=0;i<2;i++)add(s,id,'2026-06-01');
s=Q.beginDevelopment(s,'singleArmSwing',12,{now:'2026-06-01',confirmedTechnique:true});
for(let i=0;i<10&&!E.advancementReview(s,'singleArmSwing',{now:'2026-06-03'}).eligible;i++)add(s,'singleArmSwing','2026-06-03');
const now='2026-06-06',before=JSON.stringify(s),finished=E.stateFor(s,'singleArmSwing',{now});
assert.ok(E.advancementReview(s,'singleArmSwing',{now}).eligible);assert.equal(s.sessions.length%2,0);
const p=Q.plan(s,{now});assert.equal(p.coach.foundationPair,'A');assert.ok(p.items.some(x=>x.id==='singleArmSwing'));assert.equal(p.coach.actions.some(a=>a.id==='singleArmSwing'&&a.type==='load'),false,'No unowned next load is invented');
assert.equal(JSON.stringify(s),before);assert.deepEqual(E.stateFor(s,'singleArmSwing',{now}),finished);
const heavier=structuredClone(s);heavier.equipment.kb.push(14);const earned=Q.plan(heavier,{now});
assert.equal(earned.items[0].id,'singleArmSwing','A genuine earned next-load action still receives priority');assert.ok(earned.coach.actions.some(a=>a.id==='singleArmSwing'&&a.type==='load'&&a.weight===14));
const odd=structuredClone(s);for(let i=0;i<3;i++)add(odd,'row','2026-06-01');const nextPair=Q.plan(odd,{now});assert.equal(nextPair.coach.foundationPair,'B');assert.ok(nextPair.items.some(x=>x.id==='squat'||x.id==='complexCleanPress'),'The B foundation turn remains available after an A endpoint');
for(const plan of [p,earned,Q.plan(odd,{now})]){assert.ok(plan.total<=45);assert.equal(plan.budget.warmup,8);assert.equal(plan.budget.cooldown,10);}
console.log('PASS completed skill cycles share time with foundations; actual next actions and alternating development retain priority without fabricated progress');
