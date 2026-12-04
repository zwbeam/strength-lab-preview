/* Focused product coach. The legacy engine supplies method-specific progression
 * and historical-data validation; its block/curriculum coordinator is not used. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./complexes.js').facade():root.StrengthEngine);if(typeof module==='object'&&module.exports)module.exports=api;else{root.StrengthCoach=api;root.StrengthEngine.plan=api.plan;}})(typeof globalThis!=='undefined'?globalThis:this,function(E){
'use strict';
const SUPPORT=new Set(['bodyweightSquat','stepBackLunge','pushup','hingePractice']);
const BASE=['squat','press','row','swing','clean','carry','front','cast','circles'];
const PAIRS=['doubleClean','doubleDeadlift','doubleSwing','doublePress','doubleSquat','doubleClubSwingClean','doubleClubPullover','doubleClubTechnicalSwipe'];
const iso=x=>typeof x==='string'?x:new Date(x??Date.now()).toLocaleDateString('sv-SE');
const day=x=>Date.parse(iso(x)+'T12:00:00Z')/86400000;
function active(id){const m=E.MOVES[id];return !!m&&(!m.bodyweight||SUPPORT.has(id));}
function modality(id){const m=E.MOVES[id];return m?.gear==='kb'?(m.pair?'doubleKb':'singleKb'):m?.gear==='club'?(m.clubPair?'doubleClub':'singleClub'):'support';}
function view(s){return{...s,programBlock:'abc',calendarMoves:{},programComposition:{...s.programComposition,enabled:false},trainingDefaults:{...s.trainingDefaults,maxTrainingDays:s.trainingPreferences?.daysPerWeek??3,minGapDays:0},trainingPreferences:{...s.trainingPreferences,focus:'balanced',useBodyweight:false,skillSessions:false,crawlSpace:false,useComplexes:true}};}
function history(s,opts){const through=iso(opts.evidenceThrough??opts.now);return(s.sessions||[]).filter(x=>x.date<=through&&(x.items||[]).some(y=>y.actualSets>0)).sort((a,b)=>a.date.localeCompare(b.date));}
function enabled(s,id){const m=E.MOVES[id];if(m?.custom&&!s.customComplexes?.some(x=>x.id===id&&x.enabled))return false;const p=s.trainingPreferences||{};return active(id)&&!m.bodyweight&&(m.gear==='kb'?p.useKb!==false&&(!m.pair||p.useDoubleKb===true):p.useClub!==false&&(!m.clubPair||p.useDoubleClub===true))&&E.availableWorkingLoads(s,id).length>0;}
function starters(s){return BASE.filter(id=>enabled(s,id)&&E.stateFor(s,id).weight<=0);}
function cost(rx){return E.minutesFor(rx)-(!rx.roundSeconds&&!rx.continuous?(rx.rest||0)/60:0);}
function transition(rx){return(rx?.betweenExercises||(!rx?.roundSeconds&&!rx?.continuous?rx?.rest:0)||0)/60;}
function offerState(s,id){return{...s,trainingDefaults:{...s.trainingDefaults,maxLoadJump:E.MOVES[id].gear==='club'?1:.25}};}
function selectOfferedLoad(s,id,weight,opts){
 const offer=offerState(s,id),options=E.loadOptions(offer,id,opts);if(weight!==options[0])throw Error('Automatic progression must use the smallest eligible owned increment');
 const selected=E.selectLoad(offer,id,weight,opts),known=E.records(s,id),anchor=selected.loadResetAfter[id];
 return{...s,nextWeights:selected.nextWeights,loadResetAfter:selected.loadResetAfter,loadComparisonStarts:{...s.loadComparisonStarts,[id]:{anchor,from:iso(opts.now),priorKeys:known.map(x=>x._key)}}};
}
function nextPrescription(s,id,opts){
 let next=s,action=null;const st=E.stateFor(s,id,opts),review=E.advancementReview(s,id,opts);
 if(review.eligible&&opts.readiness!=='low'&&!['getup','getupDrill','clubIntermediate'].includes(st.policy.profile)){
  if(st.stagePhase==='volume'&&st.policy.density){next=E.chooseCycle(s,id,'density',opts);action={id,type:'density'};}
  else{const loads=E.loadOptions(offerState(s,id),id,opts);if(loads.length){next=selectOfferedLoad(s,id,loads[0],opts);action={id,type:'load',weight:loads[0]};}}
 }
 return{rx:E.prescription(next,id,opts),action};
}
function plan(state,opts={}){
 E.useState?.(state);opts={...opts,now:iso(opts.now)};opts.readiness??=E.readinessFor(state,opts.now);
 let s=view(state);const budget=E.timeBudget(opts.minutes??s.defaultMinutes??45),past=history(s,opts),today=day(opts.now),pref=s.trainingPreferences||{},items=[],actions=[],blocked=[],timeBlocked=[];
 const result=()=>({block:'abc',slot:past.length%3,coachVersion:1,day:{name:'Kettlebell & club training',focus:'Repeatable practice, earned progression and recovery',ids:items.map(x=>x.id)},items,deferred:[],timeBlocked,held:blocked.filter(x=>E.stateFor(s,x.id,opts).hold).map(x=>x.id),unavailable:blocked.filter(x=>/not currently available/.test(x.reason)).map(x=>x.id),prerequisite:blocked.map(x=>x.id),requirements:blocked,scheduled:[],restDay:false,spacingRecommended:false,spacingReason:'',paused:E.trainingPaused(s,opts.now),estimated:Math.ceil(used-1e-8),total:budget.warmup+budget.cooldown+Math.ceil(used-1e-8),cap:budget.main,budget,reentry:items.some(x=>x.mode==='reentry'),extended:false,coach:{actions,modalities:[...new Set(items.filter(x=>!E.MOVES[x.id].bodyweight).map(x=>modality(x.id)))],reason:'One automatic workout. Methods keep independent actual-work histories; warmup and cooldown are protected.'}});
 let used=0;
 if(E.trainingPaused(s,opts.now))return result();
 const dates=[...new Set(past.map(x=>x.date))];
 if(dates.filter(d=>today-day(d)>=0&&today-day(d)<7).length>=E.weeklyTrainingLimit(s)||dates.includes(opts.now))return{...result(),restDay:true};
 if((s.activities||[]).some(a=>a.status==='completed'&&a.date<=opts.now&&(today-day(a.date)<E.activityRecovery(a)||a.date===opts.now&&a.replacesStrength!==false)))return{...result(),restDay:true};
 const seen=id=>past.flatMap(x=>x.items||[]).some(x=>x.id===id&&x.actualSets>0);
 const ids=BASE.filter(id=>enabled(s,id));
 const wantedPairs=PAIRS.filter(id=>enabled(s,id)&&(E.MOVES[id].requires||[]).every(k=>s.skills?.[k]===true));
 const supporting=E.supportingMoves(s,wantedPairs,opts).filter(id=>active(id)&&(!E.MOVES[id].bodyweight||id==='hingePractice'));
 const learner=supporting.find(id=>!ids.includes(id)&&E.prescription(s,id,opts).sets>0);if(learner)ids.push(learner);
 const replaces={doubleClean:'clean',doubleDeadlift:'swing',doubleSwing:'swing',doublePress:'press',doubleSquat:'squat',doubleClubSwingClean:'front',doubleClubPullover:'cast',doubleClubTechnicalSwipe:'cast'};
 for(const id of wantedPairs){
  const base=replaces[id],parents=E.MOVES[id].practicePrereqs||[];
  if((seen(id)||base&&E.stateFor(s,base,opts).phase==='ready')&&parents.every(p=>E.practiceEvidence(s,p,opts).ready)&&E.prescription(s,id,opts).sets>0){
   const at=ids.indexOf(base);if(at>=0)ids.splice(at,1);if(id==='doubleSwing'){const previous=ids.indexOf('doubleDeadlift');if(previous>=0)ids.splice(previous,1);}ids.push(id);
  }
 }
 // Retain one previously developed additional tool skill, not a queue of programs.
 const extra=past.flatMap(x=>x.items||[]).reverse().find(x=>x.actualSets>0&&enabled(s,x.id)&&!E.MOVES[x.id].complex&&!ids.includes(x.id));if(extra)ids.push(extra.id);
 const last=id=>{const x=past.findLast(x=>(x.items||[]).some(y=>y.id===id&&y.actualSets>0));return x?day(x.date):-Infinity;};
 ids.sort((a,b)=>last(a)-last(b)||BASE.indexOf(a)-BASE.indexOf(b));
 const initialComplex=new Map();
 if(pref.useComplexes!==false)for(const [id,m] of Object.entries(E.MOVES))if(m.complex&&enabled(s,id)&&!seen(id)&&E.stateFor(s,id,opts).weight<=0){
  const parents=m.practicePrereqs||m.sequence||[];
  if(!parents.length||!parents.every(p=>E.practiceEvidence(s,p,opts).ready))continue;
  const ceiling=Math.min(...parents.map(p=>E.stateFor(s,p,opts).weight)),loads=E.availableWorkingLoads(s,id).filter(w=>w<=ceiling);
  if(!loads.length)continue;const weight=Math.min(...loads);
  const trial=E.setInitialLoad(s,id,weight);
  if(E.prescription(trial,id,opts).sets>0){s=trial;initialComplex.set(id,{id,type:'initialLoad',weight});}
 }
 if(extra&&E.advancementReview(s,extra.id,opts).eligible){const at=ids.indexOf(extra.id);if(at>=0)ids.splice(at,1);ids.unshift(extra.id);}
 const custom=Object.entries(E.MOVES).filter(([id,m])=>m.custom&&enabled(s,id)&&m.practicePrereqs.every(p=>E.practiceEvidence(s,p,opts).ready)&&E.prescription(s,id,opts).sets>0&&E.stateFor(s,id,opts).weight>0).map(([id])=>({id,ready:true}));
 const options=pref.useComplexes===false?[]:[...custom,...E.complexityOptions(s,opts)].filter(x=>x.ready&&enabled(s,x.id));
 if(options.length&&past.length%3===2){options.sort((a,b)=>last(a.id)-last(b.id));ids.unshift(options[0].id);}
 const breadth=BASE.filter(id=>E.practiceEvidence(s,id,opts).ready).length;
 const beginner=(pref.experience||(!past.length?'beginner':'familiar'))==='beginner'&&breadth<3;
 const limit=beginner?2:budget.total<=30?2:budget.total<=45?3:4;
 for(const id of [...new Set(ids)]){
  if(items.length>=limit)break;
  const m=E.MOVES[id];
  if(items.some(x=>x.id===id||E.MOVES[x.id].sequence?.includes(id)||m.sequence?.includes(x.id)))continue;
  // Repeated demands on consecutive days become reduced, non-advancing work.
  const overlap=past.some(x=>today-day(x.date)<2&&(x.items||[]).some(y=>y.actualSets>0&&E.movementDemands(y.id).some(k=>E.movementDemands(id).includes(k))));
  const current=nextPrescription(s,id,{...opts,readiness:overlap?'low':opts.readiness});const rx=current.rx;
  if(rx.sets<1||!m.bodyweight&&rx.weight<=0){blocked.push({id,reason:rx.weight<=0?'Choose a familiar owned starting load.':rx.reason});continue;}
  const required=cost(rx)+transition(items.at(-1));if(used+required>budget.main+1e-8){timeBlocked.push({id,requiredMainMinutes:cost(rx),minimumTotalMinutes:Math.ceil(cost(rx)+budget.warmup+budget.cooldown),cannotFitAlone:cost(rx)>budget.main});continue;}
  items.push(E.MOVES[id].bodyweight?{...rx,role:'primer'}:rx);used+=required;if(initialComplex.has(id))actions.push(initialComplex.get(id));if(current.action)actions.push(current.action);
 }
 if(items.length&&!items.some(x=>!E.MOVES[x.id].bodyweight)){items.length=0;actions.length=0;used=0;}
 return result();
}
function prepare(s,p,opts={}){
 E.useState?.(s); opts={...opts,now:iso(opts.now)};opts.readiness??=E.readinessFor(s,opts.now);
 let next=s;for(const a of p.coach?.actions||[]){if(!p.items.some(x=>x.id===a.id))throw Error('Progression action must belong to prescribed work');if(a.type==='density')next=E.chooseCycle(next,a.id,'density',opts);else if(a.type==='load')next=selectOfferedLoad(next,a.id,a.weight,opts);else if(a.type==='initialLoad')next=E.setInitialLoad(next,a.id,a.weight);else throw Error('Unknown coach action');const written=p.items.find(x=>x.id===a.id),expected=E.prescription(next,a.id,opts);if(['weight','sets','reps','rest','profile','policyKey'].some(k=>written[k]!==expected[k]))throw Error('Coach action disagrees with the written method');}return next;
}
// A manual lower load is not earned progression. Begin a fresh comparison and
// retain every original prescription/actual; never re-award an old lower cycle.
function recordedLoads(s,sessionId,opts={}){
 E.useState?.(s); const session=s.sessions.find(x=>x.id===sessionId);if(!session)return s;let next=s;
 for(const r of session.items||[]){
  const rx=r.prescription,m=E.MOVES[r.id];if(!rx||!m||m.bodyweight||r.quality!=='clean'||r.pain||r.setupChanged||r.actualSets<rx.sets||rx.sets<1)continue;
  const sets=(r.sets||[]).filter(x=>x.done&&!x.skipped),owned=E.availableWorkingLoads(next,r.id);
  if(sets.length<rx.sets||!sets.every(x=>owned.includes(Number(x.weight))&&Number(x.weight)<=rx.weight&&E.completeRecord({...rx,sets:1,weight:Number(x.weight),sourceParameters:null},[x],r.quality,false).performed))continue;
  const weight=Math.min(...sets.map(x=>Number(x.weight)));if(!(weight<rx.weight))continue;
  if(E.policyFor(r.id,next).profile==='wave'){
   const previous={...next.programming[r.id]};let light,heavy;
   if(r.track==='heavy'){heavy=weight;light=Math.max(0,...owned.filter(x=>x<heavy));}
   else{light=weight;heavy=Math.min(Infinity,...owned.filter(x=>x>light&&x<=previous.heavyWeight));}
   const config=light>0&&Number.isFinite(heavy)?{...previous,lightWeight:light,heavyWeight:heavy}:{profile:'legacy'};
   next={...next,programmingArchive:[...(next.programmingArchive||[]),{id:r.id,date:iso(opts.now),reason:'Manual lower-load work',config:previous}]};next=E.configureMovement(next,r.id,config);
  }
  const known=E.records(next,r.id),anchor=known.at(-1)?._key||'__start__';
  next={...next,weights:{...next.weights,[r.id]:weight},nextWeights:{...next.nextWeights,[r.id]:weight},loadResetAfter:{...next.loadResetAfter,[r.id]:anchor},loadComparisonStarts:{...next.loadComparisonStarts,[r.id]:{anchor,from:iso(opts.now),priorKeys:known.map(x=>x._key)}}};
 }
 return next;
}
// Inventory edits never imply earned progress. Require an explicit familiar
// replacement and retain the old method configuration for recoverability.
// #557 explicitly rejects a universal numerical get-up load rule. The completed
// cycle permits a user review, never inferred confidence or an automatic jump.
function contextualLoadReview(s,id,opts={}){
 E.useState?.(s);opts={...opts,now:iso(opts.now)};opts.readiness??=E.readinessFor(s,opts.now);
 const m=E.MOVES[id];if(!m||!enabled(s,id)||E.trainingPaused(s,opts.now)||opts.readiness==='low')return null;
 const profile=E.policyFor(id,s).profile;if(!['getup','getupDrill','clubIntermediate'].includes(profile)||!E.advancementReview(s,id,opts).eligible)return null;
 const st=E.stateFor(s,id,opts),options=E.availableWorkingLoads(s,id).filter(w=>w>st.weight);
 return options.length?{id,currentWeight:st.weight,options,profile:st.policy.profile,reason:st.policy.profile==='getup'?'A completed time goal cannot establish structural control or confidence for a heavier get-up.':'A completed cycle does not certify technique, transitions or control at another load.'}:null;
}
function chooseContextualLoad(s,id,weight,opts={}){
 if(s.workoutDraft)throw Error('Finish or discard the active workout before changing its working weight');
 if(opts.confirmedControl!==true)throw Error('Confirm familiar controlled practice at the chosen load');
 const review=contextualLoadReview(s,id,opts);if(!review)throw Error('Record a current controlled endpoint and resolve recovery before load review');
 if(!review.options.includes(weight))throw Error('Choose a familiar owned heavier load, or keep the current weight');
 const known=E.records(s,id),anchor=known.at(-1)?._key||'__start__';
 return E.validateBackup({...s,weights:{...s.weights,[id]:weight},nextWeights:{...s.nextWeights,[id]:weight},loadResetAfter:{...s.loadResetAfter,[id]:anchor},loadComparisonStarts:{...s.loadComparisonStarts,[id]:{anchor,from:iso(opts.now),priorKeys:known.map(x=>x._key)}}});
}
function loadReview(s,id,opts={}){
 E.useState?.(s); const m=E.MOVES[id];if(!m||m.bodyweight||!active(id))return null;
 const p=s.trainingPreferences||{};if(m.gear==='kb'?(p.useKb===false||m.pair&&p.useDoubleKb!==true):(p.useClub===false||m.clubPair&&p.useDoubleClub!==true))return null;
 if(m.custom&&!s.customComplexes?.some(x=>x.id===id&&x.enabled))return null;
 if(!BASE.includes(id)&&!m.complex&&!E.records(s,id).some(x=>x.actualSets>0)&&!(PAIRS.includes(id)&&E.prerequisites(s,id,opts).length===0))return null;
 const st=E.stateFor(s,id,opts),owned=E.availableWorkingLoads(s,id),policy=st.policy;
 const missing=policy.profile==='wave'?[policy.config.lightWeight,policy.config.heavyWeight].filter(w=>!owned.includes(w)):st.weight>0&&!owned.includes(st.weight)?[st.weight]:[];
 return missing.length?{id,currentWeight:st.weight,missing:[...new Set(missing)],options:owned,held:!!st.hold,profile:policy.profile}:null;
}
function replaceLoad(s,id,weight,opts={}){
 if(s.workoutDraft)throw Error('Finish or discard the active workout before changing its working weight');
 const review=loadReview(s,id,opts);if(!review)throw Error('The working load is still available');
 if(review.held)throw Error('Resolve the pain review before changing a working load');
 if(!review.options.includes(weight))throw Error('Choose a familiar owned replacement load');
 let next=s;
 if(review.profile==='wave'){
  // Do not invent a new heavy/light pair or infer a new maximum from ownership.
  const previous={...s.programming[id]};next={...s,programmingArchive:[...(s.programmingArchive||[]),{id,date:iso(opts.now),reason:'Unavailable heavy/light inventory',config:previous}]};
  next=E.configureMovement(next,id,{profile:'legacy'});
 }
 const known=E.records(s,id),anchor=known.at(-1)?._key||'__start__';
 next={...next,weights:{...next.weights,[id]:weight},nextWeights:{...next.nextWeights,[id]:weight},loadResetAfter:{...next.loadResetAfter,[id]:anchor},loadComparisonStarts:{...next.loadComparisonStarts,[id]:{anchor,from:iso(opts.now),priorKeys:known.map(x=>x._key)}}};
 return E.validateBackup(next);
}
function configure(s,c){
 E.useState?.(s); const unique=xs=>[...new Set(xs)].sort((a,b)=>a-b),valid=xs=>Array.isArray(xs)&&xs.every(x=>Number.isFinite(x)&&x>0&&x<=100);
 for(const key of ['kb','pairs','club','clubPairs'])if(!valid(c[key]))throw Error('Enter positive owned loads up to 100 in the stated units');
 if(c.pairs.some(x=>!c.kb.includes(x))||c.clubPairs.some(x=>!c.club.includes(x)))throw Error('Matched pair weights must also be owned single-tool loads');
 if(!['beginner','familiar','experienced'].includes(c.experience)||!Number.isInteger(c.daysPerWeek)||c.daysPerWeek<1||c.daysPerWeek>7)throw Error('Choose experience and 1–7 training days');
 E.timeBudget(c.minutes);
 let next={...s,equipment:{...s.equipment,kb:unique(c.kb),pairs:unique(c.pairs),club:unique(c.club),clubPairs:unique(c.clubPairs),maxKbKg:Math.max(1,...c.kb),maxClubLb:Math.max(1,...c.club)},defaultMinutes:c.minutes,trainingPreferences:{...s.trainingPreferences,experience:c.experience,daysPerWeek:c.daysPerWeek,useKb:c.useKb,useClub:c.useClub,useDoubleKb:c.useDoubleKb,useDoubleClub:c.useDoubleClub,focus:'balanced',skillSessions:false,useBodyweight:false}};
 for(const [id,m] of Object.entries(E.MOVES))if(active(id)&&!m.bodyweight&&!m.complex&&!E.records(next,id).some(x=>x.actualSets>0)&&E.stateFor(next,id).weight<=0){
  const load=m.gear==='kb'?c.startKb:c.startClub;
  if(load>0&&E.availableWorkingLoads(next,id).includes(load))next=E.setInitialLoad(next,id,load);
 }
 for(const [key,value] of Object.entries(c.confirmations||{}))if(Object.hasOwn(E.SKILLS,key)&&typeof value==='boolean')next={...next,skills:{...next.skills,[key]:value}};
 return E.validateBackup(next);
}
function calendar(C){return{...C,project:(s,...args)=>C.project(view(s),...args),week:(s,...args)=>C.week(view(s),...args),key:(s,...args)=>C.key(view(s),...args)};}
function notebook(N){return{...N,cycle:(s,...args)=>N.cycle(view(s),...args)};}
return{active,modality,view,plan,prepare,recordedLoads,contextualLoadReview,chooseContextualLoad,loadReview,replaceLoad,configure,starters,calendar,notebook};
});
