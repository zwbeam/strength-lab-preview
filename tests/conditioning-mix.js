'use strict';
const assert=require('node:assert/strict'),Q=require('../coach'),E=require('../engine'),{fresh}=require('./focused-coach');
const record=(kind,share=25,actual=true)=>({plan:{coach:{kind,conditioningShare:share,conditioningMain:'snatch'}},items:actual?[{id:kind==='conditioning'?'snatch':'squat',actualSets:1}]:[]});
for(const share of [0,25,50,75,100]){
 const s=fresh(),past=[];s.trainingPreferences.conditioningShare=share;const kinds=[];
 for(let i=0;i<8;i++){const kind=Q.mixPosition(s,past).due?'conditioning':'strength';kinds.push(kind);past.push(record(kind,share));}
 assert.equal(kinds.filter(x=>x==='conditioning').length,8*share/100);
 const projected=[];for(let i=0;i<8;i++){const kind=Q.mixPosition(s,[],projected).due?'conditioning':'strength';assert.equal(kind,kinds[i]);projected.push({kind,conditioningShare:share});}
}
const s=fresh();s.trainingPreferences.conditioningShare=25;
assert.equal(Q.mixPosition(s,[record('conditioning')]).due,false,'A physical short conditioning session counts toward the desired mix');
const unavailable=Array.from({length:20},()=>record('strength'));assert.equal(Q.mixPosition(s,unavailable).balance,0,'Unavailable conditioning never becomes catch-up debt');
assert.equal(Q.mixPosition(s,[record('conditioning',50)]).count,0,'A changed preference starts from current training, not old debt');
assert.equal(Q.mixPosition(s,[{items:[{actualSets:1}]}]).count,0,'Legacy history is preserved, not reclassified');
assert.equal(Q.mixPosition(s,[record('conditioning',25,false)]).conditioning,0,'A prescription alone is not physical conditioning');
for(const bad of [-1,101,12.5,'25'])assert.throws(()=>E.validateBackup({...s,trainingPreferences:{...s.trainingPreferences,conditioningShare:bad}}));
console.log('PASS actual/provisional 0–100 conditioning mix, 75/25 two-week balance, no unavailable/legacy debt and no prescribed-work credit');
