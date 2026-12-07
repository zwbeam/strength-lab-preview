'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),H=require('./fixtures/focused-browser.cjs'),E=require('../engine'),N=require('../notebook'),Q=require('../coach'),C=Q.calendar(require('../rolling-calendar')),{fresh,actual}=require('./focused-coach');
const sample=JSON.parse(fs.readFileSync(process.env.STRENGTH_LAB_SAMPLE_FILE||'/workspace/shared/strength-lab-SYNTHETIC-interface-sample.json'));
(async()=>{const b=await H.browser();try{
 for(const width of [320,390]){
  const c=await H.context(b,width),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',async d=>{if(d.type()==='confirm')await d.accept();else{errors.push(d.message());await d.dismiss();}});
  await p.clock.setFixedTime(new Date('2026-12-04T12:00:00Z'));await p.goto(H.URL);await p.waitForFunction(()=>storageReady&&storageWritable);await p.locator('[data-tab="settings"]').tap();await H.open(p,'#import');await p.locator('#import').setInputFiles({name:'sample.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(sample))});await p.waitForFunction(()=>!!draft);
  assert.equal(await p.locator('#training-calendar,#training-focus,#training-tetris').count(),0,'Train has only the current workout, not planning panels');assert.ok(await p.locator('#resume-workout').isVisible());
  assert.ok(await p.locator('.train-quick-controls').evaluate(el=>{const [a,b]=[...el.querySelectorAll('select')].map(x=>x.getBoundingClientRect());return el.getBoundingClientRect().height<=70&&Math.abs(a.y-b.y)<1&&Math.abs(a.width-b.width)<1;}));
  const warm=p.locator('[data-panel="warmup"]').first();await warm.locator('summary').tap();assert.equal(await warm.locator('[data-warmup-movement]').count(),4);assert.match(await warm.locator('summary').innerText(),/^Warmup · 8 min$/);
  const history=await p.evaluate(()=>JSON.stringify(state.sessions)),saved=await p.evaluate(()=>JSON.stringify(draft));
  await p.locator('[data-tab="progress"]').tap();
  for(const id of ['log-calendar-panel','training-tetris','training-focus'])assert.equal(await p.locator('#'+id).evaluate(el=>el.open),false);
  assert.ok(await p.locator('[data-progress-group]').evaluateAll(xs=>xs.every(x=>x.tagName==='DETAILS'&&!x.open)));
  await p.locator('#log-calendar-panel > summary').tap();assert.equal(await p.locator('#training-calendar [data-calendar-day]').count(),7);
  assert.ok(await p.locator('.calendar-day').evaluateAll(xs=>xs.every(x=>{const l=x.querySelector('.calendar-label'),c=x.querySelector('.calendar-completion');return !!l&&!!c&&l.getBoundingClientRect().bottom<=c.getBoundingClientRect().top+1&&(!x.classList.contains('completed')||c.textContent==='✓');})));
  await p.locator('#training-tetris > summary').tap();assert.equal(await p.locator('.rotation-day').count(),14);assert.ok(await p.locator('.rotation-movement').count()>0);await p.locator('.rotation-movement').first().tap();assert.ok(await p.locator('#movement-dialog').evaluate(el=>el.open));await p.locator('#movement-dialog form button').tap();
  await p.locator('[data-calendar-day="2026-11-30"]').tap();assert.ok(await p.locator('[data-history-view]').count()>0);await p.locator('[data-history-view]').first().tap();assert.ok(await p.locator('.history-list').isVisible());
  await p.locator('[data-tab="today"]').tap();assert.equal(await p.locator('#training-calendar').count(),0);await p.locator('#resume-workout').tap();assert.ok(await p.locator('#save-workout').isVisible());await p.locator('#back-to-train').tap();assert.ok(await p.locator('#resume-workout').isVisible());assert.equal(await p.evaluate(()=>JSON.stringify(draft)),saved);
  await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForFunction(()=>storageReady&&navigator.serviceWorker.controller);await c.setOffline(true);await p.reload();await p.waitForFunction(()=>storageReady);await p.locator('[data-tab="progress"]').tap();await p.locator('#log-calendar-panel > summary').tap();assert.equal(await p.locator('[data-calendar-day]').count(),7);
  assert.equal(await p.evaluate(()=>JSON.stringify(state.sessions)),history);assert.equal(await p.evaluate(()=>JSON.stringify(draft)),saved);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);await c.close();console.log('PASS '+width+'px Train simplicity, Log calendar/Tetris/focus, closed modality groups, checks below labels, history navigation and unchanged offline work');
 }
 const returning=fresh(),prior={items:['squat','press','row','swing','clean','cast','circles'].map(id=>E.prescription(returning,id,{now:'2026-05-01'}))};returning.sessions.push({id:'absence',date:'2026-05-01',title:'Before absence',items:N.records(prior,actual(prior))});
 for(const width of [320,390]){const c=await H.context(b,width,returning),p=await H.page(c);assert.ok(await p.locator('.return-weight-review').count()>0);assert.equal(await p.locator('.return-weight-review').first().innerText(),'It’s been a while, review weight');await c.close();}
 for(const width of [320,390]){
  const s=fresh(),moved=C.reschedule(s,C.key(s,0,'2026-06-04'),'2026-06-05','2026-06-04'),c=await H.context(b,width,moved),p=await H.page(c);
  const before=await p.evaluate(()=>JSON.stringify({sessions:state.sessions,weights:state.weights,skills:state.skills})),rows=await p.evaluate(()=>C.project(state,today(),'2026-06-17').map(x=>({date:x.date,ids:x.plan.items.map(y=>y.id)})));
  assert.equal(rows[0].date,'2026-06-05');assert.ok(new Set(rows.map(x=>x.ids.join(','))).size>1);assert.equal(await p.locator('#start').isEnabled(),false);
  await p.locator('[data-tab="progress"]').tap();await p.locator('#log-calendar-panel > summary').tap();await p.locator('[data-calendar-day="2026-06-05"]').tap();for(const id of rows[0].ids)assert.ok((await p.locator('.home-calendar-preview').innerText()).includes(E.MOVES[id].name));
  await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForFunction(()=>storageReady&&navigator.serviceWorker.controller);await c.setOffline(true);await p.reload();await p.waitForFunction(()=>storageReady);
  assert.deepEqual(await p.evaluate(()=>C.project(state,today(),'2026-06-17').map(x=>({date:x.date,ids:x.plan.items.map(y=>y.id)}))),rows);assert.equal(await p.evaluate(()=>JSON.stringify({sessions:state.sessions,weights:state.weights,skills:state.skills})),before);await c.close();
 }
 const c=await H.context(b,390,fresh()),p=await H.page(c);await p.locator('#start').tap();await p.waitForFunction(()=>!!draft);await p.locator('#back-to-train').tap();assert.ok(await p.locator('#resume-workout').isVisible());assert.equal(await p.locator('#start').count(),0);await c.close();
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
