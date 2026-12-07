'use strict';
// Educational relationships, not automatic training gates. Every directed edge
// carries an exact transcript anchor; family grouping is editorial navigation.
const node=(id,label,x,y,families,sourceIds,description,engineIds=[])=>({id,label,x,y,families,sourceIds,description,engineIds});
const edge=(from,to,kind,sourceId,quote)=>({from,to,kind,sourceId,quote});
const maps=[{id:'single-kb',group:'single',title:'Single kettlebell',mode:'singleKb',height:980,nodes:[
 node('deadlift','Deadlift & safe setup',20,20,['deadlift'],[255,704],'Learn the hinge, pickup and put-down before swinging.',['deadlift']),
 node('swing','Swing',250,20,['swing'],[299,257,631],'A fundamental ballistic hip hinge; hand changes and single-arm versions are branches of the same family.',['swing','singleArmSwing']),
 node('clean','Clean & rack',480,20,['clean'],[290,270,637],'Learn a controlled catch and rack. Clean variations are not interchangeable progression credit.',['clean']),
 node('press','Press',710,20,['press'],[292,637,631],'Build controlled overhead pressing; push press, jerk and positional presses are distinct variations.',['press']),
 node('squat','Squat',20,180,['squat'],[415,305,631],'Goblet, rack and deck-squat lessons are variants, not a requirement to complete every version.',['squat','singleRackSquat']),
 node('lunge','Lunge & changing support',250,180,['lunge'],[647,306,420],'The manual introduces step-back lunges after squats, then uses the half-kneeling position in get-up drills.'),
 node('getup','Turkish get-up & breakdowns',480,180,['getup'],[604,124,318,423,658],'Learn the parts from the ground up and standing down. Added presses and hip drops are later combinations.',['getup']),
 node('snatch','Snatch',480,500,['snatch'],[0,141,413,410,411],'Develop the swing/clean/press foundations and hand control. Half-snatch drills break up the transition.',['snatch']),
 node('support','Rows & carries',20,340,['row','carry'],[424,407,472],'Supporting movements. They are not additional members of the six fundamental families.',['row','carry']),
 node('rotation','Rotational cleans & circles',250,340,['rotation'],[534,444,625],'A later branch: learn inside/outside patterns before combining or alternating them. Keep fundamentals in training.'),
 node('cleanpress','Clean → press',480,340,['combination'],[295,359,483],'Combine two familiar basics: clean to rack, then press. Treat the complete sequence as its own practice.',['complexCleanPress']),
 node('monster','Clean / squat / press combinations',710,340,['combination'],[483,227],'Clean–squat–press and clean–press–squat place different demands on you. Establish the component movements first; adding complexity does not automatically increase density.',['complexCleanSquatPress']),
 node('halfdown','Half snatch down',20,500,['snatch'],[262,0],'Use the familiar clean and press to reach overhead, then practice the snatch descent.'),
 node('halfup','Half snatch up',250,500,['snatch'],[478,0],'Practice the direct snatch ascent, then lower through the familiar press and rack positions.'),
 node('deadrow','Deadlift + row',20,820,[],[472],'A documented work-capacity combination. This specific combination is a reference lesson, not a new automatic program.'),
 node('snatchpress','Snatch press',710,500,[],[412,181,227],'A documented higher-complexity alternative once the snatch is familiar; not a beginner substitute for clean and press.'),
 node('rackcomplex','Snatch → rack lunge → stand → press',710,660,[],[586],'The step-back is performed with the bell in rack before standing and pressing. Learn the individual movements first.'),
 node('kneelcomplex','Half-kneeling clean/press + hip drop',250,660,[],[318],'A documented get-up-related complex. Standing clean/press, half-kneeling clean/press and hip-drop practice come first.'),
 node('getupcomplex','Get-up with additional presses',480,660,[],[124],'A reverse get-up with added presses develops control at intermediate positions and increases time under load.'),
 node('overheadcomplex','Snatch press + overhead step-back',710,820,[],[587],'A harder variation of the rack-position step-back complex. A changed base of support creates a different control demand.'),
 node('more','Warmups, transitions & other variants',20,660,['preparation','other'],[320,256,378,718],'Browse additional indexed lessons. Inclusion here does not make a movement part of the active coach.')
 ],edges:[
 edge('deadlift','swing','learn',647,'we start with deadlifts we go to swings'),edge('swing','clean','learn',647,'then we learn cleans and rack position'),edge('clean','press','learn',647,'then we add some basic pressing'),edge('press','squat','learn',647,'then we go to our squats'),edge('squat','lunge','learn',647,'step back lunges are taught after squats'),edge('lunge','getup','learn',647,'this drill is going to lead into a series of Turkish'),
 edge('cleanpress','halfdown','learn',0,'after the clean and press then we\'re going to go to the snatch down'),edge('halfdown','halfup','learn',0,'now snatch up one smooth movement up'),edge('halfup','snatch','learn',0,'after that get to the snatch one smooth movement up'),edge('clean','cleanpress','combine',483,'a combination lift is a clean and a press'),edge('press','cleanpress','combine',483,'a combination lift is a clean and a press'),edge('cleanpress','monster','combine',483,'you take a clean and you put a squat in the middle and then you do a press'),edge('squat','monster','combine',483,'you take a clean and you put a squat in the middle and then you do a press'),edge('clean','rotation','learn',534,'practice this in pieces first'),edge('rotation','monster','variation',483,'inside clean outside clean alternating pendulums'),edge('deadlift','deadrow','combine',472,'a kettlebell deadlift combined with a kettlebell row'),edge('support','deadrow','combine',472,'a kettlebell deadlift combined with a kettlebell row'),edge('snatch','snatchpress','combine',586,'the opening of this movement is going to be our snatch press'),edge('snatchpress','rackcomplex','learn',586,'this is one step beyond the snatch press'),edge('rackcomplex','overheadcomplex','learn',587,'version 2 of a snatch press step back'),edge('getup','getupcomplex','combine',124,'we are going to add another cleaning press'),edge('cleanpress','kneelcomplex','combine',318,'practice all the individual pieces of it first'),edge('lunge','kneelcomplex','combine',318,'practice all the individual pieces of it first')
 ]},
 {id:'one-club',group:'single',title:'One club: two-hand and single-arm paths',mode:'singleClub',height:600,nodes:[
 node('families','Two-hand club: seven families',20,20,['all'],[3,606],'Squat, side swing, clean/press, lunge, mill, swipe and get-up. Levels add complexity; restart simply with a new load.'),
 node('shield2','Two-hand shield / gamma cast',250,20,['cast'],[630,208,214],'Two hands on one club. The shield-cast teaching route can build toward single-arm casting.',['cast']),
 node('positions','Squat, lunge & get-up variations',480,20,['squat','lunge','getup'],[3,659,702],'These are branches within the seven-family approach, not seven separate programs you must administer.'),
 node('combinations','Pullover / squat / press combinations',710,20,['combination'],[3,197,675],'Documented club combinations change leverage, support and order. They are not a generic kettlebell density method.'),
 node('basics','Single arm: inside / outside / shield',20,220,['circle','cast'],[578,581,596],'Three fundamental single-arm movements. Continuous work within one movement still allows breaks between exercises.',['clubInside','clubOutside','clubShield']),
 node('intermediate','Pendulums & rotating pullovers',250,220,['pendulum','pullover'],[578,500,624],'The overview places inside/outside pendulums and rotating pullovers between basics and advanced casts.',['clubInsidePendulum','clubOutsidePendulum','clubFrontPullover']),
 node('advanced','Mill / reverse mill / swipe',480,220,['mill','swipe'],[578,55,32,221],'Develop the intermediate patterns first. These are separate technical movements, not automatically earned by elapsed time.',['mill','reverseMill','swipe']),
 node('linked','Alternating mills & linked patterns',710,220,['combination'],[50,641,79],'Additional combinations join familiar patterns and direction changes; a reference lesson is not an automatic prescription.'),
 node('footwork','Stances, pivots & positional drills',250,420,['footwork','other'],[585,621,272],'Later variations change support and direction. Some require more space; they remain reference material.'),
 node('shieldTransfer','Shield transfer · single arm',480,420,['cast'],[630,639],'The shield-specific route removes the support hand. This is not a universal order imposed on every club exercise.',['clubShield']),
 node('side','Side swings & clean/press',20,420,['swing','clean','press'],[6,232,236],'Two-hand and single-arm versions have different handling and programming.',['front'])
 ],edges:[edge('families','positions','variation',3,'seven families of movements'),edge('families','combinations','combine',3,'pull over squats or pull over squat presses or pull over press squats'),edge('shield2','shieldTransfer','learn',630,'Two hands, which builds to single hand, which builds to the mill pattern'),edge('shieldTransfer','advanced','learn',630,'single hand, which builds to the mill pattern'),edge('basics','intermediate','learn',578,'those lead us through a series of progressions'),edge('intermediate','advanced','learn',578,'then those lead us to the mill reverse mill and the swipe'),edge('advanced','linked','variation',578,'or all the intermediate steps in the middle'),edge('basics','footwork','variation',578,'there can be intermediate steps in here')]
 },
 {id:'double-kb',group:'paired',title:'Double kettlebell',mode:'doubleKb',height:600,nodes:[
 node('foundation','Single-bell foundations',20,20,[],[335,623],'The general teaching route develops the single-bell basics before doubles; experienced athletes may have a different starting point.',['swing','clean','press','squat','getup','snatch']),
 node('setup','Matched pair & hinge setup',250,20,['deadlift','swing'],[589,494,142],'Two bells introduce independent load control and a different rack setup. Use equipment you actually own.',['doubleDeadlift']),
 node('clean','Double clean & rack',480,20,['clean'],[365,261],'Develop a repeatable paired catch and put-down.',['doubleClean']),
 node('press','Double press / clean & press',710,20,['press'],[152,162,368,366,120],'A paired overhead movement with its own method and actual-work history.',['doublePress']),
 node('squat','Double front squat',250,220,['squat','lunge'],[612,186,366,120],'A paired rack squat; related lunges and hunter-squat lessons are variations.',['doubleSquat']),
 node('csp','Clean → squat → press',480,220,[],[335],'Combine a controlled double clean, squat and press. Build the separate skills first, then accumulate quality work at a familiar matched weight.',['complexDoubleCleanSquatPress']),
 node('cps','Clean → press → squat',710,220,[],[623],'Changing the order changes breathing, demand and coordination. This exact variation is reference-only.'),
 node('manmaker','Double clean + push-up',480,420,[],[172],'A documented man-maker variation. Referenced here rather than silently added to the coach.'),
 node('variants','Alternating / rotational / other doubles',20,420,['rotation','row','other','combination'],[347,183,475,338],'Additional paired lessons, not mandatory prerequisites to every complex.')
 ],edges:[edge('foundation','setup','learn',623,'or we go to double kettle bell training'),edge('setup','clean','variation',335,'It is a clean. It is a squat. It is a press.'),edge('clean','press','combine',335,'We did our clean'),edge('clean','csp','combine',335,'Clean. Squat. Press'),edge('press','csp','combine',335,'Clean. Squat. Press'),edge('squat','csp','combine',335,'Clean. Squat. Press'),edge('csp','cps','variation',623,'changing the order which changes the breathing'),edge('clean','manmaker','combine',172,'This is a double clean to a push-up')]
 },
 {id:'double-club',group:'paired',title:'Double club',mode:'doubleClub',height:600,nodes:[
 node('foundation','Single-club control',20,20,[],[205,206,639],'Build control of single-club circles and casts before handling two independent levers.',['clubInside','clubOutside','clubShield','cast']),
 node('clean','Double swing clean → order',250,20,['clean','swing'],[206],'The bottom portion of the swipe. A few back-burner sets give you supporting practice in coordinated control.',['doubleClubSwingClean']),
 node('pullover','Double pullover',250,220,['pullover'],[205],'The top portion of the swipe. Establish circles and casts first, then keep the trunk controlled through the pullover.',['doubleClubPullover']),
 node('technical','Technical swipe · four count',480,120,['swipe'],[207],'Join the swing clean and pullover with clear stops at the intermediate positions.',['doubleClubTechnicalSwipe']),
 node('performance','Performance swipe · two count',710,120,[],[207],'A faster version after technical control. This is reference-only; do not infer readiness from seeing it here.'),
 node('circles','Alternating / symmetric circles',20,420,['circle'],[147,149,151],'Paired circle lessons form an additional branch, not proof that every paired movement has the same progression.'),
 node('shield','Anchored alternating shield cast',480,420,['cast'],[148,639],'One arm holds while the other moves. Build familiar two-hand and single-arm shield control before adding the held club.'),
 node('squat','Chair-pose squat & other doubles',710,420,['squat','other'],[150,154,155],'Further paired variations are cataloged as reference lessons, not automatic coach selections.')
 ],edges:[edge('foundation','pullover','learn',205,'you definitely should have done inside circles outside circles single hand and two hand'),edge('clean','technical','combine',207,'the bottom part which is our swing clean to order'),edge('pullover','technical','combine',207,'when we put it all together'),edge('technical','performance','learn',207,'we practice the technical swipe'),edge('foundation','shield','learn',639,'The most advanced version of this exercise is one club in each hand')]
 }];
