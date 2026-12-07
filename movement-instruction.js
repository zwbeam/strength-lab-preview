/* Reading guide: movement-specific technique content used by learning.js.
 * Instructional text complements the videos; it is not automatic technique assessment.
 * Changing these descriptions must not change progression or historical identities.
 */
/* Source-reviewed practical instruction. Numeric prescriptions live in engine.js. */
(function (root, value) {
  if (typeof module === "object" && module.exports) module.exports = value;
  else root.MovementInstruction = value;
})(typeof globalThis !== "undefined" ? globalThis : this, {
  version: 1,
  scope:
    "Source-reviewed practical outlines; partial coverage is explicit. No invented timestamps or automatic skill certification.",
  entries: {
    hingePractice: {
      sourceIds: [704],
      videoSourceIds: [704],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Rehearse the hip hinge and bracing used to prepare a two-hand kettlebell deadlift.",
      setup: [
        "Begin without external load, feet about shoulder width. Place hands in the hip folds.",
      ],
      steps: [
        "Push the hips back with weight through the heels.",
        "Stand tall, straighten the legs and squeeze the glutes.",
        "Repeat the controlled hinge while keeping the trunk aligned.",
      ],
      bracing: ["Keep the rib cage down, glutes engaged and shoulders away from the ears."],
      mistakes: [
        "If the knees drive forward instead of the hips moving back, return to the unloaded setup.",
      ],
      evidence: [{ sourceId: 704, quote: "without the weight normally this is just done" }],
    },
    deadlift: {
      sourceIds: [704],
      videoSourceIds: [704],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Develop a controlled loaded hinge before learning a ballistic swing.",
      setup: [
        "Place the bell between the insteps. Set a manageable familiar load and a shoulder-width stance.",
      ],
      steps: [
        "Hinge back and reach down the inside of the legs.",
        "Stand tall with controlled leg drive and glute engagement.",
        "Return the bell to the ground with the same controlled hinge.",
      ],
      bracing: [
        "Maintain trunk alignment and drive the rib cage down rather than arching the back.",
      ],
      mistakes: [
        "Do not substitute a squat or shoulder lift for the hip hinge. Rehearse unloaded if position is inconsistent.",
      ],
      evidence: [{ sourceId: 704, quote: "all other exercises are built off of this structure" }],
    },
    swing: {
      sourceIds: [299],
      videoSourceIds: [299],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose:
        "Practice hip-driven front-to-back ballistic movement using the familiar deadlift foundation.",
      setup: [
        "Stand about shoulder width with feet pointing generally forward. Start 12–18 inches behind the bell. Hinge with weight through the heels and take the handle with both palms down.",
      ],
      steps: [
        "Hinge back, take the bell with both hands and hike it behind you.",
        "Drive through the legs and hips to stand; let that drive move the bell.",
        "Hinge on the return. Park the bell under control and stand up after setting it down.",
      ],
      bracing: [
        "Keep the trunk aligned, glutes engaged at the top and shoulders away from the ears.",
      ],
      mistakes: [
        "Do not raise the bell by lifting with the shoulders. If alignment breaks down, stop and return to hinge practice.",
      ],
      evidence: [{ sourceId: 299, quote: "we are not lifting the weight with our shoulders" }],
      repChecks: [
        "Stand tall with straight legs, glutes engaged and rib cage controlled. Let hip drive move the bell; keep the shoulders away from the ears.",
        "Keep crown-to-coccyx alignment through the hinge and finish by parking the bell under control.",
      ],
    },
    squat: {
      sourceIds: [304],
      videoSourceIds: [304],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice the goblet squat pattern with the load held in front of the body.",
      setup: [
        "Stand about shoulder width with feet generally pointing forward. Pick up the bell under control, heavy part uppermost, and hold it in front.",
      ],
      steps: [
        "Descend under control with elbows tracking inside the knees.",
        "Use the counterbalance to keep the trunk tall within a comfortable range.",
        "Stand all the way up with straight legs and glute engagement. Set down with control.",
      ],
      bracing: ["Keep the bell supported by your grip rather than resting it on the body."],
      mistakes: [
        "Do not let the knees collapse inward. Keep the movement controlled rather than forcing depth.",
      ],
      evidence: [{ sourceId: 304, quote: "elbows track inside the knee" }],
      repChecks: [
        "Keep elbows inside the knees and prevent the knees from collapsing inward. Use the range you can control.",
        "Stand all the way up with straight legs and glutes engaged to finish the repetition.",
      ],
    },
    press: {
      sourceIds: [292],
      videoSourceIds: [292],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Press from a stable single-arm rack while the rest of the body provides support.",
      setup: [
        "Point feet generally forward. Straighten the legs, drive through the heels and engage the glutes: make your body the bench.",
        "Use both hands to establish a secure rack: flat wrist, vertical forearm and thumb near collarbone height.",
      ],
      steps: [
        "Stand with controlled leg and glute tension.",
        "Open the shoulder and press to a familiar overhead lockout.",
        "Pull down into the same rack position; use both hands for a controlled set-down.",
      ],
      bracing: [
        "Keep the glutes and abdominal wall engaged. Avoid lifting the rib cage to finish the press.",
      ],
      mistakes: [
        "If the bell drifts in front and you lean back, review rack, trunk tension and overhead position.",
      ],
      evidence: [{ sourceId: 292, quote: "make your body the bench" }],
      repChecks: [
        "Press to a controlled overhead lockout without losing the support from your legs and trunk.",
        "Pull back to the same rack: elbow near hip, thumb near collarbone, wrist straight.",
      ],
    },
    clean: {
      sourceIds: [290],
      videoSourceIds: [290],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Move the bell into a controlled rack using hip drive rather than an arm curl.",
      setup: [
        "Stand with feet generally forward and the bell between the insteps. Begin with both hands to establish the rack.",
        "Fit the L of your hand into the corner of the handle. Keep a flat wrist, the handle diagonal in the hand, elbow close to hip and thumb near collarbone height.",
      ],
      steps: [
        "Keep the elbow close to the hip as the bell moves back; turn the thumb back at the bottom.",
        "Use the hips to stand and guide the bell back into the rack.",
        "Pause and adjust the rack when needed. Use two hands to set down safely.",
      ],
      bracing: ["Maintain an aligned trunk and glute engagement at the catch."],
      mistakes: [
        "A bent wrist, elbow drifting out or hard forearm impact is a reason to stop and review the rack drill.",
      ],
      evidence: [{ sourceId: 290, quote: "flat wrist is key to your catch" }],
      repChecks: [
        "Catch in a stable rack with a flat wrist and elbow close to hip. Stand tall with glutes engaged.",
        "If the rack is off, pause and adjust it before the next repetition. Set down with two hands under control.",
      ],
    },
    row: {
      sourceIds: [424],
      videoSourceIds: [424],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice pulling while the torso resists rotation.",
      setup: [
        "Use a familiar, stable hinge. The lesson teaches unsupported rows after prior swing/clean practice.",
      ],
      steps: [
        "Hold the hinge with the lat engaged.",
        "Draw the hand toward the space between the lower ribs and hip.",
        "Straighten the arm on the return while keeping the body from twisting.",
      ],
      bracing: [
        "The source demonstrates inhaling on the lower/easier phase and exhaling on the pull. Maintain core tension.",
      ],
      mistakes: [
        "Do not rotate the trunk or move the head to complete a rep. Use a position your back can support.",
      ],
      evidence: [{ sourceId: 424, quote: "we are fighting that rotation" }],
    },
    cast: {
      sourceIds: [214, 222, 543],
      videoSourceIds: [214, 222],
      videoRole: "instruction",
      coverage:
        "partial: technique and prerequisites; clearance and breathing need visual verification",
      purpose: "Practice a two-hand path around the head as a shield-cast foundation.",
      setup: [
        "Use a familiar light club, feet pointing forward, and enough clear space around the head.",
        "First rehearse the two-hand pullover and the behind-head side-to-side backswing separately, as demonstrated in source #222.",
        "Start in order with the top hand nearer the weighted end, the supporting hand nearer the knob, and the top elbow close to the body.",
      ],
      steps: [
        "Guide the top hand past the opposite ear.",
        "Allow the club to swing from side to side behind the body.",
        "Keep the thumb path low toward the neckline rather than holding the hands high.",
        "Return to a controlled order position and change which hand is on top to practice both sides.",
      ],
      bracing: [
        "Stand upright and look forward rather than ducking the head to make room for the club.",
        "Maintain a steady trunk and a comfortable shoulder range as the club travels behind the head.",
        "Keep the hands moving through a controlled path; avoid extending the lower back to make clearance.",
      ],
      mistakes: [
        "If the catching hand rises too high or the elbow leaves the body, revisit the 90-degree order position shown in #222.",
        "Do not force the shoulder range or strike the body. The transcripts do not establish a complete breathing sequence or visually verified head-clearance path.",
        "Practice the path slowly with a lighter club before increasing speed or load; the lesson remains partial.",
      ],
      evidence: [
        { sourceId: 214, quote: "our top hand is going to go past our opposite ear" },
        { sourceId: 222, quote: "there are two exercises you need to know" },
      ],
    },
    circles: {
      sourceIds: [237, 238],
      videoSourceIds: [237, 238],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice two-hand lateral circles; inside and outside are different directions.",
      setup: [
        "Set the club between the feet. Pick it up to order with the top arm near a right angle and elbow close to the body.",
      ],
      steps: [
        "For an inside circle, move the top hand toward the body center line.",
        "Rotate, push, swing with straight elbows, pull and catch in order.",
        "Return to center and stand tall. Change the high hand to train the other side.",
      ],
      bracing: ["Keep both feet planted while the hips and upper body turn."],
      mistakes: [
        "Bent elbows or shrugging as grip tires mean stop and rest; do not chase speed or failure.",
      ],
      evidence: [{ sourceId: 237, quote: "push tip swing pull catch" }],
      videoLabels: { 237: "Inside-circle instruction", 238: "Outside-circle instruction" },
    },
    snatch: {
      sourceIds: [413],
      videoSourceIds: [413],
      videoRole: "instruction",
      coverage:
        "partial: source-backed staged progression; ballistic timing requires video verification",
      purpose:
        "Build the overhead ballistic snatch progressively from stable swing, clean and press mechanics.",
      setup: [
        "Establish a two-hand swing, then a one-hand swing, clean and strict overhead press before attempting the snatch breakdown.",
        "Set feet generally forward in a comfortable stable stance; practice a flat, supported wrist and secure overhead lockout with a manageable bell.",
        "Keep enough clear space for the bell to move safely and avoid learning this overhead ballistic pattern with a heavy load.",
      ],
      steps: [
        "First rehearse clean-and-press up followed by a controlled snatch down, as demonstrated in source #413.",
        "Then rehearse snatch up followed by clean-and-press down; pause between attempts until the bell path is consistent.",
        "Combine snatch up and snatch down only after both halves are reliable.",
        "As the bell approaches the top, rotate the hand so the bell travels around the outside of the hand rather than flipping over it and striking the forearm.",
        "Finish with a stable overhead arm and aligned wrist; return to an easier drill if the catch is inconsistent.",
      ],
      bracing: [
        "Maintain a stable shoulder, trunk and leg position through the overhead endpoint; avoid a soft elbow or bent-back wrist.",
        "The source demonstrates a double exhale but explicitly acknowledges alternative breathing patterns.",
      ],
      mistakes: [
        "Do not flip the bell over the top of the hand or allow it to crash into the forearm.",
        "If wrist alignment, grip or overhead control fails, stop and return to the clean-and-press or half-snatch drills.",
        "This text is not a substitute for visually verifying timing, hand insertion and the descending bell path in source #413.",
      ],
      evidence: [
        { sourceId: 413, quote: "the kettlebell is not going over the top of our hand" },
        { sourceId: 413, quote: "clean and press up snatch down snatch up clean and press down" },
      ],
      repChecks: [
        "Finish in a stable overhead position with an aligned wrist and controlled shoulder, trunk and legs.",
        "The bell travels around the hand without crashing into the forearm. If the catch is inconsistent, return to the half-snatch drills.",
      ],
    },
    doublePress: {
      sourceIds: [152, 365, 368],
      videoSourceIds: [365, 368, 152],
      videoRole: "instruction",
      coverage:
        "partial: sourced clean and press prerequisites; technique still needs visual verification",
      purpose:
        "Combine familiar double-kettlebell clean and strict overhead press without losing rack or trunk control.",
      setup: [
        "Learn the separate double clean (#365) and double press (#368) before combining them (#152); establish a reliable single-arm clean and press first.",
        "Choose a manageable matched pair and clear space for both bells. The #365 clean lesson describes a stance wide enough to accommodate the two bells, with generally forward-pointing feet.",
        "Begin with both bells in front; use the demonstrated thumbs-back double-clean path into a close, stable rack.",
      ],
      steps: [
        "Clean the bells with thumbs oriented back at the bottom, rotating into the rack without collapsing the wrists.",
        "In the #368 strict press, begin with forearms vertical, elbows close and thumbs near collarbone height; open the arms and press overhead to a controlled lockout.",
        "Lower the bells to the rack, close back into the starting position, and only then repeat the next clean.",
        "Set the bells down using a controlled, familiar double-clean reversal; stop before technique deteriorates.",
      ],
      bracing: [
        "For the strict hardstyle press, maintain leg and glute tension without turning the press into a leg drive.",
        "Keep the rib cage controlled, wrists aligned and eyes forward as the bells travel overhead.",
      ],
      mistakes: [
        "Do not jump straight to a heavy double press without reliable single-arm and double-clean technique.",
        "Avoid bent wrists, bells colliding, backward leaning or asymmetric overhead lockout; reduce load if the rack or press becomes unstable.",
        "The text does not replace visual confirmation of bell clearance, rack insertion and the overhead path; the lesson remains partial.",
      ],
      evidence: [
        { sourceId: 152, quote: "go back watch our double kettlebell clean video" },
        { sourceId: 365, quote: "thumbs back at the bottom" },
        { sourceId: 368, quote: "knuckles together forearms vertical elbows almost touching" },
      ],
    },
    doubleSquat: {
      sourceIds: [186],
      videoSourceIds: [186],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice a loaded squat from a familiar double rack.",
      setup: [
        "Use a manageable matched pair and a stable double rack. Stance must accommodate both bells and your frame.",
      ],
      steps: [
        "Maintain the rack while descending under control.",
        "Track the elbows toward the insides of the knees and keep the chest supported.",
        "Stand tall and squeeze the glutes; set down through the familiar double-clean technique.",
      ],
      bracing: ["Maintain a stable trunk and secure wrist position."],
      mistakes: [
        "Do not let the rack collapse or the bells crush the hands. The source teaches separate skills before combining them.",
      ],
      evidence: [{ sourceId: 186, quote: "elbows will track inside the knees" }],
    },
    getupFloor: {
      sourceIds: [422],
      videoSourceIds: [422],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice the floor press and safe setup/return at the base of a get-up.",
      setup: [
        "Use the other hand to assist bringing the bell into position. Bend the same-side leg and place the free arm out around 45 degrees.",
      ],
      steps: [
        "Keep the forearm vertical with the elbow supported on the floor.",
        "Press over the chest line rather than drifting toward the face.",
        "Lower the elbow to the floor. Use the other hand to help roll the bell safely to the side.",
      ],
      bracing: [
        "Maintain a controlled wrist and forearm instead of letting the bell rest on the torso.",
      ],
      mistakes: ["Do not drop the bell away from the body or force a heavy one-hand setup/return."],
      evidence: [{ sourceId: 422, quote: "same side same leg" }],
    },
    getupElbow: {
      sourceIds: [298],
      videoSourceIds: [298],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Link the floor press, roll and elbow support as a get-up breakdown.",
      setup: ["Use the familiar floor-press setup with the free hand out around 45 degrees."],
      steps: [
        "Press over the chest line.",
        "Roll to the side and drive up onto the supporting elbow.",
        "Reverse through the shoulders to the floor before lowering the press.",
      ],
      bracing: ["Maintain the overhead support line and keep the top knee from collapsing inward."],
      mistakes: [
        "Avoid repeatedly relocating the supporting hand; move the body through the controlled return.",
      ],
      evidence: [{ sourceId: 298, quote: "press roll elbow" }],
    },
    getupHand: {
      sourceIds: [372],
      videoSourceIds: [372],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Progress from elbow support to a stable supporting hand.",
      setup: [
        "Use the established floor-press/elbow setup with a flat kettlebell wrist and the free hand around 45 degrees out.",
      ],
      steps: [
        "Press, roll, rise to the elbow, then press to the supporting hand.",
        "Straighten the supporting elbow and create space between shoulder and ear.",
        "Return hand → elbow → shoulders under control, then lower the press and assist the bell down.",
      ],
      bracing: [
        "Drive the supporting shoulder down and stabilize rather than shrugging toward the ear.",
      ],
      mistakes: ["Do not walk the hand around between transitions or let the loaded elbow soften."],
      evidence: [{ sourceId: 372, quote: "press roll elbow hand" }],
    },
    getupHipPass: {
      sourceIds: [324],
      videoSourceIds: [324],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose:
        "Practice the lower get-up transition through the hip/knee pass, without the final stand.",
      setup: [
        "Begin with the familiar floor setup, same-side bent leg and the free hand set around 45 degrees out.",
      ],
      steps: [
        "Press, roll, rise to elbow and then hand support.",
        "Lift the hip and bring the knee back toward the line of the supporting hand.",
        "Orient upright, then reverse through hand support and the controlled floor return.",
      ],
      bracing: [
        "Maintain the overhead elbow lock and flat supporting hand through the transition.",
      ],
      mistakes: [
        "If hand/knee placement is too shallow, return to the supported breakdown rather than forcing a stand.",
      ],
      evidence: [{ sourceId: 324, quote: "without the stand up at the top" }],
    },
    getup: {
      sourceIds: [423, 604],
      videoSourceIds: [604, 423],
      videoRole: "instruction and programming",
      coverage: "partial: source-backed primer; full transitions still require video review",
      purpose:
        "Develop controlled alternating single get-ups, with a separate progressive total-time goal.",
      setup: [
        "Use an established light weight or practice unloaded until each transition is familiar; a full loaded get-up should be learned from a qualified demonstration.",
        "The #604 primer starts lying on the floor; use the assisting hand to position the kettlebell rather than dragging it across the body.",
        "Keep the loaded arm locked out in the demonstrated position; practice on both sides.",
      ],
      steps: [
        "From the lying start, establish a stable overhead arm and use the free arm to assist the floor-to-standing transition.",
        "Rise in deliberate stages, keeping the bell supported overhead; pause if any intermediate position is unstable.",
        "Reverse the demonstrated stages to return to the floor, then use both hands to set the kettlebell down under control.",
        "Use the separate #423 time progression only after the complete movement is technically reliable.",
      ],
      bracing: [
        "Maintain overhead alignment and controlled trunk position rather than rushing the time target.",
        "Use the free hand for support during the ground transition as demonstrated in the primer.",
      ],
      mistakes: [
        "Do not treat this written outline as a substitute for watching the complete transitions in #604; exact foot, hand and lunge placement still needs visual verification.",
        "Do not pull a heavy bell across the torso or lower it one-handed without control.",
        "The time goal is not permission to rush a transition or train through pain.",
      ],
      evidence: [
        { sourceId: 604, quote: "holding a weight in a locked-out position with one hand" },
        {
          sourceId: 423,
          quote:
            "three minutes four minutes five minutes six minutes seven minutes eight minutes nine minutes to get to our goal of 10 minutes",
        },
      ],
    },
    clubInside: {
      sourceIds: [275],
      videoSourceIds: [275],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Develop controlled rotation toward the body center line with one arm.",
      setup: [
        "Review the two-hand pattern first. Begin in order with the elbow close to the body and feet pointing forward.",
      ],
      steps: [
        "Load the same-side leg and rotate toward the center line.",
        "Push, swing, pull and catch, then return to center and stand tall.",
        "Practice equally with the other hand; remove the support hand only after a controlled two-hand foundation.",
      ],
      bracing: [
        "At center, keep heels grounded, straighten the legs and engage the glutes. Keep the lateral swing path clear of your legs.",
      ],
      mistakes: [
        "Do not swing around the legs or allow the feet to drift. Stop before grip changes the path.",
      ],
      evidence: [
        { sourceId: 275, quote: "inside means your top hand moves towards your Center Line" },
      ],
      repChecks: [
        "Push, swing, pull, catch; return to center and stand tall. Keep feet generally forward and reset them if they drift.",
        "Catch under control and match the work on both hands.",
      ],
    },
    clubOutside: {
      sourceIds: [648],
      videoSourceIds: [648],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Develop the corresponding rotation away from the body center line.",
      setup: [
        "Point feet generally forward and start in a controlled order position. Establish the two-hand outside pattern before removing the support hand.",
      ],
      steps: [
        "Move away from the center line, using the opposite leg to start the motion.",
        "Push, swing with controlled straight-arm extension, pull and catch with elbow toward hip.",
        "Return to center and stand tall. Match both sides and the inside pattern.",
      ],
      bracing: [
        "Stand tall through center with glutes engaged. Keep the shoulder down and the swinging arm straight; pull the elbow toward the hip to catch.",
      ],
      mistakes: [
        "Do not bend the swinging elbow or hike the shoulder as the load crosses the bottom.",
      ],
      evidence: [{ sourceId: 648, quote: "push swing pull catch" }],
      repChecks: [
        "Push, swing, pull, catch; return to center and stand tall without letting a foot drift.",
        "Decelerate the club under control, clear of the face, and match both hands.",
      ],
    },
    clubShield: {
      sourceIds: [543],
      videoSourceIds: [543],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Build a single-arm shield cast from a substantial two-hand foundation.",
      setup: [
        "Review the two-hand cast first. Start and finish in order, elbow close to the body.",
      ],
      steps: [
        "Rotate the opposite shoulder toward the hand.",
        "Guide the hand past the opposite ear, push behind the head, then pull over.",
        "Catch in order. Keep the same cues while gradually removing the bottom-hand support.",
      ],
      bracing: [],
      mistakes: ["Do not skip the two-hand foundation or change the catch position to chase reps."],
      evidence: [{ sourceId: 543, quote: "rotate push pull catch" }],
    },
    clubInsidePendulum: {
      sourceIds: [260],
      videoSourceIds: [260],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice a rotating clean toward the center line.",
      setup: [
        "Start in order with a familiar light club. Rehearse the movement with two hands first.",
      ],
      steps: [
        "Rotate from the legs toward the center line.",
        "Push and swing down, allowing the chest to rotate toward the club.",
        "Stand up, pull the elbow to the body and catch back in order.",
      ],
      bracing: [],
      mistakes: [
        "Keep the feet planted. Remove bottom-hand support only while retaining the full controlled rotation.",
      ],
      evidence: [{ sourceId: 260, quote: "Inside means moving towards our center line" }],
    },
    clubOutsidePendulum: {
      sourceIds: [265],
      videoSourceIds: [265],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice the corresponding rotating clean away from the center line.",
      setup: [
        "Begin in order with the elbow near the hip. Review the two-hand outside pendulum before single-arm practice.",
      ],
      steps: [
        "Load the opposite leg and rotate away from center.",
        "Push, swing with the arm extended, then drive with the hips.",
        "Pull, catch in order and return to center; practice both sides.",
      ],
      bracing: [],
      mistakes: ["Do not lose rotation at the bottom when the support hand comes away."],
      evidence: [{ sourceId: 265, quote: "outside opposite leg loads" }],
    },
    clubFrontPullover: {
      sourceIds: [269],
      videoSourceIds: [269],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose:
        "Isolate the familiar straight-back/straight-forward pullover before adding rotation.",
      setup: ["Use a familiar light club in order with a stable stance."],
      steps: [
        "Guide the hand straight back, allowing the thumb path down toward the shirt.",
        "Drive through the tricep and pull the club forward.",
        "Return the elbow toward the hip and catch in order; match both arms.",
      ],
      bracing: ["Keep glutes engaged and resist the rib cage lifting as the club moves back."],
      mistakes: ["Do not hold the hand excessively high or force shoulder range."],
      evidence: [
        {
          sourceId: 269,
          quote: "forward pullover straight back thumb touches shirt straight forward",
        },
      ],
    },
    clubOutsidePullover: {
      sourceIds: [269],
      videoSourceIds: [269],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Add an outside shoulder orientation to the familiar pullover.",
      setup: ["Build from the front-to-back pullover and a controlled order position."],
      steps: [
        "Rotate the hand away from the center line and guide it past the same-side ear.",
        "Move back, then extend and pull over under control.",
        "Return the elbow toward the hip and to the front before changing hands.",
      ],
      bracing: ["Resist lifting the rib cage; maintain glute and trunk tension."],
      mistakes: ["Do not confuse the same-side ear path with the opposite-ear shield cast."],
      evidence: [{ sourceId: 269, quote: "we go past our same side ear" }],
    },
    clubInsidePullover: {
      sourceIds: [624],
      videoSourceIds: [624],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice a controlled inside pullover using the three-count breakdown.",
      setup: [
        "Build from familiar front/outside pullovers. Keep the feet planted and use a light familiar club.",
      ],
      steps: [
        "Rotate inward toward the body center line, passing the same-side ear.",
        "Use the three-count breakdown to practice the low thumb path and controlled rotation.",
        "Pull over, stop and demonstrate control in order before the next rep.",
      ],
      bracing: [
        "Use the legs/hips while keeping the feet in place; do not try to force the shoulder alone.",
      ],
      mistakes: ["Do not skip the deliberate counts or rush the catch to accumulate volume."],
      evidence: [{ sourceId: 624, quote: "stop demonstrate control" }],
    },
    pushup: {
      sourceIds: [609],
      videoSourceIds: [609],
      videoRole: "programming",
      coverage:
        "partial: sourced EMOM volume progression; detailed hand placement and regressions unverified",
      purpose:
        "Develop strict push-up volume using a measured, submaximal baseline and an optional EMOM volume cycle.",
      setup: [
        "Test the maximum number of strict push-ups you can perform with an engaged core and without lower-back sway; stop the test when alignment deteriorates.",
        "Source #609 describes starting beginners at approximately 40% of that clean maximum per set, with 50–60% discussed as options for more experienced trainees; these are examples, not universal requirements.",
        "Use a push-up position you already perform confidently; this programming source does not teach detailed hand placement or regressions.",
      ],
      steps: [
        "Choose a conservative, repeatable number of clean reps per set from the established baseline.",
        "For the source's introductory example, begin with around ten minutes of every-minute-on-the-minute work: perform the reps, then use the remainder of the minute for recovery.",
        "Keep the reps per set stable while adding rounds over the volume cycle, rather than chasing failure each minute.",
        "End a set when trunk alignment breaks down, even if the prescribed repetitions are unfinished.",
      ],
      bracing: [
        "Keep the core engaged throughout; do not allow the lower back to sway as fatigue builds.",
        "Keep repetitions technically consistent so later volume increases are meaningful.",
      ],
      mistakes: [
        "Do not count poor repetitions toward the baseline or treat the 40% example as a mandatory prescription for everyone.",
        "Do not add sets at the expense of form; source #609 is a programming lesson, not a complete push-up technique tutorial.",
        "If shoulder, wrist or back discomfort appears, stop and reassess the movement instead of pursuing the EMOM target.",
      ],
      evidence: [
        { sourceId: 609, quote: "core engaged the whole time no back sway" },
        { sourceId: 609, quote: "we cut that number to forty percent" },
      ],
    },
    hipDropTwoHand: {
      sourceIds: [84],
      videoSourceIds: [84],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Practice a small ground-transition component used in get-ups.",
      setup: [
        "Start standing, get down under control, then arrange flat hands and feet in a square with knees close to wrists.",
      ],
      steps: [
        "Lift the knees only a little off the floor.",
        "Use quiet step-step transitions to lower the hip and thigh to the floor.",
        "Return through center and change sides. Finish by standing up under control.",
      ],
      bracing: [
        "Exhale on the hip touch and inhale in the middle. Keep the supporting shoulder controlled.",
      ],
      mistakes: ["Avoid jumping, bucking the hips or letting feet creep away from the hands."],
      evidence: [{ sourceId: 84, quote: "the breath pattern is exhale" }],
    },
    hipDropSingleHand: {
      sourceIds: [98],
      videoSourceIds: [98],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Progress the familiar two-hand hip drop by removing one supporting hand.",
      setup: ["Use the same square hand/foot setup and two-hand foundation."],
      steps: [
        "Step-step into the hip drop and lower the hip/thigh to the floor.",
        "Lift the free hand toward a reading position, elbow toward the belly.",
        "Replace the hand in its original spot and return through center to the other side. Finish standing.",
      ],
      bracing: [
        "Exhale as the hip touches, inhale in the middle and keep the supporting shoulder away from the ear.",
      ],
      mistakes: [
        "Do not let the base shoulder collapse or hand/foot placement drift farther away each rep.",
      ],
      evidence: [{ sourceId: 98, quote: "read the book elbow to belly button" }],
    },
    bearSquat: {
      sourceIds: [100],
      videoSourceIds: [100],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose: "Use moving quadruped practice to explore the kneeling-to-straight-leg range.",
      setup: [
        "Find hand distance from a comfortable kneeling/child position; use a knee pad if needed.",
      ],
      steps: [
        "Move toward the down-dog-like position with hands and feet staying in place.",
        "Bend the knees back toward their original floor target.",
        "Straighten again through controlled range, then return to kneeling at the end.",
      ],
      bracing: [
        "Keep the abdominal wall engaged and rib cage down; the source asks for attention to breathing, not a fixed breath count.",
      ],
      mistakes: [
        "Do not bend the elbows or let the setup creep across the floor. Do not force a range you cannot control.",
      ],
      evidence: [{ sourceId: 100, quote: "our goal is to keep the center of our chest in space" }],
    },
    carry: {
      sourceIds: [],
      videoSourceIds: [],
      coverage: "app-authored practical guidance; source/video verification pending",
      purpose: "Carry a unilateral load while maintaining posture.",
      setup: [
        "Select a manageable kettlebell and a clear, level walking path.",
        "Stand tall with the bell at one side, arm relaxed and wrist neutral.",
      ],
      steps: [
        "Walk at a controlled pace without leaning toward or away from the bell.",
        "Keep shoulders level and torso steady; avoid swinging the load.",
        "Set the bell down with a controlled hinge, switch hands, and match the prescribed time on the other side.",
      ],
      bracing: ["Maintain comfortable breathing and steady trunk position."],
      mistakes: [
        "If the bell pulls you sideways or grip fails, stop and reduce the load or duration.",
      ],
      evidence: [],
    },
    front: {
      sourceIds: [],
      videoSourceIds: [],
      coverage: "app-authored practical guidance; source/video verification pending",
      purpose: "Practice the existing two-hand front-swing pattern.",
      setup: [
        "Use a familiar light club, two secure hands, and ample clearance in front and around you.",
        "Stand with a stable stance and knees soft; begin with the club controlled in front.",
      ],
      steps: [
        "Use a small, comfortable hip-driven front-to-back swing rather than lifting with the shoulders.",
        "Keep the club path controlled and allow the hips to guide the movement.",
        "Slow the club and return to a stable position before ending the set.",
      ],
      bracing: ["Keep the torso controlled without leaning back to create momentum."],
      mistakes: [
        "Stop if the club pulls you off balance, grip changes, or the arc becomes unpredictable.",
      ],
      evidence: [],
    },
    bodyweightSquat: {
      purpose:
        "Practice the squat without an external load and link comfortable range with a full standing finish.",
      setup: [
        "Place feet around shoulder width, generally forward.",
        "Reach the arms forward around shoulder height to help keep the chest lifted.",
      ],
      steps: [
        "Inhale as the arms lift; lower through a controlled comfortable range.",
        "Keep heels grounded, knees tracking outward and chest lifted.",
        "Stand all the way up and finish the hips; lower the arms between reps if needed.",
      ],
      bracing: [
        "The demonstration cues an inhale with arms up. No universal breath count is specified.",
      ],
      mistakes: [
        "Rocking forward or lifting the heels: reduce range and regain a stable base.",
        "Stopping short at the top: return to full comfortable standing before another rep.",
      ],
      sourceIds: [91],
      videoSourceIds: [91],
      evidence: [
        {
          sourceId: 91,
          quote: "the important part of this is that you finish your hips at the top",
        },
      ],
      coverage: "reviewed outline",
    },
    stepBackLunge: {
      purpose: "Practice a controlled step-back lunge while the lead foot stays stable.",
      setup: [
        "Start around shoulder width with feet generally forward.",
        "Keep elbows near the body, as though holding a tool in front.",
      ],
      steps: [
        "Step one foot back without a preliminary foot shuffle.",
        "Use a comfortable controlled depth, keeping the lead heel grounded and trunk aligned.",
        "Return to full standing, finishing the hips and knee; alternate and match the legs.",
      ],
      bracing: [
        "Maintain controlled crown-to-tailbone alignment. The source does not specify exact breath timing.",
      ],
      mistakes: [
        "Lead heel lifting: shorten or adjust the step and work in a controllable range.",
        "Leaning or failing to finish standing: reduce demand and restore alignment before another rep.",
      ],
      sourceIds: [93],
      videoSourceIds: [93],
      evidence: [
        { sourceId: 93, quote: "in the progression of lunges we start with a step back lunge" },
      ],
      coverage: "reviewed outline",
    },
    doubleClean: {
      purpose: "Practice the hard-style double kettlebell clean and safe return to the ground.",
      setup: [
        "Use a familiar matched pair with enough stance clearance for both bells.",
        "Place bells in front and use the corner grip; do not use a bent barbell-style wrist.",
      ],
      steps: [
        "Hike back with thumbs back and drive through the hips to a stable standing rack.",
        "Keep the catch controlled, wrists aligned and hands from colliding.",
        "Brace in the rack, then reverse the hike to park both bells under control in their starting position.",
      ],
      bracing: [
        "The source cues engaged abs, squeezed glutes and breathing behind the shield in the hard-style catch.",
      ],
      mistakes: [
        "Knuckles colliding: use a lighter familiar pair and rebuild synchronized control.",
        "Dropping the bells: finish and park them under control instead.",
        "Soft-style versus hard-style catch: this page describes only the demonstrated hard-style option.",
      ],
      sourceIds: [365],
      videoSourceIds: [365],
      evidence: [{ sourceId: 365, quote: "set the weights down correctly" }],
      coverage:
        "partial: hard-style transcript outline; paired clearance and catch still require visual verification",
    },
    complexCleanPress: {
      purpose:
        "Combine a familiar single-arm clean and strict press while preserving the rack between components.",
      setup: [
        "Use a familiar light bell and an established clean/press technique.",
        "Pick up with two hands to inspect the rack: forearm vertical, elbow near hip, thumb near collarbone.",
      ],
      steps: [
        "Use the hips to clean the bell into a controlled rack.",
        "Press to controlled lockout without losing trunk position.",
        "Lower fully to the rack before the next clean; park with control and match sides.",
      ],
      bracing: ["The demonstration cues ribs down and glute engagement in the press."],
      mistakes: [
        "Cleaning with the elbow away from the body: rebuild the close, quiet rack.",
        "Starting the next clean before lowering fully: return the elbow near the hip and thumb near collarbone first.",
      ],
      sourceIds: [295],
      videoSourceIds: [295],
      evidence: [{ sourceId: 295, quote: "elbow always comes back to hip" }],
      coverage:
        "partial: combined technique outline; dose/rest are app defaults and visual review remains necessary",
    },
    complexCleanSquatPress: {
      purpose:
        "Combine a familiar single-arm clean, rack squat and press while preserving each component position.",
      setup: [
        "Use a load controlled in every component and review the single-rack squat separately.",
      ],
      steps: [
        "Clean into a secure rack.",
        "Perform the familiar single-rack squat and stand fully.",
        "Press from that rack, lower under control, then repeat and match sides.",
      ],
      bracing: [
        "Keep the rack and trunk controlled through each component. Use familiar breathing rather than rushing the transitions.",
      ],
      mistakes: [
        "Treating goblet-squat experience as proof of single-rack control: review the distinct rack position before combining.",
        "Rushing a weak component: practice it separately; do not raise load through the complex.",
      ],
      sourceIds: [295, 305, 335, 483, 227],
      videoSourceIds: [305, 483, 227],
      evidence: [
        { sourceId: 335, quote: "The single kettlebell version of this" },
        { sourceId: 305, quote: "kettlebell single side rack front squat" },
        {
          sourceId: 483,
          quote: "a clean and you put a squat in the middle and then you do a press",
        },
        { sourceId: 227, quote: "a clean squat press or a clean press squat" },
      ],
      coverage:
        "partial: source-taught sequence; individual technique and transitions require visual review",
      videoRole: "component instruction and combination teaching",
      videoLabels: {
        227: "Using familiar combinations with one weight",
        305: "Single-rack squat technique",
        483: "Monster lifts: clean, squat and press",
      },
    },
    complexDoubleCleanSquatPress: {
      purpose:
        "Combine a controlled double clean, double front squat and press from the same rack.",
      setup: [
        "Use a familiar matched pair; the component skills and double rack must already be established.",
        "Start bells in front, leave handle clearance and hinge to a controlled hike.",
      ],
      steps: [
        "Clean to the double rack.",
        "Squat with controlled rack and knee clearance, then stand fully.",
        "Press from that rack without another intervening clean; lower both bells under control.",
        "Return through the hinge to park in the starting position.",
      ],
      bracing: [
        "The source cues glute engagement at the overhead finish and a stable rack between cycles.",
      ],
      mistakes: [
        "Uncontrolled elbow/knee contact or collapsed rack: practice the separate squat first.",
        "Mixing clean–press–squat with clean–squat–press: keep the chosen sequence consistent in the log.",
        "Dropping the bells: park them with a controlled return.",
      ],
      sourceIds: [335],
      videoSourceIds: [335],
      evidence: [{ sourceId: 335, quote: "It is a clean. It is a squat. It is a press." }],
      coverage:
        "partial: full sequence described in transcript; clearance and transitions need visual confirmation",
    },
    singleRackSquat: {
      purpose:
        "Train the squat while holding one bell in a stable single-side rack; this is distinct from the two-hand goblet squat.",
      setup: [
        "Use two hands initially to establish the rack. Place the corner of the handle in the hand with the handle angled about 45 degrees.",
        "Keep the wrist straight, elbow close to the hip and thumb near collarbone height. Point feet generally forward.",
      ],
      steps: [
        "Descend under control with the rack elbow tracking inside the knee. Use the free hand for initial stabilization if needed.",
        "Keep the chest and trunk controlled; choose an individual comfortable range instead of forcing the source demonstration’s deepest position.",
        "Stand fully, engage quadriceps and glutes, and keep the ribcage controlled. Match repetitions on both sides.",
        "Use the free hand to support the bell and set it down with control.",
      ],
      bracing: [
        "Choose repetitions and load that maintain structure and breathing. The transcript does not establish one mandatory breath cadence.",
      ],
      mistakes: [
        "Bent wrist or flared elbow: rebuild the rack before adding squat depth.",
        "Treating the source’s deepest squat demonstration as compulsory: preserve comfortable range and control.",
        "Increasing repetitions instead of sets changes intensity in this source’s fixed-weight volume example.",
      ],
      sourceIds: [305],
      videoSourceIds: [305],
      coverage: "reviewed outline",
      evidence: [
        {
          sourceId: 305,
          quote: "usually this exercise is done for sets of three to five on each side",
        },
        { sourceId: 305, quote: "instead of adding weight we add sets we do not add reps" },
        { sourceId: 305, quote: "we need to do an equal number of reps on both sides of our body" },
      ],
    },
    doubleClubSwingClean: {
      name: "Double-club swing clean to order",
      gear: "club",
      clubPair: true,
      family: "hinge",
      purpose:
        "Develop the bottom portion of a double-club swipe: coordinated hip-driven swings into a stable double order.",
      setup: [
        "Double-club work comes later than familiar single-arm and two-hand club work in this lesson. Use familiar manageable clubs with clear space outside the body.",
        "Begin about 12–18 inches behind the clubs, feet generally forward. Reach down with thumbs pointing down, then rotate thumbs up and pack the shoulders.",
      ],
      steps: [
        "Hinge into the skiing-like bottom position. Let the clubs swing outside the body while the hips drive the movement.",
        "Pull elbows inward and stop in a controlled double order, rather than a kettlebell rack.",
        "Push, swing, pull and stop deliberately. At the bottom, keep straight arms in line with the body rather than reaching far behind it.",
        "Set the clubs down with the same controlled technique used to pick them up.",
      ],
      bracing: [
        "The source describes lat engagement connecting shoulders to the back. It does not prescribe an exact breathing cadence.",
        "The swing uses the traction-style ice-cream-cone grip; the stop compresses the upper hand with the finger/thumb OK grip.",
      ],
      mistakes: [
        "Wide elbows or elbows tracking behind the body: rebuild a stable, controlled order.",
        "Treating the catch as a double kettlebell rack: review the different grip and order position.",
        "Turning this coordination practice into a high-volume test: the source’s historical instructor test is context, not a prescription.",
      ],
      qualifications: [
        "The source describes this as back-burner coordinated skill practice after familiar swing, snatch or club work, with a couple of sets as an example. The app uses a separate conservative practice dose, not a universal source prescription.",
        "Swing clean precedes double pullovers and their later combination into swipes. These educational connections are not automatically measured technical qualifications.",
        "Automatic training uses explicitly owned matched clubs and conservative app-defined practice doses; the source does not prescribe these exact numbers.",
      ],
      sourceIds: [206],
      videoSourceIds: [206],
      coverage:
        "partial: source-reviewed foundation; visual technique and individual setup verification remain incomplete",
      evidence: [
        { sourceId: 206, quote: "it is the bottom portion of a double Club swipe" },
        { sourceId: 206, quote: "I would make this a back burner movement pattern" },
        {
          sourceId: 206,
          quote:
            "always set the club's down exactly the same way you picked them up with good technique",
        },
      ],
    },
    doubleClubPullover: {
      purpose:
        "Practice a controlled double-club overhead pullover back to double order after extensive familiar club preparation.",
      setup: [
        "This is a later, technically demanding exercise. Review familiar single/two-hand circles, shields, halos and gamma preparation before confirming the app prerequisite.",
        "Set the feet under the shoulders, generally forward, then use a familiar double swing clean into order.",
      ],
      steps: [
        "Keep the glutes engaged and the pelvis controlled as both clubs move behind the head.",
        "Minimize elbow flare, keep the elbows pointing forward and use the lats to return to a close double order.",
        "Stay within controlled individual range. Stop if pelvic alignment, comfort or grip changes.",
      ],
      bracing: [
        "Maintain glute and lower-trunk engagement; do not dump the lower back when the clubs go behind you.",
        "The source does not establish a mandatory breath cadence for every repetition.",
      ],
      mistakes: [
        "Letting the pelvis tip as the glutes relax: stop and review the earlier preparations.",
        "Flared elbows or forcing range: reduce demand and return to familiar technique.",
      ],
      sourceIds: [205],
      videoSourceIds: [205],
      evidence: [
        {
          sourceId: 205,
          quote:
            "you definitely should have done inside circles outside circles single hand and two hand",
        },
        { sourceId: 205, quote: "we keep our glutes tight the entire time" },
      ],
      coverage:
        "partial: transcript-reviewed outline; overhead clearance and technique require visual review",
    },
    doubleClubTechnicalSwipe: {
      purpose:
        "Combine the double swing clean and pullover as a four-count technical swipe with deliberate stops.",
      setup: [
        "Confirm familiar component technique, extensive club preparation and current practice before combining.",
        "Use clear space, a familiar matched pair and generally forward feet around shoulder width.",
      ],
      steps: [
        "Hinge and swing into order, then stop.",
        "Perform the familiar pullover, return to order and stop.",
        "Count swing, stop, pullover, stop as one complete technical repetition.",
        "Keep controlled alignment and park the clubs with the same control as pickup.",
      ],
      bracing: [
        "The source describes a forced exhale at each technical count, allowing the inhale between exhales.",
        "Maintain glute engagement through the top phase and controlled trunk alignment.",
      ],
      mistakes: [
        "Skipping the middle stops or losing wrist alignment: return to component practice.",
        "Continuing with back pain or uncontrolled overhead range: stop and reassess; do not treat discomfort as progress.",
      ],
      sourceIds: [207, 206, 205],
      videoSourceIds: [207],
      evidence: [
        { sourceId: 207, quote: "technical is what we're going to do is a four count" },
        { sourceId: 207, quote: "swing stop pull over stop" },
        {
          sourceId: 207,
          quote: "practice your technical swipe so that you can get to your performance swipe",
        },
      ],
      coverage:
        "partial: transcript-reviewed four-count version; performance version and visual technique validation remain incomplete",
      qualifications: [
        "The transcript later calls the four-count version performance in one sentence, inconsistent with its earlier technical/performance distinction. This lesson follows the explicit four-count technical explanation, not the ambiguous sentence.",
        "The source mentions a set of 100 as a performance context, not a beginner target or app qualification.",
      ],
    },
    bearCrawl: {
      purpose:
        "Travel on hands and feet with opposite-limb coordination, using controlled timed practice rather than a maximal endurance test.",
      setup: [
        "Begin in a comfortable kneeling/child-position setup.",
        "Tuck toes and move toward a comfortable down-dog-like position; do not force hamstring range.",
      ],
      steps: [
        "Move an opposite hand and foot forward with controlled support.",
        "Travel only as far as the surface and technique safely allow.",
        "Stop or return to stationary practice when support or coordination changes.",
      ],
      bracing: [
        "The source describes cross-body stabilization. Exact breathing timing is not specified.",
      ],
      mistakes: [
        "Forcing straight knees or short hand/foot distance: keep a comfortable individual range.",
        "Using an unsafe surface: choose clear stable ground and protect hands as appropriate.",
      ],
      sourceIds: [87, 88, 554],
      videoSourceIds: [87],
      evidence: [
        { sourceId: 87, quote: "opposite hand opposite leg" },
        { sourceId: 88, quote: "30 seconds of work 30 seconds of break" },
        {
          sourceId: 554,
          quote:
            "anything above 90 seconds of quadruped movement on the ground in one direction starts to get very very hard on most people",
        },
      ],
      coverage: "reviewed outline",
      name: "Bear crawl",
      gear: "bodyweight",
      bodyweight: true,
      family: "ground",
      qualifications: [
        "The source presents bear crawl before cat crawl. This is a teaching relationship, not automatic skill certification.",
        "Four minutes under tension followed by one minute rest is a source example, not a beginner default or a workout assigned here.",
        "Strength Lab applies a 30/30 learning structure with 2–4 bouts to this movement. The pairing, endpoints and advancement/recovery thresholds are app adaptations; longer source examples do not trigger automatic progression.",
      ],
    },
    catCrawl: {
      purpose:
        "Low-knee quadruped travel, taught as a more demanding extension of bear-crawl coordination.",
      setup: [
        "Start on hands and knees with toes tucked.",
        "Hover knees around one to two inches from the ground only while comfortable and controlled.",
      ],
      steps: [
        "Keep the spine approximately parallel to the floor and knees around a right angle.",
        "Move opposite hand and leg, maintaining the low knee hover.",
        "Use a short controlled practice period; return to grounded support when position fails.",
      ],
      bracing: [
        "Maintain stable trunk support; the transcript does not establish a universal breath pattern.",
      ],
      mistakes: [
        "Knees rising high or trunk losing position: return to stationary/earlier practice.",
        "Treating advanced rails, stairs or height examples as entry practice: remain on safe ground.",
      ],
      sourceIds: [82, 88, 554],
      videoSourceIds: [82],
      evidence: [
        { sourceId: 82, quote: "Whatever time under tension you do to start this movement" },
        { sourceId: 88, quote: "30 seconds of work 30 seconds of break" },
        {
          sourceId: 554,
          quote:
            "anything above 90 seconds of quadruped movement on the ground in one direction starts to get very very hard on most people",
        },
      ],
      coverage: "reviewed outline",
      name: "Cat crawl",
      gear: "bodyweight",
      bodyweight: true,
      family: "ground",
      qualifications: [
        "The source discusses a four-minute goal, one-minute work/rest examples, and 60% of an observed controlled duration. These are contexts, not one universal dose.",
        "No baseline test or automatic 60% calculation is added by this lesson. Bear-crawl teaching is earlier context; eligibility is not automatically granted.",
        "Strength Lab applies a 30/30 learning structure with 2–4 bouts to this movement. The pairing, endpoints and advancement/recovery thresholds are app adaptations; longer source examples do not trigger automatic progression.",
      ],
    },
    doubleClubInside: {
      purpose: "Alternate inside circles while controlling a separate club in each hand.",
      setup: [
        "Use familiar light clubs in clear space and an established order position.",
        "Keep forearms vertical and a strong wrist; establish control before moving either club.",
      ],
      steps: [
        "Make the inside circle on one side while limiting unintended movement of the other club.",
        "Return to a controlled stop and regain balance before alternating.",
        "Match the sides and stop when the held club can no longer be stabilized.",
      ],
      bracing: [
        "The source describes radiating trunk tension and glute involvement as one club stops and the other accelerates.",
      ],
      mistakes: [
        "Letting the held club wobble or escape: lower demand and rebuild control.",
        "Treating two clubs as equivalent to two hands on one club: these are different coordination demands.",
      ],
      sourceIds: [147],
      videoSourceIds: [147],
      evidence: [{ sourceId: 147, quote: "double Club is always the hardest" }],
      coverage:
        "partial: transcript-reviewed alternating pattern; visual technique and held-club control verification remain incomplete",
      name: "Double-club alternating inside circles",
      gear: "club",
      clubPair: true,
      family: "rotation",
      qualifications: [
        "The source places double-club work after single/two-hand experience and calls it more complex. It does not establish a universal two-year waiting rule.",
        "Strength Lab uses a separate opt-in skill-practice block, owned matched club pairs and app-defined set/rest limits. Kettlebell pairs do not qualify as club equipment.",
        "Three reps per side, two-to-four sets and 90-second rests are an app skill-practice adaptation. No universal dose, two-year waiting rule or automatic hypertrophy progression is inferred.",
      ],
    },
    doubleClubOutside: {
      purpose:
        "Alternate outside circles with two clubs while maintaining a controlled double order position.",
      setup: [
        "Review familiar double inside-circle control first.",
        "Establish vertical forearms, controlled wrists and feet generally forward; do not collapse the rack or flare the ribs.",
      ],
      steps: [
        "Rotate and perform one outside circle while stabilizing the held club.",
        "Return to a stable catch before the other side.",
        "Keep transitions controlled; reduce demand when the held club wobbles.",
      ],
      bracing: ["The source cues ribs down, glute engagement and stable lower-trunk tension."],
      mistakes: [
        "Overtracking or letting the held club tip: rebuild the movement with lighter familiar tools.",
        "Confusing numerical bodybuilding examples with a beginner prescription: the assigned skill-practice dose is an app adaptation, not that full program.",
      ],
      sourceIds: [151],
      videoSourceIds: [151],
      evidence: [
        {
          sourceId: 151,
          quote: "the double outside circle is harder than the double inside circle",
        },
      ],
      coverage:
        "partial: transcript-reviewed alternating pattern; visual technique and held-club control verification remain incomplete",
      name: "Double-club alternating outside circles",
      gear: "club",
      clubPair: true,
      family: "rotation",
      qualifications: [
        "The source describes outside as harder than inside. The app pairs that teaching order with explicit technique confirmation and recent practice; repetitions alone do not certify technique.",
        "The source discusses minute-long light bouts and 3/5/6–8 rep examples with different aims; these are not universal doses or an automatic body-building program.",
        "Three reps per side, two-to-four sets and 90-second rests are an app skill-practice adaptation. Source #151 discusses several strength/bodybuilding examples; no universal dose, two-year waiting rule or automatic hypertrophy progression is inferred.",
      ],
    },
    kneeSlidingPlank: {
      purpose:
        "Develop controlled core engagement while moving between child-position reach and knee-supported low-plank positions.",
      setup: [
        "Use a clear, comfortable surface for hands, elbows and knees. Begin standing and lower under control.",
        "Find hand distance with a comfortable child-position reach; start the supported version with knees and tops of feet down.",
      ],
      steps: [
        "Slide forward with eyes toward the floor and a controlled, nearly constant head height.",
        "Let the elbows touch and then lift as hands come beneath shoulders, keeping elbows close.",
        "At extension, engage the glutes, tuck the tailbone and keep the abdomen engaged.",
        "Reverse with elbow contact, then straighten the arms in the rear position. Return to standing with control when finished.",
      ],
      bracing: [
        "Exhale at the front where the greatest tension is sought; maintain glute and abdominal engagement.",
      ],
      mistakes: [
        "Rising and falling instead of sliding at controlled height: slow down and return to supported range.",
        "Omitting the glute squeeze or flaring elbows: reduce the demand and rehearse the sequence.",
      ],
      sourceIds: [86],
      videoSourceIds: [86],
      evidence: [
        {
          sourceId: 86,
          quote:
            "our nose is going to stay the same distance away from the ground on the way out and on the way back",
        },
        { sourceId: 86, quote: "exhale where you want to have the most tension" },
      ],
      coverage: "reviewed outline",
      qualifications: [
        "The captions include an inconsistent toe cue. This lesson follows the explicitly described initial supported setup, while the toe-tucked knee-hover progression is distinguished in #94.",
        "The app selects 2–4 sets of 3 reps and 60-second rest as practice defaults; #86 does not prescribe those numbers.",
      ],
    },
    hoverSlidingPlank: {
      purpose:
        "Extend the supported sliding plank by hovering the knees on the outbound portion, then lowering them for the return.",
      setup: [
        "Confirm the supported sliding pattern first. Use comfortable low kneeling and reach out to establish hand distance.",
        "Tuck toes and push back with the arms so the knees lift slightly without forcing range.",
      ],
      steps: [
        "From the rear hover, touch elbows and slide forward under control.",
        "At extension, keep elbows close, engage glutes and tuck the tailbone.",
        "Without collapsing the trunk, place the knees down and return through elbow contact.",
        "Reset toes and repeat deliberately.",
      ],
      bracing: [
        "Retain the earlier trunk and glute engagement; the hover adds complexity rather than permission to lose alignment.",
      ],
      mistakes: [
        "Rushing and missing the knee-down return: rehearse slowly or use the supported version.",
        "Sagging at extension: reduce demand and regain the basic sequence.",
      ],
      sourceIds: [94, 86],
      videoSourceIds: [94],
      evidence: [
        {
          sourceId: 94,
          quote:
            "lift our knees up when we're in the child's pose at the back slide forward put our knees on the ground then slide back",
        },
        { sourceId: 94, quote: "so it's hard on the way out easy on the way back" },
      ],
      coverage: "reviewed outline",
      qualifications: [
        "Knee-hover height and depth are individual technique context, not an automatic target.",
        "Explicit skill confirmation and recent-practice counts are app safeguards. No repetitions automatically certify technique.",
        "Rep/set/rest numbers and planning seconds are app choices; further circular and traveling versions remain unimplemented.",
      ],
    },
    bodyweightRow: {
      purpose:
        "Practice horizontal pulling with bent knees and a stable bar as preparation for more demanding pulling.",
      setup: [
        "Use a secured, load-appropriate stable bar that cannot roll or move off its support. Record its actual height in Settings; no universal height is prescribed.",
        "Lie beneath the bar, use consistent wide hand marks and place feet flat with knees bent. Adjust foot placement for a familiar controlled position.",
      ],
      steps: [
        "Engage glutes and abdomen to keep the hips from sagging.",
        "Pull toward the middle of the chest with controlled movement.",
        "Lower with control, retaining the chosen bar height, leg position and repeatable foot placement.",
      ],
      bracing: [
        "Keep knee, hip and shoulder alignment controlled, glutes engaged and ribcage controlled. The source does not establish one mandatory breath cadence.",
      ],
      mistakes: [
        "Sagging hips: reduce demand and regain the supported line.",
        "Comparing different heights or bent/straight-leg work as the same intensity: record setup changes and do not infer progression from rep count alone.",
        "Using an unsecured or rolling bar: do not begin.",
      ],
      sourceIds: [89],
      videoSourceIds: [89],
      coverage: "reviewed outline",
      evidence: [
        { sourceId: 89, quote: "the lower the bar the harder it is" },
        { sourceId: 89, quote: "no saggy hips" },
        { sourceId: 89, quote: "rep count is entirely up to the athlete" },
        { sourceId: 89, quote: "the 80% should be 2/3 of the volume of the 60% day" },
        { sourceId: 89, quote: "after four to 6 weeks you could retest your Max" },
      ],
      qualifications: [
        "The source describes bent-to-straight legs and elevated feet as ways to change demand. Automatic prescriptions currently use bent knees only.",
        "The optional row 60%/80% profile uses the source rep fractions and two-thirds volume relationship. Whole-rep/whole-set rounding, a conservative user-reviewed baseline, paired clean-exposure gates, set endpoints, 90-second rests and rolling scheduling are app choices. The source two-days-each weekly example and optional 4–6-week maximum retest are not imposed. No maximum test is requested.",
        "The selected five-rep, two-to-four-set, 90-second-rest practice is an app adaptation, as are setup matching and qualification thresholds.",
        "Bar height and leg position are tracked, but the user must also keep grip, foot placement and range repeatable. The app cannot measure actual body angle or certify apparatus safety.",
      ],
    },
    boxStepUp: {
      sourceIds: [97],
      videoSourceIds: [97],
      videoRole: "instruction",
      coverage: "reviewed outline",
      setup: [
        "Begin without external load on a stable, non-slip platform that cannot tip. Use a familiar low height that allows controlled stepping; record the actual height in Settings.",
        "Check overhead clearance before the first ascent. The source demonstrates 20/24/30-inch box faces but explicitly says many people need a lower starting step; those are not universal targets.",
      ],
      bracing: [
        "Stand all the way up, engage the glutes and control the ribcage and trunk. Lower the platform if you cannot retain controlled alignment.",
        "The transcript does not specify a breathing cadence; do not infer one from the rep counter.",
      ],
      mistakes: [
        "Noisy, uncontrolled descent: reduce demand and regain slow deceleration.",
        "Leaning onto the thigh or powering through lost trunk alignment: lower the step instead of increasing height.",
        "Unequal lead-leg practice: record actual counts on each side; extra work on the stronger side does not establish balanced progression.",
      ],
      evidence: [
        { sourceId: 97, quote: "step one of training step ups is always do it without weight" },
        { sourceId: 97, quote: "of course do an equal number of reps on the other side" },
        { sourceId: 97, quote: "take the height of your box back down" },
      ],
      purpose:
        "Practice equal lead-leg stepping and controlled ascent/descent before considering loaded or more complex stepping.",
      steps: [
        "Step onto the platform with one lead leg, bring the second foot up and stand fully.",
        "Step down with control rather than dropping noisily.",
        "Change lead and repeat on the opposite side. Count one complete up/down sequence as one repetition for that lead leg; match both sides.",
      ],
    },
    staticStepUp: {
      sourceIds: [97],
      videoSourceIds: [97],
      videoRole: "instruction",
      coverage: "reviewed outline",
      setup: [
        "Begin without external load on a stable, non-slip platform that cannot tip. Use a familiar low height that allows controlled stepping; record the actual height in Settings.",
        "Check overhead clearance before the first ascent. The source demonstrates 20/24/30-inch box faces but explicitly says many people need a lower starting step; those are not universal targets.",
      ],
      bracing: [
        "Stand all the way up, engage the glutes and control the ribcage and trunk. Lower the platform if you cannot retain controlled alignment.",
        "The transcript does not specify a breathing cadence; do not infer one from the rep counter.",
      ],
      mistakes: [
        "Noisy, uncontrolled descent: reduce demand and regain slow deceleration.",
        "Leaning onto the thigh or powering through lost trunk alignment: lower the step instead of increasing height.",
        "Unequal lead-leg practice: record actual counts on each side; extra work on the stronger side does not establish balanced progression.",
      ],
      evidence: [
        { sourceId: 97, quote: "step one of training step ups is always do it without weight" },
        { sourceId: 97, quote: "of course do an equal number of reps on the other side" },
        { sourceId: 97, quote: "take the height of your box back down" },
      ],
      purpose:
        "Practice controlled stepping while keeping one foot planted, reducing foot-placement variables.",
      steps: [
        "Place one foot on the platform pointing generally forward; keep that foot in the same position throughout the side.",
        "Drive up, straighten the working leg and engage the glute while keeping the trunk controlled.",
        "Lower slowly and use a light toe tap with the trailing foot to regain position. The source also demonstrates a float, but the app does not automatically prescribe that harder option.",
        "Complete the same number of controlled repetitions with the other foot planted.",
      ],
    },
    doubleDeadlift: {
      purpose:
        "Practice controlled paired-kettlebell lifting as preparation for a familiar double swing.",
      setup: [
        "Review the paired-bell lesson and its substantial single-bell preparation context before beginning. A short app evidence window does not certify this experience.",
        "Use a manageable familiar matched pair and a stable stance wide enough to clear both bells. Record load per bell; total external load is twice that amount.",
      ],
      steps: [
        "With both bells between the feet, hinge to take a controlled grip.",
        "Stand fully with the trunk controlled, legs straight and glutes engaged.",
        "Return the bells with a controlled hinge; practice the vertical lift before adding a ballistic swing.",
      ],
      bracing: [
        "Maintain abdominal and glute engagement rather than arching the lower back or shrugging the shoulders.",
      ],
      mistakes: [
        "Choosing the same per-bell load as a familiar single bell doubles total load; review a lighter familiar pair explicitly.",
        "Dropping the bells or losing control on set-down: stop and revisit the controlled lift.",
        "Treating two recent workouts as proof of paired-bell readiness: explicit experience and technique confirmation remain separate.",
      ],
      sourceIds: [142],
      videoSourceIds: [142],
      videoRole: "instruction",
      coverage: "reviewed outline",
      evidence: [
        { sourceId: 142, quote: "we always work on the deadlift before we introduce the swing" },
        {
          sourceId: 142,
          quote: "set the bells down in the exact same position as you pick them up",
        },
        {
          sourceId: 142,
          quote: "most people need to go to lighter weights when they go to double bels",
        },
      ],
    },
    doubleSwing: {
      purpose:
        "Practice a controlled hip-driven swing with two familiar kettlebells after paired deadlift preparation.",
      setup: [
        "Establish substantial single-bell swing, hand-change, clean and press experience; review the source preparation context and confirm paired technique separately.",
        "Choose a familiar matched pair, generally lighter per bell than single-bell work, with sufficient stance and swing clearance. Do not calculate a compulsory starting load from the source example.",
        "Begin with both bells in front and a controlled hinge. Use the thumbs-back version taught for this introduction.",
      ],
      steps: [
        "Hike the bells back and drive through the hips to stand fully with grounded heels.",
        "Keep the lats engaged and let hip drive move the bells; stop at or below shoulder height while retaining ribcage control.",
        "Hinge on the return and park both bells under control in the starting position.",
      ],
      bracing: [
        "Keep the abdominal wall engaged, ribs controlled and glutes active at the top. The source demonstrates inhaling at the bottom and exhaling at the top.",
      ],
      mistakes: [
        "Thumbs-up sport technique is not the introductory variant taught here.",
        "Bent knees at the top, backward arching or rib flare: reduce demand and revisit the standing/hinge pattern.",
        "Straightening the legs to reach the floor during parking or dropping the bells: use the same controlled return as the start.",
        "Automatic high-rep or heavy-pair jumps: the source describes long preparation and small equipment-dependent increments, not a universal starting dose.",
      ],
      sourceIds: [142],
      videoSourceIds: [142],
      videoRole: "instruction",
      coverage: "reviewed outline",
      evidence: [
        { sourceId: 142, quote: "we always work on the deadlift before we introduce the swing" },
        {
          sourceId: 142,
          quote: "set the bells down in the exact same position as you pick them up",
        },
        {
          sourceId: 142,
          quote: "most people need to go to lighter weights when they go to double bels",
        },
      ],
    },
    handToHandSwing: {
      purpose:
        "Practice alternating hand changes while the trunk controls rotation during a familiar single-kettlebell swing.",
      setup: [
        "Establish a comfortable controlled two-hand swing first, using a familiar manageable bell and clear space.",
        "Review the demonstrated hand change before confirming the separate skill. The app does not prescribe overhead hand changes.",
      ],
      steps: [
        "Begin with the reviewed two-hand swing pattern: hinge back with grounded heels and supported shoulders.",
        "For the hand-change version, begin with the thumb pointing back, stand and turn the thumb up for the demonstrated change to the other hand.",
        "Continue alternating hands with a controlled trunk. In the app, count each swing for the hand that drives it and match the counts on both sides.",
        "Finish and park the bell with the same controlled technique used at the start.",
      ],
      bracing: [
        "Maintain trunk control as one hand takes the load; the source discusses cross-body stabilization and resisting rotation.",
        "This transcript does not specify a compulsory breathing cadence. Retain familiar controlled breathing rather than inventing a new timed breath sequence.",
      ],
      mistakes: [
        "Uncontrolled release or reaching awkwardly to force a change: stop, review the video and return to the familiar two-hand swing.",
        "Hurrying the set-down or dropping the bell on the last rep: finish with the same control as the first rep.",
        "Counting five swings total as five per hand: the app prescribes and records actual driving-hand counts separately; five per hand means ten alternating swings.",
        "Repetitions do not certify release/catch technique. Text and app confirmations do not replace reviewing the demonstrated hand path.",
      ],
      sourceIds: [185],
      videoSourceIds: [185],
      videoRole: "instruction",
      coverage: "reviewed outline",
      evidence: [
        { sourceId: 185, quote: "hand-to-hand means it was going from one hand to the other hand" },
        { sourceId: 185, quote: "starting thumb points back stand up thumb goes up change hands" },
        {
          sourceId: 185,
          quote:
            "finish it the same way you started good technique pick up good technique put down",
        },
      ],
    },
    singleArmSwing: {
      purpose:
        "Practice the introductory single-arm hip-driven swing with controlled trunk and grip, separately on each side.",
      setup: [
        "Review a familiar two-hand swing and the #67 demonstration before confirming the separate single-arm skill. Use a manageable familiar bell and clear space.",
        "Turn the handle perpendicular to the body line, step back about 12–18 inches as demonstrated, and take the handle corner with the thumb down/back. Individual setup still needs technique review.",
      ],
      steps: [
        "Drive the shoulder away from the ear to engage the lat. Hike back and begin with small swings.",
        "Stand with hip and leg drive, squeeze the glutes and control the rib cage. Keep the introductory arm path low, about 45 degrees, rather than lifting with the shoulder.",
        "On the return, hinge with the forearm tracking against the inside of the thigh as demonstrated.",
        "Track the bell forward and park gently in its starting position. Repeat on the other side; do not change hands in the air for this movement.",
      ],
      bracing: [
        "Inhale down and exhale up in the introductory lesson; keep the shoulder supported and trunk controlled.",
        "The hard-style introduction and soft-style double-dip endurance swing are different skills. This app does not prescribe the latter or its breathing patterns.",
      ],
      mistakes: [
        "Thumb-up technique is not the introductory variation. Review the demonstrated thumb-down/back grip rather than changing it to chase more reps.",
        "Lifting the arm too high and raising the rib cage, or swinging below the demonstrated thigh contact: stop and review the introductory positions.",
        "Rushed parking, deteriorating grip or trunk control: stop the set and record only actual work.",
        "Five per side means ten total; missing or unequal side counts cannot advance this independent cycle.",
      ],
      sourceIds: [67, 446],
      videoSourceIds: [67],
      videoRole: "instruction",
      coverage: "reviewed outline",
      evidence: [
        {
          sourceId: 67,
          quote:
            "this is an introduction to the single arm swing think of this as a baby single arm swing",
        },
        { sourceId: 67, quote: "inhale down exhale up" },
        { sourceId: 67, quote: "track it out in front of you to set it down gently" },
        { sourceId: 446, quote: "they are two separate athletic skills" },
      ],
    },
    clubInsideIntro: {
      sourceIds: [596],
      videoSourceIds: [596],
      videoRole: "instruction",
      coverage: "reviewed outline",
      purpose:
        "Practice standing tall, balancing and rotating with a familiar very light single club in the introductory #596 context.",
      setup: [
        "Use a very light familiar owned club and clear swing space. Begin with the elbow close and the forearm near a right angle.",
        "Point feet forward and use a comfortable knee position; stop if the setup is painful.",
      ],
      steps: [
        "Start with your weaker hand. Move toward the center line: push, swing, pull and catch; establish balance on each rep.",
        "Stand tall through the rotation rather than bending forward to catch.",
        "Change hands under control after five reps; match five with the other hand without parking between sides.",
      ],
      bracing: ["Keep the elbow close and the wrist in a controlled position."],
      mistakes: [
        "Avoid turning the feet far out, catching with a poorly positioned wrist, or bending forward instead of staying tall.",
        "Stop when control deteriorates; the source advocates beginning light, not forcing the heaviest implement.",
      ],
      evidence: [
        { sourceId: 596, quote: "we are going to start with four sets of five on each hand" },
        { sourceId: 596, quote: "we are not going to set the club down in between each side" },
        { sourceId: 596, quote: "we are going to start with our weak side" },
      ],
    },
  },
  links: [
    {
      from: "deadlift",
      to: "swing",
      dimension: "complexity",
      sourceIds: [704, 299],
      label: "From controlled hinge to ballistic swing; educational link, not automatic clearance",
    },
    {
      from: "getupHipPass",
      to: "getup",
      dimension: "complexity",
      sourceIds: [324],
      label: "Add the full get-up after reviewing the remaining skills; no automatic clearance",
    },
    {
      from: "clean",
      to: "press",
      dimension: "combination",
      sourceIds: [295],
      label: "Clean and press combination lesson; each component keeps its own training rules",
    },
    {
      from: "bearCrawl",
      to: "catCrawl",
      dimension: "complexity",
      label: "Reviewed quadruped teaching sequence; not an automatic training gate",
      sourceIds: [87, 82],
    },
    {
      from: "doubleClubInside",
      to: "doubleClubOutside",
      dimension: "complexity",
      label: "Reviewed double-club teaching sequence; instruction only",
      sourceIds: [151],
    },
    {
      from: "squat",
      to: "singleRackSquat",
      dimension: "complexity",
      label:
        "Rack-squat teaching builds on squat preparation; the practice gate is an app decision",
      sourceIds: [305],
    },
    {
      from: "singleRackSquat",
      to: "complexCleanSquatPress",
      dimension: "combinations",
      label: "Distinct rack-squat component; recent practice required by the app",
      sourceIds: [305, 335],
    },
    {
      from: "doubleClubSwingClean",
      to: "doubleClubPullover",
      dimension: "complexity",
      label: "Later overhead component; extensive preparation and explicit confirmation required",
      sourceIds: [205, 206],
    },
    {
      from: "doubleClubPullover",
      to: "doubleClubTechnicalSwipe",
      dimension: "combinations",
      label: "Four-count combination of reviewed components",
      sourceIds: [207],
    },
    {
      from: "boxStepUp",
      to: "staticStepUp",
      dimension: "complexity",
      label: "Alternative unloaded stepping pattern, not a mandatory advancement ladder",
      sourceIds: [97],
    },
    {
      from: "doubleSwing",
      to: "doubleClean",
      dimension: "complexity",
      label:
        "Source teaching sequence toward double cleans; existing clean admission gates remain unchanged",
      sourceIds: [142, 365],
    },
    {
      from: "handToHandSwing",
      to: "doubleSwing",
      dimension: "complexity",
      label:
        "Part of broader single-bell preparation; not direct automatic admission to paired swings",
      sourceIds: [142, 185],
    },
    {
      from: "singleArmSwing",
      to: "handToHandSwing",
      dimension: "complexity",
      label: "Different single-bell skills; neither log grants the other movement progression",
      sourceIds: [67, 185, 446],
    },
  ],
  sources: {
    67: {
      id: 67,
      title: "Basic Kettlebell instruction 9 - intro to single arm swing",
      url: "https://www.youtube.com/watch?v=ejPpyLKZ1L4",
      sha256: "479d9fef3f191f74301dd8672db978ac59386c62557964e17a1cf353cdd922bf",
      timestamps: null,
    },
    82: {
      title:
        "Body Weight Training - Cat Crawl - a total body athletic developer that requires no equipment",
      url: "https://www.youtube.com/watch?v=psv4ntPIBEo",
      sha256: "7364feebc109eb0bf66c68eefdd319cfbb2a16b3c18d5ecf94ac345d9e0bd7f7",
      timestamps: null,
    },
    84: {
      id: 84,
      title:
        "Body Weight training - the 2 hand Hip Drop - fundamental getup movement for martial artists",
      url: "https://www.youtube.com/watch?v=ugp8XuBIbRE",
      sha256: "7f07d0cb01ddb36cd81ab07043adb931990228f01eae6ecf93cf22daec77b87c",
      timestamps: null,
    },
    85: {
      title:
        "Body weight 101 program integration with swing and strong and fit mill squat program - design talk",
      url: "https://www.youtube.com/watch?v=Sb0byJSPDoE",
      sha256: "c346045f067510b8f03798fd56b593cb90dc9ad733f8c8fb8b796bc90045c767",
      timestamps: null,
    },
    86: {
      title: "Body weight training - Knee Sliding Plank",
      url: "https://www.youtube.com/watch?v=Gxju7vyTyDk",
      sha256: "10d8e4cddaf2b4684d13d950148efb890e024daa66bc8c7e2f027ca792b9b554",
      timestamps: null,
    },
    87: {
      title: "BodyWeight Training - Bear Crawl Quadruped Movement",
      url: "https://www.youtube.com/watch?v=ViOYzK9ztq0",
      sha256: "db301dc38db3fffbd19ae34832b01962940a64862fc2d50b8e69a0db27ae7447",
      timestamps: null,
    },
    88: {
      title:
        "Bodyweight 101 program - 4th metabolic training timing protocol bonus and how to integrate it",
      url: "https://www.youtube.com/watch?v=xS_VaAI0YvE",
      sha256: "6756874a69450163195637d99600f775a17b1184423883f62676d097d9771209",
      timestamps: null,
    },
    89: {
      title: "Bodyweight Bar Horizontal rows.  a pull up regression",
      url: "https://www.youtube.com/watch?v=116pizAOTH0",
      sha256: "8b3f1b37bf0af9f81fcbdd1e377c791e036b73a08652b7c6a3062fa76868038b",
      timestamps: null,
    },
    91: {
      title: "Bodyweight Fundaments - Bodyweight Squat",
      url: "https://www.youtube.com/watch?v=pRacPxOvzho",
      sha256: "f32d2180af2fe4b1cd5def6c0bb149f20c5f261ed37168d901a4434e07958d64",
      timestamps: null,
    },
    93: {
      title: "Bodyweight Training - Step Back Lunge",
      url: "https://www.youtube.com/watch?v=NPBYp74XiPo",
      sha256: "0b1878b826efe2f9d802af1a82f974321f9490581b6d6a2d844f388690e5173e",
      timestamps: null,
    },
    94: {
      title: "Bodyweight Training - focus on getup breakdowns - knee sliding plank version 2.",
      url: "https://www.youtube.com/watch?v=47uE3miwZgU",
      sha256: "1094a5605eefec2ce92f7ba28141e92d356ba6cbbe040c462d3180968d009ff0",
      timestamps: null,
    },
    97: {
      title: "Bodyweight box step up",
      url: "https://www.youtube.com/watch?v=gF9mAgwFV0U",
      sha256: "3cc0f59ca11bb70ee78d54f47d03593dda2f831fd0dc9370bb93a4a0a984994c",
      timestamps: null,
    },
    98: {
      id: 98,
      title: "Bodyweight getup basics - single arm Hip Drop",
      url: "https://www.youtube.com/watch?v=wfszVa3YpNc",
      sha256: "463b6292da054f214b6e813b987c7ea4eb484efa5df6cfc69a0cace5e4b4b848",
      timestamps: null,
    },
    100: {
      id: 100,
      title: "Bodyweight training - Bear Squat - building the foundation for fighters getups",
      url: "https://www.youtube.com/watch?v=7nP5m_8ig-A",
      sha256: "0169534d972db7ef896dffe24b4e888b2127b95cfd8c21317537d9a2eca49fe1",
      timestamps: null,
    },
    120: {
      id: 120,
      title:
        "Clean and Press and Double Front Squat - some very nerdy trainer nerd math and program design",
      url: "https://www.youtube.com/watch?v=UoY6GcHG8eQ",
      sha256: "34857acf53fe4bd11fa2c9daadcd84531f18503621615b48e692457035c0e237",
      timestamps: null,
    },
    142: {
      title:
        "Develop Your Glutes with the Double Kettlebell Swing â€” No Barbells Required - Kettlebell 60",
      url: "https://www.youtube.com/watch?v=P5IFTJySA_s",
      sha256: "e99e4341bf2de191289a8273d0bd28ca3a27b288d85e9204d7fa4969e4dc5960",
      timestamps: null,
    },
    147: {
      title: "Double Heavy Club - Alternating Inside Circles - double club series",
      url: "https://www.youtube.com/watch?v=GP_7J_ncdBc",
      sha256: "5ab144f56377bb8aa235bd9be8fad3120fac9ca9a94b7c3ae753dd118ffb5970",
      timestamps: null,
    },
    151: {
      title: "Double Heavy Clubs - Alternating outside Circles - Double club series 3",
      url: "https://www.youtube.com/watch?v=5kSlzeUzVUU",
      sha256: "c947cb242ccda450f3dc5049f34d64f8b41dfaacd057d7b36e7ae2fc89720b1e",
      timestamps: null,
    },
    152: {
      id: 152,
      title: "Double Kettlebell Clean and Press - Double Kettlebell Series.",
      url: "https://www.youtube.com/watch?v=3OaK-lDtCY4",
      sha256: "e65354c613b8037484218baf1ce9d7b3a33322391ecf04aa57b6b2bfd5cb1da6",
      timestamps: null,
    },
    185: {
      title: "Hand to Hand Kettle Bell Swing",
      url: "https://www.youtube.com/watch?v=FCcKJ78k7mQ",
      sha256: "cb772a4279180cf3710d7e11f9a169c5db683011da4dc8df792f6b946412a07f",
      timestamps: null,
    },
    186: {
      id: 186,
      title: "Hard Core Squats Everyone Should Learnâ€”Kettlebell 68 Double Clean To Front Squat",
      url: "https://www.youtube.com/watch?v=R3s6Wb_ApHM",
      sha256: "6d40d79cc9aab3b584cec46154ee961ed7613267d4324c3486b2534f4264bf4a",
      timestamps: null,
    },
    205: {
      title: "Heavy Club Double Pullover - Double club series - Lots of abs",
      url: "https://www.youtube.com/watch?v=d6x6YACiUx8",
      sha256: "ad2bab8e61531486154080e0cb1ec458468a7c2039d72880e879495f9c134dab",
      timestamps: null,
    },
    206: {
      title:
        "Heavy Club Double Swing Clean - foundational move - its looks like an arm exercise but its way more",
      url: "https://www.youtube.com/watch?v=XRyFEfRbHYY",
      sha256: "34b3760732918564b879d93b825f615a70aba4a3c49816f6684fe81c6bcba8de",
      timestamps: null,
    },
    207: {
      title: "Heavy Club Double Swipe - heavy club foundations - double club series",
      url: "https://www.youtube.com/watch?v=Ec7n3S5G3Ko",
      sha256: "e6dcf17873452ed1e37a794acb5261d558c855396141feb2691d029f90011909",
      timestamps: null,
    },
    214: {
      id: 214,
      title: "Heavy Club Exercises - 2 Hand Shield Cast",
      url: "https://www.youtube.com/watch?v=oBdXsknqSEM",
      sha256: "862333fd9a638cd1b959d177e1ef6cc68e31ac3b01996e1d84c67cb7378f265b",
      timestamps: null,
    },
    222: {
      id: 222,
      title:
        "Heavy Club Swinging 9 - 2 hand shield cast - essential for every athlete for a lifetime of Gains",
      url: "https://www.youtube.com/watch?v=W-iHvrjn72k",
      sha256: "520c1f3d7f7b2ef3d23d3307b9aecd0b0022d8dd935f515a5302b07fb3d9a612",
      timestamps: null,
    },
    227: {
      title: "Heavy / light Kettlebell training with One weight - Nerd math of kettlebell training",
      url: "https://www.youtube.com/watch?v=GBhcU6g7FfU",
      sha256: "0e9a874140bcf0ba0d411589741f7532b2930bb1f3292ee1490403d7298826c2",
      timestamps: null,
    },
    237: {
      id: 237,
      title:
        "Heavy club 5 - 2 hand inside circle - the first of three movements that define humanity",
      url: "https://www.youtube.com/watch?v=Mh6iWcLbE3k",
      sha256: "c9822919e693900d67fb281dc50425a31f7bb9fc1f85667c8f7b2ac4ef46b285",
      timestamps: null,
    },
    238: {
      id: 238,
      title:
        "Heavy club 6 - 2 hand Outside circle - the second of the three most important movements to train",
      url: "https://www.youtube.com/watch?v=QzMzCal-MYM",
      sha256: "704bb7651c5c31bf0f82e5aeb8ce24b1c987b2cf2b84b5c6a486d6b63031dcb1",
      timestamps: null,
    },
    260: {
      id: 260,
      title: "How to build a bulletproof COREâ€”Single Arm Heavy Club 13â€”Inside Pendulum",
      url: "https://www.youtube.com/watch?v=4LqqrNosRiI",
      sha256: "3c0cdaf8270f1443a3f692326f613ad6feafee4c61ce78785113419a1e57d9dd",
      timestamps: null,
    },
    265: {
      id: 265,
      title:
        "How to prevent injuries for athletic development - Single Arm Heavy Club 12 Outside Pendulum",
      url: "https://www.youtube.com/watch?v=q8l1G7UoERA",
      sha256: "1a99e77604de9c802822235a2bafdb73d73ae5bc016bdeb51d2a4b6cf59a5432",
      timestamps: null,
    },
    269: {
      id: 269,
      title:
        "If Cavemen Lifted Weights...Learn How To Millâ€”Single Arm Heavy Club 14 Outside Pullover",
      url: "https://www.youtube.com/watch?v=sJ5XCgdCMx8",
      sha256: "5ab7462fa58b7e2dee2efb4eb6552498bccd78e8da9254049f905e8e94675782",
      timestamps: null,
    },
    275: {
      id: 275,
      title: "Improve Your Throwing Patterns - single arm heavy club 2 - inside circle",
      url: "https://www.youtube.com/watch?v=-gtRj1KEUmw",
      sha256: "e14bb1e0cd8b2d329cc5f72124206ff4c1b51e0c50d080ca8aa9086bc6df4827",
      timestamps: null,
    },
    288: {
      id: 288,
      title: "Kettlebell -the order of operation of learning",
      url: "https://www.youtube.com/watch?v=LH5Na78H1pk",
      sha256: "16645fd95114060d7c337a674bd007519fd6b8d0029f8de5c1968c988ecb4713",
      timestamps: null,
    },
    290: {
      id: 290,
      title:
        "Kettlebell 12 - introduction to Kettlebell Swing Clean - the second most important movement",
      url: "https://www.youtube.com/watch?v=_nIsSXWs5iU",
      sha256: "0f1f734f4a90bd308c4d2ab97f306532b0d100bc4f087e8e8eb255aa7906cafe",
      timestamps: null,
    },
    292: {
      id: 292,
      title:
        "Kettlebell 14 - intro to the Single arm Kettlebell overhead press - essential athletic development",
      url: "https://www.youtube.com/watch?v=XHkI03S6Pls",
      sha256: "6e468bf7383f854c58aa23f31357b6ccb379d3e1ce0d15ea740034aed8b4db6a",
      timestamps: null,
    },
    295: {
      title:
        "Kettlebell 17 - intro to clean and press - essential training for all athletic development",
      url: "https://www.youtube.com/watch?v=SSxB3m5qRas",
      sha256: "fc865a1fb773950920b2ef67a16fe52ab9d19f70145a41184a349f2cb8d621c4",
      timestamps: null,
    },
    298: {
      id: 298,
      title: "Kettlebell 1/2 Turkish Getup to Elbow",
      url: "https://www.youtube.com/watch?v=LDS7Grx3mLc",
      sha256: "b648f0106a4c2888fd34a123ffcaf8ac5ac96816b118b4cfe74813ab726b950d",
      timestamps: null,
    },
    299: {
      id: 299,
      title: "Kettlebell 2 - 2hand swing - the most important movement you will ever learn",
      url: "https://www.youtube.com/watch?v=m-S9H2XVvYg",
      sha256: "3d9110c340ed64dc7883213473aa368d32cbd88cdc8c1eeecc0e52e11347e3fe",
      timestamps: null,
    },
    304: {
      id: 304,
      title: "Kettlebell 22 - goblet squat and halo squat - restore full squat range of movement",
      url: "https://www.youtube.com/watch?v=cnZ8Mx8NQPE",
      sha256: "8cca9daa9fc3daf9b29ea85c232d9ca64bb1966704c672ab04eae2e71284f1c0",
      timestamps: null,
    },
    305: {
      title:
        "Kettlebell 23 - intro to single bell front squat - the fastest way to improve your abs",
      url: "https://www.youtube.com/watch?v=KTDVl0Lkdc4",
      sha256: "8af9409b41fdef123088df00bf5053fa32707da8afcdac928a15a15e85543a03",
      timestamps: null,
    },
    324: {
      id: 324,
      title:
        "Kettlebell 42 - Half Getup to Hip Pass - Turkish getup breakdown for better technique",
      url: "https://www.youtube.com/watch?v=9JMiQ2sbdDY",
      sha256: "56f21ef8341d918677d17b4a20f24dc2bad2fe8231ce5b40eddc921f8c7a3d39",
      timestamps: null,
    },
    335: {
      title: "Kettlebell 78 Double Clean Squat Press",
      url: "https://www.youtube.com/watch?v=fWPDPBliCEk",
      sha256: "706e56a50b133c3507a65b056acc41ccd05d7a27e78c3530f21ccbe46d91c96e",
      timestamps: null,
    },
    365: {
      title: "Kettlebell Double Clean",
      url: "https://www.youtube.com/watch?v=26GZTfSdz-s",
      sha256: "a32d24758a6cdcd289af7fd9ecd317a86f954ceac3b874c6d9a3eb25850d0db6",
      timestamps: null,
    },
    366: {
      id: 366,
      title: "Kettlebell Double Clean and Press / Double Front Squat Nerd Math Part 2",
      url: "https://www.youtube.com/watch?v=azwF3OoJtZ8",
      sha256: "c3daac16ddd4a176dcaf52f26fb2f94f5638a544188f8064f2a8c20e0b4386ae",
      timestamps: null,
    },
    368: {
      id: 368,
      title: "Kettlebell Double Press",
      url: "https://www.youtube.com/watch?v=VJZDDi-0vGU",
      sha256: "c65a5dcfecc9aed70a8fab1284b84f672813aea0683c9f56e23e252ab0a2a628",
      timestamps: null,
    },
    372: {
      id: 372,
      title: "Kettlebell Half Getup to Hand - TGU Breakdown series - Pressing and Abs",
      url: "https://www.youtube.com/watch?v=3JXbBTysXpA",
      sha256: "92a5d7358ed262250b53600f93b895cc6ff6d7595b0593fb5967f5a2eae75c27",
      timestamps: null,
    },
    413: {
      id: 413,
      title: "Kettlebell Snatch Technique",
      url: "https://www.youtube.com/watch?v=xQqCyl-2ixQ",
      sha256: "d345705b0b59936397e52ac78b371f0fb0c66bcd2f5537a46d3fa464095f4b26",
      timestamps: null,
    },
    422: {
      id: 422,
      title: "Kettlebell Turkish Getup Base Floor Press",
      url: "https://www.youtube.com/watch?v=DSYpqFSpZEg",
      sha256: "992f4adc82a602f6a1a47e71c29265dee5d90627ea5266bf1a8fa67e156cf9fd",
      timestamps: null,
    },
    423: {
      id: 423,
      title: "Kettlebell Turkish Getup Nerd Math Goal 1 - Time Under Tension overview",
      url: "https://www.youtube.com/watch?v=Xxzkr3O-ujg",
      sha256: "0f7248fc54dc75d925de68b6134c1d3c4dc9671e94d10407cead8ba6301e3445",
      timestamps: null,
    },
    424: {
      id: 424,
      title: "Kettlebell Unsupported Single Arm Kb Row - Anti rotation rowing exercise",
      url: "https://www.youtube.com/watch?v=bZ4h1Bqw-to",
      sha256: "77bc369c65c73de6ed557de5850868c1af3182b76655b9b7423407abeb4f0bc0",
      timestamps: null,
    },
    446: {
      id: 446,
      title: "Kettlebell hard vs soft style single arm swing.",
      url: "https://www.youtube.com/watch?v=15m93HeM2m4",
      sha256: "2f1cbdae77a9673f262651f4d256f4090ed6afef5e50dcb48d7207c6ec496d10",
      timestamps: null,
    },
    483: {
      title: "MONSTER LIFTS - An introduction",
      url: "https://www.youtube.com/watch?v=eHdjJExPMW0",
      sha256: "e92c4e4e560268b5ce7e5009e54f881b7cdb86dbc83ca643eaece30deaee9895",
      timestamps: null,
    },
    543: {
      id: 543,
      title:
        "Practical Shoulder Therapy Through Strength of Movement - Single Arm Heavy Club Shield Cast 7",
      url: "https://www.youtube.com/watch?v=huwc0g3yLWk",
      sha256: "80faa2476381c4caaefe9ef612825297ccd340905ca1cca81870fe33f56338df",
      timestamps: null,
    },
    554: {
      title:
        "Program design considerations for quadruped movement - a fundamental human athletic pattern",
      url: "https://www.youtube.com/watch?v=9Qmo9QOhr4w",
      sha256: "493f6d713484f67ce1301bb603b5d7104e9dc5d329609d8978f8fe5a4116458c",
      timestamps: null,
    },
    578: {
      id: 578,
      title: "Single Arm Heavy Club / Steel Club - order of operation - general training overview",
      url: "https://www.youtube.com/watch?v=ZPJd77RvVSM",
      sha256: "5112fdd99ae57bdaeccc7c85b3b0ab82234b9e1f91df8a57a83cfca8d92469d7",
      timestamps: null,
    },
    581: {
      id: 581,
      title: "Single arm Heavy Club / steel club - order of operation - video 2",
      url: "https://www.youtube.com/watch?v=3l4bSG5Nd90",
      sha256: "235da9a2ab9304ef9558f7562ff833c603113ad58aa0274793e477bda0280f53",
      timestamps: null,
    },
    596: {
      title: "Strengthen your core with the Inside Circle if you are overweight or deconditioned",
      url: "https://www.youtube.com/watch?v=j3K0VByun6w",
      sha256: "546bb69a72b36f613d08dc50de2970bd7f2a7187a9f262bef890e24932422a78",
    },
    604: {
      id: 604,
      title: "TURKISH GET UP - A PRIMER",
      url: "https://www.youtube.com/watch?v=2YollP91Wro",
      sha256: "263c75e3739077547601d9dd70e8bc6a2db30f281339f0e01fb9f88de8d0e7bf",
      timestamps: null,
    },
    609: {
      id: 609,
      title: "Tetris of Training: Pushup Progression Method 1 Nerd Math",
      url: "https://www.youtube.com/watch?v=DX_ZNGks1lU",
      sha256: "8745df016ac9d8cabb542d31e78333b6c6c0ae7af91196d4963cdf4807b11e27",
      timestamps: null,
    },
    624: {
      id: 624,
      title: "The Inside Pullover 3 Count | Single Arm Heavy Club 26",
      url: "https://www.youtube.com/watch?v=lBKIaQ6iej8",
      sha256: "9692c02a2f80924d88953d5675171ca60b60964f3f7dff5bb75b51f26c458845",
      timestamps: null,
    },
    648: {
      id: 648,
      title:
        "Train Like A Warrior & Reduce Back Pain With Ancient Training Techniques - Single Arm Heavy Club 3",
      url: "https://www.youtube.com/watch?v=Mf2QuZvRtQ4",
      sha256: "7ec2f6f941e9f165230eced1612cfb6e8f2d6d77f0a9933ee68aff611e5a00ef",
      timestamps: null,
    },
    658: {
      id: 658,
      title: "Turkish Getup Nerd Math video 2",
      url: "https://www.youtube.com/watch?v=_bz926Xliuo",
      sha256: "db1fcbe31930074b12674d933fa611a0955744478bea39b9fc8d45b30e634b65",
      timestamps: null,
    },
    704: {
      id: 704,
      title: "kettlebell 1:  2 hand deadlift, the foundation exercise for the 2 hand swing",
      url: "https://www.youtube.com/watch?v=x0XkmM34BPI",
      sha256: "0e8bfae8e930790b4279da5f8e01365fa1b4c1874eb330ee0f1e957ba0c25ca4",
      timestamps: null,
    },
  },
  references: {},
});
