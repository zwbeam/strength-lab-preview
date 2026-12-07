/* Reading guide: practical movement instruction for dialogs and Learn.
 * This layer translates reviewed instruction into coaching language. It does not
 * determine eligibility, load or earned progress; those belong to coach/engine.
 */
/* Educational views use the training registry; status is not technique certification. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.StrengthLearn = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  // Presentation edits preserve the source-reviewed records and their audit evidence.
  const coachCopy = {
    "The source demonstrates inhaling on the lower/easier phase and exhaling on the pull. Maintain core tension.":
      "Inhale as you lower; exhale as you pull. Maintain core tension.",
    "First rehearse the two-hand pullover and the behind-head side-to-side backswing separately, as demonstrated in source #222.":
      "First practice the two-hand pullover and the behind-head side-to-side backswing separately. Watch the demonstration below before joining them.",
    "If the catching hand rises too high or the elbow leaves the body, revisit the 90-degree order position shown in #222.":
      "If the catching hand rises too high or the elbow leaves the body, return to the 90-degree order position.",
    "Do not force the shoulder range or strike the body. The transcripts do not establish a complete breathing sequence or visually verified head-clearance path.":
      "Do not force shoulder range or strike the body. Watch the demonstration for head clearance; this outline does not establish a complete breathing sequence.",
    "First rehearse clean-and-press up followed by a controlled snatch down, as demonstrated in source #413.":
      "First practice clean-and-press up followed by a controlled snatch down. Watch the demonstration below for the hand path and timing.",
    "The source demonstrates a double exhale but explicitly acknowledges alternative breathing patterns.":
      "The demonstrated version uses a double exhale. Other breathing patterns are possible; follow the demonstrated version while learning.",
    "This text is not a substitute for visually verifying timing, hand insertion and the descending bell path in source #413.":
      "Watch the video for timing, hand insertion and the descending bell path before attempting the full movement.",
    "Learn the separate double clean (#365) and double press (#368) before combining them (#152); establish a reliable single-arm clean and press first.":
      "Establish a reliable single-arm clean and press first. Learn the double clean and double press separately before combining them.",
    "Choose a manageable matched pair and clear space for both bells. The #365 clean lesson describes a stance wide enough to accommodate the two bells, with generally forward-pointing feet.":
      "Choose a manageable matched pair and clear space for both bells. Stand wide enough to accommodate both bells, with feet generally pointing forward.",
    "In the #368 strict press, begin with forearms vertical, elbows close and thumbs near collarbone height; open the arms and press overhead to a controlled lockout.":
      "For the strict press, begin with forearms vertical, elbows close and thumbs near collarbone height. Open the arms and press overhead to a controlled lockout.",
    "Do not let the rack collapse or the bells crush the hands. The source teaches separate skills before combining them.":
      "Keep a stable rack without letting the bells crush your hands. Practice the clean and squat separately before combining them.",
    "The #604 primer starts lying on the floor; use the assisting hand to position the kettlebell rather than dragging it across the body.":
      "Start lying on the floor. Use your assisting hand to position the kettlebell rather than dragging it across your body.",
    "Use the separate #423 time progression only after the complete movement is technically reliable.":
      "Build time under tension only after the complete movement is technically reliable.",
    "Do not treat this written outline as a substitute for watching the complete transitions in #604; exact foot, hand and lunge placement still needs visual verification.":
      "Watch the complete transitions in the video below. Review exact foot, hand and lunge placement before attempting the full get-up.",
    "The source cues engaged abs, squeezed glutes and breathing behind the shield in the hard-style catch.":
      "Engage the abs, squeeze the glutes and breathe behind the shield in the hard-style catch.",
    "The source cues glute engagement at the overhead finish and a stable rack between cycles.":
      "Engage the glutes at the overhead finish and maintain a stable rack between cycles.",
    "The transcript does not establish one mandatory breath cadence.":
      "A fixed breathing cadence is not established for this version.",
    "The source does not establish a mandatory breath cadence for every repetition.": "",
    "The source describes a forced exhale at each technical count, allowing the inhale between exhales.":
      "Use a forced exhale at each technical count, allowing the inhale between exhales.",
    "The source describes radiating trunk tension and glute involvement as one club stops and the other accelerates.":
      "Maintain trunk tension and glute engagement as one club stops and the other accelerates.",
    "The source cues ribs down, glute engagement and stable lower-trunk tension.":
      "Keep the ribs down, glutes engaged and lower trunk stable.",
    "This transcript does not specify a compulsory breathing cadence. Retain familiar controlled breathing rather than inventing a new timed breath sequence.":
      "Retain familiar controlled breathing; this version does not require a new timed breath sequence.",
    "Review a familiar two-hand swing and the #67 demonstration before confirming the separate single-arm skill. Use a manageable familiar bell and clear space.":
      "Establish a familiar two-hand swing and watch the single-arm demonstration below. Use a manageable familiar bell and clear space.",
    "Practice standing tall, balancing and rotating with a familiar very light single club in the introductory #596 context.":
      "Practice standing tall, balancing and rotating with a familiar very light single club.",
    "Stop when control deteriorates; the source advocates beginning light, not forcing the heaviest implement.":
      "Begin light. Stop when control deteriorates rather than forcing the heaviest implement.",
    "Keep the chest and trunk controlled; choose an individual comfortable range instead of forcing the source demonstration’s deepest position.":
      "Keep the chest and trunk controlled. Work through your own comfortable range rather than forcing depth.",
    "Choose repetitions and load that maintain structure and breathing. The transcript does not establish one mandatory breath cadence.":
      "Choose repetitions and load that maintain structure and breathing; this version does not require one fixed breath cadence.",
    "Treating the source’s deepest squat demonstration as compulsory: preserve comfortable range and control.":
      "Do not force the deepest squat shown in the video. Preserve comfortable range and control.",
    "Increasing repetitions instead of sets changes intensity in this source’s fixed-weight volume example.":
      "In this fixed-weight volume method, add sets rather than changing the repetitions per set.",
    "Turning this coordination practice into a high-volume test: the source’s historical instructor test is context, not a prescription.":
      "Keep this coordination practice manageable. A historical instructor test is not your training prescription.",
    "Establish substantial single-bell swing, hand-change, clean and press experience; review the source preparation context and confirm paired technique separately.":
      "Establish substantial single-bell swing, hand-change, clean and press experience before learning paired technique. Review the double-bell demonstration below.",
    "Choose a familiar matched pair, generally lighter per bell than single-bell work, with sufficient stance and swing clearance. Do not calculate a compulsory starting load from the source example.":
      "Choose a familiar matched pair, generally lighter per bell than single-bell work, with sufficient stance and swing clearance. The demonstration weight is not a required starting load.",
    "Maintain trunk control as one hand takes the load; the source discusses cross-body stabilization and resisting rotation.":
      "Maintain trunk control as one hand takes the load. Stabilize across the body and resist rotation.",
    "Practice the path slowly with a lighter club before increasing speed or load; the lesson remains partial.":
      "Practice the path slowly with a lighter club before increasing speed or load.",
    "The text does not replace visual confirmation of bell clearance, rack insertion and the overhead path; the lesson remains partial.":
      "Watch the bell clearance, rack insertion and overhead path in the demonstrations below; practice each component before combining them.",
    "The source describes lat engagement connecting shoulders to the back. It does not prescribe an exact breathing cadence.":
      "Engage the lats to connect the shoulders to the back.",
  };
  function create(E, content) {
    const gearLabels = { kb: "Kettlebells", club: "Heavy clubs", bodyweight: "Bodyweight" };
    const familyLabels = {
      hinge: "Hinge",
      squat: "Squat",
      press: "Press",
      pull: "Pull",
      carry: "Carry",
      rotation: "Rotation",
      getup: "Get-up",
      ground: "Ground movement",
      complex: "Complex",
    };
    const catalog = new Proxy(
      {},
      {
        get: (_, id) => E.MOVES[id] || content.references?.[id],
        ownKeys: () => [
          ...new Set([...Object.keys(E.MOVES), ...Object.keys(content.references || {})]),
        ],
        getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
      },
    );
    const move = (id) => catalog[id];
    function instruction(id) {
      if (!catalog[id]) throw Error("Unknown movement");
      return (
        content.entries[id] ||
        content.references?.[id] || {
          purpose: E.MOVES[id].complex
            ? "Combined practice of the named component movements. A complete source-reviewed combination lesson is not available yet."
            : "Movement instruction has not yet been source-reviewed.",
          setup: [],
          steps: [],
          bracing: [],
          mistakes: [],
          sourceIds: [],
          videoSourceIds: [],
          evidence: [],
          coverage:
            "pending: instructional coverage not yet verified; do not infer technique from a program name",
        }
      );
    }
    function coachingInstruction(id) {
      const entry = instruction(id),
        copy = { ...entry },
        clean = (x) => {
          if (coachCopy[x]) return coachCopy[x];
          return String(x)
            .replace(/,? as demonstrated in source #\d+/g, "")
            .replace(/\s*\(#\d+\)/g, "")
            .replace(/#\d+\s*/g, "")
            .replace(/the source demonstrates/gi, "the demonstration shows")
            .replace(/the source cues/gi, "use")
            .replace(/the source describes/gi, "the lesson describes")
            .replace(
              /The source does not specify an exact breathing cadence\./g,
              "A fixed breathing cadence is not established for this version.",
            );
        };
      for (const field of ["purpose", "setup", "steps", "bracing", "mistakes"])
        copy[field] = Array.isArray(entry[field])
          ? entry[field].map(clean).filter(Boolean)
          : clean(entry[field] || "");
      if (E.MOVES[id]?.custom) {
        copy.purpose =
          "Your saved combination. One repetition is the entire saved sequence in order.";
        copy.setup = [
          "Use a familiar load you control in every component and review the component movements first.",
        ];
        copy.steps = E.MOVES[id].sequence.map((part) => E.MOVES[part].name);
        copy.repChecks = [
          "Finish each component under control before beginning the next. Park the weight if a transition is no longer controlled.",
        ];
      }
      copy.breathing = copy.bracing.filter((x) => /breath|inhale|exhale/i.test(x));
      copy.bracing = copy.bracing.filter((x) => !copy.breathing.includes(x));
      return copy;
    }
    function videos(id) {
      const entry = instruction(id);
      return (entry.videoSourceIds || []).slice(0, 2).map((sourceId) => ({
        ...content.sources[sourceId],
        role: entry.videoRole || "instruction",
        label: entry.videoLabels?.[sourceId] || null,
        mapping: "Exact indexed transcript URL; no verified timestamps",
      }));
    }
    function status(s, id, opts = {}) {
      if (catalog[id]?.instructionOnly)
        return {
          key: "reference",
          label: "Instruction only",
          reason:
            "Source-reviewed teaching reference. No automatic prescription or progression is implemented for this movement.",
          eligible: false,
        };
      const m = E.MOVES[id],
        rx = E.prescription(s, id, opts),
        missing = E.prerequisites(s, id, opts),
        equipment = s.equipment?.[m.gear];
      const unavailable = !m.bodyweight && Array.isArray(equipment) && !equipment.length;
      const blocked =
        unavailable || missing.length > 0 || ["review", "prerequisite"].includes(rx.mode);
      const reason = unavailable
        ? "Required equipment is not available. Review Settings."
        : blocked
          ? rx.reason
          : "";
      if (blocked)
        return { key: "blocked", label: "Not yet eligible for training", reason, eligible: false };
      if (s.learnedMovements?.[id])
        return {
          key: "learned",
          label: "Learned · self-confirmed",
          reason: "Your familiarity report is not automatic technique certification.",
          eligible: true,
        };
      if (E.records(s, id, { ...opts, now: opts.now ?? new Date() }).some((x) => x.actualSets > 0))
        return {
          key: "practicing",
          label: "Currently practicing",
          reason: "Recorded practice does not by itself establish technical mastery.",
          eligible: true,
        };
      return {
        key: "available",
        label: "Available to learn",
        reason: "Review the lesson and confirm required skills before progressing.",
        eligible: true,
      };
    }
    function relations(id) {
      instruction(id);
      const parents = (E.MOVES[id]?.practicePrereqs || []).map((from) => ({
        from,
        to: id,
        dimension: E.MOVES[id].sequence?.includes(from) ? "combination" : "complexity",
        gate: true,
        label: "Supporting practice gate · reviewed teaching plus app evidence rules",
        sourceIds: E.MOVES[id].teachingSources || [],
      }));
      const children = Object.keys(E.MOVES)
        .filter((next) => E.MOVES[next].practicePrereqs?.includes(id))
        .map((to) => ({
          from: id,
          to,
          dimension: E.MOVES[to].sequence?.includes(id) ? "combination" : "complexity",
          gate: true,
          label: "Possible next practice · skill confirmation still required",
          sourceIds: E.MOVES[to].teachingSources || [],
        }));
      const educational = (content.links || [])
        .filter((x) => x.from === id || x.to === id)
        .filter((x) => ![...parents, ...children].some((g) => g.from === x.from && g.to === x.to))
        .map((x) => ({ ...x, gate: false }));
      return { parents, children, educational };
    }
    function browse({ gear = "", family = "", query = "" } = {}) {
      query = query.toLowerCase().trim();
      return Object.entries(catalog)
        .filter(
          ([id, m]) =>
            (!gear || m.gear === gear) &&
            (!family || m.family === family) &&
            (!query || m.name.toLowerCase().includes(query)),
        )
        .map(([id, m]) => ({ id, ...m }));
    }
    return {
      move,
      gearLabels,
      familyLabels,
      instruction,
      coachingInstruction,
      videos,
      status,
      relations,
      browse,
    };
  }
  return { create };
});