const combinations={'single-kb':['cleanpress','monster','deadrow','snatchpress','rackcomplex','kneelcomplex','getupcomplex','overheadcomplex'],'one-club':['combinations','linked'],'double-kb':['csp','cps','manmaker'],'double-club':['technical','performance']};
for(const m of maps)for(const n of m.nodes)n.kind=combinations[m.id].includes(n.id)?'combination':'family';
// Levels describe teaching roles, not a new calendar or qualification gate.
const levels={
 'single-kb':{deadlift:'Foundational preparation',swing:'Foundational family',clean:'Foundational family',press:'Foundational family',squat:'Foundational family',getup:'Foundational family',snatch:'Foundational family · developed later',lunge:'Intermediate movement',support:'Supporting movement',rotation:'Advanced variation',cleanpress:'Foundational combination',monster:'Advanced combination',deadrow:'Supporting combination',halfdown:'Skill-building drill',halfup:'Skill-building drill',snatchpress:'Intermediate combination',rackcomplex:'Developing complexity',kneelcomplex:'Advanced combination',getupcomplex:'Advanced combination',overheadcomplex:'Advanced combination',more:'Preparation & transitions'},
 'one-club':{families:'Foundational framework',shield2:'Foundational movement',positions:'Developing complexity',combinations:'Intermediate combinations',basics:'Foundational movements',intermediate:'Intermediate movements',advanced:'Advanced movements',linked:'Advanced combinations',footwork:'Advanced variations',shieldTransfer:'Developing single-arm control',side:'Foundational movements'},
 'double-kb':{foundation:'Foundational preparation',setup:'Foundations for doubles',clean:'Foundations for doubles',press:'Foundations for doubles',squat:'Foundations for doubles',csp:'Advanced combination',cps:'Advanced combination',manmaker:'Advanced combination',variants:'Intermediate / advanced variations'},
 'double-club':{foundation:'Foundational preparation',clean:'Foundations for doubles',pullover:'Advanced paired preparation',technical:'Advanced combination · technical',performance:'Advanced combination · flowing',circles:'Developing paired control',shield:'Advanced movement',squat:'Paired variation'}
};
const directVideos={
 'single-kb':{deadlift:[255,704],swing:[299,257],clean:[290,270,358],press:[292],squat:[415,305],lunge:[306,647],getup:[604],snatch:[141,413],support:[424,407],rotation:[108,636,534],cleanpress:[295,359],monster:[483,227],deadrow:[472],halfdown:[262],halfup:[478],snatchpress:[412,181],rackcomplex:[586],kneelcomplex:[318],getupcomplex:[124],overheadcomplex:[587],more:[320,256,378]},
 'one-club':{families:[3,606],shield2:[214,630],positions:[202,659,702],combinations:[197,675],basics:[215,216,217],intermediate:[260,265,500],advanced:[55,32,221],linked:[50,641,79],footwork:[585,621,272],shieldTransfer:[217,630],side:[6,232,236]},
 'double-kb':{foundation:[335,623],setup:[589,494,142],clean:[365,261],press:[152,162,368],squat:[612,186],csp:[335],cps:[623],manmaker:[172],variants:[347,183,475]},
 'double-club':{foundation:[205,206],clean:[206],pullover:[205],technical:[207],performance:[207],circles:[147,149,151],shield:[148,639],squat:[150]}
};
for(const m of maps)for(const n of m.nodes){n.level=levels[m.id][n.id];n.videoIds=directVideos[m.id][n.id];}
const improvements={deadlift:'Foundational preparation: learn a controlled hinge, pickup and put-down before swinging.',squat:'A fundamental squat pattern develops controlled lowering and standing. Goblet and rack versions change the setup; later variations add complexity.',getup:'A fundamental skill: get from the floor to standing under load. Learn the component positions before adding presses or other complexity.',snatch:'One of the six fundamental families, developed after hinge, catch and overhead control. Half-snatch drills connect those foundations to a continuous snatch.',clean:'A controlled catch and rack connect hip drive to the upper body and prepare clean/press combinations.',more:'Easy preparation and hand-transition drills develop comfortable ranges and controlled handling.'};for(const n of maps[0].nodes)if(improvements[n.id])n.description=improvements[n.id];
const rows=maps[0].nodes.find(n=>n.id==='support');rows.label='Rows';rows.engineIds=['row'];rows.description='Supporting pulling work builds controlled rowing and resistance to rotation. It supports training without becoming a seventh fundamental family.';
const teaching={id:'teachings',group:'teaching',title:'How Wildman training fits together',mode:'teaching',height:850,nodes:[
 node('tetris','Tetris of Training',20,20,[],[404,606,548],'Arrange a few complementary training priorities around your time and recovery. The four-session illustration is one possible layout; adapt the arrangement to your recovery and available time.'),
 node('heavy-light','Heavy / light',250,20,[],[403,228,227],'Vary demand: for the same movement, the lighter exposure has more total work and the heavier exposure has less. With one weight, learned complexity can change demand.'),
 node('recovery','Recovery & continuity',480,20,[],[404,561],'Recovery allows adaptation and keeps training repeatable. Reduced or missed work is not a reason to invent completed work or rush to catch up.'),
 node('mobility','Mobility',710,20,[],[599,322],'Use simple comfortable movement through the large joints and maintain spinal articulation. The app’s twenty-minute routine adapts these principles.'),
 node('fundamentals','Fundamentals & technique',20,220,[],[631,288],'Build repeatable control in the basic movement families. Strength, breathing and coordinated movement develop together; more complexity is not automatically better.'),
 node('volume','Volume cycles',250,220,[],[666,411,578],'Accumulate more repeatable work at the same load and set structure. Each movement keeps its own method; a cycle is not a random collection of workouts.'),
 node('density','Density cycles',480,220,[],[410],'Density means a similar amount of work in less time. The reviewed snatch method changes repetitions per round and the number of rounds; other movements do not inherit that math.'),
 node('complexity','Complexity & complexes',710,220,[],[483,227,578],'Combine already familiar components or change the base of support to develop coordinated control. A complex changes the movement; it is not automatically a density cycle.'),
 node('warmup','Warmup',20,420,[],[550,670],'Prepare the actual movement patterns with easy joint movement and appropriate familiar light practice. Preparation stays part of the workout.'),
 node('load','Load progression',250,420,[],[228,666],'When the appropriate work is earned, an owned heavier load creates a new training demand. Rebuild according to the movement and method instead of carrying forward unearned progress.'),
 node('cooldown','Cooldown',480,420,[],[130,136],'Use comfortable relaxed positions for spinal extension, flexion, rotation and hips. Match the two sides and shorten holds or rest as needed.'),
 node('equipment','Equipment & real-life constraints',710,420,[],[227,228],'Available weights, space, time and learned movements shape the program. Different implements and handling styles need different methods.'),
 node('tut','Time under tension',20,620,[],[423,658],'Develop the ability to control a load for longer using the movement’s appropriate method. Time under load is different from ordinary repetition counting or an idle timer.'),
 node('club-methods','Club programming methods',250,620,[],[3,578,581],'Two-hand club training uses its own time-under-tension and complexity approach. Single-arm work uses continuous volume within a movement, with breaks between different movements.'),
 node('breathing','Structure & breathing',480,620,[],[579],'Coordinate structure, breathing and movement. Wildman describes different breathing techniques for different loads and purposes; one pattern is not universal.'),
 node('backburner','Supporting / back-burner work',710,620,[],[549],'Secondary practice supports the primary training goal when useful. It can develop movement control without becoming another full program to administer.')
 ],edges:[
 edge('tetris','heavy-light','variation',606,'a heavy day and a light day'),
 edge('tetris','recovery','variation',404,'recovery is very important'),
 edge('recovery','mobility','variation',606,'on our off days we would do joint mobility'),
 edge('fundamentals','volume','learn',288,'three to five reps and add volume'),
 edge('volume','density','choice',410,'after we finish our volume cycle we can have three options'),
 edge('volume','complexity','choice',410,'after we finish our volume cycle we can have three options'),
 edge('volume','load','choice',410,'after we finish our volume cycle we can have three options'),
 edge('warmup','fundamentals','variation',670,'prime the patterns used in the workout'),
 edge('cooldown','recovery','variation',404,'cool down is almost always left out'),
 edge('equipment','heavy-light','variation',227,'change the complexity'),
 edge('tetris','backburner','variation',549,'back-burner training is an ancillary idea to the primary focus'),
 edge('club-methods','tut','variation',3,'time under tension is the key here'),
 edge('breathing','fundamentals','variation',579,'specific breathing techniques depending on what you want to accomplish')
 ]};
