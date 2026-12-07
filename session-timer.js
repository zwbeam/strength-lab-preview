/* Reading guide: clocks are pacing aids, not a workout recorder.
 * Absolute end times handle delayed browser ticks and backgrounding. Guided steps
 * name warmup/cooldown/mobility movements; manual intervals stay user-controlled.
 * Legacy automatic/hybrid modes are still needed to resume existing saved drafts.
 */
/* Pacing only: this controller never records sets, skill or progression evidence. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SessionTimer = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const MODES = ["manual", "automatic", "hybrid"];
  const mode = (d) => (MODES.includes(d?.timerMode) ? d.timerMode : "automatic"); // Existing drafts retain their old behavior.
  const remaining = (c, now = Date.now()) =>
    c?.running
      ? Math.max(0, Math.ceil((c.endAt - now) / 1000))
      : Math.ceil(Math.max(0, c?.remaining || 0));
  // The same clock drives named preparation/mobility steps. Playback never logs work.
  function validateGuided(g) {
    return (
      !!g &&
      g.version === 1 &&
      ["warmup", "cooldown", "mobility"].includes(g.kind) &&
      Array.isArray(g.steps) &&
      g.steps.length > 0 &&
      g.steps.length <= 64 &&
      Number.isInteger(g.index) &&
      g.index >= 0 &&
      g.index <= g.steps.length &&
      Number.isFinite(g.elapsed) &&
      g.elapsed >= 0 &&
      g.steps.every(
        (x) =>
          typeof x.label === "string" &&
          x.label.length > 0 &&
          x.label.length <= 200 &&
          Number.isInteger(x.seconds) &&
          x.seconds > 0 &&
          x.seconds <= 7200,
      )
    );
  }
  function guidedElapsed(d, now = Date.now()) {
    const g = d.guided,
      c = d.clock;
    return (
      (g?.elapsed || 0) +
      (c?.guided && c.running
        ? Math.min(c.startedRemaining || 0, Math.max(0, (now - c.startedAt) / 1000))
        : 0)
    );
  }
  function accountGuided(d, now) {
    if (!d.clock?.guided || !d.guided) return;
    d.guided.elapsed = guidedElapsed(d, now);
    if (d.clock.running) {
      d.clock.startedAt = now;
      d.clock.startedRemaining = remaining(d.clock, now);
    }
  }
  function guidedStep(d, index, now = Date.now(), start = false) {
    const g = d.guided;
    g.index = Math.max(0, Math.min(index, g.steps.length));
    const step = g.steps[g.index];
    if (!step) {
      g.completed = true;
      d.clock = {
        kind: g.kind,
        guided: true,
        label:
          g.kind === "warmup"
            ? "Warmup complete"
            : g.kind === "cooldown"
              ? "Cooldown complete"
              : "Mobility complete",
        remaining: 0,
        running: false,
        completed: true,
      };
      return;
    }
    g.completed = false;
    d.clock = {
      kind: g.kind,
      guided: true,
      label: step.label,
      remaining: step.seconds,
      running: false,
    };
    if (start) resume(d, now);
  }
  function startGuided(d, kind, steps, now = Date.now(), start = true) {
    const g = { version: 1, kind, index: 0, steps: JSON.parse(JSON.stringify(steps)), elapsed: 0 };
    if (!validateGuided(g)) throw Error("Invalid guided timer sequence");
    if (d.clock?.running) pause(d, now);
    d.stage = kind;
    d.guided = g;
    guidedStep(d, 0, now, start);
  }
  function addGuided(d, seconds, now) {
    const g = d.guided,
      c = d.clock;
    if (g.index >= g.steps.length) {
      g.index = g.steps.length - 1;
      g.completed = false;
      c.label = g.steps[g.index].label;
    }
    const step = g.steps[g.index];
    accountGuided(d, now);
    if (
      step.side === 0 &&
      step.sides === 2 &&
      step.seconds + seconds <= (step.maxSeconds ?? 7200)
    ) {
      const other = g.steps[g.index + 1];
      if (other?.group === step.group && other.side === 1) other.seconds += seconds;
    }
    step.seconds = Math.min(7200, step.seconds + seconds);
    c.remaining = remaining(c, now) + seconds;
    c.completed = false;
    g.completed = false;
    if (c.running) {
      c.endAt = now + c.remaining * 1000;
      c.startedAt = now;
      c.startedRemaining = c.remaining;
    }
  }
  function queue(d) {
    if (d.timerVersion === 3) return notebookQueue(d);
    const result = [];
    d.plan.items.forEach((rx, i) => {
      const continuous = rx.continuous,
        sets = continuous ? 1 : rx.sets;
      for (let j = 0; j < sets; j++) {
        const work = Math.max(
          1,
          Math.round((rx.secondsPerSet || rx.reps || 30) * (continuous ? rx.sets : 1)),
        );
        result.push({
          kind: "work",
          item: i,
          set: continuous ? null : j,
          seconds: work,
          roundSeconds: rx.roundSeconds || null,
          estimated: !rx.timed,
          label: `${rx.name} · ${continuous ? "continuous practice" : "set " + (j + 1)}`,
        });
        const more = j < sets - 1 || i < d.plan.items.length - 1;
        const rest = continuous
          ? i < d.plan.items.length - 1
            ? rx.betweenExercises || 0
            : 0
          : rx.roundSeconds
            ? Math.max(0, rx.roundSeconds - work)
            : rx.rest || 0;
        if (more && rest > 0)
          result.push({
            kind: "rest",
            item: i,
            set: continuous ? null : j,
            seconds: rest,
            roundSeconds: rx.roundSeconds || null,
            label: (continuous ? "Rest between movements" : "Rest") + " · " + rx.name,
          });
      }
    });
    return result;
  }
  function notebookQueue(d) {
    const q = [];
    d.plan.items.forEach((rx, i) => {
      const n = rx.continuous ? 1 : rx.sets;
      for (let j = 0; j < n; j++) {
        const untimed = !rx.timed && !rx.roundSeconds,
          seconds = untimed
            ? 0
            : rx.roundSeconds ||
              Math.round(
                (rx.secondsPerSet || rx.reps) *
                  (rx.continuous && rx.durationScope !== "total" ? rx.sets : 1),
              );
        q.push({
          kind: "work",
          item: i,
          set: rx.continuous ? null : j,
          seconds,
          untimed,
          roundSeconds: rx.roundSeconds || null,
          label:
            rx.name +
            " · " +
            (untimed
              ? "complete reps at your pace"
              : rx.roundSeconds
                ? "round " + (j + 1)
                : "timed practice"),
        });
        const final = j === n - 1,
          more = !final || i < d.plan.items.length - 1,
          rest = rx.roundSeconds
            ? 0
            : rx.continuous
              ? final
                ? rx.betweenExercises || 0
                : 0
              : rx.rest || 0;
        if (more && rest > 0)
          q.push({
            kind: "rest",
            item: i,
            set: rx.continuous ? null : j,
            seconds: rest,
            label: (final ? "Transition" : "Rest") + " · " + rx.name,
          });
      }
    });
    return q;
  }
  // New workouts snapshot their cooldown rows. Older drafts keep their timer.
  function cooldown(d, now = Date.now()) {
    d.stage = "cooldown";
    if (!Array.isArray(d.cooldownRows) || !d.cooldownRows.length) {
      custom(d, d.plan.budget.cooldown * 60, "Cooldown", now, mode(d) !== "manual");
      return;
    }
    d.cooldownIndex = 0;
    cooldownStep(d, now);
  }
  function cooldownStep(d, now = Date.now()) {
    let cursor = d.cooldownIndex || 0;
    for (let i = 0; i < d.cooldownRows.length; i++) {
      const row = d.cooldownRows[i],
        sides = row.sides || 1;
      if (cursor >= sides) {
        cursor -= sides;
        continue;
      }
      const seconds = row.secondsPerSide + (d.cooldownExtra?.[i] || 0);
      d.clock = {
        kind: "cooldown",
        cooldownRow: i,
        cooldownSide: cursor,
        label: row.name + (sides === 2 ? (cursor === 0 ? " · first side" : " · other side") : ""),
        remaining: seconds,
        running: false,
      };
      if (mode(d) !== "manual") resume(d, now);
      return;
    }
    d.clock = {
      kind: "cooldown",
      label: "Cooldown complete",
      remaining: 0,
      running: false,
      completed: true,
    };
  }
  function canExtendCooldown(d) {
    const c = d.clock,
      row = d.cooldownRows?.[c?.cooldownRow];
    return (
      !!row &&
      c.cooldownSide === 0 &&
      row.secondsPerSide + (d.cooldownExtra?.[c.cooldownRow] || 0) < row.maxSecondsPerSide
    );
  }
  function extendCooldown(d, now = Date.now()) {
    if (!canExtendCooldown(d)) return;
    const c = d.clock,
      row = d.cooldownRows[c.cooldownRow],
      old = d.cooldownExtra?.[c.cooldownRow] || 0,
      extra = Math.min(30, row.maxSecondsPerSide - row.secondsPerSide - old);
    d.cooldownExtra ??= {};
    d.cooldownExtra[c.cooldownRow] = old + extra;
    c.remaining = remaining(c, now) + extra;
    c.completed = false;
    if (c.running) c.endAt = now + c.remaining * 1000;
  }
  function prepare(d, index, now = Date.now(), start = false, confirm = false, seconds = null) {
    const q = queue(d),
      entry = q[index];
    d.timerIndex = index;
    if (!entry) {
      d.clock = {
        label: "Timing complete · review your set log",
        remaining: 0,
        running: false,
        kind: "complete",
        completed: true,
      };
      return;
    }
    d.clock = {
      ...entry,
      cursor: index,
      sequence: true,
      remaining: seconds ?? entry.seconds,
      running: false,
      awaitConfirmation: confirm,
    };
    if (start) resume(d, now);
  }
  function resume(d, now = Date.now()) {
    const c = d.clock;
    if (!c || c.running || !c.remaining) return;
    c.running = true;
    c.awaitConfirmation = false;
    c.startedAt = now;
    if (c.guided) c.startedRemaining = c.remaining;
    c.endAt = now + c.remaining * 1000;
  }
  function pause(d, now = Date.now()) {
    if (!d.clock) return;
    accountGuided(d, now);
    d.clock.remaining = remaining(d.clock, now);
    d.clock.running = false;
    delete d.clock.endAt;
  }
  function enterWork(d, now = Date.now(), confirmed = true) {
    if (d.clock?.guided) accountGuided(d, now);
    delete d.guided;
    d.stage = "work";
    d.workStarted ??= new Date(now).toISOString();
    prepare(
      d,
      0,
      now,
      mode(d) === "automatic" || (mode(d) === "hybrid" && confirmed),
      mode(d) === "hybrid" && !confirmed,
    );
  }
  function custom(d, seconds, label, now = Date.now(), start = true) {
    if (d.clock?.guided) accountGuided(d, now);
    delete d.guided;
    d.clock = {
      label,
      kind: d.stage === "work" ? "work" : d.stage,
      remaining: Math.max(0, Math.round(seconds)),
      running: false,
    };
    if (start) resume(d, now);
  }
  function advance(d, at = Date.now(), user = false) {
    const c = d.clock;
    if (!c) return;
    if (c.guided && d.guided) {
      const running = c.running;
      accountGuided(d, at);
      guidedStep(d, d.guided.index + 1, at, running);
      return;
    }
    if (c.cooldownRow !== undefined) {
      if (user) {
        d.cooldownIndex = (d.cooldownIndex || 0) + 1;
        cooldownStep(d, at);
      } else {
        c.remaining = 0;
        c.running = false;
        c.completed = true;
        delete c.endAt;
      }
      return;
    }
    if (!c.sequence) {
      c.remaining = 0;
      c.running = false;
      c.completed = true;
      delete c.endAt;
      if (c.kind === "warmup" && mode(d) !== "manual") enterWork(d, at, false);
      return;
    }
    const q = queue(d);
    let index = c.cursor + 1,
      next = q[index],
      seconds = null;
    if (next?.kind === "rest" && next.roundSeconds && Number.isFinite(c.startedAt))
      seconds = Math.max(0, next.roundSeconds - (at - c.startedAt) / 1000);
    if (next?.kind === "rest" && seconds === 0) {
      index++;
      next = q[index];
      seconds = null;
    }
    const boundary = next?.kind === "work" && next.item !== c.item;
    prepare(
      d,
      index,
      at,
      (d.timerVersion === 3 && user && next?.kind === "rest") ||
        (mode(d) !== "manual" && !(mode(d) === "hybrid" && boundary)),
      mode(d) === "hybrid" && boundary,
      seconds,
    );
  }
  function tick(d, now = Date.now()) {
    let changed = false;
    for (
      let n = 0;
      n < (d.guided?.steps?.length ?? queue(d).length) + 2 &&
      d.clock?.running &&
      remaining(d.clock, now) === 0;
      n++
    ) {
      const at = d.clock.endAt;
      advance(d, at);
      changed = true;
    }
    return changed;
  }
  function firstUnlogged(d) {
    const q = queue(d);
    return q.findIndex(
      (x) =>
        x.kind === "work" &&
        (x.set === null
          ? d.items[x.item].sets.some((s) => !s.done)
          : d.items[x.item].sets[x.set] && !d.items[x.item].sets[x.set].done),
    );
  }
  function primary(d, now = Date.now()) {
    const c = d.clock;
    if (c?.guided && d.guided?.completed) return;
    if (c?.cooldownRow !== undefined && c.completed) {
      advance(d, now, true);
      return;
    }
    if (d.stage === "cooldown" && c?.label === "Cooldown complete") return;
    if (d.timerVersion === 3 && c?.untimed) {
      advance(d, now, true);
      return;
    }
    if (d.timerVersion === 3 && c?.kind === "complete" && d.stage === "work") {
      cooldown(d, now);
      return;
    }
    if (c?.running) {
      pause(d, now);
      return;
    }
    if (c?.remaining) {
      resume(d, now);
      return;
    }
    if (d.stage === "warmup" && c?.completed) {
      enterWork(d, now, true);
      if (mode(d) === "manual") resume(d, now);
      return;
    }
    if (d.stage === "work") {
      const index = firstUnlogged(d);
      if (index >= 0) {
        prepare(d, index, now, true);
        return;
      }
      custom(d, 30, "Additional pacing", now, true);
      return;
    }
    custom(
      d,
      (d.stage === "cooldown" ? d.plan.budget.cooldown : d.plan.budget.warmup) * 60,
      d.stage === "cooldown" ? "Cooldown" : "Warmup",
      now,
      true,
    );
  }
  function add(d, seconds = 30, now = Date.now()) {
    if (d.clock?.guided && d.guided) {
      addGuided(d, seconds, now);
      return;
    }
    if (d.clock?.cooldownRow !== undefined) {
      extendCooldown(d, now);
      return;
    }
    if (d.timerVersion === 3 && d.clock?.untimed) {
      advance(d, now, true);
      if (d.clock?.kind !== "rest") {
        custom(d, seconds, "Additional rest", now, false);
        d.clock.kind = "rest";
        return;
      }
    }
    if (!d.clock || d.clock.completed) {
      custom(d, seconds, "Additional pacing", now, false);
      return;
    }
    const c = d.clock;
    c.remaining = remaining(c, now) + seconds;
    if (c.running) c.endAt = now + c.remaining * 1000;
  }
  function skip(d, now = Date.now()) {
    if (d.clock) advance(d, now, true);
  }
  function previous(d, now = Date.now()) {
    const c = d.clock;
    if (c?.guided && d.guided) {
      accountGuided(d, now);
      guidedStep(d, Math.max(0, d.guided.index - 1), now, false);
      return;
    }
    if (c?.cooldownRow !== undefined) {
      d.cooldownIndex = Math.max(0, (d.cooldownIndex || 0) - 1);
      cooldownStep(d, now);
      return;
    }
    if (!c?.sequence) return;
    const q = queue(d),
      index = Math.max(0, (Number.isInteger(c.cursor) ? c.cursor : 0) - 1);
    prepare(d, index, now, false);
  }
  function restart(d, now = Date.now()) {
    const c = d.clock;
    if (c?.guided && d.guided) {
      accountGuided(d, now);
      guidedStep(d, Math.min(d.guided.index, d.guided.steps.length - 1), now, false);
      return;
    }
    if (c?.cooldownRow !== undefined) {
      cooldownStep(d, now);
      return;
    }
    if (!c?.sequence) return;
    prepare(d, Math.max(0, c.cursor || 0), now, false);
  }
  function timeLeft(d, now = Date.now()) {
    const c = d.clock;
    if (c?.guided && d.guided)
      return (
        remaining(c, now) +
        d.guided.steps.slice(d.guided.index + 1).reduce((n, x) => n + x.seconds, 0)
      );
    if (c?.cooldownRow !== undefined) {
      let seconds = remaining(c, now);
      for (let i = c.cooldownRow; i < d.cooldownRows.length; i++) {
        const row = d.cooldownRows[i],
          sides = i === c.cooldownRow ? (row.sides || 1) - c.cooldownSide - 1 : row.sides || 1;
        seconds += sides * (row.secondsPerSide + (d.cooldownExtra?.[i] || 0));
      }
      return seconds;
    }
    if (!c?.sequence) return remaining(c, now);
    const q = queue(d),
      index = Math.max(0, c.cursor || 0);
    return (
      remaining(c, now) +
      q.slice(index + 1).reduce((sum, entry) => sum + Math.max(0, entry.seconds || 0), 0)
    );
  }
  function logged(d, i, j, value, now = Date.now()) {
    if (!value) {
      const index = queue(d).findIndex(
        (x) => x.kind === "work" && x.item === i && (x.set === j || x.set === null),
      );
      if (index >= 0) prepare(d, index, now, false);
      return;
    }
    if (d.items.every((item) => item.sets.every((set) => set.done))) {
      prepare(d, queue(d).length, now);
      return;
    }
    if (!d.clock) {
      const index = queue(d).findIndex(
        (x) => x.kind === "work" && x.item === i && (x.set === j || x.set === null),
      );
      if (index >= 0) prepare(d, index, now, false);
    }
    const c = d.clock;
    if (
      c?.kind === "work" &&
      c.item === i &&
      (c.set === j || (c.set === null && d.items[i].sets.every((set) => set.done)))
    )
      advance(d, now, true);
  }
  return {
    validateGuided,
    startGuided,
    guidedElapsed,
    cooldown,
    canExtendCooldown,
    MODES,
    mode,
    remaining,
    queue,
    prepare,
    resume,
    pause,
    enterWork,
    custom,
    advance,
    tick,
    primary,
    previous,
    restart,
    timeLeft,
    add,
    skip,
    logged,
  };
});
