'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),Q=require('../coach'),E=require('../engine');
function check({release=false}={}){
const direction=fs.readFileSync('PRODUCT-DIRECTION.md','utf8'),gate=fs.readFileSync('WILDMAN-ENGINE-GATE.md','utf8'),app=fs.readFileSync('app.js','utf8');
assert.match(direction,/Fundamental Project Reset/);assert.match(gate,/exhaustive integration gate/);assert.match(direction,/pre-fundamental-reset-2026-12-04/);
const settings=app.slice(app.indexOf('function renderSettings()'),app.indexOf('function render(preserveControls',app.indexOf('function renderSettings()')));
for(const name of ['renderProgramming','saveProgramming','workingWeights','renderLearningList','renderMovementPathways'])assert.ok(!app.includes('function '+name+'('),'Retired UI remains in runtime: '+name);
for(const id of ['program-block','composition-enabled','gear-row-bar','gear-step-platform','gear-crawl-space','data-program-profile','data-familiar-group'])assert.ok(!settings.includes(id),'Retired control in active settings: '+id);
for(const id of ['bearCrawl','catCrawl','bodyweightRow','boxStepUp','staticStepUp','kneeSlidingPlank','hoverSlidingPlank','hipDropTwoHand','hipDropSingleHand','bearSquat'])assert.equal(Q.active(id),false,id);
for(const id of ['squat','doublePress','clubInside','doubleClubTechnicalSwipe','pushup','bodyweightSquat','stepBackLunge'])assert.equal(Q.active(id),true,id);
for(const file of ['coach.js','tests/focused-coach.js','tests/browser-focused-product.cjs','tests/browser-focused-storage.cjs','tests/browser-focused-preparation.cjs','complexes.js','tests/saved-complexes.js','tests/browser-saved-complexes.cjs','tests/natural-development.js','tests/natural-development-replay.js','tests/modality-preferences.js','tests/automatic-wave-progression.js','tests/browser-natural-development.cjs','tests/browser-automatic-wave.cjs'])assert.ok(fs.existsSync(file),file);
assert.ok(Object.keys(E.MOVES).includes('bearCrawl'),'Archived identity must remain readable for historical data');
if(release)throw Error('PRODUCT RELEASE PENDING: hands-on workflow and Android/PWA acceptance are unfinished.');
return true;
}
module.exports=check;
if(require.main===module){try{check({release:process.argv.includes('--release')});console.log('PASS focused product direction, recovery reference, active curriculum and removed administration controls');}catch(error){console.error(error.message);process.exitCode=1;}}
