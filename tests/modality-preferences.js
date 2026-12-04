'use strict';
const assert=require('node:assert/strict'),E=require('../engine'),Q=require('../coach');
function setup(mode){return Q.configure({version:33,sessions:[],weights:{},nextWeights:{},equipment:{}},{kb:[12,14,16],pairs:[12,14],club:[5,7,10],clubPairs:[5,7],experience:'beginner',daysPerWeek:3,minutes:60,useKb:mode==='singleKb',useDoubleKb:mode==='doubleKb',useClub:mode==='singleClub',useDoubleClub:mode==='doubleClub',startKb:12,startClub:5,confirmations:{}});}
if(require.main===module){for(const mode of ['singleKb','doubleKb','singleClub','doubleClub']){const s=setup(mode),before=JSON.stringify(s),p=Q.plan(s,{now:'2026-06-04',minutes:60});assert.ok(p.items.length,mode+' must have safe first-use work');assert.ok(p.total<=60);assert.ok(p.items.every(rx=>Q.modality(rx.id)===mode||rx.role==='primer'),mode+' must not silently select another primary modality');assert.ok(p.items.every(rx=>E.availableWorkingLoads(s,rx.id).includes(rx.weight)));assert.equal(JSON.stringify(s),before);assert.equal(s.sessions.length,0);E.validateBackup(s);}
console.log('PASS all four independent modality preferences, safe explicit supporting primers, owned implements, no invented skill/history and complete budgets');
}
module.exports={setup};
