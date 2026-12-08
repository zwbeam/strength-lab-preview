/* Reading guide: this module answers "what should I train next?".
 * It selects eligible movements, balances the A/B/C rotation and conditioning share,
 * and fits useful work around protected preparation/cooldown time.
 * The engine remains responsible for each movement's earned cycle and load.
 * Declaring a skill familiar is permission to practice, not completed-work evidence.
 * Pair availability, technical familiarity and demonstrated load capacity are separate.
 */
/* Focused product coach. The legacy engine supplies method-specific progression
 * and historical-data validation; its block/curriculum coordinator is not used. */
(function (root, factory) {
  const api = factory(
    typeof module === "object" && module.exports
      ? require("./complexes.js").facade()
      : root.StrengthEngine,
  );
  if (typeof module === "object" && module.exports) module.exports = api;
  else {
    root.StrengthCoach = api;
    root.StrengthEngine.plan = api.plan;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (E) {
  "use strict";
  const SUPPORT = new Set(["bodyweightSquat", "stepBackLunge", "pushup", "hingePractice"]);
  const BASE = ["squat", "press", "swing", "clean", "getup", "cast", "circles"];
  const GETUP_ROUTE = ["getupFloor", "getupElbow", "getupHand", "getupHipPass", "getup"];
  const FOUNDATIONS = [
    { id: "swing", label: "Two-hand swing", gear: "kb", skills: ["swing"] },
    { id: "clean", label: "Clean", gear: "kb", skills: ["clean"] },
    { id: "press", label: "Strict press", gear: "kb", skills: [] },
    { id: "squat", label: "Squat", gear: "kb", skills: [] },
    {
      id: "getup",
      label: "Turkish get-up",
      gear: "kb",
      skills: ["floorPress", "rollToElbow", "pressToHand", "hipPass", "getupOverhead", "getup"],
    },
    { id: "snatch", label: "Snatch", gear: "kb", skills: ["swing", "clean", "overhead"] },
    { id: "circles", label: "Two-hand inside & outside circles", gear: "club", skills: [] },
    { id: "cast", label: "Two-hand shield cast", gear: "club", skills: [] },
    {
      id: "clubInside",
      label: "Single-arm inside circle",
      gear: "club",
      skills: ["clubTwoHandFoundation", "clubGrip", "clubInside"],
    },
    {
      id: "clubOutside",
      label: "Single-arm outside circle",
      gear: "club",
      skills: ["clubTwoHandFoundation", "clubGrip", "clubOutside"],
    },
    {
      id: "clubShield",
      label: "Single-arm shield cast",
      gear: "club",
      skills: ["clubTwoHandFoundation", "clubGrip", "clubShield"],
    },
  ];
  const PAIRS = [
    "doubleClean",
    "doubleDeadlift",
    "doubleSwing",
    "doublePress",
    "doubleSquat",
    "doubleClubSwingClean",
    "doubleClubPullover",
    "doubleClubTechnicalSwipe",
  ];
  // A bounded tool curriculum, not user-managed programs. Extra supporting-work
  // gates and family balancing are app adaptations; technique remains self-reported.
  const DEVELOPMENT = [
    { id: "singleArmSwing", base: "swing", parents: ["swing"] },
    { id: "singleRackSquat", base: "squat", parents: ["squat", "clean"] },
    { id: "snatch", base: "snatch", parents: ["singleArmSwing", "clean", "press"] },
    { id: "getupFloor", base: "getup", parents: ["press"] },
    { id: "getupElbow", base: "getup", parents: ["getupFloor"] },
    { id: "getupHand", base: "getup", parents: ["getupElbow"] },
    { id: "getupHipPass", base: "getup", parents: ["getupHand"] },
    { id: "getup", base: "getup", parents: ["getupHipPass"] },
    { id: "doubleDeadlift", base: "swing", parents: ["swing"] },
    { id: "doubleSwing", base: "swing", parents: ["swing", "doubleDeadlift"] },
    { id: "clubInside", base: "circles", parents: ["cast", "circles"] },
    { id: "clubOutside", base: "circles", parents: ["clubInside"] },
    { id: "clubShield", base: "cast", parents: ["clubInside", "clubOutside"] },
    { id: "doubleClean", base: "clean", parents: ["clean"] },
    { id: "doublePress", base: "press", parents: ["press", "doubleClean"] },
    { id: "doubleSquat", base: "squat", parents: ["singleRackSquat", "doubleClean"] },
    {
      id: "doubleClubSwingClean",
      base: "front",
      parents: ["clubInside", "clubOutside", "clubShield"],
    },
    { id: "doubleClubPullover", base: "cast", parents: ["doubleClubSwingClean", "clubShield"] },
    {
      id: "doubleClubTechnicalSwipe",
      base: "cast",
      parents: ["doubleClubSwingClean", "doubleClubPullover"],
    },
    {
      id: "clubInsidePendulum",
      base: "circles",
      parents: ["clubInside", "clubOutside", "clubShield"],
    },
    {
      id: "clubOutsidePendulum",
      base: "circles",
      parents: ["clubInside", "clubOutside", "clubShield"],
    },
    { id: "clubFrontPullover", base: "cast", parents: ["clubShield"] },
    { id: "clubOutsidePullover", base: "cast", parents: ["clubFrontPullover"] },
    { id: "clubInsidePullover", base: "cast", parents: ["clubOutsidePullover"] },
  ];
  const iso = (x) =>
    typeof x === "string" ? x : new Date(x ?? Date.now()).toLocaleDateString("sv-SE");
  const day = (x) => Date.parse(iso(x) + "T12:00:00Z") / 86400000;
  function active(id) {
    const m = E.MOVES[id];
    return !!m && (!m.bodyweight || SUPPORT.has(id));
  }
  function modality(id) {
    const m = E.MOVES[id];
    return m?.gear === "kb"
      ? m.pair
        ? "doubleKb"
        : "singleKb"
      : m?.gear === "club"
        ? m.clubPair
          ? "doubleClub"
          : "singleClub"
        : "support";
  }
  function view(s) {
    return {
      ...s,
      programBlock: "abc",
      programComposition: { ...s.programComposition, enabled: false },
      trainingDefaults: {
        ...s.trainingDefaults,
        maxTrainingDays: s.trainingPreferences?.daysPerWeek ?? 3,
        minGapDays: 0,
      },
      trainingPreferences: {
        ...s.trainingPreferences,
        focus: "balanced",
        useBodyweight: false,
        skillSessions: false,
        crawlSpace: false,
        useComplexes: true,
      },
    };
  }
  function evidenceDate(opts) {
    return opts.evidenceThrough
      ? [iso(opts.now), iso(opts.evidenceThrough)].sort()[0]
      : iso(opts.now);
  }
  function history(s, opts) {
    const through = evidenceDate(opts);
    return (s.sessions || [])
      .filter((x) => x.date <= through && (x.items || []).some((y) => y.actualSets > 0))
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  // Historical definitions remain readable; unverified defaults are not new prescriptions.
  function enabled(s, id) {
    if (["front", "carry"].includes(id)) return false;
    const m = E.MOVES[id];
    if (m?.automaticEligible === false) return false;
    if (m?.custom && !s.customComplexes?.some((x) => x.id === id && x.enabled)) return false;
    const p = s.trainingPreferences || {};
    if (m?.gear === "club" && p.clubRole === "warmup") return false;
    return (
      active(id) &&
      !m.bodyweight &&
      (m.gear === "kb"
        ? m.pair
          ? p.useDoubleKb === true
          : p.useKb !== false
        : m.clubPair
          ? p.useDoubleClub === true
          : p.useClub !== false) &&
      E.availableWorkingLoads(s, id).length > 0
    );
  }
  // Preferred paired tools may need single-implement foundations; these are
  // explicit supporting practice, never an additional user-managed program.
  function requested(s, id) {
    if (enabled(s, id)) return true;
    const p = s.trainingPreferences || {},
      m = E.MOVES[id];
    return (
      !!m &&
      !(m.gear === "club" && p.clubRole === "warmup") &&
      !m.bodyweight &&
      E.availableWorkingLoads(s, id).length > 0 &&
      ((p.useDoubleKb === true &&
        ["squat", "press", "clean", "swing", "singleRackSquat"].includes(id)) ||
        (p.useDoubleClub === true &&
          ["cast", "circles", "clubInside", "clubOutside", "clubShield"].includes(id)))
    );
  }
  function familiarFoundations(s, opts = {}) {
    return (
      s.trainingPreferences?.familiarFoundations ||
      FOUNDATIONS.filter((f) =>
        f.skills.some((k) => s.skills?.[k] === false)
          ? false
          : (f.skills.length && f.skills.every((k) => s.skills?.[k] === true)) ||
            E.records(s, f.id, { ...opts, now: iso(opts.now) }).filter(
              (r) => r.performed && E.progressionCredit(r),
            ).length >= 2,
      ).map((f) => f.id)
    );
  }
  function familiarAllowed(s, id, opts) {
    const parents = id === "snatch" ? ["swing", "clean", "press"] : id === "getup" ? ["press"] : [];
    return [id, ...parents].every((key) => {
      const st = E.stateFor(s, key, opts);
      return !st.hold && !st.reviewRecovery;
    });
  }
  // Check demonstrated capacity separately from merely owning two matching implements.
  function pairedCapacity(s, id, weight, opts = {}) {
    if (id !== "doubleSwing") return true;
    const controlled = (key, minimum) =>
      E.records(s, key, opts).filter(
        (r) =>
          r.quality === "clean" &&
          !r.pain &&
          r.performed === true &&
          Array.isArray(r.sets) &&
          r.sets.some((x) => x.done && !x.skipped) &&
          r.sets.filter((x) => x.done && !x.skipped).every((x) => Number(x.weight) >= minimum),
      ).length >= 2;
    return controlled(id, weight) || controlled("swing", weight * 2);
  }
  function starters(s) {
    E.useState?.(s);
    return [...new Set([...BASE, ...familiarFoundations(s)])].filter(
      (id) => requested(s, id) && E.stateFor(s, id).weight <= 0,
    );
  }
  function developmentState(s, opts) {
    E.useState?.(s);
    const attempts = new Map(),
      through = evidenceDate(opts);
    let order = 0;
    for (const session of s.sessions || [])
      if (session.date <= through)
        for (const x of session.items || [])
          if (x.actualSets > 0 || x.targetSets > 0) {
            order++;
            const old = attempts.get(x.id),
              keepFirst = old && old.first <= session.date;
            attempts.set(x.id, {
              first: keepFirst ? old.first : session.date,
              firstOrder: keepFirst ? old.firstOrder : order,
              last: old ? (old.last > session.date ? old.last : session.date) : session.date,
            });
          }
    const parents = (d) => [...new Set([...d.parents, ...(E.MOVES[d.id].practicePrereqs || [])])],
      ready = (d) =>
        parents(d).every((id) => E.practiceEvidence(s, id, { ...opts, forMovement: d.id }).ready);
    const pending = DEVELOPMENT.find(
      (d) =>
        requested(s, d.id) &&
        s.learnedMovements?.[d.id] &&
        !attempts.has(d.id) &&
        ready(d) &&
        !E.prerequisites(s, d.id, opts).length &&
        E.stateFor(s, d.id, opts).weight > 0,
    );
    const known = [...attempts.keys()]
      .filter(
        (id) => requested(s, id) && DEVELOPMENT.some((d) => d.id === id) && !E.MOVES[id].complex,
      )
      .sort(
        (a, b) =>
          attempts.get(b).first.localeCompare(attempts.get(a).first) ||
          attempts.get(b).firstOrder - attempts.get(a).firstOrder,
      );
    const primary = pending?.id || known[0] || null,
      variants = new Map();
    for (const d of DEVELOPMENT.filter(
      (d) =>
        requested(s, d.id) &&
        (attempts.has(d.id) || pending?.id === d.id) &&
        E.stateFor(s, d.id, opts).weight > 0,
    ).sort(
      (a, b) =>
        (attempts.get(a.id)?.first || "9999").localeCompare(attempts.get(b.id)?.first || "9999") ||
        (attempts.get(a.id)?.firstOrder || Infinity) - (attempts.get(b.id)?.firstOrder || Infinity),
    )) {
      if (
        d.id === "singleArmSwing" &&
        (s.learnedMovements?.snatch ||
          familiarFoundations(s, opts).includes("snatch") ||
          attempts.has("snatch"))
      )
        continue;
      variants.set(d.base, d.id);
    }
    return { attempts, primary, pending: pending?.id, variants, parents, ready };
  }
  function techniqueRequirements(id) {
    return (E.MOVES[id].requires || []).map((key) => ({
      key,
      name:
        key === "rack" && !E.MOVES[id].pair
          ? "Familiar stable single-side rack for this movement"
          : E.SKILLS[key].name,
    }));
  }
  function techniqueReview(s, id, opts = {}) {
    E.useState?.(s);
    opts = { ...opts, now: iso(opts.now) };
    const m = E.MOVES[id];
    if (
      !m ||
      !requested(s, id) ||
      !(m.requires || []).some((key) => s.skills?.[key] !== true) ||
      !E.records(s, id, opts).some((r) => r.actualSets > 0 || r.targetSets > 0)
    )
      return null;
    const st = E.stateFor(s, id, opts);
    if (st.hold || st.weight <= 0) return null;
    const loads = E.availableWorkingLoads(s, id).filter((w) => w <= st.weight);
    return loads.length
      ? {
          id,
          currentWeight: st.weight,
          loads,
          requirements: techniqueRequirements(id),
          reconfirm: true,
        }
      : null;
  }
  function confirmTechnique(s, id, weight, opts = {}) {
    if (s.workoutDraft)
      throw Error("Finish or discard the active workout before reviewing technique");
    if (opts.confirmedTechnique !== true)
      throw Error("Confirm familiar technique and control at the selected load");
    const r = techniqueReview(s, id, opts);
    if (!r || !r.loads.includes(weight))
      throw Error("Choose the current or a lighter owned load for this retained movement");
    const skills = { ...s.skills };
    for (const x of r.requirements) skills[x.key] = true;
    let next = { ...s, skills, learnedMovements: { ...s.learnedMovements, [id]: true } };
    if (weight < r.currentWeight) {
      const known = E.records(s, id),
        anchor = known.at(-1)?._key || "__start__";
      next = {
        ...next,
        weights: { ...s.weights, [id]: weight },
        nextWeights: { ...s.nextWeights, [id]: weight },
        loadResetAfter: { ...s.loadResetAfter, [id]: anchor },
        loadComparisonStarts: {
          ...s.loadComparisonStarts,
          [id]: { anchor, from: iso(opts.now), priorKeys: known.map((x) => x._key) },
        },
      };
    }
    return E.validateBackup(next);
  }
  function development(s, opts = {}) {
    E.useState?.(s);
    opts = { ...opts, now: iso(opts.now) };
    opts.readiness ??= E.readinessFor(s, opts.now);
    if (opts.readiness === "low" || E.trainingPaused(s, opts.now)) return null;
    const d = developmentState(s, opts);
    if (d.pending) return null;
    // Familiarity permits reviewing another skill; completing an entire volume
    // and density cycle is a separate progression decision, not a technical gate.
    // The exposure threshold remains an app adaptation, not a Wildman quotation.
    if (d.primary && !E.practiceEvidence(s, d.primary, opts).ready) return null;
    const counts = (mode) =>
      DEVELOPMENT.filter((x) => modality(x.id) === mode && d.attempts.has(x.id)).length;
    const options = DEVELOPMENT.filter(
      (x) =>
        requested(s, x.id) &&
        !familiarFoundations(s, opts).includes(x.id) &&
        !d.attempts.has(x.id) &&
        d.ready(x) &&
        E.availableWorkingLoads(s, x.id).some((w) => pairedCapacity(s, x.id, w, opts)),
    ).sort(
      (a, b) =>
        Number(!enabled(s, a.id)) - Number(!enabled(s, b.id)) ||
        counts(modality(a.id)) - counts(modality(b.id)),
    );
    const foundationWeights = new Set(
      ["cast", "circles"].flatMap((id) =>
        E.records(s, id, opts)
          .filter((r) => r.performed && E.progressionCredit(r))
          .map((r) => r.weight),
      ),
    );
    const needsExternal = (d) =>
      (E.MOVES[d.id].requires || []).includes("clubTwoHandFoundation") &&
      !s.skills?.clubTwoHandFoundation &&
      foundationWeights.size < 3;
    options.sort((a, b) => Number(needsExternal(a)) - Number(needsExternal(b)));
    const next = options[0];
    if (!next) return null;
    return {
      id: next.id,
      base: next.base,
      supporting: !enabled(s, next.id),
      parents: d.parents(next),
      loads: E.availableWorkingLoads(s, next.id).filter((w) => pairedCapacity(s, next.id, w, opts)),
      requirements: techniqueRequirements(next.id),
      reason:
        "Recent actual supporting practice makes this a development option, not a technique qualification.",
    };
  }
  function beginDevelopment(s, id, weight, opts = {}) {
    if (s.workoutDraft)
      throw Error("Finish or discard the active workout before introducing a movement");
    if (opts.confirmedTechnique !== true)
      throw Error("Confirm familiar technique and control at the selected load");
    const next = development(s, opts);
    if (!next || next.id !== id)
      throw Error("This is not the current supported development option");
    if (!next.loads.includes(weight)) throw Error("Choose a familiar owned starting load");
    const skills = { ...s.skills };
    for (const r of next.requirements) skills[r.key] = true;
    const known = E.records(s, id),
      anchor = known.at(-1)?._key || "__start__";
    return E.validateBackup({
      ...s,
      skills,
      learnedMovements: { ...s.learnedMovements, [id]: true },
      weights: { ...s.weights, [id]: weight },
      nextWeights: { ...s.nextWeights, [id]: weight },
      loadResetAfter: { ...s.loadResetAfter, [id]: anchor },
      loadComparisonStarts: {
        ...s.loadComparisonStarts,
        [id]: { anchor, from: iso(opts.now), priorKeys: known.map((x) => x._key) },
      },
    });
  }
  function focusBreakdown(s, p) {
    E.useState?.(s);
    const groups = new Map();
    for (let i = 0; i < (p?.items || []).length; i++) {
      const rx = p.items[i],
        m = E.MOVES[rx.id],
        key = m.complex ? "complex" : m.bodyweight ? "support" : modality(rx.id),
        minutes = cost(rx) + transition(p.items[i - 1]);
      groups.set(key, (groups.get(key) || 0) + minutes);
    }
    const total = [...groups.values()].reduce((a, b) => a + b, 0);
    return [...groups].map(([key, minutes]) => ({
      key,
      minutes,
      share: total ? minutes / total : 0,
    }));
  }
  function cost(rx) {
    return E.minutesFor(rx) - (!rx.roundSeconds && !rx.continuous ? (rx.rest || 0) / 60 : 0);
  }
  function transition(rx) {
    return (
      (rx?.betweenExercises || (!rx?.roundSeconds && !rx?.continuous ? rx?.rest : 0) || 0) / 60
    );
  }
  function offerState(s, id) {
    return {
      ...s,
      trainingDefaults: {
        ...s.trainingDefaults,
        maxLoadJump: E.MOVES[id].gear === "club" ? 0.5 : 0.25,
      },
    };
  }
  function selectOfferedLoad(s, id, weight, opts) {
    const offer = offerState(s, id),
      options = E.loadOptions(offer, id, opts);
    if (weight !== options[0])
      throw Error("Automatic progression must use the smallest eligible owned increment");
    const selected = E.selectLoad(offer, id, weight, opts),
      known = E.records(s, id),
      anchor = selected.loadResetAfter[id];
    return {
      ...s,
      nextWeights: selected.nextWeights,
      loadResetAfter: selected.loadResetAfter,
      loadComparisonStarts: {
        ...s.loadComparisonStarts,
        [id]: { anchor, from: iso(opts.now), priorKeys: known.map((x) => x._key) },
      },
    };
  }
  // A wave is earned by both actual endpoint tracks, not whichever track happens
  // to be next in the alternation. Keep its independent method and volume rule.
  function waveReview(s, id, opts = {}) {
    const st = E.stateFor(s, id, opts),
      p = st.policy;
    if (
      p.profile !== "wave" ||
      st.phase !== "ready" ||
      st.hold ||
      st.reviewRecovery ||
      st.reentryPending ||
      opts.readiness === "low"
    )
      return null;
    const rx = E.prescription(s, id, opts);
    if (rx.mode !== "milestone" || rx.sets < 1) return null;
    const h = E.records(s, id, opts).filter((x) => x.policyKey === p.key),
      end = p.stages.at(-1),
      heavySets = E.waveHeavySets(
        end.sets * end.reps * p.config.lightWeight,
        p.heavyReps,
        p.config.heavyWeight,
      );
    for (const [track, weight, sets, reps] of [
      ["light", p.config.lightWeight, end.sets, end.reps],
      ["heavy", p.config.heavyWeight, heavySets, p.heavyReps],
    ]) {
      const tail = h.filter((r) => r.track === track).slice(-p.exposures);
      if (
        tail.length < p.exposures ||
        tail.some(
          (r) =>
            !r.prescription ||
            !Array.isArray(r.sets) ||
            !E.completeRecord(r.prescription, r.sets, r.quality, r.pain).completed ||
            !E.progressionCredit(r) ||
            ["reentry", "recovery", "rebuild", "deload", "time-fit", "light"].includes(r.mode) ||
            r.setupChanged ||
            r.weight !== weight ||
            r.targetSets !== sets ||
            r.targetReps !== reps ||
            r.rest !== p.volume.rest,
        )
      )
        return null;
    }
    const owned = E.availableWorkingLoads(s, id),
      lightWeight = owned.find((w) => w > p.config.lightWeight && w <= p.config.lightWeight * 1.25),
      heavyWeight = owned.find(
        (w) =>
          w > p.config.heavyWeight &&
          w <= p.config.heavyWeight * 1.25 &&
          w > (lightWeight || p.config.lightWeight),
      );
    return {
      currentLight: p.config.lightWeight,
      currentHeavy: p.config.heavyWeight,
      ...(lightWeight && heavyWeight ? { lightWeight, heavyWeight } : {}),
      options: owned.filter((w) => w > p.config.heavyWeight),
    };
  }
  function prepareWave(s, id, lightWeight, heavyWeight, opts = {}) {
    const r = waveReview(s, id, opts);
    if (!r) throw Error("Both current wave endpoints must be completed cleanly before progression");
    const automatic = lightWeight === r.lightWeight && heavyWeight === r.heavyWeight,
      manual =
        opts.confirmedControl === true &&
        lightWeight === r.currentLight &&
        r.options.includes(heavyWeight);
    if (!automatic && !manual)
      throw Error(
        "Choose the next permitted owned wave or explicitly confirm a familiar heavier load",
      );
    const previous = { ...s.programming[id] },
      known = E.records(s, id),
      anchor = known.at(-1)?._key || "__start__";
    let next = E.configureMovement(s, id, { ...previous, lightWeight, heavyWeight });
    return {
      ...next,
      programmingArchive: [
        ...(s.programmingArchive || []),
        { id, date: iso(opts.now), reason: "Earned heavy/light progression", config: previous },
      ],
      loadResetAfter: { ...s.loadResetAfter, [id]: anchor },
      loadComparisonStarts: {
        ...s.loadComparisonStarts,
        [id]: { anchor, from: iso(opts.now), priorKeys: known.map((x) => x._key) },
      },
    };
  }
  function nextPrescription(s, id, opts) {
    let next = s,
      action = null;
    const st = E.stateFor(s, id, opts),
      review = E.advancementReview(s, id, opts);
    if (st.policy.profile === "wave") {
      const wave = waveReview(s, id, opts);
      if (wave?.lightWeight) {
        next = prepareWave(s, id, wave.lightWeight, wave.heavyWeight, opts);
        action = { id, type: "wave", lightWeight: wave.lightWeight, heavyWeight: wave.heavyWeight };
      }
      return { rx: E.prescription(next, id, opts), action };
    }
    if (
      review.eligible &&
      opts.readiness !== "low" &&
      !["getup", "getupDrill", "clubIntermediate"].includes(st.policy.profile)
    ) {
      const loads = E.loadOptions(offerState(s, id), id, opts);
      // Sources 411/410 offer load, density or complexity after snatch volume.
      // The existing emphasis slider chooses between these supported endpoints.
      // It never changes an unfinished cycle or assigns density to other methods.
      // The midpoint/load fallback and percentage mapping are app choices.
      const preferDensity =
        st.policy.profile === "snatch" &&
        st.stagePhase === "volume" &&
        st.policy.density &&
        snatchCyclePreference(s) === "density";
      if (loads.length && !preferDensity) {
        next = selectOfferedLoad(s, id, loads[0], opts);
        action = { id, type: "load", weight: loads[0] };
      } else if (st.stagePhase === "volume" && st.policy.density) {
        next = E.chooseCycle(s, id, "density", opts);
        action = { id, type: "density" };
      }
    }
    return { rx: E.prescription(next, id, opts), action };
  }
  // Short conditioning and supporting doses preserve the original cycle target.
  // They are app allocations, not a new universal Wildman progression method.
  // Fit a supporting dose into remaining time without rewriting the full cycle target.
  function fitDose(rx, available, flag, emom = false) {
    if (
      !["volume", "density", "milestone", "reentry", "recovery", "rebuild", "deload"].includes(
        rx.mode,
      )
    )
      return rx;
    const ordinary = ["volume", "density", "milestone"].includes(rx.mode);
    let next = { ...rx };
    if (emom && ordinary) next = { ...next, roundSeconds: 60, rest: 0 };
    while (next.sets > 1 && cost(next) > available + 1e-8) next.sets--;
    if (next.sets !== rx.sets || next.roundSeconds !== rx.roundSeconds || next.rest !== rx.rest)
      next = {
        ...next,
        mode: ordinary ? "time-fit" : rx.mode,
        [flag]: true,
        cycleTarget: { sets: rx.sets, reps: rx.reps, rest: rx.rest, roundSeconds: rx.roundSeconds },
        reason:
          "Short supporting work. The full cycle target remains saved; this dose earns no cycle step.",
      };
    return next;
  }
  // A preference allocates opportunities, never progression. Start a new comparison
  // after a changed preference or legacy entry; do not make up conditioning debt.
  function conditioningShare(s) {
    return (
      s.trainingPreferences?.conditioningShare ??
      (s.trainingPreferences?.coachGoal === "conditioning" ? 75 : 25)
    );
  }
  // A deterministic preference for the next eligible snatch endpoint, not a
  // probability of changing methods and never an override of earned evidence.
  function snatchCyclePreference(s) {
    return conditioningShare(s) > 50 ? "density" : "load";
  }
  function mixPosition(s, past, projected = []) {
    const share = conditioningShare(s),
      actual = [];
    for (let i = past.length - 1; i >= 0; i--) {
      const x = past[i];
      if (x.plan?.coach?.conditioningShare !== share) break;
      actual.unshift(x);
    }
    const physicalKind = (x) =>
      x.plan.coach.kind === "conditioning" &&
      (x.items || []).some((r) => r.actualSets > 0 && r.id === x.plan.coach.conditioningMain)
        ? "conditioning"
        : "strength";
    const forecast = projected.filter((x) => x.conditioningShare === share),
      kinds = [...actual.map(physicalKind), ...forecast.map((x) => x.kind)],
      count = kinds.length,
      conditioning = kinds.filter((x) => x === "conditioning").length;
    let balance = 0;
    for (const kind of kinds) {
      balance += share;
      if (kind === "conditioning") balance = Math.max(-100, balance - 100);
      else if (balance >= 100) balance %= 100;
    }
    return { share, count, conditioning, balance, due: share > 0 && balance + share >= 100 };
  }
  function taskFootprint(id, seen = new Set()) {
    if (seen.has(id)) return [];
    seen.add(id);
    const m = E.MOVES[id];
    if (m?.complex) return (m.sequence || []).flatMap((child) => taskFootprint(child, seen));
    if (m?.gear === "club") return ["club-rotation"];
    if (GETUP_ROUTE.includes(id)) return ["getup"];
    if (["singleArmSwing", "handChangeSwing", "doubleSwing", "doubleDeadlift"].includes(id))
      return ["swing"];
    if (id === "doublePress") return ["clean", "press"];
    if (id === "doubleClean") return ["clean"];
    if (["singleRackSquat", "doubleSquat"].includes(id)) return ["squat"];
    return [id];
  }
  function repeatedTask(a, b) {
    const footprint = taskFootprint(a);
    return taskFootprint(b).some((x) => footprint.includes(x));
  }
  function desiredMethod(s, id, opts = {}) {
    const p = E.policyFor(id, s);
    if (E.records(s, id, opts).some((r) => r.actualSets > 0)) return null;
    if (id === "swing" && p.profile === "legacy") return "swingVolume";
    if (id === "complexCleanPress" && p.profile === "legacy") return "reverseLadder";
    if (
      ["doublePress", "doubleSquat"].includes(id) &&
      p.profile === "grind" &&
      !s.programming?.[id] &&
      !E.records(s, id).length
    ) {
      const weights = (s.equipment.pairs || []).slice().sort((a, b) => a - b);
      if (weights.some((w, i) => i && Math.abs(w - weights[i - 1] - 2) < 1e-8))
        return "pairedVolume";
    }
    return null;
  }
  function applyMethod(s, id, profile, opts) {
    if (
      !["swingVolume", "reverseLadder", "pairedVolume"].includes(profile) ||
      !E.availableProfiles(id).includes(profile)
    )
      throw Error("Unsupported automatic source method");
    const prior = E.records(s, id, opts),
      anchor = prior.at(-1)?._key || "__start__",
      next = E.configureMovement(s, id, { profile });
    return {
      ...next,
      programmingArchive: [
        ...(s.programmingArchive || []),
        {
          id,
          date: iso(opts.now),
          reason: "Source-specific programming method",
          config: { ...s.programming?.[id] },
        },
      ],
      loadResetAfter: { ...s.loadResetAfter, [id]: anchor },
      loadComparisonStarts: {
        ...s.loadComparisonStarts,
        [id]: { anchor, from: iso(opts.now), priorKeys: prior.map((x) => x._key) },
      },
    };
  }
  // Build one explainable workout from saved history and preferences; previewing is read-only.
  function plan(state, opts = {}) {
    E.useState?.(state);
    opts = { ...opts, now: iso(opts.now), _memo: new WeakMap() };
    opts.readiness ??= E.readinessFor(state, opts.now);
    let s = view(state);
    const budget = E.timeBudget(opts.minutes ?? s.defaultMinutes ?? 45),
      past = history(s, opts),
      today = day(opts.now),
      pref = s.trainingPreferences || {},
      items = [],
      actions = [],
      blocked = [],
      timeBlocked = [];
    // Projections affect selection order only. Practice, load and cycle evidence
    // continue to read actual history through evidenceThrough.
    const projected = opts.projection ? opts.projectedWorkouts || [] : [],
      turn = past.length + projected.length,
      mix = mixPosition(s, past, projected);
    let sessionKind = "strength",
      conditioningMain = null;
    const result = () => ({
      block: "abc",
      slot: turn % 3,
      coachVersion: 1,
      day: {
        name: "Kettlebell & club training",
        focus: "Repeatable practice, earned progression and recovery",
        ids: items.map((x) => x.id),
      },
      items,
      deferred: [],
      timeBlocked,
      held: blocked.filter((x) => E.stateFor(s, x.id, opts).hold).map((x) => x.id),
      unavailable: blocked.filter((x) => /not currently available/.test(x.reason)).map((x) => x.id),
      prerequisite: blocked.map((x) => x.id),
      requirements: blocked,
      scheduled: [],
      restDay: false,
      spacingRecommended: false,
      spacingReason: "",
      paused: E.trainingPaused(s, opts.now),
      estimated: Math.ceil(used - 1e-8),
      total: budget.warmup + budget.cooldown + Math.ceil(used - 1e-8),
      cap: budget.main,
      budget,
      reentry: items.some((x) => x.mode === "reentry"),
      extended: false,
      coach: {
        kind: sessionKind,
        conditioningShare: mix.share,
        conditioningMain,
        foundationPair:
          sessionKind === "conditioning"
            ? null
            : (past.filter((x) => x.plan?.coach?.kind !== "conditioning").length +
                  projected.filter((x) => x.kind !== "conditioning").length) %
                  2 ===
                0
              ? "A"
              : "B",
        preparationOrdinal: turn,
        actions,
        modalities: [
          ...new Set(items.filter((x) => !E.MOVES[x.id].bodyweight).map((x) => modality(x.id))),
        ],
        reason:
          "One automatic workout. Methods keep independent actual-work histories; warmup and cooldown are protected.",
      },
    });
    const methodActions = new Map();
    for (const id of ["swing", "complexCleanPress", "doublePress", "doubleSquat"]) {
      const profile = desiredMethod(s, id, opts);
      if (profile) {
        s = applyMethod(s, id, profile, opts);
        methodActions.set(id, { id, type: "method", profile });
      }
    }
    let used = 0;
    const evidence = new Map(),
      practice = (id) => {
        if (!evidence.has(id)) evidence.set(id, E.practiceEvidence(s, id, opts));
        return evidence.get(id);
      };
    if (E.trainingPaused(s, opts.now)) return result();
    if (state.introduction?.status === "active")
      return {
        ...result(),
        introduction: true,
        day: { name: "Learn and establish starting weights", ids: [] },
      };
    const dates = [...new Set(past.map((x) => x.date))];
    if (
      dates.filter((d) => today - day(d) >= 0 && today - day(d) < 7).length >=
        E.weeklyTrainingLimit(s) ||
      dates.includes(opts.now)
    )
      return { ...result(), restDay: true };
    if (
      past.some(
        (x) =>
          today - day(x.date) === 1 &&
          (x.items || []).some((r) => r.actualSets > 0 && E.requiresGripRest(r.id)),
      )
    )
      return {
        ...result(),
        restDay: true,
        spacingReason:
          "Recovery after snatch work. Keep today easy; the strength rotation stays queued.",
      };
    if (
      (s.activities || []).some(
        (a) =>
          a.status === "completed" &&
          a.date <= opts.now &&
          (today - day(a.date) < E.activityRecovery(a) ||
            (a.date === opts.now && a.replacesStrength !== false)),
      )
    )
      return { ...result(), restDay: true };
    const seen = (id) =>
      past.flatMap((x) => x.items || []).some((x) => x.id === id && x.actualSets > 0) ||
      (familiarFoundations(s, opts).includes(id) && familiarAllowed(s, id, opts));
    const teaching = developmentState(s, opts),
      ids = BASE.map((id) => teaching.variants.get(id) || id).filter((id) => requested(s, id));
    for (const id of familiarFoundations(s, opts).filter(
      (id) =>
        ["clubInside", "clubOutside", "clubShield"].includes(id) &&
        requested(s, id) &&
        E.stateFor(s, id, opts).weight > 0 &&
        E.prescription(s, id, opts).sets > 0,
    )) {
      const replaced = id === "clubShield" ? "cast" : "circles",
        at = ids.indexOf(replaced);
      if (at >= 0) ids.splice(at, 1);
      if (!ids.includes(id)) ids.push(id);
    }
    const wantedPairs = PAIRS.filter(
      (id) => enabled(s, id) && (E.MOVES[id].requires || []).every((k) => s.skills?.[k] === true),
    );
    const supporting = E.supportingMoves(s, wantedPairs, opts).filter(
      (id) => active(id) && (!E.MOVES[id].bodyweight || id === "hingePractice"),
    );
    const learner = supporting.find(
      (id) => !ids.includes(id) && E.prescription(s, id, opts).sets > 0,
    );
    if (learner) ids.push(learner);
    const replaces = {
      doubleClean: "clean",
      doubleDeadlift: "swing",
      doubleSwing: "swing",
      doublePress: "press",
      doubleSquat: "squat",
      doubleClubSwingClean: "front",
      doubleClubPullover: "cast",
      doubleClubTechnicalSwipe: "cast",
    };
    for (const id of wantedPairs) {
      const base = replaces[id],
        parents = E.MOVES[id].practicePrereqs || [];
      if (
        (seen(id) || (base && E.stateFor(s, base, opts).phase === "ready")) &&
        parents.every((p) => E.practiceEvidence(s, p, opts).ready) &&
        pairedCapacity(s, id, E.prescription(s, id, opts).weight, opts) &&
        E.prescription(s, id, opts).sets > 0
      ) {
        const at = ids.findIndex(
          (x) => x === base || DEVELOPMENT.some((d) => d.id === x && d.base === base),
        );
        if (at >= 0) ids.splice(at, 1);
        if (id === "doubleSwing") {
          const previous = ids.indexOf("doubleDeadlift");
          if (previous >= 0) ids.splice(previous, 1);
        }
        ids.push(id);
      }
    }
    // One developing task and one least-recent maintenance candidate. Variants
    // share the foundational slot; actual histories never share progression credit.
    const extra = teaching.primary ? { id: teaching.primary } : null;
    if (extra && !ids.includes(extra.id)) ids.push(extra.id);
    const projectedLast = (id) => projected.findLast((x) => x.ids.includes(id));
    const last = (id) => {
      const x =
        projectedLast(id) ||
        past.findLast((x) => (x.items || []).some((y) => y.id === id && y.actualSets > 0));
      return x ? day(x.date) : -Infinity;
    };
    const older = [...teaching.attempts.keys()]
      .filter(
        (id) =>
          BASE.includes(id) &&
          requested(s, id) &&
          !E.MOVES[id].complex &&
          !ids.includes(id) &&
          id !== extra?.id &&
          !(
            GETUP_ROUTE.includes(id) &&
            GETUP_ROUTE.indexOf(id) < GETUP_ROUTE.indexOf(teaching.variants.get("getup"))
          ),
      )
      .sort((a, b) => last(a) - last(b));
    const upcoming = DEVELOPMENT.find(
      (d) =>
        requested(s, d.id) &&
        !teaching.attempts.has(d.id) &&
        d.parents.every(
          (parent) => E.records(s, parent, opts).filter(E.progressionCredit).length >= 2,
        ),
    );
    const developmentSupport = upcoming ? E.supportingMoves(s, [upcoming.id], opts) : [];
    const requiredSupport = [
        ...new Set([...developmentSupport, ...E.supportingMoves(s, ids, opts)]),
      ],
      upkeep = [
        ...new Set([
          ...requiredSupport,
          ...E.supportingMoves(s, older.slice(0, 1), opts),
          ...older,
        ]),
      ];
    const maintenance = upkeep.find(
      (id) =>
        (requested(s, id) ||
          (requiredSupport.includes(id) &&
            active(id) &&
            !E.MOVES[id].bodyweight &&
            E.availableWorkingLoads(s, id).length > 0)) &&
        !ids.includes(id) &&
        E.prescription(s, id, opts).sets > 0 &&
        E.stateFor(s, id, opts).weight > 0,
    );
    if (maintenance) ids.push(maintenance);
    ids.sort((a, b) => last(a) - last(b) || BASE.indexOf(a) - BASE.indexOf(b));
    // Finish one short return/qualification follow-up rather than endlessly
    // rotating a clean reduced return behind unrelated work. No credit is inferred.
    const followup = ids.find((id) => {
      if (projectedLast(id) || !teaching.attempts.has(id) || E.prescription(s, id, opts).sets < 1)
        return false;
      const lastOwn = E.records(s, id, opts).at(-1);
      if (!lastOwn || lastOwn.actualSets < 1 || lastOwn.quality !== "clean" || lastOwn.pain)
        return false;
      const e = practice(id);
      return e.recent && e.count < e.required;
    });
    const repair = maintenance && requiredSupport.includes(maintenance) ? maintenance : followup;
    if (repair) {
      const at = ids.indexOf(repair);
      if (at >= 0) ids.splice(at, 1);
      ids.unshift(repair);
    }
    const initialComplex = new Map();
    if (pref.useComplexes !== false)
      for (const [id, m] of Object.entries(E.MOVES))
        if (m.complex && enabled(s, id) && !seen(id) && E.stateFor(s, id, opts).weight <= 0) {
          const parents = m.practicePrereqs || m.sequence || [];
          if (!parents.length || !parents.every((p) => E.practiceEvidence(s, p, opts).ready))
            continue;
          const ceiling = Math.min(
              ...parents.map((p) =>
                Math.min(
                  E.stateFor(s, p, opts).weight,
                  E.practiceEvidence(s, p, opts).controlledWeight || 0,
                ),
              ),
            ),
            loads = E.availableWorkingLoads(s, id).filter((w) => w <= ceiling);
          if (!loads.length) continue;
          const weight = Math.min(...loads);
          const trial = E.setInitialLoad(s, id, weight);
          if (E.prescription(trial, id, opts).sets > 0) {
            s = trial;
            initialComplex.set(id, { id, type: "initialLoad", weight });
          }
        }
    // Completing a cycle is not a perpetual scheduling override. Prioritize an
    // actual next action; otherwise keep the alternating foundation/skill turns.
    if (
      extra &&
      ((teaching.pending === extra.id && !projectedLast(extra.id)) ||
        turn % 2 === 1 ||
        nextPrescription(s, extra.id, opts).action)
    ) {
      const at = ids.indexOf(extra.id);
      if (at >= 0) ids.splice(at, 1);
      ids.unshift(extra.id);
    }
    const pairedGrind = [
      teaching.variants.get("clean"),
      teaching.variants.get("press"),
      extra?.id,
    ].some((id) => ["doubleClean", "doublePress"].includes(id));
    const coreCleanPress =
      !pairedGrind &&
      enabled(s, "complexCleanPress") &&
      E.stateFor(s, "complexCleanPress", opts).weight > 0 &&
      E.prescription(s, "complexCleanPress", opts).sets > 0;
    if (coreCleanPress) {
      for (const id of ["clean", "press"]) {
        const at = ids.indexOf(id);
        if (at >= 0) ids.splice(at, 1);
      }
      if (!ids.includes("complexCleanPress")) ids.push("complexCleanPress");
    }
    const custom = Object.entries(E.MOVES)
      .filter(
        ([id, m]) =>
          m.custom &&
          enabled(s, id) &&
          m.practicePrereqs.every(
            (p) => E.practiceEvidence(s, p, { ...opts, forMovement: id }).ready,
          ) &&
          E.prescription(s, id, opts).sets > 0 &&
          E.stateFor(s, id, opts).weight > 0,
      )
      .map(([id]) => ({ id, ready: true }));
    const options =
      pref.useComplexes === false
        ? []
        : [
            ...custom,
            ...E.complexityOptions(
              {
                ...s,
                trainingPreferences: {
                  ...pref,
                  useKb: pref.useKb !== false || pref.useDoubleKb === true,
                },
              },
              opts,
            ),
          ].filter(
            (x) => x.ready && enabled(s, x.id) && !(coreCleanPress && x.id === "complexCleanPress"),
          );
    if (options.length > 1) {
      const lastComplex = past
          .flatMap((x) => x.items || [])
          .findLast((r) => r.actualSets > 0 && options.some((x) => x.id === r.id)),
        current = lastComplex && options.find((x) => x.id === lastComplex.id);
      let rotate = false;
      if (current) {
        const own = E.records(s, current.id, opts).filter((r) => r.actualSets > 0),
          a = own.at(-1),
          b = own.at(-2);
        rotate =
          (!!b && E.progressionCredit(a) && a.weight > b.weight) ||
          (E.advancementReview(s, current.id, opts).eligible &&
            !nextPrescription(s, current.id, opts).action);
      }
      options.sort((a, b) =>
        current && !rotate
          ? Number(b.id === current.id) - Number(a.id === current.id)
          : last(a.id) - last(b.id),
      );
      options.splice(1);
    }
    if (options.length && turn % 3 === 2) {
      options.sort((a, b) => last(a.id) - last(b.id));
      ids.unshift(options[0].id);
    }
    // Conditioning is an emphasis within the same coach, not a competing program.
    // One eligible conditioning task every other workout; other slots retain basics.
    const tomorrow = new Date((today + 1) * 86400000).toISOString().slice(0, 10),
      schedule = E.trainingSchedule(s),
      snatchWindow =
        schedule.mode === "flexible"
          ? E.weeklyTrainingLimit(s) <= 3
          : !E.isTrainingDay(s, tomorrow, [...projected.map((x) => x.date), opts.now]);
    const conditioning = (mix.due || budget.total === 30) && opts.readiness !== "low";
    const conditioningIds = new Set(["snatch", ...options.map((x) => x.id)]);
    let conditioningCompanion = null;
    const lastConditioningMain = (id) => {
      const forecast = projected.findLast((x) => x.conditioningMain === id),
        actual = past.findLast(
          (x) =>
            x.plan?.coach?.conditioningMain === id &&
            (x.items || []).some((r) => r.id === id && r.actualSets > 0),
        );
      return forecast ? day(forecast.date) : actual ? day(actual.date) : -Infinity;
    };
    if (conditioning) {
      const candidates = [
        ...(snatchWindow &&
        enabled(s, "snatch") &&
        seen("snatch") &&
        E.prescription(s, "snatch", opts).sets > 0
          ? ["snatch"]
          : []),
        ...options.map((x) => x.id),
      ].filter(
        (id) =>
          (!E.requiresGripRest(id) || snatchWindow) &&
          ["volume", "density", "milestone", "reentry", "recovery", "rebuild", "deload"].includes(
            E.prescription(s, id, opts).mode,
          ),
      );
      if (
        !candidates.length &&
        budget.total === 30 &&
        (practice("swing").ready ||
          (familiarFoundations(s, opts).includes("swing") && familiarAllowed(s, "swing", opts))) &&
        enabled(s, "swing")
      )
        candidates.push("swing");
      candidates.sort(
        (a, b) => lastConditioningMain(a) - lastConditioningMain(b) || last(a) - last(b),
      );
      if (candidates.length) {
        conditioningMain = candidates[0];
        conditioningCompanion =
          budget.total > 30 ? candidates.find((id) => id !== conditioningMain) : null;
        sessionKind = "conditioning";
        ids.unshift(conditioningMain);
      }
    }
    if (conditioningMain) {
      const primary = E.MOVES[conditioningMain],
        aux = (primary.sequence || []).some((x) => E.MOVES[x]?.family === "press")
          ? ["row", "squat", "cast"]
          : ["squat", "getup", "cast", "row"];
      const companion =
        conditioningCompanion ||
        aux.find(
          (id) =>
            id !== conditioningMain &&
            enabled(s, id) &&
            !primary.sequence?.includes(id) &&
            E.prescription(s, id, opts).sets > 0,
        );
      if (companion) ids.splice(1, 0, companion);
    }
    const strengthTurn =
        past.filter((x) => x.plan?.coach?.kind !== "conditioning").length +
        projected.filter((x) => x.kind !== "conditioning").length,
      pair = strengthTurn % 2 === 0 ? "A" : "B";
    if (!conditioningMain) {
      const variant = (base) =>
        extra && DEVELOPMENT.some((d) => d.id === extra.id && d.base === base)
          ? extra.id
          : teaching.variants.get(base) || base;
      const primaryA = [variant("swing"), variant("getup")],
        primaryB = coreCleanPress
          ? ["complexCleanPress", variant("squat")]
          : [variant("clean"), variant("press"), variant("squat")];
      const wantedPair = pair === "A" ? primaryA : primaryB,
        eligiblePair = wantedPair.filter(
          (id) =>
            requested(s, id) &&
            E.prescription(s, id, opts).sets > 0 &&
            E.stateFor(s, id, opts).weight > 0,
        ),
        repairPair = E.supportingMoves(s, wantedPair, opts)
          .filter(
            (id) =>
              active(id) &&
              E.prescription(s, id, opts).sets > 0 &&
              E.stateFor(s, id, opts).weight > 0,
          )
          .at(-1),
        clubs = ids.filter((id) => E.MOVES[id].gear === "club").sort((a, b) => last(a) - last(b));
      if (repairPair && !eligiblePair.includes(repairPair)) eligiblePair.push(repairPair);
      if (eligiblePair.length >= 2) {
        const offset = Math.floor(strengthTurn / 2) % eligiblePair.length;
        eligiblePair.push(...eligiblePair.splice(0, offset));
      }
      eligiblePair.sort(
        (a, b) =>
          Number(
            past.some(
              (x) =>
                today - day(x.date) < 2 &&
                (x.items || []).some((r) => r.actualSets > 0 && repeatedTask(r.id, a)),
            ),
          ) -
          Number(
            past.some(
              (x) =>
                today - day(x.date) < 2 &&
                (x.items || []).some((r) => r.actualSets > 0 && repeatedTask(r.id, b)),
            ),
          ),
      );
      const order =
          clubs.length && eligiblePair.length && strengthTurn % 3 === 2
            ? [clubs[0], ...eligiblePair]
            : eligiblePair,
        opposite = new Set(pair === "A" ? primaryB : primaryA),
        tail = eligiblePair.length ? ids.filter((id) => !opposite.has(id)) : ids;
      ids.splice(0, ids.length, ...new Set([...order, ...clubs, ...tail]));
    }
    const retentionCandidates = !conditioningMain
        ? ["snatch", ...options.map((x) => x.id)]
            .filter(
              (id) =>
                (id !== "snatch" || snatchWindow) &&
                enabled(s, id) &&
                E.records(s, id, opts).filter(E.progressionCredit).length >= 2 &&
                today - last(id) >= Math.max(3, (s.trainingDefaults?.reentryDays ?? 14) - 4) &&
                E.prescription(s, id, opts).sets > 0,
            )
            .sort((a, b) => last(a) - last(b))
        : [],
      retentionCandidate = retentionCandidates[0] || null;
    if (retentionCandidate) ids.splice(Math.min(1, ids.length), 0, retentionCandidate);
    const breadth = BASE.filter((id) => practice(id).ready).length;
    const beginner =
      (pref.experience || (!past.length ? "beginner" : "familiar")) === "beginner" && breadth < 3;
    const limit = beginner ? 2 : budget.total <= 30 ? 2 : budget.total <= 45 ? 3 : 4;
    for (const id of [...new Set(ids)]) {
      if (items.length >= limit) break;
      if (E.requiresGripRest(id) && !snatchWindow) continue;
      if (
        conditioning &&
        conditioningIds.has(id) &&
        items.some((x) => conditioningIds.has(x.id)) &&
        (budget.total <= 30 || items.filter((x) => conditioningIds.has(x.id)).length >= 2)
      )
        continue;
      if (familiarFoundations(s, opts).includes(id) && !familiarAllowed(s, id, opts)) continue;
      const m = E.MOVES[id],
        pattern = (key) => DEVELOPMENT.find((d) => d.id === key)?.base || key;
      if (items.some((x) => pattern(x.id) === pattern(id))) continue;
      if (
        m.gear === "kb" &&
        items.some((x) => E.MOVES[x.id].gear === "kb" && repeatedTask(x.id, id))
      )
        continue;
      if (
        items.some(
          (x) => x.id === id || E.MOVES[x.id].sequence?.includes(id) || m.sequence?.includes(x.id),
        )
      )
        continue;
      // Repeated demands on consecutive days become reduced, non-advancing work.
      const overlap =
        past.some(
          (x) =>
            today - day(x.date) < 2 &&
            (x.items || []).some((y) => y.actualSets > 0 && repeatedTask(y.id, id)),
        ) ||
        projected.some(
          (x) => today - day(x.date) < 2 && x.ids.some((previous) => repeatedTask(previous, id)),
        );
      const doseOpts = { ...opts, readiness: overlap ? "low" : opts.readiness },
        shortMain = id === conditioningMain && budget.total === 30;
      let current =
          id === maintenance || shortMain || id === retentionCandidate
            ? { rx: E.prescription(s, id, doseOpts), action: null }
            : nextPrescription(s, id, doseOpts),
        rx = current.rx;
      const available = budget.main - used - transition(items.at(-1));
      if (id === retentionCandidate) {
        rx = fitDose(rx, Math.min(6, available), "supportingDose");
        current = { rx, action: null };
      } else if (shortMain) {
        rx = fitDose(
          rx,
          Math.min(6, available),
          "conditioningDose",
          id === "swing" && rx.reps <= 20,
        );
        current = { rx, action: null };
      } else if (
        items.length &&
        cost(rx) > available &&
        (conditioningMain ||
          id === maintenance ||
          [
            "press:squat",
            "squat:press",
            "complexCleanPress:squat",
            "swing:getup",
            "getup:swing",
          ].includes(items[0].id + ":" + id))
      ) {
        rx = fitDose(E.prescription(s, id, doseOpts), available, "supportingDose");
        current = { rx, action: null };
      }
      if (rx.sets < 1 || (!m.bodyweight && rx.weight <= 0)) {
        blocked.push({
          id,
          reason: rx.weight <= 0 ? "Choose a familiar owned starting load." : rx.reason,
        });
        continue;
      }
      const required = cost(rx) + transition(items.at(-1));
      if (used + required > budget.main + 1e-8) {
        timeBlocked.push({
          id,
          role:
            id === maintenance ? "maintenance" : id === extra?.id ? "development" : "foundation",
          requiredMainMinutes: cost(rx),
          minimumTotalMinutes: Math.ceil(cost(rx) + budget.warmup + budget.cooldown),
          cannotFitAlone: cost(rx) > budget.main,
        });
        continue;
      }
      items.push(
        E.MOVES[id].bodyweight || !enabled(s, id)
          ? { ...rx, role: "primer" }
          : id === maintenance || id === retentionCandidate
            ? { ...rx, role: "maintenance" }
            : rx,
      );
      used += required;
      if (methodActions.has(id)) actions.push(methodActions.get(id));
      if (initialComplex.has(id)) actions.push(initialComplex.get(id));
      if (current.action) actions.push(current.action);
    }
    if (conditioningMain && !items.some((x) => x.id === conditioningMain)) {
      sessionKind = "strength";
      conditioningMain = null;
    }
    if (items.length && !items.some((x) => !E.MOVES[x.id].bodyweight)) {
      items.length = 0;
      actions.length = 0;
      used = 0;
    }
    return result();
  }
  function prepare(s, p, opts = {}) {
    E.useState?.(s);
    opts = { ...opts, now: iso(opts.now) };
    opts.readiness ??= E.readinessFor(s, opts.now);
    let next = s;
    const touched = new Set(),
      initialLoads = new Set();
    for (const a of p.coach?.actions || []) {
      if (!p.items.some((x) => x.id === a.id))
        throw Error("Progression action must belong to prescribed work");
      touched.add(a.id);
      if (a.type === "method") next = applyMethod(next, a.id, a.profile, opts);
      else if (a.type === "density") next = E.chooseCycle(next, a.id, "density", opts);
      else if (a.type === "load") next = selectOfferedLoad(next, a.id, a.weight, opts);
      else if (a.type === "wave")
        next = prepareWave(next, a.id, a.lightWeight, a.heavyWeight, opts);
      else if (a.type === "initialLoad") {
        next = E.setInitialLoad(next, a.id, a.weight);
        initialLoads.add(a.id);
      } else throw Error("Unknown coach action");
    }
    for (const id of touched) {
      const written = p.items.find((x) => x.id === id),
        expected = E.prescription(next, id, {
          ...opts,
          readiness: written.mode === "recovery" ? "low" : opts.readiness,
        }),
        comparison =
          written.mode === "time-fit" && (written.conditioningDose || written.supportingDose)
            ? { ...written, ...written.cycleTarget }
            : written;
      if (
        ["weight", "sets", "reps", "rest", "profile", "policyKey"].some(
          (k) => comparison[k] !== expected[k],
        )
      )
        throw Error("Coach action disagrees with the written method");
    }
    return next;
  }
  // A manual lower load is not earned progression. Begin a fresh comparison and
  // retain every original prescription/actual; never re-award an old lower cycle.
  function recordedLoads(s, sessionId, opts = {}) {
    E.useState?.(s);
    const session = s.sessions.find((x) => x.id === sessionId);
    if (!session) return s;
    let next = s;
    for (const r of session.items || []) {
      const rx = r.prescription,
        m = E.MOVES[r.id];
      if (
        !rx ||
        !m ||
        m.bodyweight ||
        r.quality !== "clean" ||
        r.pain ||
        r.setupChanged ||
        r.actualSets < rx.sets ||
        rx.sets < 1
      )
        continue;
      const sets = (r.sets || []).filter((x) => x.done && !x.skipped),
        owned = E.availableWorkingLoads(next, r.id);
      if (
        sets.length < rx.sets ||
        !sets.every(
          (x) =>
            owned.includes(Number(x.weight)) &&
            Number(x.weight) <= rx.weight &&
            E.completeRecord(
              { ...rx, sets: 1, weight: Number(x.weight), sourceParameters: null },
              [x],
              r.quality,
              false,
            ).performed,
        )
      )
        continue;
      const weight = Math.min(...sets.map((x) => Number(x.weight)));
      if (!(weight < rx.weight)) continue;
      // An immutable older draft may still be logged, but cannot rewrite a newer
      // method or already-selected reference from unrelated actual weights.
      const current = E.stateFor(next, r.id, opts);
      if ((rx.policyKey || "legacy-v1") !== current.policy.key || rx.weight !== current.weight)
        continue;
      if (E.policyFor(r.id, next).profile === "wave") {
        const previous = { ...next.programming[r.id] };
        let light, heavy;
        if (r.track === "heavy") {
          heavy = weight;
          light = Math.max(0, ...owned.filter((x) => x < heavy));
        } else {
          light = weight;
          heavy = Math.min(
            Infinity,
            ...owned.filter((x) => x > light && x <= previous.heavyWeight),
          );
        }
        const config =
          light > 0 && Number.isFinite(heavy)
            ? { ...previous, lightWeight: light, heavyWeight: heavy }
            : { profile: "legacy" };
        next = {
          ...next,
          programmingArchive: [
            ...(next.programmingArchive || []),
            { id: r.id, date: iso(opts.now), reason: "Manual lower-load work", config: previous },
          ],
        };
        next = E.configureMovement(next, r.id, config);
      }
      const known = E.records(next, r.id),
        anchor = known.at(-1)?._key || "__start__";
      next = {
        ...next,
        weights: { ...next.weights, [r.id]: weight },
        nextWeights: { ...next.nextWeights, [r.id]: weight },
        loadResetAfter: { ...next.loadResetAfter, [r.id]: anchor },
        loadComparisonStarts: {
          ...next.loadComparisonStarts,
          [r.id]: { anchor, from: iso(opts.now), priorKeys: known.map((x) => x._key) },
        },
      };
    }
    return next;
  }
  // Inventory edits never imply earned progress. Require an explicit familiar
  // replacement and retain the old method configuration for recoverability.
  // #557 explicitly rejects a universal numerical get-up load rule. The completed
  // cycle permits a user review, never inferred confidence or an automatic jump.
  function contextualLoadReview(s, id, opts = {}) {
    E.useState?.(s);
    opts = { ...opts, now: iso(opts.now) };
    opts.readiness ??= E.readinessFor(s, opts.now);
    const m = E.MOVES[id];
    if (!m || !enabled(s, id) || E.trainingPaused(s, opts.now) || opts.readiness === "low")
      return null;
    const profile = E.policyFor(id, s).profile;
    if (profile === "wave") {
      const r = waveReview(s, id, opts);
      return r && !r.lightWeight && r.options.length
        ? {
            id,
            currentWeight: r.currentHeavy,
            options: r.options,
            profile,
            reason:
              "Keep the familiar light load at " +
              r.currentLight +
              " " +
              m.unit +
              ". A larger heavy-load step requires your explicit control review.",
          }
        : null;
    }
    if (!E.advancementReview(s, id, opts).eligible) return null;
    const st = E.stateFor(s, id, opts);
    const contextual = ["getup", "getupDrill", "clubIntermediate"].includes(profile);
    if (
      !contextual &&
      ((st.policy.density && st.stagePhase === "volume") ||
        E.loadOptions(offerState(s, id), id, opts).length)
    )
      return null;
    const options = E.availableWorkingLoads(s, id).filter((w) => w > st.weight);
    return options.length
      ? {
          id,
          currentWeight: st.weight,
          options,
          profile,
          reason:
            profile === "getup"
              ? "A completed time goal cannot establish structural control or confidence for a heavier get-up."
              : contextual
                ? "A completed cycle does not certify technique, transitions or control at another load."
                : "This owned increment is larger than the automatic step. Only select a load you already control; maintaining the current load remains appropriate.",
        }
      : null;
  }
  function chooseContextualLoad(s, id, weight, opts = {}) {
    if (s.workoutDraft)
      throw Error("Finish or discard the active workout before changing its working weight");
    if (opts.confirmedControl !== true)
      throw Error("Confirm familiar controlled practice at the chosen load");
    const review = contextualLoadReview(s, id, opts);
    if (!review)
      throw Error("Record a current controlled endpoint and resolve recovery before load review");
    if (!review.options.includes(weight))
      throw Error("Choose a familiar owned heavier load, or keep the current weight");
    if (review.profile === "wave") {
      const wave = waveReview(s, id, opts);
      return E.validateBackup(prepareWave(s, id, wave.currentLight, weight, opts));
    }
    const known = E.records(s, id),
      anchor = known.at(-1)?._key || "__start__";
    return E.validateBackup({
      ...s,
      weights: { ...s.weights, [id]: weight },
      nextWeights: { ...s.nextWeights, [id]: weight },
      loadResetAfter: { ...s.loadResetAfter, [id]: anchor },
      loadComparisonStarts: {
        ...s.loadComparisonStarts,
        [id]: { anchor, from: iso(opts.now), priorKeys: known.map((x) => x._key) },
      },
    });
  }
  function loadReview(s, id, opts = {}) {
    E.useState?.(s);
    const m = E.MOVES[id];
    if (!m || m.bodyweight || !active(id)) return null;
    const p = s.trainingPreferences || {};
    if (m.gear === "club" && p.clubRole === "warmup") return null;
    if (
      m.gear === "kb"
        ? m.pair
          ? p.useDoubleKb !== true
          : p.useKb === false
        : m.clubPair
          ? p.useDoubleClub !== true
          : p.useClub === false
    )
      return null;
    if (m.custom && !s.customComplexes?.some((x) => x.id === id && x.enabled)) return null;
    if (
      !BASE.includes(id) &&
      !m.complex &&
      !E.records(s, id).some((x) => x.actualSets > 0) &&
      !(PAIRS.includes(id) && E.prerequisites(s, id, opts).length === 0)
    )
      return null;
    const st = E.stateFor(s, id, opts),
      owned = E.availableWorkingLoads(s, id),
      policy = st.policy;
    const missing =
      policy.profile === "wave"
        ? [policy.config.lightWeight, policy.config.heavyWeight].filter((w) => !owned.includes(w))
        : st.weight > 0 && !owned.includes(st.weight)
          ? [st.weight]
          : [];
    return missing.length
      ? {
          id,
          currentWeight: st.weight,
          missing: [...new Set(missing)],
          options: owned,
          held: !!st.hold,
          profile: policy.profile,
        }
      : null;
  }
  function replaceLoad(s, id, weight, opts = {}) {
    if (s.workoutDraft)
      throw Error("Finish or discard the active workout before changing its working weight");
    const review = loadReview(s, id, opts);
    if (!review) throw Error("The working load is still available");
    if (review.held) throw Error("Resolve the pain review before changing a working load");
    if (!review.options.includes(weight)) throw Error("Choose a familiar owned replacement load");
    let next = s;
    if (review.profile === "wave") {
      // Do not invent a new heavy/light pair or infer a new maximum from ownership.
      const previous = { ...s.programming[id] };
      next = {
        ...s,
        programmingArchive: [
          ...(s.programmingArchive || []),
          {
            id,
            date: iso(opts.now),
            reason: "Unavailable heavy/light inventory",
            config: previous,
          },
        ],
      };
      next = E.configureMovement(next, id, { profile: "legacy" });
    }
    const known = E.records(s, id),
      anchor = known.at(-1)?._key || "__start__";
    next = {
      ...next,
      weights: { ...next.weights, [id]: weight },
      nextWeights: { ...next.nextWeights, [id]: weight },
      loadResetAfter: { ...next.loadResetAfter, [id]: anchor },
      loadComparisonStarts: {
        ...next.loadComparisonStarts,
        [id]: { anchor, from: iso(opts.now), priorKeys: known.map((x) => x._key) },
      },
    };
    return E.validateBackup(next);
  }
  // Validate equipment, familiarity and starting loads while preserving earned training history.
  function configure(s, c) {
    E.useState?.(s);
    const unique = (xs) => [...new Set(xs)].sort((a, b) => a - b),
      valid = (xs) => Array.isArray(xs) && xs.every((x) => Number.isFinite(x) && x > 0 && x <= 100);
    for (const key of ["kb", "pairs", "club", "clubPairs"])
      if (!valid(c[key])) throw Error("Enter positive owned loads up to 100 in the stated units");
    if (c.pairs.some((x) => !c.kb.includes(x)) || c.clubPairs.some((x) => !c.club.includes(x)))
      throw Error("Matched pair weights must also be owned single-tool loads");
    if (
      !["beginner", "familiar", "experienced"].includes(c.experience) ||
      !Number.isInteger(c.daysPerWeek) ||
      c.daysPerWeek < 1 ||
      c.daysPerWeek > 7
    )
      throw Error("Choose experience and 1–7 training days");
    if (
      c.conditioningShare !== undefined &&
      (!Number.isInteger(c.conditioningShare) ||
        c.conditioningShare < 0 ||
        c.conditioningShare > 100)
    )
      throw Error("Choose a conditioning share from 0 to 100");
    E.timeBudget(c.minutes);
    const schedule = E.updatedTrainingSchedule(s, c.daysPerWeek, c.schedule);
    const clubRole = c.clubRole ?? s.trainingPreferences?.clubRole ?? "training",
      coachGoal = c.coachGoal ?? s.trainingPreferences?.coachGoal ?? "balanced",
      clubWarmup = c.clubWarmup ??
        s.trainingPreferences?.clubWarmup ?? { weight: 0, confirmed: false };
    if (
      !["training", "warmup"].includes(clubRole) ||
      !["balanced", "conditioning"].includes(coachGoal)
    )
      throw Error("Choose a training emphasis and one club role");
    if (clubRole === "warmup" && !c.useKb && !c.useDoubleKb)
      throw Error("Choose a kettlebell training option when clubs are warmup only");
    if (
      clubRole === "warmup" &&
      clubWarmup.weight > 0 &&
      (!clubWarmup.confirmed || !c.club.includes(clubWarmup.weight))
    )
      throw Error("Confirm a familiar easy owned club load, or use unloaded preparation");
    const familiar = c.familiarFoundations;
    if (
      familiar !== undefined &&
      (!Array.isArray(familiar) ||
        new Set(familiar).size !== familiar.length ||
        familiar.some((id) => !FOUNDATIONS.some((f) => f.id === id)))
    )
      throw Error("Choose supported single-tool foundational movements");
    let skills = { ...s.skills };
    if (familiar !== undefined) {
      const old = s.trainingPreferences?.familiarFoundations || [],
        selected = new Set(
          FOUNDATIONS.filter((f) => familiar.includes(f.id)).flatMap((f) => f.skills),
        );
      for (const key of FOUNDATIONS.filter((f) => old.includes(f.id)).flatMap((f) => f.skills))
        if (!selected.has(key)) skills[key] = false;
      for (const key of selected) skills[key] = true;
    }
    let next = {
      ...s,
      skills,
      equipment: {
        ...s.equipment,
        kb: unique(c.kb),
        pairs: unique(c.pairs),
        club: unique(c.club),
        clubPairs: unique(c.clubPairs),
        maxKbKg: Math.max(1, ...c.kb),
        maxClubLb: Math.max(1, ...c.club),
      },
      defaultMinutes: c.minutes,
      trainingPreferences: {
        ...s.trainingPreferences,
        ...(familiar !== undefined ? { familiarFoundations: familiar.slice() } : {}),
        ...(c.conditioningShare !== undefined ? { conditioningShare: c.conditioningShare } : {}),
        ...(c.warmupKb !== undefined ? { warmupKb: c.warmupKb } : {}),
        experience: c.experience,
        daysPerWeek: c.daysPerWeek,
        ...(schedule !== undefined ? { schedule } : {}),
        clubRole,
        coachGoal,
        clubWarmup,
        useKb: c.useKb,
        useClub: c.useClub,
        useDoubleKb: c.useDoubleKb,
        useDoubleClub: c.useDoubleClub,
        focus: "balanced",
        skillSessions: false,
        useBodyweight: false,
      },
    };
    for (const [id, m] of Object.entries(E.MOVES))
      if (
        active(id) &&
        !m.bodyweight &&
        !m.complex &&
        !E.records(next, id).some((x) => x.actualSets > 0) &&
        E.stateFor(next, id).weight <= 0
      ) {
        const load = m.gear === "kb" ? c.startKb : c.startClub;
        if (load > 0 && E.availableWorkingLoads(next, id).includes(load))
          next = E.setInitialLoad(next, id, load);
      }
    if (c.startingLoads !== undefined) {
      if (!c.startingLoads || typeof c.startingLoads !== "object" || Array.isArray(c.startingLoads))
        throw Error("Choose per-movement starting loads");
      for (const [id, weight] of Object.entries(c.startingLoads)) {
        if (!FOUNDATIONS.some((f) => f.id === id) || !Number.isFinite(weight) || weight < 0)
          throw Error("Invalid movement starting load");
        if (weight === 0) {
          if (!E.records(next, id).some((r) => r.actualSets > 0)) {
            const weights = { ...next.weights },
              nextWeights = { ...next.nextWeights };
            delete weights[id];
            delete nextWeights[id];
            next = { ...next, weights, nextWeights };
          }
          continue;
        }
        if (!E.availableWorkingLoads(next, id).includes(weight))
          throw Error("Starting load must be owned: " + E.MOVES[id].name);
        if (E.records(next, id).some((r) => r.actualSets > 0)) {
          if (E.stateFor(next, id).weight !== weight)
            throw Error("Review established working loads on Train");
          continue;
        }
        next = {
          ...next,
          weights: { ...next.weights, [id]: weight },
          nextWeights: { ...next.nextWeights, [id]: weight },
        };
      }
    }
    for (const [key, value] of Object.entries(c.confirmations || {}))
      if (Object.hasOwn(E.SKILLS, key) && typeof value === "boolean")
        next = { ...next, skills: { ...next.skills, [key]: value } };
    return E.validateBackup(next);
  }
  function calendar(C) {
    return {
      ...C,
      project: (s, now, end, opts = {}) => C.project(view(s), now, end, { ...opts, planner: plan }),
      week: (s, now, start, opts = {}) => C.week(view(s), now, start, { ...opts, planner: plan }),
      key: (s, ...args) => C.key(view(s), ...args),
    };
  }
  function notebook(N) {
    return { ...N, cycle: (s, ...args) => N.cycle(view(s), ...args) };
  }
  return {
    FOUNDATIONS,
    familiarFoundations,
    pairedCapacity,
    conditioningShare,
    snatchCyclePreference,
    mixPosition,
    focusBreakdown,
    trainingEnabled: (s, id) => {
      E.useState?.(s);
      return enabled(s, id);
    },
    DEVELOPMENT,
    development,
    beginDevelopment,
    techniqueReview,
    confirmTechnique,
    active,
    modality,
    view,
    plan,
    prepare,
    recordedLoads,
    contextualLoadReview,
    chooseContextualLoad,
    loadReview,
    replaceLoad,
    configure,
    starters,
    calendar,
    notebook,
  };
});
