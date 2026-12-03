'use strict';
const {chromium}=require('playwright');
const swText=require('node:fs').readFileSync(require('node:path').join(__dirname,'../sw.js'),'utf8');
const expectedCache=JSON.parse(swText.match(/const PREFIX=("[^"]+")/)[1])+JSON.parse(swText.match(/const CACHE=PREFIX\+("[^"]+")/)[1]);
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{})});
 try{
  for(const viewport of [{width:320,height:700},{width:390,height:844},{width:832,height:384},{width:1280,height:800}]){
   const page=await browser.newPage({viewport});
   const openMovementHistoryFromOverview=async id=>{
    const button=page.locator('[data-movement-history="'+id+'"]').first();
    await button.evaluate(el=>{
     const movement=el.closest('details.overview-movement');
     const group=movement?.closest('details.training-overview-group');
     if(group)group.open=true;
     if(movement)movement.open=true;
    });
    await button.click();
   };
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',message=>{if(message.type()==='error')errors.push('Console error: '+message.text());});
   await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
   await page.locator('#app').waitFor();
   await page.waitForFunction(()=>typeof storageReady!=='undefined'&&storageReady);
   for(const tab of ['progress','learn','settings','today']){
    await page.locator('[data-tab="'+tab+'"]').click();
    await page.waitForTimeout(150);
    if(!await page.locator('#app').innerText())throw Error('Empty '+tab+' tab');
   }
   for(const tab of ['today','progress','learn','settings']){
    await page.locator('[data-tab="'+tab+'"]').click();
    const layout=await page.evaluate(()=>({
     viewport:document.documentElement.clientWidth,
     document:document.documentElement.scrollWidth,
     app:document.querySelector('#app')?.getBoundingClientRect().width||0
    }));
    if(layout.document>layout.viewport+3)throw Error('Horizontal document overflow on '+tab+' at '+viewport.width+'px: '+JSON.stringify(layout));
    if(layout.app<50)throw Error('App content collapsed on '+tab+' at '+viewport.width+'px');
   }
   // Main navigation must be keyboard operable and have accessible names.
   const nav=page.locator('nav[aria-label="Main navigation"]');
   for(const [tab,label] of [['today','Train'],['progress','Training Log'],['learn','Learn'],['settings','Settings']]){
    const button=nav.locator('[data-tab="'+tab+'"]');
    if(await button.count()!==1)throw Error('Missing keyboard navigation target: '+tab);
    const name=(await button.innerText()).trim();
    if(name!==label)throw Error('Unexpected navigation accessible text for '+tab+': '+name);
    await button.focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(tab=>document.querySelector('[data-tab="'+tab+'"]')?.classList.contains('active'),tab,{timeout:5000});
   }
   // Space is also a native keyboard activation key for button navigation.
   const trainButton=nav.locator('[data-tab="today"]');
   await trainButton.focus();
   await page.keyboard.press('Space');
   await page.waitForFunction(()=>document.querySelector('[data-tab="today"]')?.classList.contains('active'),null,{timeout:5000});
   // The visible app must remain nonempty after keyboard tab switching.
   if(!(await page.locator('#app').innerText()).trim())
    throw Error('Keyboard navigation produced empty app content at '+viewport.width+'px');
   console.log('Keyboard navigation passed at '+viewport.width+'px');
   console.log('Tab layout widths passed at '+viewport.width+'px');
   // Training Plan editors live inside the disclosure and must persist.
   const calendar=page.locator('.calendar-disclosure');
   await calendar.evaluate(el=>el.open=true);
   await page.locator('.training-plan-option').nth(1).evaluate(el=>el.open=true);
   await page.locator('#train-style-focus').selectOption('skill');
   await page.locator('#train-style-variety').selectOption('high');
   await page.locator('#save-training-style-inline').click();
   await calendar.evaluate(el=>el.open=true);
   await page.locator('.training-plan-option').nth(1).evaluate(el=>el.open=true);
   const savedStyle=await page.evaluate(()=>JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'))?.trainingPreferences);
   if(savedStyle?.focus!=='skill'||savedStyle?.variety!=='high')throw Error('Workout style did not persist');
   await page.locator('.training-plan-emphasis').locator('details').evaluate(el=>el.open=true);
   await page.locator('#open-emphasis-settings').click();
   if(!await page.locator('#train-emphasis-dialog').evaluate(el=>el.open))throw Error('Training emphasis dialog failed to open');
   await page.locator('#train-emphasis-dialog [data-emphasis-family="kb"]').selectOption('major');
   await page.locator('#save-emphasis-dialog').click();
   const savedEmphasis=await page.evaluate(()=>JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'))?.trainingPreferences?.emphasis);
   if(savedEmphasis?.kb!=='major')throw Error('Train emphasis did not persist');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('.calendar-disclosure').evaluate(el=>el.open=true);
   await page.locator('.training-plan-option').nth(1).evaluate(el=>el.open=true);
   if(await page.locator('#train-style-focus').inputValue()!=='skill'||await page.locator('#train-style-variety').inputValue()!=='high')
    throw Error('Workout style selections lost after reload');
   console.log('Training Plan inline editor persistence passed at '+viewport.width+'px');
   // Reset confirmation must require a fresh acknowledgement on every opening.
   await page.locator('[data-tab="settings"]').click();
   const resetSection=page.locator('#reset').locator('xpath=ancestor::details[1]');
   await resetSection.evaluate(el=>el.open=true);
   const beforeReset=await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
   await page.locator('#reset').click();
   if(!await page.locator('#reset-confirm-dialog').evaluate(el=>el.open))throw Error('Reset dialog did not open');
   if(!await page.locator('#reset-confirm').isDisabled())throw Error('Reset button enabled without acknowledgement');
   const backupDownloadPromise=page.waitForEvent('download');
   await page.locator('#reset-download-backup').click();
   const resetBackupDownload=await backupDownloadPromise;
   if(!resetBackupDownload.suggestedFilename().endsWith('.json'))
    throw Error('Pre-reset backup did not download as JSON');
   const backupStream=await resetBackupDownload.createReadStream();
   let backupJson='';
   for await(const chunk of backupStream)backupJson+=chunk.toString('utf8');
   const downloadedBackup=JSON.parse(backupJson);
   if(downloadedBackup.version!==33||!Array.isArray(downloadedBackup.sessions))
    throw Error('Pre-reset download missing expected training backup schema');
   const beforeResetState=JSON.parse(beforeReset||'null');
   if(!beforeResetState||JSON.stringify(downloadedBackup.sessions)!==JSON.stringify(beforeResetState.sessions)||
      JSON.stringify(downloadedBackup.weights)!==JSON.stringify(beforeResetState.weights))
    throw Error('Pre-reset backup does not preserve saved workout history and weights');
   await page.locator('#reset-backup-confirmed').check();
   if(await page.locator('#reset-confirm').isDisabled())throw Error('Reset acknowledgement did not enable confirmation');
   await page.locator('#reset-cancel').click();
   await page.locator('#reset').click();
   if(await page.locator('#reset-backup-confirmed').isChecked()||!await page.locator('#reset-confirm').isDisabled())
    throw Error('Reset acknowledgement was reused after cancellation');
   await page.locator('#reset-cancel').click();
   if(await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'))!==beforeReset)
    throw Error('Cancelling reset changed saved training');
   console.log('Reset acknowledgement and cancellation safety passed at '+viewport.width+'px');
   // Settings must persist equipment ceilings and explicit matched-pair availability.
   await page.locator('[data-tab="settings"]').click();
   const setup=page.locator('#training-setup');
   await setup.evaluate(el=>{const parent=el.closest('details');if(parent)parent.open=true;});
   await setup.locator('#max-kb-kg').fill('32');
   await setup.locator('#max-club-lb').fill('17');
   await setup.locator('#owned-club-weights').fill('5, 7, 10, 12, 15, 17');
   await setup.locator('#owned-kb-weights').fill('12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32');
   await setup.locator('#matched-kb-pairs').fill('16, 18, 20, 22, 24, 26, 28, 30, 32');
   const saveDialogs=[];
   const onSaveDialog=async dialog=>{saveDialogs.push(dialog.message());await dialog.accept();};
   page.on('dialog',onSaveDialog);
   await setup.locator('#save-setup').click();
   const saveDiagnostic=await page.evaluate(()=>({
     ready:typeof storageReady!=='undefined'?storageReady:null,
     writable:typeof storageWritable!=='undefined'?storageWritable:null,
     conflict:typeof storageConflict!=='undefined'?storageConflict:null,
     raw:localStorage.getItem('sl-dev-preview-data-v33')
   }));
   if(!saveDiagnostic.raw)throw Error('Equipment setup did not save: '+JSON.stringify({...saveDiagnostic,dialogs:saveDialogs}));
   page.off('dialog',onSaveDialog);
   const savedEquipment=JSON.parse(saveDiagnostic.raw).equipment;
   if(savedEquipment.maxKbKg!==32||savedEquipment.maxClubLb!==17||savedEquipment.pairs.length!==9||!savedEquipment.kb.includes(32)||!savedEquipment.kb.includes(26)||!savedEquipment.club.includes(17))throw Error('Equipment settings did not persist: '+JSON.stringify(savedEquipment));
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('[data-tab="settings"]').click();
   const restoredSetup=page.locator('#training-setup');
   await restoredSetup.evaluate(el=>{const parent=el.closest('details');if(parent)parent.open=true;});
   if(await restoredSetup.locator('#max-kb-kg').inputValue()!=='32'||await restoredSetup.locator('#max-club-lb').inputValue()!=='17')throw Error('Equipment ceiling inputs did not restore');
   if(!await restoredSetup.locator('#matched-kb-pairs').inputValue().then(x=>x.includes('32')))throw Error('Matched pairs did not restore');
   if(!await restoredSetup.locator('#owned-kb-weights').inputValue().then(x=>x.includes('26')&&x.includes('32')))throw Error('Adjustable increments did not restore');
   if(!await restoredSetup.locator('#owned-club-weights').inputValue().then(x=>x.includes('17')))throw Error('Club increments did not restore');
   console.log('Equipment ceilings and matched-pair settings persisted at '+viewport.width+'px');

   // The Settings target and today's one-off target must expose identical
   // windows; changing today's target must not mutate saved Settings.
   const settingsDurations=await page.locator('#default-minutes option').allTextContents();
   await page.locator('[data-tab="today"]').click();
   const adjustments=page.locator('.today-adjustments');
   await adjustments.evaluate(el=>{el.open=true;});
   const dailyDurations=await adjustments.locator('#today-minutes option').allTextContents();
   if(JSON.stringify(settingsDurations)!==JSON.stringify(dailyDurations))
     throw Error('Settings and daily duration ranges differ: '+JSON.stringify({settingsDurations,dailyDurations}));
   const savedTarget=await page.evaluate(()=>state.defaultMinutes);
   await adjustments.locator('#today-minutes').selectOption('30');
   const changedTargets=await page.evaluate(()=>({daily:todayMinutes,saved:state.defaultMinutes}));
   if(changedTargets.daily!==30||changedTargets.saved!==30)
     throw Error('Train duration failed to update shared Settings target: '+JSON.stringify(changedTargets));
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption(String(savedTarget));
   console.log('Shared Settings and Train duration passed at '+viewport.width+'px');

   // A shorter shared target must survive render and update Settings; the mobility route must remain accessible.
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption('30');
   const shortDay=await page.evaluate(()=>({
     chosen:todayMinutes,usual:state.defaultMinutes,
     plan:E.plan(state,{now:today(),minutes:todayMinutes,readiness}),
     mobility:document.querySelector('#mobility-session')!==null
   }));
   if(shortDay.chosen!==30||shortDay.usual!==30||!shortDay.mobility)
     throw Error('Shared short target or mobility alternative was lost');
   if(shortDay.plan.budget.flexMax!==30||shortDay.plan.total>30)
     throw Error('Short-day plan violated selected 30-minute ceiling');
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption(String(savedTarget));
   console.log('Short-day plan and mobility availability passed at '+viewport.width+'px');

   // Exercise both adjustments together. Readiness and time may change the
   // prescription and saved controls, but neither may mutate physical history.
   const combinedBaseline=await page.evaluate(()=>({
     usual:state.defaultMinutes,
     strength:window.RollingCalendar.count(state),
     sessions:(state.sessions||[]).length,
     activities:(state.activities||[]).length
   }));
   for(const level of ['low','great','normal']){
     await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
     await page.locator('#today-minutes').selectOption('30');
     await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
     await page.locator('#today-readiness').selectOption(level);
     const probe=await page.evaluate(()=>({
       minutes:todayMinutes,level:readiness,usual:state.defaultMinutes,
       strength:window.RollingCalendar.count(state),
       sessions:(state.sessions||[]).length,
       activities:(state.activities||[]).length,
       plan:E.plan(state,{now:today(),minutes:todayMinutes,readiness}),
       mobility:!!document.querySelector('#mobility-session')
     }));
     if(probe.minutes!==30||probe.level!==level||probe.usual!==30||
       probe.strength!==combinedBaseline.strength||probe.sessions!==combinedBaseline.sessions||
       probe.activities!==combinedBaseline.activities||!probe.mobility)
       throw Error('Combined readiness and time adjustments mutated training state: '+JSON.stringify(probe));
     if(probe.plan.budget.flexMax!==30||probe.plan.total>30)
       throw Error('Combined readiness/time plan exceeded 30-minute target window: '+JSON.stringify({level,total:probe.plan.total}));
   }
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption(String(savedTarget));
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-readiness').selectOption('normal');
   console.log('Combined readiness and short-day changes preserve training history at '+viewport.width+'px');

   // Changing the order of the controls should lead to the same prescription.
   // Readiness first and time first must be commutative, not order-dependent.
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-readiness').selectOption('low');
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption('30');
   const readinessFirst=await page.evaluate(()=>({
     minutes:todayMinutes,level:readiness,
     ids:E.plan(state,{now:today(),minutes:todayMinutes,readiness}).items.map(x=>x.id),
     blocked:E.plan(state,{now:today(),minutes:todayMinutes,readiness}).timeBlocked.map(x=>x.id)
   }));
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-readiness').selectOption('normal');
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption(String(savedTarget));
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption('30');
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-readiness').selectOption('low');
   const timeFirst=await page.evaluate(()=>({
     minutes:todayMinutes,level:readiness,
     ids:E.plan(state,{now:today(),minutes:todayMinutes,readiness}).items.map(x=>x.id),
     blocked:E.plan(state,{now:today(),minutes:todayMinutes,readiness}).timeBlocked.map(x=>x.id)
   }));
   if(JSON.stringify(readinessFirst)!==JSON.stringify(timeFirst))
     throw Error('Readiness and duration adjustment order changed prescription: '+JSON.stringify({readinessFirst,timeFirst}));
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-readiness').selectOption('normal');
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption(String(savedTarget));
   console.log('Readiness and duration control order yields identical prescription at '+viewport.width+'px');

   // Shared time and today's readiness survive reload and remain visible.
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-readiness').selectOption('great');
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption('30');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('[data-tab="today"]').click();
   const resetAdjustments=await page.evaluate(()=>({
     minutes:todayMinutes,readiness,usual:state.defaultMinutes,
     strength:window.RollingCalendar.count(state)
   }));
   if(resetAdjustments.minutes!==30||resetAdjustments.readiness!=='great'||
      resetAdjustments.usual!==30||resetAdjustments.strength!==combinedBaseline.strength)
     throw Error('Shared readiness or time failed to persist across reload: '+JSON.stringify(resetAdjustments));
   console.log('Shared adjustments persist after reload at '+viewport.width+'px');
   await page.locator('.today-adjustments').evaluate(el=>el.open=true);await page.locator('#today-readiness').selectOption('normal');

   // Every selectable daily target must use the same upper duration bound as
   // Settings, even with low readiness, while sharing the saved target.
   for(const [target,maximum] of [[30,30],[45,45],[60,60],[75,75],[90,90],[120,120]]){
     await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
     await page.locator('#today-minutes').selectOption(String(target));
     await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
     await page.locator('#today-readiness').selectOption('low');
     const result=await page.evaluate(()=>({
       target:todayMinutes,readiness,usual:state.defaultMinutes,
       plan:E.plan(state,{now:today(),minutes:todayMinutes,readiness}),
       strength:window.RollingCalendar.count(state)
     }));
     if(result.target!==target||result.readiness!=='low'||result.usual!==target||
       result.strength!==combinedBaseline.strength||
       result.plan.budget.flexMax!==maximum||result.plan.total>maximum)
       throw Error('Daily duration/readiness bound failed: '+JSON.stringify({target,maximum,actual:result.plan.total,budget:result.plan.budget,usual:result.usual}));
   }
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-readiness').selectOption('normal');
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption(String(savedTarget));
   console.log('All daily duration windows with low readiness passed at '+viewport.width+'px');

   // High readiness must honor exactly the same duration ceiling. Feeling
   // great may alter programming, but cannot silently add fifteen minutes.
   for(const [target,maximum] of [[30,30],[45,45],[60,60],[75,75],[90,90],[120,120]]){
     await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
     await page.locator('#today-minutes').selectOption(String(target));
     await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
     await page.locator('#today-readiness').selectOption('great');
     const result=await page.evaluate(()=>({
       target:todayMinutes,readiness,usual:state.defaultMinutes,
       plan:E.plan(state,{now:today(),minutes:todayMinutes,readiness}),
       strength:window.RollingCalendar.count(state)
     }));
     if(result.target!==target||result.readiness!=='great'||result.usual!==target||
       result.strength!==combinedBaseline.strength||
       result.plan.budget.flexMax!==maximum||result.plan.total>maximum)
       throw Error('High-readiness duration ceiling failed: '+JSON.stringify({target,maximum,actual:result.plan.total,budget:result.plan.budget,usual:result.usual}));
   }
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-readiness').selectOption('normal');
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption(String(savedTarget));
   console.log('All daily duration windows with high readiness passed at '+viewport.width+'px');

   // Normal readiness is the baseline. All six duration selections must use
   // the same ceilings as low and great readiness without modifying history.
   for(const [target,maximum] of [[30,30],[45,45],[60,60],[75,75],[90,90],[120,120]]){
     await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
     await page.locator('#today-minutes').selectOption(String(target));
     const result=await page.evaluate(()=>({
       target:todayMinutes,readiness,usual:state.defaultMinutes,
       plan:E.plan(state,{now:today(),minutes:todayMinutes,readiness}),
       strength:window.RollingCalendar.count(state)
     }));
     if(result.target!==target||result.readiness!=='normal'||result.usual!==target||
       result.strength!==combinedBaseline.strength||
       result.plan.budget.flexMax!==maximum||result.plan.total>maximum)
       throw Error('Normal-readiness duration ceiling failed: '+JSON.stringify({target,maximum,actual:result.plan.total,budget:result.plan.budget,usual:result.usual}));
   }
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption(String(savedTarget));
   console.log('All daily duration windows with normal readiness passed at '+viewport.width+'px');







   // A shared target is saved and must remain identical after a full reload.
   await page.locator('.today-adjustments').evaluate(el=>{el.open=true;});
   await page.locator('#today-minutes').selectOption('30');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('[data-tab="today"]').click();
   const reloadedDuration=await page.evaluate(()=>({usual:state.defaultMinutes,daily:todayMinutes}));
   if(reloadedDuration.usual!==30||reloadedDuration.daily!==30)
     throw Error('Shared duration did not retain the last saved selection: '+JSON.stringify(reloadedDuration));
   console.log('Shared duration persists in Settings and Train after reload at '+viewport.width+'px');
   await page.locator('.today-adjustments').evaluate(el=>el.open=true);await page.locator('#today-minutes').selectOption(String(savedTarget));




   // Exercise the replacement UI with a deliberately unavailable recorded load.
   const replacementProbe=await page.evaluate(()=>{
    const original=state;
    const sample={...state,weights:{...state.weights,deadlift:16},equipment:{...state.equipment,kb:[12,14,18],pairs:[],maxKbKg:18}};
    state=sample;
    const html=unavailableLoadActions({items:[{id:'deadlift',name:'Kettlebell deadlift',bodyweight:false,weight:16,unit:'kg'}]});
    state=original;
    return html;
   });
   if(!replacementProbe.includes('data-replace-weight="deadlift"')||!replacementProbe.includes('12, 14, 18'))throw Error('Replacement UI failed to offer available loads: '+replacementProbe);
   const replacementTransition=await page.evaluate(()=>{
    const original=state;
    const sample={...state,weights:{...state.weights,deadlift:16},equipment:{...state.equipment,kb:[12,14,18],pairs:[],maxKbKg:18}};
    const next=E.replaceUnavailableLoad(sample,'deadlift',14);
    return {weight:E.stateFor(next,'deadlift').weight,stage:E.stateFor(next,'deadlift').stage,before:JSON.stringify(sample.sessions),after:JSON.stringify(next.sessions),original:JSON.stringify(state.sessions)};
   });
   if(replacementTransition.weight!==14||replacementTransition.stage!==0||replacementTransition.before!==replacementTransition.after||replacementTransition.before!==replacementTransition.original)throw Error('Replacement altered historical workouts or failed to reset progression: '+JSON.stringify(replacementTransition));
   console.log('Replacement UI and history-preserving transition passed at '+viewport.width+'px');

   // Click the actual delegated UI action, persist, reload, then restore test fixture.
   const fixtureReady=await page.evaluate(()=>{
    const original=state;
    const sample={...state,weights:{...state.weights,deadlift:16},equipment:{...state.equipment,kb:[12,14,18],pairs:[],maxKbKg:18}};
    if(!persistTraining(sample,null))return false;
    state=sample;
    const host=document.createElement('div');
    host.id='replacement-test-host';
    host.innerHTML=unavailableLoadActions({items:[{id:'deadlift',name:'Kettlebell deadlift',bodyweight:false,weight:16,unit:'kg'}]});
    document.querySelector('#app').prepend(host);
    return true;
   });
   if(!fixtureReady)throw Error('Could not prepare replacement click-through fixture');
   page.once('dialog',dialog=>dialog.accept('14'));
   await page.locator('#replacement-test-host [data-replace-weight="deadlift"]').click();
   const clicked=await page.evaluate(()=>{
    const saved=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return {weight:E.stateFor(saved,'deadlift').weight,stage:E.stateFor(saved,'deadlift').stage,sessions:saved.sessions.length};
   });
   if(clicked.weight!==14||clicked.stage!==0||clicked.sessions!==0)throw Error('Replacement click did not persist safely: '+JSON.stringify(clicked));
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForTimeout(250);
   const replacementRestored=await page.evaluate(()=>{
    const saved=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return {weight:E.stateFor(saved,'deadlift').weight,sessions:saved.sessions.length};
   });
   if(replacementRestored.weight!==14||replacementRestored.sessions!==0)throw Error('Replacement did not survive reload: '+JSON.stringify(replacementRestored));
   const reset=await page.evaluate(()=>{
    const next={...state,weights:{...state.weights,deadlift:undefined},nextWeights:{...state.nextWeights,deadlift:undefined},equipment:{...state.equipment,kb:[12,14,16,18,20,22,24,26,28,30,32],pairs:[16,18,20,22,24,26,28,30,32],maxKbKg:32}};
    if(!persistTraining(next,null))return false;
    state=next;render();return true;
   });
   if(!reset)throw Error('Failed to reset replacement fixture');
   console.log('Replacement click, save, and reload passed at '+viewport.width+'px');



   await page.locator('[data-tab="today"]').click();
   const mobility=page.locator('#mobility-session');
   if(await mobility.count()!==1)throw Error('Exactly one mobility session must be rendered');
   await mobility.evaluate(el=>{el.open=true;});
   if(await mobility.locator('li').count()!==9)throw Error('Mobility plan should contain nine stages');
   // The mobility content must respond to the CURRENT prescription, not
   // only to the last three workouts. Keep the 20-minute stage allocation.
   const preparationChecks=await page.evaluate(()=>{
     const cases=[['hinge','deadlift'],['squat','squat'],['overhead','press'],['ground','getup'],['club','clubInside']];
     return cases.map(([category,id])=>{
       const plan={items:[{id,name:E.MOVES[id]?.name||id}],budget:{warmup:8,cooldown:10}};
       const html=warmup(plan);
       return {category,html};
     });
   });
   const preparationPatterns={hinge:/hip.hinge patterning/i,squat:/ankle motion/i,overhead:/press.path rehearsal/i,ground:/floor transitions/i,club:/No lighter familiar owned club/i};
   for(const check of preparationChecks){
     if((check.html.match(/<li>/g)||[]).length!==4||!preparationPatterns[check.category].test(check.html))
       throw Error('Warm-up stations not adapted for '+check.category);
   }
   console.log('Five movement-specific warm-up prescriptions passed at '+viewport.width+'px');
   const cooldownChecks=await page.evaluate(()=>{
     const cases=[['hinge','deadlift'],['squat','squat'],['overhead','press'],['grip','clubInside'],['ground','getup']];
     return cases.map(([category,id])=>{
       const html=cooldown({items:[{id,name:E.MOVES[id]?.name||id}],budget:{cooldown:10}});
       const durations=[...html.matchAll(/<li>(\d+) min:/g)].map(x=>Number(x[1]));
       const guide=E.preparationFor(state,{items:[{id}],budget:{cooldown:10}}).cooldown;return {category,html,durations,sourceIds:guide.stages.map(x=>x.sourceId),sides:guide.stages.filter(x=>x.sides===2).map(x=>x.phases.map(y=>y.seconds))};
     });
   });
   const cooldownPatterns={hinge:/supported kneeling hip.flexor/i,squat:/hip external.rotation option/i,overhead:/Puppy.dog position/i,grip:/reverse.palm quadruped/i,ground:/hip external.rotation option/i};
   for(const check of cooldownChecks){
     if(check.durations.reduce((a,b)=>a+b,0)!==10||check.durations.length!==4||!cooldownPatterns[check.category].test(check.html)||JSON.stringify(check.sourceIds)!==JSON.stringify([130,129,137,135])||JSON.stringify(check.sides)!==JSON.stringify([[60,60],[60,60]]))
       throw Error('Cooldown adaptation or time budget incorrect for '+check.category);
   }
   console.log('Five movement-specific cooldown prescriptions passed at '+viewport.width+'px');
   const focusChecks=await page.evaluate(()=>{
     const originalPlan=E.plan,results=[];
     const cases=[['hinge','deadlift'],['squat','squat'],['overhead','press'],['grip','clubInside'],['ground','getup']];
     try{
       for(const [category,id] of cases){
         E.plan=()=>({items:[{id}]});
         const routine=mobilityRoutine();
         results.push({category,minutes:routine.reduce((n,x)=>n+x.min,0),titles:routine.map(x=>x.title),practice:routine[4].detail,focus:routine[8].detail});
       }
     }finally{E.plan=originalPlan;}
     return results;
   });
   for(const item of focusChecks){
     if(item.minutes!==20||item.titles.length!==9||item.titles[8]!=='Current prescription focus')throw Error('Mobility stage structure changed: '+JSON.stringify(item));
   }
   const expected={hinge:/hinge/i,squat:/squat/i,overhead:/press.path/i,grip:/forearm|wrist/i,ground:/ground.to.standing/i};
   for(const item of focusChecks){
     const detail=item.category==='grip'?item.focus:item.practice;
     if(!expected[item.category].test(detail))throw Error('Wrong movement-specific mobility focus: '+JSON.stringify(item));
   }
   console.log('Current-prescription mobility focus and 20-minute structure passed at '+viewport.width+'px');
   // If a time window blocks all strength work, use its blocked movement as
   // the mobility target rather than an unrelated recent training session.
   const blockedChecks=await page.evaluate(()=>{
     const originalPlan=E.plan,results=[];
     try{
       for(const [category,id] of [['hinge','deadlift'],['squat','squat'],['overhead','press'],['grip','clubInside'],['ground','getup']]){
         E.plan=()=>({items:[],timeBlocked:[{id}],budget:{total:30}});
         const routine=mobilityRoutine();
         results.push({category,minutes:routine.reduce((n,x)=>n+x.min,0),practice:routine[4].detail,focus:routine[8].detail});
       }
     }finally{E.plan=originalPlan;}
     return results;
   });
   for(const item of blockedChecks){
     if(item.minutes!==20)throw Error('Time-blocked mobility changed duration: '+JSON.stringify(item));
     const detail=item.category==='grip'?item.focus:item.practice;
     if(!expected[item.category].test(detail))throw Error('Time-blocked mobility ignored deferred movement: '+JSON.stringify(item));
   }
   console.log('Time-blocked strength mobility fallback passed at '+viewport.width+'px');

   const fallbackDisclosure=await page.evaluate(()=>{
     const originalPlan=E.plan,originalMobility=mobilityStartedAt;
     try{
       mobilityStartedAt=0;
       E.plan=()=>({items:[],timeBlocked:[{id:'deadlift'}]});
       const html=mobilityPanel(true);
       const ordinary=mobilityPanel(false);
       return {expanded:/id="mobility-session" open/.test(html),ordinaryCollapsed:!/id="mobility-session" open/.test(ordinary),action:html.includes('id="start-mobility"')};
     }finally{E.plan=originalPlan;mobilityStartedAt=originalMobility;}
   });
   if(!fallbackDisclosure.expanded||!fallbackDisclosure.ordinaryCollapsed||!fallbackDisclosure.action)
     throw Error('Time-blocked mobility should open its actionable alternative: '+JSON.stringify(fallbackDisclosure));
   console.log('Time-blocked mobility auto-expansion passed at '+viewport.width+'px');

   const fallbackMessages=await page.evaluate(()=>({
     blocked:emptyPlanMessage({items:[],timeBlocked:[{id:'deadlift'}]}),
     unrelated:emptyPlanMessage({items:[],timeBlocked:[]}),
     recovery:emptyPlanMessage({items:[],scheduled:[{id:'deadlift'}]})
   }));
   if(!/20-minute Mobility/.test(fallbackMessages.blocked)||!/strength progression stays queued/.test(fallbackMessages.blocked))
     throw Error('Time-blocked message must explain the mobility substitution');
   if(/fits this time window/.test(fallbackMessages.unrelated)||/fits this time window/.test(fallbackMessages.recovery))
     throw Error('Non-time-blocked days must not be mislabeled as time-limited');
   console.log('Accurate time-blocked versus recovery messages passed at '+viewport.width+'px');



   await mobility.locator('#start-mobility').click();
   if(!await mobility.locator('#mobility-clock').count())throw Error('Mobility timer did not start');
   await page.waitForTimeout(1200);
   if(!await mobility.locator('#mobility-clock').innerText())throw Error('Mobility clock empty');
   const audioChecks=await page.evaluate(()=>{
    clearInterval(mobilityClock);
    const sounds=[],spoken=[];
    mobilitySound=kind=>sounds.push(kind);
    mobilitySpeak=message=>spoken.push(message);
    const base=Date.now();
    function step(elapsed){mobilityStartedAt=Date.now()-elapsed*1000;updateMobilityClock();}
    mobilityStageIndex=-1;mobilityLastRemaining=null;
    step(0);
    step(59);step(60);step(61);
    step(117);step(118);step(119);step(120);
    return {sounds,spoken,clock:document.querySelector('#mobility-clock')?.textContent};
   });
   if(audioChecks.sounds.filter(x=>x==='mid').length!==1)throw Error('Midpoint cue duplicated or missing: '+JSON.stringify(audioChecks));
   if(audioChecks.sounds.filter(x=>x==='count').length!==3)throw Error('Countdown should have three distinct beeps: '+JSON.stringify(audioChecks));
   if(audioChecks.sounds.filter(x=>x==='whistle').length!==1||audioChecks.spoken.length!==2)throw Error('Stage transitions must whistle and announce movement: '+JSON.stringify(audioChecks));
   if(!audioChecks.clock.includes('Light club skill'))throw Error('Mobility stage did not advance');

   page.once('dialog',dialog=>dialog.dismiss());
   await mobility.locator('#cancel-mobility').click();
   if(!await mobility.locator('#mobility-clock').count())throw Error('Declining discard must retain the active mobility workout');
   page.once('dialog',dialog=>dialog.accept());
   await mobility.locator('#cancel-mobility').click();
   if(!await mobility.locator('#start-mobility').count())throw Error('Confirmed mobility cancel failed');
   console.log('Guided mobility start, clock and cancel passed at '+viewport.width+'px');
   await mobility.evaluate(el=>{el.open=true;});
   const beforeMobilityQueue=await page.evaluate(()=>{
     const now=new Date().toLocaleDateString('sv-SE');
     const rows=window.RollingCalendar.project(state,now,window.RollingCalendar.add(now,14));
     return rows.length?{key:rows[0].key,block:rows[0].plan.block,slot:rows[0].plan.slot,ids:rows[0].plan.items.map(x=>x.id),date:rows[0].date}:null;
   });
   await mobility.locator('#start-mobility').click();
   page.once('dialog',dialog=>dialog.accept());
   await mobility.locator('#finish-mobility').click();
   const mobilityConfirmation=await page.evaluate(()=>correctionNotice);
   if(!/next strength prescription remains queued/.test(mobilityConfirmation)||!/no lifting credit or catch-up workout/.test(mobilityConfirmation))
     throw Error('Mobility confirmation must explain queued strength and no catch-up: '+mobilityConfirmation);
   const mobilityRecord=await page.evaluate(()=>JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')));
   const completedMobility=(mobilityRecord.activities||[]).filter(a=>a.type==='mobility'&&a.status==='completed');
   if(completedMobility.length!==1||completedMobility[0].replacesStrength!==true||completedMobility[0].duration<1)throw Error('Mobility completion not safely recorded');
   if((mobilityRecord.sessions||[]).length!==0)throw Error('Mobility incorrectly added lifting session');
   const afterMobilityQueue=await page.evaluate(()=>{
     const now=new Date().toLocaleDateString('sv-SE');
     const rows=window.RollingCalendar.project(state,now,window.RollingCalendar.add(now,14));
     return rows.length?{key:rows[0].key,block:rows[0].plan.block,slot:rows[0].plan.slot,ids:rows[0].plan.items.map(x=>x.id),date:rows[0].date}:null;
   });
   if(beforeMobilityQueue&&afterMobilityQueue){
     if(afterMobilityQueue.key!==beforeMobilityQueue.key||afterMobilityQueue.block!==beforeMobilityQueue.block||afterMobilityQueue.slot!==beforeMobilityQueue.slot||JSON.stringify(afterMobilityQueue.ids)!==JSON.stringify(beforeMobilityQueue.ids))throw Error('Mobility changed the unfinished strength prescription: '+JSON.stringify({beforeMobilityQueue,afterMobilityQueue}));
     if(afterMobilityQueue.date<=completedMobility[0].date)throw Error('Mobility did not move the next strength opportunity forward');
   }
   console.log('Mobility preserves strength queue and shifts next opportunity at '+viewport.width+'px');

   // A saved mobility substitution must survive a real browser reload, while
   // the queued strength slot remains untouched and no lifting credit appears.
   await page.reload({waitUntil:'domcontentloaded'});
   const persistedMobility=await page.evaluate(()=>{
     const now=new Date().toLocaleDateString('sv-SE');
     const rows=window.RollingCalendar.project(state,now,window.RollingCalendar.add(now,14));
     return {
       activities:(state.activities||[]).filter(a=>(a.type==='mobility'&&a.status==='completed')).map(a=>({id:a.id,date:a.date,replacesStrength:a.replacesStrength})),
       strengthCount:window.RollingCalendar.count(state),
       next:rows.length?{key:rows[0].key,block:rows[0].plan.block,slot:rows[0].plan.slot,ids:rows[0].plan.items.map(x=>x.id),date:rows[0].date}:null
     };
   });
   if(persistedMobility.activities.length!==1||persistedMobility.activities[0].replacesStrength!==true||persistedMobility.strengthCount!==0)
     throw Error('Mobility substitution lost or counted as lifting after reload: '+JSON.stringify(persistedMobility));
   if(afterMobilityQueue&&JSON.stringify(persistedMobility.next)!==JSON.stringify(afterMobilityQueue))
     throw Error('Reload changed queued strength after mobility: '+JSON.stringify({afterMobilityQueue,persistedMobility}));
   console.log('Mobility persistence and strength queue survived reload at '+viewport.width+'px');

   // A second reload must not duplicate the saved activity or change the
   // upcoming prescription. Repeated app launches are normal over years.
   await page.reload({waitUntil:'domcontentloaded'});
   const secondReload=await page.evaluate(()=>{
     const now=new Date().toLocaleDateString('sv-SE');
     const rows=window.RollingCalendar.project(state,now,window.RollingCalendar.add(now,14));
     return {
       mobilityIds:(state.activities||[]).filter(a=>a.type==='mobility'&&a.status==='completed').map(a=>a.id),
       strengthCount:window.RollingCalendar.count(state),
       next:rows.length?{key:rows[0].key,block:rows[0].plan.block,slot:rows[0].plan.slot,ids:rows[0].plan.items.map(x=>x.id),date:rows[0].date}:null
     };
   });
   if(secondReload.mobilityIds.length!==1||secondReload.mobilityIds[0]!==persistedMobility.activities[0].id||secondReload.strengthCount!==0)
     throw Error('Second reload duplicated mobility or awarded strength credit: '+JSON.stringify(secondReload));
   if(JSON.stringify(secondReload.next)!==JSON.stringify(persistedMobility.next))
     throw Error('Repeated reload changed the next strength prescription');
   console.log('Repeated reload keeps mobility and strength queue stable at '+viewport.width+'px');


   // Five consecutive easy movement days must not consume five strength slots.
   // Recovery still governs the first eligible strength date.
   const repeatedMovement=await page.evaluate(()=>{
     const now=new Date().toLocaleDateString('sv-SE');
     const add=window.RollingCalendar.add;
     const base={...state,activities:(state.activities||[]).filter(a=>a.date!==now)};
     const baseline=window.RollingCalendar.project(base,now,add(now,21));
     const activities=Array.from({length:5},(_,i)=>({id:'mobility-fixture-'+i,type:'mobility',date:add(now,i),duration:20,effort:'easy',status:'completed',replacesStrength:true}));
     const after=window.RollingCalendar.project({...base,activities:[...(base.activities||[]),...activities]},now,add(now,21));
     return {before:baseline[0]&&{key:baseline[0].key,ids:baseline[0].plan.items.map(x=>x.id)},after:after[0]&&{key:after[0].key,ids:after[0].plan.items.map(x=>x.id),date:after[0].date},fifth:add(now,4)};
   });
   if(!repeatedMovement.before||!repeatedMovement.after)throw Error('Five-day mobility queue fixture produced no strength opportunity: '+JSON.stringify(repeatedMovement));
   if(repeatedMovement.after.date<=repeatedMovement.fifth)throw Error('Five movement days did not defer the strength opportunity: '+JSON.stringify(repeatedMovement));
   if(repeatedMovement.before.key!==repeatedMovement.after.key||JSON.stringify(repeatedMovement.before.ids)!==JSON.stringify(repeatedMovement.after.ids))throw Error('Repeated movement days consumed or altered the strength prescription: '+JSON.stringify(repeatedMovement));
   console.log('Five consecutive movement days preserve strength queue at '+viewport.width+'px');
   if(await mobility.locator('#mobility-clock').count())throw Error('Mobility timer still running after save');
   console.log('Mobility completion persistence and no lifting credit passed at '+viewport.width+'px');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForTimeout(400);
   const afterReload=await page.evaluate(()=>JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')));
   if((afterReload.activities||[]).filter(a=>a.type==='mobility'&&a.status==='completed').length!==1)throw Error('Mobility activity lost after reload');
   if((afterReload.sessions||[]).length!==0)throw Error('Mobility altered strength sessions after reload');
   console.log('Mobility survives reload without lifting progression at '+viewport.width+'px');

   await page.locator('[data-tab="progress"]').click();
   const log=page.locator('#app');
   if(!await log.getByRole('heading',{name:'Training Log'}).count())throw Error('Training Log heading missing');
   // A completed mobility session counts as activity, never as a strength workout.
   const summary=(await page.locator('.hero .small.muted').first().innerText()).trim();
   if(!summary.includes('0 strength days')||!summary.includes('1 mobility days')||
      !summary.includes('0 strength workouts in the last 28 days'))
    throw Error('Training Log mobility/strength separation failed: '+summary);

   if(!await page.locator('.notebook-table').count())throw Error('Training Log notebook table missing');
   if(await page.locator('[data-more-notebook]').count())throw Error('Empty Training Log should not paginate');
   if(await page.locator('[data-more-movement-history]').count())throw Error('Empty Training Log should not show movement pagination');
   if(await page.locator('#movement-history-dialog').evaluate(el=>el.open))throw Error('History dialog unexpectedly open');
   console.log('Empty Training Log state passed at '+viewport.width+'px');
   // Mixed history: partial lifting still counts as a strength day; mobility is separate.
   await page.evaluate(()=>{
    const date=new Date().toISOString().slice(0,10);
    const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    state.sessions=[{id:'mixed-partial',date,items:[{
      id:'swing',weight:16,actualSets:1,actualReps:10,targetSets:3,targetReps:10,
      performed:true,completed:false,sets:[{done:true,reps:10,weight:16}]
    }]}];
    state.activities=[{id:'mixed-mobility',date,type:'mobility',status:'completed',minutes:20}];
    localStorage.setItem('sl-dev-preview-data-v33',JSON.stringify(state));
   });
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('[data-tab="progress"]').click();
   const mixedSummary=(await page.locator('.hero .small.muted').first().innerText()).trim();
   if(!mixedSummary.includes('1 strength days')||!mixedSummary.includes('1 mobility days')||
      !mixedSummary.includes('1 strength workouts in the last 28 days'))
    throw Error('Mixed partial-strength and mobility counts incorrect: '+mixedSummary);
   console.log('Mixed partial strength and mobility reporting passed at '+viewport.width+'px');
   await page.addInitScript(()=>{
    if(sessionStorage.getItem('browser-fixture-installed')==='yes')return;
    sessionStorage.setItem('browser-fixture-installed','yes');
    const sessions=Array.from({length:540},(_,i)=>({
     id:'browser-session-'+i,title:'Browser history '+i,
     date:new Date(Date.UTC(2025,0,1)+i*86400000).toISOString().slice(0,10),
     items:[{id:'swing',weight:16,actualSets:3,actualReps:10,targetSets:3,targetReps:10,
       rest:90,quality:'clean',completed:true,performed:true,pain:false,sets:[{done:true,skipped:false,reps:10,weight:16}]}]
    }));
    localStorage.setItem('sl-dev-preview-data-v33',JSON.stringify({
     version:33,defaultMinutes:45,sessions,weights:{swing:16},
     equipment:{kb:[12,16,20,24,28,32],club:[5,10,15]},nextWeights:{},
     deferredIds:[],activities:[]
    }));
   });
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForTimeout(700);
   const logRenderStart=Date.now();
   await page.locator('[data-tab="progress"]').click();
   const logRenderMs=Date.now()-logRenderStart;
   if(logRenderMs>8000)throw Error('540-session Training Log initial render exceeded 8 seconds: '+logRenderMs+'ms');
   if(await page.locator('.notebook-table tbody tr').count()!==60)throw Error('Initial history should show 60 rows');
   const historyDisclosure=page.locator('.workout-history-disclosure');
   if(await historyDisclosure.evaluate(el=>el.open))throw Error('Workout history must start collapsed');
   await historyDisclosure.locator('summary').click();

   await page.locator('[data-more-notebook]').click();
   if(await page.locator('.notebook-table tbody tr').count()!==120)throw Error('Notebook pagination did not show 120 rows');
   await page.locator('[data-more-notebook]').click();
   if(await page.locator('.notebook-table tbody tr').count()!==180)throw Error('Third notebook page should show 180 rows from 540-session history');
   if(!await historyDisclosure.evaluate(el=>el.open))throw Error('Pagination collapsed Workout History');
   const historyBeforeFilters=await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
   await page.locator('#history-date-from').fill('2025-02-01');
   await page.locator('#history-date-from').dispatchEvent('change');
   await page.locator('#history-date-to').fill('2025-02-02');
   await page.locator('#history-date-to').dispatchEvent('change');
   if(await page.locator('.notebook-table tbody tr').count()!==2)throw Error('Inclusive dates must include both boundary workouts');
   const boundaryText=await page.locator('.notebook-table tbody').innerText();
   if(!boundaryText.includes('2025-02-01')||!boundaryText.includes('2025-02-02'))throw Error('History filter excluded a date boundary');
   await page.locator('#history-date-from').fill('2030-01-01');await page.locator('#history-date-from').dispatchEvent('change');
   if(!await page.getByText('No workouts in this date range.',{exact:true}).count())throw Error('Empty date range must show an empty state');
   if(await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'))!==historyBeforeFilters)throw Error('Date filtering changed saved data');
   await page.locator('#history-range-preset').selectOption('all');
   if(await page.locator('.notebook-table tbody tr').count()!==60)throw Error('All time must restore bounded initial history');
   await page.locator('[data-more-notebook]').click();await page.locator('[data-more-notebook]').click();
   console.log('Inclusive/empty history filters preserve full data and bounded pagination at '+viewport.width+'px');

   await openMovementHistoryFromOverview('swing');
   const dialog=page.locator('#movement-history-dialog');
   if(!await dialog.evaluate(el=>el.open))throw Error('Movement history did not open');
   if(await dialog.locator('tbody tr').count()!==60)throw Error('Movement history initial page should show 60 rows');
   await dialog.locator('[data-more-movement-history]').click();
   if(await dialog.locator('tbody tr').count()!==120)throw Error('Movement history pagination did not show 120 rows');
   await dialog.locator('[data-more-movement-history]').click();
   if(await dialog.locator('tbody tr').count()!==180)throw Error('Third movement history page should show 180 rows');
   if(!await dialog.evaluate(el=>el.open))throw Error('Movement dialog closed during pagination');
   await dialog.getByRole('button',{name:'Close'}).click();
   if(await dialog.evaluate(el=>el.open))throw Error('Movement history failed to close');
   const visibleRows=await page.locator('.notebook-table tbody tr').count();
   if(visibleRows!==180)throw Error('Notebook lost bounded pagination after movement history browsing');
   // Pagination must remain bounded and stable when navigating away and back.
   await page.locator('[data-tab="learn"]').click();
   await page.locator('[data-tab="progress"]').click();
   const returnRows=await page.locator('.notebook-table tbody tr').count();
   if(returnRows<60||returnRows>180)
    throw Error('Training Log return navigation produced unexpected row count: '+returnRows);
   if(!await page.locator('.notebook-table').isVisible())
    throw Error('Training Log table hidden after returning from Learn');
   console.log('540-session Training Log pagination passed at '+viewport.width+'px; initial render '+logRenderMs+'ms');
   await openMovementHistoryFromOverview('swing');
   await dialog.locator('[data-history-view]').first().click();
   if(await dialog.evaluate(el=>el.open))throw Error('History dialog remained open after selecting a session');
   if(!await page.locator('[data-history]').count())throw Error('Selected workout details did not render');
   await page.locator('[data-edit-history]').first().click();
   if(!await page.locator('#history-editor').count())throw Error('History correction editor did not open');
   await page.locator('#cancel-correction').click();
   if(await page.locator('#history-editor').count())throw Error('History correction editor did not close');
   console.log('History correction open/cancel passed at '+viewport.width+'px');
   await page.locator('[data-edit-history]').first().click();
   await page.locator('#history-notes').fill('Browser-tested correction');
   await page.locator('#correction-reason').fill('Automated correction verification');
   await page.locator('#save-correction').click();
   if(!await page.getByText('Correction saved.',{exact:false}).count())throw Error('Correction confirmation missing');
   const corrected=await page.evaluate(()=>{
    const raw=localStorage.getItem('sl-dev-preview-data-v33');
    const state=JSON.parse(raw);
    return state.sessions.find(s=>s.notes==='Browser-tested correction');
   });
   if(!corrected)throw Error('Correction did not persist to local storage');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForTimeout(650);
   const restored=await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return state.sessions.find(s=>s.notes==='Browser-tested correction');
   });
   if(!restored)throw Error('Correction missing after reload');

   const historyIntegrity=await page.evaluate(()=>{
    const data=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    const sessions=data.sessions||[];
    const ids=sessions.map(x=>x.id);
    const corrected=sessions.filter(x=>x.notes==='Browser-tested correction');
    const original=sessions.find(x=>x.id==='browser-session-0');
    const last=sessions.find(x=>x.id==='browser-session-539');
    return {count:sessions.length,uniqueIds:new Set(ids).size,corrections:corrected.length,
      originalDate:original?.date,lastDate:last?.date,originalWeight:original?.items?.[0]?.weight,
      lastWeight:last?.items?.[0]?.weight,correctedId:corrected[0]?.id};
   });
   if(historyIntegrity.count!==540||historyIntegrity.uniqueIds!==540||historyIntegrity.corrections!==1||
      historyIntegrity.originalDate!=='2025-01-01'||historyIntegrity.originalWeight!==16||
      historyIntegrity.lastWeight!==16||!historyIntegrity.correctedId)
      throw Error('Long-history record integrity failed: '+JSON.stringify(historyIntegrity));
   console.log('540-session history integrity after correction passed at '+viewport.width+'px');

   await page.locator('[data-tab="settings"]').click();
   await page.evaluate(()=>{
     window.__backupBlob=null;
     const create=URL.createObjectURL.bind(URL);
     URL.createObjectURL=function(blob){window.__backupBlob=blob;return create(blob);};
   });
   await page.locator('#export').evaluate(el=>{const section=el.closest('details');if(section)section.open=true;});
   await page.locator('#export').click();
   const exportedText=await page.evaluate(async()=>window.__backupBlob?.text()||null);
   if(!exportedText)throw Error('Export button did not create a JSON backup blob');
   const exported=JSON.parse(exportedText);
   if(exported.sessions?.length!==540||
      new Set(exported.sessions.map(x=>x.id)).size!==540||
      !exported.sessions.some(x=>x.notes==='Browser-tested correction')||
      !exported.equipment?.kb?.length)
     throw Error('Downloaded JSON backup omitted historical sessions, correction, or equipment');

   // Rehearse migration into an isolated installation with empty browser storage.
   const migrationContext=await browser.newContext({viewport});
   try{
     const destination=await migrationContext.newPage();
     await destination.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
     await destination.locator('#app').waitFor();
     const empty=await destination.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
     if(empty&&JSON.parse(empty).sessions?.length)throw Error('Migration destination was not empty');
     await destination.locator('[data-tab="settings"]').click();
     await destination.locator('#import').evaluate(el=>{const section=el.closest('details');if(section)section.open=true;});
     const migrationDialog=destination.waitForEvent('dialog');
     await destination.locator('#import').setInputFiles({name:'migration-rehearsal.json',mimeType:'application/json',buffer:Buffer.from(exportedText)});
     const migrationConfirm=await migrationDialog;
     if(!migrationConfirm.message().includes('Replace training data'))throw Error('Fresh installation did not confirm migration');
     await migrationConfirm.accept();
     await destination.reload({waitUntil:'domcontentloaded'});
     await destination.locator('#app').waitFor();
     const migrated=await destination.evaluate(()=>JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')));
     if(migrated.sessions?.length!==540||new Set(migrated.sessions.map(x=>x.id)).size!==540||
        !migrated.sessions.some(x=>x.notes==='Browser-tested correction')||
        JSON.stringify(migrated.equipment)!==JSON.stringify(exported.equipment)||
        JSON.stringify(migrated.weights)!==JSON.stringify(exported.weights)||
        JSON.stringify(migrated.nextWeights)!==JSON.stringify(exported.nextWeights))
       throw Error('Fresh installation migration lost history, equipment, or progression');
     console.log('Fresh-browser installation migration passed at '+viewport.width+'px');
   }finally{await migrationContext.close();}
   console.log('Downloaded 540-session JSON backup contains history and equipment at '+viewport.width+'px');
   await page.locator('#import').evaluate(el=>{const section=el.closest('details');if(section)section.open=true;});
   const backupBefore=await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
   const badDialog=page.waitForEvent('dialog');
   await page.locator('#import').setInputFiles({name:'broken-backup.json',mimeType:'application/json',buffer:Buffer.from('{"sessions":')});
   const badAlert=await badDialog;
   if(!badAlert.message().includes('Cannot restore backup'))throw Error('Malformed backup did not display restore error');
   await badAlert.accept();
   const backupAfter=await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
   if(backupAfter!==backupBefore)throw Error('Malformed backup changed saved training data');
   console.log('Malformed backup rejected without data loss at '+viewport.width+'px');

   const validBackup=JSON.parse(backupBefore);
   validBackup.sessions[0].notes='Restored via browser import';
   validBackup.equipment={...validBackup.equipment,kb:[12,16,20,24],pairs:[12,16],club:[5,10,15],maxKbKg:24,maxClubLb:15};
   const validConfirm=page.waitForEvent('dialog');
   await page.locator('#import').setInputFiles({name:'valid-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(validBackup))});
   const confirmDialog=await validConfirm;
   if(!confirmDialog.message().includes('Replace training data'))throw Error('Valid backup did not request overwrite confirmation');
   await confirmDialog.accept();
   const imported=await page.evaluate(()=>JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')));
   if(imported.sessions.length!==540||imported.sessions[0].notes!=='Restored via browser import'||
      imported.equipment.maxKbKg!==24||imported.equipment.maxClubLb!==15||
      JSON.stringify(imported.equipment.pairs)!==JSON.stringify([12,16]))
      throw Error('Valid backup import did not persist sessions and equipment');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForTimeout(500);
   const importedAfterReload=await page.evaluate(()=>JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')));
   if(importedAfterReload.sessions.length!==540||importedAfterReload.sessions[0].notes!=='Restored via browser import'||
      importedAfterReload.equipment.maxKbKg!==24||
      JSON.stringify(importedAfterReload.equipment.pairs)!==JSON.stringify([12,16]))
      throw Error('Valid backup import did not survive reload');
   console.log('Valid 540-session backup import/reload passed at '+viewport.width+'px');

   await page.locator('[data-tab="settings"]').click();
   const rejectBefore=await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
   const rejectBackup=JSON.parse(rejectBefore);
   rejectBackup.sessions[0].notes='Should not be imported';
   const rejectDialogPromise=page.waitForEvent('dialog');
   await page.locator('#import').setInputFiles({name:'cancelled-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(rejectBackup))});
   const rejectDialog=await rejectDialogPromise;
   if(!rejectDialog.message().includes('Replace training data'))throw Error('Import cancellation prompt missing');
   await rejectDialog.dismiss();
   const rejectAfter=await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
   if(rejectAfter!==rejectBefore)throw Error('Cancelled import changed training data');
   console.log('Cancelled backup import preserved training history at '+viewport.width+'px');

   await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    const template=state.sessions[0];
    state.sessions=Array.from({length:2600},(_,i)=>({
      ...template,id:'decade-browser-'+i,title:'Long-term browser session '+i,
      date:new Date(Date.UTC(2020,0,1+i)).toISOString().slice(0,10),
      notes:i===1300?'Middle of decade':''
    }));
    localStorage.setItem('sl-dev-preview-data-v33',JSON.stringify(state));
   });
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForTimeout(600);
   const decadeUiStart=Date.now();
   await page.locator('[data-tab="progress"]').click();
   const decadeUiMs=Date.now()-decadeUiStart;
   if(decadeUiMs>10000)throw Error('2600-session Training Log exceeded ten-second render budget: '+decadeUiMs+'ms');
   if(await page.locator('.notebook-table tbody tr').count()!==60)throw Error('Decade-scale notebook did not initially bound rows to 60');
   if(!await page.locator('[data-more-notebook]').count())throw Error('Decade-scale notebook pagination missing');
   const decadeUiData=await page.evaluate(()=>{
    const sessions=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')).sessions;
    return {count:sessions.length,unique:new Set(sessions.map(s=>s.id)).size,middle:sessions[1300]?.notes};
   });
   if(decadeUiData.count!==2600||decadeUiData.unique!==2600||decadeUiData.middle!=='Middle of decade')
     throw Error('Decade-scale browser history integrity failed: '+JSON.stringify(decadeUiData));
   const decadeLayout=await page.evaluate(()=>{
     const root=document.documentElement;
     const notebook=document.querySelector('.notebook-table');
     return {viewport:innerWidth,documentWidth:root.scrollWidth,
       notebookRows:notebook?.querySelectorAll('tbody tr').length||0};
   });
   if(decadeLayout.documentWidth>decadeLayout.viewport+2)
     throw Error('Decade-scale Training Log causes horizontal page overflow: '+JSON.stringify(decadeLayout));
   console.log('2600-session Training Log render '+decadeUiMs+'ms at '+viewport.width+'px');

   await page.locator('.workout-history-disclosure>summary').click();
   const pageRows=[60,120,180,240,300];
   for(const expected of pageRows.slice(1)){
    const more=page.locator('[data-more-notebook]');
    if(!await more.count())throw Error('Pagination control disappeared before '+expected+' rows');
    await more.click();
    const rows=await page.locator('.notebook-table tbody tr').count();
    if(rows!==expected)throw Error('2600-session pagination expected '+expected+' rows, got '+rows);
   }
   const afterPaging=await page.evaluate(()=>{
    const sessions=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')).sessions;
    return {count:sessions.length,first:sessions[0].id,last:sessions.at(-1).id,middle:sessions[1300].notes};
   });
   if(afterPaging.count!==2600||afterPaging.first!=='decade-browser-0'||afterPaging.last!=='decade-browser-2599'||afterPaging.middle!=='Middle of decade')
    throw Error('Decade-scale pagination mutated saved history: '+JSON.stringify(afterPaging));
   console.log('2600-session Training Log pagination to 300 rows passed at '+viewport.width+'px');

   const beforeOldEdit=await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return {weights:JSON.stringify(state.nextWeights),equipment:JSON.stringify(state.equipment),
      oldest:JSON.stringify(state.sessions[0]),count:state.sessions.length};
   });
   await openMovementHistoryFromOverview('swing');
   await dialog.locator('[data-history-view]').first().click();
   await page.locator('[data-edit-history]').first().click();
   await page.locator('#history-notes').fill('Decade-scale corrected session');
   await page.locator('#correction-reason').fill('Decade-scale historical correction test');
   await page.locator('#save-correction').click();
   const afterOldEdit=await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return {weights:JSON.stringify(state.nextWeights),equipment:JSON.stringify(state.equipment),
      oldest:JSON.stringify(state.sessions[0]),count:state.sessions.length,
      matches:state.sessions.filter(x=>x.notes==='Decade-scale corrected session').map(x=>({id:x.id,corrections:x.corrections?.length||0}))};
   });
   if(afterOldEdit.count!==beforeOldEdit.count||afterOldEdit.weights!==beforeOldEdit.weights||
      afterOldEdit.equipment!==beforeOldEdit.equipment||afterOldEdit.oldest!==beforeOldEdit.oldest||
      afterOldEdit.matches.length!==1||afterOldEdit.matches[0].corrections<1)
    throw Error('Decade-scale historical correction integrity failed: '+JSON.stringify(afterOldEdit));
   await page.reload({waitUntil:'domcontentloaded'});
   const persistedOldEdit=await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return state.sessions.filter(x=>x.notes==='Decade-scale corrected session').length;
   });
   if(persistedOldEdit!==1)throw Error('Decade-scale historical correction lost after reload');
   console.log('2600-session historical correction survived reload without changing equipment or progression at '+viewport.width+'px');

   const reopenChecks=await page.evaluate(()=>{
    const original=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    const snapshot=JSON.stringify(original);
    const beforeIds=original.sessions.map(s=>s.id);
    const beforeWeights=JSON.stringify(original.nextWeights);
    const beforeEquipment=JSON.stringify(original.equipment);
    for(let i=0;i<8;i++){render();}
    const after=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return {unchanged:JSON.stringify(after)===snapshot,count:after.sessions.length,
      unique:new Set(after.sessions.map(s=>s.id)).size,
      idsUnchanged:JSON.stringify(after.sessions.map(s=>s.id))===JSON.stringify(beforeIds),
      weightsUnchanged:JSON.stringify(after.nextWeights)===beforeWeights,
      equipmentUnchanged:JSON.stringify(after.equipment)===beforeEquipment};
   });
   if(!reopenChecks.unchanged||reopenChecks.count!==2600||reopenChecks.unique!==2600||
      !reopenChecks.idsUnchanged||!reopenChecks.weightsUnchanged||!reopenChecks.equipmentUnchanged)
     throw Error('Repeated render mutated decade-scale training history: '+JSON.stringify(reopenChecks));
   for(let i=0;i<3;i++){
     await page.reload({waitUntil:'domcontentloaded'});
     await page.locator('#app').waitFor();
   }
   const afterReopens=await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return {count:state.sessions.length,unique:new Set(state.sessions.map(s=>s.id)).size,
      corrected:state.sessions.filter(s=>s.notes==='Decade-scale corrected session').length};
   });
   if(afterReopens.count!==2600||afterReopens.unique!==2600||afterReopens.corrected!==1)
    throw Error('Repeated reopen damaged decade-scale history: '+JSON.stringify(afterReopens));
   console.log('2600-session repeated rendering and reopening integrity passed at '+viewport.width+'px');

   const appendResult=await page.evaluate(()=>{
    const previous=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    const before=JSON.stringify(previous.sessions);
    const beforeEquipment=JSON.stringify(previous.equipment);
    const bundle=N.adjusted(previous,{readiness:'normal',minutes:30});
    if(!bundle?.plan?.items?.length)return {error:'No available session plan'};
    const plan=bundle.plan;
    for(const rx of plan.items){if(!rx.bodyweight && (!Number.isFinite(rx.weight)||rx.weight<=0))rx.weight=12;}
    const testDraft={calendarVersion:1,timerVersion:3,notebookVersion:1,
      originalPlan:bundle.original,adjustments:bundle.adjustments,cycleSnapshot:N.cycle(previous),
      id:'d-decade-browser-append',timerMode:'manual',plan,
      started:new Date().toISOString(),date:new Date().toISOString().slice(0,10),
      stage:'warmup',items:N.newItems(plan),notes:'Workout 2601 browser save'};
    const target=testDraft.items[0];
    if(!target)return {error:'No notebook items'};
    for(const set of target.sets||[])set.done=true;
    draft=testDraft;
    if(!saveDraft())return {error:'Draft persistence failed'};
    render();
    return {ready:true,beforeCount:previous.sessions.length,before, beforeEquipment};
   });
   if(!appendResult.ready)throw Error('Could not prepare decade-scale browser workout: '+JSON.stringify(appendResult));
   await page.locator('#save-workout').click();
   const appendSaved=await page.evaluate(()=>{
    const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
    return {count:state.sessions.length,ids:new Set(state.sessions.map(x=>x.id)).size,
      latest:state.sessions.at(-1),first:state.sessions[0]?.id,
      draft:localStorage.getItem('sl-dev-preview-draft-v33')};
   });
   if(appendSaved.count!==2601||appendSaved.ids!==2601||appendSaved.first!=='decade-browser-0'||
     appendSaved.latest?.notes!=='Workout 2601 browser save'||appendSaved.draft!==null)
     throw Error('Decade-scale browser workout save failed: '+JSON.stringify(appendSaved));
   await page.reload({waitUntil:'domcontentloaded'});
   const appendedReload=await page.evaluate(()=>{
     const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
     return {count:state.sessions.length,ids:new Set(state.sessions.map(x=>x.id)).size,
       latest:state.sessions.at(-1)?.notes};
   });
   if(appendedReload.count!==2601||appendedReload.ids!==2601||appendedReload.latest!=='Workout 2601 browser save')
     throw Error('Decade-scale new workout lost or duplicated after reload: '+JSON.stringify(appendedReload));
   console.log('2601st workout saved through browser and survived reload at '+viewport.width+'px');
   // Reload initializes writer ownership asynchronously; exercise quota rollback
   // only after this page has actually acquired its normal writable snapshot.
   await page.waitForFunction(()=>storageReady&&storageWritable);

   const quotaFailure=await page.evaluate(()=>{
    const key='sl-dev-preview-data-v33',draftKey='sl-dev-preview-draft-v33',journalKey='sl-dev-preview-transaction-v33';
    const before=localStorage.getItem(key),beforeDraft=localStorage.getItem(draftKey);
    const originalSet=Storage.prototype.setItem,originalAlert=window.alert;
    const alerts=[];let injected=0,accepted;
    try{
      window.alert=message=>alerts.push(String(message));
      Storage.prototype.setItem=function(k,v){
        if(this===localStorage&&k===key&&injected++===0)
          throw new DOMException('Simulated storage quota exhausted','QuotaExceededError');
        return originalSet.call(this,k,v);
      };
      const changed=JSON.parse(before);
      changed.sessions.at(-1).notes='MUST NOT PERSIST AFTER QUOTA FAILURE';
      accepted=persistTraining(changed,null);
    }finally{
      Storage.prototype.setItem=originalSet;window.alert=originalAlert;
    }
    return {accepted,injected,alerts,unchanged:localStorage.getItem(key)===before,
      draftUnchanged:localStorage.getItem(draftKey)===beforeDraft,
      journalCleared:localStorage.getItem(journalKey)===null};
   });
   if(quotaFailure.accepted!==false||quotaFailure.injected!==1||!quotaFailure.unchanged||
      !quotaFailure.draftUnchanged||!quotaFailure.journalCleared||
      !quotaFailure.alerts.some(x=>x.includes('Previous saved data was preserved')))
      throw Error('Quota-exhaustion transaction rollback failed: '+JSON.stringify(quotaFailure));
   await page.reload({waitUntil:'domcontentloaded'});
   const quotaReload=await page.evaluate(()=>{
     const state=JSON.parse(localStorage.getItem('sl-dev-preview-data-v33'));
     return {count:state.sessions.length,lastNote:state.sessions.at(-1)?.notes};
   });
   if(quotaReload.count!==2601||quotaReload.lastNote!=='Workout 2601 browser save')
      throw Error('Quota failure damaged history after reload: '+JSON.stringify(quotaReload));
   console.log('Quota-exhaustion rollback preserved 2601 workouts and survived reload at '+viewport.width+'px');










   console.log('History correction save/reload passed at '+viewport.width+'px');


   // Cold-network regression: verify a controlled page can reload from the
   // installed service-worker cache and navigate without network access.
   if(viewport.width===390){
    await page.evaluate(()=>navigator.serviceWorker.ready);
    const cacheIdentity=await page.evaluate(async()=>({
     active:(await navigator.serviceWorker.ready).active?.scriptURL,
     caches:await caches.keys()
    }));
    if(!cacheIdentity.caches.includes(expectedCache))
     throw Error('Expected '+expectedCache+' offline cache was not installed: '+JSON.stringify(cacheIdentity));
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>navigator.serviceWorker.controller!==null);
    await page.context().setOffline(true);
    try{
     await page.reload({waitUntil:'domcontentloaded',timeout:15000});
     await page.locator('#app').waitFor({timeout:10000});
     for(const tabName of ['today','progress','learn','settings']){
      await page.locator('[data-tab="'+tabName+'"]').click();
      if(!(await page.locator('#app').innerText()).trim())
       throw Error('Offline reload left '+tabName+' empty');
     }
     console.log('Service-worker offline reload and navigation passed at 390px');
    }finally{
     await page.context().setOffline(false);
    }
   }
   // Destructive reset runs last so it cannot erase fixtures needed by earlier tests.
   await page.locator('[data-tab="settings"]').click();
   await page.locator('#reset').locator('xpath=ancestor::details[1]').evaluate(el=>el.open=true);
   await page.locator('#reset').click();
   await page.locator('#reset-backup-confirmed').check();
   const beforeNativeCancel=await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
   page.once('dialog',dialog=>dialog.dismiss());
   await page.locator('#reset-confirm').click();
   const afterNativeCancel=await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'));
   if(afterNativeCancel!==beforeNativeCancel)
    throw Error('Dismissing final native reset confirmation changed saved training');
   await page.reload({waitUntil:'domcontentloaded'});
   if(await page.evaluate(()=>localStorage.getItem('sl-dev-preview-data-v33'))!==beforeNativeCancel)
    throw Error('Dismissing final confirmation did not preserve training across reload');
   await page.locator('[data-tab="settings"]').click();
   await page.locator('#reset').locator('xpath=ancestor::details[1]').evaluate(el=>el.open=true);
   await page.locator('#reset').click();
   await page.locator('#reset-backup-confirmed').check();
   if(!await page.locator('#reset-confirm-dialog').evaluate(el=>el.open))
    throw Error('Reset dialog failed to reopen for confirmed deletion after cancellation and reload');
   const confirmationText=[];
   page.once('dialog',async dialog=>{confirmationText.push(dialog.message());await dialog.accept();});
   await page.locator('#reset-confirm').click();
   await page.waitForFunction(()=>document.querySelector('[data-tab="today"]')?.classList.contains('active'));
   if(confirmationText.length!==1||!confirmationText[0].includes('permanently erase'))
    throw Error('Destructive reset did not require final native confirmation');
   const cleared=await page.evaluate(()=>({
    state:JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')||'null'),
    draft:localStorage.getItem('sl-dev-preview-draft-v33')
   }));
   if(!cleared.state||cleared.state.sessions?.length!==0||cleared.draft!==null)
    throw Error('Confirmed reset failed to clear training sessions or unfinished workout');
   if(cleared.state.defaultMinutes!==45||Object.keys(cleared.state.weights||{}).length||Object.keys(cleared.state.nextWeights||{}).length)
    throw Error('Confirmed reset retained previous workout duration or weights');
   if(await page.evaluate(()=>localStorage.getItem('sl-preview-interval-timer-v1'))!==null)
    throw Error('Confirmed reset retained standalone interval timer preferences');
   await page.reload({waitUntil:'domcontentloaded'});
   const afterReset=await page.evaluate(()=>JSON.parse(localStorage.getItem('sl-dev-preview-data-v33')||'null'));
   if(!afterReset||afterReset.sessions?.length!==0)
    throw Error('Training history reappeared after reset and reload');
   console.log('Confirmed destructive reset and reload passed at '+viewport.width+'px');
   if(errors.length)throw Error(viewport.width+'px browser exceptions: '+errors.join(' | '));
   console.log('Browser navigation passed at '+viewport.width+'px');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);if(process.env.GITHUB_ACTIONS)console.log('::error::'+String(e.stack||e).replace(/%/g,'%25').replace(/\r/g,'%0D').replace(/\n/g,'%0A'));process.exitCode=1;});
