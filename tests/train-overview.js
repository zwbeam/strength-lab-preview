'use strict';
const assert=require('node:assert/strict'),E=require('../engine'),Q=require('../coach'),{fresh}=require('./focused-coach');
for(const minutes of [30,45,60]){const s=fresh(minutes),p=Q.plan(s,{now:'2026-06-04'}),before=JSON.stringify(s),written=JSON.stringify(p),rows=Q.focusBreakdown(s,p);assert.ok(rows.length);assert.ok(rows.every(x=>x.minutes>0&&x.share>0));assert.ok(Math.abs(rows.reduce((n,x)=>n+x.share,0)-1)<1e-8);assert.equal(Math.ceil(rows.reduce((n,x)=>n+x.minutes,0)-1e-8),p.estimated);assert.ok(rows.reduce((n,x)=>n+x.minutes,0)<=p.budget.main);assert.equal(JSON.stringify(s),before);assert.equal(JSON.stringify(p),written);assert.ok(rows.every(x=>x.key!=='complex'||p.items.some(rx=>E.MOVES[rx.id].complex)));}
assert.deepEqual(Q.focusBreakdown(fresh(),undefined),[]);
console.log('PASS focus chart matches selected main-work cost including rest/transitions, no fabricated percentages for empty plans, unchanged state and prescriptions');
