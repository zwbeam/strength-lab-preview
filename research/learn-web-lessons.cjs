/* Practical, source-bounded web lessons. Anchors are checked against archived text.
   These educational outlines do not certify a user's technique or activate training. */
const lesson=(title,id,quote,setup,steps,checks,breathing=[])=>({title,sourceIds:[id],anchors:[{sourceId:id,quote}],setup:[setup],steps,checks:[checks],breathing});
module.exports={
'single-kb:lunge':[lesson('Rack step-back lunge · opposite leg',306,'drive up through the lead leg heel','Establish a comfortable squat and stable rack first. Point feet generally forward; keep elbow, wrist and little finger aligned, with thumb near collarbone.',[
'Step the free-side leg back and place the knee gently on the floor. Use cushioning if needed; keep the lead heel grounded.',
'Keep the spine upright. Drive through the lead heel to stand, then straighten the legs and engage the glutes.',
'Park the bell under control and repeat on the other side.'
],'Stand without pitching forward or lifting the lead heel. Build this supported lunge before adding overhead load.')],
'single-kb:rotation':[
lesson('Inside circle',108,'push swing pull catch','Establish side-to-side swinging and rotational cleans first. Use a lighter familiar bell, feet generally forward, a flat wrist and clear space around the knees.',[
'From rack, initiate rotation with the same-side leg toward the center line.',
'Push to a straight arm, swing across, pull and catch in rack. Return to center and stand tall.',
'Keep the feet planted; rotate through the ankles, knees, hips and spine. Practice both hands.'
],'Keep the bell clear of the knees and catch with an aligned wrist; reduce complexity if the catch hurts.'),
lesson('Outside circle',636,'push swing pull catch','Use the same controlled rack and planted-foot setup after learning the simpler side-to-side and clean patterns.',[
'Initiate from the opposite leg and rotate away from the center line.',
'Push to elbow lockout, swing across the bottom, pull elbow toward hip and catch. Return to center and stand tall.'
],'Use leg drive and a smooth catch; do not swing the bell into the knee.'),
lesson('Alternating inside/outside circles',534,'push swing pull catch','Learn each direction separately before linking them with a lighter familiar bell.',[
'Perform an inside circle, catch and return to center.',
'Perform an outside circle, catch and return to center. Alternate the two directions without losing the rack.'
],'Inside begins with the same-side leg; outside begins with the opposite leg. Preserve control in both directions.')],
'single-kb:halfdown':[lesson('Half snatch down',262,'clean press snatch down skip the middle','Establish a comfortable clean and press first. Stand 12–18 inches behind the bell with feet generally forward, thumb turned back and hand in the handle corner.',[
'Clean to a flat-wrist rack and press to a stable overhead position.',
'Turn the little finger forward and guide the bell around the hand on the descent, skipping the rack.',
'Hinge to absorb the descent through the hips, keeping the forearm high against the inside of the thigh. Clean and press for the next repetition.'
],'Keep the bell close to the body. Do not flip it over the hand, let the arm fall below the knees, or rush the set-down.')],
'single-kb:halfup':[lesson('Half snatch up',478,'snatch up clean and press down','Learn the clean and press and half-snatch down first. Use the same familiar swing setup with feet generally forward and the hand in the handle corner.',[
'Hike the bell back and drive from the hips directly to the overhead catch, skipping the rack on the way up.',
'Guide the bell around the hand. Stand tall, engage the glutes and straighten the overhead arm.',
'Lower through the familiar press path into rack. Pause, check alignment and reload the hips.'
],'A smooth overhead catch and comfortable rack matter more than speed. Join the two halves only when each is controlled.')],
'single-kb:deadrow':[lesson('Deadlift + row',472,'deadlift touchdown row','Stand with feet generally forward, bell between the insteps. Hinge into the heels and keep the working shoulder supported away from the ear.',[
'Deadlift to standing with a straight working arm; straighten the legs and engage the glutes.',
'Return to the hinge. Row with the elbow close, drawing the thumb toward the armpit.',
'Lower the bell, reset and stand for the next deadlift.'
],'Keep a straight arm during the deadlift and avoid flaring the rowing elbow. Use the hips rather than folding the lower back.',['Breathe behind the shield: maintain trunk support while breathing, rather than relaxing the core between movements.'])],
'single-kb:snatchpress':[lesson('Snatch press',412,'bring your elbow all the way down close to your hip','Develop a reliable snatch and press separately. Start with a familiar manageable bell and clear overhead space.',[
'Snatch to the overhead catch.',
'Pull into the full rack: elbow close to hip, thumb near collarbone. Press back to overhead lockout.',
'Snatch down into the hinge and repeat. Park with the same control used at the start.'
],'Use the full rack and overhead positions; the added press slows the snatch rather than turning it into a rushed half press.')],
'single-kb:rackcomplex':[lesson('Snatch → rack lunge → stand → press',586,'step back with the weight at rack','Establish snatch, press and rack step-back lunge first. Position any knee cushion before picking up the bell.',[
'Snatch overhead, then lower to rack.',
'Step the free-side leg back; place the knee down with the lead heel grounded and spine upright.',
'Drive through the lead heel to stand, press overhead, then snatch down for the next repetition.'
],'Keep the bell in rack during the lunge. Stand without a forward hitch; reset foot position before changing sides.')],
'single-kb:kneelcomplex':[lesson('Half-kneeling clean/press + hip drop',318,'the Palm flat on the ground','Practice the half-kneeling clean and press and hip drop separately. Set both knees near right angles with the lead heel flat; place the bell near the lead instep.',[
'Clean to rack and press overhead. Keep the elbow straight and eyes on the bell.',
'Place the free palm flat beside the knee. Slide the leg through and sit down while keeping the lead heel grounded.',
'Lift the hip, return the knee to the line of the supporting hand and orient upright.',
'Lower to rack, pause and reset before the next clean.'
],'Use a flat supporting palm, not fingertips. Keep the overhead arm straight and the bell visible; do not rush the leg sweep.')],
'single-kb:getupcomplex':[lesson('Get-up with additional presses',124,'add a clean and press','Learn the full get-up and its floor and half-kneeling breakdowns first. Begin with a lighter familiar bell and clear floor space.',[
'Clean and press, then step back into the familiar half-kneeling get-down position.',
'Add a controlled clean and press in half kneeling before continuing down through the get-up.',
'At the floor, add the demonstrated floor press. Reverse the get-up and add another half-kneeling clean and press before standing.'
],'Own each position before inserting a press. Extra movements extend time under tension; they do not replace get-up technique.')],
'single-kb:overheadcomplex':[lesson('Snatch press + overhead step-back',587,'step back with our free leg','Establish the rack-lunge version and a comfortable overhead lunge first. Locate the knee cushion before starting.',[
'Snatch up, lower into rack and press overhead.',
'With the overhead elbow straight, step the free leg back and place the knee down.',
'Keep ribs controlled and glutes engaged; drive through the lead leg to stand, then snatch down.'
],'Keep the overhead arm supported throughout the lunge. If it softens or the body tips, return to the rack-lunge version.',['Breathe behind the shield while preserving rib-cage and glute support.'])],
'single-kb:more':[
lesson('Halo',320,'inhale to back exhale to front','Pick up a light familiar bell with two hands, heavy part uppermost. Stand comfortably with feet generally forward, elbows near the body and eyes ahead.',[
'Take one hand past the opposite ear and move the bell around the head.',
'Return to the front with elbows near the hips. Complete the same controlled work in both directions.'
],'Move the bell around the head rather than ducking the head around the bell. Keep ribs down and glutes engaged.',['Inhale toward the back; exhale as the bell returns to the front.']),
lesson('Around-the-body figure-eight transition',256,'Left hand goes under right leg','Use a manageable bell and a stance slightly wider than shoulder width with feet generally forward.',[
'Pass the bell around the body, then pass under the opposite leg to change hands.',
'Go fully around the body between each under-leg transfer and stand tall through the upright portion.'
],'Keep the transfer controlled and the bell clear of the knees. Learn the hand change before using it in longer sets.'),
lesson('Clean hand change',378,'always do it in front of your chest','Learn the clean and hand-to-hand swing separately. Start with a light familiar bell and an aligned rack.',[
'Lower from the clean, swing forward and turn the thumb up where the bell is in front of the chest.',
'Take the handle with the other hand from the opposite side, then swing back into the next clean.'
],'Change hands where it is easy, in front of the chest, rather than at the bottom or overhead. Do not stack the incoming hand on top of the outgoing hand.')],
'one-club:families':[lesson('Seven families · one training approach',3,'seven families of movements','Two-hand club means both hands on one club. Choose a light familiar lever that lets you start and stop accurately.',[
'The seven families are squat, side swing, clean and press, lunge, mill, swipe and get-up.',
'Learn the simple version of a family before adding complexity. Repeat familiar levels with a heavier club only when earned.',
'Build controlled time under tension; a heavier or longer lever changes the demands even when the movement name stays the same.'
],'The aim is repeatable structure, breathing and movement. Do not treat a demonstration weight or example number as a required starting target.')],
'one-club:positions':[
lesson('Balance/order squat',202,'elbows inside of our knees','Hold the club in order, elbows touching the body and arms near right angles. Point feet generally forward.',[
'Squat into a controlled range, elbows inside the knees and heels grounded.',
'Stand all the way up: straighten the legs and engage the glutes and abs.'
],'Keep the club balanced and shoulders supported rather than flaring the elbows or lifting the heels.',['Inhale down and exhale up is one taught option; the lesson also demonstrates exhales at both endpoints with intermediate weights.']),
lesson('Pullover squat',659,'elbow touches hip','Learn the pullover and balance squat separately. Begin in order with the top hand near its shoulder.',[
'Guide the club behind the head past the top-hand-side ear, then pull back to order.',
'Squat with elbows inside the knees; stand tall and engage the glutes before repeating.'
],'Keep ribs controlled during the pullover and heels grounded in the squat.'),
lesson('Seated front press · get-up preparation',702,'two feet flat on the ground','Sit with both feet flat and the club supported in order. Keep shoulder blades down and the club clear of the face.',[
'Press forward to straighten both elbows, rotating the elbow pits generally toward the sky.',
'Bring the elbows back to the body without pulling the club into the face. Repeat with the other hand high.'
],'Keep the rib cage controlled. This is a seated get-up breakdown, not an instruction to stand with the club before learning the remaining stages.')],
'one-club:combinations':[
lesson('Pullover → squat → front press',197,'pullover squat press','Learn each component first. Stand with feet generally forward and hold a familiar club in order.',[
'Pullover behind the head and return the elbow to the hip.',
'Squat with elbows inside the knees; at the bottom, front press, pull back into order and stand tall.',
'Repeat the same work with the other hand high.'
],'Keep the ribs down behind the head, elbows controlled and chest lifted through the squat.',['Exhale at the end of each component; allow the inhale between efforts.']),
lesson('Squat → front press',675,'four breaths per rep','Begin in order with feet generally forward, a manageable lever and a comfortable squat range.',[
'Squat, press forward at the bottom, pull back into order, then stand.',
'Keep the club under control at each endpoint before linking the sequence.'
],'Use the front press to engage the trunk; do not let it pull you off balance.',['The demonstrated learning cadence uses an exhale with squat, push, pull and stand; the cadence can change with experience.'])],
'one-club:advanced':[
lesson('Mill',55,'inside Circle stop','Develop inside/outside circles, shield cast and the rotating pullover first. Use a light familiar club, a flat wrist and planted feet pointing generally forward.',[
'Perform an inside circle toward the center line, catching with elbow at the body.',
'Send the club past the same-side ear, rotate through the body and pull over to order.',
'Practice the stops before flowing through them; repeat equally with both hands.'
],'Keep a straight swinging arm across the bottom and return through order every time. Use a lever length that clears the toes.'),
lesson('Reverse mill',32,'thumb touches shirt','Learn the outside circle and rotating pullover separately. Begin in order with feet planted and wrist flat.',[
'Perform an outside circle away from the center line.',
'Guide the club past the same-side ear until the thumb comes toward the shirt, rotate and pull over to order.'
],'Keep the elbow straight across the bottom and close to the hip at the catch; do not leave the hand high behind the head.',['Begin with an exhale as the elbow returns to the hip. The lesson allows the breathing pattern to evolve as control improves.']),
lesson('Single-arm swipe',221,'Swing. Catch. Pull over. Catch.','Learn the front swing to order and single-arm pullover separately. Place the club outside the leg, feet generally forward and no wider than needed for clearance.',[
'Swing to order, stopping the elbow at the body with the forearm near horizontal.',
'Pullover past the same-side ear, then return to order. Repeat the swing and pullover without losing either catch.'
],'Engage the glutes and control the ribs while the club passes behind the head. Keep the swinging path clear of the knees.',['Breathe behind the shield while maintaining trunk support.'])],
'one-club:linked':[
lesson('Alternating mill · change with circle',50,'inside Circle stop','Establish mill and reverse mill independently with a lighter familiar club and planted feet.',[
'Complete the inside mill, then use an inside circle and controlled stop to change direction.',
'Complete the outside/reverse pattern, stop and change back using the outside circle.'
],'Absorb the stop with the legs and keep the order position available before reversing.'),
lesson('Alternating mill · change with pullover',641,'change directions in the pullover','Establish both mill directions and a controlled rotating pullover before this variation.',[
'Perform the inside circle and rotating pullover.',
'Stop at the pullover change point and reverse into the outside pattern; return through the same controlled change.'
],'The direction change happens in the pullover, rather than being improvised at the bottom of the swing.'),
lesson('Alternating pendulum mill',79,'outside pendulum','Develop pendulums, mill and reverse mill before linking them; use a lighter familiar lever and planted feet.',[
'Begin with the outside pendulum: rotate, push, swing, pull and catch.',
'Add the same-side-ear rotating pullover, then link to the inside pendulum and corresponding pullover.'
],'Maintain a straight swinging elbow and shift against the lever through the legs; do not chase speed through unfamiliar transitions.')],
'one-club:footwork':[
lesson('Alternating circle · 180-degree pivot',585,'rear foot turns first','Establish planted-foot alternating circles first. Use a lighter familiar club before adding steps.',[
'Begin with an inside circle and a step-step turn into the athletic stance.',
'Alternate circle directions while pivoting; the rear foot starts each turn, followed by the other foot.',
'Finish each catch with elbow at hip and both feet aligned with the new direction.'
],'Coordinate the feet with the circle instead of twisting a planted knee. Maintain a controlled order catch.'),
lesson('Stagger-stance circle',621,'stagger stance alternating Circle','Learn inside/outside and alternating circles with neutral feet before changing the base of support.',[
'Set a comfortable stagger stance and alternate the forward/back circular pattern.',
'Practice with each foot leading and each hand working, keeping the catch controlled.'
],'Reduce load when changing stance. Do not use the stagger stance to skip the planted-foot foundations.'),
lesson('Half-kneeling rotating pullover',272,'90° in the lead leg 90° in the rear leg','Learn the standing pullover first. Set lead and rear knees near right angles; use cushioning if needed.',[
'Bring the club to order, guide it behind the head with the thumb toward the shirt, rotate and pull over.',
'Practice both hand and lead-leg combinations with a lighter familiar club.'
],'Keep the supporting hip and trunk controlled; the change in base is the progression, not a reason to force more load.')],
'one-club:side':[
lesson('Two-hand side swing',6,'both legs remain bent both elbows remain straight','Set feet about shoulder width, generally forward. Stack hands with top hand nearer the weighted end; hinge into the heels to pick up.',[
'Rotate from side to side, driving one leg forward while keeping heels grounded and elbows straight.',
'Keep the arc at or below parallel. Gradually reduce the swing, then hinge and set down under control.'
],'Keep both knees softly bent during this lateral swing. Rotate against the weight rather than letting it pull you over.'),
lesson('Two-hand swing clean',232,'push swing pull catch','Learn the dead clean first. Begin with the club between the feet, feet generally forward, and a secure two-hand grip.',[
'From order, push into the swing with both elbows straight at the bottom.',
'Stand, pull and catch with the top elbow touching the body and the forearm near a right angle.'
],'Straighten the legs and engage the glutes on the catch. Set down with straight arms between the insteps.'),
lesson('Two-hand clean → front press',236,'press straight out in front','Start with the club between the insteps and feet generally forward. Learn the clean and front press separately.',[
'Clean into order, stopping the elbows against the body.',
'Press forward to straight arms, elbow pits generally up; pull back to order, then lower under control.'
],'Keep the club clear of the face, ribs down and glutes engaged as the lever extends.')],
'double-kb:cps':[lesson('Double clean → press → squat',623,'clean press squat stand','Establish double clean, press and squat separately. Use a familiar matched pair, with a stance wide enough for both bells to pass safely.',[
'Clean into a flat-wrist double rack. Press both bells overhead and lower back to rack.',
'Squat under control, elbows inside the knees, then stand tall and engage the glutes.',
'Reload the hips for the next clean; finish by parking both bells under control.'
],'Preserve the order: clean, press, squat. Finish each stage before starting the next; do not use a bent-wrist barbell catch.')],
'double-kb:manmaker':[lesson('Double clean + push-up',172,'double clean to a push-up','Establish the double clean and a controlled push-up first. Use stable bells on a firm nonslip surface with enough space to plank; do not use bells that roll or tip.',[
'Double clean into rack, then park both bells with handles positioned for the push-up.',
'Place hands securely, step or move back into plank and perform one controlled push-up.',
'Return feet to the clean setup, reset the grip and begin the next clean.'
],'Control both transitions and keep the glutes engaged in the push-up. Stability of the bells comes before speed.')],
'double-kb:variants':[
lesson('Alternating clean',347,'one arm is going to be in the clean','Establish single-arm and double cleans first. Use a lighter matched pair, flat wrists and adequate clearance.',[
'Double clean into rack to establish the start.',
'Lower one bell as the other stays up, then alternate sides through the clean pattern.',
'Finish in the double rack before parking both bells.'
],'Keep the low arm straight and the upper thumb near collarbone height. Count each hand separately.'),
lesson('Gorilla row',183,'floating variation','Establish single-arm rows first. Set feet outside the bells and hinge with a supported trunk.',[
'Alternate rowing one bell while controlling the other.',
'Use the grounded version, returning each bell to the floor, before choosing the floating version where both remain off the ground.'
],'Keep the trunk supported instead of jerking or twisting to finish the pull.'),
lesson('Double press + alternating presses',475,'double press','Learn the double clean and both press patterns independently with a familiar matched pair.',[
'Double clean, double press and lower to rack.',
'Press one side, then the other; reset before the next clean. Alternate which hand leads.'
],'Return fully to rack between presses and keep the overhead endpoint controlled.')],
'double-club:performance':[lesson('Performance swipe · two count',207,'two count','Establish the double clean, pullover and four-count technical swipe first. Use a lighter familiar matched pair with clear overhead and side space.',[
'Link the swing and pullover into a continuous path rather than pausing at each order catch.',
'Keep the same order positions in the movement even as the flow becomes faster.'
],'Keep elbows close, ribs controlled and glutes engaged behind the head. Return to technical stops whenever the path or catches deteriorate.',['Use the two-count breathing demonstrated at the bottom and behind the head; do not confuse it with the four exhales of the technical swipe.'])],
'double-club:shield':[lesson('Alternating shield cast',148,'one side stays locked down while the other side moves','Establish single-arm shield casts first. Start in double order with feet under the shoulders or slightly closer, elbows at the body and forearms near horizontal.',[
'Hold one club steady in order while the other hand passes the opposite ear.',
'Let the moving thumb travel toward shirt level behind the head, then return to order.',
'Alternate sides while keeping the held club controlled.'
],'Do not flare or pull the held elbow behind the body. Keep glutes engaged and the club arc smooth and clear of the head.')],
'double-club:squat':[lesson('Double-club chair squat',150,'chair squat variation','Establish the double swing clean and a comfortable close-stance squat first. Hold both clubs in order, elbows touching the body. Use a stable target at a height you can control.',[
'Squat toward the target with feet close, keeping the forearms near horizontal and spine supported.',
'Sit back under control, then engage the trunk and stand through the midfoot.'
],'Keep both clubs stable and the elbows close. Target height follows your controlled range; the demonstrated low target is not compulsory.')]
};

// Both clubs move in this variant: its side catch differs from holding one in order.
module.exports['double-club:circles']=[lesson('Symmetric alternating circles · both clubs move',149,'right leg push left leg push','Establish single-arm and two-hand alternating circles, plus the simpler paired held-club patterns first. Use a lighter familiar matched pair and clear side space.',[
'Initiate from one leg and let the hands follow through the rotation; reverse by initiating from the other leg.',
'Catch to the side: the front elbow tracks toward the front hip while the rear elbow tracks behind the body, as demonstrated.',
'Alternate the direction with controlled catches rather than trying to hold both clubs in a front order position.'
],'This is a different catch from the held-club versions. Keep the wrists supported and work only through rotation you control; return to simpler circles if the catch deteriorates.')];