const programmingLessons=require('./learn-programming-lessons.cjs'),language=require('../training-language');
for(const [id,lesson] of Object.entries(programmingLessons)){
 let n=teaching.nodes.find(n=>n.id===id);
 if(!n){const i=teaching.nodes.length;n=node(id,lesson.title,20+(i%4)*230,20+Math.floor(i/4)*200,[],lesson.sourceIds,lesson.sections[0].paragraphs[0]);teaching.nodes.push(n);}
 n.label=lesson.title;n.sourceIds=lesson.sourceIds;n.sections=lesson.sections;
}
teaching.nodes.find(n=>n.id==='volume').label=language.methods.volume;
teaching.nodes.find(n=>n.id==='density').label=language.methods.density;
teaching.height=50+Math.ceil(teaching.nodes.length/4)*200;
// Plain related-idea links; these are not new qualification gates or workout orders.
teaching.edges.push(
 edge('recording','reading-log','variation',666,'we write down the number of sets'),
 edge('goals','cycles','variation',564,'specific measurable attainable realistic'),
 edge('cycles','volume','variation',411,'we would train again and we would add sets'),
 edge('abc','tetris','variation',33,'they should probably complement each other'),
 edge('ladders','mastery','variation',518,'they get easier as they go'),
 edge('capacity','lifelong','variation',688,'strength endurance'),
 edge('movement-choices','complexity','variation',528,'building stronger standing structure'),
 edge('styles','fundamentals','variation',446,'soft style focuses less on pure power output')
);

