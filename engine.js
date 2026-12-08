/* Reading guide: this module answers "what has this movement earned?".
 * MOVES describes movements; method profiles describe their independent cycles.
 * records/stateFor rebuild earned progress from actual completed work. A prescription
 * is only a proposal: it is not evidence that the athlete performed that work.
 * opts.now/evidenceThrough make replay and calendar previews reproducible.
 * Some retired movement identities and coordinator helpers remain for old backups
 * and regression replay. The active workout selector lives in coach.js.
 */
/* Strength Lab prescription engine. Pure functions, no browser dependencies. */
(function (root, factory) {
  const api = factory();
  api.create = (customMoves) => factory(customMoves);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.StrengthEngine = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (customMoves) {
  "use strict";
  customMoves = customMoves || {};
  const MOVES = {
    swing: {
      name: "Two-hand swing",
      gear: "kb",
      unit: "kg",
      family: "hinge",
      method: "volume",
      reps: 10,
      start: 3,
      end: 6,
      rest: 90,
      sec: 25,
      side: 1,
      cues: [
        "Hinge at the hips; keep your back stable.",
        "Drive with the hips; arms guide the bell.",
        "Stop when the bell no longer floats from hip power.",
      ],
      avoid: "Do not turn the swing into a squat or shoulder raise.",
    },
    squat: {
      name: "Goblet squat",
      gear: "kb",
      unit: "kg",
      family: "squat",
      method: "volume",
      reps: 6,
      start: 3,
      end: 5,
      rest: 105,
      sec: 30,
      side: 1,
      cues: [
        "Hold the bell close and brace.",
        "Sit between the hips with heels planted.",
        "Stand tall without leaning backward.",
      ],
      avoid: "Reduce depth or load if you lose control.",
    },
    press: {
      name: "Single-arm strict press",
      gear: "kb",
      unit: "kg",
      family: "press",
      method: "volume",
      reps: 5,
      start: 2,
      end: 4,
      rest: 120,
      sec: 45,
      side: 2,
      cues: [
        "Rack with wrist straight and ribs stacked.",
        "Press without a knee dip or sideways lean.",
        "Lower under control; train both sides.",
      ],
      avoid: "Do not press through shoulder pain.",
    },
    row: {
      name: "Single-arm row",
      gear: "kb",
      unit: "kg",
      family: "pull",
      method: "volume",
      reps: 8,
      start: 2,
      end: 4,
      rest: 90,
      sec: 40,
      side: 2,
      cues: [
        "Hinge with a stable torso.",
        "Pull elbow toward your back pocket.",
        "Lower without twisting.",
      ],
      avoid: "Avoid rotating the trunk to finish the pull.",
    },
    clean: {
      name: "Single-arm clean",
      gear: "kb",
      unit: "kg",
      family: "hinge",
      method: "volume",
      reps: 5,
      start: 2,
      end: 4,
      rest: 105,
      sec: 45,
      side: 2,
      cues: [
        "Start with a controlled hike and hip drive.",
        "Keep the bell close and guide it around the hand.",
        "Finish in a quiet rack without forearm impact.",
      ],
      avoid: "Stop if the bell repeatedly crashes into your arm.",
    },
    carry: {
      name: "Suitcase carry",
      gear: "kb",
      unit: "kg",
      family: "carry",
      method: "volume",
      reps: 30,
      start: 2,
      end: 4,
      rest: 75,
      sec: 70,
      side: 2,
      timed: true,
      cues: [
        "Stand tall with one bell at your side.",
        "Walk slowly without leaning.",
        "Change sides and match the time.",
      ],
      avoid: "Do not continue if grip or posture fails.",
    },
    cast: {
      name: "Two-hand shield cast",
      gear: "club",
      unit: "lb",
      family: "rotation",
      method: "volume",
      reps: 5,
      start: 2,
      end: 4,
      rest: 90,
      sec: 45,
      side: 2,
      cues: [
        "Begin with a light club and clear space.",
        "Move smoothly around the head within comfortable range.",
        "Return to the front under control; reverse direction.",
      ],
      avoid: "Avoid forcing the shoulders or striking the body.",
    },
    circles: {
      name: "Two-hand club circles",
      gear: "club",
      unit: "lb",
      family: "rotation",
      method: "volume",
      reps: 6,
      start: 2,
      end: 4,
      rest: 90,
      sec: 45,
      side: 2,
      cues: [
        "Brace and keep the feet planted.",
        "Draw a controlled circle on each side.",
        "Match the arc and tempo in both directions.",
      ],
      avoid: "Do not chase speed at the expense of control.",
    },
    front: {
      name: "Two-hand club front swing",
      gear: "club",
      unit: "lb",
      family: "hinge",
      method: "volume",
      reps: 8,
      start: 3,
      end: 5,
      rest: 90,
      sec: 30,
      side: 1,
      cues: [
        "Stand stable with hands secure.",
        "Swing with a smooth hip-driven rhythm.",
        "Control the return rather than letting the club pull you.",
      ],
      avoid: "Avoid snapping the lower back.",
    },
  };
  Object.assign(MOVES, {
    snatch: {
      name: "Single-arm snatch",
      gear: "kb",
      unit: "kg",
      family: "hinge",
      reps: 5,
      start: 4,
      end: 20,
      rest: 0,
      sec: 30,
      side: 2,
      cues: [
        "Only practice a familiar snatch with a controlled overhead lockout.",
        "Start with the weaker side; match the stronger side.",
        "Stop if hand skin, grip or overhead control deteriorates.",
      ],
      avoid: "Do not learn a snatch by testing a heavy or unfamiliar load.",
    },
    doublePress: {
      name: "Double clean and press",
      gear: "kb",
      pair: true,
      unit: "kg per bell",
      family: "press",
      reps: 3,
      start: 3,
      end: 10,
      rest: 150,
      sec: 30,
      side: 1,
      cues: [
        "Use a matched pair you can rack and press with control.",
        "Keep the trunk stable and lower into a quiet rack.",
      ],
      avoid: "No maximum attempts or grinding repetitions.",
    },
    doubleSquat: {
      name: "Double front squat",
      gear: "kb",
      pair: true,
      unit: "kg per bell",
      family: "squat",
      reps: 3,
      start: 3,
      end: 10,
      rest: 150,
      sec: 30,
      side: 1,
      cues: ["Use a familiar, secure double rack.", "Keep depth and bracing repeatable."],
      avoid: "Stop when rack position or controlled depth is lost.",
    },
  });
  /* Complexes use their own conservative, app-defined volume prescriptions.
   * One rep means one complete sequence, not one repetition of each component logged separately.
   * Scheduling and technique approval remain separate readiness decisions.
   */
  Object.assign(MOVES, {
    complexCleanPress: {
      name: "Single-arm clean → press complex",
      gear: "kb",
      unit: "kg",
      family: "complex",
      complex: true,
      sequence: ["clean", "press"],
      reps: 2,
      start: 2,
      end: 5,
      rest: 120,
      sec: 70,
      side: 2,
      cues: [
        "Use a familiar light kettlebell.",
        "One repetition is a clean followed by one strict press.",
        "Complete both sides with clean transitions and controlled overhead lockout.",
      ],
      avoid: "Do not use a heavy press load or rush the transition.",
    },
    complexCleanSquatPress: {
      name: "Single-arm clean → squat → press complex",
      gear: "kb",
      unit: "kg",
      family: "complex",
      complex: true,
      sequence: ["clean", "squat", "press"],
      reps: 2,
      start: 2,
      end: 4,
      rest: 150,
      sec: 90,
      side: 2,
      cues: [
        "Use a conservative load you can control in every position.",
        "One repetition is one clean, one squat, then one press.",
        "Keep the rack stable and switch sides deliberately.",
      ],
      avoid: "Stop if the rack, squat or overhead position breaks down.",
    },
    complexDoubleCleanSquatPress: {
      name: "Double clean → squat → press complex",
      gear: "kb",
      pair: true,
      unit: "kg per bell",
      family: "complex",
      complex: true,
      sequence: ["doublePress", "doubleSquat"],
      reps: 1,
      start: 2,
      end: 4,
      rest: 180,
      sec: 100,
      side: 1,
      cues: [
        "Use a familiar matched pair.",
        "One repetition is a double clean, double front squat, then double press.",
        "Maintain a controlled double rack throughout.",
      ],
      avoid: "Do not attempt before each component and the double rack are familiar.",
    },
  });
  // Skill confirmations are user reports, not automatic technique certification.
  const SKILLS = {
    swing: { name: "Familiar controlled swing", sources: [288] },
    clean: { name: "Familiar clean", sources: [288] },
    overhead: { name: "Controlled overhead lockout and snatch technique", sources: [288] },
    rack: { name: "Secure double rack", sources: [120] },
    doublePress: { name: "Familiar double clean and press", sources: [366] },
    doubleSquat: { name: "Familiar double front squat", sources: [366] },
    getupOverhead: {
      name: "Stable overhead position through familiar get-up transitions",
      sources: [423, 658],
    },
    floorPress: { name: "Comfortable get-up floor press and safe setup/return", sources: [422] },
    rollToElbow: { name: "Controlled press, roll and elbow support", sources: [298] },
    pressToHand: { name: "Stable elbow-to-hand support transition", sources: [372] },
    hipPass: { name: "Controlled hip pass and kneeling transition", sources: [324] },
    getup: {
      name: "Familiar complete get-up on both sides with stable overhead position",
      sources: [423, 658],
    },
    clubTwoHandFoundation: {
      name: "Prior two-hand club foundation across at least three weights; ready for a reviewed single-arm transition",
      sources: [275, 648, 543],
    },
    clubGrip: {
      name: "Controlled club grip, hand changes and clear swing space",
      sources: [578, 581],
    },
    clubInside: { name: "Familiar single-arm inside circle on both sides", sources: [275] },
    clubOutside: { name: "Familiar single-arm outside circle on both sides", sources: [648] },
    clubShield: { name: "Familiar single-arm shield cast on both sides", sources: [543] },
  };
  SKILLS.clubInsideIntro = {
    name: "Familiar light-club inside circle, standing tall and controlling changes on both sides",
    sources: [596],
  };
  MOVES.clubInsideIntro = {
    name: "Introductory single-arm inside circle",
    gear: "club",
    unit: "lb",
    family: "rotation",
    reps: 5,
    start: 4,
    end: 10,
    rest: 0,
    sec: 24,
    side: 2,
    defaultProfile: "insideIntro",
    requires: ["clubGrip", "clubInsideIntro"],
    teachingSources: [596],
    cues: [
      "Begin with a familiar very light club and clear space.",
      "Stand tall, elbow close, and move toward the center line.",
      "Start with the weaker side; match five reps with the other hand without parking between sides.",
    ],
    avoid:
      "Stop if balance, wrist position or control deteriorates. This introduction does not certify the longer single-arm pathway.",
  };
  Object.assign(MOVES, {
    getup: {
      name: "Turkish get-up",
      gear: "kb",
      unit: "kg",
      family: "getup",
      reps: 180,
      start: 1,
      end: 1,
      rest: 0,
      sec: 180,
      side: 2,
      timed: true,
      defaultProfile: "getup",
      requires: ["floorPress", "rollToElbow", "pressToHand", "hipPass", "getupOverhead", "getup"],
      teachingSources: [422, 298, 372, 324, 423, 658],
      cues: [
        "Use a familiar load and deliberate fixation at each transition.",
        "Alternate complete single repetitions; start with your weaker side.",
        "Record total time under load and actual completed reps on each side.",
      ],
      avoid:
        "Stop safely if overhead control or a transition deteriorates; do not rush to meet a time goal.",
    },
    clubInside: {
      name: "Single-arm club inside circle",
      gear: "club",
      unit: "lb",
      family: "rotation",
      reps: 5,
      start: 4,
      end: 20,
      rest: 0,
      sec: 24,
      side: 2,
      defaultProfile: "singleClub",
      requires: ["clubTwoHandFoundation", "clubGrip", "clubInside"],
      teachingSources: [275, 578, 581],
      cues: [
        "Begin from a controlled order position with clear space.",
        "Inside means the hand moves toward the center line.",
        "Match both sides and keep the club under control through hand changes.",
      ],
      avoid: "Do not replace the two-hand learning foundation with a heavy single-arm attempt.",
    },
    clubOutside: {
      name: "Single-arm club outside circle",
      gear: "club",
      unit: "lb",
      family: "rotation",
      reps: 5,
      start: 4,
      end: 20,
      rest: 0,
      sec: 24,
      side: 2,
      defaultProfile: "singleClub",
      requires: ["clubTwoHandFoundation", "clubGrip", "clubOutside"],
      teachingSources: [648, 578, 581],
      cues: [
        "Outside means the hand moves away from the center line.",
        "Use a familiar light club and stable controlled movement.",
        "Match inside/outside practice and both sides; do not chase speed.",
      ],
      avoid: "Stop if the club path, catch or hand change becomes uncontrolled.",
    },
    clubShield: {
      name: "Single-arm club shield cast",
      gear: "club",
      unit: "lb",
      family: "rotation",
      reps: 5,
      start: 4,
      end: 20,
      rest: 0,
      sec: 24,
      side: 2,
      defaultProfile: "singleClub",
      requires: ["clubTwoHandFoundation", "clubGrip", "clubShield"],
      teachingSources: [543, 578, 581],
      cues: [
        "Build from the familiar two-hand cast before removing support.",
        "Rotate, push, pull and catch with a controlled return to order.",
        "Keep the club off the ground between sets only while technique stays clean.",
      ],
      avoid: "Do not force a shoulder range or continue after grip or control is lost.",
    },
  });
  MOVES.snatch.requires = ["swing", "clean", "overhead"];
  MOVES.doublePress.requires = ["rack", "doublePress"];
  MOVES.doubleSquat.requires = ["rack", "doubleSquat"];
  // These practice gates are app safeguards; a log does not certify a new technique.
  Object.assign(SKILLS, {
    clubPendulumTwoHand: {
      name: "Familiar supported two-hand pendulum before single-arm practice",
      sources: [260, 265],
    },
    clubInsidePendulum: { name: "Familiar single-arm inside pendulum", sources: [260] },
    clubOutsidePendulum: { name: "Familiar single-arm outside pendulum", sources: [265] },
    clubFrontPullover: { name: "Familiar controlled front-to-back pullover", sources: [269, 624] },
    clubOutsidePullover: { name: "Familiar outside pullover", sources: [269] },
    clubInsidePullover: {
      name: "Familiar controlled inside pullover with three counts",
      sources: [624],
    },
  });
  const drill = (name, requires, practicePrereqs, source, cues, end = 5) => ({
    name,
    gear: "kb",
    unit: "kg",
    family: "getup",
    reps: 3,
    start: 1,
    end: 1,
    rest: 90,
    sec: 36,
    repSeconds: 6,
    side: 2,
    defaultProfile: "getupDrill",
    requires,
    practicePrereqs,
    teachingSources: [source],
    practiceRepEnd: end,
    practiceSourceNumbers: source === 372 ? 372 : null,
    cues,
    avoid: "Use a familiar light load; stop when support, position or controlled return is lost.",
  });
  Object.assign(MOVES, {
    getupFloor: drill("Get-up floor press practice", ["floorPress"], [], 422, [
      "Use the familiar floor setup and support the return with the other hand.",
      "Keep a controlled wrist and forearm position; match both sides.",
    ]),
    getupElbow: drill("Get-up press to elbow", ["floorPress", "rollToElbow"], ["getupFloor"], 298, [
      "Press, roll and rise onto the elbow with deliberate support.",
      "Reverse the sequence with control and match both sides.",
    ]),
    getupHand: drill(
      "Get-up press to hand",
      ["floorPress", "rollToElbow", "pressToHand"],
      ["getupElbow"],
      372,
      [
        "Press, roll, elbow, hand; stabilize rather than repeatedly moving the support hand.",
        "Return through elbow and shoulders with control.",
      ],
      10,
    ),
    getupHipPass: drill(
      "Get-up hip-pass practice",
      ["floorPress", "rollToElbow", "pressToHand", "hipPass"],
      ["getupHand"],
      324,
      [
        "From stable hand support, lift the hip and bring the knee back in line with the hand.",
        "Orient upright, then reverse deliberately; this drill omits the final stand.",
      ],
    ),
  });
  const clubNext = (name, skill, parents, source, cues, repSeconds = 4) => ({
    name,
    gear: "club",
    unit: "lb",
    family: "rotation",
    reps: 3,
    start: 2,
    end: 6,
    rest: 0,
    sec: 24,
    repSeconds,
    side: 2,
    defaultProfile: "clubIntermediate",
    requires: [
      "clubTwoHandFoundation",
      "clubGrip",
      "clubInside",
      "clubOutside",
      "clubShield",
      skill,
    ],
    practicePrereqs: parents,
    teachingSources: [578, 581, source],
    cues,
    avoid:
      "Use a familiar light club and reviewed technique; stop rather than force rotation, grip or a catch.",
  });
  const clubBases = ["clubInside", "clubOutside", "clubShield"];
  Object.assign(MOVES, {
    clubInsidePendulum: clubNext(
      "Single-arm club inside pendulum",
      "clubInsidePendulum",
      clubBases,
      260,
      [
        "Inside travels toward the center line; use the supported two-hand rehearsal first.",
        "Rotate through a controlled path, then return to order.",
      ],
    ),
    clubOutsidePendulum: clubNext(
      "Single-arm club outside pendulum",
      "clubOutsidePendulum",
      clubBases,
      265,
      [
        "Outside travels away from the center line.",
        "Rehearse with two hands, then remove support only with familiar control.",
      ],
    ),
    clubFrontPullover: clubNext(
      "Single-arm club front pullover",
      "clubFrontPullover",
      ["clubShield"],
      269,
      [
        "Rehearse the familiar straight-back, straight-forward pullover.",
        "Keep the return to order controlled before adding rotation.",
      ],
      5,
    ),
    clubOutsidePullover: clubNext(
      "Single-arm club outside pullover",
      "clubOutsidePullover",
      ["clubFrontPullover"],
      269,
      [
        "Use the familiar front-to-back pullover foundation first.",
        "The hand travels outside and past the same-side ear; return under control.",
      ],
      5,
    ),
    clubInsidePullover: clubNext(
      "Single-arm club inside pullover three count",
      "clubInsidePullover",
      ["clubOutsidePullover"],
      624,
      [
        "Build from front and outside pullovers before the inside variation.",
        "Use three deliberate counts and demonstrate control before the return.",
      ],
      6,
    ),
  });
  MOVES.clubInsidePendulum.requires.push("clubPendulumTwoHand");
  MOVES.clubOutsidePendulum.requires.push("clubPendulumTwoHand");
  Object.assign(SKILLS, {
    hingePattern: { name: "Familiar unloaded hip hinge and controlled bracing", sources: [704] },
    pushupTechnique: {
      name: "Familiar clean push-up with stable trunk and controlled range",
      sources: [609],
    },
  });
  Object.assign(MOVES, {
    hingePractice: {
      name: "Unloaded hip-hinge practice",
      gear: "bodyweight",
      bodyweight: true,
      unit: "bodyweight",
      family: "hinge",
      reps: 10,
      start: 2,
      end: 3,
      rest: 60,
      sec: 30,
      side: 1,
      defaultProfile: "hingePractice",
      requires: ["hingePattern"],
      teachingSources: [704],
      cues: [
        "Rehearse the unloaded hinge with deliberate bracing and controlled return.",
        "Use the pattern as preparation rather than a maximum-effort test.",
      ],
      avoid: "Stop when bracing or comfortable movement is lost.",
    },
    pushup: {
      name: "Push-up EMOM volume",
      gear: "bodyweight",
      bodyweight: true,
      unit: "bodyweight",
      family: "press",
      reps: 0,
      start: 10,
      end: 30,
      rest: 0,
      sec: 20,
      side: 1,
      defaultProfile: "pushup",
      requires: ["pushupTechnique"],
      teachingSources: [609],
      cues: [
        "Keep the trunk stable and use a clean, controlled repetition.",
        "Stop the set when the clean movement standard is lost.",
        "Use the configured conservative baseline; the app does not ask for daily maximum attempts.",
      ],
      avoid: "Do not turn incomplete or poor-technique reps into progression credit.",
    },
  });
  // Ground teaching does not imply a loaded get-up or advanced flow qualification.
  Object.assign(SKILLS, {
    hipDropTwoHand: {
      name: "Familiar two-hand hip drop with stable support and quiet steps",
      sources: [84],
    },
    hipDropSingleHand: {
      name: "Familiar single-hand hip drop with controlled supporting shoulder",
      sources: [98],
    },
    bearSquat: {
      name: "Familiar bear squat with comfortable support and controlled knee movement",
      sources: [100],
    },
  });
  Object.assign(MOVES, {
    hipDropTwoHand: {
      name: "Two-hand hip-drop practice",
      gear: "bodyweight",
      bodyweight: true,
      unit: "bodyweight",
      family: "ground",
      reps: 3,
      start: 2,
      end: 4,
      rest: 60,
      sec: 36,
      repSeconds: 6,
      side: 2,
      defaultProfile: "ground",
      requires: ["hipDropTwoHand"],
      teachingSources: [84],
      cues: [
        "Start standing, lower under control and finish by standing again.",
        "Keep both hands flat, knees close to wrists and use quiet step-step transitions.",
        "Lower the hip and thigh to the ground; keep the supporting shoulder controlled.",
      ],
      avoid: "Do not jump, buck the hips or let the feet creep away from the hands.",
    },
    hipDropSingleHand: {
      name: "Single-hand hip-drop practice",
      gear: "bodyweight",
      bodyweight: true,
      unit: "bodyweight",
      family: "ground",
      reps: 3,
      start: 2,
      end: 4,
      rest: 60,
      sec: 36,
      repSeconds: 6,
      side: 2,
      defaultProfile: "ground",
      requires: ["hipDropTwoHand", "hipDropSingleHand"],
      practicePrereqs: ["hipDropTwoHand"],
      teachingSources: [98, 84],
      cues: [
        "Use the familiar two-hand setup; return the free hand to the same spot.",
        "Sit the hip and thigh down, bring the free elbow toward the belly and look at the hand.",
        "Keep the supporting shoulder away from the ear; exhale on the hip touch and practice both sides.",
      ],
      avoid: "Do not lift into an unsupported advanced variation or continue with shoulder pain.",
    },
    bearSquat: {
      name: "Bear-squat mobility practice",
      gear: "bodyweight",
      bodyweight: true,
      unit: "bodyweight",
      family: "ground",
      reps: 60,
      start: 2,
      end: 4,
      rest: 60,
      sec: 60,
      side: 1,
      timed: true,
      defaultProfile: "ground",
      requires: ["bearSquat"],
      teachingSources: [100, 554],
      cues: [
        "Find hand distance from a comfortable kneeling position.",
        "Move from knees down toward straight legs with stable hands and feet.",
        "Keep elbows straight and move deliberately within comfortable range; return to the same knee position.",
      ],
      avoid: "Do not force range, speed or an endurance target after control deteriorates.",
    },
  });
  SKILLS.deadliftTechnique = {
    name: "Familiar two-hand kettlebell deadlift with stable hinge and controlled return",
    sources: [704],
  };
  MOVES.deadlift = {
    name: "Two-hand kettlebell deadlift",
    gear: "kb",
    unit: "kg",
    family: "hinge",
    reps: 5,
    start: 2,
    end: 4,
    rest: 90,
    sec: 30,
    repSeconds: 6,
    side: 1,
    defaultProfile: "deadliftPractice",
    requires: ["hingePattern", "deadliftTechnique"],
    practicePrereqs: ["hingePractice"],
    teachingSources: [704],
    cues: [
      "Place the bell between the feet and hinge back with controlled alignment.",
      "Stand with controlled bracing, glute engagement and a stable trunk.",
      "Return the bell to the ground under control; use a familiar manageable load.",
    ],
    avoid:
      "Do not turn the lift into a swing or increase weight before clean practice and deliberate review.",
  };
  // Source-reviewed technique; the following practice doses are configurable app
  // choices, not numerical prescriptions from the instructional videos.
  Object.assign(SKILLS, {
    bodyweightSquat: {
      name: "Familiar comfortable bodyweight squat with stable heels and complete standing return",
      sources: [91],
    },
    stepBackLunge: {
      name: "Familiar step-back lunge with stable lead foot and controlled return on both sides",
      sources: [93],
    },
    doubleClean: {
      name: "Familiar hard-style double clean, controlled rack and safe parking",
      sources: [365],
    },
  });
  Object.assign(MOVES, {
    bodyweightSquat: {
      name: "Bodyweight squat",
      gear: "bodyweight",
      bodyweight: true,
      unit: "bodyweight",
      family: "squat",
      reps: 3,
      start: 2,
      end: 4,
      rest: 60,
      sec: 24,
      repSeconds: 4,
      side: 1,
      defaultProfile: "ground",
      foundationPractice: true,
      requires: ["bodyweightSquat"],
      teachingSources: [91],
      cues: [
        "Set feet around shoulder width, generally forward, and reach the arms forward.",
        "Keep the heels down and work in a comfortable controlled depth.",
        "Stand all the way up and finish the hips before the next rep.",
      ],
      avoid: "Do not force depth or count repetitions with lost control.",
    },
    stepBackLunge: {
      name: "Bodyweight step-back lunge",
      gear: "bodyweight",
      bodyweight: true,
      unit: "bodyweight",
      family: "squat",
      reps: 3,
      start: 2,
      end: 4,
      rest: 60,
      sec: 36,
      repSeconds: 6,
      side: 2,
      defaultProfile: "ground",
      foundationPractice: true,
      requires: ["stepBackLunge"],
      teachingSources: [93],
      cues: [
        "Keep the lead foot stable and pointed generally forward; step back without a preparatory shuffle.",
        "Maintain controlled head-to-tailbone alignment and a grounded lead heel.",
        "Return to full standing and match both legs.",
      ],
      avoid: "Reduce the step or range if heel contact, alignment or comfort is lost.",
    },
    doubleClean: {
      name: "Double kettlebell clean",
      gear: "kb",
      pair: true,
      unit: "kg per bell",
      family: "hinge",
      reps: 3,
      start: 2,
      end: 4,
      rest: 90,
      sec: 36,
      repSeconds: 6,
      side: 1,
      foundationPractice: true,
      requires: ["rack", "doubleClean"],
      teachingSources: [365],
      cues: [
        "Leave clearance for both bells, with a controlled hike and thumbs back.",
        "Drive the hips to a stable hard-style rack without colliding the hands.",
        "Park the bells under control in the same place; never drop them.",
      ],
      avoid:
        "Do not use unfamiliar pairs, a soft catch, bent wrists or uncontrolled handle contact.",
    },
  });
  SKILLS.singleRackSquat = {
    name: "Familiar single-side rack squat with controlled wrist, trunk and both-side return",
    sources: [305],
  };
  MOVES.singleRackSquat = {
    name: "Single-rack kettlebell front squat",
    gear: "kb",
    unit: "kg",
    family: "squat",
    side: 2,
    reps: 3,
    start: 2,
    end: 4,
    rest: 90,
    sec: 36,
    repSeconds: 6,
    foundationPractice: true,
    requires: ["rack", "singleRackSquat"],
    practicePrereqs: ["squat"],
    teachingSources: [305],
    cues: [
      "Set a straight-wrist rack with the elbow near the hip and thumb near collarbone height.",
      "Squat with control, stand fully and match repetitions on both sides.",
      "Use a familiar load and comfortable depth; keep repetitions stable while developing volume.",
    ],
    avoid: "Goblet squat experience alone does not confirm single-rack technique.",
  };
  MOVES.complexCleanSquatPress.sequence = ["clean", "singleRackSquat", "press"];
  // These are application evidence gates, not a claim of mandatory source rep counts.
  MOVES.doubleClean.practicePrereqs = ["clean"];
  MOVES.doublePress.practicePrereqs = ["press", "doubleClean"];
  MOVES.doublePress.teachingSources = [152, 365, 366];
  MOVES.doubleSquat.practicePrereqs = ["singleRackSquat", "doubleClean"];
  MOVES.doubleSquat.teachingSources = [186, 305, 365];
  MOVES.complexDoubleCleanSquatPress.sequence = ["doubleClean", "doubleSquat", "doublePress"];
  MOVES.complexCleanPress.practicePrereqs = ["clean", "press"];
  MOVES.complexCleanPress.teachingSources = [295];
  MOVES.complexCleanSquatPress.practicePrereqs = ["clean", "singleRackSquat", "press"];
  MOVES.complexCleanSquatPress.teachingSources = [295, 305, 335];
  MOVES.complexDoubleCleanSquatPress.practicePrereqs = ["doubleSquat", "doublePress"];
  MOVES.complexDoubleCleanSquatPress.teachingSources = [335];
  // Double-club technique is source-reviewed; dose, admission and load caps are app decisions.
  Object.assign(SKILLS, {
    doubleClubOrder: {
      name: "Familiar two-club swing clean and stable double order",
      sources: [206],
    },
    doubleClubOverhead: {
      name: "Completed familiar single/two-hand circles, shield/halo/gamma preparation and controlled double-club overhead range",
      sources: [205],
    },
    doubleClubPullover: {
      name: "Familiar double pullover without loss of pelvic or trunk control",
      sources: [205],
    },
    doubleClubSwipe: {
      name: "Familiar four-count technical swipe with controlled stops and breathing",
      sources: [207],
    },
  });
  Object.assign(MOVES, {
    doubleClubSwingClean: {
      name: "Double-club swing clean to order",
      gear: "club",
      clubPair: true,
      unit: "lb per club",
      family: "hinge",
      side: 1,
      reps: 3,
      start: 2,
      end: 4,
      rest: 90,
      sec: 24,
      repSeconds: 8,
      defaultProfile: "doubleClub",
      teachingSources: [206],
      requires: ["clubGrip", "clubTwoHandFoundation", "doubleClubOrder"],
      practicePrereqs: ["clubInside", "clubOutside", "clubShield"],
      cues: [
        "Drive from the hips into a controlled double order.",
        "Keep elbows in and set the clubs down with control.",
      ],
      avoid: "Use only a familiar matched pair; stop when grip, order or alignment is lost.",
    },
    doubleClubPullover: {
      name: "Double-club pullover",
      gear: "club",
      clubPair: true,
      unit: "lb per club",
      family: "rotation",
      side: 1,
      reps: 3,
      start: 2,
      end: 4,
      rest: 90,
      sec: 30,
      repSeconds: 10,
      defaultProfile: "doubleClub",
      teachingSources: [205],
      requires: ["clubGrip", "doubleClubOrder", "doubleClubOverhead", "doubleClubPullover"],
      practicePrereqs: ["doubleClubSwingClean", "clubShield"],
      cues: [
        "Maintain glute engagement and controlled pelvic alignment with clubs behind you.",
        "Keep elbows inward and return to a stable double order.",
      ],
      avoid: "Stop with back pain or loss of pelvic control; do not force overhead range.",
    },
    doubleClubTechnicalSwipe: {
      name: "Double-club technical swipe",
      gear: "club",
      clubPair: true,
      unit: "lb per club",
      family: "rotation",
      side: 1,
      reps: 3,
      start: 2,
      end: 4,
      rest: 90,
      sec: 36,
      repSeconds: 12,
      defaultProfile: "doubleClub",
      teachingSources: [207, 206, 205],
      sequence: ["doubleClubSwingClean", "doubleClubPullover"],
      requires: ["doubleClubOrder", "doubleClubOverhead", "doubleClubSwipe"],
      practicePrereqs: ["doubleClubSwingClean", "doubleClubPullover"],
      cues: [
        "One repetition: swing, stop, pullover, stop.",
        "Exhale at each count; maintain glute engagement through the overhead phase.",
      ],
      avoid:
        "Practice the four-count technical version; performance swipes are not automatically substituted.",
    },
  });
  Object.assign(SKILLS, {
    bearCrawl: { name: "Familiar controlled opposite-limb bear crawl", sources: [87] },
    catCrawl: {
      name: "Familiar low knee-hover cat crawl with controlled opposite limbs",
      sources: [82],
    },
  });
  MOVES.bearCrawl = {
    name: "Bear crawl",
    gear: "bodyweight",
    bodyweight: true,
    unit: "bodyweight",
    family: "ground",
    side: 1,
    timed: true,
    reps: 30,
    start: 2,
    end: 4,
    rest: 30,
    sec: 30,
    defaultProfile: "crawl",
    requires: ["bearCrawl"],
    teachingSources: [87, 554, 88],
    cues: [
      "Travel with opposite hand and foot in a clear stable space.",
      "Keep a comfortable individual support position and stop when control changes.",
    ],
    avoid: "Do not force range or continue through wrist/shoulder pain.",
  };
  MOVES.catCrawl = {
    name: "Cat crawl",
    gear: "bodyweight",
    bodyweight: true,
    unit: "bodyweight",
    family: "ground",
    side: 1,
    timed: true,
    reps: 30,
    start: 2,
    end: 4,
    rest: 30,
    sec: 30,
    defaultProfile: "crawl",
    requires: ["bearCrawl", "catCrawl"],
    practicePrereqs: ["bearCrawl"],
    teachingSources: [82, 87, 554, 88],
    cues: [
      "Keep the knees just off the ground and move opposite limbs with a controlled trunk.",
      "Retain the earlier crawl pattern; stop before support or coordination breaks down.",
    ],
    avoid: "Do not turn fatigue into an automatic harder crawl or longer bout.",
  };
  Object.assign(SKILLS, {
    doubleClubInside: {
      name: "Familiar alternating inside circles with stable held club and matched side control",
      sources: [147],
    },
    doubleClubOutside: {
      name: "Familiar alternating outside circles with controlled catch and held-club stability",
      sources: [151],
    },
  });
  MOVES.doubleClubInside = {
    name: "Double-club alternating inside circles",
    gear: "club",
    clubPair: true,
    unit: "lb per club",
    family: "rotation",
    side: 2,
    reps: 3,
    start: 2,
    end: 4,
    rest: 90,
    sec: 48,
    repSeconds: 8,
    defaultProfile: "doubleClub",
    requires: ["clubGrip", "clubTwoHandFoundation", "doubleClubOrder", "doubleClubInside"],
    practicePrereqs: ["doubleClubSwingClean", "clubInside", "clubOutside"],
    teachingSources: [147],
    cues: [
      "Stabilize the held club while the other performs its inside circle.",
      "Catch, regain balance and alternate; record actual repetitions for each side.",
    ],
    avoid: "Stop if either club escapes order, wrist control or controlled deceleration.",
  };
  MOVES.doubleClubOutside = {
    name: "Double-club alternating outside circles",
    gear: "club",
    clubPair: true,
    unit: "lb per club",
    family: "rotation",
    side: 2,
    reps: 3,
    start: 2,
    end: 4,
    rest: 90,
    sec: 48,
    repSeconds: 8,
    defaultProfile: "doubleClub",
    requires: [
      "clubGrip",
      "clubTwoHandFoundation",
      "doubleClubOrder",
      "doubleClubInside",
      "doubleClubOutside",
    ],
    practicePrereqs: ["doubleClubInside", "clubOutside"],
    teachingSources: [151, 147],
    cues: [
      "Keep a stable order, controlled ribs and glute engagement.",
      "Alternate outside circles without overtracking or letting the held club tip.",
    ],
    avoid: "Do not add load or repetitions when the held club cannot be controlled.",
  };
  Object.assign(SKILLS, {
    kneeSlidingPlank: {
      name: "Familiar knee-supported sliding plank with controlled elbows, trunk and comfortable floor support",
      sources: [86],
    },
    hoverSlidingPlank: {
      name: "Familiar knee-hover outbound sliding plank with controlled knee-down return",
      sources: [94],
    },
  });
  MOVES.kneeSlidingPlank = {
    name: "Knee-supported sliding plank",
    gear: "bodyweight",
    bodyweight: true,
    unit: "bodyweight",
    family: "ground",
    side: 1,
    reps: 3,
    start: 2,
    end: 4,
    rest: 60,
    sec: 30,
    repSeconds: 10,
    defaultProfile: "ground",
    foundationPractice: true,
    requires: ["kneeSlidingPlank"],
    teachingSources: [86],
    cues: [
      "Set hand distance from a comfortable child-position reach.",
      "Slide out and back at a controlled head height, with elbows close.",
      "Engage glutes and tuck the tailbone at extension; exhale where tension is greatest.",
    ],
    avoid:
      "Do not force kneeling range, bounce the trunk or progress through wrist, elbow or knee pain.",
  };
  MOVES.hoverSlidingPlank = {
    name: "Knee-hover sliding plank",
    gear: "bodyweight",
    bodyweight: true,
    unit: "bodyweight",
    family: "ground",
    side: 1,
    reps: 3,
    start: 2,
    end: 4,
    rest: 60,
    sec: 36,
    repSeconds: 12,
    defaultProfile: "ground",
    foundationPractice: true,
    requires: ["kneeSlidingPlank", "hoverSlidingPlank"],
    practicePrereqs: ["kneeSlidingPlank"],
    teachingSources: [94, 86],
    cues: [
      "Lift the knees slightly at the back, then slide forward with controlled elbows.",
      "Engage glutes at extension, lower knees without collapsing the trunk and return.",
      "Keep hands and feet controlled; speed does not replace the sequence.",
    ],
    avoid:
      "Regress to knee support if the hover, trunk position or controlled return cannot be maintained.",
  };
  SKILLS.bodyweightRow = {
    name: "Familiar controlled bent-knee horizontal row on a secured stable bar",
    sources: [89],
  };
  MOVES.bodyweightRow = {
    name: "Bent-knee bodyweight bar row",
    gear: "bodyweight",
    bodyweight: true,
    unit: "bodyweight",
    family: "pull",
    station: "rowBar",
    side: 1,
    reps: 5,
    start: 2,
    end: 4,
    rest: 90,
    sec: 30,
    repSeconds: 6,
    defaultProfile: "bodyweightPractice",
    foundationPractice: true,
    requires: ["bodyweightRow"],
    teachingSources: [89],
    cues: [
      "Use a secured stable bar and repeatable hand spacing.",
      "Keep feet flat, engage glutes and pull toward the mid-chest line without sagging.",
      "Keep the prescribed bar height and bent-leg setup; record any change.",
    ],
    avoid: "Do not use an unstable bar, force range or continue with pain or lost trunk control.",
  };
  MOVES.complexCleanPress.sequenceDescription = "One rep: clean → strict press; match both sides.";
  MOVES.complexCleanSquatPress.sequenceDescription =
    "One rep: clean → single-rack squat → strict press; match both sides.";
  // Source #97 teaches two complementary unloaded patterns, not a mandatory
  // alternating-to-static mastery ladder. Numeric doses and equipment gates are app choices.
  for (const [id, pattern, name] of [
    ["boxStepUp", "alternating", "Alternating-lead bodyweight step-up"],
    ["staticStepUp", "static", "Static-foot bodyweight step-up"],
  ]) {
    SKILLS[id] = {
      name:
        "Familiar controlled " +
        pattern +
        " step-up on a stable familiar low platform, with equal-sided return",
      sources: [97],
    };
    MOVES[id] = {
      name,
      gear: "bodyweight",
      bodyweight: true,
      unit: "bodyweight",
      family: "squat",
      side: 2,
      reps: 3,
      start: 2,
      end: 4,
      rest: 90,
      sec: 36,
      repSeconds: 6,
      defaultProfile: "bodyweightPractice",
      foundationPractice: true,
      station: "stepPlatform",
      stepPattern: pattern,
      requires: [id],
      teachingSources: [97],
      cues: [
        "Use a familiar stable low platform and clear overhead space; begin without external load.",
        "Stand fully, engage the glutes and control the quiet step-down.",
        "Match repetitions on each lead leg; lower the platform if trunk or leg alignment is lost.",
      ],
      avoid: "Do not add height, external load or speed to compensate for uncontrolled stepping.",
    };
  }
  MOVES.complexDoubleCleanSquatPress.sequenceDescription =
    "One rep: double clean → front squat → press from rack; no extra clean.";
  MOVES.doubleClubTechnicalSwipe.sequenceDescription =
    "One rep: swing → stop → pullover → stop (four counts).";
  // #142's paired hinge preparation; experience/technique confirmations are not
  // inferred from the app's short recent-practice windows.
  Object.assign(SKILLS, {
    doubleKbReadiness: {
      name: "Established single-bell swing, hand-change, clean and press experience; reviewed #142 paired-bell preparation and familiar lighter per-bell load",
      sources: [142],
    },
    doubleDeadlift: {
      name: "Familiar controlled double-kettlebell deadlift and safe paired set-down",
      sources: [142],
    },
    doubleSwing: {
      name: "Familiar thumbs-back double swing with stable trunk, clearance and controlled parking",
      sources: [142],
    },
  });
  MOVES.doubleDeadlift = {
    name: "Double kettlebell deadlift",
    gear: "kb",
    pair: true,
    unit: "kg per bell",
    family: "hinge",
    side: 1,
    reps: 5,
    start: 2,
    end: 4,
    rest: 90,
    sec: 30,
    repSeconds: 6,
    defaultProfile: "doubleHinge",
    foundationPractice: true,
    requires: ["hingePattern", "deadliftTechnique", "doubleKbReadiness", "doubleDeadlift"],
    teachingSources: [142],
    cues: [
      "Use a familiar matched pair with clearance between the feet.",
      "Practice the controlled vertical lift before introducing a swing.",
      "Stand tall and lower with control; do not drop the bells.",
    ],
    avoid:
      "Paired load is the sum of both bells; single-bell familiarity does not confirm paired technique.",
  };
  MOVES.doubleSwing = {
    name: "Double kettlebell swing",
    gear: "kb",
    pair: true,
    unit: "kg per bell",
    family: "hinge",
    side: 1,
    reps: 5,
    start: 2,
    end: 4,
    rest: 90,
    sec: 20,
    repSeconds: 4,
    defaultProfile: "doubleHinge",
    foundationPractice: true,
    requires: ["doubleKbReadiness", "doubleDeadlift", "doubleSwing"],
    practicePrereqs: ["doubleDeadlift", "swing"],
    teachingSources: [142],
    cues: [
      "Use a familiar lighter matched pair, a stable stance and room for both bells.",
      "Hike with thumbs back, keep heels grounded and drive the hips to stand fully.",
      "Keep ribs controlled, arms at or below shoulder height and park in the starting position.",
    ],
    avoid:
      "Do not use thumbs-up sport variations, lose trunk control or drop the bells; stop when the hinge deteriorates.",
  };
  // #185 teaches alternating hand changes; count/recovery/cycle choices are app defaults.
  SKILLS.handToHandSwing = {
    name: "Familiar controlled alternating hand-to-hand swing, changes in both directions and safe parking",
    sources: [185],
  };
  MOVES.handToHandSwing = {
    name: "Hand-to-hand kettlebell swing",
    gear: "kb",
    unit: "kg",
    family: "hinge",
    side: 2,
    reps: 5,
    start: 2,
    end: 4,
    rest: 90,
    sec: 40,
    repSeconds: 4,
    defaultProfile: "swingSkill",
    foundationPractice: true,
    requires: ["swing", "handToHandSwing"],
    practicePrereqs: ["swing"],
    teachingSources: [185, 142],
    sequenceDescription:
      "Alternate hands; count each swing for the hand that drives it. The prescribed reps apply to each hand, not the total.",
    cues: [
      "Review a familiar two-hand swing before controlled alternating changes.",
      "Begin with the thumb back, stand and turn the thumb up for the demonstrated change.",
      "Match work with each hand and park with the same control as the start.",
    ],
    avoid:
      "Do not rush, throw the bell to force a change or continue after control or grip deteriorates.",
  };
  // #67 introductory thumb-back single-arm swing; not soft-style endurance or hand changes.
  SKILLS.singleArmSwing = {
    name: "Familiar introductory thumb-back single-arm swing on both sides and controlled parking",
    sources: [67],
  };
  MOVES.singleArmSwing = {
    name: "Introductory single-arm kettlebell swing",
    gear: "kb",
    unit: "kg",
    family: "hinge",
    side: 2,
    reps: 5,
    start: 2,
    end: 4,
    rest: 90,
    sec: 40,
    repSeconds: 4,
    defaultProfile: "swingSkill",
    foundationPractice: true,
    requires: ["swing", "singleArmSwing"],
    practicePrereqs: ["swing"],
    teachingSources: [67, 446],
    sequenceDescription:
      "Complete the prescribed reps with one hand, park under control, then repeat with the other hand. Five per side means ten total; no airborne hand change is prescribed.",
    cues: [
      "Use the introductory thumb-down/back grip, engage the lat and start with small swings.",
      "Drive with the hips; keep the introductory arm path low, about 45 degrees, without raising the ribs.",
      "Inhale down, exhale up; park gently before repeating on the other side.",
    ],
    avoid:
      "Do not substitute thumb-up, soft-style double-dip or overhead technique; stop when trunk, grip or parking control deteriorates.",
  };
  // Optional state-local compiled custom complexes; default engine remains unchanged.
  for (const [id, m] of Object.entries(customMoves)) {
    if (Object.hasOwn(MOVES, id) || !id.startsWith("customComplex_") || !m?.complex || !m.custom)
      throw Error("Invalid custom movement identity");
    MOVES[id] = m;
  }
  const DAYS = [
    {
      name: "A · Squat / Press / Pull",
      focus: "Kettlebell strength",
      ids: ["squat", "press", "row"],
    },
    {
      name: "B · Hinge / Cast / Carry",
      focus: "Hinge and club control",
      ids: ["swing", "cast", "carry"],
    },
    {
      name: "C · Clean / Club / Squat",
      focus: "Skill and balanced strength",
      ids: ["clean", "front", "circles"],
    },
  ];
  const LOADS = {
    kb: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48],
    club: [2, 3, 4, 5, 7, 10, 12, 15, 17, 20, 25, 30, 35],
  };
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  function evidenceDay(opts) {
    return Math.min(
      opts.now === undefined ? Infinity : calendarDay(opts.now),
      opts.evidenceThrough === undefined ? Infinity : calendarDay(opts.evidenceThrough),
    );
  }
  function records(s, id, opts = {}) {
    const through = evidenceDay(opts),
      rows = [];
    for (let sessionIndex = 0; sessionIndex < (s.sessions || []).length; sessionIndex++) {
      const session = s.sessions[sessionIndex],
        items = session.items || [];
      for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
        const item = items[itemIndex];
        if (item?.id !== id || (through !== Infinity && !(calendarDay(session.date) <= through)))
          continue;
        rows.push({
          ...item,
          date: session.date,
          _key: `${session.id || session.date + ":" + sessionIndex}:${itemIndex}`,
          _sessionOrder: sessionIndex,
          _itemOrder: itemIndex,
        });
      }
    }
    return rows.sort(
      (a, b) =>
        String(a.date).localeCompare(String(b.date)) ||
        a._sessionOrder - b._sessionOrder ||
        a._itemOrder - b._itemOrder,
    );
  }
  const NON_ADVANCING_MODES = new Set([
    "baseline",
    "light",
    "recovery",
    "reentry",
    "time-fit",
    "review",
    "rebuild",
    "deload",
    "prerequisite",
  ]);
  function successful(x) {
    const validLoad =
      x &&
      (MOVES[x.id]?.bodyweight
        ? x.bodyweight === true && Number(x.weight) === 0
        : Number(x.weight) > 0);
    return !!(
      x &&
      x.quality === "clean" &&
      !x.pain &&
      x.completed === true &&
      x.actualSets > 0 &&
      x.targetSets > 0 &&
      x.targetReps > 0 &&
      x.actualSets >= x.targetSets &&
      x.actualReps >= x.targetReps &&
      validLoad
    );
  }
  // Physical record completion and ordinary progression credit are distinct.
  function progressionCredit(x) {
    return (
      successful(x) && x.performed !== false && !x.setupChanged && !NON_ADVANCING_MODES.has(x.mode)
    );
  }
  // Each profile states exactly which parameters are examples from a transcript.
  // Promotion, recovery and scheduling thresholds remain configurable app decisions.
  const PROFILE_NAMES = {
    reverseLadder: "Clean-and-press reverse-ladder cycle",
    swingVolume: "Swing ten-minute volume cycle",
    pairedVolume: "Paired five-rep volume cycle",
    insideIntro: "Inside-circle introduction 4–10 sets",
    hipDropTimed: "Hip-drop 30-second alternating example",
    pairedSwingReps: "Paired swing 6–20 rep-building example",
    rowWave: "Row 60% / 80% volume example",
    swingSkill: "Alternating-hand swing practice",
    doubleHinge: "Paired-kettlebell hinge practice",
    bodyweightPractice: "Bodyweight fixed-setup volume practice",
    crawl: "Crawl 30/30 practice",
    doubleClub: "Double-club controlled rep practice",
    legacy: "Existing volume defaults",
    wave: "Heavy / light volume wave",
    snatch: "Snatch EMOM example",
    grind: "Double-kettlebell strength example",
    club: "Two-hand club timed practice",
    getup: "Get-up alternating time-under-load goal",
    singleClub: "Single-arm club continuous volume",
    getupDrill: "Get-up breakdown rep practice",
    clubIntermediate: "Single-arm club intermediate practice",
    deadliftPractice: "Loaded hinge foundation",
    ground: "Foundational ground practice",
    hingePractice: "Unloaded hinge preparation",
    pushup: "Push-up baseline EMOM volume",
  };
  function policyFor(id, s = {}) {
    const m = MOVES[id];
    if (!Object.hasOwn(MOVES, id)) throw Error("Unknown movement");
    const c = s.programming?.[id] || {},
      profile =
        c.profile ||
        m.defaultProfile ||
        (["snatch"].includes(id)
          ? "snatch"
          : ["doublePress", "doubleSquat"].includes(id)
            ? "grind"
            : "legacy");
    if (!availableProfiles(id).includes(profile)) throw Error("Unsupported movement profile");
    if (c.stallStrategy !== undefined && !["repeat", "redistribute"].includes(c.stallStrategy))
      throw Error("Unknown stall strategy");
    const exposures = c.exposures ?? 2;
    if (!Number.isInteger(exposures) || exposures < 1 || exposures > 6)
      throw Error("Use 1–6 clean exposures");
    let start = m.start,
      end = m.end,
      reps = m.reps,
      rest = m.rest,
      step = 1,
      timed = !!m.timed,
      roundSeconds = null,
      sources = m.foundationPractice || m.complex ? m.teachingSources : [666],
      exactParametersSource = null,
      density = null;
    if (profile === "reverseLadder") {
      start = 1;
      end = 5;
      reps = 6;
      rest = 90;
      sources = [515, 518, 520];
      exactParametersSource = null;
    }
    if (profile === "swingVolume") {
      start = 3;
      end = 10;
      reps = 10;
      rest = 0;
      roundSeconds = 60;
      sources = [404];
      exactParametersSource = null;
    }
    if (profile === "pairedVolume") {
      start = 3;
      end = 10;
      reps = 5;
      rest = 90;
      roundSeconds = 120;
      sources = [120];
      exactParametersSource = null;
    }
    if (profile === "snatch") {
      start = 4;
      end = 20;
      reps = 5;
      rest = 0;
      roundSeconds = 60;
      step = c.step ?? 1;
      if (![1, 2].includes(step)) throw Error("Snatch set increment must be 1 or 2");
      sources = [411, 410];
      exactParametersSource = 411;
      density = [
        { sets: 16, reps: 6 },
        { sets: 14, reps: 7 },
        { sets: 12, reps: 8 },
        { sets: 11, reps: 9 },
        { sets: 10, reps: 10 },
      ];
    }
    if (profile === "grind") {
      start = 3;
      end = 10;
      reps = c.reps ?? 3;
      if (![3, 4, 5].includes(reps)) throw Error("Double-kettlebell reps must be 3, 4 or 5");
      rest = 150;
      roundSeconds = 180;
      sources = [366, 120];
      exactParametersSource = 366;
    }
    if (profile === "club") {
      start = c.startSets ?? 2;
      end = c.endSets ?? 6;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        start > 6 ||
        end < start ||
        end > 12
      )
        throw Error("Club set range must be 1–12, starting at 1–6");
      reps = c.seconds ?? 30;
      if (![15, 30, 45, 60].includes(reps)) throw Error("Choose a supported timed bout");
      timed = true;
      rest = c.restSeconds ?? 60;
      if (![30, 60, 90, 120, 180].includes(rest))
        throw Error("Choose a supported club rest interval");
      sources = [3];
    }
    if (profile === "wave") {
      if (
        c.cycleRevision !== undefined &&
        (!Number.isSafeInteger(c.cycleRevision) || c.cycleRevision < 0)
      )
        throw Error("Invalid wave cycle revision");
      if (
        !Number.isFinite(c.lightWeight) ||
        !Number.isFinite(c.heavyWeight) ||
        c.lightWeight <= 0 ||
        c.heavyWeight <= c.lightWeight
      )
        throw Error("Heavy weight must exceed the light weight");

      sources = [228, 403];
    }
    if (profile === "getup") {
      start = 1;
      end = 1;
      reps = 180;
      rest = 0;
      timed = true;
      step = c.stepSeconds ?? 60;
      if (![30, 60].includes(step)) throw Error("Get-up time step must be 30 or 60 seconds");
      if (c.weakSide !== undefined && !["left", "right"].includes(c.weakSide))
        throw Error("Choose left or right weaker side");
      sources = [423, 658];
      exactParametersSource = 423;
    }
    if (profile === "insideIntro") {
      start = 4;
      end = 10;
      reps = 5;
      rest = 0;
      step = 1;
      sources = [596];
      exactParametersSource = 596;
      if (c.weakSide !== undefined && !["left", "right"].includes(c.weakSide))
        throw Error("Choose left or right weaker side");
    }
    if (profile === "singleClub") {
      start = 4;
      end = 20;
      reps = 5;
      rest = 0;
      step = c.step ?? 1;
      if (![1, 2].includes(step)) throw Error("Single-arm club set increment must be 1 or 2");
      sources = [578, 581];
      exactParametersSource = 578;
    }
    if (profile === "getupDrill") {
      start = 1;
      end = 1;
      reps = 3;
      rest = 90;
      sources = m.teachingSources;
      exactParametersSource = m.practiceSourceNumbers;
    }
    if (profile === "clubIntermediate") {
      start = c.startSets ?? 2;
      end = c.endSets ?? 6;
      reps = c.repCount ?? 3;
      rest = 0;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        start > 6 ||
        end < start ||
        end > 12 ||
        ![3, 4, 5].includes(reps)
      )
        throw Error("Intermediate club practice needs 1–12 sets and 3–5 reps");
      sources = m.teachingSources;
      exactParametersSource = null;
    }
    if (profile === "crawl") {
      start = 2;
      end = 4;
      reps = 30;
      rest = 30;
      timed = true;
      sources = m.teachingSources;
      exactParametersSource = null;
    }
    if (profile === "swingSkill") {
      start = c.startSets ?? 2;
      end = c.endSets ?? 4;
      reps = c.repCount ?? m.reps;
      rest = 90;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        start > 4 ||
        end < start ||
        end > 6 ||
        ![3, 4, 5].includes(reps)
      )
        throw Error("Swing skill practice needs 1–6 sets and 3–5 reps per hand (app limits)");
      sources = m.teachingSources;
      exactParametersSource = null;
    }
    if (profile === "pairedSwingReps") {
      if (
        c.cycleRevision !== undefined &&
        (!Number.isSafeInteger(c.cycleRevision) || c.cycleRevision < 0)
      )
        throw Error("Invalid paired-swing cycle revision");
      start = 2;
      end = 2;
      reps = 6;
      rest = 90;
      sources = [142];
      exactParametersSource = null;
    }
    if (profile === "doubleHinge") {
      start = c.startSets ?? 2;
      end = c.endSets ?? 4;
      reps = c.repCount ?? m.reps;
      rest = 90;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        start > 4 ||
        end < start ||
        end > 6 ||
        ![3, 5, 6, 8, 10].includes(reps)
      )
        throw Error("Paired hinge practice needs 1–6 sets and a supported rep target (app limits)");
      sources = m.teachingSources;
      exactParametersSource = null;
    }
    if (profile === "doubleClub") {
      start = c.startSets ?? 2;
      end = c.endSets ?? 4;
      reps = c.repCount ?? 3;
      rest = 90;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        start > 4 ||
        end < start ||
        end > 6 ||
        ![3, 4, 5].includes(reps)
      )
        throw Error("Double-club practice needs 1–6 sets and 3–5 reps (app limits)");
      sources = m.teachingSources;
      exactParametersSource = null;
    }
    if (profile === "rowWave") {
      const baseline = c.cleanBaseline ?? 0;
      if (
        !Number.isInteger(baseline) ||
        baseline < 0 ||
        baseline > 200 ||
        (baseline > 0 && baseline < 5)
      )
        throw Error("Row wave needs a reviewed clean baseline of 5–200, or 0 to leave inactive");
      if (
        c.cycleRevision !== undefined &&
        (!Number.isSafeInteger(c.cycleRevision) || c.cycleRevision < 0)
      )
        throw Error("Invalid row baseline revision");
      if (baseline && !validRowHeight(c.baselineHeightCm))
        throw Error("Review the row baseline at a recorded secured-bar height");
      reps = Math.floor((baseline * 3) / 5);
      const minimum = baseline ? Math.ceil((3 * Math.floor((baseline * 4) / 5)) / (2 * reps)) : 2;
      start = c.startSets ?? Math.max(2, minimum);
      end = c.endSets ?? 4;
      rest = 90;
      if (baseline && start < minimum)
        throw Error(
          "This row baseline needs at least " +
            minimum +
            " lower-rep starting sets to fit one whole higher-rep set below the two-thirds volume cap",
        );
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 2 ||
        start > 4 ||
        end < start ||
        end > 6
      )
        throw Error("Row wave lower-rep set range must start at 2–4 and end at 2–6 (app limits)");
      sources = [89];
      exactParametersSource = 89;
    }
    if (profile === "bodyweightPractice") {
      start = c.startSets ?? 2;
      end = c.endSets ?? 4;
      reps = c.repCount ?? m.reps;
      rest = 90;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        start > 4 ||
        end < start ||
        end > 6 ||
        ![3, 4, 5, 6, 8, 10].includes(reps)
      )
        throw Error("Bodyweight practice needs 1–6 sets and a supported rep target");
      sources = m.teachingSources;
      exactParametersSource = null;
    }
    if (profile === "hipDropTimed") {
      start = 2;
      end = 4;
      reps = 30;
      rest = 60;
      timed = true;
      sources = [84];
      exactParametersSource = null;
    }
    if (profile === "ground") {
      start = c.startSets ?? 2;
      end = c.endSets ?? 4;
      reps = c.repCount ?? m.reps;
      rest = 60;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        start > 4 ||
        end < start ||
        end > 6 ||
        !(m.timed ? [30, 60, 90] : [3, 4, 5]).includes(reps)
      )
        throw Error("Ground practice needs 1–6 sets and a supported dose");
      sources = m.teachingSources;
      exactParametersSource = null;
    }
    if (profile === "deadliftPractice") {
      start = c.startSets ?? 2;
      end = c.endSets ?? 4;
      reps = c.repCount ?? 5;
      rest = 90;
      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        start > 4 ||
        end < start ||
        end > 6 ||
        ![3, 5, 8].includes(reps)
      )
        throw Error("Loaded hinge practice needs 1–6 sets and 3, 5 or 8 reps");
      sources = [704];
      exactParametersSource = null;
    }
    if (profile === "hingePractice") {
      start = 2;
      end = 3;
      reps = 10;
      rest = 60;
      sources = [704];
      exactParametersSource = 704;
    }
    if (profile === "pushup") {
      const baseline = c.cleanBaseline ?? 0,
        fraction = c.fraction ?? 0.4;
      if (
        !Number.isInteger(baseline) ||
        baseline < 0 ||
        baseline > 200 ||
        (baseline > 0 && baseline < 3) ||
        ![0.4, 0.5].includes(fraction)
      )
        throw Error("Use a conservative clean baseline of 3–200 and a 40% or 50% fraction");
      if (
        c.cycleRevision !== undefined &&
        (!Number.isSafeInteger(c.cycleRevision) || c.cycleRevision < 0)
      )
        throw Error("Invalid baseline revision");
      start = 10;
      end = 30;
      reps = Math.floor(baseline * fraction);
      rest = 0;
      step = c.step ?? 1;
      if (![1, 2].includes(step)) throw Error("Push-up set increment must be 1 or 2");
      roundSeconds = 60;
      sources = [609];
      exactParametersSource = 609;
    }
    const heavyReps = c.heavyReps ?? Math.max(1, Math.floor(m.reps * 0.6));
    if (profile === "wave" && (!Number.isInteger(heavyReps) || heavyReps < 1 || heavyReps > m.reps))
      throw Error("Heavy reps must be whole and no greater than light reps");
    const stages = [];
    if (profile === "reverseLadder") {
      for (const [r, min] of [
        [6, 1],
        [10, 3],
        [15, 3],
      ])
        for (let sets = min; sets <= 5; sets++) stages.push({ sets, reps: r, rest });
    } else if (profile === "swingVolume") {
      for (let sets = 3; sets <= 10; sets++) stages.push({ sets, reps: 10, rest: 0 });
      for (let reps = 11; reps <= 20; reps++) stages.push({ sets: 10, reps, rest: 0 });
    } else if (profile === "pairedSwingReps") {
      for (let count = 6; count <= 20; count += 2) stages.push({ sets: 2, reps: count, rest });
    } else if (profile === "getup") {
      for (let seconds = 180; seconds <= 600; seconds += step)
        stages.push({ sets: 1, reps: seconds, rest: 0 });
    } else if (profile === "getupDrill") {
      for (let count = 3; count <= m.practiceRepEnd; count++)
        stages.push({ sets: 1, reps: count, rest });
    } else {
      for (let sets = start; sets < end; sets += step) stages.push({ sets, reps, rest });
      stages.push({ sets: end, reps, rest });
    }
    const custom =
      profile === "club" && (start !== 2 || end !== 6 || rest !== 60)
        ? { start, end, rest }
        : profile === "wave" && heavyReps !== Math.max(1, Math.floor(m.reps * 0.6))
          ? { heavyReps }
          : null;
    let key =
      profile === "legacy" && Object.keys(c).length === 0
        ? "legacy-v1"
        : JSON.stringify([
            "rules-20261105-1",
            id,
            profile,
            reps,
            step,
            exposures,
            c.lightWeight,
            c.heavyWeight,
            c.stallStrategy || "repeat",
          ]);
    if (profile === "pairedSwingReps")
      key = JSON.stringify([
        "paired-swing-reps-v1",
        id,
        exposures,
        c.stallStrategy || "repeat",
        c.cycleRevision ?? 0,
      ]);
    if (custom) key = JSON.stringify([key, custom]);
    if (
      [
        "clubIntermediate",
        "ground",
        "deadliftPractice",
        "doubleClub",
        "bodyweightPractice",
        "doubleHinge",
        "swingSkill",
      ].includes(profile)
    )
      key = JSON.stringify([key, { start, end }]);
    if (profile === "pushup")
      key = JSON.stringify([key, c.cleanBaseline ?? 0, c.fraction ?? 0.4, c.cycleRevision ?? 0]);
    if (["getup", "insideIntro"].includes(profile))
      key = JSON.stringify([key, c.weakSide || "left"]);
    if (m.station === "rowBar")
      key = JSON.stringify([
        "row-practice-v1",
        profile,
        reps,
        start,
        end,
        exposures,
        c.stallStrategy || "repeat",
        s.equipment?.rowBar?.heightCm ?? null,
        "bent",
      ]);
    if (profile === "rowWave")
      key = JSON.stringify([
        ...JSON.parse(key),
        c.cleanBaseline ?? 0,
        Math.floor(((c.cleanBaseline ?? 0) * 4) / 5),
        c.cycleRevision ?? 0,
        c.baselineHeightCm ?? null,
      ]);
    if (m.station === "stepPlatform")
      key = JSON.stringify([
        "step-practice-v1",
        id,
        profile,
        reps,
        start,
        end,
        exposures,
        c.stallStrategy || "repeat",
        s.equipment?.stepPlatform?.heightCm ?? null,
      ]);
    if (profile === "wave" && (c.cycleRevision ?? 0) > 0)
      key = JSON.stringify(["wave-cycle-v1", id, c.cycleRevision, key]);
    const parameterNotes =
      profile === "reverseLadder"
        ? "Alternate left and right at each descending rung: 3-2-1, then 4-3-2-1, then 5-4-3-2-1. One complete continuous ladder is one set. Five 5-4-3-2-1 ladders give 75 repetitions per side. Starting with one ladder, the set sequence, rests and clean-exposure thresholds are app adaptations of the reviewed ladder and volume methods."
        : profile === "swingVolume"
          ? "Build toward ten sets of ten, then ten sets of twenty, within ten one-minute rounds. The three-set introduction, one-set/one-rep increments and clean-exposure checks are app choices. Each round includes work and rest; the timer never supplies completed reps."
          : profile === "pairedVolume"
            ? "For small 2kg increments, the reviewed example uses five repetitions and three through ten sets, with two- or three-minute rounds. This app route uses two-minute rounds and independent actual-work cycles; it does not claim to reproduce every three-weight rolling schedule."
            : profile === "hipDropTimed"
              ? "Source #84 gives a 30-second total alternating hip-touch example. Two to four sets, 60-second rests, clean-exposure gates, balanced alternating counts and recovery reductions are app choices. Record actual seconds and touches on both sides; 8–12 or 30 touches are contextual examples, not quotas. Timer completion never records physical work."
              : profile === "pairedSwingReps"
                ? "Source #142 describes starting around six reps and building toward sets of twenty. This optional app adaptation uses two fixed sets, adds two reps per step, rests 90 seconds and requires clean complete exposures. Those intermediate steps, sets, rests, pace and qualification gates are app choices. No automatic 60% loading, fixed-year qualification or paired-technique certification is inferred."
                : profile === "rowWave"
                  ? "Source #89 gives 60%/80% rep fractions, an 80% day at two-thirds of the 60% day volume, adding sets and optional 4–6-week baseline review. Whole-rep/whole-set floor rounding, a conservative user-reviewed baseline instead of a required maximum test, rolling alternation, 2–4 default lower-rep sets, 90-second rests and paired clean-exposure gates are app defaults. No fixed four-day week, forced retest or automatic geometry increase is imposed."
                  : id === "singleArmSwing"
                    ? "Introductory thumb-back technique is from #67; #446 distinguishes hard-style from soft-style endurance. Sets/reps/rest, bilateral counting, recent-practice gates, planning pace and load caps are app defaults. No source numerical program, soft-style endurance cycle or automatic paired admission is claimed."
                    : profile === "swingSkill"
                      ? "Hand-change instruction and two-hand review are from #185; broader single-bell preparation is discussed in #142. Rep counting per driving hand, sets/reps/rest, recent-practice gates, planning pace and load caps are app defaults. No numerical hand-change program or automatic paired-bell admission is claimed."
                      : profile === "doubleHinge"
                        ? "Technique, deadlift-before-swing order and lighter per-bell preparation are from #142. Reps/sets/rest, recent-practice gates, planning pace and load-review caps are app defaults. Source 6-to-20 rep, multi-year and approximate load examples are context, not automatic targets or mastery tests."
                        : m.station === "stepPlatform"
                          ? "Unloaded alternating and static-foot technique, equal sides and controlled deceleration are from #97. Reps/sets/rest, fixed-height comparison, exposure/recovery gates and planning pace are Strength Lab app defaults. No automatic height or external-load progression is prescribed."
                          : profile === "bodyweightPractice"
                            ? "Technique and fixed-variable volume principles are from #89. Selected reps/sets/rest, stable-height comparison, exposure/recovery gates and planning pace are app defaults. No maximum test or full 60/80% program is prescribed."
                            : profile === "crawl"
                              ? "Thirty-second work/rest intervals follow #88/#554 learning examples. Applying them to this crawl, 2–4 bouts, exposure gates and recovery doses are Strength Lab adaptations. No automatic 20/10, 60/60 or four-minute endurance advancement is inferred."
                              : profile === "doubleClub"
                                ? "Technique and breakdown order are source-reviewed. All rep/set/rest targets, prerequisite evidence counts, exposure gates, load increases and recovery reductions are Strength Lab adaptations, not a source double-club program."
                                : id === "singleRackSquat"
                                  ? "The 3–5 reps per side and fixed-rep/add-set method are from #305. The selected 3 reps, 2–4-set range, 90-second rest, exposure and recovery gates are Strength Lab choices."
                                  : m.foundationPractice
                                    ? "Technique is source-reviewed; rep/set/rest targets, exposure gates and recovery doses are Strength Lab defaults."
                                    : m.complex
                                      ? "Combination teaching is source-linked; complex dose/rest and component-evidence gates are Strength Lab decisions, not a universal worked-example prescription."
                                      : profile === "deadliftPractice"
                                        ? "Loaded hinge teaching and preparation are from #704. Loaded rep/set/rest targets, recent unloaded evidence and promotion gates are configurable app defaults; the source 2–3×10 example is explicitly unloaded."
                                        : profile === "ground"
                                          ? "Teaching and the two-hand to single-hand sequence are source-supported. Sets, rest, rep targets and exposure gates are app defaults. Bear-squat 60/90-second bouts are #100 examples; the 30-second option is an app regression; hip-drop rep practice is an app alternative to the #84 timed example."
                                          : profile === "hingePractice"
                                            ? "Unloaded 2–3×10 is from #704; rest and pace are app defaults."
                                            : profile === "pushup"
                                              ? "EMOM span and baseline fraction are from #609; conservative input, rounding and promotion/recovery gates are app choices."
                                              : profile === "getupDrill"
                                                ? "Sets, rest and evidence gates are app defaults; only the hand-support light-load rep range has numeric support in #372."
                                                : profile === "clubIntermediate"
                                                  ? "Teaching and the general volume method are source-linked; these intermediate set/rep targets and evidence gates are app defaults."
                                                  : "";
    return {
      movement: id,
      profile,
      parameterNotes,
      ...(profile === "rowWave"
        ? {
            higherStages: stages.map((x) => ({
              sets: Math.floor(
                (x.sets * x.reps * 2) /
                  (3 * Math.max(1, Math.floor(((c.cleanBaseline ?? 0) * 4) / 5))),
              ),
              reps: Math.floor(((c.cleanBaseline ?? 0) * 4) / 5),
              rest,
            })),
          }
        : {}),
      continuous: ["getup", "singleClub", "clubIntermediate", "insideIntro"].includes(profile),
      betweenExercises: ["singleClub", "clubIntermediate"].includes(profile) ? 120 : 0,
      durationScope: ["getup", "hipDropTimed"].includes(profile) ? "total" : null,
      weakSide: profile === "hipDropTimed" ? null : c.weakSide || "left",
      heavyReps,
      label:
        id === "singleArmSwing" ? "Introductory single-arm swing practice" : PROFILE_NAMES[profile],
      key,
      kind: exactParametersSource === null ? "app-default" : "transcript-example",
      volume: { start, end, reps, rest },
      stages,
      density,
      roundSeconds,
      timed,
      exposures,
      principleSources: sources,
      exactParametersSource,
      promotion: `${exposures} clean complete exposures (app setting)`,
      endpoint: "explicit review",
      config: c,
    };
  }
  function availableProfiles(id) {
    if (id === "complexCleanPress") return ["legacy", "reverseLadder"];
    if (id === "swing") return ["legacy", "wave", "swingVolume"];
    if (id === "hipDropTwoHand") return ["ground", "hipDropTimed"];
    if (id === "doubleSwing") return ["doubleHinge", "pairedSwingReps"];
    if (id === "bodyweightRow") return ["bodyweightPractice", "rowWave"];
    if (MOVES[id]?.defaultProfile) return [MOVES[id].defaultProfile];
    if (id === "snatch") return ["snatch"];
    if (["doublePress", "doubleSquat"].includes(id)) return ["grind", "pairedVolume"];
    if (MOVES[id]?.gear === "club") return ["legacy", "club"];
    if (["swing", "squat", "press", "row", "clean"].includes(id)) return ["legacy", "wave"];
    return ["legacy"];
  }
  // Read both unchanged legacy wave keys and explicitly revised comparison identities.
  function waveRecordRevision(record, id) {
    try {
      let key = JSON.parse(record.policyKey);
      if (
        key[0] === "wave-cycle-v1" &&
        key[1] === id &&
        Number.isSafeInteger(key[2]) &&
        key[2] >= 0
      )
        return key[2];
      if (typeof key[0] === "string" && key[0].startsWith("[")) key = JSON.parse(key[0]);
      if (key[1] === id && key[2] === "wave") return 0;
    } catch {}
    return record.profile === "wave" ? 0 : -1;
  }
  function configureMovement(s, id, config) {
    // Compare the effective cycle at the prior revision; explicit reviews may already request a newer one.
    const changedBaselineCycle = (candidate, revision) =>
      policyFor(id, s).key !==
      policyFor(id, {
        ...s,
        programming: { ...s.programming, [id]: { ...candidate, cycleRevision: revision } },
      }).key;
    if (config.profile === "wave") {
      const previous = s.programming?.[id] || {};
      config = { ...config };
      if (
        config.cycleRevision !== undefined &&
        (!Number.isSafeInteger(config.cycleRevision) || config.cycleRevision < 0)
      )
        throw Error("Invalid wave cycle revision");
      if (previous.profile === "wave") {
        const revision = previous.cycleRevision ?? 0;
        config.cycleRevision = Math.max(
          config.cycleRevision ?? revision,
          revision + (changedBaselineCycle(config, revision) ? 1 : 0),
        );
      } else {
        const revisions = records(s, id)
          .map((x) => waveRecordRevision(x, id))
          .filter((x) => x >= 0);
        config.cycleRevision = Math.max(
          config.cycleRevision ?? 0,
          revisions.length ? revisions.reduce((max, value) => Math.max(max, value), -1) + 1 : 0,
        );
      }
    }
    if (id === "pushup" && (config.profile === undefined || config.profile === "pushup")) {
      const previous = s.programming?.[id] || {},
        revision = previous.cycleRevision ?? 0;
      config = { ...config };
      if (
        config.cycleRevision !== undefined &&
        (!Number.isSafeInteger(config.cycleRevision) || config.cycleRevision < 0)
      )
        throw Error("Invalid baseline revision");
      config.cycleRevision = Math.max(
        config.cycleRevision ?? revision,
        revision + (changedBaselineCycle(config, revision) ? 1 : 0),
      );
    }
    if (id === "doubleSwing" && config.profile === "pairedSwingReps") {
      const previous = s.programming?.[id] || {};
      config = { ...config };
      if (
        config.cycleRevision !== undefined &&
        (!Number.isSafeInteger(config.cycleRevision) || config.cycleRevision < 0)
      )
        throw Error("Invalid paired-swing cycle revision");
      if (previous.profile === "pairedSwingReps") {
        const changed =
          (previous.exposures ?? 2) !== (config.exposures ?? 2) ||
          (previous.stallStrategy || "repeat") !== (config.stallStrategy || "repeat");
        config.cycleRevision = Math.max(
          (previous.cycleRevision ?? 0) + (changed ? 1 : 0),
          config.cycleRevision ?? 0,
        );
      } else {
        const revisions = records(s, id)
          .filter((x) => x.profile === "pairedSwingReps")
          .map((x) => {
            try {
              return JSON.parse(x.policyKey)[4];
            } catch {
              return -1;
            }
          })
          .filter(Number.isSafeInteger);
        config.cycleRevision = Math.max(
          config.cycleRevision ?? 0,
          revisions.length ? revisions.reduce((a, b) => Math.max(a, b), -1) + 1 : 0,
        );
      }
    }
    if (id === "bodyweightRow" && config.profile === "rowWave") {
      const previous = s.programming?.[id] || {};
      config = { ...config };
      if (
        config.cycleRevision !== undefined &&
        (!Number.isSafeInteger(config.cycleRevision) || config.cycleRevision < 0)
      )
        throw Error("Invalid row baseline revision");
      if (config.cleanBaseline > 0 && config.baselineHeightCm === undefined)
        config.baselineHeightCm = s.equipment?.rowBar?.heightCm;
      if (previous.profile === "rowWave") {
        const revision = previous.cycleRevision ?? 0;
        config.cycleRevision = Math.max(
          config.cycleRevision ?? revision,
          revision + (changedBaselineCycle(config, revision) ? 1 : 0),
        );
      } else {
        const revisions = records(s, id)
          .filter((x) => x.profile === "rowWave")
          .map((x) => {
            try {
              return JSON.parse(x.policyKey)[11];
            } catch {
              return -1;
            }
          })
          .filter(Number.isSafeInteger);
        config.cycleRevision = Math.max(
          config.cycleRevision ?? 0,
          revisions.length ? revisions.reduce((max, value) => Math.max(max, value), -1) + 1 : 0,
        );
      }
    }
    if (
      config.profile === "legacy" &&
      (config.exposures ?? 2) === 2 &&
      (!config.stallStrategy || config.stallStrategy === "repeat")
    )
      config = {};
    const next = { ...s, programming: { ...s.programming, [id]: config } };
    const policy = policyFor(id, next);
    if (
      policy.profile === "wave" &&
      ![config.lightWeight, config.heavyWeight].every((w) =>
        (s.equipment?.[MOVES[id].gear] || []).includes(w),
      )
    )
      throw Error("Both wave weights must be available");
    return next;
  }
  // #89 fractions/volume relationship; joint gates and rolling timing are app choices.
  function replayRowWave(s, id, policy, opts) {
    const h = records(s, id, opts).filter(
      (x) => x.policyKey === policy.key && Number(x.weight) === 0,
    );
    let stage = 0,
      track = "lower",
      counts = { lower: 0, higher: 0 },
      fail = 0,
      ready = false,
      lastEligibleKey = null;
    const shape = () => (track === "higher" ? policy.higherStages[stage] : policy.stages[stage]);
    for (const x of h) {
      if (deliveredLight(x)) continue;
      if (x.mode === "time-fit" && deliveredTarget(x)) {
        counts = { lower: 0, higher: 0 };
        track = "lower";
        continue;
      }
      if (["reentry", "recovery", "rebuild", "deload"].includes(x.mode)) {
        counts = { lower: 0, higher: 0 };
        track = "lower";
        if (deliveredReduced(x)) fail = 0;
        continue;
      }
      if (x.setupChanged && x.quality === "clean" && !x.pain) {
        counts = { lower: 0, higher: 0 };
        track = "lower";
        continue;
      }
      const target = shape();
      if (
        progressionCredit(x) &&
        x.track === track &&
        x.targetSets === target.sets &&
        x.targetReps === target.reps &&
        Math.abs(Number(x.rest) - target.rest) < 1
      ) {
        fail = 0;
        if (!ready) {
          counts[track]++;
          if (counts.lower >= policy.exposures && counts.higher >= policy.exposures) {
            lastEligibleKey = x._key;
            if (stage < policy.stages.length - 1) {
              stage++;
              counts = { lower: 0, higher: 0 };
            } else ready = true;
          }
        }
        track = track === "lower" ? "higher" : "lower";
      } else {
        counts = { lower: 0, higher: 0 };
        track = "lower";
        if (x.actualSets > 0 || ["hard", "breakdown", "pain"].includes(x.quality) || x.pain) fail++;
      }
    }
    return {
      ...shape(),
      phase: ready ? "ready" : "volume",
      stagePhase: "volume",
      stage,
      track,
      weight: 0,
      streak: Math.min(counts.lower, counts.higher),
      waveCounts: counts,
      fail,
      cycles: ready ? 1 : 0,
      lastEligibleKey,
      last: h.at(-1) || null,
      exposures: h.length,
    };
  }
  // One dated reset boundary for progression and prerequisite evidence; history stays intact.
  function recordsAfterLoadReset(s, id, opts = {}) {
    const all = records(s, id),
      resetAfter = s.loadResetAfter?.[id],
      boundary = resetAfter ? all.findIndex((x) => x._key === resetAfter) : -1,
      start = s.loadComparisonStarts?.[id],
      through = evidenceDay(opts);
    // A conservative rebuild choice excludes receipts already known at selection,
    // even if a later correction moves their dates across the old record anchor.
    const prior = start ? new Set(start.priorKeys) : null,
      startDay = start ? calendarDay(start.from) : null,
      eligible = (x) =>
        (!start || (!prior.has(x._key) && calendarDay(x.date) >= startDay)) &&
        calendarDay(x.date) <= through;
    if (start && resetAfter === start.anchor)
      return { futureBoundary: false, history: all.filter(eligible) };
    if (resetAfter && resetAfter !== "__start__" && boundary < 0)
      throw Error(
        "Missing load reset anchor: restore or repair training history before progressing",
      );
    const futureBoundary = boundary >= 0 && calendarDay(all[boundary].date) > through;
    return {
      futureBoundary,
      history: (!futureBoundary && boundary >= 0 ? all.slice(boundary + 1) : all).filter(eligible),
    };
  }
  // #259 supplies the alternate lower-rep/add-set principle. Eligibility, the
  // existing cycle's volume goal, one-set steps and clean-exposure gates are app rules.
  function alternateVolumeStart(id, policy, target, failed, stagePhase = "volume", minutes = 60) {
    if (
      policy.config.stallStrategy !== "redistribute" ||
      stagePhase !== "volume" ||
      !["legacy", "bodyweightPractice"].includes(policy.profile) ||
      MOVES[id].complex ||
      policy.timed ||
      policy.roundSeconds ||
      policy.continuous ||
      target.reps < 3
    )
      return null;
    const incomplete =
        failed && (failed.actualSets < failed.targetSets || failed.actualReps < failed.targetReps),
      reps = Math.max(1, Math.floor(target.reps * (incomplete ? 0.6 : 0.8))),
      sets = Math.ceil((target.sets * target.reps) / reps),
      goal = policy.stages.at(-1),
      endSets = Math.max(sets, Math.ceil((goal.sets * goal.reps) / reps));
    const cap = Math.floor(
      ((timeBudget(minutes).main - 0.55 + target.rest / 60) * 60) /
        (targetSeconds(id, reps, policy) + target.rest),
    );
    if (cap < sets) return null;
    return {
      version: 1,
      sets,
      reps,
      rest: target.rest,
      endSets: Math.min(endSets, cap, 200),
      streak: 0,
      minutes,
    };
  }
  function replay(s, id, policy, track = "base", opts = {}) {
    if (policy.profile === "rowWave") return replayRowWave(s, id, policy, opts);
    const { history, futureBoundary } = recordsAfterLoadReset(s, id, opts);
    let h = history.filter(
      (x) => (x.policyKey || "legacy-v1") === policy.key && (x.track || "base") === track,
    );
    const approved =
      !MOVES[id].bodyweight &&
      policy.profile !== "wave" &&
      !futureBoundary &&
      Number(s.nextWeights?.[id]) > 0
        ? Number(s.nextWeights[id])
        : 0;
    // Older choices have no stored anchor: keep the last genuinely different-load
    // boundary so returning to a former load cannot revive an old earned cycle.
    if (approved && !s.loadResetAfter?.[id]) {
      const boundary = h.findLastIndex((x) => Number(x.weight) !== approved && deliveredLoad(x));
      if (boundary >= 0) h = h.slice(boundary + 1);
    }
    let stage = 0,
      stagePhase = "volume",
      ready = false,
      streak = 0,
      fail = 0,
      cycles = 0,
      weight = MOVES[id].bodyweight
        ? 0
        : policy.profile === "wave"
          ? track === "heavy"
            ? policy.config.heavyWeight
            : policy.config.lightWeight
          : approved || Number(s.weights?.[id]) || 0,
      lastEligibleKey = null,
      alternateVolume = null,
      lastDifficulty = null;
    const shape = () =>
      stagePhase === "density" ? { ...policy.density[stage], rest: 0 } : policy.stages[stage];
    for (const x of h) {
      if (approved && Number(x.prescription?.weight ?? x.weight) !== approved) {
        streak = 0;
        continue;
      }
      if (
        !MOVES[id].bodyweight &&
        !approved &&
        Number(x.weight) > 0 &&
        Number(x.weight) !== weight &&
        deliveredLoad(x)
      ) {
        weight = Number(x.weight);
        stage = 0;
        stagePhase = "volume";
        ready = false;
        streak = 0;
        fail = 0;
        alternateVolume = null;
        lastDifficulty = null;
      }
      // Undelivered work written for another load is not difficulty in this comparison.
      // Known unresolved pain still holds the whole movement in stateFor.
      if (!MOVES[id].bodyweight && Number(x.prescription?.weight ?? x.weight) !== weight) {
        streak = 0;
        continue;
      }
      // Only newly written alternate-cycle receipts opt into persistent rebuilding.
      // Unmarked rebuild receipts retain their one-exposure interpretation.
      if (
        !alternateVolume &&
        fail >= 2 &&
        x.mode === "rebuild" &&
        x.prescription?.alternateVolume?.version === 1 &&
        deliveredReduced(x)
      )
        alternateVolume = alternateVolumeStart(
          id,
          policy,
          shape(),
          lastDifficulty,
          stagePhase,
          x.prescription.alternateVolume.minutes,
        );
      if (alternateVolume) {
        streak = 0;
        const a = alternateVolume,
          written = x.prescription?.alternateVolume;
        if (
          x.mode === "rebuild" &&
          written?.version === 1 &&
          written.sets === a.sets &&
          written.reps === a.reps &&
          written.rest === a.rest &&
          written.endSets === a.endSets &&
          written.minutes === a.minutes &&
          x.targetSets === a.sets &&
          x.targetReps === a.reps &&
          Number(x.rest) === a.rest &&
          Number(x.weight) === weight &&
          deliveredReduced(x)
        ) {
          fail = 0;
          a.streak++;
          if (a.streak >= policy.exposures) {
            a.streak = 0;
            if (a.sets < a.endSets) a.sets++;
            else alternateVolume = null;
          }
        } else {
          a.streak = 0;
          if (x.actualSets > 0 || ["hard", "breakdown", "pain"].includes(x.quality) || x.pain) {
            if (!deliveredReduced(x)) fail++;
          }
        }
        continue;
      }
      if (x.pain || x.quality === "pain") {
        streak = 0;
        fail++;
        continue;
      }
      if (deliveredLight(x) && Number(x.weight) === weight) continue;
      if (x.mode === "time-fit" && deliveredTarget(x) && Number(x.weight) === weight) {
        if (!controlledSupportingDose(x)) streak = 0;
        continue;
      }
      if (["rebuild", "reentry", "recovery", "deload"].includes(x.mode)) {
        streak = 0;
        if (deliveredReduced(x) && Number(x.weight) === weight) {
          if (
            x.mode === "rebuild" ||
            fail < 2 ||
            !alternateVolumeStart(id, policy, shape(), lastDifficulty, stagePhase)
          )
            fail = 0;
        } else if (x.actualSets > 0 || ["hard", "breakdown"].includes(x.quality))
          lastDifficulty = x;
        continue;
      }
      if (MOVES[id].station && x.setupChanged && x.quality === "clean" && !x.pain) {
        streak = 0;
        continue;
      }
      if (x.quality !== "clean" || x.completed === false) {
        streak = 0;
        if (x.actualSets > 0 || ["hard", "breakdown"].includes(x.quality)) {
          fail++;
          lastDifficulty = x;
        }
        continue;
      }
      const target = shape();
      if (ready) {
        if (
          progressionCredit(x) &&
          Number(x.weight) === weight &&
          x.targetSets === target.sets &&
          x.targetReps === target.reps &&
          Math.abs(Number(x.rest) - target.rest) < 1
        ) {
          fail = 0;
          lastEligibleKey = x._key;
          if (stagePhase === "volume" && policy.density && s.cycleChoices?.[id]?.at === x._key) {
            stagePhase = "density";
            stage = 0;
            ready = false;
            streak = 0;
          }
        }
        continue;
      }
      if (
        progressionCredit(x) &&
        Number(x.weight) === weight &&
        x.targetSets === target.sets &&
        x.targetReps === target.reps &&
        Math.abs(Number(x.rest) - target.rest) < 1
      ) {
        fail = 0;
        streak++;
        if (streak >= policy.exposures) {
          streak = 0;
          lastEligibleKey = x._key;
          const steps = stagePhase === "density" ? policy.density : policy.stages;
          if (stage < steps.length - 1) stage++;
          else {
            ready = true;
            cycles++;
            if (stagePhase === "volume" && policy.density && s.cycleChoices?.[id]?.at === x._key) {
              stagePhase = "density";
              stage = 0;
              ready = false;
            }
          }
        }
      } else streak = 0;
    }
    return {
      ...shape(),
      ...(alternateVolume ? { alternateVolume } : {}),
      phase: ready ? "ready" : stagePhase,
      stagePhase,
      stage,
      weight,
      streak,
      fail,
      cycles,
      lastEligibleKey,
      last: h.at(-1) || null,
      exposures: h.length,
    };
  }
  // #228 lower heavy work; configured weights, light progression and qualification are app rules.
  function waveHeavySets(lightWork, reps, weight) {
    const unit = reps * weight;
    if (!Number.isFinite(lightWork) || !Number.isFinite(unit) || unit <= 0) return 0;
    let sets = Math.max(0, Math.ceil(lightWork / unit) - 1);
    while (sets > 0 && sets * unit >= lightWork) sets--;
    while ((sets + 1) * unit < lightWork) sets++;
    return sets;
  }
  function replayWave(s, id, policy, opts) {
    const h = recordsAfterLoadReset(s, id, opts).history.filter((x) => x.policyKey === policy.key);
    let track = "light",
      stage = 0,
      streak = 0,
      ready = false,
      lastLight = null;
    const failures = { light: 0, heavy: 0 },
      eligible = { light: null, heavy: null };
    const lightShape = () => policy.stages[stage];
    const lightWork = () => {
      const x = lastLight || lightShape();
      return (x.targetSets ?? x.sets) * (x.targetReps ?? x.reps) * policy.config.lightWeight;
    };
    const shape = () =>
      track === "light"
        ? lightShape()
        : {
            sets: waveHeavySets(lightWork(), policy.heavyReps, policy.config.heavyWeight),
            reps: policy.heavyReps,
            rest: policy.volume.rest,
          };
    for (const x of h) {
      const actualTrack = x.track === "light" || x.track === "heavy" ? x.track : track,
        weight = actualTrack === "light" ? policy.config.lightWeight : policy.config.heavyWeight;
      if (x.pain || x.quality === "pain") {
        failures[actualTrack]++;
        if (actualTrack === "light") streak = 0;
        continue;
      }
      if (deliveredLight(x) && Number(x.weight) === weight) continue;
      if (x.mode === "time-fit" && deliveredTarget(x) && Number(x.weight) === weight) {
        if (actualTrack === "light") streak = 0;
        continue;
      }
      if (["rebuild", "reentry", "recovery", "deload"].includes(x.mode)) {
        if (actualTrack === "light") streak = 0;
        if (deliveredReduced(x) && Number(x.weight) === weight && actualTrack === track)
          failures[actualTrack] = 0;
        continue;
      }
      const target = shape(),
        matches =
          x.track === track &&
          Number(x.weight) ===
            (track === "light" ? policy.config.lightWeight : policy.config.heavyWeight) &&
          x.targetSets === target.sets &&
          x.targetReps === target.reps &&
          Math.abs(Number(x.rest) - target.rest) < 1;
      if (
        progressionCredit(x) &&
        matches &&
        !["baseline", "review", "prerequisite", "time-fit"].includes(x.mode)
      ) {
        failures[track] = 0;
        if (track === "light") {
          lastLight = x;
          if (ready) eligible.light = x._key;
          else if (++streak >= policy.exposures) {
            streak = 0;
            eligible.light = x._key;
            if (stage < policy.stages.length - 1) stage++;
            else ready = true;
          }
        } else eligible.heavy = x._key;
        track = track === "light" ? "heavy" : "light";
      } else {
        if (actualTrack === "light") streak = 0;
        if (x.actualSets > 0 || ["hard", "breakdown"].includes(x.quality)) failures[actualTrack]++;
      }
    }
    return {
      ...shape(),
      phase: ready ? "ready" : "volume",
      stagePhase: "volume",
      stage,
      track,
      weight: track === "light" ? policy.config.lightWeight : policy.config.heavyWeight,
      streak: track === "light" ? streak : 0,
      fail: failures[track],
      cycles: ready ? 1 : 0,
      lastEligibleKey: eligible[track],
      last: h.filter((x) => x.track === track).at(-1) || null,
      exposures: h.filter((x) => x.track === track).length,
      waveLightWork: lightWork(),
    };
  }
  function painVariants(id) {
    return ["clubInside", "clubInsideIntro"].includes(id)
      ? ["clubInside", "clubInsideIntro"]
      : [id];
  }
  function memoizedQuery(s, opts, key, compute) {
    const cache = opts._memo;
    if (!(cache instanceof WeakMap)) return compute();
    let bucket = cache.get(s);
    if (!bucket) {
      bucket = new Map();
      cache.set(s, bucket);
    }
    if (bucket.has(key)) return bucket.get(key);
    const value = compute();
    bucket.set(key, value);
    return value;
  }
  // Replay this movement's actual records into its current cycle state; cache only within a snapshot.
  function stateFor(s, id, opts = {}) {
    return memoizedQuery(
      s,
      opts,
      "state:" + id + ":" + String(opts.now) + ":" + String(opts.evidenceThrough),
      () => uncachedStateFor(s, id, opts),
    );
  }
  function introductionPainKeys(s, id) {
    if (!s.introduction && !s.introductionArchive?.length) return [];
    const intro =
      typeof module === "object" && module.exports
        ? require("./introduction")
        : globalThis.StrengthIntroduction;
    return intro?.painKeys(s, id) || [];
  }
  function uncachedStateFor(s, id, opts = {}) {
    const policy = policyFor(id, s),
      all = records(s, id),
      through = evidenceDay(opts),
      h = through === Infinity ? all : all.filter((x) => calendarDay(x.date) <= through),
      resolvedKeys = s.painResolutions?.[id]?.painKeys || [];
    const start = s.loadComparisonStarts?.[id],
      priorKnown = start ? new Set(start.priorKeys) : null,
      startDay = start ? calendarDay(start.from) : null,
      mayAcknowledge = (x) => !start || !priorKnown.has(x._key) || calendarDay(x.date) <= startDay;
    const reviewedIndex = h.reduce(
        (last, x, index) => (resolvedKeys.includes(x._key) ? index : last),
        -1,
      ),
      priorReturnKeys = s.painResolutions?.[id]?.priorReturnKeys,
      priorReturns = new Set(priorReturnKeys || []);
    // Known unresolved pain remains a hold even if its record date is in the future.
    const hold = painVariants(id).some(
      (peer) =>
        introductionPainKeys(s, peer).some(
          (key) => !(s.painResolutions?.[peer]?.introKeys || []).includes(key),
        ) ||
        (peer === id ? all : records(s, peer)).some(
          (x) =>
            (x.pain || x.quality === "pain") &&
            !(s.painResolutions?.[peer]?.painKeys || []).includes(x._key),
        ),
    )
      ? "Pain reported: stop and review this movement."
      : "";
    // A new review requires new return work; retain legacy interpretation when its snapshot is absent.
    const reviewRecovery =
      (priorReturnKeys !== undefined ||
        reviewedIndex >= 0 ||
        resolvedKeys.some((key) => !all.some((x) => x._key === key))) &&
      !h
        .slice(reviewedIndex + 1)
        .some(
          (x) =>
            mayAcknowledge(x) &&
            !priorReturns.has(x._key) &&
            x.performed &&
            ["reentry", "recovery"].includes(x.mode) &&
            deliveredReduced(x),
        );
    // A physical touch does not finish a prescribed return; later valid ordinary work remains valid.
    let reentryPending = false;
    for (const x of h) {
      if (!mayAcknowledge(x)) continue;
      if (x.mode === "reentry" && !setupOnly(x)) reentryPending = !deliveredReduced(x);
      else if (
        reentryPending &&
        (deliveredReduced(x) || (progressionCredit(x) && x.actualSets > 0 && !x.setupChanged))
      )
        reentryPending = false;
    }
    let result =
        policy.profile === "wave"
          ? replayWave(s, id, policy, opts)
          : replay(s, id, policy, "base", opts),
      track = result.track || "base";
    return {
      ...result,
      hold,
      reviewRecovery,
      reentryPending,
      policy,
      track,
      allExposures: h.length,
    };
  }
  function resolvePain(s, id) {
    if (!MOVES[id]) throw Error("Unknown movement");
    const ids = painVariants(id),
      newlyReviewed = ids.some(
        (peer) =>
          introductionPainKeys(s, peer).some(
            (key) => !(s.painResolutions?.[peer]?.introKeys || []).includes(key),
          ) ||
          records(s, peer).some(
            (x) =>
              (x.pain || x.quality === "pain") &&
              !(s.painResolutions?.[peer]?.painKeys || []).includes(x._key),
          ),
      );
    const reviews = { ...s.painResolutions };
    for (const peer of ids) {
      const h = records(s, peer),
        previous = s.painResolutions?.[peer],
        painKeys = h.filter((x) => x.pain || x.quality === "pain").map((x) => x._key),
        priorReturnKeys = newlyReviewed
          ? h.filter((x) => ["reentry", "recovery"].includes(x.mode)).map((x) => x._key)
          : previous?.priorReturnKeys;
      reviews[peer] = {
        painKeys,
        ...(introductionPainKeys(s, peer).length
          ? { introKeys: introductionPainKeys(s, peer) }
          : {}),
        ...(priorReturnKeys !== undefined ? { priorReturnKeys } : {}),
      };
    }
    return { ...s, painResolutions: reviews };
  }
  function readinessFor(s, now = new Date()) {
    const date =
      typeof now === "string" && /^\d{4}-\d{2}-\d{2}$/.test(now)
        ? now
        : new Date(now).toLocaleDateString("sv-SE");
    return s.todayReadiness?.date === date &&
      ["normal", "low", "great"].includes(s.todayReadiness.value)
      ? s.todayReadiness.value
      : "normal";
  }
  function movementGap(s, id, now = new Date(), evidenceThrough) {
    const last = records(s, id, { now, evidenceThrough })
      .filter((x) => x.actualSets > 0)
      .at(-1);
    if (!last) return 0;
    return Math.max(0, Math.floor(calendarDay(now) - calendarDay(last.date)));
  }
  // App continuity rule: only registry-gated descendants may maintain a previously
  // qualified prerequisite. This transfers recency, never exposures, load or mastery.
  function gatedDescendant(child, parent, seen = new Set()) {
    if (!MOVES[child] || seen.has(child)) return false;
    seen.add(child);
    return (MOVES[child].practicePrereqs || []).some(
      (id) => id === parent || gatedDescendant(id, parent, seen),
    );
  }
  // Qualification belongs to the current uninterrupted comparison, not any recent touch.
  function comparisonRecords(s, id, st, opts, writtenLoads = false) {
    const scoped = recordsAfterLoadReset(s, id, opts).history,
      policy = st.policy;
    const load = (x) => Number(writtenLoads && x.prescription ? x.prescription.weight : x.weight);
    const compatible = (x) =>
      (x.policyKey || "legacy-v1") === policy.key &&
      (policy.profile === "wave"
        ? (x.track === "light" && load(x) === policy.config.lightWeight) ||
          (x.track === "heavy" && load(x) === policy.config.heavyWeight)
        : load(x) === st.weight);
    const boundary = scoped.findLastIndex((x) => !compatible(x));
    return scoped.slice(boundary + 1);
  }
  function comparablePractice(s, id, st, opts) {
    const policy = st.policy,
      history = comparisonRecords(s, id, st, opts).filter(
        (x) =>
          Number(x.weight) === st.weight && (policy.profile !== "wave" || x.track === st.track),
      );
    const last = history.filter((x) => x.actualSets > 0).at(-1),
      absence = s.trainingDefaults?.reentryDays ?? 14;
    return { history, recent: !!last && calendarDay(opts.now) - calendarDay(last.date) <= absence };
  }
  function knownMovementControl(s, id, parent, opts) {
    const m = MOVES[id];
    if (
      !m ||
      m.bodyweight ||
      !(m.practicePrereqs || []).includes(parent) ||
      (m.requires || []).some((k) => s.skills?.[k] !== true)
    )
      return false;
    const child = stateFor(s, id, opts);
    if (child.hold || child.weight <= 0) return false;
    const h = records(s, id, opts);
    let count = 0,
      last = null;
    for (const r of h) {
      if (r.pain || ["pain", "hard", "breakdown"].includes(r.quality)) {
        count = 0;
        last = null;
        continue;
      }
      if (!r.actualSets) continue;
      const sets = (r.sets || []).filter((x) => x.done && !x.skipped),
        good =
          r.quality === "clean" &&
          !r.pain &&
          r.prescription?.id === id &&
          sets.length &&
          sets.every((x) => validWorkingWeight(id, x.weight)) &&
          completeRecord(r.prescription, r.sets, r.quality, r.pain).performed;
      if (good) {
        if (progressionCredit(r)) count++;
        last = r;
      }
    }
    if (!last || count < (s.trainingDefaults?.skillExposures ?? 2)) return false;
    const seen = new Set();
    function safe(p) {
      if (seen.has(p)) return true;
      seen.add(p);
      const ancestor = MOVES[p],
        st = stateFor(s, p, opts);
      if (
        !ancestor ||
        st.hold ||
        st.reviewRecovery ||
        (ancestor.requires || []).some((k) => s.skills?.[k] !== true)
      )
        return false;
      const adverse = records(s, p, opts).some(
        (r) =>
          (r.date > last.date ||
            (r.date === last.date &&
              (r._sessionOrder > last._sessionOrder ||
                (r._sessionOrder === last._sessionOrder && r._itemOrder > last._itemOrder)))) &&
          (r.pain || ["pain", "hard", "breakdown"].includes(r.quality)) &&
          (r.quality === "breakdown" ||
            (r.sets || []).some((x) => x.done && !x.skipped && Number(x.weight) <= child.weight) ||
            (!r.actualSets && Number(r.weight) <= child.weight)),
      );
      return !adverse && (ancestor.practicePrereqs || []).every(safe);
    }
    return safe(parent);
  }

  MOVES.doublePress.controlledComponents = ["doubleClean"];
  function controlledSupportingPractice(s, id, opts) {
    const m = MOVES[id];
    if (!m || m.bodyweight || (m.requires || []).some((k) => s.skills?.[k] !== true)) return null;
    const st = stateFor(s, id, opts);
    if (st.hold || st.reviewRecovery) return null;
    const sources = [
      id,
      ...Object.keys(MOVES).filter(
        (child) =>
          child !== id &&
          (MOVES[child].complex || MOVES[child].controlledComponents) &&
          (MOVES[child].requires || []).every((k) => s.skills?.[k] === true) &&
          (MOVES[child].controlledComponents || MOVES[child].practicePrereqs || []).includes(id) &&
          !stateFor(s, child, opts).hold &&
          !stateFor(s, child, opts).reviewRecovery,
      ),
    ];
    const h = sources
      .flatMap((child) =>
        child === id ? comparisonRecords(s, id, st, opts) : records(s, child, opts),
      )
      .sort(
        (a, b) =>
          a.date.localeCompare(b.date) ||
          a._sessionOrder - b._sessionOrder ||
          a._itemOrder - b._itemOrder,
      );
    let proof = [];
    for (const r of h) {
      if (r.pain || ["pain", "hard", "breakdown"].includes(r.quality)) {
        proof = [];
        continue;
      }
      if (r.quality !== "clean" || !r.prescription || !r.actualSets || r.prescription.id !== r.id)
        continue;
      const actual = completeRecord(r.prescription, r.sets, r.quality, r.pain);
      if (actual.performed && progressionCredit(r))
        proof.push({ record: r, weight: actual.weight });
    }
    const required = s.trainingDefaults?.skillExposures ?? 2;
    if (proof.length < required) return null;
    const tail = proof.slice(-required),
      last = tail.at(-1).record;
    if (calendarDay(opts.now) - calendarDay(last.date) > (s.trainingDefaults?.reentryDays ?? 14))
      return null;
    const weight = Math.min(...tail.map((x) => x.weight)),
      seen = new Set();
    function safe(p) {
      if (seen.has(p)) return true;
      seen.add(p);
      const ancestor = MOVES[p];
      if (!ancestor) return false;
      const status = stateFor(s, p, opts);
      if (
        status.hold ||
        status.reviewRecovery ||
        (ancestor.requires || []).some((k) => s.skills?.[k] !== true)
      )
        return false;
      const adverse = records(s, p, opts).some(
        (r) =>
          (r.date > last.date ||
            (r.date === last.date &&
              (r._sessionOrder > last._sessionOrder ||
                (r._sessionOrder === last._sessionOrder && r._itemOrder > last._itemOrder)))) &&
          (r.pain || ["pain", "hard", "breakdown"].includes(r.quality)) &&
          (r.quality === "breakdown" ||
            (r.sets || []).some((x) => x.done && !x.skipped && Number(x.weight) <= weight) ||
            (!r.actualSets && Number(r.weight) <= weight)),
      );
      return !adverse && (ancestor.practicePrereqs || []).every(safe);
    }
    return safe(id) ? { weight, last } : null;
  }
  function practiceEvidence(s, id, opts = {}) {
    return memoizedQuery(
      s,
      opts,
      "practice:" +
        id +
        ":" +
        String(opts.now) +
        ":" +
        String(opts.evidenceThrough) +
        ":" +
        (opts.forMovement || "") +
        ":" +
        (opts.maintenanceFor || ""),
      () => uncachedPracticeEvidence(s, id, opts),
    );
  }
  function uncachedPracticeEvidence(s, id, opts = {}) {
    opts = { ...opts, now: opts.now ?? new Date() };
    const st = stateFor(s, id, opts),
      comparison = comparablePractice(s, id, st, opts),
      history = comparison.history;
    const neutralLight = (x) => deliveredLight(x) || controlledSupportingDose(x);
    const bad = history.findLastIndex(
      (x) =>
        !neutralLight(x) &&
        (!progressionCredit(x) || ["rebuild", "reentry", "recovery", "deload"].includes(x.mode)),
    );
    const count = history.slice(bad + 1).filter(progressionCredit).length,
      required = s.trainingDefaults?.skillExposures ?? 2;
    let recent = comparison.recent,
      maintained = false;
    const maintenanceFor = opts.maintenanceFor || opts.forMovement;
    if (!recent && maintenanceFor && gatedDescendant(maintenanceFor, id)) {
      const child = stateFor(s, maintenanceFor, opts),
        childComparison = comparablePractice(s, maintenanceFor, child, opts),
        h = childComparison.history;
      const lastBad = h.findLastIndex((x) => !progressionCredit(x) && !neutralLight(x));
      maintained =
        h.slice(lastBad + 1).filter(progressionCredit).length >= required &&
        childComparison.recent &&
        !child.hold &&
        !child.reviewRecovery &&
        (MOVES[maintenanceFor].requires || []).every((key) => s.skills?.[key] === true);
    }
    const retained = !!maintenanceFor && knownMovementControl(s, maintenanceFor, id, opts),
      ordinary = count >= required && (recent || maintained),
      support = ordinary || retained ? null : controlledSupportingPractice(s, id, opts);
    const upstreamReady =
      retained ||
      !!support ||
      prerequisites(s, id, {
        ...opts,
        maintenanceFor: maintained ? maintenanceFor : opts.maintenanceFor,
      }).length === 0;
    return {
      count,
      required,
      ready: (ordinary || retained || !!support) && !st.hold && !st.reviewRecovery && upstreamReady,
      recent,
      maintained,
      held: !!st.hold,
      controlledWeight: retained ? 0 : ordinary ? st.weight : support?.weight || 0,
    };
  }
  function supportingMoves(s, ids, opts = {}) {
    const result = [],
      seen = new Set();
    function visit(id, root) {
      if (seen.has(id)) return;
      seen.add(id);
      for (const parent of MOVES[id]?.practicePrereqs || []) {
        visit(parent, root);
        if (
          !practiceEvidence(s, parent, { ...opts, forMovement: id, maintenanceFor: root }).ready &&
          !ids.includes(parent) &&
          !result.includes(parent)
        )
          result.push(parent);
      }
    }
    ids.forEach((id) => visit(id, id));
    return result;
  }
  function requirementLabel(key) {
    if (key === "baseline:pushup")
      return "Enter a recent conservative clean-rep baseline for push-ups in Settings";
    return key.startsWith("practice:")
      ? "Recent clean supporting practice: " + MOVES[key.slice(9)].name
      : SKILLS[key]?.name || key;
  }
  function prerequisites(s, id, opts = {}) {
    const m = MOVES[id];
    return [
      ...(m?.defaultProfile === "pushup" && policyFor(id, s).volume.reps < 1
        ? ["baseline:pushup"]
        : []),
      ...(m?.requires || []).filter((skill) => s.skills?.[skill] !== true),
      ...(m?.practicePrereqs || [])
        .filter((parent) => {
          const proof = practiceEvidence(s, parent, { ...opts, forMovement: id });
          return (
            !proof.ready ||
            (proof.controlledWeight > 0 &&
              MOVES[parent].gear === m.gear &&
              stateFor(s, id, opts).weight > proof.controlledWeight)
          );
        })
        .map((parent) => "practice:" + parent),
    ];
  }
  /* Complex readiness is advisory; eligible movements have independent prescriptions and logs. */
  const COMPLEX_PATHWAYS = Object.freeze([
    {
      id: "complexCleanPress",
      name: "Single-arm clean → press",
      gear: "kb",
      requires: ["clean", "press"],
    },
    {
      id: "complexCleanSquatPress",
      name: "Single-arm clean → front squat → press",
      gear: "kb",
      requires: ["clean", "singleRackSquat", "press"],
    },
    {
      id: "complexDoubleCleanSquatPress",
      name: "Double clean → front squat → press",
      gear: "kb",
      requires: ["doubleSquat", "doublePress"],
      matchedPair: true,
    },
  ]);
  function complexityOptions(s, opts = {}) {
    opts = { ...opts, now: opts.now ?? new Date() };
    const enabled =
      s.trainingPreferences?.useKb !== false && s.trainingPreferences?.useComplexes !== false;
    return COMPLEX_PATHWAYS.map((pathway) => {
      const missing = pathway.requires.filter(
        (id) =>
          !Object.hasOwn(MOVES, id) ||
          !practiceEvidence(s, id, { ...opts, forMovement: pathway.id }).ready,
      );
      const pairAvailable =
        !pathway.matchedPair ||
        (s.trainingPreferences?.useDoubleKb === true && (s.equipment?.pairs || []).length > 0);
      const movement = MOVES[pathway.id];
      const weight = Number(stateFor(s, pathway.id, opts).weight || 0);
      const inventory = movement.pair ? s.equipment?.pairs : s.equipment?.kb;
      const validLoad = weight > 0 && Array.isArray(inventory) && inventory.includes(weight);
      const rackReady = !pathway.matchedPair || s.skills?.rack === true;
      const blockers = [
        ...missing.map((id) =>
          Object.hasOwn(MOVES, id)
            ? MOVES[id].name + " needs recent clean practice"
            : id + " is not yet implemented",
        ),
        ...(!pairAvailable ? ["A matched kettlebell pair must be configured"] : []),
        ...(!rackReady ? ["Confirm a secure double rack in Settings"] : []),
        ...(!validLoad
          ? [
              "Review the owned working load in Settings → Advanced & Data → Movement Programming or Training Log",
            ]
          : []),
      ];
      if (!enabled) blockers.unshift("Kettlebell complexes are disabled");
      return { ...pathway, ready: !blockers.length, blockers, advisory: true };
    });
  }
  // Acknowledging reduced work requires its full clean written target, never ordinary cycle credit.
  function deliveredTarget(x) {
    if (
      x.quality !== "clean" ||
      x.pain ||
      x.setupChanged ||
      x.performed === false ||
      !(
        x.targetSets > 0 &&
        x.targetReps > 0 &&
        x.actualSets >= x.targetSets &&
        x.actualReps >= x.targetReps
      )
    )
      return false;
    if (x.prescription) {
      const rx = x.prescription;
      if (
        rx.mode !== x.mode ||
        (rx.policyKey !== undefined && rx.policyKey !== x.policyKey) ||
        (rx.track !== undefined && rx.track !== x.track) ||
        rx.sets !== x.targetSets ||
        rx.reps !== x.targetReps ||
        Number(x.weight) !== Number(rx.weight)
      )
        return false;
      if (Array.isArray(x.sets)) {
        const actual = completeRecord(rx, x.sets, x.quality, x.pain);
        return actual.performed && !actual.setupChanged && actual.weight === Number(rx.weight);
      }
    }
    return validWorkingWeight(x.id, x.weight);
  }
  function deliveredReduced(x) {
    return ["rebuild", "reentry", "recovery", "deload"].includes(x.mode) && deliveredTarget(x);
  }
  function controlledSupportingDose(x) {
    return (
      x.mode === "time-fit" &&
      x.performed === true &&
      (x.prescription?.conditioningDose === true || x.prescription?.supportingDose === true) &&
      deliveredTarget(x)
    );
  }
  function deliveredLight(x) {
    return x.mode === "light" && x.performed === true && deliveredTarget(x);
  }
  function deliveredLoad(x) {
    return x.actualSets > 0 && (progressionCredit(x) || deliveredReduced(x) || deliveredLight(x));
  }
  function deliveredDeload(x) {
    return x.mode === "deload" && deliveredReduced(x);
  }
  function deloadCadence(s, id, opts, st) {
    const interval = s.trainingDefaults?.deloadEvery ?? 0;
    if (!Number.isInteger(interval) || interval < 0 || interval > 100)
      throw Error("Invalid deloadEvery");
    if (!interval) return { interval, qualifyingSinceDeload: 0, lastDeloadKey: null, due: false };
    const h = comparisonRecords(s, id, st, opts, true),
      last = h.findLastIndex(deliveredDeload);
    const reduced = [
      "baseline",
      "light",
      "recovery",
      "reentry",
      "time-fit",
      "review",
      "rebuild",
      "deload",
      "prerequisite",
    ];
    const count = h
      .slice(last + 1)
      .filter(
        (x) =>
          progressionCredit(x) &&
          !reduced.includes(x.mode) &&
          (!x.prescription || Number(x.weight) === Number(x.prescription.weight)),
      ).length;
    return {
      interval,
      qualifyingSinceDeload: count,
      lastDeloadKey: last >= 0 ? h[last]._key : null,
      due: count >= interval,
    };
  }
  function deloadStatus(s, id, opts = {}) {
    opts = { ...opts, now: opts.now ?? new Date() };
    return deloadCadence(s, id, opts, stateFor(s, id, opts));
  }
  // App recovery rounding: preserve whole units without silently keeping a full dose.
  function reducedDose(sets, reps, policy, fraction, roundSets = Math.floor) {
    if (policy.profile === "reverseLadder")
      return { sets: Math.max(1, roundSets(sets * fraction)), reps: 6 };
    if (sets < 1 || reps < 1) return { sets, reps };
    if (policy.durationScope === "total" && sets === 1)
      return { sets, reps: Math.min(reps, Math.max(30, Math.floor((reps * fraction) / 30) * 30)) };
    if (sets === 1) return { sets, reps: Math.max(1, Math.floor(reps * fraction)) };
    return {
      sets: Math.max(1, Math.min(sets - (fraction < 1 ? 1 : 0), roundSets(sets * fraction))),
      reps,
    };
  }
  function reducedDoseNote(sets, reps, before, fraction) {
    if (sets * reps < before) return "";
    return fraction === 1
      ? " Configured full-dose fraction; this practice still grants no advancement credit."
      : " Minimum whole-unit practice: this prescription cannot be reduced further; no advancement credit.";
  }
  function reverseLadder(reps) {
    return reps >= 15 ? [5, 4, 3, 2, 1] : reps >= 10 ? [4, 3, 2, 1] : [3, 2, 1];
  }
  function targetSeconds(id, reps, policy) {
    if (policy.profile === "reverseLadder") return reps >= 15 ? 150 : reps >= 10 ? 120 : 90;
    if (policy.profile === "swingVolume") return Math.max(20, reps * 2);
    const m = MOVES[id],
      sequence = m.complex
        ? (m.sequence || []).reduce((n, key) => {
            const part = MOVES[key];
            return n + (part.repSeconds || part.sec / part.reps);
          }, 0)
        : 0;
    return m.complex
      ? Math.max(m.sec, reps * m.side * sequence)
      : policy.timed
        ? reps * (policy.durationScope === "total" ? 1 : m.side)
        : m.repSeconds
          ? reps * m.side * m.repSeconds
          : m.sec;
  }
  function earnedMaintenancePrescription(s, rx, opts) {
    if (
      rx.mode !== "milestone" ||
      ["wave", "rowWave"].includes(rx.profile) ||
      !advancementReview(s, rx.id, opts).eligible
    )
      return rx;
    const policy = policyFor(rx.id, s),
      dose = reducedDose(rx.sets, rx.reps, policy, 0.5);
    if ((opts.minutes ?? s.defaultMinutes ?? 45) <= 30 && rx.sets > 1) dose.sets = 1;
    return {
      ...rx,
      ...dose,
      mode: "light",
      earnedMaintenance: true,
      sourceParameters: null,
      secondsPerSet: targetSeconds(rx.id, dose.reps, policy),
      provenanceNote:
        (rx.provenanceNote || "") +
        " Earned maintenance is an app adaptation inspired by the shorter submaximal work discussed in #123 in a conventional-lifting context. Half-volume rounding, or one familiar set in short sessions, is not a source numerical protocol.",
      reason:
        "Maintain the earned cycle with lighter work at the established load. Complete a new full endpoint before considering a heavier load or new cycle; this practice grants no advancement credit." +
        reducedDoseNote(dose.sets, dose.reps, rx.sets * rx.reps, 0.5),
    };
  }
  // Propose the next task for one movement, applying its own method and recovery restrictions.
  function prescription(s, id, opts = {}) {
    opts = { ...opts, now: opts.now ?? new Date() };
    opts.readiness ??= readinessFor(s, opts.now);
    const m = MOVES[id],
      st = stateFor(s, id, opts),
      policy = st.policy,
      defaults = s.trainingDefaults || {};
    let sets = st.sets,
      reps = st.reps,
      rest = st.rest,
      weight = st.weight,
      mode = st.phase === "ready" ? "milestone" : st.phase,
      alternateVolume = st.alternateVolume || null;
    let reason =
      policy.profile === "rowWave"
        ? `${st.track === "higher" ? "80% higher-rep / lower-volume" : "60% lower-rep"} row exposure; both tracks must meet the paired clean-exposure gate before adding sets. ${policy.parameterNotes}`
        : policy.profile === "wave"
          ? `${st.track === "heavy" ? "Heavy: lower total work" : "Light: higher total work"}; each movement advances independently.`
          : `${policy.label}: complete the prescription cleanly ${policy.exposures} time(s) before the next step.`;
    if (!weight && !m.bodyweight) {
      mode = "baseline";
      reason = "Choose a familiar working weight; do not test a maximum.";
    } else if (alternateVolume) {
      mode = "rebuild";
      ({ sets, reps, rest } = alternateVolume);
      reason =
        "Alternate volume cycle: build clean lower-rep sets toward a time-bounded original-cycle volume goal, then return to the original target. This work grants no original-cycle advancement credit (#259 principle; app-defined goal and steps).";
    } else if (st.fail >= 2) {
      mode = "rebuild";
      if (
        policy.config.stallStrategy === "redistribute" &&
        !policy.timed &&
        !policy.roundSeconds &&
        !policy.continuous &&
        reps >= 3
      ) {
        // Explicit difficulty on a positive written target remains unfinished evidence,
        // even when this movement has no completed sets in an otherwise real workout.
        const failed = recordsAfterLoadReset(s, id, opts)
          .history.filter(
            (x) =>
              (x.policyKey || "legacy-v1") === policy.key &&
              (policy.profile === "rowWave" || (x.track || "base") === st.track) &&
              Number(x.prescription?.weight ?? x.weight) === st.weight &&
              !deliveredTarget(x) &&
              (x.actualSets > 0 ||
                (x.targetSets > 0 &&
                  x.targetReps > 0 &&
                  ["hard", "breakdown"].includes(x.quality))),
          )
          .at(-1);
        const incomplete =
          failed &&
          (failed.actualSets < failed.targetSets || failed.actualReps < failed.targetReps);
        const factor = incomplete ? 0.6 : 0.8;
        alternateVolume = alternateVolumeStart(
          id,
          policy,
          st,
          failed,
          st.stagePhase,
          opts.minutes ?? s.defaultMinutes ?? 45,
        );
        reps = Math.max(1, Math.floor(st.reps * factor));
        sets = Math.ceil((st.sets * st.reps) / reps);
        reason =
          "Stall alternative: fewer reps per set, redistributed volume (#259). The 60% / 80% examples are source context; mapping actual completion to a branch and whole-unit rounding are app adaptations. Never rush the work.";
      } else {
        if (sets <= 1)
          reps =
            policy.durationScope === "total"
              ? Math.max(30, Math.floor((reps * 0.7) / 30) * 30)
              : Math.max(1, Math.floor(reps * 0.7));
        sets = Math.max(1, sets - 1);
        reason = "Repeated difficulty: reduce work and rebuild clean technique (app default).";
      }
    } else if (mode === "milestone")
      reason =
        "Cycle endpoint reached. Maintain, choose an available load, or select the supported next cycle explicitly.";
    const gapDays = defaults.reentryDays ?? 14;
    if (opts.readiness === "low" && (m.bodyweight || weight > 0)) {
      const before = sets * reps,
        fraction = defaults.recoveryFraction ?? 0.5;
      ({ sets, reps } = reducedDose(sets, reps, policy, fraction, Math.ceil));
      mode = "recovery";
      reason =
        "Reduced readiness: no advancement credit. " +
        reason +
        reducedDoseNote(sets, reps, before, fraction);
    }
    if (
      (opts.reentry ||
        st.reviewRecovery ||
        st.reentryPending ||
        movementGap(s, id, opts.now, opts.evidenceThrough) > gapDays) &&
      (m.bodyweight || weight > 0)
    ) {
      const before = st.sets * st.reps,
        fraction = defaults.reentryFraction ?? 0.7,
        dose = reducedDose(st.sets, st.reps, policy, fraction);
      sets = Math.min(sets, dose.sets);
      reps = Math.min(reps, dose.reps);
      mode = "reentry";
      reason =
        "Return after absence or review; no advancement credit. " +
        reason +
        reducedDoseNote(sets, reps, before, fraction) +
        (st.reentryPending
          ? " Previous reduced return is unfinished; complete a clean return target before normal progression."
          : "");
    }
    // Re-entry dose reduction does not itself establish that the old working load is appropriate.
    // This advisory is an app-authored safety prompt, not a Wildman numeric prescription.
    const returnLoadReview =
      mode === "reentry" &&
      !m.bodyweight &&
      weight > 0 &&
      movementGap(s, id, opts.now, opts.evidenceThrough) > gapDays;
    if (returnLoadReview)
      reason +=
        " Review the working weight before starting after time away; a shorter session alone does not confirm the previous load is appropriate. Choose a conservative available load in movement setup if needed.";
    const deloadEvery = defaults.deloadEvery ?? 0;
    if (
      deloadEvery > 0 &&
      ["volume", "density", "milestone"].includes(mode) &&
      deloadCadence(s, id, opts, st).due
    ) {
      const normalWork = sets * reps;
      ({ sets, reps } = reducedDose(sets, reps, policy, 0.5));
      mode = "deload";
      reason =
        sets * reps < normalWork
          ? "Planned lighter exposure (app-configured interval); no progression credit."
          : "Minimum whole-unit practice: this prescription cannot be reduced further; no progression credit.";
    }
    if (policy.profile === "wave" && st.track === "heavy") {
      const cap = waveHeavySets(st.waveLightWork, reps, policy.config.heavyWeight);
      if (sets > cap) {
        sets = cap;
        reason += " Whole heavy sets were capped below the last qualifying light exposure.";
      }
    }
    let blocked =
      policy.profile === "rowWave" &&
      reps > 0 &&
      policy.config.baselineHeightCm !== s.equipment?.rowBar?.heightCm
        ? "Review the clean row baseline at this new bar height before starting the 60% / 80% profile."
        : policy.profile === "rowWave" && reps < 1
          ? "Enter a reviewed clean row baseline in Advanced Movement Programming before using the 60% / 80% profile."
          : "";
    if (
      m.station === "stepPlatform" &&
      (!s.equipment?.stepPlatform?.available || !validStepHeight(s.equipment.stepPlatform.heightCm))
    )
      blocked =
        "Confirm a stable step platform, overhead clearance and a familiar controlled height in Settings before step-up practice.";
    if (
      m.station === "rowBar" &&
      (!s.equipment?.rowBar?.available || !validRowHeight(s.equipment.rowBar.heightCm))
    )
      blocked =
        "Confirm a secured stable row bar and record its height in Settings before bodyweight pulling.";
    if (m.defaultProfile === "crawl" && s.trainingPreferences?.crawlSpace !== true)
      blocked = "Confirm clear, stable traveling space for crawl practice in Settings.";
    if (policy.profile === "pushup" && reps < 1)
      blocked =
        "Enter a recent conservative clean-rep baseline in Settings before starting this source method.";
    const missing = prerequisites(s, id, opts);
    if (sets < 1)
      blocked =
        "No whole heavy set fits below the last light exposure. Choose a closer heavy weight or build the light cycle first.";
    if (missing.length)
      blocked = "Prerequisites pending: " + missing.map(requirementLabel).join("; ");
    if (
      policy.profile === "wave" &&
      ![policy.config.lightWeight, policy.config.heavyWeight].every((w) =>
        (s.equipment?.[m.gear] || []).includes(w),
      )
    )
      blocked =
        "A configured wave weight is no longer available. Review equipment and programming.";

    if (
      m.clubPair &&
      (s.trainingPreferences?.useDoubleClub !== true ||
        !(s.equipment?.clubPairs || []).includes(weight))
    )
      blocked = "Confirm an available matched club pair at this per-club weight in Settings.";
    if (
      m.pair &&
      (s.trainingPreferences?.useDoubleKb !== true || !(s.equipment?.pairs || []).includes(weight))
    )
      blocked = "Confirm an available matched kettlebell pair at this weight in Settings.";
    if (!m.bodyweight && weight > 0) {
      const available = s.equipment?.[m.gear];
      const ceiling = m.gear === "kb" ? s.equipment?.maxKbKg : s.equipment?.maxClubLb;
      if (
        (Array.isArray(available) && !available.includes(weight)) ||
        (ceiling !== undefined && weight > ceiling)
      )
        blocked =
          "The recorded working weight is not currently available in your equipment. Available loads: " +
          (availableWorkingLoads(s, id).join(", ") || "none configured") +
          ". Update the working weight or Settings; training history is preserved.";
    }
    if (st.hold) blocked = st.hold + " Resolve the review before resuming.";
    if (blocked) {
      mode = st.hold ? "review" : "prerequisite";
      sets = 0;
      reason = blocked;
    }
    if (mode === "rebuild" && alternateVolume)
      reason += ` Alternate goal: ${alternateVolume.endSets} sets of ${alternateVolume.reps}; ${alternateVolume.streak}/${policy.exposures} clean exposures at this step. Goal is capped to the starting time budget; steps and goal are app adaptations; original progression is retained.`;
    if (policy.profile === "reverseLadder" && ![6, 10, 15].includes(reps)) reps = 6;
    const adapted = [
      "baseline",
      "recovery",
      "reentry",
      "rebuild",
      "deload",
      "review",
      "prerequisite",
    ].includes(mode);
    const sourceParameters = adapted
      ? null
      : policy.exactParametersSource === 411 && st.stagePhase === "density"
        ? 410
        : policy.exactParametersSource;
    const roundSeconds = policy.roundSeconds;
    const secondsPerSet = targetSeconds(id, reps, policy);
    const station =
      m.station === "rowBar"
        ? { kind: "rowBar", heightCm: s.equipment?.rowBar?.heightCm ?? null, legPosition: "bent" }
        : m.station === "stepPlatform"
          ? {
              kind: "stepPlatform",
              heightCm: s.equipment?.stepPlatform?.heightCm ?? null,
              stepPattern: m.stepPattern,
            }
          : undefined;
    return {
      ...(mode === "rebuild" && alternateVolume ? { alternateVolume: { ...alternateVolume } } : {}),
      id,
      name: m.name,
      unit: m.unit,
      ...(policy.profile === "reverseLadder"
        ? { ladder: reverseLadder(reps), withinSetContinuous: true }
        : {}),
      ...(station
        ? {
            station,
            setupDescription:
              station.kind === "rowBar"
                ? "Bar " + station.heightCm + " cm · bent knees; keep setup constant"
                : "Platform " +
                  station.heightCm +
                  " cm · " +
                  (station.stepPattern === "static" ? "static foot" : "alternate lead") +
                  "; keep height constant",
          }
        : {}),
      weight,
      sets,
      reps,
      rest,
      bodyweight: !!m.bodyweight,
      sequenceDescription:
        policy.profile === "rowWave"
          ? `${st.track === "higher" ? "80% higher-rep / lower-volume" : "60% lower-rep"} exposure at the reviewed bar setup. ${st.sets} sets of ${st.reps}; both tracks require ${policy.exposures} clean exposures before the next step.`
          : m.sequenceDescription || null,
      provenanceNote: policy.parameterNotes,
      continuous: policy.continuous,
      betweenExercises: policy.betweenExercises,
      durationScope: policy.durationScope,
      returnLoadReview,
      weakSide: policy.weakSide,
      side: m.side,
      timed: policy.timed,
      mode,
      reason,
      phase: st.phase,
      streak: st.streak,
      cycle: st.cycles,
      policyKey: policy.key,
      profile: policy.profile,
      track: st.track,
      roundSeconds,
      secondsPerSet,
      sourceIds:
        mode === "rebuild" && alternateVolume
          ? [...new Set([...policy.principleSources, 259])]
          : policy.principleSources,
      sourceParameters,
      exposureTarget: policy.exposures,
    };
  }
  // Endpoint completion is retained; a new load/density action needs a usable current review.
  // Undated calls remain full-history audit helpers; live app callers pass today's date.
  function advancementReview(s, id, opts = {}) {
    const st = stateFor(s, id, opts);
    if (st.hold) return { eligible: false, reason: st.hold };
    if (st.phase !== "ready")
      return { eligible: false, reason: "Complete a clean cycle and resolve any review first." };
    if (st.alternateVolume)
      return {
        eligible: false,
        reason:
          "Complete the alternate volume cycle and fresh original endpoint work before progression review.",
      };
    if (st.fail)
      return {
        eligible: false,
        reason:
          "The cycle remains complete. Record clean full endpoint work after any required rebuilding before progression review.",
      };
    if (st.reviewRecovery)
      return {
        eligible: false,
        reason: "Record the reduced return after pain review before considering progression.",
      };
    if (opts.now !== undefined || opts.evidenceThrough !== undefined) {
      const rx = prescription(s, id, { ...opts, now: opts.now ?? opts.evidenceThrough });
      if (rx.sets < 1 || rx.mode !== "milestone") return { eligible: false, reason: rx.reason };
    }
    const sameCycle = (x) =>
      (x.policyKey || "legacy-v1") === st.policy.key &&
      Number(x.weight) === st.weight &&
      (x.track || "base") === st.track;
    const reviewHistory = s.loadComparisonStarts?.[id]
      ? recordsAfterLoadReset(s, id, opts).history
      : records(s, id, opts);
    const last = reviewHistory
      .filter((x) => !(sameCycle(x) && deliveredLight(x) && !x.earnedMaintenance))
      .at(-1);
    if (
      !last ||
      !sameCycle(last) ||
      !progressionCredit(last) ||
      ["recovery", "reentry", "rebuild", "deload", "time-fit", "light"].includes(last.mode) ||
      last.setupChanged ||
      last.targetSets !== st.sets ||
      last.targetReps !== st.reps ||
      !(Math.abs(Number(last.rest) - st.rest) < 1)
    )
      return {
        eligible: false,
        reason:
          "The cycle remains complete. Record clean full endpoint work after reduced, incomplete or changed-target practice before choosing a heavier load or density cycle.",
      };
    return {
      eligible: true,
      reason: "Current clean endpoint work is eligible for explicit progression review.",
    };
  }
  function chooseCycle(s, id, choice, opts = {}) {
    const st = stateFor(s, id, opts);
    const review = advancementReview(s, id, opts);
    if (!review.eligible) throw Error(review.reason);
    if (choice !== "density" || !st.policy.density || st.stagePhase !== "volume")
      throw Error("This movement has no supported density transition");
    return {
      ...s,
      cycleChoices: { ...s.cycleChoices, [id]: { at: st.lastEligibleKey, type: choice } },
    };
  }
  function loadOptions(s, id, opts = {}) {
    const st = stateFor(s, id, opts),
      m = MOVES[id];
    if (m.bodyweight || st.policy.profile === "wave") return [];
    if (!advancementReview(s, id, opts).eligible) return [];
    const inventory = m.clubPair
      ? s.equipment?.clubPairs
      : m.pair
        ? Array.isArray(s.equipment?.pairs)
          ? s.equipment.pairs
          : []
        : s.equipment?.[m.gear];
    // Progression may only offer equipment the athlete has explicitly configured.
    // Suggested catalog weights belong in setup, never in a live workout progression.
    const candidates = [...new Set(Array.isArray(inventory) ? inventory : [])].sort(
      (a, b) => a - b,
    );
    const cap = s.trainingDefaults?.maxLoadJump ?? 0.25;
    const ceiling =
      s.equipment?.maxKbKg !== undefined && m.gear === "kb"
        ? Number(s.equipment.maxKbKg)
        : s.equipment?.maxClubLb !== undefined && m.gear === "club"
          ? Number(s.equipment.maxClubLb)
          : Infinity;
    const options = candidates
      .filter(
        (w) => Number.isFinite(w) && w > st.weight && w <= st.weight * (1 + cap) && w <= ceiling,
      )
      .sort((a, b) => a - b);
    return st.policy.profile === "insideIntro" ? options.slice(0, 1) : options;
  }
  function availableWorkingLoads(s, id) {
    const m = MOVES[id];
    if (!m || m.bodyweight) return [];
    const list = m.clubPair
      ? s.equipment?.clubPairs
      : m.pair
        ? s.equipment?.pairs
        : s.equipment?.[m.gear];
    const ceiling = m.gear === "kb" ? s.equipment?.maxKbKg : s.equipment?.maxClubLb;
    return (Array.isArray(list) ? list : [])
      .filter((w) => Number.isFinite(w) && w > 0 && (ceiling === undefined || w <= ceiling))
      .sort((a, b) => a - b);
  }
  function repairMissingLoadAnchor(s, id, confirm) {
    if (confirm !== "RESET_PROGRESS_FROM_SCRATCH")
      throw Error("Explicit progression reset confirmation required");
    if (!Object.hasOwn(MOVES, id) || MOVES[id].bodyweight)
      throw Error("A loaded movement is required");
    const marker = s.loadResetAfter?.[id];
    if (!marker || marker === "__start__" || records(s, id).some((x) => x._key === marker))
      throw Error("No missing load reset anchor to repair");
    const next = {
      ...s,
      loadResetAfter: { ...s.loadResetAfter, [id]: records(s, id).at(-1)?._key || "__start__" },
    };
    return next;
  }
  function setInitialLoad(s, id, weight) {
    const m = MOVES[id];
    if (!m || m.bodyweight) throw Error("Select a loaded movement");
    if (stateFor(s, id).weight > 0 || records(s, id).some((x) => x.actualSets > 0 && x.weight > 0))
      throw Error("Working load already established; use existing load review controls");
    if (!availableWorkingLoads(s, id).includes(weight))
      throw Error("Starting load must be explicitly available for this movement");
    return {
      ...s,
      weights: { ...s.weights, [id]: weight },
      nextWeights: { ...s.nextWeights, [id]: weight },
    };
  }
  function replaceUnavailableLoad(s, id, weight, opts = {}) {
    const m = MOVES[id];
    if (!m || m.bodyweight) throw Error("A loaded movement is required");
    if (policyFor(id, s).profile === "wave") throw Error("Change configured wave weights instead");
    if (!availableWorkingLoads(s, id).includes(weight))
      throw Error("Replacement weight must be currently available");
    const current = stateFor(s, id, opts);
    if (availableWorkingLoads(s, id).includes(current.weight))
      throw Error("Current working weight is still available; use normal progression controls");
    return {
      ...s,
      nextWeights: { ...s.nextWeights, [id]: weight },
      loadResetAfter: {
        ...s.loadResetAfter,
        [id]: records(s, id, opts).at(-1)?._key || "__start__",
      },
    };
  }
  // A lighter owned load is an explicit rebuilding choice, never earned progression.
  // Use the same dated comparison boundary as other load reviews; keep old actuals.
  function rebuildLoadReview(s, id, opts = {}) {
    const m = MOVES[id];
    if (!m) throw Error("Unknown movement");
    const unavailable = (reason) => ({
      needed: false,
      eligible: false,
      currentWeight: null,
      options: [],
      reason,
    });
    if (m.bodyweight) return unavailable("A loaded movement is required for working-load review");
    if (policyFor(id, s).profile === "wave")
      return unavailable("Review configured heavy/light wave weights in movement configuration");
    const st = stateFor(s, id, { ...opts, now: opts.now ?? new Date() });
    if (st.hold) return unavailable("Resolve the pain review before changing a working load");
    if (!(st.weight > 0))
      return unavailable("Choose a familiar starting load before working-load review");
    const owned = availableWorkingLoads(s, id);
    if (!owned.includes(st.weight))
      return unavailable(
        "The current working load is unavailable; use the equipment replacement review",
      );
    if (st.fail < 2)
      return unavailable("Repeated current-load difficulty is required for lighter-load review");
    const options = owned.filter((w) => w < st.weight);
    return {
      needed: true,
      eligible: options.length > 0,
      currentWeight: st.weight,
      options,
      reason: options.length
        ? "Repeated difficulty: consider a lighter familiar owned load. Selecting it starts a fresh comparison without awarding progress."
        : "No lighter owned load is configured. Review technique or suitable equipment before repeating difficult work.",
    };
  }
  function chooseRebuildLoad(s, id, weight, opts = {}) {
    if (s.workoutDraft)
      throw Error("Finish or discard the active workout before changing its working weight");
    opts = { ...opts, now: opts.now ?? new Date() };
    const review = rebuildLoadReview(s, id, opts);
    if (!review.eligible) throw Error(review.reason);
    if (!review.options.includes(weight))
      throw Error("Select an owned, lighter working load for this movement");
    const known = records(s, id),
      last = records(s, id, opts).at(-1)?._key,
      anchor = last && last.length <= 256 ? last : "__start__",
      from = new Date(calendarDay(opts.now) * 86400000).toISOString().slice(0, 10);
    return {
      ...s,
      weights: { ...s.weights, [id]: weight },
      nextWeights: { ...s.nextWeights, [id]: weight },
      loadResetAfter: { ...s.loadResetAfter, [id]: anchor },
      loadComparisonStarts: {
        ...s.loadComparisonStarts,
        [id]: { anchor, from, priorKeys: known.map((x) => x._key) },
      },
    };
  }
  // Explicit return-load reduction starts a new progression cycle without deleting old evidence.
  // This is an application safeguard, not a source-prescribed percentage or reset rule.
  function chooseReentryLoad(s, id, weight, opts = {}) {
    const m = MOVES[id];
    if (!m || m.bodyweight) throw Error("Choose a loaded movement for return-load review");
    if (policyFor(id, s).profile === "wave")
      throw Error("Review heavy/light wave loads in movement configuration");
    const now = opts.now ?? new Date(),
      st = stateFor(s, id, { ...opts, now });
    if (st.hold) throw Error("Resolve the pain review before changing a return load");
    const rx = prescription(s, id, { ...opts, now });
    if (rx.mode !== "reentry" || !rx.returnLoadReview)
      throw Error("A dated extended absence is required for return-load selection");
    const current = st.weight,
      owned = availableWorkingLoads(s, id);
    if (!owned.includes(weight) || !Number.isFinite(weight) || weight <= 0 || weight >= current)
      throw Error("Select an owned, lighter load for this movement");
    const history = records(s, id, { ...opts, now });
    return {
      ...s,
      nextWeights: { ...s.nextWeights, [id]: weight },
      loadResetAfter: { ...s.loadResetAfter, [id]: history.at(-1)?._key || "__start__" },
    };
  }
  function selectLoad(s, id, weight, opts = {}) {
    if (!loadOptions(s, id, opts).includes(weight))
      throw Error(
        "Load must be an available, permitted increment after a clean cycle. Adjust the configurable jump limit deliberately if needed.",
      );
    if (stateFor(s, id, opts).policy.profile === "wave")
      throw Error("Configure a new heavy/light pair in Settings instead.");
    return {
      ...s,
      nextWeights: { ...s.nextWeights, [id]: weight },
      loadResetAfter: {
        ...s.loadResetAfter,
        [id]: records(s, id, opts).at(-1)?._key || "__start__",
      },
    };
  }
  // A saved receipt consumes an approved load only inside its dated comparison,
  // and only when replay keeps that load without the pending override. Older or
  // future work must not erase a newer explicit choice. Wave loads remain separate.
  function consumeLoadSelections(s, sessionId, opts = {}) {
    opts = { ...opts, now: opts.now ?? new Date() };
    const receipt = (s.sessions || []).find((x) => x.id === sessionId);
    if (!receipt) return s;
    let result = s;
    for (const [index, item] of (receipt.items || []).entries()) {
      const selected = Number(result.nextWeights?.[item.id]);
      if (
        !progressionCredit(item) ||
        !(selected > 0) ||
        selected !== Number(item.weight) ||
        MOVES[item.id]?.bodyweight
      )
        continue;
      const policy = policyFor(item.id, result);
      if (policy.profile === "wave" || (item.policyKey || "legacy-v1") !== policy.key) continue;
      const comparison = recordsAfterLoadReset(result, item.id, opts);
      if (
        comparison.futureBoundary ||
        !comparison.history.some((x) => x._key === receipt.id + ":" + index)
      )
        continue;
      const without = { ...result, nextWeights: { ...result.nextWeights } };
      delete without.nextWeights[item.id];
      if (stateFor(without, item.id, opts).weight === selected) result = without;
    }
    return result;
  }
  function minutesFor(p) {
    const m = MOVES[p.id];
    return (
      (p.sets * (p.roundSeconds || (p.secondsPerSet ?? m.sec) + Math.max(0, p.rest))) / 60 + 0.55
    );
  }
  // Reserve warmup and cooldown first; only the remainder is available for main work.
  function timeBudget(minutes) {
    const total =
      minutes === undefined || minutes === null ? 45 : typeof minutes === "number" ? minutes : NaN;
    if (!Number.isInteger(total) || total < 25 || total > 120)
      throw Error("Strength workout duration must be 25–120 minutes");
    // Protect preparation and recovery when session time is compressed.
    // Eight minutes follows the two-round four-station warm-up format (source 550).
    // Ten minutes of cooldown is an app allocation, not a quoted Wildman rule.
    const warmup = 8;
    const cooldown = 10;
    return { total, warmup, cooldown, main: total - warmup - cooldown };
  }
  const BLOCKS = {
    insideIntro: {
      name: "Inside-circle introductory practice",
      days: [
        {
          name: "Light-club inside-circle introduction",
          focus:
            "Source #596: 4–10 sets of five per hand; at most two practice sessions in seven days",
          ids: ["clubInsideIntro"],
        },
      ],
    },
    singleArmSwingPractice: {
      name: "Introductory single-arm swing foundations",
      days: [
        {
          name: "Single-arm swing practice",
          focus: "Familiar two-hand foundation, thumb-back control and equal work on each side",
          ids: ["singleArmSwing"],
        },
      ],
    },
    handChangePractice: {
      name: "Hand-to-hand swing foundations",
      days: [
        {
          name: "Alternating-hand swing practice",
          focus: "Familiar two-hand foundation, controlled changes and equal driving-hand counts",
          ids: ["handToHandSwing"],
        },
      ],
    },
    doubleHinge: {
      name: "Double-kettlebell hinge foundations",
      days: [
        {
          name: "Paired deadlift preparation",
          focus:
            "Explicit experienced-trainee readiness, controlled paired lifting and owned matched bells",
          ids: ["doubleDeadlift"],
        },
        {
          name: "Paired swing practice",
          focus:
            "Recent paired hinge and single-bell foundations; explicit double-swing confirmation",
          ids: ["doubleSwing"],
        },
      ],
    },
    stepUpPractice: {
      name: "Unloaded step-up foundations",
      days: [
        {
          name: "Alternating-lead step-up practice",
          focus: "Equal lead legs, controlled ascent and quiet return at a fixed platform height",
          ids: ["boxStepUp"],
        },
        {
          name: "Static-foot step-up practice",
          focus: "Stable planted foot, controlled alignment and equal work on each leg",
          ids: ["staticStepUp"],
        },
      ],
    },
    bodyweightPull: {
      name: "Bodyweight pulling foundations",
      days: [
        {
          name: "Bent-knee bar row practice",
          focus: "Secured bar, recorded height and repeatable bent-leg setup",
          ids: ["bodyweightRow"],
        },
      ],
    },
    slidingPlank: {
      name: "Sliding-plank foundations",
      days: [
        {
          name: "Supported to knee-hover sliding practice",
          focus: "Explicit floor-support skills, recent basic practice and controlled returns",
          ids: ["kneeSlidingPlank", "hoverSlidingPlank"],
        },
      ],
    },
    doubleClubAlternating: {
      name: "Alternating double-club skill practice",
      days: [
        {
          name: "Alternating inside / outside club practice",
          focus: "Opt-in later coordination pathway; app practice dose with separate side results",
          ids: ["doubleClubInside", "doubleClubOutside"],
        },
      ],
    },
    bodyweight: {
      name: "Bodyweight foundations and crawling",
      days: [
        {
          name: "Bodyweight lower-body practice",
          focus: "Squat and equal-sided lunge practice",
          ids: ["bodyweightSquat", "stepBackLunge"],
        },
        {
          name: "Bodyweight ground practice",
          focus: "Ground transitions and controlled 30/30 crawl practice",
          ids: ["hipDropTwoHand", "hipDropSingleHand", "bearSquat", "bearCrawl", "catCrawl"],
        },
      ],
    },
    doubleClub: {
      name: "Double-club foundations and technical swipe",
      days: [
        {
          name: "Double-club coordinated practice",
          focus: "Swing clean → pullover → four-count technical swipe; app practice dose",
          ids: ["doubleClubSwingClean", "doubleClubPullover", "doubleClubTechnicalSwipe"],
        },
      ],
    },
    rackSquatPractice: {
      name: "Single-rack squat practice",
      days: [
        {
          name: "Single-rack squat foundation",
          focus: "Distinct rack control and equal-sided fixed-rep volume",
          ids: ["singleRackSquat"],
        },
      ],
    },
    bodyweightFoundations: {
      name: "Bodyweight squat and lunge foundations",
      days: [
        {
          name: "Bodyweight lower-body practice",
          focus: "Controlled squat and step-back lunge without external load",
          ids: ["bodyweightSquat", "stepBackLunge"],
        },
      ],
    },
    doubleCleanPractice: {
      name: "Double-kettlebell clean practice",
      days: [
        {
          name: "Matched-pair clean foundation",
          focus: "Explicitly confirmed rack and double-clean technique; owned matched pair",
          ids: ["doubleClean"],
        },
      ],
    },
    hingePathway: {
      name: "Kettlebell hinge foundation",
      days: [
        {
          name: "Unloaded to loaded hinge",
          focus: "Reviewed deadlift technique with recent unloaded practice",
          ids: ["deadlift"],
        },
      ],
    },
    groundPractice: {
      name: "Bodyweight ground foundations",
      days: [
        {
          name: "Ground support and transitions",
          focus: "Controlled hip drops and bear squats; no equipment needed",
          ids: ["hipDropTwoHand", "hipDropSingleHand", "bearSquat"],
        },
      ],
    },
    hingePractice: {
      name: "Unloaded hinge foundation",
      days: [
        {
          name: "Hip-hinge preparation",
          focus: "Unloaded teaching example; no equipment needed",
          ids: ["hingePractice"],
        },
      ],
    },
    pushup: {
      name: "Push-up volume block",
      days: [
        {
          name: "Push-up EMOM volume",
          focus: "Conservative clean baseline; explicit review at cycle endpoint",
          ids: ["pushup"],
        },
      ],
    },
    abc: { name: "Rolling A / B / C", days: DAYS },
    snatch: {
      name: "Snatch EMOM block",
      days: [
        {
          name: "Snatch volume / density",
          focus: "Opt-in source example; familiar technique required",
          ids: ["snatch"],
        },
      ],
    },
    double: {
      name: "Double-kettlebell strength block",
      days: [
        {
          name: "Double clean and press / front squat",
          focus: "Source #366 strength example; confirmed matched pair required",
          ids: ["doublePress", "doubleSquat"],
        },
      ],
    },
    getupPractice: {
      name: "Get-up breakdown practice",
      days: [
        {
          name: "Floor / Elbow / Hand / Hip pass",
          focus: "Reviewed skills plus recent clean practice; no automatic technique certification",
          ids: ["getupFloor", "getupElbow", "getupHand", "getupHipPass"],
        },
      ],
    },
    clubIntermediate: {
      name: "Single-arm club intermediate pathways",
      days: [
        {
          name: "Pendulums and pullovers",
          focus: "Supporting practice and reviewed skill confirmations required",
          ids: [
            "clubInsidePendulum",
            "clubOutsidePendulum",
            "clubFrontPullover",
            "clubOutsidePullover",
            "clubInsidePullover",
          ],
        },
      ],
    },
    getup: {
      name: "Get-up time-under-load block",
      days: [
        {
          name: "Alternating Turkish get-ups",
          focus: "Familiar complete single reps; total time under load",
          ids: ["getup"],
        },
      ],
    },
    singleClub: {
      name: "Single-arm club foundation block",
      days: [
        {
          name: "Inside / Outside / Shield",
          focus: "Continuous volume within each movement; breaks between movements",
          ids: ["clubInside", "clubOutside", "clubShield"],
        },
      ],
    },
    club: {
      name: "Two-hand club practice block",
      days: [
        {
          name: "Two-hand club patterns",
          focus: "Familiar club patterns; choose timed profiles in Settings",
          ids: ["front", "cast", "circles"],
        },
      ],
    },
  };
  const SUPPORT_POOLS = {
    bodyweight: [
      "bodyweightSquat",
      "stepBackLunge",
      "hipDropTwoHand",
      "bearCrawl",
      "catCrawl",
      "bearSquat",
      "pushup",
      "kneeSlidingPlank",
      "bodyweightRow",
      "boxStepUp",
    ],
    club: ["doubleClubSwingClean", "doubleClubPullover", "doubleClubTechnicalSwipe"],
  };
  const DEMANDS = {
    ground: ["lower", "shoulder"],
    getup: ["lower", "shoulder", "grip"],
    hinge: ["lower", "grip"],
    squat: ["lower"],
    press: ["shoulder", "grip"],
    pull: ["shoulder", "grip"],
    carry: ["grip"],
    rotation: ["shoulder", "grip"],
    complex: ["lower", "shoulder", "grip"],
  };
  function requiresGripRest(id, seen = new Set()) {
    if (id === "snatch") return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return (MOVES[id]?.sequence || []).some((child) => requiresGripRest(child, seen));
  }
  function movementDemands(id) {
    if (MOVES[id]?.clubPair) return ["lower", "shoulder", "grip"];
    return [...(DEMANDS[MOVES[id]?.family] || [])];
  }
  // Preparation is advisory, never a strength prescription or progression receipt.
  // #550 supplies the four-category/two-round format; selection and load limits
  // below are app adaptations. Names are presentation, not programming evidence.
  function preparationPatterns(items) {
    const ids = new Set(),
      visit = (id) => {
        if (!Object.hasOwn(MOVES, id) || ids.has(id)) return;
        const m = MOVES[id];
        ids.add(id);
        for (const part of m.sequence || []) visit(part);
      };
    items.forEach((x) => visit(x.id));
    const has = (predicate) => [...ids].some((id) => predicate(MOVES[id], id));
    const overheadIds = new Set([
      "press",
      "doublePress",
      "snatch",
      "getup",
      "cast",
      "clubShield",
      "clubFrontPullover",
      "clubOutsidePullover",
      "clubInsidePullover",
      "doubleClubPullover",
      "doubleClubTechnicalSwipe",
    ]);
    const patterns = {
      hinge: has((m, id) => m.family === "hinge" || id === "row" || id === "doublePress"),
      squat: has((m, id) => m.family === "squat" || id === "bearSquat"),
      overhead: has((m, id) => overheadIds.has(id)),
      ground: has((m) => m.family === "ground" || m.family === "getup"),
      club: has((m) => m.gear === "club"),
      pull: has((m) => m.family === "pull"),
      grip: has(
        (m, id) =>
          movementDemands(id).includes("grip") ||
          ["pushup", "bearCrawl", "catCrawl", "kneeSlidingPlank", "hoverSlidingPlank"].includes(id),
      ),
      complex: has((m) => !!m.complex),
    };
    return patterns;
  }
  // Allocate protected preparation and cooldown, tailored to the planned movements.
  function preparationFor(s, plan, opts = {}) {
    const items = plan.items || [],
      patterns = preparationPatterns(items);
    // A saved coach prescription freezes this ordinal. Legacy plans use only
    // dated actual strength work; calendar previews and mobility do not advance it.
    const ordinal =
      Number.isSafeInteger(plan.coach?.preparationOrdinal) && plan.coach.preparationOrdinal >= 0
        ? plan.coach.preparationOrdinal
        : (s.sessions || []).filter(
            (x) =>
              calendarDay(x.date) <= evidenceDay({ ...opts, now: opts.now ?? new Date() }) &&
              (x.items || []).some((y) => y.actualSets > 0),
          ).length;
    const finiteMinutes = (value) =>
      Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
    const warmMinutes = finiteMinutes(plan.budget?.warmup ?? 8),
      coolMinutes = finiteMinutes(plan.budget?.cooldown ?? 0);
    // Prefer written simple movements. Otherwise retain a familiar registered
    // prerequisite of the written club work, never an unrelated same-gear drill.
    // #496 supports retaining basics in a mill context; this ancestry-based
    // selection within #550's existing format is a Strength Lab adaptation.
    const clubs = items.filter((x) => MOVES[x.id]?.gear === "club"),
      working =
        clubs.length && clubs.every((x) => Number.isFinite(x.weight) && x.weight > 0)
          ? Math.min(...clubs.map((x) => x.weight))
          : 0;
    let light = null;
    const basics = [
      "circles",
      "cast",
      "clubInside",
      "clubOutside",
      "clubShield",
      "clubInsideIntro",
    ];
    if (
      s.trainingPreferences?.clubRole === undefined &&
      patterns.club &&
      s.trainingPreferences?.useClub !== false &&
      s.skills?.clubGrip === true &&
      working > 0
    ) {
      const written = basics.filter((id) => clubs.some((x) => x.id === id));
      const retained = basics.filter(
        (id) => !written.includes(id) && clubs.some((x) => gatedDescendant(x.id, id)),
      );
      for (const id of [...written, ...retained]) {
        if (!movementEnabled(s, id)) continue;
        const own = stateFor(s, id, opts).weight,
          limit = written.includes(id) ? working : Math.min(working, own);
        const loads = availableWorkingLoads(s, id)
          .filter((w) => Number.isFinite(limit) && limit > 0 && w <= limit * 0.5)
          .sort((a, b) => a - b);
        if (loads.length && practiceEvidence(s, id, opts).ready) {
          light = { id, weight: loads[0], unit: MOVES[id].unit };
          break;
        }
      }
    }
    // New explicit roles are exclusive. Legacy snapshots without a role retain
    // their existing preparation routing until the user saves the new setup.
    const chosen = s.trainingPreferences?.clubWarmup;
    if (
      s.trainingPreferences?.clubRole === "warmup" &&
      chosen?.confirmed === true &&
      (s.equipment?.club || []).includes(chosen.weight) &&
      chosen.weight > 0 &&
      !stateFor(s, "cast", opts).hold
    )
      light = { id: "cast", weight: chosen.weight, unit: "lb" };
    // Only prime a written, independently familiar kettlebell movement. Never
    // infer competence from a complex or prescribe a lighter weight not owned.
    let primer =
      items
        .filter(
          (x) =>
            MOVES[x.id]?.gear === "kb" &&
            !MOVES[x.id].complex &&
            Number.isFinite(x.weight) &&
            x.weight > 0,
        )
        .map((x) => {
          if (!movementEnabled(s, x.id) || !practiceEvidence(s, x.id, opts).ready) return null;
          const loads = availableWorkingLoads(s, x.id)
            .filter((w) => w > 0 && w <= x.weight * 0.5)
            .sort((a, b) => b - a);
          return loads.length ? { id: x.id, weight: loads[0], unit: MOVES[x.id].unit } : null;
        })
        .find(Boolean) || null;
    const selected = light || primer;
    const unloaded = patterns.ground
      ? "Practice familiar supported floor transitions without a weight; move slowly and use support to get up."
      : patterns.hinge
        ? "With no weight, soften the knees and push the hips back, then stand tall."
        : patterns.squat
          ? "With no weight, practice a comfortable supported squat and stand tall."
          : patterns.overhead
            ? "With no weight, rehearse the press path within comfortable shoulder range."
            : "Make slow comfortable shoulder circles and reverse direction halfway.";
    const station1 = selected
      ? `Easy ${MOVES[selected.id].name} practice at ${selected.weight} ${selected.unit}. Use a few controlled repetitions, then rest; do not chase repetitions or fatigue. Alternate sides between rounds where applicable.`
      : unloaded +
        " Do not substitute a working weight when no lighter familiar owned load is available.";
    const station2 = patterns.overhead
      ? "Gentle scapular movement, shoulder circles and easy unloaded press-path rehearsal; never force overhead range."
      : patterns.pull
        ? "Gentle scapular movement and unloaded row-path rehearsal; keep shoulders relaxed."
        : patterns.club
          ? "Easy shoulder circles, relaxed wrist rotation and gentle scapular motion."
          : "Gentle shoulder circles, scapular movement and comfortable neck ranges; no forced end positions.";
    const station3 =
      "Use gentle controlled spinal rocks without impact. Choose a supported seated pelvic rock if rolling is uncomfortable.";
    const hipSwitches =
      "Sit with knees bent and feet on the floor. Gently lower the knees from side to side, using hands for support. Reduce the range rather than forcing the hips or knees.";
    const station4 = patterns.squat
      ? "Use stable support if needed for slow, comfortable unloaded squats; finish with easy hip rotations."
      : patterns.hinge
        ? hipSwitches + " Spend the second half of the station practicing easy unloaded hip hinges."
        : hipSwitches;
    const names = [
      selected ? `Light ${MOVES[selected.id].name} practice` : "Unloaded movement practice",
      patterns.overhead
        ? "Unloaded press practice"
        : patterns.pull
          ? "Unloaded row practice"
          : patterns.club
            ? "Wrist and shoulder rotations"
            : "Neck and shoulder mobility",
      "Spinal rocks",
      patterns.squat
        ? "Supported squat practice"
        : patterns.hinge
          ? "Hip switches and hinge practice"
          : "Shin-box switches",
    ];
    let stations = ["Light movement", "Shoulders and neck", "Spine", "Hips"].map((label, i) => ({
      label,
      name: names[i],
      text: [station1, station2, station3, station4][i],
      seconds: (warmMinutes * 60) / 8,
      ...(i === 0 && selected ? { weight: selected.weight, unit: selected.unit } : {}),
    }));
    const kbWarm = s.trainingPreferences?.warmupKb;
    if (kbWarm?.movements?.length && items.some((x) => MOVES[x.id]?.gear === "kb")) {
      primer = null;
      const lightest = Math.min(
          ...items.filter((x) => MOVES[x.id]?.gear === "kb" && x.weight > 0).map((x) => x.weight),
        ),
        owned = (s.equipment?.kb || []).includes(kbWarm.weight),
        easy = owned && kbWarm.weight > 0 && kbWarm.weight < lightest;
      const originalLight = light;
      const drills = [
        [
          "aroundWorld",
          "Around the world",
          "Stand tall with feet comfortably close, knees soft and ribs stacked over the pelvis. Pass the bell around your waist with long arms; meet thumb-side to thumb-side behind you. Keep your head and trunk facing forward. Do 5 passes each way, park carefully, then rest.",
          707,
        ],
        [
          "halo",
          "Alternating halo",
          "Hold the bell by its horns in front of the chest, elbows close and wrists steady. Keep your eyes level and head still. Move the bell around the head, returning to the front before reversing. Do 4 slow halos total, 2 each way, then rest. Never duck under the bell or force shoulder range.",
          376,
        ],
        [
          "standingPullover",
          "Standing pullover",
          "Stand tall, feet comfortable and ribs down. Hold the bell securely by the horns. Keeping the head still and elbows controlled, guide it over the head only as far as you can keep the ribs and pelvis stacked, then return under control. Do 3 slow repetitions and rest; stop before arching the back or losing control.",
          345,
        ],
        [
          "gobletSquat",
          "Goblet squat",
          "Hold the bell close to the chest. Keep the whole foot grounded and let the knees track with the feet. Sit down between the hips only to a comfortable controlled depth, then stand tall without leaning back. Do 5 easy repetitions, then rest.",
          377,
        ],
      ];
      stations = drills.map(([id, name, text, sourceId]) => {
        const held =
          id === "gobletSquat"
            ? stateFor(s, "squat", opts).hold
            : id === "halo" || id === "standingPullover"
              ? ["press", "snatch", "getup"].some((key) => stateFor(s, key, opts).hold)
              : stateFor(s, "swing", opts).hold;
        const loaded = easy && !held && kbWarm.movements.includes(id),
          unloaded =
            id === "aroundWorld"
              ? "With empty hands, rehearse the handoff path around the waist, 5 passes each way. Keep the torso still."
              : id === "halo"
                ? "With empty hands, trace a comfortable halo path around the head, 2 slow passes each way. Keep the head still and reduce the range as needed."
                : id === "standingPullover"
                  ? "With empty hands, rehearse 3 slow overhead reaches. Keep ribs down and stop before the lower back arches."
                  : "Do 5 easy bodyweight squats to a comfortable depth, using stable support if needed.";
        return {
          label: name,
          name: loaded ? name : "Unloaded " + name.toLowerCase(),
          text: loaded ? text : unloaded,
          seconds: (warmMinutes * 60) / 8,
          sourceId,
          ...(loaded ? { weight: kbWarm.weight, unit: "kg" } : {}),
        };
      });
      if (originalLight && MOVES[originalLight.id]?.gear === "club")
        stations[0] = {
          label: "Light movement",
          name: "Light " + MOVES[originalLight.id].name + " practice",
          text: station1,
          seconds: (warmMinutes * 60) / 8,
          sourceId: 550,
          weight: originalLight.weight,
          unit: originalLight.unit,
        };
    }
    // Keep one identifiable source pose per default slot. Task-specific options
    // replace a slot by choice; they never remove rotation silently or add time.
    const directions = [
      {
        label: "Spinal extension",
        text: "Comfortable supported Sphinx: elbows below shoulders, relaxed neck; do not force extension.",
        sourceId: 130,
        sides: 1,
        alternatives: patterns.overhead
          ? [
              {
                label: "Supported upper-back extension",
                text: "Puppy-dog position only with firm, stable support and comfortable shoulders. Keep the neck comfortable; skip it if that setup is unavailable or painful.",
                sourceId: 139,
                note: "Use this instead of Sphinx within the same slot. The source allows a shorter start; do not force a longer hold.",
              },
            ]
          : [],
      },
      {
        label: "Spinal flexion",
        text: "Relaxed forward fold with comfortably bent knees as needed; settle and breathe rather than bounce or repeatedly move.",
        sourceId: 129,
        sides: 1,
        alternatives: [],
      },
      {
        label: "Spinal rotation",
        text: "Comfortable seated twist: keep the trunk tall, hook the bent knee gently and avoid forcing range. Use equal hold time on both sides.",
        sourceId: 137,
        sides: 2,
        alternatives: [],
      },
      {
        label: "Hip flexor stretch",
        text: "Use a comfortable supported kneeling hip-flexor position, with a prop for getting down or support if needed. Keep the trunk comfortable and use equal hold time on both sides.",
        sourceId: 135,
        sides: 2,
        alternatives:
          patterns.squat || patterns.ground
            ? [
                {
                  label: "Supported hip external-rotation option",
                  text: "Choose a comfortable supported hip external-rotation position only if accessible. Use firm support under the forearms if needed; do not force the knee or hip deeper.",
                  sourceId: 136,
                  sides: 2,
                  note: "Use this instead of the hip-flexor position within the same slot, with equal hold time on each side. Start with the more limited side if comfortable.",
                },
              ]
            : [],
      },
    ];
    // #126 distinguishes dynamic warmup switches from static cooldown holds.
    // Alternating these two accessible hip positions is an app selection rule,
    // not a claim that Wildman prescribed a universal two-workout rotation.
    if ((patterns.club || patterns.squat) && ordinal % 2 === 1)
      directions[3] = {
        label: "Static shin-box hold",
        text: "Sit in a comfortable shin-box position with hands supporting you as needed. Stay tall and let the hip settle without forcing the knee. Hold still, then change sides for equal time; use a smaller angle or the hip-flexor alternative if uncomfortable.",
        sourceId: 126,
        sides: 2,
        alternatives: [
          { ...directions[3], note: "Use this hip position instead within the same time slot." },
        ],
      };
    // Targeted grip work supplements the four foundations; it never replaces
    // spinal flexion. The two-minute window is an app allocation, not #132's dose.
    if (patterns.grip)
      directions.push({
        label: "Wrist and forearm stretch",
        text: "On hands and knees, gently turn the palms backward with fingers toward the knees. Keep palms comfortable and shoulders relaxed; bring knees closer to reduce pressure. Use short relaxed holds and rest. Skip wrist pressure if uncomfortable.",
        sourceId: 132,
        sides: 1,
        alternatives: [],
      });
    const slots = Math.min(directions.length, Math.ceil(coolMinutes)),
      whole = Math.floor(coolMinutes),
      stages = directions.slice(0, slots).map((d, i) => {
        const minutes =
          Math.floor(whole / slots) +
          (i < whole % slots ? 1 : 0) +
          (i === slots - 1 ? coolMinutes - whole : 0);
        const phases =
          d.sides === 2
            ? [
                { label: "First side", seconds: minutes * 30 },
                { label: "Other side", seconds: minutes * 30 },
              ]
            : [{ label: "Comfortable position", seconds: minutes * 60 }];
        return {
          ...d,
          minutes,
          maxSecondsPerSide:
            d.sourceId === 132
              ? (minutes * 60) / (d.sides || 1)
              : Math.max((minutes * 60) / (d.sides || 1), 180),
          phases,
          alternatives: d.alternatives.map((x) => ({
            ...x,
            minutes,
            maxSecondsPerSide:
              x.sourceId === 132
                ? (minutes * 60) / (x.sides || 1)
                : Math.max((minutes * 60) / (x.sides || 1), 180),
            phases:
              x.sides === 2
                ? [
                    { label: "First side", seconds: minutes * 30 },
                    { label: "Other side", seconds: minutes * 30 },
                  ]
                : [{ label: "Chosen alternative", seconds: minutes * 60 }],
          })),
        };
      });
    const focus = patterns.overhead
      ? "upper back and shoulders"
      : patterns.squat
        ? "hips and ankles"
        : patterns.hinge
          ? "posterior chain and hips"
          : patterns.grip
            ? "forearms and shoulders"
            : patterns.ground
              ? "hips and floor transitions"
              : "comfortable spinal and hip movement";
    return {
      patterns,
      warmup: {
        minutes: warmMinutes,
        rounds: 2,
        stations,
        light,
        primer,
        sourceTransitionMinutes: 2,
        transitionNote:
          "The #550 example adds a separate two-minute transition. Strength Lab includes an equipment-setup allowance in its work estimates; that app estimate is not the source’s full transition prescription.",
      },
      cooldown: { minutes: coolMinutes, stages, focus },
      adaptation:
        s.trainingPreferences?.clubRole !== undefined
          ? "Exclusive club roles, explicit familiar owned warmup load, owned familiar kettlebell priming, actual-session hip selection and cooldown allocation are Strength Lab decisions. Preparation grants no strength, skill or progression credit."
          : "Movement selection, optional owned load at no more than half the written club working load (and retained foundation’s own working load), registered prerequisite selection, comparable familiarity, task-specific alternatives and cooldown slot allocation are Strength Lab decisions. Cooldown times include position changes and rest; equal side windows do not certify actual hold time or justify forcing range. Preparation grants no strength, skill or progression credit.",
    };
  }
  // Standalone mobility: relevant joint exposure from actual work, not a claim
  // that logs diagnose tightness or reproduce the paid #599 follow-along program.
  function mobilityFor(s, opts = {}) {
    const now = opts.now ?? new Date(),
      day = calendarDay(now),
      through = evidenceDay({ ...opts, now }),
      rows = [],
      scores = { shoulders: 0, hips: 0, forearms: 0 };
    let ordinal = 0;
    for (const session of s.sessions || []) {
      if (typeof session.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(session.date)) continue;
      const date = calendarDay(session.date);
      if (!Number.isFinite(date) || date > through) continue;
      const actual = (session.items || []).filter(
        (x) => Object.hasOwn(MOVES, x.id) && Number.isInteger(x.actualSets) && x.actualSets > 0,
      );
      if (actual.length) ordinal++;
      const age = day - date;
      if (age < 0 || age >= 7) continue;
      for (const x of actual) {
        const p = preparationPatterns([x]),
          score = (7 - age) * Math.min(10, x.actualSets);
        rows.push({ id: x.id, weight: 0 });
        if (p.overhead || p.pull || p.club) scores.shoulders += score;
        if (p.hinge || p.squat || p.ground || movementDemands(x.id).includes("lower"))
          scores.hips += score;
        if (p.grip) scores.forearms += score;
      }
    }
    const areaOrder = ["hips", "shoulders", "forearms"],
      areas = Object.keys(scores)
        .filter((k) => scores[k] > 0)
        .sort((a, b) => scores[b] - scores[a] || areaOrder.indexOf(a) - areaOrder.indexOf(b)),
      focus = areas.length ? areas.slice(0, 2).join(" and ") : "Full body";
    // Mobility is unloaded. Explicit familiar club warmup choices remain available
    // for strength preparation, never become an extra loaded recovery session.
    const view = { ...s, trainingPreferences: { ...s.trainingPreferences, clubRole: "training" } },
      prep = preparationFor(
        view,
        {
          items: rows,
          budget: { warmup: 8, cooldown: 12 },
          coach: { preparationOrdinal: ordinal },
        },
        { ...opts, now },
      );
    const stages = [
      {
        min: 2,
        title: "Neck and shoulder mobility",
        detail:
          "Slow comfortable neck turns and shoulder circles. Spend about one minute on each; reverse direction and rest as needed. Do not force end range.",
        sourceIds: [599, 550],
      },
      {
        min: 2,
        title:
          areas[0] === "hips"
            ? prep.patterns.hinge
              ? "Easy hip-hinge movement"
              : prep.patterns.squat
                ? "Supported squat movement"
                : "Hip rotations"
            : areas[0] === "forearms"
              ? "Wrist and forearm circles"
              : "Easy shoulder movement",
        detail:
          areas[0] === "hips"
            ? prep.patterns.hinge
              ? "With no weight, soften the knees, move the hips back and stand tall. Use a few slow repetitions, then rest. Keep the back comfortable and avoid fatigue."
              : prep.patterns.squat
                ? "Use support if needed for gentle unloaded squats within comfortable range. Use a few slow repetitions, then rest; do not force depth."
                : "Use comfortable seated or supported standing hip rotations. Move slowly, alternate sides and keep the knee and hip range easy; rest as needed."
            : areas[0] === "forearms"
              ? "Gently circle the wrists, turn the forearms and open and close the hands. Change direction halfway, with relaxed shoulders and no weight."
              : prep.patterns.overhead
                ? "Use slow scapular movement and unloaded press-path reaches within comfortable range. Rest rather than forcing overhead motion."
                : "Gently move the shoulders and arms through comfortable unloaded reaches. Keep the neck relaxed and rest as needed.",
        sourceIds: [550, 670],
      },
      {
        min: 2,
        title: "Spinal rocks",
        detail:
          "Gently round the back and rock smoothly, then sit tall. Keep the chin tucked; do not strike the head or thump the back. If rolling is uncomfortable, stay seated and gently rock the pelvis instead.",
        sourceIds: [322, 550],
      },
      {
        min: 2,
        title: prep.patterns.squat ? "Hip switches and ankle rocks" : "Hip switches",
        detail: prep.patterns.squat
          ? "One minute of comfortable seated hip switches, using hands for support; then one minute of easy supported ankle rocks, alternating sides. Keep the feet planted and reduce range as needed."
          : "Sit with knees bent and feet on the floor. Gently lower the knees side to side with hands supporting you. Move smoothly; do not force the hips or knees.",
        sourceIds: [126, 550],
      },
    ];
    const names = {
      130: "Sphinx",
      129: "Forward fold",
      137: "Seated twist",
      135: "Hip-flexor stretch",
      126: "Static shin-box hold",
      132: "Wrist and forearm stretch",
    };
    for (const x of prep.cooldown.stages)
      stages.push({
        min: x.minutes,
        title: names[x.sourceId] || x.label,
        detail: x.text,
        sides: x.sides,
        sourceIds: [x.sourceId],
      });
    stages[0].focus = focus;
    return {
      minutes: 20,
      focus,
      lookbackDays: 7,
      recordCount: rows.length,
      movementIds: [...new Set(rows.map((x) => x.id))],
      scores,
      patterns: prep.patterns,
      stages,
      adaptation:
        "Seven-day actual-work selection, capped recency/set scores, unloaded drills and the 8+12-minute allocation are Strength Lab adaptations. Logs suggest relevant areas; they do not diagnose tightness or prescribe treatment. No preparation earns strength, load, skill or range progression.",
    };
  }
  function calendarDay(value) {
    const text =
      typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? value
        : new Date(value ?? Date.now()).toLocaleDateString("sv-SE");
    return Date.parse(text + "T12:00:00Z") / 86400000;
  }
  function trainingPaused(s, now) {
    const day =
      typeof now === "string" ? now : new Date(now ?? Date.now()).toLocaleDateString("sv-SE");
    return (
      !!s.paused &&
      (!s.pauseStarted || day >= s.pauseStarted) &&
      (!s.pauseUntil || day < s.pauseUntil)
    );
  }
  function activityRecovery(a) {
    // Explicit one-off choices govern new activity records. Records without
    // this field retain their original automatic-recovery interpretation.
    if (a.restNextDay === true) return 2;
    if (a.restNextDay === false) return 0;
    // Conservative app planning heuristic, not physiological or strength equivalence.
    if (a.effort === "hard") return 2;
    if (a.effort === "moderate")
      return (["trail", "labor"].includes(a.type) && a.duration >= 60) ||
        (a.type === "mountain" && a.duration >= 90)
        ? 2
        : 1;
    return a.duration >= 120 ? 1 : 0;
  }
  function validateActivity(a) {
    const types = [
      "mountain",
      "gravel",
      "road",
      "indoor",
      "hiking",
      "swimming",
      "skiing",
      "kayaking",
      "jogging",
      "walking",
      "trail",
      "labor",
      "other",
      "mobility",
    ];
    if (
      !a ||
      typeof a !== "object" ||
      typeof a.id !== "string" ||
      !a.id ||
      !types.includes(a.type) ||
      !["planned", "completed"].includes(a.status) ||
      !["easy", "moderate", "hard"].includes(a.effort) ||
      !Number.isFinite(a.duration) ||
      a.duration <= 0 ||
      a.duration > 1440 ||
      typeof a.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(a.date) ||
      !Number.isFinite(Date.parse(a.date + "T12:00:00Z")) ||
      new Date(a.date + "T12:00:00Z").toISOString().slice(0, 10) !== a.date
    )
      throw Error("Invalid activity");
    for (const key of ["distance", "elevation"])
      if (a[key] !== undefined && (!Number.isFinite(a[key]) || a[key] < 0))
        throw Error("Invalid activity measurement");
    if (
      (a.notes !== undefined && typeof a.notes !== "string") ||
      (a.restNextDay !== undefined && typeof a.restNextDay !== "boolean") ||
      (a.replacesStrength !== undefined && typeof a.replacesStrength !== "boolean")
    )
      throw Error("Invalid activity details");
    if (a.versions !== undefined) {
      if (!Array.isArray(a.versions) || a.versions.length > 1000)
        throw Error("Invalid activity versions");
      for (const v of a.versions) {
        if (
          !v ||
          typeof v.at !== "string" ||
          !Number.isFinite(Date.parse(v.at)) ||
          v.before?.versions !== undefined
        )
          throw Error("Invalid activity version");
        validateActivity(v.before);
      }
    }
    return a;
  }
  function movementEnabled(s, id) {
    const pref = s.trainingPreferences || {},
      emphasis = pref.emphasis ? trainingEmphasis(s).levels : null;
    const m = MOVES[id];
    if (!m) return false;
    if (
      emphasis &&
      (emphasis[m.complex ? "complex" : m.bodyweight ? "bodyweight" : m.gear] || "minor") === "off"
    )
      return false;
    if (m.bodyweight) return pref.useBodyweight !== false;
    if (m.gear === "kb") return pref.useKb !== false && (!m.pair || pref.useDoubleKb === true);
    if (m.gear === "club")
      return (
        pref.useClub !== false &&
        (!m.clubPair || pref.useDoubleClub === true) &&
        (!["cast", "circles", "front"].includes(id) || pref.useTwoHandClub !== false)
      );
    return true;
  }
  // Forecast placeholders carry ordering only and never physical evidence.
  function sessionsThrough(s, now, projection = false) {
    return (s.sessions || []).filter(
      (x) =>
        calendarDay(x.date) <= calendarDay(now) ||
        (projection &&
          !(x.items || []).length &&
          /^(calendar-projection-|preview-only-)/.test(x.id || "")),
    );
  }
  // Setup placeholders are not owed physical work, including older mislabelled recovery.
  function setupOnly(x) {
    return (
      !!x &&
      (x.mode === "baseline" ||
        (!!MOVES[x.id] &&
          !MOVES[x.id].bodyweight &&
          x.actualSets === 0 &&
          (x.prescription?.weight ?? x.weight) === 0))
    );
  }
  // New curriculum sessions may include one independently earned maintenance
  // movement. It is physical work, never a second program-day or component credit.
  function maintenanceParts(plan) {
    return Array.isArray(plan?.composition?.curriculum?.maintenance)
      ? plan.composition.curriculum.maintenance
      : [];
  }
  function primaryRecords(session) {
    const ids = session.plan?.composition?.curriculum?.primaryIds;
    return Array.isArray(ids) && maintenanceParts(session.plan).length
      ? (session.items || []).filter((x) => ids.includes(x.id))
      : session.items || [];
  }
  function physicalBlock(session) {
    if (primaryRecords(session).some((x) => x.actualSets > 0)) return session.block || "abc";
    return (
      maintenanceParts(session.plan).find((x) =>
        (session.items || []).some((y) => y.id === x.id && y.actualSets > 0),
      )?.block ||
      session.block ||
      "abc"
    );
  }
  function programRecords(session, block) {
    const main = (session.block || "abc") === block ? primaryRecords(session) : [];
    const extraIds = maintenanceParts(session.plan)
      .filter((x) => x.block === block)
      .map((x) => x.id);
    return [
      ...main,
      ...(session.items || []).filter((x) => extraIds.includes(x.id) && !main.includes(x)),
    ];
  }
  function deferredBlocksAfter(previous, plan, actual) {
    const result = { ...previous },
      block = plan.block || "abc",
      session = { block, plan, items: actual };
    result[block] = deferredAfter(
      { ...plan, deferred: [...new Set([...(previous?.[block] || []), ...(plan.deferred || [])])] },
      primaryRecords(session),
    );
    for (const part of maintenanceParts(plan))
      result[part.block] = deferredAfter(
        { deferred: result[part.block] || [] },
        actual.filter((x) => x.id === part.id),
      );
    return result;
  }
  function pendingThrough(s, block, now) {
    const saved = s.deferredByBlock?.[block] || (block === "abc" ? s.deferredIds : []) || [];
    const current = saved.length
      ? (() => {
          const last = new Map();
          for (const session of sessionsThrough(s, now)
            .filter((x) => programRecords(x, block).length)
            .sort((a, b) => calendarDay(a.date) - calendarDay(b.date)))
            for (const x of programRecords(session, block)) last.set(x.id, x);
          return saved.filter((id) => !setupOnly(last.get(id)));
        })()
      : saved;
    const future = (s.sessions || []).filter(
      (x) =>
        programRecords(x, block).length &&
        calendarDay(x.date) > calendarDay(now) &&
        (x.items || []).length,
    );
    if (!future.length) return current;
    let pending = [];
    for (const session of sessionsThrough(s, now)
      .filter((x) => programRecords(x, block).length)
      .sort((a, b) => calendarDay(a.date) - calendarDay(b.date)))
      pending = deferredAfter(
        {
          deferred: [
            ...new Set([
              ...pending,
              ...((session.block || "abc") === block ? session.plan?.deferred || [] : []),
            ]),
          ],
        },
        programRecords(session, block),
      );
    // Retain explicit/legacy debt that was not introduced by future unfinished work.
    const futureDebt = new Set(
      future.flatMap((x) => [
        ...((x.block || "abc") === block ? x.plan?.deferred || [] : []),
        ...programRecords(x, block)
          .filter((y) => !y.performed && !setupOnly(y))
          .map((y) => y.id),
      ]),
    );
    return [...new Set([...pending, ...current.filter((id) => !futureDebt.has(id))])];
  }
  // One rolling seven-day capacity rule for actual planning and provisional opportunities.
  // Schedule choices select opportunities, never evidence of completed work.
  function defaultTrainingWeekdays(days) {
    return (
      [
        [1],
        [1, 4],
        [1, 3, 5],
        [1, 2, 4, 5],
        [1, 2, 4, 5, 6],
        [1, 2, 3, 4, 5, 6],
        [0, 1, 2, 3, 4, 5, 6],
      ][days - 1]?.slice() || []
    );
  }
  function normalizeTrainingSchedule(input, days) {
    if (input === undefined || input?.mode === "flexible") return { mode: "flexible" };
    if (!input || typeof input !== "object" || Array.isArray(input))
      throw Error("Choose a training schedule");
    if (input.mode === "weekdays") {
      const d = input.weekdays;
      if (
        !Array.isArray(d) ||
        d.length !== days ||
        new Set(d).size !== d.length ||
        d.some((x) => !Number.isInteger(x) || x < 0 || x > 6)
      )
        throw Error("Choose exactly " + days + " different weekdays");
      return { mode: "weekdays", weekdays: d.slice().sort((a, b) => a - b) };
    }
    if (input.mode === "twoOnOneOff") {
      const d = input.anchor;
      if (days !== 5) throw Error("Two on / one off averages four to five training days per week");
      if (
        typeof d !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(d) ||
        !Number.isFinite(calendarDay(d)) ||
        new Date(d + "T12:00:00Z").toISOString().slice(0, 10) !== d
      )
        throw Error("Choose a valid rotation start date");
      return { mode: "twoOnOneOff", anchor: d };
    }
    throw Error("Choose weekdays or a two on / one off rotation");
  }
  function updatedTrainingSchedule(s, days, requested) {
    if (requested !== undefined) return normalizeTrainingSchedule(requested, days);
    const old = s.trainingPreferences?.schedule;
    if (old === undefined) return undefined;
    if (
      (old.mode === "weekdays" && old.weekdays.length !== days) ||
      (old.mode === "twoOnOneOff" && days !== 5)
    )
      return { mode: "weekdays", weekdays: defaultTrainingWeekdays(days) };
    return normalizeTrainingSchedule(old, days);
  }
  function trainingSchedule(s) {
    return normalizeTrainingSchedule(
      s.trainingPreferences?.schedule,
      s.trainingPreferences?.daysPerWeek ?? 3,
    );
  }
  function isTrainingDay(s, date, projectedDates = []) {
    if (Object.values(s.calendarRestDays || {}).includes(date)) return false;
    const schedule = trainingSchedule(s);
    if (schedule.mode === "flexible") return true;
    if (schedule.mode === "weekdays")
      return schedule.weekdays.includes(new Date(date + "T12:00:00Z").getUTCDay());
    if (calendarDay(date) < calendarDay(schedule.anchor)) return false;
    const on = new Set([
      ...s.sessions.filter((x) => (x.items || []).some((y) => y.actualSets > 0)).map((x) => x.date),
      ...(s.activities || [])
        .filter(
          (a) => a.status === "completed" && a.type !== "mobility" && a.replacesStrength !== false,
        )
        .map((a) => a.date),
      ...projectedDates,
    ]);
    const previous = (n) => new Date((calendarDay(date) - n) * 86400000).toISOString().slice(0, 10);
    return !(on.has(previous(1)) && on.has(previous(2)));
  }

  function weeklyTrainingLimit(s) {
    return Math.min(
      s.trainingDefaults?.maxTrainingDays ?? 7,
      s.trainingPreferences?.daysPerWeek ?? 7,
      s.trainingPreferences?.focus === "strength" ? 4 : 7,
    );
  }
  // Share the reachable A/B/C curriculum between prescriptions and capacity.
  function automaticCoreBarriers(s, ids, opts) {
    if (
      !s.programComposition?.enabled ||
      !s.programComposition.coreBlock ||
      s.programComposition.continuity === false
    )
      return [];
    // Actual direct work preserves a begun cycle. Forecasts, elapsed time and
    // component work inside another movement cannot begin this method.
    if (
      ids.some((id) =>
        records(s, id, opts).some(
          (x) => x.actualSets > 0 && (x.policyKey || "legacy-v1") === policyFor(id, s).key,
        ),
      )
    )
      return [];
    return cycleTimeBarriers(s, ids, opts);
  }
  function abcDaysFor(s, physicalCount, opts = {}) {
    const preferences = s.trainingPreferences || {};
    return BLOCKS.abc.days.map((d, i) => {
      if (i !== 2) return d;
      const waiting = [];
      const variant = (name, focus, ids) => {
        const barriers = automaticCoreBarriers(s, ids, opts);
        if (!barriers.length) return { name, focus, ids };
        waiting.push({
          name,
          ids,
          minimumTotalMinutes: Math.max(...barriers.map((x) => x.minimumTotalMinutes)),
        });
        return null;
      };
      if (
        preferences.useKb !== false &&
        preferences.useDoubleKb === true &&
        s.skills?.rack === true &&
        s.skills?.doublePress === true &&
        s.skills?.doubleSquat === true &&
        physicalCount % 6 === 2
      ) {
        const paired = variant("C · Double kettlebell strength", "Matched-pair strength practice", [
          "doublePress",
          "doubleSquat",
        ]);
        if (paired) return paired;
      }
      if (
        preferences.conditioning !== false &&
        preferences.useKb !== false &&
        s.skills?.overhead === true &&
        s.skills?.swing === true &&
        s.skills?.clean === true &&
        physicalCount % 6 === 5
      ) {
        const snatch = variant("C · Snatch EMOM", "Optional conditioning and skill density", [
          "snatch",
        ]);
        if (snatch) return snatch;
      }
      const basic =
        preferences.skillSessions === false
          ? {
              name: "C · Strength practice",
              focus: "Repeat established fundamentals",
              ids: ["clean", "front", "squat"],
            }
          : d;
      return waiting.length ? { ...basic, cycleStandby: waiting } : basic;
    });
  }
  function abcFallbackFor(s, day, slot) {
    const pref = s.trainingPreferences || {},
      enabled = (id) => movementEnabled(s, id);
    const fallback =
      pref.useKb !== false
        ? ["squat", "press", "row"]
        : pref.useClub !== false
          ? pref.useTwoHandClub !== false
            ? ["front", "circles", "cast"]
            : ["clubInside", "clubOutside"]
          : [
              ["bodyweightSquat", "stepBackLunge", "hingePractice"],
              ["hipDropTwoHand", "bearCrawl", "bearSquat", "hingePractice"],
              ["pushup", "catCrawl", "hipDropSingleHand", "hingePractice"],
            ][slot];
    if (!day.ids.some(enabled))
      return {
        name:
          pref.useKb !== false
            ? "Strength fundamentals"
            : pref.useClub !== false
              ? "Club fundamentals"
              : "Bodyweight fundamentals",
        focus: "Equipment-compatible foundation practice",
        ids: fallback.filter(enabled),
      };
    return day;
  }
  function coreScopeIds(s, block, opts = {}) {
    if (block !== "abc") return [...new Set(BLOCKS[block].days.flatMap((d) => d.ids))];
    const days = Array.from({ length: 6 }, (_, n) =>
      abcDaysFor(s, n, opts).map((d, i) => abcFallbackFor(s, d, i)),
    ).flat();
    return [...new Set(days.flatMap((d) => d.ids))];
  }
  // Count distinct currently confirmed ABC day content, not duplicate labels.
  // Observed physical recurrence can still require more visits than this floor.
  function coreCoverageDays(s, block, opts) {
    const formal = BLOCKS[block].days.length;
    if (block !== "abc" || s.programComposition?.continuity === false) return formal;
    const choices = Array.from({ length: 6 }, (_, n) =>
      abcDaysFor(s, n, opts).map((d, i) => abcFallbackFor(s, d, i)),
    );
    const known = (id) =>
      movementEnabled(s, id) && (MOVES[id].requires || []).every((key) => s.skills?.[key] === true);
    const signature = (ids) => [...new Set(ids)].sort().join("|");
    const groups = Array.from({ length: formal }, (_, i) =>
      choices.flatMap((days) => days[i].ids.filter(known)),
    );
    if (new Set(groups.map(signature).filter(Boolean)).size === formal) return formal;
    // Only partial/duplicate days need the extra prerequisite-support inspection.
    const support = new Map();
    for (const days of choices)
      for (const [i, day] of days.entries()) {
        const key = signature(day.ids);
        if (!support.has(key)) support.set(key, supportingMoves(s, day.ids, opts).filter(known));
        groups[i].push(...support.get(key));
      }
    return new Set(groups.map(signature).filter(Boolean)).size || formal;
  }
  function blockPlan(s, opts = {}) {
    opts = { ...opts, now: opts.now ?? new Date() };
    opts.readiness ??= readinessFor(s, opts.now);
    const through = opts.evidenceThrough ?? opts.now,
      timeline = sessionsThrough(s, through, opts.projection).sort(
        (a, b) => calendarDay(a.date) - calendarDay(b.date),
      );
    const block = s.programBlock || "abc";
    if (!BLOCKS[block]) throw Error("Unknown program block");
    const days =
      block === "abc"
        ? abcDaysFor(
            s,
            timeline.filter((x) => (x.items || []).some((y) => y.actualSets > 0)).length,
            opts,
          )
        : BLOCKS[block].days;
    const slot =
      timeline.filter(
        (x) =>
          x.slot !== undefined &&
          (x.block || "abc") === block &&
          (x.notebookVersion !== 1 || primaryRecords(x).some((y) => y.actualSets > 0)) &&
          (x.calendarVersion !== 1 || primaryRecords(x).every((y) => y.performed === true)),
      ).length % days.length;
    let day = days[slot];
    const budget = timeBudget(opts.minutes ?? s.defaultMinutes ?? 45),
      defaults = s.trainingDefaults || {};
    // A selected duration is the ceiling, including preparation and cooldown.
    // Preserve complete prescriptions; work that cannot fit remains deferred.
    const protectedRotation = !!(s.programComposition?.enabled && s.programComposition.coreBlock);
    const flexMax = budget.total;
    const maxMain = flexMax - budget.warmup - budget.cooldown;
    const pref = s.trainingPreferences || {};
    const emphasis = pref.emphasis ? trainingEmphasis(s).levels : null;
    const enabled = (id) => movementEnabled(s, id);
    if (block === "abc") day = abcFallbackFor(s, day, slot);
    // App composition: one eligible bodyweight support and one opt-in paired-club
    // pattern can join ABC; primary cycle targets remain independent.
    const supplemental = [];
    if (block === "abc") {
      const choose = (pool) =>
        pool
          .filter(
            (id) =>
              enabled(id) &&
              (MOVES[id].requires || []).every((skill) => s.skills?.[skill] === true) &&
              (MOVES[id].defaultProfile !== "crawl" || pref.crawlSpace === true) &&
              (!MOVES[id].clubPair || (s.equipment?.clubPairs || []).length > 0) &&
              !day.ids.includes(id) &&
              !day.ids.some((x) => MOVES[x].family === MOVES[id].family),
          )
          .filter((id) => {
            const rx = prescription(s, id, opts);
            return (
              rx.sets > 0 &&
              (MOVES[id].bodyweight || availableWorkingLoads(s, id).includes(rx.weight))
            );
          })
          .sort((a, b) => {
            const learning = (id) => {
              const e = practiceEvidence(s, id, opts);
              return e.recent && e.count > 0 && e.count < e.required;
            };
            if (learning(a) !== learning(b)) return learning(a) ? -1 : 1;
            if ((pref.variety || "moderate") === "consistent")
              return pool.indexOf(a) - pool.indexOf(b);
            const last = (id) =>
              records(s, id, opts)
                .filter((x) => x.actualSets > 0 && x.performed)
                .at(-1)?.date || "";
            return last(a).localeCompare(last(b)) || pool.indexOf(a) - pool.indexOf(b);
          })[0];
      const body = choose(SUPPORT_POOLS.bodyweight);
      if (body) supplemental.push(body);
      if (pref.useDoubleClub === true && pref.skillSessions !== false) {
        const club = choose(SUPPORT_POOLS.club);
        if (club) supplemental.push(club);
      }
    }
    const blockIds =
        block === "abc"
          ? [
              ...new Set([
                ...days.flatMap((x) => x.ids),
                ...day.ids,
                ...Object.values(SUPPORT_POOLS).flat(),
              ]),
            ]
          : days.flatMap((x) => x.ids),
      support = supportingMoves(s, day.ids, opts);
    const allowed = new Set([...blockIds, ...support, ...COMPLEX_PATHWAYS.map((x) => x.id)]),
      pending = pendingThrough(s, block, through);
    const latest = timeline
      .filter((x) => (x.block || "abc") === block && calendarDay(x.date) <= calendarDay(opts.now))
      .sort((a, b) => calendarDay(a.date) - calendarDay(b.date))
      .at(-1);
    const continuing =
      latest?.calendarVersion === 1 &&
      primaryRecords(latest).some((x) => x.actualSets > 0) &&
      primaryRecords(latest).some((x) => !x.performed && !setupOnly(x)) &&
      pending.length > 0;
    // On the third ABC day, substitute one eligible complex for overlapping basics.
    // Keep the existing day unchanged unless prerequisite evidence is current.
    const eligibleComplexes =
      block === "abc" &&
      slot === 2 &&
      pref.useKb !== false &&
      pref.useComplexes !== false &&
      (!emphasis || emphasis.complex !== "off") &&
      !continuing
        ? complexityOptions(s, opts).filter((x) => x.ready)
        : [];
    const checkedComplexes = eligibleComplexes.map((x) => ({
      ...x,
      timeBarriers: automaticCoreBarriers(s, [x.id], opts),
    }));
    const complexChoices = checkedComplexes.filter((x) => !x.timeBarriers.length);
    const complexStandby = checkedComplexes
      .filter((x) => x.timeBarriers.length)
      .map((x) => ({
        name: MOVES[x.id].name,
        ids: [x.id],
        minimumTotalMinutes: Math.max(...x.timeBarriers.map((y) => y.minimumTotalMinutes)),
      }));
    if (complexStandby.length)
      day = { ...day, cycleStandby: [...(day.cycleStandby || []), ...complexStandby] };
    // Rotate among independently eligible complexes so a permanently ready
    // pathway cannot starve another. Use recorded exposures, not calendar turns.
    const complexPriority = [
      "complexCleanPress",
      "complexCleanSquatPress",
      "complexDoubleCleanSquatPress",
    ];
    const complexChoice = [...complexChoices].sort(
      (a, b) =>
        records(s, a.id, opts).length - records(s, b.id, opts).length ||
        complexPriority.indexOf(a.id) - complexPriority.indexOf(b.id),
    )[0];
    const replaced = new Set(complexChoice?.requires || []);
    // Actual core practice may need a bounded follow-up before deferred breadth
    // consumes another return window. This changes ordering only, not the method.
    let coreFollowUp = null;
    // Developing selections must not disable bounded practice inside a reserved core visit.
    const coreVisits =
      protectedRotation &&
      (s.programComposition.blocks.length === 1 || opts.coreReturnFollowUp) &&
      block === s.programComposition.coreBlock &&
      s.programComposition.continuity !== false &&
      !opts.projection
        ? timeline.filter(
            (x) => (x.block || "abc") === block && primaryRecords(x).some((y) => y.actualSets > 0),
          )
        : [];
    const recentCore = coreVisits.at(-1);
    if (
      protectedRotation &&
      block === s.programComposition.coreBlock &&
      s.programComposition.continuity !== false &&
      !opts.projection &&
      recentCore &&
      (recentCore.plan?.timeBlocked?.length ||
        recentCore.plan?.deferred?.length ||
        (opts.coreReturnFollowUp &&
          primaryRecords(recentCore).some(
            (x) => ["reentry", "recovery"].includes(x.mode) && deliveredTarget(x),
          ))) &&
      calendarDay(opts.now) - calendarDay(recentCore.date) >= 2 &&
      calendarDay(opts.now) - calendarDay(recentCore.date) <= (defaults.reentryDays ?? 14)
    ) {
      const followScope = new Set(coreScopeIds(s, block, opts));
      const followUps = [];
      for (const item of primaryRecords(recentCore)) {
        if (
          replaced.has(item.id) ||
          !followScope.has(item.id) ||
          ![...days.flatMap((x) => x.ids), ...(recentCore.plan?.day?.ids || [])].includes(
            item.id,
          ) ||
          !enabled(item.id) ||
          !deliveredTarget(item) ||
          movementGap(s, item.id, opts.now, through) < 2
        )
          continue;
        const st = stateFor(s, item.id, opts),
          rx = prescription(s, item.id, opts);
        if (
          !["legacy", "bodyweightPractice"].includes(st.policy.profile) ||
          MOVES[item.id].complex ||
          st.policy.timed ||
          st.policy.continuous ||
          st.policy.roundSeconds ||
          item.policyKey !== rx.policyKey ||
          Number(item.weight) !== rx.weight ||
          rx.sets < 1 ||
          ["reentry", "recovery", "review", "prerequisite"].includes(rx.mode)
        )
          continue;
        const returning = ["reentry", "recovery"].includes(item.mode) && st.phase !== "ready",
          building = !!st.alternateVolume || (st.streak > 0 && st.streak < st.policy.exposures);
        if (s.programComposition.blocks.length > 1 && !returning) continue;
        if (!returning && !building) continue;
        // Extra actual practice counts even when recorded outside this core.
        // Unrelated non-core work neither adds a touch nor resets this bound.
        const practiceVisits = timeline
          .filter(
            (x) =>
              ((x.block || "abc") === block && primaryRecords(x).some((y) => y.actualSets > 0)) ||
              (x.items || []).some((y) => y.id === item.id && y.actualSets > 0),
          )
          .sort((a, b) => calendarDay(a.date) - calendarDay(b.date));
        let run = 0;
        for (let i = practiceVisits.length - 1; i >= 0; i--) {
          if (
            !(practiceVisits[i].items || []).some(
              (x) => x.id === item.id && x.actualSets > 0 && x.performed,
            )
          )
            break;
          run++;
        }
        if (run >= 3) continue;
        followUps.push({
          id: item.id,
          rank: st.alternateVolume ? 3 : st.streak > 0 ? 2 : 1,
          reason: returning
            ? "Follow recent clean return practice within the core."
            : "Complete a bounded clean-exposure follow-up within the core.",
        });
      }
      const best = followUps.sort((a, b) => b.rank - a.rank)[0];
      if (best) coreFollowUp = { id: best.id, reason: best.reason };
    }
    const complexIds = complexChoice ? [complexChoice.id] : [];
    // Keep fundamentals if the complex cannot actually be prescribed at a configured load.
    const candidateIds = [
      ...new Set([
        ...support,
        ...(coreFollowUp ? [coreFollowUp.id] : []),
        ...pending.filter((id) => allowed.has(id)),
        ...(continuing ? [] : day.ids.filter((id) => !replaced.has(id))),
        ...complexIds,
        ...supplemental.filter((id) => !complexChoice || !MOVES[id].clubPair),
      ]),
    ].filter(enabled);
    // Automatically suggested additions have not yet been assigned as physical work.
    // Preserve explicit/legacy pending IDs and prerequisite support as mandatory.
    const explicitMajor = (id) =>
      pref.emphasis?.[
        MOVES[id].complex ? "complex" : MOVES[id].bodyweight ? "bodyweight" : MOVES[id].gear
      ] === "major";
    const optional = new Set(
      protectedRotation
        ? supplemental.filter(
            (id) =>
              !explicitMajor(id) &&
              !pending.includes(id) &&
              !support.includes(id) &&
              !day.ids.includes(id),
          )
        : [],
    );
    const focus = pref.focus || "balanced",
      variety = pref.variety || "moderate";
    const scored = (id) => {
      const m = MOVES[id];
      if (!m) return 0;
      const family = m.family || "";
      return focus === "strength"
        ? ["squat", "press", "pull", "hinge"].includes(family)
          ? 2
          : 0
        : focus === "capacity"
          ? ["hinge", "carry"].includes(family)
            ? 2
            : 0
          : focus === "skill"
            ? (m.practicePrereqs || []).length
              ? 2
              : 0
            : 0;
    };
    // Prioritize eligible deferred work before accessories; never override recovery or prerequisites.
    // A deferred movement must not starve merely because an earlier accessory repeatedly fits first.
    const pendingOrder = new Map(pending.filter((id) => allowed.has(id)).map((id, i) => [id, i]));
    const retainCore =
      block === "abc" &&
      block === s.programComposition?.coreBlock &&
      s.programComposition?.continuity !== false &&
      !opts.projection &&
      coreVisits.length > 0;
    const coreDebtHistory = timeline.filter((x) => (x.block || "abc") === block);
    const writtenPending = new Set(
      coreFollowUp || retainCore
        ? pending.filter((id) => {
            const last = coreDebtHistory.flatMap(primaryRecords).findLast((x) => x.id === id);
            return last
              ? !last.performed && !setupOnly(last)
              : !coreDebtHistory.some(
                  (x) =>
                    x.plan?.timeBlocked?.some((y) => y.id === id) || x.plan?.deferred?.includes(id),
                );
          })
        : [],
    );
    const progressRank = (id) => {
      const st = stateFor(s, id, opts),
        p = st.policy;
      return st.phase === "ready" && !st.alternateVolume
        ? -1
        : st.stage / Math.max(1, (st.stagePhase === "density" ? p.density : p.stages).length - 1);
    };
    // Track completed exposures rather than calendar days: mobility and rest never
    // make a strength movement artificially overdue or advance its progression.
    const exposureSessions = timeline
      .filter(
        (x) =>
          calendarDay(x.date) <= calendarDay(opts.now) &&
          (x.items || []).some((y) => y.actualSets > 0 && y.performed),
      )
      .sort((a, b) => calendarDay(a.date) - calendarDay(b.date));
    const skippedExposures = (id) => {
      const last = exposureSessions.findLastIndex((x) =>
        (x.items || []).some((y) => y.id === id && y.actualSets > 0 && y.performed),
      );
      return last < 0 ? exposureSessions.length : exposureSessions.length - 1 - last;
    };
    // Prefer underrepresented Major families without overriding deferred work,
    // readiness, or recovery. Counts are recorded physical exposures, not calendar days.
    const familyOf = (id) => {
      const m = MOVES[id];
      return m?.complex
        ? "complex"
        : m?.bodyweight
          ? "bodyweight"
          : m?.gear === "kb"
            ? "kb"
            : m?.gear === "club"
              ? "club"
              : null;
    };
    const priority = emphasis || supplemental.length ? emphasisDistribution(s).weights : null;
    const familyExposure = Object.fromEntries(EMPHASIS_FAMILIES.map((id) => [id, 0]));
    if (priority)
      for (const session of exposureSessions)
        for (const item of session.items || []) {
          if (item.actualSets > 0 && item.performed) {
            const family = familyOf(item.id);
            if (family && priority[family] > 0) familyExposure[family]++;
          }
        }
    const familyDeficit = (id) => {
      const family = familyOf(id);
      if (!priority || !family || !priority[family]) return 0;
      const total = Object.values(familyExposure).reduce((a, b) => a + b, 0);
      const weightTotal = Object.values(priority).reduce((a, b) => a + b, 0);
      return ((total + 1) * priority[family]) / Math.max(1, weightTotal) - familyExposure[family];
    };
    // Reuse the existing app return window/cadence, rather than letting a
    // time-only queue manufacture absence. Actual prescribed debt stays first.
    const dueCore = new Map();
    if (retainCore) {
      const interval = retentionInterval(s, timeline),
        absence = defaults.reentryDays ?? 14;
      for (const id of candidateIds) {
        if (optional.has(id)) continue;
        const gap = movementGap(s, id, opts.now, through),
          rx = prescription(s, id, opts);
        if (
          gap > 0 &&
          gap <= absence &&
          gap + interval > absence &&
          rx.sets > 0 &&
          ["volume", "light", "density", "milestone"].includes(rx.mode)
        ) {
          const required = cycleRequiredMinutes(s, id);
          // Require room for complete method stages, not just today's light dose.
          // One-pattern capacity keeps the existing bounded progression strategy.
          const canShare = candidateIds.some((other) => {
            if (other === id || optional.has(other)) return false;
            const companion = prescription(s, other, opts);
            return (
              companion.sets > 0 &&
              ["volume", "light", "density", "milestone"].includes(companion.mode) &&
              required +
                cycleRequiredMinutes(s, other) +
                (rx.betweenExercises || (!rx.roundSeconds && !rx.continuous ? rx.rest : 0) || 0) /
                  60 <=
                maxMain + 1e-8
            );
          });
          if (canShare) dueCore.set(id, gap);
        }
      }
    }
    const ids = [...candidateIds].sort((a, b) => {
      if (optional.has(a) !== optional.has(b)) return optional.has(a) ? 1 : -1;
      if (coreFollowUp) {
        const aw = writtenPending.has(a),
          bw = writtenPending.has(b);
        if (aw !== bw) return aw ? -1 : 1;
        if (!aw && !bw && (a === coreFollowUp.id || b === coreFollowUp.id))
          return a === coreFollowUp.id ? -1 : 1;
      }
      if (dueCore.size) {
        const aw = writtenPending.has(a),
          bw = writtenPending.has(b);
        if (aw !== bw) return aw ? -1 : 1;
        const ad = dueCore.has(a),
          bd = dueCore.has(b);
        if (ad !== bd) return ad ? -1 : 1;
        if (ad && bd && dueCore.get(a) !== dueCore.get(b)) return dueCore.get(b) - dueCore.get(a);
      }
      const ap = pendingOrder.has(a),
        bp = pendingOrder.has(b);
      if (ap !== bp) return ap ? -1 : 1;
      if (ap && bp) return pendingOrder.get(a) - pendingOrder.get(b);
      // A movement skipped for four completed lifting sessions gets a fair chance.
      // Otherwise stagger volume peaks by favoring the nearer cycle endpoint.
      const overdueA = skippedExposures(a) >= 4,
        overdueB = skippedExposures(b) >= 4;
      if (overdueA !== overdueB) return overdueA ? -1 : 1;
      if (overdueA && overdueB) return skippedExposures(b) - skippedExposures(a);
      return (
        (priority ? familyDeficit(b) - familyDeficit(a) : 0) ||
        progressRank(b) - progressRank(a) ||
        scored(b) - scored(a)
      );
    });
    // Stable primary lifts remain; rotate only a single optional accessory after successful exposures.
    const completedCount = exposureSessions.length;
    if (block === "abc" && variety !== "consistent" && pref.skillSessions !== false) {
      const pool =
        slot === 0 ? ["deadlift", "pushup"] : slot === 1 ? ["circles", "clean"] : ["row", "press"];
      const rotation = Math.floor(completedCount / (variety === "high" ? 1 : 3));
      for (let n = 0; n < pool.length; n++) {
        const id = pool[(rotation + n) % pool.length];
        if (
          enabled(id) &&
          !ids.includes(id) &&
          !ids.some((x) => MOVES[x]?.family === MOVES[id]?.family)
        ) {
          ids.push(id);
          if (protectedRotation && !explicitMajor(id)) optional.add(id);
          break;
        }
      }
    }

    const items = [],
      deferred = [],
      held = [],
      unavailable = [],
      prerequisite = [],
      requirements = [],
      scheduled = [],
      timeBlocked = [],
      optionalStandby = [];
    let used = 0,
      hard = 0;
    const defer = (id) =>
      optional.has(id)
        ? optionalStandby.push({
            id,
            reason: "Additional skill practice waits for room after the selected program work.",
          })
        : deferred.push(id);
    const today = calendarDay(opts.now),
      history = timeline.filter((x) => calendarDay(x.date) <= today);
    const trainingDays = new Set(
      history
        .filter(
          (x) => today - calendarDay(x.date) < 7 && (x.items || []).some((y) => y.actualSets > 0),
        )
        .map((x) => x.date),
    );
    const alreadyToday = history.some(
      (x) => calendarDay(x.date) === today && (x.items || []).some((y) => y.actualSets > 0),
    );
    const weeklyLimit = weeklyTrainingLimit(s);
    const restDay = !alreadyToday && trainingDays.size >= weeklyLimit;
    const previousTraining = history
      .filter((x) => calendarDay(x.date) < today && (x.items || []).some((y) => y.actualSets > 0))
      .sort((a, b) => calendarDay(b.date) - calendarDay(a.date))[0];
    const gap = previousTraining ? today - calendarDay(previousTraining.date) : Infinity;
    const consecutive = gap === 1;
    // Recommend spacing for 3-4 day schedules; never silently block a flexible training day.
    const spacingRecommended = !alreadyToday && !restDay && consecutive && weeklyLimit <= 4;
    const recentDemands = new Set(
      (previousTraining?.items || [])
        .filter((x) => x.actualSets > 0)
        .flatMap((x) => movementDemands(x.id)),
    );

    for (const id of ids) {
      if (!MOVES[id]) continue;
      if (optional.has(id) && (continuing || deferred.length)) {
        defer(id);
        continue;
      }
      if (
        block === "abc" &&
        MOVES[id].bodyweight &&
        day.ids.some((x) => !MOVES[x].bodyweight) &&
        items.some((x) => x.bodyweight)
      ) {
        defer(id);
        continue;
      }
      // App workload cap: one paired-club pattern per session; rotate deferred patterns.
      if (
        (MOVES[id].clubPair && items.some((x) => MOVES[x.id].clubPair || MOVES[x.id].complex)) ||
        (MOVES[id].complex && items.some((x) => MOVES[x.id].clubPair))
      ) {
        defer(id);
        continue;
      }
      if (trainingPaused(s, opts.now)) {
        defer(id);
        continue;
      }

      // #596's introductory context uses two workouts/week. Provisional dates
      // constrain forecasts only; they never supply physical or progression credit.
      if (id === "clubInsideIntro") {
        const actual = timeline.filter(
          (x) =>
            calendarDay(x.date) <= today &&
            today - calendarDay(x.date) < 7 &&
            (x.items || []).some((y) => y.id === id && y.actualSets > 0),
        ).length;
        const planned = (opts.plannedIntroDays || []).filter(
          (d) => calendarDay(d) <= today && today - calendarDay(d) < 7,
        ).length;
        if (actual + planned >= 2) {
          scheduled.push(id);
          defer(id);
          requirements.push({
            id,
            reason:
              "The #596 introduction allows two practice sessions per rolling seven days, including partial physical work.",
          });
          continue;
        }
      }
      if (stateFor(s, id, opts).hold) {
        held.push(id);
        defer(id);
        continue;
      }
      const lastTraining = history
        .filter((x) => (x.items || []).some((y) => y.actualSets > 0))
        .sort((a, b) => a.date.localeCompare(b.date))
        .at(-1);
      const pauseReturn =
        !!s.pauseStarted &&
        lastTraining &&
        lastTraining.date <= s.pauseStarted &&
        today - calendarDay(lastTraining.date) > (defaults.reentryDays ?? 14);
      let rx = prescription(s, id, { ...opts, reentry: opts.reentry || pauseReturn });
      if (opts.earnedMaintenance) rx = earnedMaintenancePrescription(s, rx, opts);
      // Heavy/light here means alternating normal and reduced-volume exposures, NOT
      // changing to an unverified heavier bell. Light exposures are non-advancing.
      if (
        block === "abc" &&
        coreFollowUp?.id !== id &&
        pref.focus !== "skill" &&
        rx.mode === "volume" &&
        rx.sets >= 2 &&
        rx.profile !== "wave"
      ) {
        // Reduced-volume scheduling belongs to the same dated method/load
        // comparison as progression. Retained other-method or pre-reset work must
        // not spend the first normal exposure of a new comparison.
        const cadenceHistory = recordsAfterLoadReset(s, id, opts).history.filter(
          (x) =>
            (x.policyKey || "legacy-v1") === rx.policyKey &&
            (x.track || "base") === (rx.track || "base"),
        );
        // Legacy histories can change loads without a saved reset anchor. Replay
        // starts a fresh cycle after actual delivered different-load work; so do we.
        const loadBoundary = cadenceHistory.findLastIndex(
          (x) => Number(x.weight) !== rx.weight && deliveredLoad(x),
        );
        const prior = cadenceHistory
          .slice(loadBoundary + 1)
          .filter(
            (x) =>
              x.actualSets > 0 &&
              x.performed &&
              x.mode !== "baseline" &&
              Number(x.weight) === rx.weight,
          );
        const light = prior.length % 2 === 1;
        if (light) {
          const reduced = Math.max(1, Math.floor(rx.sets * 0.7));
          if (reduced < rx.sets)
            rx = {
              ...rx,
              sets: reduced,
              mode: "light",
              reason:
                "Light exposure: " +
                reduced +
                " of " +
                rx.sets +
                " planned sets at the established load. This is deliberate reduced-volume practice; it does not advance the progression cycle.",
            };
        }
      }
      if (
        opts.omitUnstartedLoads &&
        !MOVES[id].bodyweight &&
        rx.sets > 0 &&
        !validWorkingWeight(id, rx.weight)
      ) {
        unavailable.push(id);
        requirements.push({
          id,
          reason:
            "Choose an owned familiar starting load in Settings → Advanced & Data → Movement Programming. Unstarted load setup is not unfinished physical work.",
        });
        continue;
      }
      if (rx.mode === "prerequisite") {
        prerequisite.push(id);
        requirements.push({ id, reason: rx.reason });
        defer(id);
        continue;
      }
      const demands = movementDemands(id);
      const recent = history.some(
        (x) =>
          today - calendarDay(x.date) < (defaults.minGapDays ?? 0) &&
          (x.items || []).some(
            (y) =>
              y.actualSets > 0 &&
              MOVES[y.id] &&
              movementDemands(y.id).some((d) => demands.includes(d)),
          ),
      );
      const isHard = rx.track === "heavy" || rx.profile === "grind" || rx.mode === "density";
      // Consecutive sessions sharing major demands are light practice rather than hard progression.
      const overlap = consecutive && demands.some((d) => recentDemands.has(d));
      if (overlap && rx.mode === "volume" && rx.sets > 1 && rx.profile !== "wave") {
        const planned = rx.sets;
        rx = {
          ...rx,
          sets: Math.max(1, Math.floor(rx.sets * 0.7)),
          mode: "light",
          reason:
            "Consecutive-day overlap: reduced-volume practice instead of a second hard exposure; no progression credit. Original sets: " +
            planned +
            ".",
        };
      }
      const outside = (s.activities || []).some(
        (a) =>
          a.status === "completed" &&
          calendarDay(a.date) <= today &&
          (today - calendarDay(a.date) < activityRecovery(a) ||
            (a.replacesStrength !== false && today === calendarDay(a.date))),
      );
      const repeat =
        s.trainingPreferences?.beginnerSpacing &&
        history.some(
          (x) =>
            today - calendarDay(x.date) < 2 &&
            (x.items || []).some((y) => y.id === id && y.actualSets > 0),
        );
      if (
        outside ||
        repeat ||
        restDay ||
        recent ||
        (isHard && opts.avoidHard) ||
        (isHard && hard >= (defaults.maxHardMovements ?? 3))
      ) {
        scheduled.push(id);
        defer(id);
        continue;
      }
      // Preserve existing per-path rest/setup estimates. Protected coordination
      // omits final rest and restores preceding transitions; full rounds stay intact.
      const finalRest =
        protectedRotation && !rx.roundSeconds && !rx.continuous ? (rx.rest || 0) / 60 : 0;
      const aloneCost = minutesFor(rx) - finalRest,
        previous = items.at(-1);
      const transition = previous
        ? (previous.betweenExercises ||
            (protectedRotation && !previous.roundSeconds && !previous.continuous
              ? previous.rest
              : 0) ||
            0) / 60
        : 0;
      const cost = aloneCost + transition;
      const limit = maxMain;
      if (used + cost > limit + 1e-8) {
        defer(id);
        if (optional.has(id)) continue;
        timeBlocked.push({
          id,
          requiredMainMinutes: Math.ceil(aloneCost),
          minimumTotalMinutes: Math.ceil(aloneCost + budget.warmup + budget.cooldown),
          cannotFitAlone: aloneCost > maxMain + 1e-8,
          reason:
            aloneCost > maxMain + 1e-8
              ? "Full progression exceeds the selected session ceiling; no advancement credit is possible until the time allocation changes."
              : "Full prescription did not fit the priority-protected session; it remains deferred.",
        });
        continue;
      }
      items.push(rx);
      used += cost;
      if (isHard) hard++;
    }
    const estimated = Math.max(0, Math.ceil(used - 1e-8));
    return {
      block,
      slot,
      ...(coreFollowUp && items.some((x) => x.id === coreFollowUp.id) ? { coreFollowUp } : {}),
      ...(optional.size ? { optionalStandby, optionalCandidates: [...optional] } : {}),
      day: continuing ? { ...day, name: day.name + " · remaining work" } : day,
      support,
      items,
      deferred,
      timeBlocked,
      held,
      unavailable,
      prerequisite,
      requirements,
      scheduled,
      restDay,
      spacingRecommended,
      spacingReason: spacingRecommended
        ? "A rest or easier activity day is recommended after yesterday’s workout; you may train if recovered."
        : "",
      paused: trainingPaused(s, opts.now),
      estimated,
      total: estimated + budget.warmup + budget.cooldown,
      reentry: items.some((x) => x.mode === "reentry"),
      cap: maxMain,
      budget: { ...budget, targetMain: budget.main, flexMax, main: maxMain },
      extended: used > budget.main + 1e-8,
    };
  }
  // Coordinate independent blocks across workouts; never blend their numeric protocols.
  // Training Emphasis is a temporary scheduling preference, independent of equipment inventory.
  const EMPHASIS_FAMILIES = ["bodyweight", "kb", "club", "complex"];
  const EMPHASIS_LEVELS = ["off", "minor", "major"];
  function trainingEmphasis(s) {
    const saved = s.trainingPreferences?.emphasis;
    const defaults = { bodyweight: "minor", kb: "major", club: "minor", complex: "minor" };
    const levels = Object.fromEntries(
      EMPHASIS_FAMILIES.map((id) => [
        id,
        EMPHASIS_LEVELS.includes(saved?.[id]) ? saved[id] : defaults[id],
      ]),
    );
    return { levels, mobilityOnly: s.trainingPreferences?.mobilityOnly === true };
  }
  function validateTrainingEmphasis(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw Error("Invalid training emphasis");
    for (const id of EMPHASIS_FAMILIES)
      if (!EMPHASIS_LEVELS.includes(value[id])) throw Error("Select Off, Minor or Major for " + id);
    if (EMPHASIS_FAMILIES.every((id) => value[id] === "off"))
      throw Error("Choose at least one training emphasis");
    return Object.fromEntries(EMPHASIS_FAMILIES.map((id) => [id, value[id]]));
  }
  function emphasisDistribution(s) {
    const { levels, mobilityOnly } = trainingEmphasis(s);
    const pref = s.trainingPreferences || {},
      included = {
        kb: pref.useKb !== false,
        club: pref.useClub !== false,
        bodyweight: pref.useBodyweight !== false,
        complex: pref.useKb !== false && pref.useComplexes !== false,
      };
    const effective = Object.fromEntries(
      EMPHASIS_FAMILIES.map((id) => [id, mobilityOnly || !included[id] ? "off" : levels[id]]),
    );
    const weights = Object.fromEntries(
      EMPHASIS_FAMILIES.map((id) => [
        id,
        effective[id] === "major" ? 3 : effective[id] === "minor" ? 1 : 0,
      ]),
    );
    const total = Object.values(weights).reduce((a, b) => a + b, 0);
    return {
      levels,
      effective,
      weights,
      total,
      mobilityOnly,
      shares: Object.fromEntries(
        EMPHASIS_FAMILIES.map((id) => [id, total ? weights[id] / total : 0]),
      ),
    };
  }
  function mobilityOnlyPlan(s, opts = {}) {
    const budget = timeBudget(opts.minutes ?? s.defaultMinutes ?? 45);
    const total = budget.total;
    return {
      block: s.programBlock || "abc",
      slot: 0,
      day: {
        name: "Mobility & recovery",
        focus: "Unloaded movement, comfortable range of motion, and recovery",
        ids: [],
      },
      support: [],
      items: [],
      deferred: [],
      timeBlocked: [],
      held: [],
      unavailable: [],
      prerequisite: [],
      requirements: [],
      scheduled: [],
      restDay: false,
      spacingRecommended: false,
      spacingReason: "",
      paused: false,
      estimated: 0,
      total,
      reentry: false,
      cap: 0,
      budget: { ...budget, targetMain: 0, flexMax: total, main: 0 },
      extended: false,
      mobilityOnly: true,
      mobilityMinutes: total,
    };
  }
  // Scheduling feedback and bounded continuity are app decisions, not source prescriptions.
  function movementCadence(s, ids, now, absenceDays, evidenceThrough) {
    const day = calendarDay(now),
      allowed = new Set(ids),
      rows = [];
    for (const id of allowed) {
      const h = records(s, id, { now, evidenceThrough }).filter(
        (x) => x.actualSets > 0 && calendarDay(x.date) <= day && day - calendarDay(x.date) < 56,
      );
      if (!h.length) continue;
      const dates = [...new Set(h.map((x) => x.date))].sort(),
        lastDate = dates.at(-1);
      const meanDays =
        dates.length >= 3
          ? Math.ceil((calendarDay(lastDate) - calendarDay(dates[0])) / (dates.length - 1))
          : null;
      const reentries = h.filter((x) => x.mode === "reentry").length;
      rows.push({
        id,
        name: MOVES[id].name,
        sampleDays: dates.length,
        lastDate,
        gapDays: day - calendarDay(lastDate),
        meanDays,
        reentries,
        atRisk: meanDays !== null && meanDays > absenceDays,
        repeatedReentry: reentries >= 2,
      });
    }
    return rows.sort(
      (a, b) =>
        Number(b.repeatedReentry) - Number(a.repeatedReentry) ||
        b.reentries - a.reentries ||
        a.id.localeCompare(b.id),
    );
  }
  // Advisory round-robin coverage recurrence, not qualification or a promised schedule.
  function rotationCapacity(s, candidates, trainingDays, opts, allocation) {
    const effectiveDaysPerWeek = Math.min(
      s.trainingPreferences?.daysPerWeek || 3,
      weeklyTrainingLimit(s),
    );
    const ready = candidates.filter((x) => x.p.items.length),
      observedSpan = trainingDays.length >= 4 ? trainingDays.at(-1) - trainingDays[0] : null;
    // Multiply integer day/visit counts before dividing, avoiding a spurious extra day at whole-week boundaries.
    const programs = ready.map((x) => {
      const formalProgramDays = BLOCKS[x.block].days.length,
        programDays =
          x.block === s.programComposition?.coreBlock
            ? coreCoverageDays(s, x.block, opts)
            : formalProgramDays,
        coverageVisits =
          x.block === s.programComposition?.coreBlock
            ? Math.max(programDays, allocation?.details.requiredCoreVisits || 0)
            : programDays,
        visits = ready.length * coverageVisits;
      return {
        block: x.block,
        programDays,
        ...(coverageVisits !== programDays ? { coverageVisits } : {}),
        ...(programDays !== formalProgramDays ? { formalProgramDays } : {}),
        estimatedReturnDays: Math.ceil(
          Math.max(
            (7 * visits) / effectiveDaysPerWeek,
            observedSpan === null ? 0 : (observedSpan * visits) / (trainingDays.length - 1),
          ),
        ),
      };
    });
    return {
      basis: observedSpan === null ? "configured-capacity" : "capacity-and-observed-pace",
      effectiveDaysPerWeek,
      readyBlocks: ready.length,
      blockedBlocks: candidates.length - ready.length,
      programs,
      longestReturnDays: programs.length
        ? Math.max(...programs.map((x) => x.estimatedReturnDays))
        : null,
    };
  }
  function continuityCandidate(s, candidates, history, opts) {
    if (opts.projection || s.programComposition?.continuity === false) return null;
    const physical = history.filter((x) => (x.items || []).some((y) => y.actualSets > 0)),
      core = s.programComposition?.coreBlock;
    const pressured =
      !!core && candidates.some((x) => x.block === core && x.p.timeBlocked.length > 0);
    function followUp(visits, developing = false) {
      const latest = visits.at(-1);
      if (!latest) return null;
      const block = latest.block || "abc",
        candidate = candidates.find((x) => x.block === block && x.p.items.length);
      if (!candidate) return null;
      // At most two extra opportunities before another ready peer gets its turn.
      // Reserved core visits do not consume or reset the developing follow-up count.
      let run = 0;
      for (let i = visits.length - 1; i >= 0 && (visits[i].block || "abc") === block; i--) run++;
      const protectedDeveloping = !!core && block !== core;
      const peerVisits = protectedDeveloping
        ? physical.filter(
            (x) =>
              (x.block || "abc") !== core && s.programComposition.blocks.includes(x.block || "abc"),
          )
        : visits;
      let peerRun = 0;
      for (let i = peerVisits.length - 1; i >= 0 && (peerVisits[i].block || "abc") === block; i--)
        peerRun++;
      if (
        peerRun >= 3 &&
        candidates.some(
          (x) =>
            x.block !== block && (!protectedDeveloping || x.block !== core) && x.p.items.length,
        )
      )
        return null;
      const ids = (latest.items || [])
        .filter((x) => x.performed && x.quality === "clean" && !x.pain)
        .filter((x) =>
          candidate.p.items.some(
            (rx) => rx.id === x.id && !["review", "prerequisite", "reentry"].includes(rx.mode),
          ),
        );
      for (const item of ids) {
        const rx = candidate.p.items.find((x) => x.id === item.id);
        if (
          core &&
          (item.policyKey !== rx.policyKey ||
            (item.profile !== "wave" && item.weight !== rx.weight))
        )
          continue;
        const evidence = practiceEvidence(s, item.id, opts),
          returning = item.mode === "reentry";
        const recentReturn = visits
          .slice(-run)
          .some((x) =>
            (x.items || []).some(
              (y) =>
                y.id === item.id &&
                y.mode === "reentry" &&
                y.performed &&
                y.quality === "clean" &&
                !y.pain &&
                (!core ||
                  (y.policyKey === rx.policyKey &&
                    (y.profile === "wave" || y.weight === rx.weight))),
            ),
          );
        const learning =
          (recentReturn || (developing && pressured)) &&
          evidence.recent &&
          evidence.count > 0 &&
          evidence.count < evidence.required;
        if (returning || learning)
          return {
            candidate,
            id: item.id,
            ...(developing ? { developing: true } : {}),
            reason:
              (returning
                ? "Follow up recent reduced return practice"
                : "Build on recent clean supporting practice") +
              (developing ? " in this developing program" : ""),
          };
      }
      return null;
    }
    const direct = followUp(physical);
    if (direct || !core) return direct;
    return followUp(
      physical.filter(
        (x) =>
          (x.block || "abc") !== core && s.programComposition.blocks.includes(x.block || "abc"),
      ),
      true,
    );
  }
  function retentionInterval(s, history) {
    const days = [
      ...new Set(
        history
          .filter((x) => (x.items || []).some((y) => y.actualSets > 0))
          .map((x) => calendarDay(x.date)),
      ),
    ].slice(-8);
    return days.length >= 3
      ? Math.max(1, Math.ceil((days.at(-1) - days[0]) / (days.length - 1)))
      : Math.ceil(7 / Math.min(s.trainingPreferences?.daysPerWeek || 3, weeklyTrainingLimit(s)));
  }
  function retentionCandidate(s, candidates, history, opts) {
    if (opts.projection || s.programComposition?.continuity === false) return null;
    const interval = retentionInterval(s, history);
    const physical = history.filter((x) => (x.items || []).some((y) => y.actualSets > 0));
    const absence = s.trainingDefaults?.reentryDays ?? 14,
      latest = physical.at(-1),
      block = latest?.block || "abc";
    let run = 0;
    for (let i = physical.length - 1; i >= 0 && (physical[i].block || "abc") === block; i--) run++;
    const core = s.programComposition?.coreBlock;
    const developing = core
      ? physical.filter(
          (x) =>
            (x.block || "abc") !== core && s.programComposition.blocks.includes(x.block || "abc"),
        )
      : [];
    let retained = 0;
    for (let i = developing.length - 1; i >= 0; i--) {
      const x = developing[i];
      if (x.plan?.composition?.cadence?.retention?.block !== (x.block || "abc")) break;
      retained++;
    }
    const due = [];
    for (const candidate of candidates) {
      // Core interleaving must not reset the bound on maintenance-only priorities.
      if (
        core &&
        candidate.block !== core &&
        retained >= 2 &&
        candidates.some(
          (x) => x.block !== core && x.block !== candidate.block && x.last < 0 && x.p.items.length,
        )
      )
        continue;
      if (
        run >= 3 &&
        candidate.block === block &&
        candidates.some((x) => x.block !== block && x.p.items.length)
      )
        continue;
      for (const rx of candidate.p.items) {
        if (!["volume", "light", "density", "milestone"].includes(rx.mode)) continue;
        const gap = movementGap(s, rx.id, opts.now, opts.evidenceThrough);
        if (gap > 0 && gap <= absence && gap + interval > absence)
          due.push({ candidate, id: rx.id, gap });
      }
    }
    return due.sort((a, b) => b.gap - a.gap || a.candidate.last - b.candidate.last)[0] || null;
  }
  // Reserve opportunities for an explicitly selected core; the fraction is an app
  // capacity rule, not a source-authored frequency or a transfer of training credit.
  function coreAllocation(s, candidates, history, opts) {
    const coreBlock = s.programComposition?.coreBlock;
    if (!coreBlock) return null;
    const core = candidates.find((x) => x.block === coreBlock),
      day = calendarDay(opts.now);
    const physical = history.filter(
      (x) => day - calendarDay(x.date) < 56 && (x.items || []).some((y) => y.actualSets > 0),
    );
    const dates = [...new Set(physical.map((x) => calendarDay(x.date)))].sort((a, b) => a - b);
    const capacity = Math.min(s.trainingPreferences?.daysPerWeek || 3, weeklyTrainingLimit(s));
    const observed =
      dates.length >= 4 ? (7 * (dates.length - 1)) / (dates.at(-1) - dates[0]) : capacity;
    const pace = Math.min(capacity, observed),
      returnDays = s.trainingDefaults?.reentryDays ?? 14,
      formalProgramDays = BLOCKS[coreBlock].days.length,
      programDays = coreCoverageDays(s, coreBlock, opts);
    // Deferred work may need more core opportunities than the formal day count.
    // Measure actual recurrence in core visits, never fabricate component credit.
    const coreHistory = physical.filter((x) => physicalBlock(x) === coreBlock),
      lastSeen = new Map(),
      returns = new Map();
    // Old optional C-day variants are history, not current capacity demand.
    // Enumerate the existing six-turn selectors, including equipment fallbacks;
    // preserve the selected fundamentals and their currently needed prerequisites.
    const currentIds = coreBlock === "abc" ? coreScopeIds(s, coreBlock, opts) : null;
    const corePatterns = new Set(
      currentIds
        ? [
            ...currentIds,
            ...supportingMoves(s, currentIds, opts),
            ...(core?.p.day.ids || []),
            ...(core?.p.support || []),
          ]
        : [
            ...BLOCKS[coreBlock].days.flatMap((x) => x.ids),
            ...(core?.p.day.ids || []),
            ...(core?.p.support || []),
            ...coreHistory.flatMap((x) => [
              ...(x.plan?.day?.ids || []),
              ...(x.plan?.support || []),
            ]),
          ],
    );
    const historicalDays = currentIds
      ? new Set([
          ...BLOCKS[coreBlock].days.flatMap((d) => d.ids),
          ...coreHistory.flatMap((x) => x.plan?.day?.ids || []),
        ])
      : new Set();
    const retiredIds = new Set(
      currentIds
        ? [...historicalDays].filter((id) => !currentIds.includes(id) || !movementEnabled(s, id))
        : [],
    );
    const currentCoreHistory = retiredIds.size
      ? coreHistory.filter((x) =>
          (x.items || []).some((y) => y.actualSets > 0 && !retiredIds.has(y.id)),
        )
      : coreHistory;
    // Capacity uses distinct training days. Every actual completed exposure
    // remains available to progression; only scheduling facts are grouped here.
    const coreByDay = new Map();
    for (const session of currentCoreHistory) {
      const date = calendarDay(session.date);
      if (!coreByDay.has(date)) coreByDay.set(date, new Set());
      for (const item of session.items || [])
        if (
          corePatterns.has(item.id) &&
          movementEnabled(s, item.id) &&
          item.actualSets > 0 &&
          item.performed
        )
          coreByDay.get(date).add(item.id);
    }
    const coreDays = [...coreByDay.entries()].sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < coreDays.length; i++)
      for (const id of coreDays[i][1]) {
        if (lastSeen.has(id)) returns.set(id, i - lastSeen.get(id));
        lastSeen.set(id, i);
      }
    const requiredCoreVisits = Math.max(programDays, ...returns.values());
    const share = Math.min(1, (7 * requiredCoreVisits) / (pace * returnDays));
    // Reservation credit/debt belongs to the current period of core attendance.
    // A core absence resets scheduling credit, never earned movement progression.
    const coreDates = [
      ...new Set(
        history
          .filter(
            (x) =>
              physicalBlock(x) === coreBlock && primaryRecords(x).some((y) => y.actualSets > 0),
          )
          .map((x) => calendarDay(x.date)),
      ),
    ].sort((a, b) => a - b);
    let reservationStart = coreDates[0] ?? day - returnDays + 1;
    for (let i = 1; i < coreDates.length; i++)
      if (coreDates[i] - coreDates[i - 1] > returnDays) reservationStart = coreDates[i];
    if (!coreDates.length || day - coreDates.at(-1) > returnDays)
      reservationStart = day - returnDays + 1;
    // Attendance in a retired A/B/C day cannot bank weeks of credit for the
    // current curriculum. Movement histories and earned progress remain intact.
    for (const session of coreHistory)
      if ((session.items || []).some((x) => x.actualSets > 0 && retiredIds.has(x.id)))
        reservationStart = Math.max(reservationStart, calendarDay(session.date) + 1);
    const actualByDay = new Map();
    for (const session of physical) {
      const date = calendarDay(session.date),
        block = physicalBlock(session);
      if (date < reservationStart || !s.programComposition.blocks.includes(block)) continue;
      actualByDay.set(
        date,
        actualByDay.get(date) === coreBlock || block === coreBlock ? coreBlock : block,
      );
    }
    const actual = [...actualByDay.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const visits = [...actual, ...(opts.projectedBlocks || [])],
      coreVisits = visits.filter((x) => x === coreBlock).length;
    let run = 0;
    for (let i = visits.length - 1; i >= 0 && visits[i] === coreBlock; i--) run++;
    const other = candidates.find((x) => x.block !== coreBlock && x.p.items.length);
    const owed =
      core?.p.items.length > 0 &&
      (share === 1 || run < 3 || !other) &&
      coreVisits + 1e-8 < Math.ceil((visits.length + 1) * share - 1e-8);
    return {
      candidate: owed ? core : null,
      other,
      details: {
        coreBlock,
        programDays,
        ...(programDays !== formalProgramDays ? { formalProgramDays } : {}),
        requiredCoreVisits,
        reservationResetDays: returnDays,
        reservationStart: new Date(reservationStart * 86400000).toISOString().slice(0, 10),
        actualOpportunities: actual.length,
        actualCoreVisits: actual.filter((x) => x === coreBlock).length,
        reserved: owed,
        effectiveDaysPerWeek: pace,
        targetShare: share,
        ready: !!core?.p.items.length,
        capacityLimited: share === 1,
        reason:
          (owed
            ? (coreDates.length && day - coreDates.at(-1) > returnDays
                ? "Resume the selected core after its training gap before adding developing work."
                : "Reserve this opportunity for the selected core before adding more rotation gaps.") +
              (share === 1
                ? " At the current pace and observed core coverage, this core uses the full return-window capacity. Other programs remain selected; review available time and program scope."
                : "")
            : !core?.p.items.length
              ? "The selected core is currently blocked; its gates remain in force."
              : "Core capacity is reserved; an eligible developing program can use this opportunity.") +
          (programDays < formalProgramDays
            ? " Current foundation days repeat the same confirmed movements. They remain in training while other eligible practice can use the remaining room."
            : ""),
      },
    };
  }
  function protectedMinutes(items) {
    let used = 0,
      previous = null;
    for (const rx of items) {
      const finalRest = !rx.roundSeconds && !rx.continuous ? (rx.rest || 0) / 60 : 0;
      const transition = previous
        ? (previous.betweenExercises ||
            (!previous.roundSeconds && !previous.continuous ? previous.rest : 0) ||
            0) / 60
        : 0;
      used += minutesFor(rx) - finalRest + transition;
      previous = rx;
    }
    return used;
  }
  function curatedPlan(plan, allowed) {
    const omitted = plan.items.filter(
      (x) => (plan.optionalCandidates || []).includes(x.id) && !allowed.has(x.id),
    );
    if (!omitted.length) return plan;
    const items = plan.items.filter((x) => !omitted.includes(x)),
      estimated = Math.ceil(Math.max(0, protectedMinutes(items)) - 1e-8);
    return {
      ...plan,
      items,
      estimated,
      total: estimated + plan.budget.warmup + plan.budget.cooldown,
      optionalStandby: [
        ...(plan.optionalStandby || []),
        ...omitted.map((x) => ({
          id: x.id,
          reason: "This saved program waits while the current developing cycle is completed.",
        })),
      ],
    };
  }
  function fitsMaintenance(plan, rx, s) {
    if (!rx || rx.sets < 1 || plan.items.some((x) => x.id === rx.id) || plan.items.length >= 4)
      return false;
    if (
      (MOVES[rx.id].clubPair &&
        plan.items.some((x) => MOVES[x.id].clubPair || MOVES[x.id].complex)) ||
      (MOVES[rx.id].complex && plan.items.some((x) => MOVES[x.id].clubPair))
    )
      return false;
    const hard = (x) => x.track === "heavy" || x.profile === "grind" || x.mode === "density";
    if (hard(rx) && plan.items.filter(hard).length >= (s.trainingDefaults?.maxHardMovements ?? 3))
      return false;
    return protectedMinutes([...plan.items, rx]) <= plan.budget.main + 1e-8;
  }
  function coversMaintenance(plan, option, s) {
    return plan.items.some((x) => x.id === option.id) || fitsMaintenance(plan, option.rx, s);
  }
  // A clean earned maintenance receipt blocks load review, but does not itself
  // make another full exposure urgent. Physical recurrence still controls its turn.
  function maintenanceReviewCanWait(s, rx, opts) {
    const st = stateFor(s, rx.id, opts),
      last = recordsAfterLoadReset(s, rx.id, opts).history.at(-1);
    return (
      st.phase === "ready" &&
      !st.fail &&
      !st.hold &&
      !st.reviewRecovery &&
      !st.reentryPending &&
      !st.alternateVolume &&
      last?.earnedMaintenance === true &&
      last.prescription?.earnedMaintenance === true &&
      last.policyKey === st.policy.key &&
      (last.track || "base") === st.track &&
      Number(last.weight) === st.weight &&
      deliveredLight(last)
    );
  }
  function maintenanceOptions(s, rows, opts) {
    const output = [],
      seen = new Set();
    for (const row of rows)
      for (const id of row.earnedIds) {
        if (seen.has(id)) continue;
        seen.add(id);
        const input = {
          ...s,
          programBlock: row.block,
          deferredByBlock: { ...s.deferredByBlock, [row.block]: [id] },
        };
        const rx = blockPlan(input, {
          ...opts,
          omitUnstartedLoads: true,
          earnedMaintenance: true,
        }).items.find((x) => x.id === id);
        if (rx)
          output.push({
            block: row.block,
            id,
            rx,
            gap: movementGap(s, id, opts.now, opts.evidenceThrough),
            refresh:
              rx.mode === "milestone" &&
              !["wave", "rowWave"].includes(rx.profile) &&
              !advancementReview(s, id, opts).eligible,
            reviewCanWait: maintenanceReviewCanWait(s, rx, opts),
          });
      }
    return output.sort(
      (a, b) =>
        Number(b.refresh) - Number(a.refresh) ||
        b.gap - a.gap ||
        a.block.localeCompare(b.block) ||
        a.id.localeCompare(b.id),
    );
  }
  function appendMaintenance(s, plan, curriculum, opts) {
    if (!curriculum?.managed || !plan.items.length) return plan;
    const days = s.trainingDefaults?.reentryDays ?? 14,
      interval = Math.ceil(
        7 / Math.min(s.trainingPreferences?.daysPerWeek || 3, weeklyTrainingLimit(s)),
      );
    const primaryIds = plan.items.map((x) => x.id),
      parts = [];
    for (const option of curriculum.options) {
      if (parts.length >= 2) break;
      if (option.block === plan.block) continue;
      if (
        (!option.refresh && option.gap + interval <= days) ||
        !fitsMaintenance(plan, option.rx, s)
      )
        continue;
      parts.push({ block: option.block, id: option.id });
      const items = [...plan.items, option.rx],
        estimated = Math.ceil(protectedMinutes(items) - 1e-8);
      plan = {
        ...plan,
        items,
        estimated,
        total: estimated + plan.budget.warmup + plan.budget.cooldown,
      };
    }
    if (parts.length) {
      curriculum.details.primaryIds = primaryIds;
      curriculum.details.maintenance = parts;
    }
    return plan;
  }
  // Capacity curation is an app scheduling policy. It never modifies a movement's
  // prescription or treats forecast work as physical evidence.
  // Necessary time feasibility, not a promise of sustainable recurrence. Preserve
  // each method's complete stages and intervals; never shorten its endpoint to fit.
  function cycleRequiredMinutes(s, id) {
    const policy = policyFor(id, s),
      heavy =
        policy.profile === "wave"
          ? policy.stages.map((x) => ({
              sets: waveHeavySets(
                x.sets * x.reps * policy.config.lightWeight,
                policy.heavyReps,
                policy.config.heavyWeight,
              ),
              reps: policy.heavyReps,
              rest: policy.volume.rest,
            }))
          : [];
    const stages = [
      ...policy.stages,
      ...heavy,
      ...(policy.higherStages || []),
      ...(policy.density || []).map((x) => ({ ...x, rest: 0 })),
    ];
    return Math.max(
      ...stages.map((stage) =>
        protectedMinutes([
          {
            id,
            ...stage,
            rest: stage.rest ?? policy.volume.rest,
            roundSeconds: policy.roundSeconds,
            continuous: policy.continuous,
            secondsPerSet: targetSeconds(id, stage.reps, policy),
          },
        ]),
      ),
    );
  }
  function cycleTimeBarriers(s, ids, opts) {
    const budget = timeBudget(opts.minutes ?? s.defaultMinutes ?? 45);
    return ids.flatMap((id) => {
      const required = cycleRequiredMinutes(s, id);
      return required > budget.main + 1e-8
        ? [
            {
              id,
              requiredMainMinutes: Math.ceil(required - 1e-8),
              minimumTotalMinutes: Math.ceil(required + budget.warmup + budget.cooldown - 1e-8),
            },
          ]
        : [];
    });
  }
  function curriculumPlan(s, candidates, history, allocation, opts) {
    const core = s.programComposition?.coreBlock;
    if (!core || s.programComposition.continuity === false) return null;
    const cache = new Map(),
      state = (id) => {
        if (!cache.has(id)) cache.set(id, stateFor(s, id, opts));
        return cache.get(id);
      };
    const physical = history.filter((x) => (x.items || []).some((y) => y.actualSets > 0));
    const rows = candidates.map((candidate) => {
      const ids = (
        candidate.block === core
          ? coreScopeIds(s, core, opts)
          : [...new Set(BLOCKS[candidate.block].days.flatMap((x) => x.ids))]
      ).filter((id) => movementEnabled(s, id));
      const known = ids.filter((id) =>
        (MOVES[id].requires || []).every((key) => s.skills?.[key] === true),
      );
      const support = (candidate.p.support || []).filter((id) =>
        candidate.p.items.some((x) => x.id === id && x.sets > 0),
      );
      const rebuilding = (id) =>
        !!state(id).alternateVolume ||
        candidate.p.items.some((rx) => rx.id === id && rx.alternateVolume);
      const scope = [...new Set([...known, ...support])],
        developing = scope.filter((id) => state(id).phase !== "ready" || rebuilding(id));
      const ready = candidate.p.items.some((x) => x.sets > 0);
      const role =
        candidate.block === core
          ? "core"
          : developing.length
            ? "developing"
            : known.length
              ? "maintenance"
              : "awaiting";
      const cycleBarriers = role === "developing" ? cycleTimeBarriers(s, developing, opts) : [];
      const begun =
        physical.some(
          (x) =>
            (x.block || "abc") === candidate.block &&
            primaryRecords(x).some((y) => y.actualSets > 0),
        ) ||
        developing.some((id) =>
          records(s, id, opts).some(
            (x) => x.actualSets > 0 && (x.policyKey || "legacy-v1") === state(id).policy.key,
          ),
        );
      return {
        candidate,
        ready,
        block: candidate.block,
        role,
        programDays: BLOCKS[candidate.block].days.length,
        earnedIds: known.filter((id) => state(id).phase === "ready" && !rebuilding(id)),
        developingIds: developing,
        awaitingIds: ids.filter((id) => !known.includes(id)),
        cycleBarriers,
        timeAdmissionBlocked: !begun && cycleBarriers.length > 0,
      };
    });
    const other = rows.filter(
      (x) => x.block !== core && x.candidate.p.items.some((y) => y.sets > 0),
    );
    const maintenance = other.filter((x) => x.role === "maintenance"),
      developing = other.filter((x) => x.role === "developing");
    const days = s.trainingDefaults?.reentryDays ?? 14,
      pace = allocation.details.effectiveDaysPerWeek;
    const available = Math.max(0, (pace * days) / 7 - allocation.details.requiredCoreVisits);
    const demand = other
      .filter((x) => ["developing", "maintenance"].includes(x.role))
      .reduce((n, x) => n + x.programDays, 0);
    const options = maintenanceOptions(s, maintenance, opts);
    const establishedIds = new Set(maintenance.flatMap((x) => x.earnedIds));
    const corePlans = candidates.filter((x) => x.block === core).map((x) => x.p);
    const maintenanceCost = (bases) =>
      maintenance
        .filter((x) => {
          const targets = options.filter((y) => y.block === x.block);
          return (
            !targets.length || targets.some((y) => !bases.some((p) => coversMaintenance(p, y, s)))
          );
        })
        .reduce((n, x) => n + x.programDays, 0);
    const balancedBases = [
      ...developing.map((x) => x.candidate.p),
      ...corePlans.map((p) => curatedPlan(p, establishedIds)),
    ];
    const initialMaintenanceVisits = maintenanceCost(balancedBases),
      initialLearningVisits = Math.max(0, available - initialMaintenanceVisits);
    const recorded = physical.findLast((x) => x.plan?.composition?.curriculum)?.plan.composition
      .curriculum;
    const hinted = rows.find(
      (x) =>
        x.role === "developing" && x.block === (recorded?.activeBlock || recorded?.pausedBlock),
    );
    const managed =
      developing.some((x) => x.timeAdmissionBlocked) ||
      demand > available + 1e-8 ||
      (!!(recorded?.activeBlock || recorded?.pausedBlock) &&
        recorded?.mode !== "balanced" &&
        developing.length > 0);
    const details = {
      mode: managed ? "focused" : "balanced",
      sourceIds: [85, 123, 404, 548, 606],
      coreBlock: core,
      activeBlock: null,
      pausedBlock: null,
      capacity: {
        returnDays: days,
        effectiveDaysPerWeek: pace,
        availableVisits: available,
        maintenanceVisits: initialMaintenanceVisits,
        learningVisits: initialLearningVisits,
        demandVisits: demand,
      },
      blocks: [],
      provenance:
        "Strength Lab capacity adaptation; source methods, actual qualification and technical reviews remain independent.",
    };
    if (!managed) {
      details.blocks = rows.map((x) => ({
        block: x.block,
        role: x.role,
        ready: x.ready,
        earnedIds: x.earnedIds,
        developingIds: x.developingIds,
        awaitingIds: x.awaitingIds,
        ...(x.cycleBarriers.length ? { cycleTimeBarriers: x.cycleBarriers } : {}),
      }));
      return { managed: false, details, options };
    }
    // Only the admitted learner and the protected core can supply host space.
    // Use the same curated items that would actually be written into a workout.
    const allowedFor = (x) =>
      new Set([...(x ? BLOCKS[x.block].days.flatMap((d) => d.ids) : []), ...establishedIds]);
    const basesFor = (x) =>
      [...(x ? [x.candidate.p] : []), ...corePlans].map((p) => curatedPlan(p, allowedFor(x)));
    const fits = (x) =>
      x.ready &&
      !x.timeAdmissionBlocked &&
      x.programDays <= Math.max(0, available - maintenanceCost(basesFor(x))) + 1e-8;
    const begun = developing
      .filter((x) => x.candidate.last >= 0)
      .sort((a, b) => b.candidate.last - a.candidate.last);
    // Keep genuinely begun work in its lane when today's host space changes.
    // This does not admit an untouched lane or spend a reserved core opportunity.
    const continuing =
      hinted?.candidate.last >= 0 &&
      !hinted.timeAdmissionBlocked &&
      hinted.ready &&
      hinted.programDays <= available + 1e-8;
    const active =
      hinted && (continuing || fits(hinted)) ? hinted : begun.find(fits) || developing.find(fits);
    const bases = basesFor(active),
      maintenanceVisits = maintenanceCost(bases),
      learningVisits = Math.max(0, available - maintenanceVisits);
    details.capacity.maintenanceVisits = maintenanceVisits;
    details.capacity.learningVisits = learningVisits;
    details.activeBlock = active?.block || null;
    details.pausedBlock = !active ? hinted?.block || null : null;
    if (!active)
      details.mode = rows.some((x) => x.block !== core && x.role === "developing")
        ? "capacity"
        : "maintenance";
    details.blocks = rows.map((x) => ({
      block: x.block,
      role: x.role === "developing" ? (x === active ? "developing" : "queued") : x.role,
      ready: x.ready,
      earnedIds: x.earnedIds,
      developingIds: x.developingIds,
      awaitingIds: x.awaitingIds,
      ...(x.cycleBarriers.length ? { cycleTimeBarriers: x.cycleBarriers } : {}),
    }));
    const trainingDays = [...new Set(physical.map((x) => calendarDay(x.date)))].slice(-8);
    const interval =
      trainingDays.length >= 3
        ? Math.max(
            1,
            Math.ceil((trainingDays.at(-1) - trainingDays[0]) / (trainingDays.length - 1)),
          )
        : Math.ceil(7 / Math.min(s.trainingPreferences?.daysPerWeek || 3, weeklyTrainingLimit(s)));
    const developingVisits = physical.filter(
      (x) => (x.block || "abc") !== core && s.programComposition.blocks.includes(x.block || "abc"),
    );
    let maintained = 0;
    for (let i = developingVisits.length - 1; i >= 0; i--) {
      const x = developingVisits[i];
      if (x.plan?.composition?.curriculum?.selection !== "maintenance") break;
      maintained++;
    }
    // Admission can estimate future host space, but due maintenance needs a host
    // that can actually be selected now. A merely possible later core is not enough.
    const dueBases = (
      allocation.candidate ? [allocation.candidate.p] : active ? [active.candidate.p] : []
    ).map((p) => curatedPlan(p, allowedFor(active)));
    const dedicatedDue = options
      .filter(
        (x) =>
          ((x.refresh && !(active && x.reviewCanWait)) || x.gap + interval > days) &&
          !dueBases.some((p) => coversMaintenance(p, x, s)),
      )
      .map((x) => ({
        ...maintenance.find((y) => y.block === x.block),
        gap: x.gap,
        priorityId: x.id,
      }));
    const maintenanceChoice =
      dedicatedDue.length && (!active || maintained < 2) ? dedicatedDue[0] : null;
    const fallback =
      !active && options.length
        ? { ...maintenance.find((x) => x.block === options[0].block), priorityId: options[0].id }
        : null;
    const selectedMaintenance = maintenanceChoice || fallback;
    let maintenanceCandidate = selectedMaintenance?.candidate;
    if (selectedMaintenance) {
      const input = {
        ...s,
        programBlock: selectedMaintenance.block,
        deferredByBlock: {
          ...s.deferredByBlock,
          [selectedMaintenance.block]: [selectedMaintenance.priorityId],
        },
      };
      maintenanceCandidate = {
        ...maintenanceCandidate,
        p: blockPlan(input, { ...opts, omitUnstartedLoads: true, earnedMaintenance: true }),
      };
    }
    const candidate =
      maintenanceCandidate ||
      active?.candidate ||
      (allocation.details.ready
        ? candidates.find((x) => x.block === core && x.p.items.length)
        : null) ||
      other.find((x) => !x.timeAdmissionBlocked)?.candidate ||
      candidates.find((x) => x.block === core) ||
      null;
    details.reason = !allocation.details.ready
      ? "The selected core is currently blocked; this eligible alternative keeps its own targets and prerequisites."
      : selectedMaintenance
        ? "Maintain earned work in " +
          BLOCKS[selectedMaintenance.block].name +
          " before continuing the developing program."
        : active
          ? "Focus developing work on " +
            BLOCKS[active.block].name +
            " until its current eligible movement cycles are earned. Other selected programs wait for capacity." +
            (continuing && !fits(active)
              ? " The begun learner keeps its place; due maintenance still takes its own turn. This estimate does not provide room to start another program."
              : "")
          : "The protected core and earned maintenance use the estimated return-window capacity. Additional developing programs remain selected and queued; no catch-up work or progression credit is added.";
    const blockedCycles = developing.filter((x) => x.timeAdmissionBlocked);
    if (blockedCycles.length)
      details.reason +=
        " " +
        blockedCycles
          .map(
            (x) =>
              BLOCKS[x.block].name +
              " remains selected and queued: its full cycle needs at least " +
              Math.max(...x.cycleBarriers.map((y) => y.minimumTotalMinutes)) +
              " minutes including preparation and cooldown. Existing progression is unchanged.",
          )
          .join(" ");
    return {
      managed: true,
      candidate,
      details,
      options,
      allowedIds: allowedFor(active),
      maintenanceBlock: maintenanceChoice?.block || null,
    };
  }
  function plan(s, opts = {}) {
    opts = { ...opts, now: opts.now ?? new Date() };
    opts.readiness ??= readinessFor(s, opts.now);
    if (s.trainingPreferences?.mobilityOnly === true) return mobilityOnlyPlan(s, opts);
    const c = s.programComposition;
    if (!c?.enabled) return blockPlan(s, opts);
    validateComposition(c);
    const day = calendarDay(opts.now),
      history = (s.sessions || [])
        .filter((x) => calendarDay(x.date) <= evidenceDay(opts))
        .sort((a, b) => calendarDay(a.date) - calendarDay(b.date));
    const hardRecent = history.some(
      (x) =>
        day - calendarDay(x.date) < (c.hardGapDays ?? 2) &&
        (x.items || []).some(
          (y) =>
            y.actualSets > 0 &&
            (y.track === "heavy" || y.profile === "grind" || y.mode === "density"),
        ),
    );
    const defaults = {
      ...s.trainingDefaults,
      minGapDays: Math.max(s.trainingDefaults?.minGapDays ?? 0, c.minGapDays ?? 1),
    };
    const candidates = c.blocks
      .map((block, order) => {
        // A maintenance addition cannot count as attendance for its untouched host.
        const last = history.findLastIndex(
          (x) => (x.block || "abc") === block && primaryRecords(x).some((y) => y.actualSets > 0),
        );
        const p = blockPlan(
          { ...s, programBlock: block, trainingDefaults: defaults },
          { ...opts, avoidHard: hardRecent, omitUnstartedLoads: true },
        );
        const projected = opts.projectedBlocks?.lastIndexOf(block) ?? -1;
        return { block, order, last: projected >= 0 ? history.length + projected : last, p };
      })
      .sort((a, b) => a.last - b.last || a.order - b.order);
    const latest = history.at(-1),
      unfinishedId =
        latest?.calendarVersion === 1 && latest.items.some((x) => x.actualSets > 0)
          ? latest.items.find((x) => !x.performed && !setupOnly(x))?.id
          : null;
    const unfinishedBlock = unfinishedId
      ? maintenanceParts(latest.plan).find((x) => x.id === unfinishedId)?.block ||
        latest.block ||
        "abc"
      : null;
    const unfinished = unfinishedBlock
      ? candidates.find((x) => x.block === unfinishedBlock && x.p.items.length)
      : null;
    let allocation = coreAllocation(s, candidates, history, opts);
    let curriculum = curriculumPlan(
      { ...s, trainingDefaults: defaults },
      candidates,
      history,
      allocation,
      { ...opts, avoidHard: hardRecent },
    );
    if (curriculum?.managed) {
      for (const candidate of candidates)
        candidate.p = blockPlan(
          { ...s, programBlock: candidate.block, trainingDefaults: defaults },
          { ...opts, avoidHard: hardRecent, omitUnstartedLoads: true, earnedMaintenance: true },
        );
      allocation = coreAllocation(s, candidates, history, opts);
      curriculum = curriculumPlan(
        { ...s, trainingDefaults: defaults },
        candidates,
        history,
        allocation,
        { ...opts, avoidHard: hardRecent },
      );
    }
    if (
      curriculum?.managed &&
      allocation?.candidate &&
      !curatedPlan(allocation.candidate.p, curriculum.allowedIds).items.length
    ) {
      allocation.candidate = null;
      allocation.details.ready = false;
      allocation.details.reserved = false;
      curriculum = curriculumPlan(
        { ...s, trainingDefaults: defaults },
        candidates,
        history,
        allocation,
        { ...opts, avoidHard: hardRecent },
      );
    }
    const oldRetention =
      unfinished || allocation?.candidate ? null : retentionCandidate(s, candidates, history, opts);
    const retention =
      oldRetention && (!curriculum?.managed || oldRetention.candidate.block === c.coreBlock)
        ? oldRetention
        : null;
    const continuity =
      unfinished || allocation?.candidate || retention || curriculum?.managed
        ? null
        : continuityCandidate(s, candidates, history, opts);
    const chosen =
      unfinished ||
      allocation?.candidate ||
      retention?.candidate ||
      (curriculum?.managed ? curriculum.candidate : null) ||
      continuity?.candidate ||
      allocation?.other ||
      candidates.find((x) => x.p.items.length) ||
      candidates[0];
    let primary = curriculum?.managed ? curatedPlan(chosen.p, curriculum.allowedIds) : chosen.p;
    // After admission is settled, use genuinely spare core capacity for a recent
    // clean return. Keep capacity forecasts and all already selected work intact.
    if (
      !unfinished &&
      chosen.block === c.coreBlock &&
      c.blocks.length > 1 &&
      c.continuity !== false &&
      !opts.projection
    ) {
      const follow = blockPlan(
        { ...s, programBlock: chosen.block, trainingDefaults: defaults },
        {
          ...opts,
          avoidHard: hardRecent,
          omitUnstartedLoads: true,
          earnedMaintenance: !!curriculum?.managed,
          coreReturnFollowUp: true,
        },
      );
      const fitted = curriculum?.managed ? curatedPlan(follow, curriculum.allowedIds) : follow;
      if (
        fitted.coreFollowUp &&
        primary.items.every((x) =>
          fitted.items.some(
            (y) =>
              y.id === x.id &&
              y.policyKey === x.policyKey &&
              y.weight === x.weight &&
              (x.id === fitted.coreFollowUp.id ||
                (y.sets === x.sets && y.reps === x.reps && y.mode === x.mode && y.rest === x.rest)),
          ),
        ) &&
        (!curriculum?.options ||
          curriculum.options.every(
            (option) =>
              !coversMaintenance(primary, option, s) || coversMaintenance(fitted, option, s),
          ))
      )
        primary = fitted;
    }
    const p = appendMaintenance(s, primary, curriculum, opts);
    if (curriculum)
      curriculum.details.selection = unfinished
        ? "unfinished"
        : chosen.block === c.coreBlock
          ? "core"
          : chosen.block === curriculum.details.activeBlock
            ? "developing"
            : curriculum.details.blocks.some(
                  (x) => x.block === chosen.block && x.role === "maintenance",
                )
              ? "maintenance"
              : "temporary";
    const recovery = p.items.some((x) =>
      ["recovery", "reentry", "rebuild", "deload"].includes(x.mode),
    );
    const skill =
      p.support.length > 0 ||
      [
        "getupPractice",
        "clubIntermediate",
        "groundPractice",
        "hingePractice",
        "hingePathway",
      ].includes(p.block);
    const intensity = p.items.some(
      (x) => x.track === "heavy" || x.profile === "grind" || x.mode === "density",
    );
    const emphasis = recovery
      ? "Recovery"
      : skill
        ? "Skill practice"
        : intensity
          ? "Intensity"
          : "Volume";
    const pending = pendingThrough(s, p.block, opts.evidenceThrough ?? opts.now);
    // Observed cadence is planning feedback, never a progression or medical rule.
    const trainingDays = [
      ...new Set(
        history
          .filter(
            (x) => day - calendarDay(x.date) < 56 && (x.items || []).some((y) => y.actualSets > 0),
          )
          .map((x) => calendarDay(x.date)),
      ),
    ].sort((a, b) => a - b);
    const rotation = rotationCapacity(s, candidates, trainingDays, opts, allocation),
      estimatedReturnDays =
        trainingDays.length >= 4 && rotation.readyBlocks
          ? Math.ceil(
              ((trainingDays.at(-1) - trainingDays[0]) / (trainingDays.length - 1)) *
                rotation.readyBlocks,
            )
          : null;
    const absenceDays = s.trainingDefaults?.reentryDays ?? 14;
    const activeIds = [
      ...new Set(
        candidates.flatMap((x) => [
          ...(x.block === c.coreBlock
            ? coreScopeIds(s, x.block, opts)
            : BLOCKS[x.block].days.flatMap((d) => d.ids)),
          ...x.p.items.map((rx) => rx.id),
        ]),
      ),
    ].filter((id) => movementEnabled(s, id));
    const movementRows = opts.projection
      ? []
      : movementCadence(s, activeIds, opts.now, absenceDays, opts.evidenceThrough);
    const repeated = movementRows.filter((x) => x.repeatedReentry),
      risk = movementRows.filter((x) => x.atRisk);
    const movementWarning = repeated.length
      ? "Repeated reduced returns: " +
        repeated
          .slice(0, 3)
          .map((x) => x.name)
          .join(", ") +
        (repeated.length > 3 ? " and " + (repeated.length - 3) + " more" : "") +
        ". Consider fewer active patterns; missed work has not earned progression credit."
      : risk.length
        ? "Some movements are recurring less often than the configured return window: " +
          risk
            .slice(0, 3)
            .map((x) => x.name)
            .join(", ") +
          ". Review the rotation rather than adding catch-up work."
        : null;
    const slowest = rotation.programs.reduce(
      (last, x) => (!last || x.estimatedReturnDays > last.estimatedReturnDays ? x : last),
      null,
    );
    // A conservative actionable cap for this specific rotation, not an automatic program change.
    // Use the observed training pace when it is slower than configured capacity.
    const observedDaysPerWeek =
      trainingDays.length >= 4
        ? (7 * (trainingDays.length - 1)) / (trainingDays.at(-1) - trainingDays[0])
        : rotation.effectiveDaysPerWeek;
    const planningDaysPerWeek = Math.min(rotation.effectiveDaysPerWeek, observedDaysPerWeek);
    const feasiblePrograms = slowest
      ? Math.max(
          0,
          Math.floor(
            (absenceDays * planningDaysPerWeek) /
              (7 * (slowest.coverageVisits || slowest.programDays)),
          ),
        )
      : 0;
    // Preview a single-block reduction without changing the saved program or
    // overriding the athlete's selected curriculum. This is only a capacity estimate.
    const coreBlock = s.programComposition?.coreBlock;
    const coreIsReady =
      typeof coreBlock === "string" && rotation.programs.some((x) => x.block === coreBlock);
    const removalOptions =
      rotation.programs.length > 1
        ? rotation.programs
            .map((removed) => {
              const remaining = rotation.programs.filter((x) => x.block !== removed.block);
              const longest = Math.max(
                ...remaining.map((x) =>
                  Math.ceil(
                    (7 * remaining.length * (x.coverageVisits || x.programDays)) /
                      planningDaysPerWeek,
                  ),
                ),
              );
              return {
                remove: removed.block,
                remainingLongestReturnDays: longest,
                withinReturnWindow: longest <= absenceDays,
                removesProtectedCore: coreIsReady && removed.block === coreBlock,
              };
            })
            .sort(
              (a, b) =>
                Number(a.removesProtectedCore) - Number(b.removesProtectedCore) ||
                a.remainingLongestReturnDays - b.remainingLongestReturnDays ||
                a.remove.localeCompare(b.remove),
            )
        : [];
    const rotationAdjustment =
      slowest && slowest.estimatedReturnDays > absenceDays
        ? {
            currentLongestReturnDays: rotation.longestReturnDays,
            returnWindowDays: absenceDays,
            removalOptions,
            preferredScenario: removalOptions[0] || null,
            fastestScenario:
              [...removalOptions].sort(
                (a, b) =>
                  a.remainingLongestReturnDays - b.remainingLongestReturnDays ||
                  a.remove.localeCompare(b.remove),
              )[0] || null,
          }
        : null;
    const rotationWarning =
      slowest && slowest.estimatedReturnDays > absenceDays
        ? "In a simple rotation across " +
          rotation.readyBlocks +
          " currently ready programs at " +
          rotation.effectiveDaysPerWeek +
          " days/week capacity" +
          (rotation.basis === "capacity-and-observed-pace" ? " and your recorded pace" : "") +
          ", " +
          BLOCKS[slowest.block].name +
          " has " +
          (slowest.coverageVisits || slowest.programDays) +
          (slowest.formalProgramDays || slowest.coverageVisits
            ? " coverage visit"
            : " program day") +
          ((slowest.coverageVisits || slowest.programDays) === 1 ? "" : "s") +
          " recurring about every " +
          slowest.estimatedReturnDays +
          " days. For movements not practiced elsewhere, that can exceed your " +
          absenceDays +
          "-day return window. " +
          " At this pace, approximately " +
          feasiblePrograms +
          " program" +
          (feasiblePrograms === 1 ? "" : "s") +
          " of this length fit the return window; reduce simultaneous programs or choose shorter blocks. This is planning guidance, not an automatic change. Movement overlap and priority scheduling can change this estimate."
        : null;
    const cadence = {
      rotation,
      rotationAdjustment,
      movements: movementRows.filter((x) => x.repeatedReentry || x.atRisk).slice(0, 3),
      movementSummary: {
        observed: movementRows.length,
        repeatedReentry: repeated.length,
        atRisk: risk.length,
      },
      retention: retention ? { id: retention.id, block: chosen.block } : null,
      continuity: continuity
        ? {
            id: continuity.id,
            block: chosen.block,
            ...(continuity.developing ? { developing: true } : {}),
          }
        : null,
      sampleDays: trainingDays.length,
      estimatedReturnDays,
      absenceDays,
      warning:
        movementWarning ||
        rotationWarning ||
        (estimatedReturnDays !== null && estimatedReturnDays > absenceDays
          ? "At your recent training frequency, revisiting every selected block may take longer than the absence window. Consider fewer active blocks; do not add catch-up work."
          : null),
    };
    const reason = !p.items.length
      ? "All selected blocks are currently blocked or do not fit. Review the reasons below."
      : (unfinished
          ? "Continue the last unfinished workout before later blocks."
          : allocation?.candidate
            ? allocation.details.reason
            : retention
              ? "Revisit " +
                MOVES[retention.id].name +
                " before its configured return window is exceeded, based on your recorded training frequency."
              : curriculum?.managed
                ? curriculum.details.reason
                : continuity
                  ? continuity.reason +
                    " for " +
                    MOVES[continuity.id].name +
                    ". Existing progression and recovery requirements still apply."
                  : allocation?.other === chosen
                    ? allocation.details.reason
                    : chosen.last < 0
                      ? "This selected block has not yet been practiced."
                      : "This is the least recently practiced selected block that is ready and fits today.") +
        (pending.length ? " Unfinished movements are considered first within this block." : "") +
        (p.support.length
          ? " Supporting foundation practice is included to regain eligibility."
          : "") +
        (p.coreFollowUp ? " " + MOVES[p.coreFollowUp.id].name + ": " + p.coreFollowUp.reason : "");
    const status = (x) =>
      x.p.items.length
        ? "Ready"
        : x.p.paused
          ? "Paused"
          : x.p.held.length
            ? "Pain review"
            : x.p.scheduled.length
              ? "Recovery schedule"
              : x.p.prerequisite.length
                ? "Prerequisites"
                : x.p.unavailable.length
                  ? "Equipment"
                  : "Needs more time";
    return {
      ...p,
      composition: {
        emphasis,
        reason,
        hardRecent,
        cadence,
        ...(curriculum ? { curriculum: curriculum.details } : {}),
        ...(allocation ? { coreAllocation: allocation.details } : {}),
        candidates: candidates.map((x) => ({ block: x.block, status: status(x) })),
        sourceIds: [548, 578, ...(p.items.some((x) => x.bodyweight) ? [85] : [])],
        provenance:
          "Block selection, spacing and priority are configurable Strength Lab defaults; source methods remain independent.",
      },
    };
  }
  function validateComposition(c) {
    if (c?.continuity !== undefined && typeof c.continuity !== "boolean")
      throw Error("Invalid continuity preference");
    if (c?.coreBlock !== undefined && (!Array.isArray(c.blocks) || !c.blocks.includes(c.coreBlock)))
      throw Error("Protected core must be a selected training block");
    if (
      !c ||
      typeof c !== "object" ||
      Array.isArray(c) ||
      typeof c.enabled !== "boolean" ||
      !Array.isArray(c.blocks) ||
      !c.blocks.length ||
      c.blocks.length > Object.keys(BLOCKS).length ||
      new Set(c.blocks).size !== c.blocks.length ||
      c.blocks.some((id) => !Object.hasOwn(BLOCKS, id))
    )
      throw Error("Select unique known training blocks");
    for (const key of ["minGapDays", "hardGapDays"])
      if (c[key] !== undefined && (!Number.isInteger(c[key]) || c[key] < 0 || c[key] > 7))
        throw Error("Composition spacing must be 0–7 days");
  }
  function deferredAfter(plan, records) {
    records = primaryRecords({ plan, items: records });
    const pending = new Set(plan.deferred || []);
    for (const record of records) {
      if (setupOnly(record)) {
        pending.delete(record.id);
        continue;
      }
      if (!(record.performed ?? record.completed)) pending.add(record.id);
      else pending.delete(record.id);
    }
    return [...pending];
  }
  function completeRecord(rx, actual, quality, pain) {
    const sets = (actual || []).filter((x) => x.done && !x.skipped),
      totalTime = rx.durationScope === "total";
    const valid = (x) =>
      validWorkingWeight(rx.id, x.weight) &&
      Number.isInteger(Number(x.reps)) &&
      Number(x.reps) > 0 &&
      (rx.side !== 2 ||
        (x.bothSides === true &&
          Number.isInteger(Number(x.leftReps)) &&
          Number(x.leftReps) > 0 &&
          Number.isInteger(Number(x.rightReps)) &&
          Number(x.rightReps) > 0));
    const reps = sets.length
      ? Math.min(
          ...sets.map((x) =>
            totalTime
              ? Number(x.reps) || 0
              : rx.side === 2
                ? Math.min(Number(x.leftReps ?? x.reps) || 0, Number(x.rightReps ?? x.reps) || 0)
                : Number(x.reps) || 0,
          ),
        )
      : 0;
    const weight = sets.length ? Number(sets[0].weight) : Number(rx.weight),
      sameLoad = sets.every((x) => Number(x.weight) === weight);
    const bilateral =
      rx.side !== 2 ||
      sets.every((x) => {
        if (x.bothSides !== true) return false;
        const left = Number(x.leftReps ?? (totalTime ? 0 : x.reps)),
          right = Number(x.rightReps ?? (totalTime ? 0 : x.reps));
        if (!Number.isInteger(left) || !Number.isInteger(right) || left <= 0 || right <= 0)
          return false;
        if (!totalTime) return left === right;
        if (rx.profile === "hipDropTimed") return Math.abs(left - right) <= 1;
        const weak = rx.weakSide === "right" ? right : left,
          strong = rx.weakSide === "right" ? left : right;
        return weak >= strong && weak - strong <= 1;
      });
    const sameStation =
      !rx.station ||
      sets.every(
        (x) =>
          x.stationHeightCm === rx.station.heightCm &&
          (rx.station.kind === "rowBar"
            ? x.legPosition === rx.station.legPosition
            : x.stepPattern === rx.station.stepPattern),
      );
    const exactIntensity =
      rx.sourceParameters === null ||
      rx.sourceParameters === undefined ||
      (sets.length === rx.sets &&
        (totalTime ||
          sets.every(
            (x) =>
              Number(x.reps) === rx.reps &&
              (rx.side !== 2 ||
                (Number(x.leftReps ?? x.reps) === rx.reps &&
                  Number(x.rightReps ?? x.reps) === rx.reps)),
          )));
    const cadence =
      (!rx.roundSeconds || sets.every((x) => x.timingValid === true)) &&
      sets.every(
        (x) =>
          (x.restSeconds === undefined || x.restSeconds === rx.rest) &&
          (x.roundSeconds === undefined || x.roundSeconds === (rx.roundSeconds || 0)),
      );
    const continuous =
      !(rx.continuous || rx.withinSetContinuous) || sets.every((x) => x.continuous === true);
    const performed =
      !rx.legacyTargetUnverified &&
      cadence &&
      continuous &&
      !["review", "prerequisite"].includes(rx.mode) &&
      sets.length > 0 &&
      sets.length >= rx.sets &&
      sets.every(valid) &&
      reps >= rx.reps &&
      sameLoad &&
      bilateral &&
      !["hard", "breakdown", "pain"].includes(quality) &&
      !pain;
    return {
      id: rx.id,
      name: rx.name,
      weight,
      ...(rx.earnedMaintenance ? { earnedMaintenance: true } : {}),
      ...(rx.station ? { setupChanged: sets.length > 0 && !sameStation } : {}),
      bodyweight: !!MOVES[rx.id]?.bodyweight,
      unit: rx.unit,
      actualSets: sets.length,
      actualReps: reps,
      targetSets: rx.sets,
      targetReps: rx.reps,
      rest: rx.rest,
      quality,
      pain: !!pain,
      mode: rx.mode,
      policyKey: rx.policyKey || "legacy-v1",
      profile: rx.profile || "legacy",
      track: rx.track || "base",
      roundSeconds: rx.roundSeconds || null,
      continuous: !!rx.continuous,
      durationScope: rx.durationScope || null,
      weakSide: rx.weakSide || null,
      sourceIds: rx.sourceIds || [],
      sourceParameters: rx.sourceParameters ?? null,
      exposureTarget: rx.exposureTarget ?? 2,
      performed,
      completed:
        performed &&
        quality === "clean" &&
        sameStation &&
        exactIntensity &&
        weight === Number(rx.weight) &&
        ![
          "baseline",
          "light",
          "recovery",
          "reentry",
          "time-fit",
          "review",
          "rebuild",
          "deload",
          "prerequisite",
        ].includes(rx.mode),
      sets: actual,
    };
  }
  function nextRest(plan, items, index) {
    const rx = plan.items[index];
    if (!items.some((item) => item.sets.some((set) => !set.done))) return null;
    if (rx.continuous) {
      if (items[index].sets.some((set) => !set.done)) return null;
      return rx.betweenExercises
        ? { seconds: rx.betweenExercises, label: "Rest between movements" }
        : null;
    }
    return { seconds: rx.rest, label: "Rest" };
  }
  function describeProgression(id, s = {}) {
    const p = policyFor(id, s),
      m = MOVES[id];
    if (p.profile === "hipDropTimed")
      return (
        p.parameterNotes +
        " Keep each bout at 30 seconds total, alternating sides; add sets only after clean full actual work."
      );
    if (id === "singleArmSwing")
      return (
        p.parameterNotes +
        " Practice " +
        p.volume.start +
        "–" +
        p.volume.end +
        " sets of " +
        p.volume.reps +
        " per side (" +
        p.volume.reps * 2 +
        " total swings per set), parking before changing sides, with " +
        p.volume.rest +
        " seconds rest."
      );
    if (p.profile === "pairedSwingReps")
      return (
        p.parameterNotes +
        " Current cycle: two sets at 6, 8, 10, 12, 14, 16, 18 and 20 reps per set. Endpoint maintenance or an explicitly selected owned load follows; load never increases automatically."
      );
    if (p.profile === "rowWave")
      return (
        p.parameterNotes +
        " Current baseline " +
        (p.config.cleanBaseline ?? 0) +
        " gives " +
        p.volume.reps +
        " lower-rep and " +
        (p.higherStages[0]?.reps || 0) +
        " higher-rep targets. Higher-rep total reps never exceed two-thirds of the paired lower-rep target; whole sets may fall below it."
      );
    if (p.profile === "swingSkill")
      return (
        p.parameterNotes +
        " Practice " +
        p.volume.start +
        "–" +
        p.volume.end +
        " sets of " +
        p.volume.reps +
        " per hand (" +
        p.volume.reps * 2 +
        " alternating swings per set), with " +
        p.volume.rest +
        " seconds rest."
      );
    if (p.profile === "deadliftPractice")
      return (
        p.parameterNotes +
        " Practice " +
        p.volume.start +
        "–" +
        p.volume.end +
        " sets of " +
        p.volume.reps +
        "; load changes require explicit review after a clean cycle."
      );
    if (["crawl", "doubleClub", "doubleHinge"].includes(p.profile))
      return (
        p.parameterNotes +
        " Current cycle (app defaults): " +
        p.volume.start +
        "–" +
        p.volume.end +
        " sets of " +
        p.volume.reps +
        (p.timed ? " seconds" : " reps") +
        ", " +
        p.volume.rest +
        " seconds rest."
      );
    if (p.profile === "bodyweightPractice")
      return (
        p.parameterNotes +
        " Practice " +
        p.volume.start +
        "–" +
        p.volume.end +
        " sets of " +
        p.volume.reps +
        (MOVES[id].side === 2 ? " per lead leg." : " reps.") +
        " Rest " +
        p.volume.rest +
        " seconds. Height stays fixed until deliberately reassessed."
      );
    if (p.profile === "ground")
      return (
        p.parameterNotes +
        " Practice " +
        p.volume.start +
        "–" +
        p.volume.end +
        " sets of " +
        p.volume.reps +
        (p.timed ? " seconds." : MOVES[id].side === 2 ? " per side." : " reps.")
      );
    if (p.profile === "pushup")
      return (
        "Reviewed #609 method: 10–30 one-minute rounds, with " +
        (p.config.fraction ?? 0.4) * 100 +
        "% of a conservative clean-rep baseline, rounded down by the app. Review a new baseline explicitly at the endpoint; no daily maximum tests."
      );
    if (p.profile === "hingePractice")
      return "Unloaded 2–3 sets of 10 from #704. Rest, pace estimates and promotion gates are app defaults; this is hinge preparation, not weighted deadlift progression.";
    if (p.profile === "getupDrill")
      return (
        "Practice " +
        m.name +
        " at 1 set of 3–" +
        m.practiceRepEnd +
        " per side. " +
        (m.practiceSourceNumbers
          ? "The light-load rep pathway is discussed in #372; sets/rest/gates are app defaults."
          : "Teaching is source-linked; rep/set/rest targets are app defaults.") +
        " Supporting practice gates do not certify the next technique."
      );
    if (p.profile === "clubIntermediate")
      return (
        "Intermediate single-arm practice: " +
        p.volume.start +
        "–" +
        p.volume.end +
        " sets of " +
        p.volume.reps +
        " per side, continuous within a movement. Exact targets and evidence gates are app defaults; reviewed teaching and the general method are source-linked."
      );
    if (p.profile === "getup")
      return (
        "Alternate familiar single get-ups from 3 to 10 total minutes under load, in " +
        (p.config.stepSeconds ?? 60) +
        "-second steps (#423/#658). Exposure gates are app defaults. Advanced multi-rep sets are not automatically assigned."
      );
    if (p.profile === "insideIntro")
      return "Source #596 introduction: four to ten continuous sets of five per hand, weaker side first, twice weekly. Start very light. Increase only after clean earned work and a comfortable explicit review; use the smallest permitted owned increment and restart at four sets (the source also allows five by comfort). Clean-exposure counts, pace estimates and rolling-week enforcement are app safeguards. This does not qualify the longer pathway.";
    if (p.profile === "singleClub")
      return "Build 4–20 sets of 5 per side without resting within a movement (#578); take a two-minute example break between movements (#581). Pendulums, pullovers and mills are later pathways, not automatically unlocked here.";
    return (
      p.label +
      ": " +
      p.volume.start +
      "–" +
      p.volume.end +
      " sets of " +
      p.volume.reps +
      (p.timed ? " seconds." : ".") +
      (p.exactParametersSource === null
        ? " These numeric targets are app defaults, not an independently verified source prescription."
        : " Source example #" +
          p.exactParametersSource +
          " informs the numeric targets; check its context before treating them as universal.") +
      " Promotion and recovery gates are app settings."
    );
  }
  function validWorkingWeight(id, value) {
    const weight = Number(value);
    return Number.isFinite(weight) && (MOVES[id]?.bodyweight ? weight === 0 : weight > 0);
  }
  function retestRowWave(s, baseline) {
    if (!s.equipment?.rowBar?.available || !validRowHeight(s.equipment.rowBar.heightCm))
      throw Error("Confirm a secured bar and height before reviewing the row baseline");
    if (!Number.isInteger(baseline) || baseline < 5 || baseline > 200)
      throw Error("Review a clean row baseline of 5–200; no maximum test is required");
    const current = s.programming?.bodyweightRow || {};
    return configureMovement(s, "bodyweightRow", {
      ...current,
      profile: "rowWave",
      cleanBaseline: baseline,
      baselineHeightCm: s.equipment.rowBar.heightCm,
      cycleRevision: (current.cycleRevision || 0) + 1,
    });
  }
  function retestPushup(s, baseline) {
    const current = s.programming?.pushup || {};
    return configureMovement(s, "pushup", {
      ...current,
      profile: "pushup",
      cleanBaseline: baseline,
      cycleRevision: (current.cycleRevision || 0) + 1,
    });
  }
  function validRowHeight(x) {
    return typeof x === "number" && Number.isFinite(x) && x >= 1 && x <= 250;
  }
  function validStepHeight(x) {
    return typeof x === "number" && Number.isFinite(x) && x >= 1 && x <= 100;
  }
  function validateAlternateVolume(rx) {
    const a = rx.alternateVolume;
    if (a === undefined) return;
    if (
      !a ||
      typeof a !== "object" ||
      Array.isArray(a) ||
      a.version !== 1 ||
      !Number.isInteger(a.minutes) ||
      a.minutes < 25 ||
      a.minutes > 120 ||
      rx.mode !== "rebuild" ||
      !["legacy", "bodyweightPractice"].includes(rx.profile) ||
      MOVES[rx.id]?.complex ||
      !Number.isInteger(a.sets) ||
      a.sets < 1 ||
      a.sets > 200 ||
      !Number.isInteger(a.endSets) ||
      a.endSets < a.sets ||
      a.endSets > 200 ||
      a.sets !== rx.sets ||
      !Number.isInteger(a.reps) ||
      a.reps < 1 ||
      a.reps !== rx.reps ||
      !Number.isFinite(a.rest) ||
      a.rest < 0 ||
      a.rest !== rx.rest ||
      !Number.isInteger(a.streak) ||
      a.streak < 0 ||
      a.streak > 5
    )
      throw Error("Invalid alternate volume prescription");
  }
  function validateStation(rx) {
    if (MOVES[rx.id]?.station === "stepPlatform") {
      const station = rx.station;
      let key;
      try {
        key = JSON.parse(rx.policyKey);
      } catch {
        throw Error("Invalid step-up setup identity");
      }
      if (
        !station ||
        station.kind !== "stepPlatform" ||
        !validStepHeight(station.heightCm) ||
        station.stepPattern !== MOVES[rx.id].stepPattern ||
        !Array.isArray(key) ||
        key[0] !== "step-practice-v1" ||
        key[1] !== rx.id ||
        key[8] !== station.heightCm
      )
        throw Error("Invalid step-up prescription setup or cycle identity");
    }
    if (
      MOVES[rx.id]?.station === "rowBar" &&
      (!rx.station ||
        rx.station.kind !== "rowBar" ||
        !validRowHeight(rx.station.heightCm) ||
        rx.station.legPosition !== "bent")
    )
      throw Error("Invalid row prescription setup");
    if (MOVES[rx.id]?.station === "rowBar") {
      let key;
      try {
        key = JSON.parse(rx.policyKey);
      } catch {
        throw Error("Invalid row setup identity");
      }
      if (
        !Array.isArray(key) ||
        key[0] !== "row-practice-v1" ||
        key[7] !== rx.station.heightCm ||
        key[8] !== rx.station.legPosition
      )
        throw Error("Row setup disagrees with its cycle identity");
    }
  }
  function validateStationActual(set, rx) {
    if (!set || typeof set !== "object" || Array.isArray(set)) throw Error("Invalid actual set");
    if (set.stationHeightCm !== undefined && !validRowHeight(set.stationHeightCm))
      throw Error("Invalid actual bar height");
    if (
      rx?.station?.kind === "stepPlatform" &&
      ((set.stationHeightCm !== undefined && !validStepHeight(set.stationHeightCm)) ||
        (set.done &&
          (!validStepHeight(set.stationHeightCm) ||
            !["alternating", "static"].includes(set.stepPattern))))
    )
      throw Error("Invalid actual step-platform setup");
    if (set.stepPattern !== undefined && !["alternating", "static"].includes(set.stepPattern))
      throw Error("Invalid actual stepping pattern");
    if (set.legPosition !== undefined && !["bent", "straight"].includes(set.legPosition))
      throw Error("Invalid actual row leg position");
  }
  function validateProgramming(s) {
    if (s.todayReadiness !== undefined) {
      const choice = s.todayReadiness;
      if (
        !choice ||
        typeof choice !== "object" ||
        Array.isArray(choice) ||
        typeof choice.date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(choice.date) ||
        !Number.isFinite(Date.parse(choice.date + "T12:00:00Z")) ||
        new Date(choice.date + "T12:00:00Z").toISOString().slice(0, 10) !== choice.date ||
        !["normal", "low", "great"].includes(choice.value)
      )
        throw Error("Invalid dated readiness preference");
    }
    if (s.intervalPreferences !== undefined) {
      const prefs = s.intervalPreferences;
      if (
        !prefs ||
        typeof prefs !== "object" ||
        Array.isArray(prefs) ||
        Object.keys(prefs).some((key) => !["prepare", "work", "rest", "sets"].includes(key))
      )
        throw Error("Invalid interval preferences");
      for (const key of ["prepare", "work", "rest", "sets"])
        if (
          !Number.isInteger(prefs[key]) ||
          prefs[key] < (key === "sets" ? 1 : 0) ||
          prefs[key] > (key === "sets" ? 100 : 3600)
        )
          throw Error("Invalid interval preference: " + key);
    }

    if (s.equipment?.stepPlatform !== undefined) {
      const step = s.equipment.stepPlatform;
      if (
        !step ||
        typeof step !== "object" ||
        Array.isArray(step) ||
        typeof step.available !== "boolean" ||
        (step.heightCm !== null && !validStepHeight(step.heightCm)) ||
        (step.available && !validStepHeight(step.heightCm))
      )
        throw Error("Invalid stable step-platform setup");
    }
    if (s.equipment?.rowBar !== undefined) {
      const row = s.equipment.rowBar;
      if (
        !row ||
        typeof row !== "object" ||
        Array.isArray(row) ||
        typeof row.available !== "boolean" ||
        (row.heightCm !== null && !validRowHeight(row.heightCm)) ||
        (row.available && !validRowHeight(row.heightCm))
      )
        throw Error("Invalid secured row-bar setup");
    }

    if (s.equipment !== undefined) {
      if (!s.equipment || typeof s.equipment !== "object" || Array.isArray(s.equipment))
        throw Error("Invalid equipment");
      for (const key of ["maxKbKg", "maxClubLb"])
        if (
          s.equipment[key] !== undefined &&
          (!Number.isFinite(s.equipment[key]) || s.equipment[key] < 1 || s.equipment[key] > 100)
        )
          throw Error("Invalid equipment ceiling: " + key);
      if (
        s.equipment.pairs !== undefined &&
        (!Array.isArray(s.equipment.pairs) ||
          s.equipment.pairs.some(
            (w) =>
              !Number.isFinite(w) ||
              w <= 0 ||
              (s.equipment.maxKbKg !== undefined && w > s.equipment.maxKbKg),
          ))
      )
        throw Error("Invalid matched kettlebell pairs");
    }

    if (s.trainingPreferences) {
      const p = s.trainingPreferences;
      if (p.clubRole !== undefined && !["training", "warmup"].includes(p.clubRole))
        throw Error("Invalid club role");
      if (p.coachGoal !== undefined && !["balanced", "conditioning"].includes(p.coachGoal))
        throw Error("Invalid coaching goal");
      if (
        p.clubWarmup !== undefined &&
        (!p.clubWarmup ||
          typeof p.clubWarmup !== "object" ||
          !Number.isFinite(p.clubWarmup.weight) ||
          p.clubWarmup.weight < 0 ||
          p.clubWarmup.weight > 100 ||
          typeof p.clubWarmup.confirmed !== "boolean")
      )
        throw Error("Invalid familiar warmup club");
    }
    if (s.trainingPreferences !== undefined) {
      const p = s.trainingPreferences;
      if (p && typeof p === "object") {
        for (const key of [
          "useKb",
          "useClub",
          "useBodyweight",
          "crawlSpace",
          "useDoubleKb",
          "useDoubleClub",
          "useTwoHandClub",
          "useComplexes",
          "conditioning",
          "skillSessions",
        ])
          if (p[key] !== undefined && typeof p[key] !== "boolean")
            throw Error("Invalid training preference: " + key);
        if (
          p.focus !== undefined &&
          !["balanced", "strength", "capacity", "skill"].includes(p.focus)
        )
          throw Error("Invalid training focus");
        if (p.variety !== undefined && !["consistent", "moderate", "high"].includes(p.variety))
          throw Error("Invalid variety");
        if (p.emphasis !== undefined) validateTrainingEmphasis(p.emphasis);
        if (p.mobilityOnly !== undefined && typeof p.mobilityOnly !== "boolean")
          throw Error("Invalid mobility-only setting");
        if (
          p.useKb === false &&
          p.useClub === false &&
          p.useDoubleKb !== true &&
          p.useDoubleClub !== true &&
          p.useBodyweight === false
        )
          throw Error("Select at least one equipment type");
      }
      if (
        !p ||
        typeof p !== "object" ||
        !Number.isInteger(p.daysPerWeek) ||
        p.daysPerWeek < 1 ||
        p.daysPerWeek > 7 ||
        (p.beginnerSpacing !== undefined && typeof p.beginnerSpacing !== "boolean") ||
        (p.activityTypes !== undefined &&
          (!Array.isArray(p.activityTypes) ||
            p.activityTypes.some(
              (x) =>
                ![
                  "mountain",
                  "gravel",
                  "road",
                  "indoor",
                  "hiking",
                  "swimming",
                  "skiing",
                  "kayaking",
                  "jogging",
                  "walking",
                  "trail",
                  "labor",
                  "other",
                ].includes(x),
            )))
      )
        throw Error("Invalid training setup");
    }
    for (const key of ["pauseUntil", "resumeDate", "pauseStarted"])
      if (
        s[key] !== undefined &&
        s[key] !== null &&
        (typeof s[key] !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(s[key]) ||
          !Number.isFinite(Date.parse(s[key] + "T12:00:00Z")) ||
          new Date(s[key] + "T12:00:00Z").toISOString().slice(0, 10) !== s[key])
      )
        throw Error("Invalid pause date");
    for (const dates of [s.calendarMoves, s.calendarRestDays])
      if (dates !== undefined) {
        if (!dates || typeof dates !== "object" || Array.isArray(dates))
          throw Error("Invalid calendar moves");
        for (const [key, value] of Object.entries(dates))
          if (
            key.length > 300 ||
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
            !Number.isFinite(Date.parse(value + "T12:00:00Z")) ||
            new Date(value + "T12:00:00Z").toISOString().slice(0, 10) !== value
          )
            throw Error("Invalid moved date");
      }
    if (s.activities !== undefined) {
      if (!Array.isArray(s.activities)) throw Error("Invalid activities");
      const ids = new Set();
      for (const a of s.activities) {
        validateActivity(a);
        if (ids.has(a.id)) throw Error("Duplicate activity");
        ids.add(a.id);
      }
    }

    const object = (x) => x && typeof x === "object" && !Array.isArray(x);
    for (const [id, weight] of Object.entries({ ...s.weights, ...s.nextWeights }))
      if (MOVES[id]?.bodyweight && weight !== 0)
        throw Error("Bodyweight profiles use zero external load");
    if (
      s.learnedMovements !== undefined &&
      (!object(s.learnedMovements) ||
        Object.entries(s.learnedMovements).some(
          ([id, value]) => !Object.hasOwn(MOVES, id) || typeof value !== "boolean",
        ))
    )
      throw Error("Invalid learning confirmation");
    if (s.timerMode !== undefined && !["manual", "automatic", "hybrid"].includes(s.timerMode))
      throw Error("Invalid workout timer preference");
    if (s.programComposition !== undefined) validateComposition(s.programComposition);
    if (s.programBlock !== undefined && !Object.hasOwn(BLOCKS, s.programBlock))
      throw Error("Invalid program block");
    if (s.programming !== undefined) {
      if (!object(s.programming)) throw Error("Invalid programming settings");
      for (const id of Object.keys(s.programming)) {
        if (!object(s.programming[id])) throw Error("Invalid movement settings");
        policyFor(id, s);
      }
    }
    if (
      s.skills !== undefined &&
      (!object(s.skills) || Object.values(s.skills).some((x) => typeof x !== "boolean"))
    )
      throw Error("Invalid prerequisite confirmations");
    if (s.cycleChoices !== undefined) {
      if (!object(s.cycleChoices)) throw Error("Invalid cycle choices");
      for (const [id, choice] of Object.entries(s.cycleChoices))
        if (
          !Object.hasOwn(MOVES, id) ||
          !object(choice) ||
          choice.type !== "density" ||
          typeof choice.at !== "string"
        )
          throw Error("Invalid cycle choice");
    }
    if (s.deferredByBlock !== undefined) {
      if (!object(s.deferredByBlock)) throw Error("Invalid pending blocks");
      for (const [block, ids] of Object.entries(s.deferredByBlock))
        if (
          !Object.hasOwn(BLOCKS, block) ||
          !Array.isArray(ids) ||
          ids.some((id) => !Object.hasOwn(MOVES, id))
        )
          throw Error("Invalid pending movements");
    }
    const ranges = {
      skillExposures: [1, 6],
      minGapDays: [0, 7],
      maxTrainingDays: [1, 7],
      maxHardMovements: [1, 12],
      reentryDays: [1, 180],
      deloadEvery: [0, 100],
    };
    if (s.trainingDefaults !== undefined) {
      if (!object(s.trainingDefaults)) throw Error("Invalid training defaults");
      for (const [key, value] of Object.entries(s.trainingDefaults)) {
        if (Object.hasOwn(ranges, key)) {
          const [lo, hi] = ranges[key];
          if (!Number.isInteger(value) || value < lo || value > hi) throw Error("Invalid " + key);
        } else if (["maxLoadJump", "recoveryFraction", "reentryFraction"].includes(key)) {
          if (!Number.isFinite(value) || value <= 0 || value > 1) throw Error("Invalid " + key);
        } else throw Error("Unknown training default");
      }
    }
    if (s.trainingPreferences?.warmupKb !== undefined) {
      const w = s.trainingPreferences.warmupKb;
      if (
        !object(w) ||
        !Number.isFinite(w.weight) ||
        w.weight < 0 ||
        !Array.isArray(w.movements) ||
        new Set(w.movements).size !== w.movements.length ||
        w.movements.some(
          (id) => !["aroundWorld", "halo", "standingPullover", "gobletSquat"].includes(id),
        ) ||
        (w.weight > 0 && !(s.equipment?.kb || []).includes(w.weight))
      )
        throw Error("Choose familiar warmup drills and an owned easy kettlebell weight");
    }
    if (
      s.trainingPreferences?.familiarFoundations !== undefined &&
      (!Array.isArray(s.trainingPreferences.familiarFoundations) ||
        new Set(s.trainingPreferences.familiarFoundations).size !==
          s.trainingPreferences.familiarFoundations.length ||
        s.trainingPreferences.familiarFoundations.some(
          (id) =>
            ![
              "swing",
              "clean",
              "press",
              "squat",
              "getup",
              "snatch",
              "circles",
              "cast",
              "clubInside",
              "clubOutside",
              "clubShield",
            ].includes(id),
        ))
    )
      throw Error("Invalid foundational familiarity");
    if (
      s.trainingPreferences?.conditioningShare !== undefined &&
      (!Number.isInteger(s.trainingPreferences.conditioningShare) ||
        s.trainingPreferences.conditioningShare < 0 ||
        s.trainingPreferences.conditioningShare > 100)
    )
      throw Error("Invalid conditioning share");
    if (s.trainingPreferences?.schedule !== undefined) trainingSchedule(s);
    if (
      s.equipment?.clubPairs !== undefined &&
      (!Array.isArray(s.equipment.clubPairs) ||
        s.equipment.clubPairs.some(
          (w) =>
            !Number.isFinite(w) ||
            w <= 0 ||
            !(s.equipment.club || []).includes(w) ||
            (s.equipment.maxClubLb !== undefined && w > s.equipment.maxClubLb),
        ))
    )
      throw Error("Matched club pairs must be owned per-club weights within the ceiling");
    if (
      s.equipment?.pairs !== undefined &&
      (!Array.isArray(s.equipment.pairs) ||
        s.equipment.pairs.some((w) => !Number.isFinite(w) || w <= 0 || !s.equipment.kb.includes(w)))
    )
      throw Error("Matched pairs must be owned kettlebell weights");
    return s;
  }
  // Decode existing canonical identities rather than comparing a written workout
  // with mutable current settings. Re-encoding through policyFor validates every
  // supported source method; unknown/noncanonical identities fail closed.
  function writtenPolicy(rx, s) {
    if (rx.policyKey === undefined) return policyFor(rx.id, s);
    const key = rx.policyKey,
      id = rx.id;
    if (key === "legacy-v1") {
      const policy = policyFor(id, {});
      if (policy.key !== key) throw Error("Invalid written legacy policy");
      return policy;
    }
    if (typeof key !== "string" || key.length > 4096)
      throw Error("Invalid written programming identity");
    let station;
    const decode = (text, depth = 0) => {
      if (depth > 6 || typeof text !== "string")
        throw Error("Invalid written programming identity");
      const k = JSON.parse(text);
      if (!Array.isArray(k)) throw Error("Invalid written programming identity");
      if (k[0] === "wave-cycle-v1") {
        if (k[1] !== id) throw Error("Wrong written movement");
        return { ...decode(k[3], depth + 1), cycleRevision: k[2] };
      }
      if (k[0] === "paired-swing-reps-v1") {
        if (k[1] !== id) throw Error("Wrong written movement");
        return {
          profile: "pairedSwingReps",
          exposures: k[2],
          stallStrategy: k[3],
          cycleRevision: k[4],
        };
      }
      if (k[0] === "row-practice-v1") {
        station = { rowBar: { available: true, heightCm: k[7] } };
        return {
          profile: k[1],
          repCount: k[2],
          startSets: k[3],
          endSets: k[4],
          exposures: k[5],
          stallStrategy: k[6],
          ...(k[1] === "rowWave"
            ? { cleanBaseline: k[9], cycleRevision: k[11], baselineHeightCm: k[12] }
            : {}),
        };
      }
      if (k[0] === "step-practice-v1") {
        if (k[1] !== id) throw Error("Wrong written movement");
        station = { stepPlatform: { available: true, heightCm: k[8] } };
        return {
          profile: k[2],
          repCount: k[3],
          startSets: k[4],
          endSets: k[5],
          exposures: k[6],
          stallStrategy: k[7],
        };
      }
      if (k[0] === "rules-20261105-1") {
        if (k[1] !== id) throw Error("Wrong written movement");
        const c = {
          profile: k[2],
          exposures: k[5],
          lightWeight: k[6],
          heavyWeight: k[7],
          stallStrategy: k[8],
        };
        if (["snatch", "singleClub", "pushup"].includes(c.profile)) c.step = k[4];
        if (c.profile === "getup") c.stepSeconds = k[4];
        if (c.profile === "grind") c.reps = k[3];
        if (c.profile === "club") c.seconds = k[3];
        if (
          [
            "clubIntermediate",
            "ground",
            "deadliftPractice",
            "doubleClub",
            "bodyweightPractice",
            "doubleHinge",
            "swingSkill",
          ].includes(c.profile)
        )
          c.repCount = k[3];
        return c;
      }
      const c = decode(k[0], depth + 1);
      if (k[1] && typeof k[1] === "object" && !Array.isArray(k[1])) {
        const x = k[1];
        if (x.start !== undefined) c.startSets = x.start;
        if (x.end !== undefined) c.endSets = x.end;
        if (x.rest !== undefined) c.restSeconds = x.rest;
        if (x.heavyReps !== undefined) c.heavyReps = x.heavyReps;
      } else if (c.profile === "pushup") {
        c.cleanBaseline = k[1];
        c.fraction = k[2];
        c.cycleRevision = k[3];
      } else if (["getup", "insideIntro"].includes(c.profile)) c.weakSide = k[1];
      else throw Error("Unsupported written programming identity");
      return c;
    };
    const config = decode(key),
      policy = policyFor(id, { programming: { [id]: config }, equipment: station || {} });
    if (policy.key !== key) throw Error("Noncanonical written programming identity");
    return policy;
  }
  function supportingCadence(rx, policy) {
    const t = rx.cycleTarget;
    if (
      rx.mode !== "time-fit" ||
      !(rx.conditioningDose === true || rx.supportingDose === true) ||
      !t ||
      typeof t !== "object" ||
      !Number.isInteger(t.sets) ||
      t.sets < rx.sets ||
      t.sets > 200 ||
      t.reps !== rx.reps ||
      !Number.isFinite(t.rest) ||
      t.rest < 0 ||
      (t.roundSeconds || null) !== policy.roundSeconds
    )
      return false;
    return (
      ((rx.roundSeconds || null) === policy.roundSeconds && rx.rest === t.rest) ||
      (rx.conditioningDose === true && rx.id === "swing" && rx.roundSeconds === 60 && rx.rest === 0)
    );
  }
  function validateDraft(d, s) {
    if (d === undefined || d === null) return null;
    const object = (x) => x && typeof x === "object" && !Array.isArray(x),
      number = (x) => typeof x === "number" && Number.isFinite(x) && x >= 0;
    if (d.notebookVersion !== undefined && d.notebookVersion !== 1)
      throw Error("Unsupported notebook draft");
    if (
      !object(d) ||
      !["warmup", "work", "cooldown"].includes(d.stage) ||
      typeof d.date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(d.date) ||
      typeof d.started !== "string" ||
      !Number.isFinite(Date.parse(d.started)) ||
      !object(d.plan) ||
      !object(d.plan.day) ||
      typeof d.plan.day.name !== "string" ||
      !object(d.plan.budget) ||
      !number(d.plan.cap) ||
      !Array.isArray(d.plan.items) ||
      !d.plan.items.length ||
      !Array.isArray(d.items) ||
      d.items.length !== d.plan.items.length
    )
      throw Error("Invalid workout draft");
    validateCurriculumParts(d.plan);
    validateCoreFollowUp(d.plan);
    timeBudget(d.plan.budget.total);
    for (const key of ["warmup", "cooldown", "main"])
      if (!number(d.plan.budget[key])) throw Error("Invalid draft budget");
    if (d.id !== undefined && typeof d.id !== "string") throw Error("Invalid draft identity");
    if (d.id && (s.sessions || []).some((session) => session.draftId === d.id))
      throw Error("This draft is already saved as a workout");
    if (d.finishChoice !== undefined && !["all", "modified", "partial"].includes(d.finishChoice))
      throw Error("Invalid finish choice");
    if (d.originalPlan !== undefined) validatePlanMetadata(d.originalPlan);
    if (d.adjustments !== undefined) validateAdjustments(d.adjustments);
    if (d.notes !== undefined && typeof d.notes !== "string") throw Error("Invalid draft notes");
    if (d.plan.block !== undefined && !Object.hasOwn(BLOCKS, d.plan.block))
      throw Error("Invalid draft block");
    for (let i = 0; i < d.items.length; i++) {
      const rx = d.plan.items[i],
        item = d.items[i],
        m = MOVES[rx?.id];
      if (
        !object(rx) ||
        !Object.hasOwn(MOVES, rx.id) ||
        rx.name !== m.name ||
        rx.unit !== m.unit ||
        rx.side !== m.side ||
        !Number.isInteger(rx.sets) ||
        rx.sets < 1 ||
        rx.sets > 200 ||
        !Number.isInteger(rx.reps) ||
        rx.reps < 1 ||
        !number(rx.weight) ||
        !number(rx.rest) ||
        !object(item) ||
        item.id !== rx.id ||
        !["clean", "minor", "hard", "breakdown", "pain"].includes(item.quality) ||
        typeof item.pain !== "boolean" ||
        !Array.isArray(item.sets) ||
        (d.notebookVersion === 1 ? item.sets.length > 200 : item.sets.length !== rx.sets)
      )
        throw Error("Invalid draft prescription");
      validateAlternateVolume(rx);
      validateStation(rx);
      if (m.defaultProfile === "doubleHinge" && !validWorkingWeight(rx.id, rx.weight))
        throw Error("Invalid written paired hinge load");
      if (m.bodyweight && rx.weight !== 0) throw Error("Invalid bodyweight draft");
      if (rx.profile !== undefined && !availableProfiles(rx.id).includes(rx.profile))
        throw Error("Invalid draft profile");
      if (rx.profile !== undefined) {
        const policy = writtenPolicy(rx, s);
        if (
          rx.profile !== policy.profile ||
          (rx.policyKey !== undefined && rx.policyKey !== policy.key) ||
          (rx.timed !== undefined && rx.timed !== policy.timed) ||
          (policy.profile === "getup" &&
            rx.weakSide !== undefined &&
            rx.weakSide !== policy.weakSide) ||
          !!rx.bodyweight !== !!m.bodyweight ||
          !!rx.continuous !== policy.continuous ||
          (rx.durationScope || null) !== policy.durationScope ||
          ((rx.roundSeconds || null) !== policy.roundSeconds && !supportingCadence(rx, policy))
        )
          throw Error("Draft does not match its programming");
      }
      if (
        rx.sourceIds !== undefined &&
        (!Array.isArray(rx.sourceIds) ||
          rx.sourceIds.some((id) => !Number.isInteger(id) || id < 0 || id > 719))
      )
        throw Error("Invalid draft sources");
      for (const set of item.sets) {
        validateStationActual(set, rx);
        if (
          !object(set) ||
          !number(set.weight) ||
          !Number.isInteger(set.reps) ||
          set.reps < 0 ||
          typeof set.done !== "boolean" ||
          (m.bodyweight && set.weight !== 0)
        )
          throw Error("Invalid draft set");
        for (const key of ["bothSides", "continuous", "timingValid", "skipped"])
          if (set[key] !== undefined && typeof set[key] !== "boolean")
            throw Error("Invalid draft confirmation");
        for (const key of ["restSeconds", "roundSeconds", "transitionSeconds"])
          if (set[key] !== undefined && !number(set[key])) throw Error("Invalid actual timing");
        if (set.note !== undefined && typeof set.note !== "string")
          throw Error("Invalid actual note");
        for (const key of ["leftReps", "rightReps"])
          if (set[key] !== undefined && (!Number.isInteger(set[key]) || set[key] < 0))
            throw Error("Invalid draft side counts");
      }
    }
    if (d.cooldownRows !== undefined) {
      if (!Array.isArray(d.cooldownRows) || !d.cooldownRows.length || d.cooldownRows.length > 8)
        throw Error("Invalid cooldown pacing");
      for (const row of d.cooldownRows)
        if (
          !object(row) ||
          typeof row.name !== "string" ||
          ![1, 2].includes(row.sides) ||
          !number(row.secondsPerSide) ||
          !number(row.maxSecondsPerSide) ||
          row.maxSecondsPerSide < row.secondsPerSide ||
          row.maxSecondsPerSide > Math.max(row.secondsPerSide, 180)
        )
          throw Error("Invalid cooldown hold range");
      if (
        Math.abs(
          d.cooldownRows.reduce((n, r) => n + r.secondsPerSide * r.sides, 0) -
            d.plan.budget.cooldown * 60,
        ) > 1e-6
      )
        throw Error("Cooldown baseline does not match budget");
      if (
        d.cooldownIndex !== undefined &&
        (!Number.isSafeInteger(d.cooldownIndex) ||
          d.cooldownIndex < 0 ||
          d.cooldownIndex > d.cooldownRows.reduce((n, r) => n + r.sides, 0))
      )
        throw Error("Invalid cooldown position");
      if (d.cooldownExtra !== undefined) {
        if (!object(d.cooldownExtra)) throw Error("Invalid cooldown extensions");
        for (const [key, value] of Object.entries(d.cooldownExtra)) {
          const row = d.cooldownRows[key];
          if (
            !/^(0|[1-9][0-9]*)$/.test(key) ||
            !row ||
            !number(value) ||
            value > row.maxSecondsPerSide - row.secondsPerSide
          )
            throw Error("Invalid cooldown extension");
        }
      }
    }
    if (d.guided !== undefined) {
      const g = d.guided;
      if (
        !object(g) ||
        g.version !== 1 ||
        !["warmup", "cooldown"].includes(g.kind) ||
        g.kind !== d.stage ||
        !Array.isArray(g.steps) ||
        g.steps.length < 1 ||
        g.steps.length > 64 ||
        !Number.isInteger(g.index) ||
        g.index < 0 ||
        g.index > g.steps.length ||
        !number(g.elapsed) ||
        g.steps.some(
          (x) =>
            !object(x) ||
            typeof x.label !== "string" ||
            !x.label.length ||
            x.label.length > 200 ||
            !Number.isInteger(x.seconds) ||
            x.seconds < 1 ||
            x.seconds > 7200,
        )
      )
        throw Error("Invalid guided preparation timer");
    }
    if (d.clock?.guided === true && !d.guided) throw Error("Missing guided preparation sequence");
    if (d.clock?.cooldownRow !== undefined) {
      const row = d.cooldownRows?.[d.clock.cooldownRow];
      if (
        !Number.isSafeInteger(d.clock.cooldownRow) ||
        !row ||
        !Number.isSafeInteger(d.clock.cooldownSide) ||
        d.clock.cooldownSide < 0 ||
        d.clock.cooldownSide >= row.sides
      )
        throw Error("Invalid cooldown clock position");
    }
    if (
      d.clock !== undefined &&
      d.clock !== null &&
      (!object(d.clock) ||
        typeof d.clock.label !== "string" ||
        typeof d.clock.running !== "boolean" ||
        !number(d.clock.remaining) ||
        (d.clock.running && !number(d.clock.endAt)))
    )
      throw Error("Invalid draft clock");
    if (d.calendarVersion !== undefined && d.calendarVersion !== 1)
      throw Error("Invalid calendar version");
    if (d.timerVersion !== undefined && d.timerVersion !== 3) throw Error("Invalid timer version");
    if (d.timerMode !== undefined && !["manual", "automatic", "hybrid"].includes(d.timerMode))
      throw Error("Invalid draft timer mode");
    const maxCursor = d.plan.items.reduce((n, rx) => n + rx.sets * 2, 0);
    if (
      d.timerIndex !== undefined &&
      (!Number.isInteger(d.timerIndex) || d.timerIndex < 0 || d.timerIndex > maxCursor)
    )
      throw Error("Invalid timer position");
    if (d.clock) {
      const c = d.clock;
      if (
        c.kind !== undefined &&
        !["warmup", "work", "rest", "cooldown", "complete"].includes(c.kind)
      )
        throw Error("Invalid timer kind");
      for (const key of ["sequence", "awaitConfirmation", "completed", "estimated", "untimed"])
        if (c[key] !== undefined && typeof c[key] !== "boolean") throw Error("Invalid timer state");
      if (
        c.cursor !== undefined &&
        (!Number.isInteger(c.cursor) || c.cursor < 0 || c.cursor > maxCursor)
      )
        throw Error("Invalid interval cursor");
      if (c.startedAt !== undefined && !number(c.startedAt)) throw Error("Invalid interval start");
    }
    return d;
  }
  function validateCurriculumParts(p) {
    const c = p.composition?.curriculum;
    if (c?.maintenance === undefined && c?.primaryIds === undefined) return;
    if (
      !Array.isArray(c.maintenance) ||
      c.maintenance.length < 1 ||
      c.maintenance.length > 2 ||
      !Array.isArray(c.primaryIds) ||
      !c.primaryIds.length
    )
      throw Error("Invalid curriculum work ownership");
    const ids = [...c.primaryIds, ...c.maintenance.map((x) => x?.id)];
    if (
      new Set(ids).size !== ids.length ||
      ids.length !== p.items.length ||
      ids.some((id) => !p.items.some((x) => x.id === id))
    )
      throw Error("Invalid curriculum work ownership");
    for (const part of c.maintenance)
      if (
        !part ||
        !Object.hasOwn(BLOCKS, part.block) ||
        part.block === p.block ||
        !BLOCKS[part.block].days.some((x) => x.ids.includes(part.id))
      )
        throw Error("Invalid maintenance source program");
  }
  function validateCoreFollowUp(p) {
    const f = p.coreFollowUp;
    if (
      f !== undefined &&
      (!f ||
        typeof f !== "object" ||
        Array.isArray(f) ||
        !Object.hasOwn(MOVES, f.id) ||
        typeof f.reason !== "string" ||
        !p.items.some((x) => x.id === f.id))
    )
      throw Error("Invalid core follow-up metadata");
  }
  function validatePlanMetadata(p) {
    const object = (x) => x && typeof x === "object" && !Array.isArray(x),
      num = (x) => typeof x === "number" && Number.isFinite(x) && x >= 0;
    if (
      !object(p) ||
      !object(p.day) ||
      typeof p.day.name !== "string" ||
      typeof p.day.focus !== "string" ||
      !object(p.budget) ||
      !Array.isArray(p.items) ||
      p.items.length > Object.keys(MOVES).length ||
      !num(p.cap)
    )
      throw Error("Invalid recorded plan");
    validateCurriculumParts(p);
    timeBudget(p.budget.total);
    for (const key of ["warmup", "cooldown", "main"])
      if (!num(p.budget[key])) throw Error("Invalid recorded budget");
    validateCoreFollowUp(p);
    const standby = p.day.cycleStandby;
    if (
      standby !== undefined &&
      (!Array.isArray(standby) ||
        standby.length > Object.keys(MOVES).length ||
        standby.some(
          (x) =>
            !x ||
            typeof x.name !== "string" ||
            !x.name.length ||
            x.name.length > 200 ||
            !Array.isArray(x.ids) ||
            !x.ids.length ||
            new Set(x.ids).size !== x.ids.length ||
            x.ids.some((id) => !Object.hasOwn(MOVES, id)) ||
            !Number.isSafeInteger(x.minimumTotalMinutes) ||
            x.minimumTotalMinutes < 25,
        ))
    )
      throw Error("Invalid automatic-cycle standby metadata");
    const ids = new Set();
    for (const rx of p.items) {
      const m = MOVES[rx?.id];
      if (
        !m ||
        ids.has(rx.id) ||
        rx.name !== m.name ||
        rx.unit !== m.unit ||
        rx.side !== m.side ||
        !Number.isInteger(rx.sets) ||
        rx.sets < 1 ||
        rx.sets > 200 ||
        !Number.isInteger(rx.reps) ||
        rx.reps < 1 ||
        !num(rx.weight) ||
        !num(rx.rest) ||
        (m.bodyweight && rx.weight !== 0)
      )
        throw Error("Invalid written prescription");
      ids.add(rx.id);
      validateAlternateVolume(rx);
      validateStation(rx);
    }
  }
  function validateAdjustments(a) {
    if (
      !a ||
      typeof a !== "object" ||
      Array.isArray(a) ||
      !Array.isArray(a.changes) ||
      a.changes.some((x) => typeof x !== "string") ||
      !["normal", "low", "great"].includes(a.readiness)
    )
      throw Error("Invalid adjustment record");
    timeBudget(a.normalMinutes);
    timeBudget(a.minutes);
  }
  function validateNotebookRecord(item) {
    const rx = item.prescription,
      m = MOVES[item.id],
      num = (x) => typeof x === "number" && Number.isFinite(x) && x >= 0;
    if (
      !rx ||
      rx.id !== item.id ||
      rx.name !== m.name ||
      rx.unit !== m.unit ||
      rx.side !== m.side ||
      !Number.isInteger(rx.sets) ||
      rx.sets < 1 ||
      rx.sets > 200 ||
      !Number.isInteger(rx.reps) ||
      rx.reps < 1 ||
      !num(rx.weight) ||
      !num(rx.rest) ||
      !Array.isArray(item.sets) ||
      item.sets.length > 200
    )
      throw Error("Invalid recorded notebook prescription");
    validateAlternateVolume(rx);
    validateStation(rx);
    if (
      (rx.bodyweight !== undefined && rx.bodyweight !== !!m.bodyweight) ||
      (m.bodyweight && rx.weight !== 0)
    )
      throw Error("Invalid notebook load");
    if (rx.roundSeconds !== null && rx.roundSeconds !== undefined && !num(rx.roundSeconds))
      throw Error("Invalid recorded interval");
    for (const set of item.sets) {
      validateStationActual(set, rx);
      if (
        !set ||
        typeof set !== "object" ||
        typeof set.done !== "boolean" ||
        !Number.isInteger(set.reps) ||
        set.reps < 0 ||
        !num(set.weight) ||
        (m.bodyweight && set.weight !== 0)
      )
        throw Error("Invalid recorded actual set");
      for (const k of ["done", "bothSides", "continuous", "timingValid", "skipped"])
        if (set[k] !== undefined && typeof set[k] !== "boolean")
          throw Error("Invalid recorded confirmation");
      for (const k of ["leftReps", "rightReps"])
        if (set[k] !== undefined && (!Number.isInteger(set[k]) || set[k] < 0))
          throw Error("Invalid recorded side count");
      for (const k of ["restSeconds", "roundSeconds", "transitionSeconds"])
        if (set[k] !== undefined && !num(set[k])) throw Error("Invalid recorded timing");
    }
    const derived = completeRecord(rx, item.sets, item.quality, item.pain);
    if (rx.station && item.setupChanged !== derived.setupChanged)
      throw Error("Recorded setup comparison disagrees with actuals");
    for (const k of [
      "actualSets",
      "actualReps",
      "weight",
      "targetSets",
      "targetReps",
      "rest",
      "performed",
      "completed",
      "earnedMaintenance",
    ])
      if (item[k] !== derived[k])
        throw Error("Recorded actuals disagree with progression evidence");
    if (item.note !== undefined && typeof item.note !== "string")
      throw Error("Invalid movement note");
  }
  // Validate the complete imported/saved structure before any browser storage replacement.
  function validateBackup(input) {
    (typeof module === "object" && module.exports
      ? require("./introduction")
      : globalThis.StrengthIntroduction
    ).validate(input?.introduction);
    if (input?.introductionArchive !== undefined) {
      if (!Array.isArray(input.introductionArchive) || input.introductionArchive.length > 100)
        throw Error("Invalid introduction archive");
      for (const intro of input.introductionArchive)
        (typeof module === "object" && module.exports
          ? require("./introduction")
          : globalThis.StrengthIntroduction
        ).validate(intro);
    }
    const object = (x) => x && typeof x === "object" && !Array.isArray(x);
    if (
      !object(input) ||
      input.version !== 33 ||
      !Array.isArray(input.sessions) ||
      !object(input.weights) ||
      !object(input.equipment)
    )
      throw Error("Not a V33 backup");
    for (const gear of ["kb", "club"])
      if (
        !Array.isArray(input.equipment[gear]) ||
        input.equipment[gear].some((x) => !Number.isFinite(x) || x <= 0)
      )
        throw Error("Invalid equipment");
    for (const map of [input.weights, input.nextWeights || {}]) {
      if (!object(map)) throw Error("Invalid working weights");
      for (const [id, weight] of Object.entries(map))
        if (!Object.hasOwn(MOVES, id) || !Number.isFinite(weight) || weight < 0)
          throw Error("Invalid working weights");
    }
    if (input.loadComparisonStarts !== undefined) {
      if (!object(input.loadComparisonStarts)) throw Error("Invalid load comparison starts");
      for (const [id, start] of Object.entries(input.loadComparisonStarts))
        if (
          !Object.hasOwn(MOVES, id) ||
          MOVES[id].bodyweight ||
          !object(start) ||
          typeof start.anchor !== "string" ||
          !start.anchor ||
          start.anchor.length > 256 ||
          typeof start.from !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(start.from) ||
          !Number.isFinite(Date.parse(start.from + "T12:00:00Z")) ||
          new Date(start.from + "T12:00:00Z").toISOString().slice(0, 10) !== start.from ||
          !Array.isArray(start.priorKeys) ||
          start.priorKeys.some((key) => typeof key !== "string" || !key) ||
          new Set(start.priorKeys).size !== start.priorKeys.length ||
          (start.anchor !== "__start__" && !start.priorKeys.includes(start.anchor))
        )
          throw Error("Invalid load comparison start");
    }
    if (input.loadResetAfter !== undefined) {
      if (!object(input.loadResetAfter)) throw Error("Invalid load reset boundaries");
      for (const [id, key] of Object.entries(input.loadResetAfter))
        if (
          !Object.hasOwn(MOVES, id) ||
          MOVES[id].bodyweight ||
          typeof key !== "string" ||
          !key ||
          key.length > 256 ||
          (key !== "__start__" &&
            !(
              input.loadComparisonStarts?.[id]?.anchor === key &&
              input.loadComparisonStarts[id].priorKeys.includes(key)
            ) &&
            !input.sessions.some((session, index) =>
              session.items.some(
                (item, itemIndex) =>
                  item.id === id &&
                  `${session.id || session.date + ":" + index}:${itemIndex}` === key,
              ),
            ))
        )
          throw Error("Invalid load reset boundary");
    }
    const sessionIds = new Set(),
      draftIds = new Set();
    for (const session of input.sessions) {
      if (
        !object(session) ||
        typeof session.id !== "string" ||
        typeof session.title !== "string" ||
        typeof session.date !== "string" ||
        !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(session.date) ||
        !Number.isFinite(Date.parse(session.date + "T12:00:00Z")) ||
        new Date(session.date + "T12:00:00Z").toISOString().slice(0, 10) !== session.date ||
        !Array.isArray(session.items)
      )
        throw Error("Invalid training entry");
      if (session.plan !== undefined) validatePlanMetadata(session.plan);
      if (session.originalPlan !== undefined) validatePlanMetadata(session.originalPlan);
      if (session.adjustments !== undefined && session.adjustments !== null)
        validateAdjustments(session.adjustments);
      if (session.notes !== undefined && typeof session.notes !== "string")
        throw Error("Invalid workout notes");
      if (session.calendarVersion !== undefined && session.calendarVersion !== 1)
        throw Error("Invalid calendar history version");
      if (session.notebookVersion !== undefined && session.notebookVersion !== 1)
        throw Error("Unsupported notebook history");
      if (
        session.finishOutcome !== undefined &&
        !["complete", "partial"].includes(session.finishOutcome)
      )
        throw Error("Invalid workout outcome");
      if (session.corrections !== undefined) {
        if (!Array.isArray(session.corrections) || session.corrections.length > 1000)
          throw Error("Invalid correction history");
        for (const revision of session.corrections) {
          if (
            !object(revision) ||
            typeof revision.at !== "string" ||
            !Number.isFinite(Date.parse(revision.at)) ||
            typeof revision.reason !== "string" ||
            !object(revision.before) ||
            !Array.isArray(revision.before.items) ||
            typeof revision.before.date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(revision.before.date) ||
            typeof revision.before.notes !== "string"
          )
            throw Error("Invalid correction version");
          if (revision.before.items.some((x) => !Object.hasOwn(MOVES, x?.id)))
            throw Error("Invalid correction movement");
          validateBackup({
            ...input,
            loadResetAfter: undefined,
            sessions: [
              {
                id: session.id,
                title: session.title,
                date: revision.before.date,
                items: revision.before.items,
              },
            ],
            workoutDraft: null,
          });
        }
      }
      if (sessionIds.has(session.id)) throw Error("Duplicate workout identity");
      sessionIds.add(session.id);
      if (session.draftId !== undefined && session.draftId !== null) {
        if (
          typeof session.draftId !== "string" ||
          !session.draftId ||
          draftIds.has(session.draftId)
        )
          throw Error("Duplicate or invalid workout draft identity");
        draftIds.add(session.draftId);
      }
      const movementIds = new Set();
      for (const item of session.items) {
        if (MOVES[item?.id]?.station && !item?.prescription)
          throw Error("Station-based history requires its original setup prescription");
        if (item?.prescription) validateNotebookRecord(item);
        if (movementIds.has(item?.id)) throw Error("Duplicate movement in workout");
        movementIds.add(item?.id);
        if (MOVES[item?.id]?.bodyweight && (item.bodyweight !== true || item.weight !== 0))
          throw Error("Invalid bodyweight record");
        if (
          !object(item) ||
          !Object.hasOwn(MOVES, item.id) ||
          !Number.isFinite(item.weight) ||
          item.weight < 0 ||
          !Number.isInteger(item.actualSets) ||
          item.actualSets < 0 ||
          !Number.isFinite(item.actualReps) ||
          item.actualReps < 0 ||
          !Number.isInteger(item.targetSets) ||
          item.targetSets < 0 ||
          !Number.isFinite(item.targetReps) ||
          item.targetReps <= 0 ||
          !Number.isFinite(item.rest) ||
          item.rest < 0 ||
          !["clean", "minor", "hard", "breakdown", "pain"].includes(item.quality)
        )
          throw Error("Invalid movement record");
      }
    }
    if (input.notebookOutlook !== undefined) {
      if (!Array.isArray(input.notebookOutlook) || input.notebookOutlook.length > 12)
        throw Error("Invalid cycle outlook");
      for (const row of input.notebookOutlook) {
        if (
          !row ||
          !Number.isInteger(row.number) ||
          row.number < 1 ||
          typeof row.provisional !== "boolean"
        )
          throw Error("Invalid cycle entry");
        validatePlanMetadata(row.plan);
      }
    }
    if (input.defaultMinutes !== undefined) timeBudget(input.defaultMinutes);
    if (
      input.deferredIds !== undefined &&
      (!Array.isArray(input.deferredIds) ||
        input.deferredIds.some((id) => !Object.hasOwn(MOVES, id)))
    )
      throw Error("Invalid deferred movements");
    if (input.painResolutions !== undefined) {
      if (!object(input.painResolutions)) throw Error("Invalid movement reviews");
      for (const [id, review] of Object.entries(input.painResolutions))
        if (
          !Object.hasOwn(MOVES, id) ||
          !object(review) ||
          (review.introKeys !== undefined &&
            (!Array.isArray(review.introKeys) ||
              review.introKeys.some((key) => typeof key !== "string"))) ||
          !Array.isArray(review.painKeys) ||
          review.painKeys.some((key) => typeof key !== "string") ||
          (review.priorReturnKeys !== undefined &&
            (!Array.isArray(review.priorReturnKeys) ||
              review.priorReturnKeys.some((key) => typeof key !== "string")))
        )
          throw Error("Invalid movement review");
    }
    validateProgramming(input);
    const workoutDraft = validateDraft(input.workoutDraft, input);
    return JSON.parse(
      JSON.stringify({
        ...input,
        workoutDraft,
        nextWeights: input.nextWeights || {},
        defaultMinutes: input.defaultMinutes ?? 45,
        deferredIds: input.deferredIds || [],
      }),
    );
  }
  return {
    MAX_BACKUP_BYTES: 33554432,
    requiresGripRest,
    reverseLadder,
    updatedTrainingSchedule,
    defaultTrainingWeekdays,
    normalizeTrainingSchedule,
    trainingSchedule,
    isTrainingDay,
    mobilityFor,
    waveHeavySets,
    rebuildLoadReview,
    chooseRebuildLoad,
    consumeLoadSelections,
    preparationFor,
    deferredBlocksAfter,
    primaryRecords,
    weeklyTrainingLimit,
    deloadStatus,
    advancementReview,
    readinessFor,
    retestRowWave,
    trainingEmphasis,
    validateTrainingEmphasis,
    emphasisDistribution,
    mobilityOnlyPlan,
    COMPLEX_PATHWAYS,
    complexityOptions,
    repairMissingLoadAnchor,
    setInitialLoad,
    replaceUnavailableLoad,
    chooseReentryLoad,
    availableWorkingLoads,
    trainingPaused,
    activityRecovery,
    validateActivity,
    movementCadence,
    MOVES,
    SKILLS,
    DAYS,
    BLOCKS,
    LOADS,
    PROFILE_NAMES,
    describeProgression,
    policyFor,
    availableProfiles,
    configureMovement,
    practiceEvidence,
    supportingMoves,
    requirementLabel,
    prerequisites,
    chooseCycle,
    loadOptions,
    selectLoad,
    retestPushup,
    validWorkingWeight,
    validateProgramming,
    validateDraft,
    validateBackup,
    records,
    successful,
    progressionCredit,
    stateFor,
    prescription,
    minutesFor,
    timeBudget,
    plan,
    completeRecord,
    nextRest,
    deferredAfter,
    resolvePain,
    movementGap,
    movementDemands,
  };
});
