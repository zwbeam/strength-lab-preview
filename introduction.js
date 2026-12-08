/* Six-session orientation. Pure assessment bookkeeping, never earned progression.
 * Trial counts and spacing are Strength Lab adaptations, not Wildman protocols.
 * Kept independent of the engine so backup validation can use this schema. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.StrengthIntroduction = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const DAYS = [0, 2, 4, 7, 9, 11];
  const TASKS = [
    {
      kb: "swing",
      club: "circles",
      kbPrep: "hingePractice",
      clubPrep: "circles",
      note: "Learn the hinge; rehearse easy club circles.",
    },
    {
      kb: "squat",
      club: "cast",
      kbPrep: "bodyweightSquat",
      clubPrep: "cast",
      note: "Find a comfortable squat and a controlled two-hand shield cast.",
    },
    {
      kb: "clean",
      club: "clubInside",
      kbPrep: "deadlift",
      clubPrep: "circles",
      note: "Rehearse the rack and clean; introduce the inside circle.",
    },
    {
      kb: "press",
      club: "clubOutside",
      kbPrep: "press",
      clubPrep: "clubInside",
      note: "Practice a stable press path and the outside circle.",
    },
    {
      kb: "getup",
      club: "clubShield",
      kbPrep: "getupFloor",
      clubPrep: "cast",
      note: "Use get-up components when needed; learn the single-arm shield cast.",
    },
    {
      kb: "snatch",
      club: "circles",
      kbPrep: "hingePractice",
      clubPrep: "circles",
      note: "Assess a familiar snatch or rehearse its foundations; revisit club control.",
    },
  ];
  const ids = new Set(TASKS.flatMap((t) => [t.kb, t.club]));
  const date = (d) =>
    typeof d === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    Number.isFinite(Date.parse(d + "T12:00:00Z")) &&
    new Date(d + "T12:00:00Z").toISOString().slice(0, 10) === d;
  const add = (d, n) =>
    new Date(Date.parse(d + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10);
  function validate(i) {
    if (i === undefined) return;
    if (
      !i ||
      i.version !== 1 ||
      !["active", "complete", "skipped"].includes(i.status) ||
      !date(i.started) ||
      !Array.isArray(i.visits) ||
      i.visits.length > 6 ||
      !Array.isArray(i.trials) ||
      i.trials.length > 72
    )
      throw Error("Invalid introduction");
    if (
      Object.keys(i).some(
        (k) => !["version", "status", "started", "visits", "trials", "priorIntervals"].includes(k),
      )
    )
      throw Error("Unknown introduction field");
    if (
      i.priorIntervals != null &&
      (typeof i.priorIntervals !== "object" ||
        Array.isArray(i.priorIntervals) ||
        Object.keys(i.priorIntervals).length !== 4 ||
        ["prepare", "work", "rest", "sets"].some(
          (k) =>
            !Number.isInteger(i.priorIntervals[k]) ||
            i.priorIntervals[k] < (k === "sets" ? 1 : 0) ||
            i.priorIntervals[k] > (k === "sets" ? 100 : 3600),
        ))
    )
      throw Error("Invalid saved interval preferences");
    for (let n = 0; n < i.visits.length; n++) {
      const v = i.visits[n];
      if (
        !v ||
        v.session !== n ||
        !date(v.date) ||
        v.date < i.started ||
        (n && v.date <= i.visits[n - 1].date) ||
        !["recovered", "sore", "fatigued"].includes(v.recovery)
      )
        throw Error("Invalid introduction visit");
    }
    for (const t of i.trials) {
      if (
        !t ||
        !Number.isInteger(t.session) ||
        t.session < 0 ||
        t.session > 5 ||
        t.session > i.visits.length ||
        !ids.has(t.id) ||
        ![TASKS[t.session].kb, TASKS[t.session].club].includes(t.id) ||
        !date(t.date) ||
        t.date < i.started ||
        (i.visits[t.session] && t.date > i.visits[t.session].date) ||
        !["preparation", "target"].includes(t.variant) ||
        typeof t.familiar !== "boolean" ||
        typeof t.bothSides !== "boolean" ||
        !Number.isFinite(t.weight) ||
        t.weight < 0 ||
        t.weight > 100 ||
        !Number.isInteger(t.reps) ||
        t.reps < 0 ||
        t.reps > 5 ||
        !["controlled", "uncertain", "pain"].includes(t.technique) ||
        !["easy", "manageable", "tooHard"].includes(t.effort) ||
        typeof t.notes !== "string" ||
        t.notes.length > 1000 ||
        (t.weight > 0 && (t.variant !== "target" || !t.familiar))
      )
        throw Error("Invalid introduction trial");
    }
    if (i.status === "complete" && i.visits.length !== 6)
      throw Error("Introduction is not complete");
  }
  function painKeys(s, id) {
    return [...(s.introductionArchive || []), ...(s.introduction ? [s.introduction] : [])].flatMap(
      (i, n) =>
        i.trials
          .filter((t) => t.id === id && t.technique === "pain")
          .map((t) => "intro:" + n + ":" + i.started + ":" + i.trials.indexOf(t)),
    );
  }
  function active(s) {
    return s.introduction?.status === "active";
  }
  // An introduction is practice, not strength history, but completing one should
  // suppress an immediate repeat recommendation for an existing returner.
  function shouldRecommend(s, now) {
    if (active(s) || !date(now)) return false;
    const dates = (s.sessions || [])
      .filter((x) => x.date <= now && x.items?.some((t) => t.actualSets > 0))
      .map((x) => x.date);
    for (const i of [...(s.introductionArchive || []), ...(s.introduction ? [s.introduction] : [])])
      if (i.status === "complete") for (const v of i.visits) if (v.date <= now) dates.push(v.date);
    return dates.length > 0 && now >= add(dates.sort().at(-1), 42);
  }
  function restoredIntervals(s) {
    return s.introduction?.priorIntervals || { prepare: 10, work: 20, rest: 10, sets: 8 };
  }
  function start(s, now) {
    if (!date(now) || s.workoutDraft || (s.introductionArchive || []).length >= 100)
      throw Error("Finish the current workout before starting the introduction");
    return {
      ...s,
      ...(s.introduction
        ? { introductionArchive: [...(s.introductionArchive || []), s.introduction] }
        : {}),
      introduction: {
        version: 1,
        status: "active",
        started: now,
        visits: [],
        trials: [],
        priorIntervals: active(s)
          ? s.introduction.priorIntervals || null
          : s.intervalPreferences || null,
      },
    };
  }
  function skip(s, now) {
    const next = s.introduction || start(s, now).introduction;
    return {
      ...s,
      intervalPreferences: restoredIntervals(s),
      introduction: { ...next, status: "skipped" },
    };
  }
  function due(s) {
    const i = s.introduction;
    if (!active(s) || i.visits.length >= 6) return null;
    const n = i.visits.length;
    return [
      add(i.started, DAYS[n]),
      n
        ? add(
            i.visits[n - 1].date,
            Math.max(
              n === 3 ? 3 : 2,
              i.visits[n - 1].recovery === "fatigued"
                ? 4
                : i.visits[n - 1].recovery === "sore"
                  ? 3
                  : 2,
            ),
          )
        : i.started,
    ]
      .sort()
      .at(-1);
  }
  function tasks(s, n = s.introduction?.visits.length || 0) {
    const t = TASKS[n];
    if (!t) return [];
    const p = s.trainingPreferences || {},
      out = [];
    if (p.useKb !== false || p.useDoubleKb) out.push({ id: t.kb, prep: t.kbPrep, gear: "kb" });
    if (p.clubRole !== "warmup" && (p.useClub !== false || p.useDoubleClub))
      out.push({ id: t.club, prep: t.clubPrep, gear: "club" });
    return out;
  }
  function trial(s, t, owned) {
    validate(s.introduction);
    if (
      !active(s) ||
      t.session !== s.introduction.visits.length ||
      t.date < due(s) ||
      !tasks(s).some((x) => x.id === t.id)
    )
      throw Error("This practice is not available today");
    if (t.weight > 0 && !owned.includes(t.weight))
      throw Error("Choose an owned load, or use unloaded preparation");
    if (
      s.introduction.trials.filter((x) => x.session === t.session && x.id === t.id).length >=
      (s.defaultMinutes < 45 ? 2 : 3)
    )
      throw Error("Enough trials today. Keep this introduction easy.");
    if (
      s.introduction.trials.some(
        (x) =>
          x.session === t.session &&
          x.id === t.id &&
          (x.technique === "pain" ||
            (x.effort === "tooHard" && t.weight >= x.weight && t.weight > 0)),
      )
    )
      throw Error("Stop loaded testing for this movement today. Revisit it after recovery.");
    const next = {
      ...s,
      introduction: { ...s.introduction, trials: [...s.introduction.trials, t] },
    };
    validate(next.introduction);
    return next;
  }
  function finishVisit(s, now, recovery, prepared, cooled) {
    validate(s.introduction);
    const i = s.introduction,
      n = i?.visits.length;
    if (
      !active(s) ||
      !date(now) ||
      now < due(s) ||
      i.trials.some((t) => t.session === n && t.date > now) ||
      !prepared ||
      !cooled ||
      !tasks(s).length ||
      !tasks(s).every((t) => i.trials.some((x) => x.session === n && x.id === t.id))
    )
      throw Error("Report both practices and complete preparation/cooldown first");
    const next = {
      ...s,
      introduction: { ...i, visits: [...i.visits, { session: n, date: now, recovery }] },
    };
    validate(next.introduction);
    return next;
  }
  function recommendations(s, now) {
    validate(s.introduction);
    return [...ids]
      .filter((id) => s.introduction?.trials.some((t) => t.id === id))
      .map((id) => {
        const rows = s.introduction.trials.filter((t) => t.id === id),
          last = rows.at(-1),
          good = rows.filter(
            (t) =>
              t.variant === "target" &&
              t.familiar &&
              t.weight > 0 &&
              t.reps > 0 &&
              t.bothSides &&
              t.technique === "controlled" &&
              t.effort !== "tooHard",
          );
        const weight =
          (date(now) && now >= add(last.date, 42)) ||
          last.technique !== "controlled" ||
          !last.familiar ||
          last.weight <= 0 ||
          last.reps <= 0 ||
          !last.bothSides ||
          last.variant !== "target" ||
          last.effort === "tooHard" ||
          !good.length
            ? 0
            : Math.min(...good.map((t) => t.weight));
        return {
          id,
          weight,
          status: weight ? "provisional" : "practice",
          reason: weight
            ? "Provisional load from the lightest controlled trial; review before training."
            : "Continue learning or review a suitable load before loaded training.",
        };
      });
  }
  function complete(s, now) {
    validate(s.introduction);
    if (
      !active(s) ||
      s.introduction.visits.length !== 6 ||
      !date(now) ||
      s.introduction.visits.at(-1).date > now
    )
      throw Error("Finish the six introduction sessions first");
    return {
      ...s,
      introduction: { ...s.introduction, status: "complete" },
      intervalPreferences: restoredIntervals(s),
      resumeDate: [
        s.resumeDate || s.introduction.visits.at(-1).date,
        add(
          s.introduction.visits.at(-1).date,
          s.introduction.visits.at(-1).recovery === "fatigued" ? 4 : 3,
        ),
      ]
        .sort()
        .at(-1),
    };
  }
  function plan(s, now, minutes = 45, n = Math.min(s.introduction?.visits.length || 0, 5)) {
    const t = tasks(s, n);
    return {
      block: "abc",
      slot: 0,
      coachVersion: 1,
      day: { name: "Introduction " + (n + 1) + " of 6", ids: t.map((x) => x.id) },
      items: t.map((x) => ({
        id: x.id,
        weight: 0,
        sets: 1,
        reps: 1,
        rest: 120,
        side: 1,
        mode: "prerequisite",
        role: "introduction",
      })),
      budget: { total: minutes, warmup: 8, cooldown: 10, main: minutes - 18 },
      cap: minutes - 18,
      total: minutes,
      estimated: minutes - 18,
      held: [],
      timeBlocked: [],
      coach: { kind: "introduction", actions: [], preparationOrdinal: n },
      date: now,
    };
  }
  return {
    DAYS,
    TASKS,
    validate,
    painKeys,
    active,
    shouldRecommend,
    start,
    skip,
    due,
    tasks,
    trial,
    finishVisit,
    recommendations,
    complete,
    plan,
    add,
  };
});