for(const n of teaching.nodes){n.kind='teaching';n.level='Programming principle';n.videoIds=n.sourceIds.slice();}

// Written drill variants belong inside their movement-family box, not a second library.
const supplementalInstructions={
 'single-kb:swing':['handToHandSwing'], 'single-kb:getup':['getupFloor','getupElbow','getupHand','getupHipPass'], 'single-kb:support':['carry'],
 'one-club:shield2':['circles'], 'one-club:basics':['clubInsideIntro'], 'one-club:intermediate':['clubOutsidePullover','clubInsidePullover'],
 'double-kb:setup':['doubleSwing'], 'double-club:circles':['doubleClubInside','doubleClubOutside']
};
const outlines=require('../movement-instruction').entries;
for(const map of maps)for(const n of map.nodes){n.supplementalIds=supplementalInstructions[map.id+':'+n.id]||[];n.instructionIds=[...new Set([...n.engineIds,...n.supplementalIds])];n.videoIds=[...new Set([...n.videoIds,...n.supplementalIds.flatMap(id=>outlines[id]?.videoSourceIds||[])])];}
maps.find(m=>m.id==='single-kb').nodes.find(n=>n.id==='support').label='Rows & carries';
const webLessons=require('./learn-web-lessons.cjs');
for(const map of maps)for(const n of map.nodes){
 n.instructionIds=n.instructionIds.filter(id=>!['carry','front'].includes(id));
 n.supplementalIds=n.supplementalIds.filter(id=>!['carry','front'].includes(id));
 n.engineIds=n.engineIds.filter(id=>!['carry','front'].includes(id));
 n.description={"single-kb:deadrow": "Combine a controlled deadlift with a row at the bottom hinge position.", "single-kb:snatchpress": "Build on a familiar snatch by adding a full press to slow the sequence and develop the overhead position.", "one-club:positions": "Change the base of support while keeping the club controlled in order.", "one-club:combinations": "Combine familiar club movements to change leverage, time under tension and support.", "one-club:advanced": "Develop circles, casts and pullovers first, then connect them into controlled throwing patterns.", "one-club:linked": "Connect familiar mills and pendulums by practicing deliberate direction changes.", "one-club:footwork": "Change stance and direction after establishing planted-foot control. Use a lighter familiar club and clear space.", "one-club:shieldTransfer": "Build from a controlled two-hand shield cast before removing the support hand.", "double-kb:cps": "Clean, press, then squat: changing the order changes the coordination and breathing demands.", "double-kb:manmaker": "Pair a double clean with a controlled push-up for a compact strength-endurance sequence.", "double-kb:variants": "Change the timing or order of familiar paired movements while preserving each controlled endpoint.", "double-club:performance": "Connect the technical swipe into a flowing two-count pattern while preserving the same positions.", "double-club:circles": "Develop each circle independently, then coordinate moving one club while controlling the other.", "double-club:squat": "A close-stance squat that challenges the trunk and arms to hold two clubs steady in order."}[map.id+':'+n.id]||n.description;
 n.lessons=webLessons[map.id+':'+n.id]||[];
 n.videoIds=[...new Set([...n.videoIds,...n.lessons.flatMap(x=>x.sourceIds)])];
 if(map.id==='single-kb'&&n.id==='support'){n.label='Rows';n.description='Supporting pulling work. Establish the swing and clean foundations first, then add controlled rows as accessory practice.';}
}
for(const [mapId,nodeId,refs] of [['single-kb','swing',[404]],['single-kb','cleanpress',[515,518]],['double-kb','press',[120]],['double-kb','squat',[120]],['single-kb','snatch',[666]],['single-kb','getup',[423]]]){const n=maps.find(m=>m.id===mapId).nodes.find(n=>n.id===nodeId);for(const key of ['sourceIds','videoIds'])n[key]=[...new Set([...n[key],...refs])];}
module.exports={maps,teaching};
