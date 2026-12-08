/* Reading guide: project training opportunities onto dates without earning progress.
 * Future entries are provisional; missed days are never fabricated sessions.
 * The coach facade injects the active workout selector. Completed sessions and other
 * logged activities remain the source of truth for marks in the calendar.
 */
/* Flexible opportunities, never a dated ledger of earned strength work. */
(function (root, factory) {
  const api = factory(
    typeof module === "object" && module.exports ? require("./engine.js") : root.StrengthEngine,
  );
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RollingCalendar = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (E) {
  "use strict";
  const TYPES = {
    mountain: "Mountain bike",
    gravel: "Gravel ride",
    road: "Road ride",
    indoor: "Indoor ride",
    hiking: "Hiking",
    swimming: "Swimming",
    skiing: "Cross-country skiing",
    kayaking: "Kayaking",
    jogging: "Jogging / running",
    walking: "Walking",
    trail: "Trail building",
    labor: "Physical labor",
    other: "Other substantial activity",
    mobility: "Mobility & movement",
  };
  const iso = (x) => new Date(x).toISOString().slice(0, 10),
    add = (d, n) => iso(Date.parse(d + "T12:00:00Z") + n * 86400000),
    diff = (a, b) =>
      Math.round((Date.parse(a + "T12:00:00Z") - Date.parse(b + "T12:00:00Z")) / 86400000);
  function monday(d) {
    return add(d, -((new Date(d + "T12:00:00Z").getUTCDay() + 6) % 7));
  }
  function count(s, now) {
    return s.sessions.filter(
      (x) =>
        (now === undefined || x.date <= now) &&
        (x.items || []).some((y) => y.actualSets > 0) &&
        (x.calendarVersion !== 1 || x.items.every((y) => y.performed === true)),
    ).length;
  }
  function key(s, i = 0, now) {
    return (
      (s.programComposition?.enabled
        ? s.programComposition.blocks.join("+")
        : s.programBlock || "abc") +
      ":" +
      (count(s, now) + i)
    );
  }
  function pause(s, now) {
    return E.trainingPaused(s, now);
  }
  // Older open clients may briefly load this module before their engine updates.
  const weeklyLimit = (s) =>
    typeof E.weeklyTrainingLimit === "function"
      ? E.weeklyTrainingLimit(s)
      : Math.min(
          s.trainingDefaults?.maxTrainingDays ?? 7,
          s.trainingPreferences?.daysPerWeek ?? 7,
          s.trainingPreferences?.focus === "strength" ? 4 : 7,
        );
  function project(s, now, end = add(now, 83), opts = {}) {
    if (s.introduction?.status === "active") {
      const I =
        typeof module === "object" && module.exports
          ? require("./introduction")
          : globalThis.StrengthIntroduction;
      if ((pause(s, now) && !s.pauseUntil) || s.introduction.visits.length >= 6) return [];
      const entries = [];
      let cursor = [now, I.due(s), s.pauseUntil || now, s.resumeDate || now].sort().at(-1);
      for (let n = s.introduction.visits.length; n < 6; n++) {
        while (
          cursor <= end &&
          (Object.values(s.calendarRestDays || {}).includes(cursor) ||
            (s.activities || []).some(
              (a) =>
                (a.status === "completed" || (a.status === "planned" && a.date >= now)) &&
                a.date <= cursor &&
                (diff(cursor, a.date) < E.activityRecovery(a) ||
                  (a.date === cursor && a.replacesStrength !== false)),
            ))
        )
          cursor = add(cursor, 1);
        if (cursor > end) break;
        entries.push({
          date: cursor,
          index: n,
          key: "introduction:" + n,
          plan: I.plan(s, cursor, opts.minutes || s.defaultMinutes || 45, n),
        });
        if (entries.length >= (opts.limit || Infinity)) break;
        cursor = add(cursor, n === 2 ? 3 : 2);
      }
      return entries;
    }
    const planner = opts.planner || E.plan,
      limit = opts.limit ?? Infinity;
    if (limit !== Infinity && (!Number.isInteger(limit) || limit < 1))
      throw Error("Choose a positive forecast limit");
    const explicit =
      typeof E.trainingSchedule === "function" && E.trainingSchedule(s).mode !== "flexible";
    const entries = [],
      days = Math.min(s.trainingPreferences?.daysPerWeek || 3, weeklyLimit(s)),
      virtual = JSON.parse(JSON.stringify(s)),
      planned = [],
      history = s.sessions
        .filter((x) => x.date <= now && (x.items || []).some((y) => y.actualSets > 0))
        .sort((a, b) => a.date.localeCompare(b.date)),
      last = history.at(-1)?.date;
    let cursor = [
        now,
        s.resumeDate || now,
        (s.paused && s.pauseUntil) || now,
        last ? add(last, explicit ? 1 : Math.max(1, Math.floor(7 / days))) : now,
      ]
        .sort()
        .at(-1),
      i = 0,
      remaining = virtual.programComposition?.blocks?.slice();
    if (s.calendarMoves?.[key(s, 0, now)])
      cursor = [cursor, s.calendarMoves[key(s, 0, now)]].sort().at(-1);
    if (pause(s, now) && !s.pauseUntil) return entries;
    for (let attempts = 0; cursor <= end && attempts < 180; attempts++, cursor = add(cursor, 1)) {
      if (pause(s, cursor)) continue;
      if (Object.values(s.calendarRestDays || {}).includes(cursor)) continue;
      if (
        planned.some(
          (x) =>
            diff(cursor, x.date) === 1 &&
            x.plan.items.some((rx) =>
              typeof E.requiresGripRest === "function"
                ? E.requiresGripRest(rx.id)
                : rx.id === "snatch",
            ),
        )
      )
        continue;
      const move = s.calendarMoves?.[key(s, i, now)];
      if (move && cursor < move) continue;
      const activeActivities = (s.activities || []).filter(
        (a) => a.status === "completed" || (a.status === "planned" && a.date >= now),
      );
      const projectedDays = [
        ...planned.map((x) => x.date),
        ...activeActivities
          .filter((a) => a.type !== "mobility" && a.replacesStrength !== false)
          .map((a) => a.date),
      ];
      if (explicit && !E.isTrainingDay(s, cursor, projectedDays) && move !== cursor) continue;
      const events = activeActivities.filter((a) => a.date === cursor),
        recent = activeActivities.some(
          (a) => a.date <= cursor && diff(cursor, a.date) < E.activityRecovery(a),
        );
      if (events.some((a) => a.replacesStrength !== false) || recent) continue;
      if (
        s.sessions.some((x) => x.date === cursor && (x.items || []).some((y) => y.actualSets > 0))
      )
        continue;
      const allDays = [...new Set([...history.map((x) => x.date), ...planned.map((x) => x.date)])];
      if (allDays.filter((d) => diff(cursor, d) >= 0 && diff(cursor, d) < 7).length >= days)
        continue;
      const planOptions = {
        projectedWorkouts: planned.map((x) => ({
          date: x.date,
          ids: x.plan.items.map((y) => y.id),
          kind: x.plan.coach?.kind,
          conditioningMain: x.plan.coach?.conditioningMain,
          conditioningShare: x.plan.coach?.conditioningShare,
        })),
        plannedIntroDays: planned
          .filter((x) => x.plan.items.some((y) => y.id === "clubInsideIntro"))
          .map((x) => x.date),
        now: cursor,
        evidenceThrough: now,
        projection: i > 0,
        projectedBlocks: s.programComposition?.coreBlock
          ? planned.map((x) => x.plan.block)
          : undefined,
        minutes:
          cursor === now && i === 0
            ? (opts.minutes ?? s.defaultMinutes ?? 45)
            : s.defaultMinutes || 45,
        readiness: cursor === now && i === 0 ? opts.readiness : "normal",
      };
      let p = planner(virtual, planOptions);
      // A temporarily blocked remainder must not freeze every ready program.
      // Restore the saved selection for ordering only; no physical work is invented.
      if (
        !p.items.length &&
        virtual.programComposition?.enabled &&
        remaining.length < s.programComposition.blocks.length
      ) {
        remaining = s.programComposition.blocks.slice();
        virtual.programComposition.blocks = remaining.slice();
        p = planner(virtual, planOptions);
      }
      if (!p.items.length) continue;
      const spacing = Math.max(
        s.trainingDefaults?.minGapDays || 0,
        s.programComposition?.enabled ? (s.programComposition.minGapDays ?? 1) : 0,
      );
      if (
        planned.some(
          (x) =>
            diff(cursor, x.date) < spacing &&
            x.plan.items.some((a) =>
              p.items.some((b) =>
                E.movementDemands(a.id).some((k) => E.movementDemands(b.id).includes(k)),
              ),
            ),
        )
      )
        continue;
      if (
        s.trainingPreferences?.beginnerSpacing &&
        planned.some(
          (x) =>
            diff(cursor, x.date) < 2 &&
            x.plan.items.some((a) => p.items.some((b) => a.id === b.id)),
        )
      )
        continue;
      const hard = (rx) => rx.track === "heavy" || rx.profile === "grind" || rx.mode === "density";
      if (
        s.programComposition?.enabled &&
        p.items.some(hard) &&
        planned.some(
          (x) =>
            diff(cursor, x.date) < (s.programComposition.hardGapDays ?? 2) &&
            x.plan.items.some(hard),
        )
      )
        continue;
      const row = {
        date: cursor,
        key: key(s, i, now),
        index: i,
        plan: p,
        provisional: i > 0 || cursor !== now,
        reason: move
          ? "Manually moved; recovery and order still apply."
          : i === 0
            ? "Next unfinished workout; missed dates never consume it."
            : "Flexible target; shifts with actual training and recovery.",
      };
      entries.push(row);
      planned.push(row);
      virtual.sessions.push({
        id: "calendar-projection-" + i,
        slot: p.slot,
        block: p.block,
        date: "9999-12-31",
        items: [],
      });
      if (virtual.programComposition?.enabled && !s.programComposition.coreBlock) {
        remaining = remaining.filter((b) => b !== p.block);
        if (!remaining.length) remaining = s.programComposition.blocks.slice();
        virtual.programComposition.blocks = remaining.slice();
      }
      i++;
      if (i >= limit) break;
      if (!explicit) cursor = add(cursor, Math.max(0, Math.floor(7 / days) - 1));
    }
    return entries;
  }
  function week(s, now, start = monday(now), opts = {}) {
    const planned = project(s, now, [add(start, 6), add(now, 6)].sort().at(-1), opts);
    return Array.from({ length: 7 }, (_, i) => {
      const date = add(start, i),
        sessions = s.sessions.filter((x) => x.date === date),
        activities = (s.activities || []).filter((a) => a.date === date),
        workout = planned.find((x) => x.date === date);
      return {
        date,
        sessions,
        activities,
        workout,
        today: date === now,
        paused: pause(s, date),
        introDone:
          !!s.introduction?.visits.some((v) => v.date === date) ||
          !!s.introductionArchive?.some((i) => i.visits.some((v) => v.date === date)),
        label: workout ? workout.plan.day.name : pause(s, date) ? "Paused" : "Recovery / flexible",
        reason: pause(s, date)
          ? "Queue frozen; activity logging is optional."
          : !workout
            ? "Rest, outside activity, or current eligibility/recovery constraints."
            : "Dates are flexible opportunities.",
      };
    });
  }
  function nextScheduledDay(s, date) {
    // Describe the following ordinary opportunity, ignoring one-time exceptions.
    const regular = { ...s, calendarRestDays: {} };
    if (E.trainingSchedule(regular).mode === "flexible")
      return add(date, Math.max(1, Math.floor(7 / (s.trainingPreferences?.daysPerWeek || 3))));
    for (let n = 1; n <= 14; n++) {
      const candidate = add(date, n);
      if (E.isTrainingDay(regular, candidate, [date])) return candidate;
    }
    return null;
  }
  function reschedule(s, queueKey, date, now, restDate = null) {
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      iso(Date.parse(date + "T12:00:00Z")) !== date ||
      date < now
    )
      throw Error("Choose today or a future date");
    if (s.workoutDraft) throw Error("Finish or discard the active workout before changing its day");
    if (restDate !== null && (restDate !== nextScheduledDay(s, date) || restDate <= date))
      throw Error("Choose the following scheduled day for this one-time rest");
    // Key by pending workout so revising a move can also undo its rest choice.
    // The rest itself is date-based and survives missing the moved workout.
    const rests = { ...s.calendarRestDays };
    delete rests[queueKey];
    if (Object.values(rests).includes(date)) throw Error("That date is already marked for rest");
    if (restDate) rests[queueKey] = restDate;
    return {
      ...s,
      calendarMoves: { ...s.calendarMoves, [queueKey]: date },
      calendarRestDays: rests,
    };
  }
  function activity(s, input) {
    const item = { ...input };
    E.validateActivity(item);
    const next = JSON.parse(JSON.stringify(s));
    const index = (next.activities || []).findIndex((x) => x.id === item.id);
    next.activities = next.activities || [];
    if (index < 0) next.activities.push(item);
    else {
      const old = next.activities[index];
      item.versions = [
        ...(old.versions || []),
        { at: new Date().toISOString(), before: { ...old, versions: undefined } },
      ];
      next.activities[index] = item;
    }
    return next;
  }
  return {
    TYPES,
    add,
    diff,
    monday,
    key,
    count,
    project,
    week,
    reschedule,
    nextScheduledDay,
    activity,
    pause,
  };
});
