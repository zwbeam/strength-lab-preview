/* Reading guide: translate prescriptions into editable workout rows and turn
 * explicit user reports back into actual-work records. Keep left/right work distinct.
 * Shortened, changed or unfinished work stays truthful rather than being rounded up
 * to the target. This presentation layer does not choose progression rules.
 */
/* Training notebook: presentation/actuals only; movement programming stays in engine.js. */
(function (root, factory) {
  const api = factory(
    typeof module === "object" && module.exports ? require("./engine.js") : root.StrengthEngine,
  );
  api.create = factory;
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.TrainingNotebook = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (E) {
  "use strict";
  const L =
    typeof module === "object" && module.exports
      ? require("./training-language")
      : globalThis.TrainingLanguage;
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const reduced = (rx) =>
    [
      "baseline",
      "recovery",
      "reentry",
      "rebuild",
      "deload",
      "time-fit",
      "review",
      "prerequisite",
    ].includes(rx.mode);
  function structure(rx) {
    if (rx.ladder)
      return (
        "Reverse ladder " +
        rx.ladder.join("–") +
        " · alternate sides at each rung · no parking within the ladder · " +
        rx.rest +
        "s rest between ladders"
      );
    return rx.roundSeconds
      ? `${rx.roundSeconds === 60 ? "Every minute (EMOM)" : `Every ${rx.roundSeconds} seconds`} · remaining round time is rest`
      : rx.profile === "hipDropTimed"
        ? `Alternating hip touches · ${rx.reps} seconds total`
        : rx.durationScope === "total"
          ? `Alternating single reps · ${rx.reps} seconds total under load`
          : rx.continuous
            ? `Continuous sets · no inter-set rest · ${rx.betweenExercises || 0}s between movements`
            : `Straight ${rx.timed ? "timed" : "rep"} sets · ${rx.rest}s rest between sets`;
  }
  // Presentation of the existing four-station preparation; no new training credit.
  function warmupMovements(s, plan, opts = {}) {
    E.useState?.(s);
    const w = E.preparationFor(s, plan, opts).warmup;
    return {
      minutes: w.minutes,
      rounds: w.rounds,
      rows: w.stations.map((x) => ({
        name: x.name,
        instructions: x.text,
        sourceId: x.sourceId || 550,
        seconds: x.seconds,
        ...(x.weight ? { weight: x.weight, unit: x.unit } : {}),
      })),
    };
  }
  function cooldownMovements(s, plan, opts = {}) {
    E.useState?.(s);
    const cool = E.preparationFor(s, plan, opts).cooldown,
      names = {
        126: "Static shin-box hold",
        130: "Sphinx",
        129: "Forward fold",
        137: "Seated twist",
        135: "Hip-flexor stretch",
        139: "Supported upper-back stretch",
        132: "Wrist and forearm stretch",
        136: "Supported hip stretch",
      };
    const row = (d) => ({
      name: names[d.sourceId] || d.label,
      sourceId: d.sourceId,
      instructions: d.text,
      seconds: d.minutes * 60,
      sides: d.sides || 1,
      secondsPerSide: (d.minutes * 60) / (d.sides || 1),
      maxSecondsPerSide: d.maxSecondsPerSide,
      note: d.note ? "Alternative for this same time slot." : "",
      alternatives: (d.alternatives || []).map(row),
    });
    return { minutes: cool.minutes, focus: cool.focus, rows: cool.stages.map(row) };
  }
  function differences(original, adjusted) {
    const lines = [];
    for (const rx of original.items) {
      const next = adjusted.items.find((x) => x.id === rx.id);
      if (!next) lines.push(`${rx.name}: deferred; not counted as completed`);
      else if (
        ["sets", "reps", "weight", "rest"].some((k) => next[k] !== rx[k]) ||
        next.mode !== rx.mode
      )
        lines.push(
          `${rx.name}: ${rx.sets} × ${rx.reps} → ${next.sets} × ${next.reps}${next.timed ? " sec" : ""}${reduced(next) ? "; reduced practice, no advancement credit" : ""}`,
        );
    }
    for (const rx of adjusted.items)
      if (!original.items.some((x) => x.id === rx.id))
        lines.push(`${rx.name}: included as eligible work that fits`);
    return lines;
  }
  function cycle(s, opts = {}) {
    const through =
      typeof opts.now === "string"
        ? opts.now
        : new Date(opts.now ?? Date.now()).toLocaleDateString("sv-SE");
    const count = s.sessions.filter((x) => x.date <= through).length,
      rows = [],
      sim = copy(s),
      span = s.programComposition?.enabled
        ? Math.max(3, s.programComposition.blocks.length)
        : Math.max(3, E.BLOCKS[s.programBlock || "abc"].days.length);
    // Only sequence placeholders are projected: never fabricate successful training,
    // future skill confirmations, dates, load increases or progression evidence.
    const offset = Math.max(0, Math.min(90, Number(opts.offset) || 0));
    for (let i = 0; i < offset + Math.min(12, span); i++) {
      const p = E.plan(sim, {
        ...opts,
        projection: i > 0,
        projectedBlocks: s.programComposition?.coreBlock
          ? rows.map((x) => x.plan.block)
          : undefined,
        minutes: s.defaultMinutes || 45,
        readiness: "normal",
      });
      rows.push({ number: count + i + 1, key: String(count + i + 1), plan: p, provisional: i > 0 });
      if (sim.programComposition?.enabled && !s.programComposition.coreBlock) {
        const ids = sim.programComposition.blocks,
          at = ids.indexOf(p.block);
        sim.programComposition.blocks = [...ids.slice(at + 1), ...ids.slice(0, at + 1)];
        // Coordinate by existing last-practiced ordering, with a separate ordering marker.
        const seen = new Set(rows.map((x) => x.plan.block));
        const remaining = ids.filter((x) => !seen.has(x));
        if (remaining.length) sim.programComposition.blocks = remaining;
        else sim.programComposition.blocks = copy(s.programComposition.blocks);
      }
      sim.sessions.push({
        id: "preview-only-" + i,
        block: p.block,
        slot: p.slot,
        date: "9999-12-31",
        items: [],
      });
    }
    return rows.slice(offset);
  }
  function adjusted(s, opts = {}) {
    const readiness = opts.readiness ?? E.readinessFor(s, opts.now);
    const original = E.plan(s, {
        now: opts.now,
        minutes: s.defaultMinutes || 45,
        readiness: "normal",
      }),
      plan = E.plan(s, {
        now: opts.now,
        minutes: opts.minutes ?? s.defaultMinutes ?? 45,
        readiness: readiness === "low" ? "low" : "normal",
      });
    return {
      original,
      plan,
      adjustments: {
        normalMinutes: s.defaultMinutes || 45,
        minutes: plan.budget.total,
        readiness,
        changes: differences(original, plan),
      },
    };
  }
  function newItems(plan) {
    return plan.items.map((rx) => ({
      id: rx.id,
      sets: Array.from({ length: rx.sets }, () => ({
        done: false,
        reps: rx.reps,
        weight: rx.weight,
        ...(rx.station
          ? {
              stationHeightCm: rx.station.heightCm,
              ...(rx.station.kind === "rowBar"
                ? { legPosition: rx.station.legPosition }
                : { stepPattern: rx.station.stepPattern }),
            }
          : {}),
      })),
      quality: "clean",
      pain: false,
    }));
  }
  // Only untouched rep-based bilateral sets can use the explicit whole-dose report.
  // A timer, completion flag or prescribed duration never supplies side counts.
  function prescribedSets(rx, item) {
    if (
      rx.side !== 2 ||
      rx.timed ||
      rx.durationScope ||
      rx.station ||
      rx.legacyTargetUnverified ||
      !Number.isInteger(rx.reps) ||
      rx.reps <= 0 ||
      item.id !== rx.id ||
      item.sets.length !== rx.sets
    )
      return [];
    return item.sets.flatMap((set, i) =>
      set.done === false &&
      set.reps === rx.reps &&
      set.weight === rx.weight &&
      Object.keys(set).every((k) => ["done", "reps", "weight"].includes(k))
        ? [i]
        : [],
    );
  }
  function confirmPrescribedSets(rx, item, opts = {}) {
    if (opts.confirmed !== true)
      throw Error("Confirm the actual prescribed work before recording sets");
    const indices = prescribedSets(rx, item);
    if (!indices.length)
      throw Error("No untouched prescribed sets remain; record changed actuals individually");
    const next = copy(item);
    for (const i of indices)
      next.sets[i] = {
        ...next.sets[i],
        done: true,
        skipped: false,
        leftReps: rx.reps,
        rightReps: rx.reps,
        bothSides: true,
        ...(rx.roundSeconds ? { roundSeconds: rx.roundSeconds, timingValid: true } : {}),
        ...(rx.continuous || rx.withinSetContinuous ? { continuous: true } : {}),
      };
    return next;
  }
  function finishItems(d, choice) {
    if (!["all", "partial"].includes(choice)) throw Error("Choose how this workout was completed");
    return d.items.map((item, i) => {
      const rx = d.plan.items[i],
        actual = copy(item);
      actual.sets.forEach((set) => {
        if (set.skipped) set.done = false;
        else if (choice === "all") {
          set.done = true;
          if (rx.side === 2 && set.bothSides === undefined) set.bothSides = true;
          if ((rx.continuous || rx.withinSetContinuous) && set.continuous === undefined)
            set.continuous = true;
          if (rx.roundSeconds && set.timingValid === undefined) set.timingValid = true;
        }
        if (
          set.done &&
          (!E.validWorkingWeight(rx.id, set.weight) || !Number.isInteger(set.reps) || set.reps <= 0)
        )
          throw Error(`Enter actual load and reps/seconds for ${rx.name}, or mark the set skipped`);
        if (
          set.done &&
          rx.station?.kind === "rowBar" &&
          (!Number.isFinite(set.stationHeightCm) ||
            set.stationHeightCm < 1 ||
            set.stationHeightCm > 250 ||
            !["bent", "straight"].includes(set.legPosition))
        )
          throw Error("Record the actual row-bar setup before saving");
        if (
          set.done &&
          rx.station?.kind === "stepPlatform" &&
          (!Number.isFinite(set.stationHeightCm) ||
            set.stationHeightCm < 1 ||
            set.stationHeightCm > 100 ||
            !["alternating", "static"].includes(set.stepPattern))
        )
          throw Error("Record the actual step-platform height and stepping pattern before saving");
        if (
          set.done &&
          rx.side === 2 &&
          (set.bothSides !== true ||
            !Number.isInteger(set.leftReps) ||
            !Number.isInteger(set.rightReps) ||
            set.leftReps <= 0 ||
            set.rightReps <= 0)
        )
          throw Error(
            `Record actual left and right repetitions and confirm both sides for ${rx.name}; the app cannot infer bilateral work`,
          );
      });
      return actual;
    });
  }
  function records(plan, items) {
    return plan.items.map((rx, i) => ({
      ...E.completeRecord(rx, items[i].sets, items[i].quality, items[i].pain),
      prescription: copy(rx),
      note: items[i].note || "",
    }));
  }
  function progressSummary(s, id, opts = {}) {
    E.useState?.(s);
    const rows = E.records(s, id, opts).filter((r) => r.actualSets > 0),
      latest = rows.at(-1);
    return {
      sessions: rows.length,
      sets: rows.reduce((n, r) => n + r.actualSets, 0),
      lastDate: latest?.date || null,
      lastWeight: latest?.weight ?? null,
      firstWeight: rows[0]?.weight ?? null,
      peakWeight: rows.length
        ? Math.max(
            ...rows.flatMap((r) =>
              Array.isArray(r.sets) && r.sets.some((x) => x.done && !x.skipped)
                ? r.sets.filter((x) => x.done && !x.skipped).map((x) => x.weight)
                : [r.weight],
            ),
          )
        : null,
      cleanPrescriptions: rows.filter((r) => E.progressionCredit(r)).length,
    };
  }
  // Read-only coaching presentation. Earned state and next prescriptions come from E.
  function workReceipt(record) {
    const m = E.MOVES[record.id],
      sets = (record.sets || []).filter((x) => x.done && !x.skipped),
      timed =
        typeof record.prescription?.timed === "boolean"
          ? record.prescription.timed
          : !!record.durationScope;
    if (!sets.length)
      return `${record.actualSets || 0} ${record.actualSets === 1 ? "set" : "sets"} · older summary`;
    const setText = sets.length + " " + (sets.length === 1 ? "set" : "sets");
    const side = m.side === 2,
      unit = timed ? "sec" : m.complex ? "sequences" : "reps";
    if (timed && record.durationScope === "total")
      return `${sets.reduce((n, x) => n + Number(x.reps || 0), 0)} sec ${sets.every((x) => x.continuous === true && x.timingValid === true) ? "total under load" : "recorded time"}`;
    if (
      side &&
      sets.every(
        (x) =>
          x.leftReps != null &&
          x.rightReps != null &&
          Number.isFinite(Number(x.leftReps)) &&
          Number.isFinite(Number(x.rightReps)),
      )
    )
      return `L ${sets.reduce((n, x) => n + Number(x.leftReps), 0)} / R ${sets.reduce((n, x) => n + Number(x.rightReps), 0)} ${unit} total · ${setText}`;
    if (side) return `${setText} · ${record.actualReps || 0} ${unit} recorded`;
    return `${sets.reduce((n, x) => n + Number(x.reps || 0), 0)} ${unit} total · ${setText}`;
  }
  function workLoad(record) {
    const m = E.MOVES[record.id];
    if (m?.bodyweight || record.bodyweight) return "Bodyweight";
    const weights = (record.sets || [])
      .filter((x) => x.done && !x.skipped && Number(x.weight) > 0)
      .map((x) => Number(x.weight));
    if (!weights.length && Number(record.weight) > 0) weights.push(Number(record.weight));
    if (!weights.length) return "Load not recorded";
    const low = Math.min(...weights),
      high = Math.max(...weights);
    return `${low === high ? low : low + "–" + high} ${record.unit || m.unit}`;
  }
  function receiptResult(record) {
    if (record.pain) return "Pain noted";
    if (E.progressionCredit(record)) return "Full target";
    if (record.mode === "light") return "Maintenance practice";
    if (["recovery", "reentry", "rebuild", "deload", "time-fit"].includes(record.mode))
      return "Reduced practice";
    if (["baseline", "review", "prerequisite"].includes(record.mode)) return "Starting practice";
    if (record.quality === "hard") return "Hard effort";
    if (record.quality === "breakdown") return "Technique review";
    if (record.setupChanged) return "Setup changed";
    const sets = (record.sets || []).filter((x) => x.done && !x.skipped);
    if (
      record.prescription?.weight != null &&
      sets.some((x) => Number(x.weight) !== Number(record.prescription.weight))
    )
      return "Load changed";
    if (
      E.MOVES[record.id]?.side === 2 &&
      sets.some(
        (x) =>
          x.leftReps != null && x.rightReps != null && Number(x.leftReps) !== Number(x.rightReps),
      )
    )
      return "Sides not matched";
    if (record.actualSets < record.targetSets) return "Sets unfinished";
    return record.completed === false ? "Different dose" : "Recorded work";
  }
  function timingReceipt(record) {
    const sets = (record.sets || []).filter((x) => x.done && !x.skipped),
      range = (values) => {
        const low = Math.min(...values),
          high = Math.max(...values);
        return low === high ? low : low + "–" + high;
      };
    if (record.roundSeconds) {
      const values = sets.map((x) => x.roundSeconds);
      return values.length && values.every((x) => x != null && Number(x) > 0)
        ? `${range(values.map(Number))}s rounds recorded`
        : `${record.roundSeconds}s round target`;
    }
    if (record.rest) {
      const values = sets.map((x) => x.restSeconds);
      return values.length && values.every((x) => x != null && Number(x) >= 0)
        ? `${range(values.map(Number))}s rest recorded`
        : `${record.rest}s rest target`;
    }
    if (record.continuous)
      return sets.length && sets.every((x) => x.continuous === true)
        ? "Continuous work recorded"
        : "Continuous target";
    return "";
  }
  // Group actual work, never infer completed cycles from load changes.
  function loadHistory(s, id, opts = {}) {
    const groups = new Map();
    for (const record of E.records(s, id, opts)) {
      if (!(record.actualSets > 0)) continue;
      if (Array.isArray(record.sets) && !record.sets.some((x) => x.done && !x.skipped)) continue;
      const rx = record.prescription || {},
        profile = rx.profile || record.profile || "",
        track = rx.track || record.track || "",
        phase = rx.phase || record.phase || rx.mode || record.mode || "",
        load = workLoad(record);
      const method =
        reduced({ mode: record.mode }) || record.mode === "light"
          ? "Practice / recovery"
          : profile === "wave"
            ? L.methods.wave
            : phase === "density"
              ? L.methods.density
              : rx.timed || record.durationScope
                ? L.methods.timed
                : rx.continuous || record.continuous
                  ? L.methods.continuous
                  : phase === "volume"
                    ? L.methods.volume
                    : "Recorded work";
      // Keep different setups/policies separate even when their displayed loads match.
      const actualSetups = [
        ...new Set(
          (record.sets || [])
            .filter((x) => x.done && !x.skipped)
            .map((x) => [x.stationHeightCm ?? null, x.legPosition ?? null, x.stepPattern ?? null])
            .filter((x) => x.some((v) => v !== null))
            .map((x) => JSON.stringify(x)),
        ),
      ].sort();
      const setup = JSON.stringify([
        rx.station || record.station || null,
        rx.policyKey || record.policyKey || profile,
        actualSetups,
      ]);
      const key = JSON.stringify([load, method, track, setup]);
      if (!groups.has(key))
        groups.set(key, {
          load,
          method,
          track,
          firstDate: record.date,
          lastDate: record.date,
          first: workReceipt(record),
          latest: workReceipt(record),
          sessions: new Set(),
        });
      const group = groups.get(key);
      group.lastDate = record.date;
      group.latest = workReceipt(record);
      group.sessions.add(record._sessionOrder ?? record._key ?? record.date);
    }
    return [...groups.values()]
      .map(({ sessions, ...x }) => ({ ...x, workouts: sessions.size }))
      .sort((a, b) => b.lastDate.localeCompare(a.lastDate));
  }
  function cycleInsight(s, id, opts = {}) {
    E.useState?.(s);
    const st = E.stateFor(s, id, opts),
      rx = E.prescription(s, id, opts),
      p = st.policy,
      m = E.MOVES[id],
      density = st.stagePhase === "density",
      steps = (density ? p.density : p.stages) || [],
      first = steps[0] || st,
      goal = steps.at(-1) || st,
      following = steps[st.stage + 1],
      timed = !!p.timed;
    const duration = (n) => (n % 60 === 0 ? `${n / 60} min` : `${n} sec`),
      dose = (x) =>
        p.profile === "reverseLadder"
          ? `${x.sets} ${x.sets === 1 ? "ladder" : "ladders"} of ${E.reverseLadder(x.reps).join("–")} · ${x.sets * x.reps} reps each side`
          : timed
            ? `${x.sets > 1 ? x.sets + " × " : ""}${duration(x.reps)}${p.durationScope === "total" ? " total under load" : m.side === 2 ? " each side" : " under load"}`
            : `${x.sets} ${density ? "rounds" : "sets"} × ${x.reps} ${m.complex ? "sequence" + (x.reps === 1 ? "" : "s") : "reps"}${m.side === 2 ? " each side" : ""}${density && p.roundSeconds ? " · " + p.roundSeconds + "s rounds" : ""}`;
    let method = density
        ? L.methods.density
        : timed
          ? L.methods.timed
          : p.continuous
            ? L.methods.continuous
            : L.methods.volume,
      short = density
        ? `Fewer rounds · ${st.sets} → ${goal.sets}`
        : timed
          ? `Build time · ${duration(st.reps)} → ${duration(goal.reps)}`
          : first.reps === goal.reps
            ? `Build sets · ${st.sets} → ${goal.sets}`
            : `Build work · ${st.sets} × ${st.reps} → ${goal.sets} × ${goal.reps}`;
    if (p.profile === "reverseLadder") {
      method = "Reverse-ladder volume";
      short = "Build ladders · " + st.sets + " × " + E.reverseLadder(st.reps).join("–");
    }
    let principle = density
      ? "Keep the load controlled while fitting similar total work into fewer rounds. Compare actual work and round time, not workout count."
      : timed
        ? "Build controlled time under load. Extra timer time with the weight parked is not training progress."
        : p.continuous
          ? "Build more continuous sets at the same load and reps per set. Keep both sides controlled; setting the weight down changes the task."
          : first.reps === goal.reps
            ? "Keep the weight and reps per set steady while building more sets. More controlled work at the same load is the improvement."
            : "Build the prescribed set-and-rep ladder at the same load. Compare like-for-like work rather than lifetime workout totals.";
    if (p.profile === "reverseLadder")
      principle =
        "Alternate sides at each descending rung. Keep the whole ladder continuous, then rest. Build the prescribed ladder count before moving to the next ladder length.";
    if (timed && first.reps === goal.reps && first.sets !== goal.sets) {
      short = `Build timed sets · ${st.sets} → ${goal.sets}`;
      principle = `Keep each bout at ${duration(st.reps)} and build more controlled bouts at the same load. Record time actually spent working; idle timer time is not progress.`;
    }
    if (!timed && !density && first.sets === goal.sets && first.reps !== goal.reps) {
      short = `Build reps · ${st.reps} → ${goal.reps}`;
      principle =
        "Keep the load and set count steady while building controlled repetitions. Complete the prescribed range before increasing the challenge.";
    }
    if (st.sets === goal.sets && st.reps === goal.reps) short = "Final target · " + dose(goal);
    let action = following
      ? `After this dose is earned, the next step is ${dose(following)} at the same load.`
      : "At the cycle goal, review the next cycle or working weight. Increase weight only when the required work and control are established.";
    const remaining = Math.max(1, Number(p.exposures || 1) - Number(st.streak || 0));
    let earn = `Complete this full dose with control ${remaining === 1 ? "once more" : remaining + " more times"} to earn the next step.`,
      target = dose(st),
      endpoint = dose(goal),
      working = true;
    if (p.profile === "wave") {
      method = L.methods.wave;
      short = `${st.track === "heavy" ? "Heavy" : "Light"} day · alternate loads`;
      principle =
        "Build work on the light days while keeping heavy-day total work lower. Compare light days with light days and heavy days with heavy days.";
      earn =
        "Follow the alternating light/heavy prescriptions. Both tracks need controlled completed work; one hard day does not finish the cycle.";
      action = `Light load: ${p.config.lightWeight} ${m.unit}. Heavy load: ${p.config.heavyWeight} ${m.unit}.`;
      endpoint = "Build the light-day cycle while maintaining the paired heavy-day work.";
    }
    if (p.profile === "rowWave") {
      method = "Alternating rep days";
      short = "Alternate the two rep targets";
      principle =
        "Keep the same setup and build control on both rep tracks. A setup change starts a different comparison.";
      earn = "Both rep tracks need their prescribed controlled completions before the next step.";
    }
    if (opts.enabled === false) {
      short = "Recorded history";
      method = "Not in your current rotation";
      principle =
        "These workouts remain part of your history. They do not change when you change your selected tools.";
      target = "No current prescription";
      endpoint = "Resume when this movement fits your training again.";
      earn = "";
      action = "";
      working = false;
    } else if (st.hold) {
      short = "Review before training";
      earn = "";
      action = st.hold;
      target = "Pause and review this movement before lifting.";
      working = false;
    } else if (rx.mode === "prerequisite") {
      short = "Review setup";
      target = "Review equipment and movement preparation before the next workout.";
      earn = "";
      action = rx.reason;
      working = false;
    } else if (rx.mode === "light") {
      short = "Maintenance practice";
      target = dose(rx);
      earn = "Keep this familiar work controlled. Maintenance does not advance the main cycle.";
      action = "Resume the full cycle when it fits your training.";
    } else if (st.reviewRecovery || st.reentryPending || reduced(rx)) {
      short = ["baseline", "review"].includes(rx.mode)
        ? "Establish your starting dose"
        : "Reduced practice";
      target = rx.sets > 0 ? dose(rx) : "Review the current prescription";
      earn =
        "Record this controlled practice before building the normal cycle. Reduced work does not earn an ordinary progression step.";
      action = "Follow the current prescription rather than catching up missed work.";
    } else if (st.phase === "ready") {
      short = "Cycle target earned";
      earn = "Your recorded controlled work has earned this cycle endpoint.";
      action = "Maintain this work or review the next cycle or working weight.";
    }
    const normal =
        opts.enabled !== false &&
        !st.hold &&
        rx.mode !== "prerequisite" &&
        !reduced(rx) &&
        !st.reviewRecovery &&
        !st.reentryPending &&
        rx.mode !== "light" &&
        !["wave", "rowWave"].includes(p.profile),
      built = normal
        ? st.phase === "ready"
          ? "You have earned the full target at this load."
          : st.stage > 0
            ? `You have already earned ${dose(steps[st.stage - 1])} at this load.`
            : st.streak > 0
              ? `You have completed this current target with control ${st.streak} ${st.streak === 1 ? "time" : "times"}.`
              : "You are establishing the starting dose for this cycle."
        : "";
    // The bar describes the current prescription, never a fitness score or unearned completion.
    let position = null;
    if (normal) {
      if (density && first.sets !== goal.sets)
        position = {
          value: Math.max(0, Math.min(1, (first.sets - st.sets) / (first.sets - goal.sets))),
          label: `${L.labels.next}: ${st.sets} rounds → ${goal.sets} round goal`,
        };
      else if (p.profile === "reverseLadder")
        position = {
          value: Math.min(1, (st.stage + 1) / steps.length),
          label: `${L.labels.next}: ${dose(st)} → ${dose(goal)}`,
        };
      else if (timed && first.reps !== goal.reps)
        position = {
          value: Math.min(1, st.reps / goal.reps),
          label: `${L.labels.next}: ${duration(st.reps)} of ${duration(goal.reps)}${p.durationScope === "total" ? " total under load" : m.side === 2 ? " each side" : " under load"}`,
        };
      else if (first.reps === goal.reps)
        position = {
          value: Math.min(1, st.sets / goal.sets),
          label: `${L.labels.next}: ${st.sets} of ${goal.sets} ${timed ? "timed sets" : "sets"} · ${timed ? duration(st.reps) : st.reps + " " + (m.complex ? (st.reps === 1 ? "sequence" : "sequences") : "reps")}${m.side === 2 ? " each side" : ""}`,
        };
      else if (first.sets === goal.sets)
        position = {
          value: Math.min(1, st.reps / goal.reps),
          label: `${L.labels.next}: ${st.reps} of ${goal.reps} ${m.complex ? "sequences" : "reps"} · ${st.sets} sets${m.side === 2 ? " each side" : ""}`,
        };
      else
        position = {
          value: Math.min(1, (st.stage + 1) / steps.length),
          label: `${L.labels.next}: ${st.stage + 1} of ${steps.length} · ${dose(st)}`,
        };
      if (st.phase === "ready") position = { value: 1, label: "Cycle goal earned · " + dose(goal) };
      position.fullPrescription =
        !(density && first.sets !== goal.sets) &&
        !(timed && first.reps !== goal.reps && st.sets > 1);
    }
    const history = E.records(s, id, opts).filter((r) => r.actualSets > 0),
      last = history.at(-1);
    const lesson =
      p.profile === "wave"
        ? "heavy-light"
        : density
          ? "density"
          : timed
            ? "tut"
            : p.continuous
              ? "club-methods"
              : "volume";
    return {
      position,
      lesson: working ? lesson : "reading-log",
      method,
      short,
      principle,
      built,
      target,
      endpoint,
      earn,
      action,
      context:
        p.profile === "wave" && opts.enabled !== false
          ? `Light work: ${p.config.lightWeight} ${m.unit} · Heavy work: ${p.config.heavyWeight} ${m.unit}`
          : "",
      working,
      weight: working ? st.weight : last?.weight,
      unit: m.unit,
      last: last
        ? {
            date: last.date,
            work: workReceipt(last),
            load: workLoad(last),
            result: receiptResult(last),
            notes: [
              ...new Set(
                [last.note, s.sessions?.[last._sessionOrder]?.notes]
                  .filter((x) => typeof x === "string" && x.trim())
                  .map((x) => x.trim()),
              ),
            ],
          }
        : null,
    };
  }
  function status(items, outcome = "complete") {
    if (!items.some((x) => x.actualSets > 0)) return "No work recorded";
    if (outcome === "partial") return "Partially completed";
    if (items.some((x) => !Array.isArray(x.sets))) return "Recorded work (older summary)";
    const exact = items.every(
      (x) =>
        x.performed !== false &&
        x.quality === "clean" &&
        !x.pain &&
        x.sets.filter((s) => s.done && !s.skipped).length === x.targetSets &&
        x.sets
          .filter((s) => s.done && !s.skipped)
          .every(
            (s) =>
              s.reps === x.targetReps &&
              Number(s.weight) === Number(x.prescription?.weight ?? x.weight) &&
              (s.restSeconds === undefined || s.restSeconds === x.rest) &&
              (s.roundSeconds === undefined || s.roundSeconds === x.roundSeconds) &&
              (!x.prescription?.station ||
                (s.stationHeightCm === x.prescription.station.heightCm &&
                  (x.prescription.station.kind === "rowBar"
                    ? s.legPosition === x.prescription.station.legPosition
                    : s.stepPattern === x.prescription.station.stepPattern))),
          ),
    );
    return exact ? "Completed as prescribed" : "Completed with modifications";
  }
  function prescription(record) {
    if (record.prescription) return copy(record.prescription);
    const m = E.MOVES[record.id];
    return {
      ...copy(record),
      legacyTargetUnverified: true,
      name: m.name,
      unit: m.unit,
      sets: record.targetSets,
      reps: record.targetReps,
      weight: record.weight,
      side: m.side,
      timed: !!m.timed,
      bodyweight: !!m.bodyweight,
      rest: record.rest,
    };
  }
  function historyDraft(session) {
    if (session.items.some((x) => !Array.isArray(x.sets)))
      throw Error(
        "This older record has no set-level data; export it before making a manual correction",
      );
    return {
      plan: { ...(session.plan || {}), items: session.items.map(prescription) },
      items: session.items.map((x) => ({
        id: x.id,
        sets: copy(x.sets),
        quality: x.quality,
        pain: !!x.pain,
        note: x.note || "",
      })),
      date: session.date,
      notes: session.notes || "",
      outcome: session.finishOutcome || "complete",
    };
  }
  function reconcile(s, affected) {
    // All progression/eligibility is replayed from history by E; no cached credits exist.
    // Rebuild unfinished queues chronologically, and withdraw pending load selections
    // for corrected movements so an obsolete milestone cannot silently raise a load.
    const mentioned = new Map(),
      remember = (block, ids) => {
        if (!mentioned.has(block)) mentioned.set(block, new Set());
        ids.forEach((id) => mentioned.get(block).add(id));
      };
    for (const session of s.sessions) {
      remember(session.block || "abc", [
        ...E.primaryRecords(session).map((x) => x.id),
        ...(session.plan?.deferred || []),
      ]);
      for (const part of session.plan?.composition?.curriculum?.maintenance || [])
        remember(part.block, [part.id]);
    }
    const prior = { ...s.deferredByBlock, abc: s.deferredByBlock?.abc || s.deferredIds || [] };
    s.deferredByBlock = Object.fromEntries(
      Object.entries(prior).map(([block, ids]) => [
        block,
        ids.filter((id) => !mentioned.get(block)?.has(id)),
      ]),
    );
    s.deferredIds = [];
    for (const session of [...s.sessions].sort((a, b) => a.date.localeCompare(b.date)))
      s.deferredByBlock = E.deferredBlocksAfter(
        s.deferredByBlock,
        {
          ...(session.plan || { deferred: [] }),
          block: session.block || session.plan?.block || "abc",
        },
        session.items,
      );
    s.deferredIds = s.deferredByBlock.abc || [];
    for (const id of affected) if (s.nextWeights) delete s.nextWeights[id];
    return s;
  }
  function correct(s, id, edit, reason = "User correction", at = new Date().toISOString()) {
    const next = copy(s),
      session = next.sessions.find((x) => x.id === id);
    if (!session) throw Error("Workout no longer exists");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(edit.date) ||
      !Number.isFinite(Date.parse(edit.date + "T12:00:00Z")) ||
      new Date(edit.date + "T12:00:00Z").toISOString().slice(0, 10) !== edit.date
    )
      throw Error("Enter an actual completion date");
    const before = {
      date: session.date,
      items: copy(session.items),
      notes: session.notes || "",
      status: session.status || status(session.items),
      finishOutcome: session.finishOutcome || "complete",
    };
    const plan = historyDraft(session).plan,
      actual = records(plan, edit.items).map((record, i) => {
        const old = session.items[i],
          item = edit.items[i];
        return !old.prescription &&
          JSON.stringify(old.sets) === JSON.stringify(item.sets) &&
          old.quality === item.quality &&
          !!old.pain === !!item.pain
          ? { ...copy(old), note: item.note || "" }
          : record;
      });
    if (actual.some((x) => x.pain || x.quality === "pain"))
      for (const x of actual.filter((x) => x.pain || x.quality === "pain"))
        if (
          !before.items.find((y) => y.id === x.id && (y.pain || y.quality === "pain")) &&
          next.painResolutions
        )
          delete next.painResolutions[x.id];
    session.corrections = [...(session.corrections || []), { at, reason, before }];
    session.date = edit.date;
    session.notes = edit.notes || "";
    session.items = actual;
    session.finishOutcome =
      edit.outcome === "partial" || !actual.every((x) => x.performed) ? "partial" : "complete";
    session.status = status(actual, session.finishOutcome);
    session.lastEdited = at;
    return reconcile(
      next,
      actual.map((x) => x.id),
    );
  }
  function undo(s, id, at = new Date().toISOString()) {
    const session = s.sessions.find((x) => x.id === id),
      revision = session?.corrections?.at(-1);
    if (!revision) throw Error("No correction to restore");
    const next = copy(s),
      target = next.sessions.find((x) => x.id === id),
      before = {
        date: target.date,
        items: copy(target.items),
        notes: target.notes || "",
        status: target.status || status(target.items),
        finishOutcome: target.finishOutcome || "complete",
      };
    Object.assign(target, copy(revision.before));
    target.lastEdited = at;
    target.corrections.push({ at, reason: "Restore previous version", before });
    return reconcile(
      next,
      target.items.map((x) => x.id),
    );
  }
  return {
    copy,
    structure,
    warmupMovements,
    cooldownMovements,
    differences,
    cycle,
    adjusted,
    newItems,
    prescribedSets,
    confirmPrescribedSets,
    finishItems,
    records,
    progressSummary,
    workReceipt,
    workLoad,
    receiptResult,
    timingReceipt,
    cycleInsight,
    loadHistory,
    status,
    prescription,
    historyDraft,
    reconcile,
    correct,
    undo,
  };
});
